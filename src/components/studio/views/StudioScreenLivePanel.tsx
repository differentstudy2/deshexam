'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
    MonitorUp,
    Radio,
    Square,
    Mic,
    MicOff,
    Eye,
    EyeOff,
    AlertCircle,
    Terminal,
    Youtube,
    Globe,
    CheckCircle2,
    Server,
} from 'lucide-react';

interface PlatformDest {
    id: 'youtube' | 'facebook' | 'twitch' | 'custom';
    name: string;
    enabled: boolean;
    rtmpUrl: string;
    streamKey: string;
    editableUrl?: boolean;
    accent: string;
}

const LS_SAVED_PROFILE = 'deshexam_yt_live_saved_platforms_v1';
const LS_WS_URL = 'deshexam_screen_live_ws_url';

const DEFAULT_PLATFORMS: PlatformDest[] = [
    {
        id: 'youtube',
        name: 'YouTube Live',
        enabled: true,
        rtmpUrl: 'rtmp://a.rtmp.youtube.com/live2',
        streamKey: '',
        accent: 'border-rose-500/45 bg-rose-500/15 text-rose-200',
    },
    {
        id: 'facebook',
        name: 'Facebook Live',
        enabled: false,
        rtmpUrl: 'rtmps://live-api-s.facebook.com:443/rtmp',
        streamKey: '',
        accent: 'border-blue-500/45 bg-blue-500/15 text-blue-200',
    },
    {
        id: 'twitch',
        name: 'Twitch',
        enabled: false,
        rtmpUrl: 'rtmp://live.twitch.tv/app',
        streamKey: '',
        accent: 'border-purple-500/45 bg-purple-500/15 text-purple-200',
    },
    {
        id: 'custom',
        name: 'Custom RTMP',
        enabled: false,
        rtmpUrl: 'rtmp://',
        streamKey: '',
        editableUrl: true,
        accent: 'border-amber-400/45 bg-amber-400/15 text-amber-200',
    },
];

function formatTimer(sec: number) {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

export default function StudioScreenLivePanel() {
    const [wsServerUrl, setWsServerUrl] = useState('ws://localhost:8080/ws/screen-live');
    const [serverSecret, setServerSecret] = useState('');
    const [platforms, setPlatforms] = useState<PlatformDest[]>(DEFAULT_PLATFORMS);
    const [visibleKeys, setVisibleKeys] = useState<Record<string, boolean>>({});
    const [includeMic, setIncludeMic] = useState(true);
    const [bitrate, setBitrate] = useState('3500k');

    const [isLive, setIsLive] = useState(false);
    const [elapsedSec, setElapsedSec] = useState(0);
    const [activePlatforms, setActivePlatforms] = useState<string[]>([]);
    const [logs, setLogs] = useState<string[]>([]);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const previewVideoRef = useRef<HTMLVideoElement | null>(null);
    const wsRef = useRef<WebSocket | null>(null);
    const recorderRef = useRef<MediaRecorder | null>(null);
    const streamsToStopRef = useRef<MediaStream[]>([]);
    const audioCtxRef = useRef<AudioContext | null>(null);
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

    // Load saved Stream Keys & WS URL
    useEffect(() => {
        try {
            const savedWs = localStorage.getItem(LS_WS_URL);
            if (savedWs) setWsServerUrl(savedWs);
            const savedProfile = localStorage.getItem(LS_SAVED_PROFILE);
            if (savedProfile) {
                const parsed = JSON.parse(savedProfile);
                if (Array.isArray(parsed)) {
                    setPlatforms((prev) =>
                        prev.map((p) => {
                            const m = parsed.find((x: any) => x.id === p.id);
                            return m
                                ? {
                                      ...p,
                                      enabled: Boolean(m.enabled),
                                      rtmpUrl: String(m.rtmpUrl || p.rtmpUrl),
                                      streamKey: String(m.streamKey || ''),
                                  }
                                : p;
                        }),
                    );
                }
            }
        } catch {}
    }, []);

    const cleanupMediaAndSocket = () => {
        if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
        }
        try {
            if (recorderRef.current && recorderRef.current.state !== 'inactive') {
                recorderRef.current.stop();
            }
        } catch {}
        recorderRef.current = null;

        try {
            if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
                wsRef.current.send(JSON.stringify({ type: 'stop' }));
            }
            wsRef.current?.close();
        } catch {}
        wsRef.current = null;

        streamsToStopRef.current.forEach((s) => s.getTracks().forEach((t) => t.stop()));
        streamsToStopRef.current = [];

        try {
            audioCtxRef.current?.close();
        } catch {}
        audioCtxRef.current = null;

        if (previewVideoRef.current) {
            previewVideoRef.current.srcObject = null;
        }
        setIsLive(false);
        setActivePlatforms([]);
    };

    useEffect(() => {
        return () => cleanupMediaAndSocket();
    }, []);

    const appendLog = (line: string) => {
        setLogs((prev) => [...prev.slice(-20), line]);
    };

    const enabledPlatforms = platforms.filter((p) => p.enabled);

    const handleStartScreenLive = async () => {
        setErrorMsg(null);
        if (enabledPlatforms.length === 0) {
            setErrorMsg('অন্তত একটি প্ল্যাটফর্ম সিলেক্ট করুন।');
            return;
        }
        const missing = enabledPlatforms.find((p) => !p.streamKey.trim());
        if (missing) {
            setErrorMsg(`${missing.name}-এর Stream Key দিন।`);
            return;
        }

        try {
            // 1. Capture Screen + System Audio (capped at 30fps for smooth low-lag streaming)
            const displayStream = await navigator.mediaDevices.getDisplayMedia({
                video: {
                    width: { ideal: 1920, max: 1920 },
                    height: { ideal: 1080, max: 1080 },
                    frameRate: { ideal: 30, max: 30 },
                },
                audio: true,
            });
            streamsToStopRef.current.push(displayStream);

            // 2. Mix system audio + optional microphone into one clean audio track
            const combinedTracks: MediaStreamTrack[] = [...displayStream.getVideoTracks()];
            const hasSystemAudio = displayStream.getAudioTracks().length > 0;
            let micStream: MediaStream | null = null;

            if (includeMic) {
                try {
                    micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
                    streamsToStopRef.current.push(micStream);
                } catch {
                    appendLog('⚠️ মাইক্রোফোন পাওয়া যায়নি — শুধু স্ক্রিন অডিও নিয়ে চলছে।');
                }
            }

            if (hasSystemAudio || micStream) {
                const actx = new AudioContext();
                audioCtxRef.current = actx;
                const dest = actx.createMediaStreamDestination();
                if (hasSystemAudio) {
                    const sysSrc = actx.createMediaStreamSource(
                        new MediaStream(displayStream.getAudioTracks()),
                    );
                    sysSrc.connect(dest);
                }
                if (micStream) {
                    const micSrc = actx.createMediaStreamSource(micStream);
                    micSrc.connect(dest);
                }
                dest.stream.getAudioTracks().forEach((t) => combinedTracks.push(t));
            }

            const finalStream = new MediaStream(combinedTracks);
            if (previewVideoRef.current) {
                previewVideoRef.current.srcObject = finalStream;
                previewVideoRef.current.play().catch(() => {});
            }

            // Stop live automatically if user clicks Chrome's "Stop sharing" button
            displayStream.getVideoTracks()[0].onended = () => {
                appendLog('স্ক্রিন শেয়ার বন্ধ করা হয়েছে।');
                cleanupMediaAndSocket();
            };

            // 3. Connect WebSocket to stream-server
            const ws = new WebSocket(wsServerUrl.trim());
            wsRef.current = ws;

            ws.onopen = () => {
                // Prefer H.264 from Chrome so FFmpeg can use zero-CPU `-c:v copy`!
                const mimeCandidates = [
                    'video/webm;codecs=h264,opus',
                    'video/webm;codecs=vp8,opus',
                    'video/webm',
                ];
                const mimeType =
                    mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || 'video/webm';
                const isH264 = mimeType.includes('h264');

                setLogs([
                    `WebSocket কানেক্ট হয়েছে — FFmpeg শুরু হচ্ছে (${isH264 ? 'H.264 Zero-CPU Copy' : 'VP8 -> x264'})...`,
                ]);
                ws.send(
                    JSON.stringify({
                        type: 'start',
                        secret: serverSecret.trim(),
                        bitrate,
                        videoCodec: isH264 ? 'h264' : 'vp8',
                        destinations: enabledPlatforms.map((p) => ({
                            name: p.name,
                            rtmpUrl: p.rtmpUrl.trim(),
                            streamKey: p.streamKey.trim(),
                        })),
                    }),
                );

                const recorder = new MediaRecorder(finalStream, {
                    mimeType,
                    videoBitsPerSecond:
                        bitrate === '4500k' ? 4_500_000 : bitrate === '2500k' ? 2_500_000 : 3_500_000,
                });
                recorderRef.current = recorder;

                recorder.ondataavailable = (ev) => {
                    if (ev.data && ev.data.size > 0 && ws.readyState === WebSocket.OPEN) {
                        ev.data.arrayBuffer().then((buf) => {
                            if (ws.readyState === WebSocket.OPEN) ws.send(buf);
                        });
                    }
                };

                recorder.start(500); // smoother 500ms chunk cadence
                setIsLive(true);
                setElapsedSec(0);
                timerRef.current = setInterval(() => {
                    setElapsedSec((s) => s + 1);
                }, 1000);
            };

            ws.onmessage = (ev) => {
                try {
                    const msg = JSON.parse(String(ev.data));
                    if (msg.type === 'log' && msg.line) appendLog(msg.line);
                    if (msg.type === 'error' && msg.message) {
                        setErrorMsg(msg.message);
                        cleanupMediaAndSocket();
                    }
                    if (msg.type === 'status') {
                        setActivePlatforms(msg.activePlatforms || []);
                        if (!msg.running) {
                            setIsLive(false);
                        }
                    }
                } catch {}
            };

            ws.onerror = () => {
                setErrorMsg(
                    'stream-server WebSocket-এ কানেক্ট করা যায়নি। নিশ্চিত করুন `stream-server` (পোর্ট 8080) চালু আছে।',
                );
                cleanupMediaAndSocket();
            };

            ws.onclose = () => {
                if (recorderRef.current && recorderRef.current.state !== 'inactive') {
                    cleanupMediaAndSocket();
                }
            };
        } catch (err: any) {
            if (err?.name !== 'NotAllowedError') {
                setErrorMsg(err?.message || 'স্ক্রিন শেয়ার শুরু করা যায়নি।');
            }
            cleanupMediaAndSocket();
        }
    };

    return (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 w-full">
            {/* Left Live Screen Preview */}
            <div className="xl:col-span-7 flex flex-col justify-between rounded-xl border border-white/10 bg-[#0b1528] p-5 shadow-2xl gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-600/20 border border-rose-500/40 text-rose-400">
                            <MonitorUp className="h-4 w-4" />
                        </div>
                        <div>
                            <h2 className="text-sm md:text-base font-bold text-white leading-tight">
                                সরাসরি স্ক্রিন শেয়ার ➔ YouTube / Facebook Live
                            </h2>
                            <p className="text-[11px] text-slate-400">
                                OBS ছাড়াই ব্রাউজার ট্যাব বা পুরো স্ক্রিন সরাসরি লাইভ সম্প্রচার করুন
                            </p>
                        </div>
                    </div>

                    {isLive ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-3 py-1 text-xs font-bold text-white shadow">
                            <span className="h-2 w-2 rounded-full bg-white animate-ping" />
                            LIVE {formatTimer(elapsedSec)}
                        </span>
                    ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-bold text-slate-400">
                            অফলাইন
                        </span>
                    )}
                </div>

                {/* Live 16:9 Screen Mirror */}
                <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-white/10 bg-[#040916] flex items-center justify-center">
                    <video
                        ref={previewVideoRef}
                        muted
                        playsInline
                        className={`h-full w-full object-contain bg-black ${isLive ? 'block' : 'hidden'}`}
                    />
                    {!isLive && (
                        <div className="flex flex-col items-center gap-3 p-6 text-center">
                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-rose-400">
                                <MonitorUp className="h-7 w-7" />
                            </div>
                            <p className="text-sm font-bold text-white">
                                স্ক্রিন শেয়ার করে সরাসরি লাইভ শুরু করুন
                            </p>
                            <p className="text-xs text-slate-400 max-w-sm">
                                “স্ক্রিন শেয়ার করে লাইভ শুরু করুন” বাটনে ক্লিক করে আপনার প্রেজেন্টেশন ট্যাব বা পুরো স্ক্রিন সিলেক্ট করুন।
                            </p>
                        </div>
                    )}
                </div>

                {/* Active Platforms Strip */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#060d1f] px-3.5 py-2.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                        {(activePlatforms.length > 0
                            ? activePlatforms
                            : enabledPlatforms.map((p) => p.name)
                        ).map((name) => (
                            <span
                                key={name}
                                className="inline-flex items-center gap-1.5 rounded-md border border-rose-500/35 bg-rose-500/15 px-2.5 py-1 text-xs font-bold text-rose-200"
                            >
                                {name.toLowerCase().includes('youtube') ? (
                                    <Youtube className="h-3.5 w-3.5 text-rose-400" />
                                ) : (
                                    <Globe className="h-3.5 w-3.5 text-blue-400" />
                                )}
                                {name}
                                {isLive && <CheckCircle2 className="h-3 w-3 text-emerald-400" />}
                            </span>
                        ))}
                    </div>

                    {isLive && (
                        <button
                            onClick={cleanupMediaAndSocket}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 px-3.5 py-1.5 text-xs font-bold text-white"
                        >
                            <Square className="h-3.5 w-3.5 fill-current" />
                            লাইভ বন্ধ করুন
                        </button>
                    )}
                </div>

                {/* Telemetry Console */}
                <div className="rounded-lg border border-white/10 bg-[#040916] p-3 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-300">
                        <Terminal className="h-3.5 w-3.5" />
                        WebSocket ➔ FFmpeg লাইভ লগ
                    </div>
                    <div className="max-h-24 overflow-y-auto font-mono text-[11px] text-slate-300 space-y-0.5">
                        {logs.length > 0 ? (
                            logs.map((l, i) => (
                                <div key={i} className="truncate">
                                    {l}
                                </div>
                            ))
                        ) : (
                            <div className="text-slate-500">
                                রেডি — `ws://localhost:8080/ws/screen-live` সার্ভার চালু থাকলে সরাসরি স্ক্রিন লাইভ হবে।
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Right Setup Column */}
            <div className="xl:col-span-5 flex flex-col justify-between rounded-xl border border-white/10 bg-[#0b1528] p-5 shadow-2xl space-y-4">
                <div className="space-y-4">
                    <h3 className="text-sm md:text-base font-bold text-white border-b border-white/10 pb-3">
                        স্ক্রিন লাইভ সেটআপ
                    </h3>

                    {errorMsg && (
                        <div className="flex items-start gap-2 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
                            <AlertCircle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
                            <span>{errorMsg}</span>
                        </div>
                    )}

                    {/* WebSocket Server URL */}
                    <div className="space-y-1.5">
                        <label className="flex items-center gap-1.5 text-xs font-bold text-slate-300">
                            <Server className="h-3.5 w-3.5 text-amber-400" />
                            ১. Stream Server WebSocket URL
                        </label>
                        <input
                            type="text"
                            value={wsServerUrl}
                            disabled={isLive}
                            onChange={(e) => {
                                setWsServerUrl(e.target.value);
                                try {
                                    localStorage.setItem(LS_WS_URL, e.target.value);
                                } catch {}
                            }}
                            placeholder="ws://localhost:8080/ws/screen-live"
                            className="w-full rounded-lg border border-white/10 bg-[#060d1f] px-3 py-2 text-xs font-mono text-white focus:border-amber-400 focus:outline-none"
                        />
                        <input
                            type="password"
                            value={serverSecret}
                            disabled={isLive}
                            onChange={(e) => setServerSecret(e.target.value)}
                            placeholder="Server Secret Key (ঐচ্ছিক)"
                            className="w-full rounded-lg border border-white/10 bg-[#060d1f] px-3 py-2 text-xs font-mono text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                        />
                    </div>

                    {/* Platforms */}
                    <div className="space-y-2">
                        <label className="block text-xs font-bold text-slate-300">
                            ২. প্ল্যাটফর্ম ও Stream Key
                        </label>
                        <div className="grid grid-cols-2 gap-1.5">
                            {platforms.map((p) => (
                                <button
                                    key={p.id}
                                    type="button"
                                    disabled={isLive}
                                    onClick={() =>
                                        setPlatforms((prev) =>
                                            prev.map((x) =>
                                                x.id === p.id ? { ...x, enabled: !x.enabled } : x,
                                            ),
                                        )
                                    }
                                    className={`rounded-lg border px-2.5 py-2 text-xs font-bold flex items-center justify-between ${
                                        p.enabled
                                            ? p.accent
                                            : 'border-white/10 bg-white/[0.03] text-slate-400'
                                    }`}
                                >
                                    <span>{p.name}</span>
                                    <span
                                        className={`h-2 w-2 rounded-full ${
                                            p.enabled ? 'bg-emerald-400' : 'bg-slate-600'
                                        }`}
                                    />
                                </button>
                            ))}
                        </div>

                        <div className="space-y-2">
                            {enabledPlatforms.map((p) => (
                                <div
                                    key={p.id}
                                    className="rounded-lg border border-white/10 bg-[#060d1f] p-2.5 space-y-1.5"
                                >
                                    <span className="block text-[11px] font-bold text-slate-300">
                                        {p.name}
                                    </span>
                                    {p.editableUrl && (
                                        <input
                                            type="text"
                                            value={p.rtmpUrl}
                                            disabled={isLive}
                                            onChange={(e) =>
                                                setPlatforms((prev) =>
                                                    prev.map((x) =>
                                                        x.id === p.id
                                                            ? { ...x, rtmpUrl: e.target.value }
                                                            : x,
                                                    ),
                                                )
                                            }
                                            className="w-full rounded-md border border-white/10 bg-black/40 px-2.5 py-1.5 text-xs font-mono text-slate-200"
                                        />
                                    )}
                                    <div className="relative">
                                        <input
                                            type={visibleKeys[p.id] ? 'text' : 'password'}
                                            value={p.streamKey}
                                            disabled={isLive}
                                            onChange={(e) =>
                                                setPlatforms((prev) =>
                                                    prev.map((x) =>
                                                        x.id === p.id
                                                            ? { ...x, streamKey: e.target.value }
                                                            : x,
                                                    ),
                                                )
                                            }
                                            placeholder={`${p.name} Stream Key...`}
                                            className="w-full rounded-md border border-white/10 bg-black/40 py-1.5 pl-2.5 pr-8 text-xs font-mono text-white"
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setVisibleKeys((prev) => ({
                                                    ...prev,
                                                    [p.id]: !prev[p.id],
                                                }))
                                            }
                                            className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                                        >
                                            {visibleKeys[p.id] ? (
                                                <EyeOff className="h-3.5 w-3.5" />
                                            ) : (
                                                <Eye className="h-3.5 w-3.5" />
                                            )}
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Mic & Bitrate */}
                    <div className="grid grid-cols-2 gap-2">
                        <button
                            type="button"
                            disabled={isLive}
                            onClick={() => setIncludeMic((m) => !m)}
                            className={`rounded-lg border py-2 px-3 text-xs font-bold flex items-center justify-center gap-1.5 ${
                                includeMic
                                    ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                                    : 'border-white/10 bg-white/[0.03] text-slate-400'
                            }`}
                        >
                            {includeMic ? <Mic className="h-3.5 w-3.5" /> : <MicOff className="h-3.5 w-3.5" />}
                            {includeMic ? 'মাইক্রোফোন অন' : 'মাইক্রোফোন অফ'}
                        </button>

                        <select
                            value={bitrate}
                            disabled={isLive}
                            onChange={(e) => setBitrate(e.target.value)}
                            className="rounded-lg border border-white/10 bg-[#060d1f] px-3 py-2 text-xs font-bold text-white"
                        >
                            <option value="2500k">720p (2500k)</option>
                            <option value="3500k">1080p Smooth (3500k)</option>
                            <option value="4500k">1080p High (4500k)</option>
                        </select>
                    </div>
                </div>

                {/* Primary CTA */}
                <div className="pt-2">
                    {isLive ? (
                        <button
                            onClick={cleanupMediaAndSocket}
                            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-200 hover:bg-white py-3 text-sm font-bold text-slate-950 shadow-lg"
                        >
                            <Square className="h-4 w-4 fill-current text-rose-600" />
                            স্ক্রিন লাইভ বন্ধ করুন
                        </button>
                    ) : (
                        <button
                            onClick={handleStartScreenLive}
                            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 hover:brightness-110 py-3 text-sm font-bold text-white shadow-lg shadow-rose-600/25"
                        >
                            <Radio className="h-4 w-4" />
                            স্ক্রিন শেয়ার করে লাইভ শুরু করুন
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

'use client';

import React, { useEffect, useState } from 'react';
import {
    Radio,
    Square,
    Upload,
    Eye,
    EyeOff,
    Repeat,
    Loader2,
    AlertCircle,
    CheckCircle2,
    Terminal,
} from 'lucide-react';

interface LiveStatus {
    running: boolean;
    elapsedSec: number;
    filename: string;
    loop: boolean;
    rtmpServer: string;
    logs: string[];
    lastError: string | null;
}

function formatTimer(sec: number) {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

export default function StudioYouTubeLivePanel() {
    const [file, setFile] = useState<File | null>(null);
    const [streamKey, setStreamKey] = useState('');
    const [showKey, setShowKey] = useState(false);
    const [rtmpUrl, setRtmpUrl] = useState('rtmp://a.rtmp.youtube.com/live2');
    const [loop, setLoop] = useState(false);
    const [bitrate, setBitrate] = useState('4500k');

    const [isStarting, setIsStarting] = useState(false);
    const [isStopping, setIsStopping] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [status, setStatus] = useState<LiveStatus>({
        running: false,
        elapsedSec: 0,
        filename: '',
        loop: false,
        rtmpServer: 'rtmp://a.rtmp.youtube.com/live2',
        logs: [],
        lastError: null,
    });

    const fetchStatus = async () => {
        try {
            const res = await fetch('/api/studio/youtube-live', { cache: 'no-store' });
            if (res.ok) {
                const data = await res.json();
                setStatus(data);
            }
        } catch {
            // ignore transient polling errors
        }
    };

    useEffect(() => {
        fetchStatus();
    }, []);

    useEffect(() => {
        if (!status.running) return;
        const id = setInterval(fetchStatus, 2000);
        return () => clearInterval(id);
    }, [status.running]);

    const handleStartLive = async () => {
        setErrorMsg(null);
        if (!file) {
            setErrorMsg('প্রথমে একটি রেকর্ডেড MP4 ভিডিও সিলেক্ট করুন।');
            return;
        }
        if (!streamKey.trim()) {
            setErrorMsg('YouTube Studio থেকে আপনার Stream Key দিন।');
            return;
        }

        setIsStarting(true);
        try {
            const fd = new FormData();
            fd.append('file', file);
            fd.append('streamKey', streamKey.trim());
            fd.append('rtmpUrl', rtmpUrl.trim());
            fd.append('loop', String(loop));
            fd.append('bitrate', bitrate);

            const res = await fetch('/api/studio/youtube-live', {
                method: 'POST',
                body: fd,
            });
            const data = await res.json();
            if (!res.ok) {
                setErrorMsg(data?.error || 'YouTube Live শুরু করা যায়নি।');
            } else {
                await fetchStatus();
            }
        } catch (err: any) {
            setErrorMsg(err?.message || 'নেটওয়ার্ক এরর হয়েছে।');
        } finally {
            setIsStarting(false);
        }
    };

    const handleStopLive = async () => {
        setIsStopping(true);
        try {
            await fetch('/api/studio/youtube-live', { method: 'DELETE' });
            await fetchStatus();
        } finally {
            setIsStopping(false);
        }
    };

    return (
        <div className="rounded-xl border border-rose-500/30 bg-[#081326] p-5 md:p-6 shadow-2xl space-y-5">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-600/20 border border-rose-500/40 text-rose-400">
                        <Radio className="h-5 w-5" />
                    </div>
                    <div>
                        <h2 className="text-base md:text-lg font-black text-white">
                            MP4 থেকে সরাসরি YouTube Live (FFmpeg)
                        </h2>
                        <p className="text-xs text-slate-400">
                            OBS ছাড়াই আপনার রেকর্ডেড MP4 ভিডিও সরাসরি YouTube-এ লাইভ চালান (লোকাল FFmpeg)
                        </p>
                    </div>
                </div>

                {status.running ? (
                    <div className="inline-flex items-center gap-2 rounded-full border border-rose-500/50 bg-rose-600/20 px-3.5 py-1.5 text-xs font-black text-rose-200">
                        <span className="h-2.5 w-2.5 rounded-full bg-rose-500 animate-ping" />
                        LIVE • {formatTimer(status.elapsedSec)}
                    </div>
                ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-bold text-slate-400">
                        অফলাইন
                    </span>
                )}
            </div>

            {errorMsg && (
                <div className="flex items-start gap-2 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
                    <AlertCircle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
                    <span>{errorMsg}</span>
                </div>
            )}

            {status.lastError && !errorMsg && (
                <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200">
                    <AlertCircle className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
                    <span>{status.lastError}</span>
                </div>
            )}

            {/* Controls Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Video Picker */}
                <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-300">
                        ১. রেকর্ডেড ভিডিও ফাইল (.mp4)
                    </label>
                    <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-dashed border-white/20 bg-black/30 px-4 py-3 hover:border-amber-400/60 transition-colors">
                        <div className="flex items-center gap-2.5 min-w-0">
                            <Upload className="h-4 w-4 text-amber-400 shrink-0" />
                            <span className="truncate text-xs font-bold text-slate-200">
                                {file
                                    ? `${file.name} (${(file.size / (1024 * 1024)).toFixed(1)} MB)`
                                    : 'কম্পিউটার থেকে MP4 ভিডিও বেছে নিন...'}
                            </span>
                        </div>
                        <input
                            type="file"
                            accept="video/mp4,video/webm,video/quicktime"
                            disabled={status.running || isStarting}
                            className="hidden"
                            onChange={(e) => setFile(e.target.files?.[0] || null)}
                        />
                    </label>
                </div>

                {/* YouTube Stream Key */}
                <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-300">
                        ২. YouTube Stream Key
                    </label>
                    <div className="relative">
                        <input
                            type={showKey ? 'text' : 'password'}
                            value={streamKey}
                            disabled={status.running || isStarting}
                            onChange={(e) => setStreamKey(e.target.value)}
                            placeholder="xxxx-xxxx-xxxx-xxxx-xxxx"
                            className="w-full rounded-lg border border-white/10 bg-black/40 py-2.5 pl-3.5 pr-10 text-xs font-mono text-white placeholder:text-slate-500 focus:border-rose-400 focus:outline-none"
                        />
                        <button
                            type="button"
                            onClick={() => setShowKey((s) => !s)}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white"
                            aria-label="Toggle Stream Key visibility"
                        >
                            {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                    </div>
                </div>

                {/* RTMP URL */}
                <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-300">
                        ৩. RTMP Server URL
                    </label>
                    <input
                        type="text"
                        value={rtmpUrl}
                        disabled={status.running || isStarting}
                        onChange={(e) => setRtmpUrl(e.target.value)}
                        className="w-full rounded-lg border border-white/10 bg-black/40 px-3.5 py-2.5 text-xs font-mono text-slate-200 focus:border-amber-400 focus:outline-none"
                    />
                </div>

                {/* Bitrate & Loop */}
                <div className="grid grid-cols-2 gap-3 items-end">
                    <div className="space-y-2">
                        <label className="block text-xs font-bold text-slate-300">
                            ভিডিও কোয়ালিটি (Bitrate)
                        </label>
                        <select
                            value={bitrate}
                            disabled={status.running || isStarting}
                            onChange={(e) => setBitrate(e.target.value)}
                            className="w-full rounded-lg border border-white/10 bg-[#0b1530] px-3 py-2.5 text-xs font-bold text-white"
                        >
                            <option value="2500k">720p (2500 kbps)</option>
                            <option value="4500k">1080p Standard (4500 kbps)</option>
                            <option value="6000k">1080p High (6000 kbps)</option>
                        </select>
                    </div>

                    <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-xs font-bold text-slate-200 cursor-pointer">
                        <input
                            type="checkbox"
                            disabled={status.running || isStarting}
                            checked={loop}
                            onChange={(e) => setLoop(e.target.checked)}
                            className="accent-rose-500"
                        />
                        <Repeat className="h-3.5 w-3.5 text-amber-300" />
                        লুপ (বারবার চলবে)
                    </label>
                </div>
            </div>

            {/* Action Button */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <p className="text-[11px] text-slate-400">
                    টিপস: YouTube Studio ➔ Go Live ➔ Stream ট্যাব থেকে আপনার <b>Stream Key</b> কপি করে এখানে বসান।
                </p>

                {status.running ? (
                    <button
                        onClick={handleStopLive}
                        disabled={isStopping}
                        className="inline-flex items-center gap-2 rounded-lg bg-slate-200 hover:bg-white px-5 py-2.5 text-xs md:text-sm font-black text-slate-950 shadow-lg transition-all disabled:opacity-60"
                    >
                        {isStopping ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <Square className="h-4 w-4 fill-current text-rose-600" />
                        )}
                        লাইভ বন্ধ করুন
                    </button>
                ) : (
                    <button
                        onClick={handleStartLive}
                        disabled={isStarting}
                        className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-rose-600 to-red-600 hover:brightness-110 px-6 py-2.5 text-xs md:text-sm font-black text-white shadow-lg transition-all disabled:opacity-60"
                    >
                        {isStarting ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <Radio className="h-4 w-4" />
                        )}
                        🔴 YouTube Live শুরু করুন
                    </button>
                )}
            </div>

            {/* Live FFmpeg Status Log */}
            {status.logs.length > 0 && (
                <div className="rounded-lg border border-white/10 bg-black/50 p-3 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-300">
                        {status.running ? (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                            <Terminal className="h-3.5 w-3.5 text-slate-400" />
                        )}
                        FFmpeg স্ট্রিম লগ
                    </div>
                    <div className="max-h-28 overflow-y-auto font-mono text-[11px] text-slate-300 space-y-0.5">
                        {status.logs.map((line, i) => (
                            <div key={i} className="truncate">
                                {line}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

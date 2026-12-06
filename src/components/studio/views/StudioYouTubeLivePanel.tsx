'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
    Radio,
    Square,
    Pause,
    Play,
    SkipBack,
    SkipForward,
    Shuffle,
    ArrowUp,
    ArrowDown,
    Save,
    RefreshCw,
    Image as ImageIcon,
    Upload,
    Eye,
    EyeOff,
    Repeat,
    Loader2,
    AlertCircle,
    CheckCircle2,
    Terminal,
    Cpu,
    Film,
    Youtube,
    ShieldCheck,
    Globe,
    Trash2,
    ListVideo,
    Plus,
    Link2,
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

interface LocalVideoItem {
    id: string;
    kind: 'file' | 'url';
    name: string;
    size: number;
    file?: File;
    url?: string;
    previewUrl: string;
}

interface LiveStatus {
    running: boolean;
    paused?: boolean;
    elapsedSec: number;
    filename: string;
    playMode?: 'single' | 'playlist';
    activeIndex?: number;
    queuedFiles?: { index: number; name: string; size: number; isUrl?: boolean }[];
    autoNext?: boolean;
    shuffle?: boolean;
    autoReconnect?: boolean;
    loop: boolean;
    rtmpServer: string;
    activePlatforms?: string[];
    logs: string[];
    lastError: string | null;
}

function formatTimer(sec: number) {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

const LS_SERVER_URL = 'deshexam_yt_live_server_url';
const LS_SERVER_SECRET = 'deshexam_yt_live_server_secret';
const LS_SAVED_PROFILE = 'deshexam_yt_live_saved_platforms_v1';

const INITIAL_PLATFORMS: PlatformDest[] = [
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

export default function StudioYouTubeLivePanel() {
    const [videos, setVideos] = useState<LocalVideoItem[]>([]);
    const [urlInput, setUrlInput] = useState('');
    const [selectedIdx, setSelectedIdx] = useState(0);
    const [playMode, setPlayMode] = useState<'single' | 'playlist'>('single');
    const [platforms, setPlatforms] = useState<PlatformDest[]>(INITIAL_PLATFORMS);
    const [profileSavedNotice, setProfileSavedNotice] = useState<string | null>(null);
    const [visibleKeys, setVisibleKeys] = useState<Record<string, boolean>>({});
    const [loop, setLoop] = useState(true);
    const [autoNext, setAutoNext] = useState(true);
    const [shuffle, setShuffle] = useState(false);
    const [autoReconnect, setAutoReconnect] = useState(true);
    const [mode, setMode] = useState<'copy' | 'encode'>('copy');
    const [bitrate, setBitrate] = useState('4500k');
    const [logoWatermark, setLogoWatermark] = useState(true);
    const [tickerText, setTickerText] = useState('ফ্রি মক টেস্ট ও PDF পেতে ভিজিট করুন DeshExam.app');

    const [serverTarget, setServerTarget] = useState<'local' | 'remote'>('local');
    const [remoteUrl, setRemoteUrl] = useState('');
    const [remoteSecret, setRemoteSecret] = useState('');

    const [isStarting, setIsStarting] = useState(false);
    const [isControlling, setIsControlling] = useState(false);
    const [isAppending, setIsAppending] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [status, setStatus] = useState<LiveStatus>({
        running: false,
        paused: false,
        elapsedSec: 0,
        filename: '',
        playMode: 'single',
        activeIndex: 0,
        queuedFiles: [],
        loop: false,
        rtmpServer: 'rtmp://a.rtmp.youtube.com/live2',
        activePlatforms: [],
        logs: [],
        lastError: null,
    });

    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const videosRef = useRef<LocalVideoItem[]>([]);
    videosRef.current = videos;

    useEffect(() => {
        return () => {
            videosRef.current.forEach((v) => {
                if (v.kind === 'file') URL.revokeObjectURL(v.previewUrl);
            });
        };
    }, []);

    useEffect(() => {
        try {
            const savedUrl = localStorage.getItem(LS_SERVER_URL) || '';
            const savedSec = localStorage.getItem(LS_SERVER_SECRET) || '';
            if (savedUrl) {
                setRemoteUrl(savedUrl);
                setServerTarget('remote');
            }
            if (savedSec) setRemoteSecret(savedSec);

            const savedProfile = localStorage.getItem(LS_SAVED_PROFILE);
            if (savedProfile) {
                const parsed = JSON.parse(savedProfile);
                if (Array.isArray(parsed) && parsed.length > 0) {
                    setPlatforms((prev) =>
                        prev.map((p) => {
                            const match = parsed.find((x: any) => x.id === p.id);
                            if (!match) return p;
                            return {
                                ...p,
                                enabled: Boolean(match.enabled),
                                rtmpUrl: String(match.rtmpUrl || p.rtmpUrl),
                                streamKey: String(match.streamKey || ''),
                            };
                        }),
                    );
                }
            }
        } catch {}
    }, []);

    const getEndpoint = useCallback(() => {
        if (serverTarget === 'remote') {
            const clean = remoteUrl.trim().replace(/\/+$/, '');
            return clean ? `${clean}/api/studio/youtube-live` : '';
        }
        return '/api/studio/youtube-live';
    }, [serverTarget, remoteUrl]);

    const getAuthHeaders = useCallback((): Record<string, string> => {
        if (serverTarget === 'remote' && remoteSecret.trim()) {
            return { 'x-stream-secret': remoteSecret.trim() };
        }
        return {};
    }, [serverTarget, remoteSecret]);

    const fetchStatus = useCallback(async () => {
        const endpoint = getEndpoint();
        if (!endpoint) return;
        try {
            const res = await fetch(endpoint, {
                cache: 'no-store',
                headers: getAuthHeaders(),
            });
            if (res.ok) {
                const data = await res.json();
                setStatus(data);
                if (data?.running && typeof data.activeIndex === 'number') {
                    setSelectedIdx(data.activeIndex);
                }
                if (typeof data?.shuffle === 'boolean') {
                    setShuffle(data.shuffle);
                }
            }
        } catch {
            // ignore transient polling errors
        }
    }, [getEndpoint, getAuthHeaders]);

    useEffect(() => {
        fetchStatus();
    }, [fetchStatus]);

    useEffect(() => {
        if (!status.running && !status.paused) return;
        const id = setInterval(fetchStatus, 2000);
        return () => clearInterval(id);
    }, [status.running, status.paused, fetchStatus]);

    const isSessionActive = status.running || Boolean(status.paused);

    const handleSaveProfile = () => {
        try {
            const compact = platforms.map((p) => ({
                id: p.id,
                enabled: p.enabled,
                rtmpUrl: p.rtmpUrl,
                streamKey: p.streamKey,
            }));
            localStorage.setItem(LS_SAVED_PROFILE, JSON.stringify(compact));
            setProfileSavedNotice('সেভ হয়েছে ✓');
            setTimeout(() => setProfileSavedNotice(null), 2000);
        } catch {}
    };

    const handleClearProfile = () => {
        try {
            localStorage.removeItem(LS_SAVED_PROFILE);
            setPlatforms(INITIAL_PLATFORMS);
            setProfileSavedNotice('মুছে ফেলা হয়েছে');
            setTimeout(() => setProfileSavedNotice(null), 2000);
        } catch {}
    };

    const appendToLiveSession = async (newFiles: File[], newUrls: { name: string; url: string }[]) => {
        const endpoint = getEndpoint();
        if (!endpoint) return false;
        setIsAppending(true);
        setErrorMsg(null);
        try {
            const fd = new FormData();
            newFiles.forEach((f) => fd.append('files', f));
            if (newUrls.length > 0) {
                fd.append('videoUrls', JSON.stringify(newUrls));
            }
            const res = await fetch(endpoint, {
                method: 'PUT',
                headers: getAuthHeaders(),
                body: fd,
            });
            const data = await res.json();
            if (!res.ok) {
                setErrorMsg(data?.error || 'লাইভ কিউ-তে ভিডিও যোগ করা যায়নি।');
                return false;
            }
            await fetchStatus();
            return true;
        } catch (err: any) {
            setErrorMsg(err?.message || 'লাইভ কিউ-তে ভিডিও যোগ করতে সমস্যা হয়েছে।');
            return false;
        } finally {
            setIsAppending(false);
        }
    };

    const handleAddVideos = async (fileList: FileList | null) => {
        if (!fileList || fileList.length === 0) return;
        setErrorMsg(null);
        const added: LocalVideoItem[] = [];
        const rawFiles: File[] = [];
        for (let i = 0; i < fileList.length; i++) {
            const f = fileList[i];
            if (f.type.startsWith('video/') || f.name.toLowerCase().endsWith('.mp4')) {
                rawFiles.push(f);
                added.push({
                    id: `${Date.now()}_${i}_${Math.random().toString(36).slice(2, 6)}`,
                    kind: 'file',
                    name: f.name,
                    size: f.size,
                    file: f,
                    previewUrl: URL.createObjectURL(f),
                });
            }
        }
        if (added.length === 0) return;
        if (fileInputRef.current) fileInputRef.current.value = '';

        if (isSessionActive) {
            const ok = await appendToLiveSession(rawFiles, []);
            if (ok) setVideos((prev) => [...prev, ...added]);
        } else {
            setVideos((prev) => [...prev, ...added]);
        }
    };

    const handleAddVideoUrl = async () => {
        const raw = urlInput.trim();
        if (!raw) return;
        if (!raw.startsWith('http://') && !raw.startsWith('https://')) {
            setErrorMsg('অনুগ্রহ করে সঠিক http:// বা https:// ভিডিও URL দিন।');
            return;
        }
        setErrorMsg(null);
        let label = 'Remote Video URL';
        try {
            const u = new URL(raw);
            const tail = decodeURIComponent(u.pathname.split('/').pop() || '');
            label = tail && tail !== 'view' ? tail : u.hostname;
        } catch {}

        const newItem: LocalVideoItem = {
            id: `url_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            kind: 'url',
            name: label,
            size: 0,
            url: raw,
            previewUrl: raw,
        };

        if (isSessionActive) {
            const ok = await appendToLiveSession([], [{ name: label, url: raw }]);
            if (ok) {
                setVideos((prev) => [...prev, newItem]);
                setUrlInput('');
            }
        } else {
            setVideos((prev) => [...prev, newItem]);
            setUrlInput('');
        }
    };

    const handleMoveVideo = async (idx: number, dir: -1 | 1) => {
        const target = idx + dir;
        if (target < 0 || target >= videos.length) return;
        setVideos((prev) => {
            const copy = [...prev];
            const [moved] = copy.splice(idx, 1);
            copy.splice(target, 0, moved);
            return copy;
        });
        if (selectedIdx === idx) setSelectedIdx(target);
        else if (selectedIdx === target) setSelectedIdx(idx);

        if (isSessionActive) {
            await handlePatchControl({ action: 'reorder', fromIndex: idx, toIndex: target });
        }
    };

    const handleRemoveVideo = (idx: number) => {
        setVideos((prev) => {
            const item = prev[idx];
            if (item && item.kind === 'file') URL.revokeObjectURL(item.previewUrl);
            const next = prev.filter((_, i) => i !== idx);
            if (selectedIdx >= next.length) {
                setSelectedIdx(Math.max(0, next.length - 1));
            }
            return next;
        });
    };

    const handleSaveRemoteConfig = (urlVal: string, secVal: string) => {
        setRemoteUrl(urlVal);
        setRemoteSecret(secVal);
        try {
            localStorage.setItem(LS_SERVER_URL, urlVal);
            localStorage.setItem(LS_SERVER_SECRET, secVal);
        } catch {}
    };

    const togglePlatform = (id: PlatformDest['id']) => {
        setPlatforms((prev) =>
            prev.map((p) => (p.id === id ? { ...p, enabled: !p.enabled } : p)),
        );
    };

    const updatePlatformField = (
        id: PlatformDest['id'],
        field: 'rtmpUrl' | 'streamKey',
        value: string,
    ) => {
        setPlatforms((prev) =>
            prev.map((p) => (p.id === id ? { ...p, [field]: value } : p)),
        );
    };

    const enabledPlatforms = platforms.filter((p) => p.enabled);
    const activePreviewVideo = videos[selectedIdx] || videos[0] || null;

    const handleStartLive = async () => {
        setErrorMsg(null);
        const endpoint = getEndpoint();
        if (!endpoint) {
            setErrorMsg('অনুগ্রহ করে আপনার Render / VPS সার্ভার URL দিন।');
            return;
        }
        if (videos.length === 0) {
            setErrorMsg('প্রথমে অন্তত একটি রেকর্ডেড MP4 ভিডিও বা URL যোগ করুন।');
            return;
        }
        if (enabledPlatforms.length === 0) {
            setErrorMsg('অন্তত একটি প্ল্যাটফর্ম (YouTube / Facebook / Twitch / Custom) অন করুন।');
            return;
        }

        const missingKey = enabledPlatforms.find((p) => !p.streamKey.trim());
        if (missingKey) {
            setErrorMsg(`${missingKey.name}-এর Stream Key দেওয়া হয়নি।`);
            return;
        }

        const payloadDests = enabledPlatforms.map((p) => ({
            id: p.id,
            name: p.name,
            rtmpUrl: p.rtmpUrl.trim(),
            streamKey: p.streamKey.trim(),
        }));

        setIsStarting(true);
        try {
            const fd = new FormData();
            const fileItems = videos.filter((v) => v.kind === 'file' && v.file);
            const urlItems = videos
                .filter((v) => v.kind === 'url' && v.url)
                .map((v) => ({ name: v.name, url: v.url! }));

            fileItems.forEach((v) => fd.append('files', v.file!));
            if (urlItems.length > 0) {
                fd.append('videoUrls', JSON.stringify(urlItems));
            }
            fd.append('destinations', JSON.stringify(payloadDests));
            fd.append('loop', String(loop));
            fd.append('autoNext', String(autoNext));
            fd.append('shuffle', String(shuffle));
            fd.append('autoReconnect', String(autoReconnect));
            fd.append('mode', mode);
            fd.append('bitrate', bitrate);
            fd.append('logoWatermark', String(logoWatermark));
            fd.append('tickerText', tickerText.trim());
            fd.append('playMode', videos.length > 1 ? playMode : 'single');
            fd.append('activeIndex', String(selectedIdx));

            const res = await fetch(endpoint, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: fd,
            });
            const data = await res.json();
            if (!res.ok) {
                setErrorMsg(data?.error || 'লাইভ শুরু করা যায়নি।');
            } else {
                await fetchStatus();
            }
        } catch (err: any) {
            setErrorMsg(
                err?.message ||
                    'সার্ভারের সাথে কানেক্ট করা যায়নি (Render ফ্রি সার্ভার হলে ৩০ সেকেন্ড অপেক্ষা করে আবার চেষ্টা করুন)।',
            );
        } finally {
            setIsStarting(false);
        }
    };

    const handlePatchControl = async (payload: Record<string, any>) => {
        const endpoint = getEndpoint();
        if (!endpoint) return;
        setErrorMsg(null);
        setIsControlling(true);
        try {
            const res = await fetch(endpoint, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    ...getAuthHeaders(),
                },
                body: JSON.stringify(payload),
            });
            const data = await res.json();
            if (!res.ok) {
                setErrorMsg(data?.error || 'কন্ট্রোল আপডেট করা যায়নি।');
            }
            await fetchStatus();
        } finally {
            setIsControlling(false);
        }
    };

    const handleStopLive = async () => {
        const endpoint = getEndpoint();
        if (!endpoint) return;
        setIsControlling(true);
        try {
            await fetch(endpoint, {
                method: 'DELETE',
                headers: getAuthHeaders(),
            });
            await fetchStatus();
        } finally {
            setIsControlling(false);
        }
    };

    const displayPlatforms =
        status.running && status.activePlatforms && status.activePlatforms.length > 0
            ? status.activePlatforms
            : enabledPlatforms.map((p) => p.name);

    return (
        <div className="space-y-5 w-full">
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 w-full">
                {/* LEFT HERO CARD: Active Live Stream Monitor & 16:9 Preview */}
                <div className="xl:col-span-7 flex flex-col justify-between rounded-xl border border-white/10 bg-[#0b1528] p-5 shadow-2xl gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-600/20 border border-rose-500/40 text-rose-400">
                                <Radio className="h-4 w-4" />
                            </div>
                            <div>
                                <h2 className="text-sm md:text-base font-bold text-white leading-tight">
                                    মাল্টি-প্ল্যাটফর্ম লাইভ মনিটর
                                </h2>
                                <p className="text-[11px] text-slate-400">
                                    {status.paused
                                        ? `পজ করা আছে: ${status.filename}`
                                        : status.running
                                          ? `চলছে: ${status.filename}`
                                          : activePreviewVideo
                                            ? `নির্বাচিত: ${activePreviewVideo.name}`
                                            : 'একাধিক MP4 বা URL যোগ করে যেকোনো ভিডিও লাইভ করুন'}
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
                                <Cpu className="h-3 w-3" />
                                {mode === 'copy' ? 'Direct Copy' : `x264 (${bitrate})`}
                            </span>
                            {autoReconnect && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-bold text-cyan-300">
                                    <RefreshCw className="h-3 w-3" />
                                    Auto-Reconnect
                                </span>
                            )}
                            {loop && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-1 text-[11px] font-bold text-amber-300">
                                    <Repeat className="h-3 w-3" />
                                    24/7
                                </span>
                            )}
                        </div>
                    </div>

                    {/* 16:9 Broadcast Preview Frame */}
                    <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-white/10 bg-[#040916] flex items-center justify-center">
                        {activePreviewVideo ? (
                            <video
                                key={activePreviewVideo.id}
                                src={activePreviewVideo.previewUrl}
                                controls
                                muted
                                loop
                                playsInline
                                className="h-full w-full object-contain bg-black"
                            />
                        ) : (
                            <div className="flex flex-col items-center justify-center gap-3 p-6 text-center">
                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-amber-400">
                                    <Film className="h-7 w-7" />
                                </div>
                                <div className="space-y-1">
                                    <p className="text-sm font-bold text-white">
                                        একাধিক MP4 ভিডিও বা URL যোগ করুন
                                    </p>
                                    <p className="text-xs text-slate-400 max-w-sm">
                                        একটি শেষ হলে পরের ভিডিও অটো চালু হবে — লাইভ চলাকালীনই Prev/Next, Shuffle, Pause ও নতুন ভিডিও যোগ করতে পারবেন।
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-400/15 hover:bg-amber-400/25 px-3.5 py-2 text-xs font-bold text-amber-200 transition-colors"
                                >
                                    <Upload className="h-3.5 w-3.5" />
                                    ভিডিও ফাইল যোগ করুন
                                </button>
                            </div>
                        )}

                        {/* LIVE / PAUSED / OFFLINE Badge */}
                        <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2">
                            {status.paused ? (
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-3 py-1 text-xs font-bold text-slate-950 shadow-lg">
                                    <Pause className="h-3 w-3 fill-current" />
                                    PAUSED {formatTimer(status.elapsedSec)}
                                </span>
                            ) : status.running ? (
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-3 py-1 text-xs font-bold text-white shadow-lg shadow-rose-600/40">
                                    <span className="h-2 w-2 rounded-full bg-white animate-ping" />
                                    LIVE {formatTimer(status.elapsedSec)}
                                </span>
                            ) : (
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/70 backdrop-blur-md px-3 py-1 text-xs font-bold text-slate-300">
                                    <span className="h-2 w-2 rounded-full bg-slate-500" />
                                    OFFLINE
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Active Destinations + Prev / Pause / Next / Stop Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#060d1f] px-3.5 py-2.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                            {displayPlatforms.map((name) => (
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
                                    {status.running && !status.paused && (
                                        <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                                    )}
                                </span>
                            ))}
                        </div>

                        {isSessionActive && (
                            <div className="flex flex-wrap items-center gap-1.5">
                                {videos.length > 1 && (
                                    <button
                                        onClick={() => handlePatchControl({ action: 'prev' })}
                                        disabled={isControlling}
                                        className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.06] hover:bg-white/15 px-2.5 py-1.5 text-xs font-bold text-white disabled:opacity-50"
                                        title="আগের ভিডিও"
                                    >
                                        <SkipBack className="h-3.5 w-3.5" />
                                    </button>
                                )}

                                {status.paused ? (
                                    <button
                                        onClick={() => handlePatchControl({ action: 'resume' })}
                                        disabled={isControlling}
                                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 px-3 py-1.5 text-xs font-bold text-slate-950 shadow disabled:opacity-60"
                                    >
                                        {isControlling ? (
                                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                        ) : (
                                            <Play className="h-3.5 w-3.5 fill-current" />
                                        )}
                                        রিজিউম
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => handlePatchControl({ action: 'pause' })}
                                        disabled={isControlling}
                                        className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 px-3 py-1.5 text-xs font-bold text-slate-950 shadow disabled:opacity-60"
                                    >
                                        {isControlling ? (
                                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                        ) : (
                                            <Pause className="h-3.5 w-3.5 fill-current" />
                                        )}
                                        পজ
                                    </button>
                                )}

                                {videos.length > 1 && (
                                    <button
                                        onClick={() => handlePatchControl({ action: 'next' })}
                                        disabled={isControlling}
                                        className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.06] hover:bg-white/15 px-2.5 py-1.5 text-xs font-bold text-white disabled:opacity-50"
                                        title="পরের ভিডিও"
                                    >
                                        <SkipForward className="h-3.5 w-3.5" />
                                    </button>
                                )}

                                {videos.length > 1 && (
                                    <button
                                        onClick={() => {
                                            const nextVal = !shuffle;
                                            setShuffle(nextVal);
                                            handlePatchControl({ action: 'toggleShuffle', shuffle: nextVal });
                                        }}
                                        disabled={isControlling}
                                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors ${
                                            shuffle
                                                ? 'border-purple-400 bg-purple-500/20 text-purple-200'
                                                : 'border-white/15 bg-white/[0.05] text-slate-300 hover:bg-white/10'
                                        }`}
                                        title="Shuffle মোড"
                                    >
                                        <Shuffle className="h-3.5 w-3.5" />
                                    </button>
                                )}

                                <button
                                    onClick={handleStopLive}
                                    disabled={isControlling}
                                    className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 px-3 py-1.5 text-xs font-bold text-white shadow disabled:opacity-60"
                                >
                                    <Square className="h-3.5 w-3.5 fill-current" />
                                    বন্ধ
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Compact FFmpeg Telemetry Console */}
                    <div className="rounded-lg border border-white/10 bg-[#040916] p-3 space-y-1.5">
                        <div className="flex items-center justify-between text-[11px]">
                            <span className="flex items-center gap-1.5 font-bold text-emerald-300">
                                <Terminal className="h-3.5 w-3.5" />
                                FFmpeg টেলিমেট্রি ও লগ
                            </span>
                            <span className="font-mono text-slate-500">
                                {status.paused ? 'paused' : status.running ? 'streaming' : 'idle'}
                            </span>
                        </div>
                        <div className="max-h-24 overflow-y-auto font-mono text-[11px] text-slate-300 space-y-0.5">
                            {status.logs.length > 0 ? (
                                status.logs.map((line, i) => (
                                    <div key={i} className="truncate">
                                        {line}
                                    </div>
                                ))
                            ) : (
                                <div className="text-slate-500">
                                    রেডি — লাইভ শুরু করলে এখানে রিয়েল-টাইম বিটরেট ও ফ্রেম স্ট্যাটাস দেখাবে।
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* RIGHT SETUP CARD: Quick Multistream Setup */}
                <div className="xl:col-span-5 flex flex-col justify-between rounded-xl border border-white/10 bg-[#0b1528] p-5 shadow-2xl space-y-4">
                    <div className="space-y-4">
                        <div className="flex items-center justify-between border-b border-white/10 pb-3">
                            <h3 className="text-sm md:text-base font-bold text-white">
                                মাল্টি-প্ল্যাটফর্ম স্ট্রিম সেটআপ
                            </h3>
                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                                <ShieldCheck className="h-3 w-3" />
                                {enabledPlatforms.length}টি সক্রিয়
                            </span>
                        </div>

                        {errorMsg && (
                            <div className="flex items-start gap-2 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
                                <AlertCircle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
                                <span>{errorMsg}</span>
                            </div>
                        )}

                        {/* Server Target */}
                        <div className="space-y-2">
                            <label className="block text-xs font-bold text-slate-300">
                                ১. স্ট্রিম সার্ভার
                            </label>
                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    type="button"
                                    disabled={isSessionActive || isStarting}
                                    onClick={() => setServerTarget('local')}
                                    className={`rounded-lg border py-2 text-xs font-bold transition-colors ${
                                        serverTarget === 'local'
                                            ? 'border-amber-400 bg-amber-400/15 text-amber-200'
                                            : 'border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/10'
                                    }`}
                                >
                                    লোকাল পিসি
                                </button>
                                <button
                                    type="button"
                                    disabled={isSessionActive || isStarting}
                                    onClick={() => setServerTarget('remote')}
                                    className={`rounded-lg border py-2 text-xs font-bold transition-colors ${
                                        serverTarget === 'remote'
                                            ? 'border-amber-400 bg-amber-400/15 text-amber-200'
                                            : 'border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/10'
                                    }`}
                                >
                                    Render / VPS URL
                                </button>
                            </div>

                            {serverTarget === 'remote' && (
                                <div className="grid grid-cols-1 gap-2 pt-1">
                                    <input
                                        type="url"
                                        value={remoteUrl}
                                        disabled={isSessionActive || isStarting}
                                        onChange={(e) => handleSaveRemoteConfig(e.target.value, remoteSecret)}
                                        placeholder="https://your-stream-server.onrender.com"
                                        className="w-full rounded-lg border border-white/10 bg-[#060d1f] px-3 py-2 text-xs font-mono text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                                    />
                                    <input
                                        type="password"
                                        value={remoteSecret}
                                        disabled={isSessionActive || isStarting}
                                        onChange={(e) => handleSaveRemoteConfig(remoteUrl, e.target.value)}
                                        placeholder="Stream Server Secret Key (ঐচ্ছিক)"
                                        className="w-full rounded-lg border border-white/10 bg-[#060d1f] px-3 py-2 text-xs font-mono text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                                    />
                                </div>
                            )}
                        </div>

                        {/* Multi-Platform Toggle Pills + Saved Stream Key Profile */}
                        <div className="space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                                <label className="block text-xs font-bold text-slate-300">
                                    ২. প্ল্যাটফর্ম ও Stream Key
                                </label>
                                <div className="flex items-center gap-1.5">
                                    {profileSavedNotice && (
                                        <span className="text-[10px] font-bold text-emerald-300">
                                            {profileSavedNotice}
                                        </span>
                                    )}
                                    <button
                                        type="button"
                                        onClick={handleSaveProfile}
                                        className="inline-flex items-center gap-1 rounded-md border border-emerald-400/35 bg-emerald-500/15 hover:bg-emerald-500/25 px-2 py-1 text-[10px] font-bold text-emerald-200"
                                        title="Stream Key ব্রাউজারে সেভ রাখুন"
                                    >
                                        <Save className="h-3 w-3" />
                                        প্রোফাইল সেভ
                                    </button>
                                    <button
                                        type="button"
                                        disabled={isSessionActive}
                                        onClick={handleClearProfile}
                                        className="rounded-md border border-white/10 bg-white/5 hover:bg-white/10 px-2 py-1 text-[10px] font-bold text-slate-400 hover:text-rose-300 disabled:opacity-40"
                                        title="সেভ করা প্রোফাইল মুছুন"
                                    >
                                        রিসেট
                                    </button>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-1.5">
                                {platforms.map((p) => (
                                    <button
                                        key={p.id}
                                        type="button"
                                        disabled={isSessionActive || isStarting}
                                        onClick={() => togglePlatform(p.id)}
                                        className={`rounded-lg border px-2.5 py-2 text-xs font-bold transition-all text-left flex items-center justify-between ${
                                            p.enabled
                                                ? p.accent
                                                : 'border-white/10 bg-white/[0.03] text-slate-400 hover:text-slate-200'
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
                                        <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
                                            <span>{p.name}</span>
                                            <span className="font-mono text-[10px] text-slate-500 truncate max-w-[180px]">
                                                {p.rtmpUrl}
                                            </span>
                                        </div>
                                        {p.editableUrl && (
                                            <input
                                                type="text"
                                                value={p.rtmpUrl}
                                                disabled={isSessionActive || isStarting}
                                                onChange={(e) =>
                                                    updatePlatformField(p.id, 'rtmpUrl', e.target.value)
                                                }
                                                placeholder="rtmp://your-rtmp-server/live"
                                                className="w-full rounded-md border border-white/10 bg-black/40 px-2.5 py-1.5 text-xs font-mono text-slate-200 focus:border-amber-400 focus:outline-none"
                                            />
                                        )}
                                        <div className="relative">
                                            <input
                                                type={visibleKeys[p.id] ? 'text' : 'password'}
                                                value={p.streamKey}
                                                disabled={isSessionActive || isStarting}
                                                onChange={(e) =>
                                                    updatePlatformField(p.id, 'streamKey', e.target.value)
                                                }
                                                placeholder={`${p.name} Stream Key দিন...`}
                                                className="w-full rounded-md border border-white/10 bg-black/40 py-1.5 pl-2.5 pr-8 text-xs font-mono text-white placeholder:text-slate-500 focus:border-rose-400 focus:outline-none"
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
                                                aria-label={`Toggle ${p.name} key`}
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

                        {/* Encoding, Watermark, Ticker & Automation Controls */}
                        <div className="space-y-2">
                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    type="button"
                                    disabled={isSessionActive || isStarting}
                                    onClick={() => setMode('copy')}
                                    className={`rounded-lg border py-2 text-xs font-bold transition-colors ${
                                        mode === 'copy'
                                            ? 'border-emerald-400 bg-emerald-500/15 text-emerald-200'
                                            : 'border-white/10 bg-white/[0.03] text-slate-300'
                                    }`}
                                >
                                    Direct Copy (-c copy)
                                </button>
                                <button
                                    type="button"
                                    disabled={isSessionActive || isStarting}
                                    onClick={() => setMode('encode')}
                                    className={`rounded-lg border py-2 text-xs font-bold transition-colors ${
                                        mode === 'encode'
                                            ? 'border-amber-400 bg-amber-400/15 text-amber-200'
                                            : 'border-white/10 bg-white/[0.03] text-slate-300'
                                    }`}
                                >
                                    Re-encode + লোগো/টিকার
                                </button>
                            </div>

                            {mode === 'encode' && (
                                <div className="rounded-lg border border-amber-400/25 bg-amber-500/10 p-3 space-y-2.5">
                                    <div className="grid grid-cols-2 gap-2 items-center">
                                        <select
                                            value={bitrate}
                                            disabled={isSessionActive || isStarting}
                                            onChange={(e) => setBitrate(e.target.value)}
                                            className="rounded-lg border border-white/10 bg-[#060d1f] px-2.5 py-1.5 text-xs font-bold text-white"
                                        >
                                            <option value="2500k">720p (2500k)</option>
                                            <option value="4500k">1080p (4500k)</option>
                                            <option value="6000k">1080p High (6000k)</option>
                                        </select>
                                        <label className="flex items-center gap-1.5 text-xs font-bold text-amber-200 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                disabled={isSessionActive || isStarting}
                                                checked={logoWatermark}
                                                onChange={(e) => setLogoWatermark(e.target.checked)}
                                                className="accent-amber-400"
                                            />
                                            <ImageIcon className="h-3.5 w-3.5" />
                                            DeshExam লোগো
                                        </label>
                                    </div>
                                    <input
                                        type="text"
                                        value={tickerText}
                                        disabled={isSessionActive || isStarting}
                                        onChange={(e) => setTickerText(e.target.value)}
                                        placeholder="নিচে স্ক্রলিং টেক্সট (ফাঁকা রাখলে দেখাবে না)..."
                                        className="w-full rounded-md border border-white/10 bg-[#060d1f] px-2.5 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                                    />
                                </div>
                            )}

                            {/* Automation Toggles Grid */}
                            <div className="grid grid-cols-2 gap-2">
                                <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#060d1f] px-3 py-2 text-xs font-bold text-slate-200 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        disabled={isSessionActive || isStarting}
                                        checked={loop}
                                        onChange={(e) => setLoop(e.target.checked)}
                                        className="accent-rose-500"
                                    />
                                    <Repeat className="h-3.5 w-3.5 text-amber-300" />
                                    24/7 লুপ
                                </label>

                                <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#060d1f] px-3 py-2 text-xs font-bold text-slate-200 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        disabled={isSessionActive || isStarting}
                                        checked={shuffle}
                                        onChange={(e) => setShuffle(e.target.checked)}
                                        className="accent-purple-400"
                                    />
                                    <Shuffle className="h-3.5 w-3.5 text-purple-300" />
                                    Shuffle
                                </label>

                                <label className="flex items-center gap-2 rounded-lg border border-cyan-400/25 bg-cyan-500/10 px-3 py-2 text-xs font-bold text-cyan-200 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        disabled={isSessionActive || isStarting}
                                        checked={autoNext}
                                        onChange={(e) => setAutoNext(e.target.checked)}
                                        className="accent-cyan-400"
                                    />
                                    অটো নেক্সট
                                </label>

                                <label className="flex items-center gap-2 rounded-lg border border-emerald-400/25 bg-emerald-500/10 px-3 py-2 text-xs font-bold text-emerald-200 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        disabled={isSessionActive || isStarting}
                                        checked={autoReconnect}
                                        onChange={(e) => setAutoReconnect(e.target.checked)}
                                        className="accent-emerald-400"
                                    />
                                    অটো-রিকানেক্ট
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* Primary CTA */}
                    <div className="pt-2">
                        {isSessionActive ? (
                            <div className="grid grid-cols-2 gap-2">
                                {status.paused ? (
                                    <button
                                        onClick={() => handlePatchControl({ action: 'resume' })}
                                        disabled={isControlling}
                                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 py-3 text-sm font-bold text-slate-950 shadow-lg"
                                    >
                                        <Play className="h-4 w-4 fill-current" />
                                        রিজিউম
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => handlePatchControl({ action: 'pause' })}
                                        disabled={isControlling}
                                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 py-3 text-sm font-bold text-slate-950 shadow-lg"
                                    >
                                        <Pause className="h-4 w-4 fill-current" />
                                        পজ করুন
                                    </button>
                                )}
                                <button
                                    onClick={handleStopLive}
                                    disabled={isControlling}
                                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-200 hover:bg-white py-3 text-sm font-bold text-slate-950 shadow-lg"
                                >
                                    <Square className="h-4 w-4 fill-current text-rose-600" />
                                    বন্ধ করুন
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={handleStartLive}
                                disabled={isStarting}
                                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 hover:brightness-110 py-3 text-sm font-bold text-white shadow-lg shadow-rose-600/25 transition-all disabled:opacity-60"
                            >
                                {isStarting ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    <Radio className="h-4 w-4" />
                                )}
                                {enabledPlatforms.length > 1
                                    ? `${enabledPlatforms.length}টি প্ল্যাটফর্মে লাইভ শুরু করুন`
                                    : 'লাইভ শুরু করুন'}
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* BOTTOM SECTION: Multi-Video Library, Reorder, & Live Queue Add */}
            <div className="rounded-xl border border-white/10 bg-[#0b1528] p-5 shadow-2xl space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                        <ListVideo className="h-5 w-5 text-amber-400" />
                        <div>
                            <h3 className="text-sm md:text-base font-bold text-white">
                                ভিডিও লাইব্রেরি ও লাইভ সুইচার ({videos.length}টি ভিডিও)
                            </h3>
                            <p className="text-[11px] text-slate-400">
                                লাইভ চলাকালীনই নতুন MP4 বা URL যোগ করুন, অর্ডার (↑/↓) বদলান অথবা যেকোনো ভিডিওতে সুইচ করুন
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 px-3.5 py-2 text-xs font-bold text-slate-950 transition-colors">
                            {isAppending ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <Plus className="h-4 w-4" />
                            )}
                            {isSessionActive ? 'লাইভ কিউ-তে MP4 যোগ করুন' : 'ভিডিও যোগ করুন'}
                            <input
                                ref={fileInputRef}
                                type="file"
                                multiple
                                accept="video/mp4,video/webm,video/quicktime"
                                disabled={isStarting || isAppending}
                                className="hidden"
                                onChange={(e) => handleAddVideos(e.target.files)}
                            />
                        </label>
                    </div>
                </div>

                {/* Add Video via Direct MP4 / Firebase / Google Drive URL (Works even while LIVE!) */}
                <div className="flex flex-col sm:flex-row gap-2">
                    <div className="relative flex-1">
                        <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-cyan-400" />
                        <input
                            type="url"
                            value={urlInput}
                            disabled={isStarting || isAppending}
                            onChange={(e) => setUrlInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleAddVideoUrl();
                                }
                            }}
                            placeholder="সরাসরি MP4 / Firebase Storage / Google Drive লিংক পেস্ট করুন (লাইভ চলাকালীনও যোগ করা যাবে)..."
                            className="w-full rounded-lg border border-white/10 bg-[#060d1f] py-2 pl-9 pr-3 text-xs font-mono text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                        />
                    </div>
                    <button
                        type="button"
                        disabled={isStarting || isAppending || !urlInput.trim()}
                        onClick={handleAddVideoUrl}
                        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-cyan-400/40 bg-cyan-500/15 hover:bg-cyan-500/25 px-4 py-2 text-xs font-bold text-cyan-200 transition-colors disabled:opacity-40"
                    >
                        {isAppending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Link2 className="h-3.5 w-3.5" />}
                        URL যোগ করুন
                    </button>
                </div>

                {videos.length === 0 ? (
                    <div
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                            e.preventDefault();
                            handleAddVideos(e.dataTransfer.files);
                        }}
                        className="rounded-xl border border-dashed border-white/15 bg-[#060d1f] p-8 text-center text-xs text-slate-400"
                    >
                        এখানে একাধিক `.mp4` ভিডিও ড্র্যাগ করে ছাড়ুন অথবা উপরের <b>“ভিডিও যোগ করুন”</b> / <b>“URL যোগ করুন”</b> ব্যবহার করুন।
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {videos.map((v, idx) => {
                            const isSelected = selectedIdx === idx;
                            const isCurrentlyLive =
                                isSessionActive &&
                                status.playMode === 'single' &&
                                status.activeIndex === idx;

                            return (
                                <div
                                    key={v.id}
                                    onClick={() => setSelectedIdx(idx)}
                                    className={`cursor-pointer rounded-xl border p-3.5 transition-all flex flex-col justify-between gap-3 ${
                                        isCurrentlyLive
                                            ? 'border-rose-500 bg-rose-500/10'
                                            : isSelected
                                              ? 'border-amber-400/60 bg-amber-400/10'
                                              : 'border-white/10 bg-[#060d1f] hover:border-white/25'
                                    }`}
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-1.5">
                                                <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-bold text-slate-300">
                                                    #{idx + 1}
                                                </span>
                                                {v.kind === 'url' && (
                                                    <span className="rounded bg-cyan-500/20 border border-cyan-400/35 px-1.5 py-0.5 text-[10px] font-bold text-cyan-300">
                                                        URL
                                                    </span>
                                                )}
                                                {isCurrentlyLive && (
                                                    <span className="rounded bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                                                        {status.paused ? 'PAUSED' : 'ON AIR'}
                                                    </span>
                                                )}
                                            </div>
                                            <p className="mt-1.5 truncate text-xs font-bold text-white">
                                                {v.name}
                                            </p>
                                            <p className="text-[11px] text-slate-400 truncate">
                                                {v.kind === 'url'
                                                    ? v.url
                                                    : `${(v.size / (1024 * 1024)).toFixed(1)} MB`}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-0.5 shrink-0">
                                            <button
                                                type="button"
                                                disabled={idx === 0 || isControlling}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleMoveVideo(idx, -1);
                                                }}
                                                className="p-1 text-slate-400 hover:text-white disabled:opacity-25"
                                                title="উপরে নিন"
                                            >
                                                <ArrowUp className="h-3.5 w-3.5" />
                                            </button>
                                            <button
                                                type="button"
                                                disabled={idx === videos.length - 1 || isControlling}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleMoveVideo(idx, 1);
                                                }}
                                                className="p-1 text-slate-400 hover:text-white disabled:opacity-25"
                                                title="নিচে নিন"
                                            >
                                                <ArrowDown className="h-3.5 w-3.5" />
                                            </button>
                                            {!isSessionActive && (
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleRemoveVideo(idx);
                                                    }}
                                                    className="p-1 text-slate-500 hover:text-rose-400"
                                                    title="মুছুন"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        {isSessionActive ? (
                                            <button
                                                type="button"
                                                disabled={isControlling || isCurrentlyLive}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setSelectedIdx(idx);
                                                    handlePatchControl({ action: 'switch', videoIndex: idx });
                                                }}
                                                className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:bg-white/10 disabled:text-slate-400 py-1.5 text-xs font-bold text-white transition-colors"
                                            >
                                                <Play className="h-3 w-3 fill-current" />
                                                {isCurrentlyLive ? 'এখন চলছে' : 'এই ভিডিওটি লাইভ করুন'}
                                            </button>
                                        ) : (
                                            <span className="text-[11px] font-semibold text-slate-400">
                                                {isSelected ? '✓ প্রিভিউতে নির্বাচিত' : 'প্রিভিউ দেখতে ক্লিক করুন'}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

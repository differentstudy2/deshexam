'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
    Radio,
    Tv,
    Volume2,
    Copy,
    Check,
    ExternalLink,
    Play,
    Sparkles,
    Youtube,
    Facebook,
    Layers,
    Share2,
    Mic,
    Sliders,
    MessageSquare,
    Eye
} from 'lucide-react';

interface StudioBroadcastConsoleProps {
    tests: any[];
    onLaunchOverlay: (test: any) => void;
    onLaunchPlayer: (test: any) => void;
}

export default function StudioBroadcastConsole({
    tests,
    onLaunchOverlay,
    onLaunchPlayer,
}: StudioBroadcastConsoleProps) {
    // Streaming status
    const [isLive, setIsLive] = useState(false);
    const [liveTime, setLiveTime] = useState(0);
    const [streamPlatform, setStreamPlatform] = useState<'obs' | 'youtube' | 'facebook'>('obs');
    const [copiedKey, setCopiedKey] = useState<string | null>(null);

    // Broadcast Graphics State
    const [showLowerThird, setShowLowerThird] = useState(true);
    const [teacherName, setTeacherName] = useState('মোশাররফ হোসেন');
    const [teacherRole, setTeacherRole] = useState('সিনিয়র শিক্ষক, গণিত ও বিজ্ঞান');
    const [topicTitle, setTopicTitle] = useState('মাধ্যমিক টেস্ট প্রস্তুতি — অধ্যায়ভিত্তিক লাইভ এমসিকিউ');

    // Ticker state
    const [showTicker, setShowTicker] = useState(true);
    const [tickerText, setTickerText] = useState('🔴 লাইভ ক্লাস চলছে • প্রতিদিনের ফ্রি মক টেস্ট ও লাইভ কুইজে অংশ নিন DeshExam-এ • কমেন্টে আপনার উত্তর জানান');
    const [tickerSpeed, setTickerSpeed] = useState<'slow' | 'normal' | 'fast'>('normal');

    // Branding state
    const [showWatermark, setShowWatermark] = useState(true);
    const [channelName, setChannelName] = useState('DeshExam Live');

    // Selected test for broadcasting
    const [selectedTestSlug, setSelectedTestSlug] = useState<string>(tests[0]?.slug || tests[0]?.id || '');

    // Timer logic
    useEffect(() => {
        let interval: NodeJS.Timeout | null = null;
        if (isLive) {
            interval = setInterval(() => setLiveTime(t => t + 1), 1000);
        } else {
            setLiveTime(0);
        }
        return () => {
            if (interval) clearInterval(interval);
        };
    }, [isLive]);

    const formatTimer = (seconds: number) => {
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        if (hrs > 0) {
            return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    // Soundboard trigger with audio element and fallback synthesizer
    const playSound = (type: 'correct' | 'wrong' | 'win' | 'wow' | 'ticking') => {
        try {
            const soundMap: Record<string, string> = {
                correct: '/audio/correct-pop.mp3',
                wrong: '/audio/incorrect-293358.mp3',
                win: '/audio/win.mp3',
                wow: '/audio/wow.mp3',
                ticking: '/audio/Ticking_Margin.mp3',
            };
            const audio = new Audio(soundMap[type] || '/audio/correct-pop.mp3');
            audio.volume = 0.8;
            audio.play().catch(() => {
                // Fallback Web Audio synth
                playSynthSound(type);
            });
        } catch {
            playSynthSound(type);
        }
    };

    const playSynthSound = (type: string) => {
        try {
            const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);

            if (type === 'correct') {
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(523.25, ctx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(1046.5, ctx.currentTime + 0.3);
                gain.gain.setValueAtTime(0.3, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
                osc.start();
                osc.stop(ctx.currentTime + 0.3);
            } else if (type === 'wrong') {
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(180, ctx.currentTime);
                osc.frequency.linearRampToValueAtTime(90, ctx.currentTime + 0.4);
                gain.gain.setValueAtTime(0.3, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
                osc.start();
                osc.stop(ctx.currentTime + 0.4);
            } else {
                osc.type = 'sine';
                osc.frequency.setValueAtTime(440, ctx.currentTime);
                gain.gain.setValueAtTime(0.2, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
                osc.start();
                osc.stop(ctx.currentTime + 0.2);
            }
        } catch {
            // Ignore if audio context fails
        }
    };

    const copyToClipboard = (text: string, key: string) => {
        navigator.clipboard.writeText(text);
        setCopiedKey(key);
        setTimeout(() => setCopiedKey(null), 2500);
    };

    const currentOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://deshexam.com';
    const activeTest = tests.find(t => (t.slug || t.id) === selectedTestSlug) || tests[0];
    const obsUrl = `${currentOrigin}/presentation/${selectedTestSlug || 'demo'}?obs=1&clean=1`;

    return (
        <div className="flex flex-col gap-6">
            {/* Header Banner */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-3xl border border-white/10 bg-gradient-to-r from-blue-950/60 via-slate-900 to-indigo-950/50 shadow-2xl">
                <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-400 border border-rose-500/30">
                        <Radio className={`h-6 w-6 ${isLive ? 'animate-pulse text-rose-500' : ''}`} />
                    </div>
                    <div>
                        <div className="flex items-center gap-3">
                            <h2 className="text-xl md:text-2xl font-black text-white">লাইভ ব্রডকাস্ট কনসোল</h2>
                            {isLive ? (
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500 px-3 py-0.5 text-xs font-black text-white shadow-lg animate-pulse">
                                    <span className="h-2 w-2 rounded-full bg-white"></span>
                                    ON AIR ({formatTimer(liveTime)})
                                </span>
                            ) : (
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-800 border border-slate-700 px-3 py-0.5 text-xs font-semibold text-slate-300">
                                    🟢 STANDBY
                                </span>
                            )}
                        </div>
                        <p className="text-xs md:text-sm text-slate-400 mt-1">
                            YouTube, Facebook Live এবং OBS Studio-এর জন্য রিয়েল-টাইম ক্লাস প্রেজেন্টেশন ও ব্রডকাস্ট কন্ট্রোল রুম
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setIsLive(!isLive)}
                        className={`inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 font-black text-sm md:text-base shadow-xl transition-all ${
                            isLive
                                ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-900/50'
                                : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-emerald-900/50'
                        }`}
                    >
                        <Radio className="h-4 w-4" />
                        {isLive ? 'লাইভ সমাপ্ত করুন (End Live)' : 'লাইভ শুরু করুন (Go Live)'}
                    </button>
                </div>
            </div>

            {/* Main Stage Grid: Live Stream Monitor (Left) & Control Deck (Right) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* 16:9 Stream Preview Monitor (7 cols) */}
                <div className="lg:col-span-7 flex flex-col gap-3">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-400 px-1">
                        <span className="flex items-center gap-1.5">
                            <Tv className="h-4 w-4 text-blue-400" />
                            স্ট্রিং আউটপুট প্রিভিউ (16:9 Live Monitor)
                        </span>
                        <span className="text-slate-500">1920 × 1080 Full HD</span>
                    </div>

                    {/* Virtual 16:9 Canvas Screen */}
                    <div className="relative aspect-video w-full rounded-2xl border border-white/15 bg-gradient-to-br from-slate-950 via-[#0a1122] to-slate-900 overflow-hidden shadow-2xl flex flex-col justify-between p-4 select-none">
                        {/* Top Overlay: Watermark & On-Air Badge */}
                        <div className="flex items-center justify-between z-10">
                            {showWatermark ? (
                                <div className="flex items-center gap-2 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 px-3 py-1.5 text-xs font-black text-white">
                                    <span className="h-2 w-2 rounded-full bg-amber-400"></span>
                                    {channelName}
                                </div>
                            ) : <div />}

                            {isLive && (
                                <div className="flex items-center gap-2 rounded-xl bg-rose-600/90 backdrop-blur-md px-3 py-1 text-xs font-black text-white shadow-lg animate-pulse">
                                    <span>🔴 LIVE</span>
                                    <span className="text-[10px] font-mono opacity-80">{formatTimer(liveTime)}</span>
                                </div>
                            )}
                        </div>

                        {/* Center Stage: Mock Active Question / Slide */}
                        <div className="my-auto text-center px-4 z-10">
                            <span className="inline-block rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30 px-3 py-1 text-xs font-bold mb-2">
                                {activeTest?.type || 'লাইভ কুইজ ও মক টেস্ট'}
                            </span>
                            <h3 className="text-lg md:text-xl font-black text-white max-w-xl mx-auto leading-relaxed">
                                {activeTest?.title || 'মাধ্যমিক ভৌত বিজ্ঞান — আলোর প্রতিসরণ ও লেন্স'}
                            </h3>
                            <p className="text-xs text-slate-400 mt-2">
                                (ব্রডকাস্ট চলাকালীন প্রেজেন্টেশন স্লাইড ও ছাত্র-ছাত্রীদের লাইভ ভোট এখানে দেখাবে)
                            </p>
                        </div>

                        {/* Simulated Presenter WebCam PiP in Corner */}
                        <div className="absolute right-4 bottom-14 h-24 w-24 md:h-28 md:w-28 rounded-full border-2 border-amber-400 bg-slate-800/90 shadow-2xl flex flex-col items-center justify-center text-center p-2 z-20 backdrop-blur-sm overflow-hidden">
                            <span className="text-2xl">👨‍🏫</span>
                            <span className="text-[10px] font-bold text-amber-200 mt-1 line-clamp-1">{teacherName}</span>
                            <span className="text-[8px] text-slate-300">Camera PiP</span>
                        </div>

                        {/* Bottom Lower Third Banner */}
                        {showLowerThird && (
                            <div className="relative z-10 rounded-xl bg-gradient-to-r from-blue-900/95 via-indigo-900/90 to-slate-900/95 border-l-4 border-amber-400 p-2.5 shadow-2xl backdrop-blur-md max-w-[85%]">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h4 className="text-xs md:text-sm font-black text-white flex items-center gap-1.5">
                                            {teacherName}
                                            <span className="text-[10px] font-normal text-amber-300">• {teacherRole}</span>
                                        </h4>
                                        <p className="text-[10px] text-slate-200 mt-0.5 line-clamp-1">{topicTitle}</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Animated Bottom Ticker Bar */}
                        {showTicker && (
                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-r from-rose-700 via-red-600 to-amber-600 py-1 px-3 flex items-center z-20 shadow-lg">
                                <span className="bg-black/80 text-amber-300 text-[10px] font-black uppercase px-2 py-0.5 rounded mr-2 shrink-0">
                                    BREAKING
                                </span>
                                <div className="overflow-hidden whitespace-nowrap text-[11px] font-semibold text-white">
                                    <span className="inline-block animate-marquee">{tickerText}</span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Launch Presentation in PresentationOverlay / Studio Pro */}
                    <div className="flex flex-wrap items-center gap-3 p-4 rounded-2xl border border-white/10 bg-white/[0.03]">
                        <div className="flex-1 min-w-[200px]">
                            <label className="text-xs font-semibold text-slate-400 block mb-1">
                                স্টুডিওর জন্য টেস্ট বা কুইজ বাছুন:
                            </label>
                            <select
                                value={selectedTestSlug}
                                onChange={(e) => setSelectedTestSlug(e.target.value)}
                                className="w-full rounded-xl border border-white/15 bg-slate-900/90 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
                            >
                                {tests.map((t) => (
                                    <option key={t.slug || t.id} value={t.slug || t.id}>
                                        {t.title} ({t.type || 'Mock Test'})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="flex items-center gap-2 pt-5">
                            <button
                                onClick={() => activeTest && onLaunchOverlay(activeTest)}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-4 py-2 text-xs md:text-sm font-black shadow-lg transition-transform hover:scale-105 active:scale-95"
                                title="সম্পূর্ণ প্রেজেন্টেশন ওভারলে, ড্রয়িং ও হোয়াইটবোর্ড টুল সহ চালু করুন"
                            >
                                <Play className="h-4 w-4" />
                                ফুল প্রেজেন্টেশন মোড
                            </button>
                            <button
                                onClick={() => activeTest && onLaunchPlayer(activeTest)}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/[0.05] hover:bg-white/[0.1] text-white px-3.5 py-2 text-xs md:text-sm font-bold transition-colors"
                                title="ক্লিন স্টুডিও প্লেয়ার"
                            >
                                <Eye className="h-4 w-4" />
                                স্টুডিও প্লেয়ার
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right Control Deck (5 cols) */}
                <div className="lg:col-span-5 flex flex-col gap-4">
                    {/* Platform Tabs & OBS Browser Source */}
                    <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5">
                        <div className="flex items-center gap-2 pb-3 border-b border-white/10">
                            <button
                                onClick={() => setStreamPlatform('obs')}
                                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all ${
                                    streamPlatform === 'obs'
                                        ? 'bg-blue-600 text-white shadow'
                                        : 'text-slate-400 hover:text-white'
                                }`}
                            >
                                <Tv className="h-3.5 w-3.5" />
                                OBS Studio / vMix
                            </button>
                            <button
                                onClick={() => setStreamPlatform('youtube')}
                                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all ${
                                    streamPlatform === 'youtube'
                                        ? 'bg-red-600 text-white shadow'
                                        : 'text-slate-400 hover:text-white'
                                }`}
                            >
                                <Youtube className="h-3.5 w-3.5" />
                                YouTube Live
                            </button>
                            <button
                                onClick={() => setStreamPlatform('facebook')}
                                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all ${
                                    streamPlatform === 'facebook'
                                        ? 'bg-blue-700 text-white shadow'
                                        : 'text-slate-400 hover:text-white'
                                }`}
                            >
                                <Facebook className="h-3.5 w-3.5" />
                                Facebook Live
                            </button>
                        </div>

                        {/* OBS Integration Details */}
                        {streamPlatform === 'obs' && (
                            <div className="mt-4 flex flex-col gap-3">
                                <div>
                                    <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                                        <span>OBS Browser Source URL (Clean Feed):</span>
                                        <span className="text-[10px] text-amber-400 font-normal">1080p 60fps রেডি</span>
                                    </label>
                                    <div className="mt-1 flex items-center gap-2">
                                        <input
                                            readOnly
                                            value={obsUrl}
                                            className="flex-1 rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs font-mono text-slate-300 focus:outline-none"
                                        />
                                        <button
                                            onClick={() => copyToClipboard(obsUrl, 'obs')}
                                            className="flex items-center gap-1 rounded-xl bg-blue-600 hover:bg-blue-500 text-white px-3 py-2 text-xs font-bold transition-colors shrink-0"
                                        >
                                            {copiedKey === 'obs' ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                                            {copiedKey === 'obs' ? 'কপি!' : 'কপি'}
                                        </button>
                                    </div>
                                </div>
                                <div className="rounded-xl bg-blue-500/10 border border-blue-500/20 p-3 text-[11px] text-slate-300 leading-relaxed">
                                    💡 <strong>কিভাবে OBS-এ যুক্ত করবেন:</strong> OBS খুলে <code>Sources</code>-এ গিয়ে <code>+ &gt; Browser</code> যোগ করুন। তারপর উপরের URL-টি পেস্ট করুন এবং Width: <strong>1920</strong> ও Height: <strong>1080</strong> সেট করুন।
                                </div>
                            </div>
                        )}

                        {/* YouTube Live Helper */}
                        {streamPlatform === 'youtube' && (
                            <div className="mt-4 flex flex-col gap-2.5">
                                <p className="text-xs text-slate-300 leading-relaxed">
                                    ইউটিউব স্টুডিওতে লাইভ স্ট্রিম তৈরি করুন এবং OBS বা ব্রাউজার স্ক্রিন শেয়ারের মাধ্যমে সরাসরি সম্প্রচার করুন।
                                </p>
                                <a
                                    href="https://studio.youtube.com/channel/live"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600/20 border border-red-500/30 hover:bg-red-600/30 text-red-300 py-2.5 text-xs font-bold transition-colors"
                                >
                                    <ExternalLink className="h-3.5 w-3.5" />
                                    YouTube Live Control Room খুলুন
                                </a>
                            </div>
                        )}

                        {/* Facebook Live Helper */}
                        {streamPlatform === 'facebook' && (
                            <div className="mt-4 flex flex-col gap-2.5">
                                <p className="text-xs text-slate-300 leading-relaxed">
                                    আপনার ফেসবুক পেজ বা গ্রুপে লাইভ ক্লাস শুরু করতে Facebook Live Producer ব্যবহার করুন।
                                </p>
                                <a
                                    href="https://facebook.com/live/producer"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600/20 border border-blue-500/30 hover:bg-blue-600/30 text-blue-300 py-2.5 text-xs font-bold transition-colors"
                                >
                                    <ExternalLink className="h-3.5 w-3.5" />
                                    Facebook Live Producer খুলুন
                                </a>
                            </div>
                        )}
                    </div>

                    {/* Instant Soundboard (তাৎক্ষণিক সাউন্ড ইফেক্টস) */}
                    <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5">
                        <div className="flex items-center justify-between pb-3 border-b border-white/10">
                            <h3 className="text-sm font-bold text-white flex items-center gap-2">
                                <Volume2 className="h-4 w-4 text-emerald-400" />
                                লাইভ সাউন্ডবোর্ড (Sound FX)
                            </h3>
                            <span className="text-[10px] text-slate-400">১-ক্লিক অডিও ইফেক্ট</span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-3">
                            <button
                                onClick={() => playSound('correct')}
                                className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-300 text-xs font-bold transition-transform active:scale-95"
                            >
                                <span className="text-lg">🔔</span>
                                <span className="mt-1">সঠিক উত্তর</span>
                            </button>
                            <button
                                onClick={() => playSound('wrong')}
                                className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-300 text-xs font-bold transition-transform active:scale-95"
                            >
                                <span className="text-lg">❌</span>
                                <span className="mt-1">ভুল উত্তর</span>
                            </button>
                            <button
                                onClick={() => playSound('win')}
                                className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 text-amber-300 text-xs font-bold transition-transform active:scale-95"
                            >
                                <span className="text-lg">🎉</span>
                                <span className="mt-1">বাহবা / Win</span>
                            </button>
                            <button
                                onClick={() => playSound('wow')}
                                className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/20 text-purple-300 text-xs font-bold transition-transform active:scale-95"
                            >
                                <span className="text-lg">😮</span>
                                <span className="mt-1">চমক / Wow</span>
                            </button>
                            <button
                                onClick={() => playSound('ticking')}
                                className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/20 text-sky-300 text-xs font-bold transition-transform active:scale-95"
                            >
                                <span className="text-lg">⏱️</span>
                                <span className="mt-1">টাইমার টিক</span>
                            </button>
                            <button
                                onClick={() => {
                                    import('canvas-confetti').then((c) => {
                                        c.default({ particleCount: 60, spread: 60, origin: { y: 0.7 } });
                                    });
                                }}
                                className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-pink-500/10 hover:bg-pink-500/20 border border-pink-500/20 text-pink-300 text-xs font-bold transition-transform active:scale-95"
                            >
                                <span className="text-lg">🎊</span>
                                <span className="mt-1">কনফেটি ব্লাস্ট</span>
                            </button>
                        </div>
                    </div>

                    {/* Quick Graphics Overlay Toggles */}
                    <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5">
                        <h3 className="text-sm font-bold text-white flex items-center gap-2 pb-3 border-b border-white/10">
                            <Layers className="h-4 w-4 text-amber-400" />
                            স্ক্রিন গ্রাফিক্স কন্ট্রোল
                        </h3>
                        <div className="mt-3 flex flex-col gap-3">
                            <div className="flex items-center justify-between">
                                <span className="text-xs text-slate-300">লোয়ার-থার্ড ব্যানার (Lower-Third):</span>
                                <button
                                    onClick={() => setShowLowerThird(!showLowerThird)}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                        showLowerThird ? 'bg-blue-600' : 'bg-slate-700'
                                    }`}
                                >
                                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${showLowerThird ? 'translate-x-6' : 'translate-x-1'}`} />
                                </button>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-xs text-slate-300">নিউজ টিকার বার (Live Ticker):</span>
                                <button
                                    onClick={() => setShowTicker(!showTicker)}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                        showTicker ? 'bg-blue-600' : 'bg-slate-700'
                                    }`}
                                >
                                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${showTicker ? 'translate-x-6' : 'translate-x-1'}`} />
                                </button>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-xs text-slate-300">ব্র্যান্ড লোগো ও ওয়াটারমার্ক:</span>
                                <button
                                    onClick={() => setShowWatermark(!showWatermark)}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                        showWatermark ? 'bg-blue-600' : 'bg-slate-700'
                                    }`}
                                >
                                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${showWatermark ? 'translate-x-6' : 'translate-x-1'}`} />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

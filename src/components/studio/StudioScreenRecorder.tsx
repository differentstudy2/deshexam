'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
    Video,
    Mic,
    Download,
    Play,
    Pause,
    Square,
    CheckCircle2,
    Sliders,
    MonitorPlay,
    Sparkles,
    Trash2,
    RefreshCw
} from 'lucide-react';

export default function StudioScreenRecorder() {
    const [isRecording, setIsRecording] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [recordingQuality, setRecordingQuality] = useState<'high' | 'ultra' | '4k'>('high');
    const [recordingTime, setRecordingTime] = useState(0);
    const [recordedBlobUrl, setRecordedBlobUrl] = useState<string | null>(null);
    const [recordedBlobSize, setRecordedBlobSize] = useState<string | null>(null);
    const [includeMic, setIncludeMic] = useState(true);
    const [includeSystemAudio, setIncludeSystemAudio] = useState(true);

    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const recordedChunksRef = useRef<BlobPart[]>([]);
    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const activeStreamRef = useRef<MediaStream | null>(null);

    // Timer logic
    useEffect(() => {
        if (isRecording && !isPaused) {
            timerRef.current = setInterval(() => setRecordingTime(t => t + 1), 1000);
        } else {
            if (timerRef.current) clearInterval(timerRef.current);
            if (!isRecording) setRecordingTime(0);
        }
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [isRecording, isPaused]);

    const formatTime = (seconds: number) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
        const s = (seconds % 60).toString().padStart(2, '0');
        if (h > 0) return `${h.toString().padStart(2, '0')}:${m}:${s}`;
        return `${m}:${s}`;
    };

    const startRecording = async () => {
        try {
            recordedChunksRef.current = [];
            setRecordedBlobUrl(null);

            let frameRate = 60;
            let width = 1920;
            let height = 1080;
            let bitsPerSecond = 8000000;

            if (recordingQuality === 'ultra') {
                width = 2560; height = 1440; bitsPerSecond = 14000000;
            } else if (recordingQuality === '4k') {
                width = 3840; height = 2160; bitsPerSecond = 24000000;
            }

            // 1. Get Screen / Window / Tab Video & System Audio
            const displayStream = await navigator.mediaDevices.getDisplayMedia({
                video: {
                    displaySurface: 'monitor',
                    width: { ideal: width },
                    height: { ideal: height },
                    frameRate: { ideal: frameRate },
                } as any,
                audio: includeSystemAudio,
            });

            const tracks: MediaStreamTrack[] = [...displayStream.getVideoTracks()];

            // 2. Mix with Microphone if enabled
            if (includeMic) {
                try {
                    const micStream = await navigator.mediaDevices.getUserMedia({
                        audio: {
                            noiseSuppression: true,
                            echoCancellation: true,
                        },
                        video: false,
                    });

                    // Audio Context mixing
                    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
                    const dest = audioCtx.createMediaStreamDestination();

                    const micSource = audioCtx.createMediaStreamSource(micStream);
                    micSource.connect(dest);

                    if (displayStream.getAudioTracks().length > 0) {
                        const sysSource = audioCtx.createMediaStreamSource(displayStream);
                        sysSource.connect(dest);
                    }

                    dest.stream.getAudioTracks().forEach(t => tracks.push(t));
                } catch {
                    // If mic denied, keep system audio if present
                    displayStream.getAudioTracks().forEach(t => tracks.push(t));
                }
            } else {
                displayStream.getAudioTracks().forEach(t => tracks.push(t));
            }

            const combinedStream = new MediaStream(tracks);
            activeStreamRef.current = combinedStream;

            // MediaRecorder initialization
            let mimeType = 'video/webm;codecs=vp9,opus';
            if (!MediaRecorder.isTypeSupported(mimeType)) {
                mimeType = 'video/webm';
            }

            const recorder = new MediaRecorder(combinedStream, {
                mimeType,
                videoBitsPerSecond: bitsPerSecond,
            });

            recorder.ondataavailable = (e) => {
                if (e.data && e.data.size > 0) {
                    recordedChunksRef.current.push(e.data);
                }
            };

            recorder.onstop = () => {
                const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
                const url = URL.createObjectURL(blob);
                setRecordedBlobUrl(url);
                const sizeMb = (blob.size / (1024 * 1024)).toFixed(2);
                setRecordedBlobSize(`${sizeMb} MB`);

                // Save recording metadata to localStorage
                try {
                    const existing = JSON.parse(localStorage.getItem('deshexam_recordings_vault') || '[]');
                    const newEntry = {
                        id: `rec_${Date.now()}`,
                        title: `লাইভ ক্লাস রেকর্ডিং - ${new Date().toLocaleDateString('bn-BD')}`,
                        date: new Date().toISOString(),
                        duration: formatTime(recordingTime),
                        quality: recordingQuality,
                        size: `${sizeMb} MB`,
                    };
                    localStorage.setItem('deshexam_recordings_vault', JSON.stringify([newEntry, ...existing]));
                } catch {
                    // Ignore localStorage quota
                }

                setIsRecording(false);
                setIsPaused(false);

                // Stop all tracks
                if (activeStreamRef.current) {
                    activeStreamRef.current.getTracks().forEach(t => t.stop());
                }
            };

            // Detect if user hits browser native "Stop Sharing" button
            displayStream.getVideoTracks()[0].onended = () => {
                if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
                    mediaRecorderRef.current.stop();
                }
            };

            recorder.start(1000);
            mediaRecorderRef.current = recorder;
            setIsRecording(true);
            setIsPaused(false);
        } catch (err) {
            console.error('Failed to start recording:', err);
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
        }
    };

    const togglePause = () => {
        if (!mediaRecorderRef.current) return;
        if (isPaused) {
            mediaRecorderRef.current.resume();
            setIsPaused(false);
        } else {
            mediaRecorderRef.current.pause();
            setIsPaused(true);
        }
    };

    return (
        <div className="flex flex-col gap-6">
            {/* Header */}
            <div className="p-5 rounded-3xl border border-white/10 bg-white/[0.04] flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-xl md:text-2xl font-black text-white">📹 আল্ট্রা এইচডি ক্লাস ও লেকচার রেকর্ডার</h2>
                    <p className="text-xs md:text-sm text-slate-400 mt-1">
                        সরাসরি ব্রাউজার থেকে কোনো থার্ড পার্টি অ্যাপ ছাড়া 1080p/4K 60FPS-এ সম্পূর্ণ ক্লাস ও স্ক্রিন রেকর্ড করুন
                    </p>
                </div>

                {isRecording && (
                    <div className="flex items-center gap-2 rounded-2xl bg-rose-500/20 border border-rose-500/30 px-4 py-2 text-rose-300">
                        <span className="h-3 w-3 rounded-full bg-rose-500 animate-pulse"></span>
                        <span className="text-sm font-black font-mono">REC {formatTime(recordingTime)}</span>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Recorder Control Panel (7 cols) */}
                <div className="lg:col-span-7 flex flex-col gap-5 rounded-3xl border border-white/10 bg-white/[0.04] p-6">
                    {/* Quality Selection */}
                    <div>
                        <label className="text-xs font-bold text-slate-300 block mb-2">ভিডিও রেকর্ডিং কোয়ালিটি:</label>
                        <div className="grid grid-cols-3 gap-2">
                            {(['high', 'ultra', '4k'] as const).map((q) => (
                                <button
                                    key={q}
                                    disabled={isRecording}
                                    onClick={() => setRecordingQuality(q)}
                                    className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all text-center ${
                                        recordingQuality === q
                                            ? 'border-blue-500 bg-blue-600 text-white shadow-lg'
                                            : 'border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/20'
                                    } ${isRecording ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    {q === 'high' && '1080p FHD (30fps)'}
                                    {q === 'ultra' && '1440p 2K (60fps)'}
                                    {q === '4k' && '2160p 4K (60fps)'}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Audio Sources Checklist */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="flex items-center gap-3 p-3 rounded-xl bg-black/40 border border-white/10 cursor-pointer">
                            <input
                                type="checkbox"
                                disabled={isRecording}
                                checked={includeMic}
                                onChange={(e) => setIncludeMic(e.target.checked)}
                                className="h-4 w-4 rounded accent-blue-600"
                            />
                            <div className="text-xs">
                                <span className="font-bold text-white block">টিচার মাইক্রোফোন অডিও</span>
                                <span className="text-[10px] text-slate-400">আপনার কণ্ঠ রেকর্ড করবে</span>
                            </div>
                        </label>

                        <label className="flex items-center gap-3 p-3 rounded-xl bg-black/40 border border-white/10 cursor-pointer">
                            <input
                                type="checkbox"
                                disabled={isRecording}
                                checked={includeSystemAudio}
                                onChange={(e) => setIncludeSystemAudio(e.target.checked)}
                                className="h-4 w-4 rounded accent-blue-600"
                            />
                            <div className="text-xs">
                                <span className="font-bold text-white block">সিস্টেম ও মিউজিক অডিও</span>
                                <span className="text-[10px] text-slate-400">সাউন্ড এফেক্ট ও ব্যাকগ্রাউন্ড অডিও</span>
                            </div>
                        </label>
                    </div>

                    {/* Big Action Buttons */}
                    <div className="pt-2 flex flex-wrap items-center gap-3">
                        {!isRecording ? (
                            <button
                                onClick={startRecording}
                                className="flex-1 py-4 rounded-2xl bg-gradient-to-r from-rose-600 via-red-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white font-black text-base shadow-xl shadow-rose-950/40 flex items-center justify-center gap-2 transition-transform hover:scale-[1.02] active:scale-95"
                            >
                                <span className="h-3 w-3 rounded-full bg-white animate-ping"></span>
                                রেকর্ডিং শুরু করুন (Start Screen Recording)
                            </button>
                        ) : (
                            <>
                                <button
                                    onClick={togglePause}
                                    className="flex-1 py-3.5 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm flex items-center justify-center gap-2 transition-transform active:scale-95"
                                >
                                    {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                                    {isPaused ? 'রেকর্ডিং পুনরায় চালু (Resume)' : 'রেকর্ডিং পজ (Pause)'}
                                </button>
                                <button
                                    onClick={stopRecording}
                                    className="flex-1 py-3.5 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition-transform active:scale-95"
                                >
                                    <Square className="h-4 w-4 fill-white" />
                                    রেকর্ডিং সমাপ্ত ও সেভ (Stop & Save)
                                </button>
                            </>
                        )}
                    </div>
                </div>

                {/* Video Playback & Download Card (5 cols) */}
                <div className="lg:col-span-5 flex flex-col gap-4 rounded-3xl border border-white/10 bg-white/[0.04] p-6">
                    <h3 className="text-base font-bold text-white flex items-center justify-between pb-3 border-b border-white/10">
                        <span className="flex items-center gap-2">
                            <MonitorPlay className="h-5 w-5 text-indigo-400" />
                            রেকর্ডিং প্রিভিউ ও ডাউনলোড
                        </span>
                        {recordedBlobSize && (
                            <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                                {recordedBlobSize}
                            </span>
                        )}
                    </h3>

                    {recordedBlobUrl ? (
                        <div className="flex flex-col gap-3">
                            <video
                                src={recordedBlobUrl}
                                controls
                                className="aspect-video w-full rounded-2xl bg-black border border-white/10 shadow-xl object-contain"
                            />

                            <a
                                href={recordedBlobUrl}
                                download={`deshexam-class-${new Date().toISOString().slice(0, 10)}.webm`}
                                className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/40 transition-transform hover:scale-[1.02] active:scale-95"
                            >
                                <Download className="h-4 w-4" />
                                ভিডিও ডাউনলোড করুন (MP4/WebM)
                            </a>
                        </div>
                    ) : (
                        <div className="aspect-video w-full rounded-2xl bg-black/40 border border-white/5 flex flex-col items-center justify-center p-6 text-center text-slate-500">
                            <Video className="h-10 w-10 mb-2 opacity-40" />
                            <p className="text-xs font-semibold text-slate-400">এখনো কোনো ভিডিও রেকর্ড করা হয়নি</p>
                            <p className="text-[11px] text-slate-500 mt-1">
                                বামপাশের বোতাম চেপে রেকর্ডিং শেষ করলে এখানে প্রিভিউ দেখা যাবে এবং ডাউনলোড করা যাবে।
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

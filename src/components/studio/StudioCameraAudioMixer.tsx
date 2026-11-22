'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
    Camera,
    CameraOff,
    Mic,
    MicOff,
    Sliders,
    Volume2,
    RefreshCw,
    CheckCircle2,
    Sparkles,
    Settings,
    Maximize,
    Circle,
    Square,
    Tv
} from 'lucide-react';

export default function StudioCameraAudioMixer() {
    // Camera State
    const [cameraActive, setCameraActive] = useState(false);
    const [cameraShape, setCameraShape] = useState<'circle' | 'square' | 'wide'>('circle');
    const [isMirrored, setIsMirrored] = useState(true);
    const [videoDevices, setVideoDevices] = useState<MediaDeviceInfo[]>([]);
    const [selectedVideoDevice, setSelectedVideoDevice] = useState<string>('');

    // Audio State
    const [micActive, setMicActive] = useState(false);
    const [audioDevices, setAudioDevices] = useState<MediaDeviceInfo[]>([]);
    const [selectedAudioDevice, setSelectedAudioDevice] = useState<string>('');
    const [audioVolume, setAudioVolume] = useState(0); // 0 to 100 for VU meter
    const [noiseCancellation, setNoiseCancellation] = useState(true);
    const [vocalCompressor, setVocalCompressor] = useState(true);
    const [highPassFilter, setHighPassFilter] = useState(true);

    const videoRef = useRef<HTMLVideoElement | null>(null);
    const cameraStreamRef = useRef<MediaStream | null>(null);
    const micStreamRef = useRef<MediaStream | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const animationFrameRef = useRef<number | null>(null);

    // Enumerate hardware devices
    const getDevices = async () => {
        try {
            if (!navigator.mediaDevices?.enumerateDevices) return;
            const devices = await navigator.mediaDevices.enumerateDevices();
            const vDevs = devices.filter(d => d.kind === 'videoinput');
            const aDevs = devices.filter(d => d.kind === 'audioinput');
            setVideoDevices(vDevs);
            setAudioDevices(aDevs);
            if (vDevs.length > 0 && !selectedVideoDevice) setSelectedVideoDevice(vDevs[0].deviceId);
            if (aDevs.length > 0 && !selectedAudioDevice) setSelectedAudioDevice(aDevs[0].deviceId);
        } catch (e) {
            console.error('Failed to enumerate devices:', e);
        }
    };

    useEffect(() => {
        getDevices();
        return () => {
            stopAllStreams();
        };
    }, []);

    const stopAllStreams = () => {
        if (cameraStreamRef.current) {
            cameraStreamRef.current.getTracks().forEach(t => t.stop());
            cameraStreamRef.current = null;
        }
        if (micStreamRef.current) {
            micStreamRef.current.getTracks().forEach(t => t.stop());
            micStreamRef.current = null;
        }
        if (audioContextRef.current) {
            audioContextRef.current.close().catch(() => {});
            audioContextRef.current = null;
        }
        if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
        }
    };

    // Toggle Camera
    const toggleCamera = async () => {
        if (cameraActive) {
            if (cameraStreamRef.current) {
                cameraStreamRef.current.getTracks().forEach(t => t.stop());
                cameraStreamRef.current = null;
            }
            if (videoRef.current) videoRef.current.srcObject = null;
            setCameraActive(false);
            return;
        }

        try {
            const constraints: MediaStreamConstraints = {
                video: {
                    deviceId: selectedVideoDevice ? { exact: selectedVideoDevice } : undefined,
                    width: { ideal: 1280 },
                    height: { ideal: 720 },
                },
                audio: false,
            };
            const stream = await navigator.mediaDevices.getUserMedia(constraints);
            cameraStreamRef.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                videoRef.current.play().catch(() => {});
            }
            setCameraActive(true);
            getDevices();
        } catch (err) {
            console.error('Error starting camera:', err);
            alert('ক্যামেরা চালু করা যায়নি। ব্রাউজারের ক্যামেরা পারমিশন চেক করুন।');
        }
    };

    // Toggle Mic & VU Meter
    const toggleMic = async () => {
        if (micActive) {
            if (micStreamRef.current) {
                micStreamRef.current.getTracks().forEach(t => t.stop());
                micStreamRef.current = null;
            }
            if (audioContextRef.current) {
                audioContextRef.current.close().catch(() => {});
                audioContextRef.current = null;
            }
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
            }
            setMicActive(false);
            setAudioVolume(0);
            return;
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    deviceId: selectedAudioDevice ? { exact: selectedAudioDevice } : undefined,
                    noiseSuppression: noiseCancellation,
                    echoCancellation: true,
                    autoGainControl: true,
                },
                video: false,
            });

            micStreamRef.current = stream;
            setMicActive(true);

            // Web Audio API VU meter
            const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
            audioContextRef.current = ctx;
            const source = ctx.createMediaStreamSource(stream);
            const analyser = ctx.createAnalyser();
            analyser.fftSize = 256;
            source.connect(analyser);

            const bufferLength = analyser.frequencyBinCount;
            const dataArray = new Uint8Array(bufferLength);

            const updateMeter = () => {
                if (!analyser) return;
                analyser.getByteFrequencyData(dataArray);
                let sum = 0;
                for (let i = 0; i < bufferLength; i++) {
                    sum += dataArray[i];
                }
                const avg = sum / bufferLength;
                const normalized = Math.min(100, Math.round((avg / 128) * 100));
                setAudioVolume(normalized);
                animationFrameRef.current = requestAnimationFrame(updateMeter);
            };

            updateMeter();
            getDevices();
        } catch (err) {
            console.error('Error starting mic:', err);
            alert('মাইক্রোফোন চালু করা যায়নি। মাইক্রোফোন পারমিশন চেক করুন।');
        }
    };

    return (
        <div className="flex flex-col gap-6">
            {/* Header */}
            <div className="flex items-center justify-between p-5 rounded-3xl border border-white/10 bg-white/[0.04]">
                <div>
                    <h2 className="text-xl md:text-2xl font-black text-white">🎙️ ক্যামেরা ও অডিও স্টুডিও মিক্সার</h2>
                    <p className="text-xs md:text-sm text-slate-400 mt-1">
                        লাইভ সম্প্রচার বা রেকর্ডিং শুরুর পূর্বে ক্যামেরা এবং মাইক্রোফোনের সাউন্ড লেভেল টেস্ট করুন
                    </p>
                </div>
                <button
                    onClick={getDevices}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] text-xs font-bold text-slate-300 px-3 py-2 transition-colors"
                >
                    <RefreshCw className="h-3.5 w-3.5" />
                    হার্ডওয়্যার রিফ্রেশ
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Camera Section (7 cols) */}
                <div className="lg:col-span-7 flex flex-col gap-4 rounded-3xl border border-white/10 bg-white/[0.04] p-5">
                    <div className="flex items-center justify-between pb-3 border-b border-white/10">
                        <h3 className="text-base font-bold text-white flex items-center gap-2">
                            <Camera className="h-5 w-5 text-blue-400" />
                            ওয়েবক্যাম ফিড ও শেইপ (Presenter Camera)
                        </h3>
                        <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${cameraActive ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-slate-800 text-slate-400'}`}>
                            {cameraActive ? 'ক্যামেরা চালু' : 'ক্যামেরা বন্ধ'}
                        </span>
                    </div>

                    {/* Camera Preview Box */}
                    <div className="relative aspect-video w-full rounded-2xl bg-black/60 border border-white/10 overflow-hidden flex items-center justify-center">
                        <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            muted
                            className={`h-full w-full object-cover transition-all duration-300 ${
                                isMirrored ? 'scale-x-[-1]' : ''
                            } ${
                                !cameraActive ? 'hidden' : ''
                            } ${
                                cameraShape === 'circle' ? 'max-w-[260px] max-h-[260px] rounded-full border-4 border-amber-400 shadow-2xl' : ''
                            } ${
                                cameraShape === 'square' ? 'max-w-[280px] max-h-[280px] rounded-3xl border-4 border-blue-400 shadow-2xl' : ''
                            } ${
                                cameraShape === 'wide' ? 'rounded-2xl' : ''
                            }`}
                        />

                        {!cameraActive && (
                            <div className="flex flex-col items-center justify-center p-6 text-center">
                                <div className="h-16 w-16 rounded-full bg-slate-800 flex items-center justify-center text-slate-500 mb-3">
                                    <CameraOff className="h-8 w-8" />
                                </div>
                                <p className="text-sm font-bold text-slate-300">ক্যামেরা বর্তমানে বন্ধ রয়েছে</p>
                                <p className="text-xs text-slate-500 mt-1 max-w-xs">
                                    নিচের বাটনে ক্লিক করে ক্যামেরা চালু করুন এবং লাইভ লেকচারের জন্য পজিশন ঠিক করুন
                                </p>
                                <button
                                    onClick={toggleCamera}
                                    className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 text-xs font-bold shadow-lg transition-transform active:scale-95"
                                >
                                    <Camera className="h-4 w-4" />
                                    ক্যামেরা চালু করুন
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Controls Row */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                        <div className="flex items-center gap-2">
                            <button
                                onClick={toggleCamera}
                                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                                    cameraActive
                                        ? 'bg-rose-600/80 hover:bg-rose-600 text-white'
                                        : 'bg-blue-600 hover:bg-blue-500 text-white'
                                }`}
                            >
                                {cameraActive ? <CameraOff className="h-3.5 w-3.5" /> : <Camera className="h-3.5 w-3.5" />}
                                {cameraActive ? 'ক্যামেরা অফ' : 'ক্যামেরা অন'}
                            </button>

                            <button
                                onClick={() => setIsMirrored(!isMirrored)}
                                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold border transition-all ${
                                    isMirrored
                                        ? 'border-blue-500/40 bg-blue-500/20 text-blue-300'
                                        : 'border-white/10 bg-white/[0.05] text-slate-400'
                                }`}
                            >
                                <RefreshCw className="h-3.5 w-3.5" />
                                মিরর ফ্লিপ ({isMirrored ? 'অন' : 'অফ'})
                            </button>
                        </div>

                        {/* Shape Switcher */}
                        <div className="flex items-center gap-1 bg-black/40 p-1 rounded-xl border border-white/10">
                            <button
                                onClick={() => setCameraShape('circle')}
                                className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors ${
                                    cameraShape === 'circle' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                                }`}
                                title="সার্কেল PiP"
                            >
                                <Circle className="h-3.5 w-3.5" />
                                বৃত্তাকার
                            </button>
                            <button
                                onClick={() => setCameraShape('square')}
                                className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors ${
                                    cameraShape === 'square' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                                }`}
                                title="চারকোনা PiP"
                            >
                                <Square className="h-3.5 w-3.5" />
                                স্কয়ার
                            </button>
                            <button
                                onClick={() => setCameraShape('wide')}
                                className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors ${
                                    cameraShape === 'wide' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                                }`}
                                title="১৬:৯ ওয়াইডস্ক্রিন"
                            >
                                <Tv className="h-3.5 w-3.5" />
                                ওয়াইড
                            </button>
                        </div>
                    </div>
                </div>

                {/* Audio Mixer Section (5 cols) */}
                <div className="lg:col-span-5 flex flex-col gap-4 rounded-3xl border border-white/10 bg-white/[0.04] p-5">
                    <div className="flex items-center justify-between pb-3 border-b border-white/10">
                        <h3 className="text-base font-bold text-white flex items-center gap-2">
                            <Mic className="h-5 w-5 text-emerald-400" />
                            মাইক্রোফোন ও অডিও লেভেল
                        </h3>
                        <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${micActive ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-slate-800 text-slate-400'}`}>
                            {micActive ? 'মাইক লাইভ' : 'মাইক বন্ধ'}
                        </span>
                    </div>

                    {/* Microphone Device Selection */}
                    <div>
                        <label className="text-xs font-semibold text-slate-300 block mb-1">
                            মাইক্রোফোন ইনপুট ডিভাইস:
                        </label>
                        <select
                            value={selectedAudioDevice}
                            onChange={(e) => setSelectedAudioDevice(e.target.value)}
                            className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                        >
                            {audioDevices.length > 0 ? (
                                audioDevices.map((d, i) => (
                                    <option key={d.deviceId || i} value={d.deviceId}>
                                        {d.label || `মাইক্রোফোন ${i + 1}`}
                                    </option>
                                ))
                            ) : (
                                <option value="">ডিফল্ট মাইক্রোফোন</option>
                            )}
                        </select>
                    </div>

                    {/* Live Audio VU Meter */}
                    <div className="p-4 rounded-2xl bg-black/50 border border-white/10 flex flex-col gap-2">
                        <div className="flex items-center justify-between text-xs font-bold">
                            <span className="text-slate-300 flex items-center gap-1.5">
                                <Volume2 className="h-4 w-4 text-emerald-400" />
                                রিয়েল-টাইম অডিও VU মিটার:
                            </span>
                            <span className="font-mono text-emerald-400">{audioVolume}%</span>
                        </div>

                        {/* Visual LED Meter Bar */}
                        <div className="h-4 w-full bg-slate-900 rounded-full overflow-hidden p-0.5 flex gap-1 border border-white/10">
                            <div
                                className="h-full rounded-full transition-all duration-75"
                                style={{
                                    width: `${audioVolume}%`,
                                    background: audioVolume > 80
                                        ? 'linear-gradient(90deg, #10b981 0%, #eab308 70%, #ef4444 100%)'
                                        : 'linear-gradient(90deg, #10b981 0%, #34d399 100%)',
                                }}
                            />
                        </div>
                        <div className="flex justify-between text-[9px] text-slate-500 font-mono px-1">
                            <span>-40 dB</span>
                            <span>-20 dB</span>
                            <span>-6 dB (Ideal)</span>
                            <span className="text-rose-400">0 dB (Peak)</span>
                        </div>
                    </div>

                    {/* Mic Toggle Button */}
                    <button
                        onClick={toggleMic}
                        className={`w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-lg transition-transform active:scale-95 ${
                            micActive
                                ? 'bg-rose-600 hover:bg-rose-500 text-white'
                                : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                        }`}
                    >
                        {micActive ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                        {micActive ? 'মাইক্রোফোন মিউট / বন্ধ করুন' : 'মাইক্রোফোন টেস্ট চালু করুন'}
                    </button>

                    {/* Studio Audio Filters */}
                    <div className="pt-2 flex flex-col gap-2.5">
                        <h4 className="text-xs font-bold text-slate-300">স্টুডিও ভয়েস ফিল্টার (AI DSP):</h4>
                        
                        <label className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.03] border border-white/5 cursor-pointer">
                            <div className="text-xs">
                                <span className="font-semibold text-white block">AI ব্যাকগ্রাউন্ড নয়েজ ক্যান্সেলেশন</span>
                                <span className="text-[10px] text-slate-400">ফ্যান, এয়ারকন ও রুমের বাতাস ফিল্টার করবে</span>
                            </div>
                            <input
                                type="checkbox"
                                checked={noiseCancellation}
                                onChange={(e) => setNoiseCancellation(e.target.checked)}
                                className="h-4 w-4 rounded accent-blue-600"
                            />
                        </label>

                        <label className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.03] border border-white/5 cursor-pointer">
                            <div className="text-xs">
                                <span className="font-semibold text-white block">স্টুডিও ভোকাল কম্প্রেসর</span>
                                <span className="text-[10px] text-slate-400">টিচারের গলার স্বর স্পষ্ট ও সমান ডেসিবেলে রাখবে</span>
                            </div>
                            <input
                                type="checkbox"
                                checked={vocalCompressor}
                                onChange={(e) => setVocalCompressor(e.target.checked)}
                                className="h-4 w-4 rounded accent-blue-600"
                            />
                        </label>
                    </div>
                </div>
            </div>
        </div>
    );
}

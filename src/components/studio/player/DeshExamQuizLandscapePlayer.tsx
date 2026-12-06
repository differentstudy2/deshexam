'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
    ArrowRight,
    ArrowLeft,
    RotateCcw,
    X,
    Maximize,
    Minimize,
    Check,
    Camera,
    CameraOff,
    Clock,
    Award,
    Volume2,
    VolumeX,
    Send,
    Smartphone
} from 'lucide-react';
import { normalizeOptions, isCorrectOption, optionLetter, StudioOption } from './questions';
import { toBn } from '@/lib/wb-board';
import type { StudioTest } from './types';

const BN = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
const formatBn = (n: number | string) => String(n).replace(/\d/g, (d) => BN[Number(d)]);
const LETTERS = ['ক', 'খ', 'গ', 'ঘ'];
const pad = (n: number) => String(n).padStart(2, '0');

const C = {
    navy: '#0a1f4d',
    navyDeep: '#06122e',
    navyMid: '#12306f',
    gold: '#f6c026',
    goldSoft: '#fde68a',
    green: '#16a34a',
    greenSoft: '#dcfce7',
    red: '#dc2626',
    ink: '#0b1b3b',
    paper: '#f3f6fb',
};

const AshokaChakra: React.FC<{ size: number; color?: string }> = ({ size, color = '#7a5c2e' }) => (
    <svg width={size} height={size} viewBox="-50 -50 100 100" className="shrink-0">
        <circle r="46" fill="none" stroke={color} strokeWidth="4" />
        <circle r="7" fill={color} />
        {Array.from({ length: 24 }).map((_, i) => (
            <line
                key={i}
                x1="0"
                y1="-9"
                x2="0"
                y2="-44"
                stroke={color}
                strokeWidth="2.2"
                transform={`rotate(${(360 / 24) * i})`}
            />
        ))}
    </svg>
);

const LogoMark: React.FC<{ size: number }> = ({ size }) => (
    <div
        style={{
            width: size,
            height: size,
            borderRadius: '50%',
            border: `3px solid ${C.gold}`,
            background: C.navyDeep,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'system-ui, sans-serif',
            fontWeight: 800,
            fontStyle: 'italic',
            color: C.gold,
            fontSize: size * 0.42,
            boxShadow: '0 0 16px rgba(246,192,38,.45)',
        }}
        className="shrink-0"
    >
        DE
    </div>
);

export interface DeshExamQuizLandscapePlayerProps {
    question: any;
    index: number;
    total: number;
    test: StudioTest;
    selected: string | null;
    answers: Record<number, { key: string; correct: boolean }>;
    onPick: (key: string, isCorrect: boolean) => void;
    onNext: () => void;
    onPrev?: () => void;
    onJump: (i: number) => void;
    onRetry: () => void;
    onClose: () => void;
    recordingButton?: React.ReactNode;
    playerMode?: 'widescreen' | 'vertical';
    onToggleMode?: (mode: 'widescreen' | 'vertical') => void;
}

export default function DeshExamQuizLandscapePlayer({
    question,
    index,
    total,
    test,
    selected,
    answers,
    onPick,
    onNext,
    onPrev,
    onJump,
    onRetry,
    onClose,
    recordingButton,
    playerMode,
    onToggleMode,
}: DeshExamQuizLandscapePlayerProps) {
    const rawOptions = normalizeOptions(question);
    const options: StudioOption[] = rawOptions.length > 0 ? rawOptions.slice(0, 4) : [
        { key: 'a', text: '১৫ আগস্ট ১৯৪৭' },
        { key: 'b', text: '২৬ জানুয়ারি ১৯৫০' },
        { key: 'c', text: '২৬ নভেম্বর ১৯৪৯' },
        { key: 'd', text: '২ অক্টোবর ১৯৫০' },
    ];

    const correctIndex = options.findIndex((opt) => isCorrectOption(question, opt.key));
    const activeAnswer = answers[index];
    const isAnswered = !!selected || !!activeAnswer;

    // Remaining countdown
    const [secondsRemaining, setSecondsRemaining] = useState<number>(
        (test.durationMin ? test.durationMin * 60 : 705)
    );

    // Wall clock
    const [wallTime, setWallTime] = useState(new Date());

    // Webcam in presenter frame
    const [isCamActive, setIsCamActive] = useState(false);
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const camStreamRef = useRef<MediaStream | null>(null);

    const toggleCamera = async () => {
        if (isCamActive) {
            if (camStreamRef.current) {
                camStreamRef.current.getTracks().forEach((t) => t.stop());
                camStreamRef.current = null;
            }
            if (videoRef.current) videoRef.current.srcObject = null;
            setIsCamActive(false);
            return;
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { width: { ideal: 640 }, height: { ideal: 480 } },
                audio: false,
            });
            camStreamRef.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                videoRef.current.play().catch(() => {});
            }
            setIsCamActive(true);
        } catch {
            alert('ক্যামেরা চালু করা যায়নি। ক্যামেরা পারমিশন চেক করুন।');
        }
    };

    useEffect(() => {
        return () => {
            if (camStreamRef.current) {
                camStreamRef.current.getTracks().forEach((t) => t.stop());
            }
        };
    }, []);

    // Live clock and countdown
    useEffect(() => {
        const interval = setInterval(() => {
            setWallTime(new Date());
            setSecondsRemaining((prev) => Math.max(0, prev - 1));
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    const playOptionSound = (isCorrect: boolean) => {
        try {
            const audio = new Audio(isCorrect ? '/audio/correct-pop.mp3' : '/audio/incorrect-293358.mp3');
            audio.volume = 0.8;
            audio.play().catch(() => {});
        } catch {}
    };

    const handleSelectOption = (key: string) => {
        if (isAnswered) return;
        const correct = isCorrectOption(question, key);
        playOptionSound(correct);
        onPick(key, correct);
    };

    const timerText = `${pad(Math.floor(secondsRemaining / 3600))}:${pad(
        Math.floor((secondsRemaining % 3600) / 60)
    )}:${pad(secondsRemaining % 60)}`;

    const hours = wallTime.getHours();
    const minutes = wallTime.getMinutes();
    const seconds = wallTime.getSeconds();
    const secDeg = seconds * 6;
    const minDeg = minutes * 6 + seconds * 0.1;
    const hourDeg = (hours % 12) * 30 + minutes * 0.5;
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const digitalTimeStr = `${pad(hours % 12 || 12)}:${pad(minutes)} ${ampm}`;

    const marksText = test.totalMarks ? `★ +${toBn(Math.round(test.totalMarks / total) || 1)} নম্বর` : '★ +১ নম্বর';
    const negativeText = test.negativeMarking ? `▬ -${toBn(test.negativeMarking)} নেগেটিভ` : '▬ -০.২৫ নেগেটিভ';
    const levelText = test.difficulty || 'সহজ';

    const examTitle = test.title || 'ভারতীয় সংবিধান : গুরুত্বপূর্ণ প্রশ্নমালা';
    const chapterText = test.topicLine || test.classLine || 'অধ্যায় : ভারতীয় সংবিধানের মূল বৈশিষ্ট্য';
    const questionText = question.question || question.title || 'ভারতের সংবিধান কবে কার্যকর হয়?';
    const explanationText = question.explanation || 'ভারতীয় সংবিধান ২৬ নভেম্বর ১৯৪৯ তারিখে গৃহীত হয় এবং ২৬ জানুয়ারি ১৯৫০ থেকে কার্যকর হয়।';
    const promoText = 'আমাদের চ্যানেলে সাবস্ক্রাইব করুন 🔔 নতুন প্রশ্নোত্তর ও মক টেস্টের জন্য দেখতে থাকুন';

    const chats = [
        { n: 'Sumon Roy', t: 'দারুণ হচ্ছে!' },
        { n: 'Priya Sarkar', t: 'খুব ভালো লাগছে স্যার ❤️' },
        { n: 'Debashis Paul', t: 'Next question please!' },
        { n: 'Mousumi Dutta', t: 'Best platform for exam 🙏' },
    ];

    const scorers = [
        { n: 'Riya Mondal', s: '98%', c: '#f6c026' },
        { n: 'Rahul Das', s: '96%', c: '#cbd5e1' },
        { n: 'Akash Roy', s: '95%', c: '#f97316' },
    ];

    return (
        <div className="fixed inset-0 z-[140] w-screen h-screen flex flex-col overflow-hidden select-none bg-[#06122e] text-white font-sans">
            {/* Background Radial Glow */}
            <div
                className="absolute inset-0 pointer-events-none"
                style={{
                    background: `radial-gradient(circle at 50% 0%, ${C.navyMid}, ${C.navyDeep} 70%)`,
                }}
            />

            {/* ================= TOP BAR (100% Full Width) ================= */}
            <header className="relative z-10 w-full h-[76px] px-4 md:px-6 flex items-center justify-between border-b-[3px] border-amber-400 bg-gradient-to-r from-[#071640] via-[#0d2a66] to-[#071640] shadow-xl shrink-0">
                {/* Left Brand Identity */}
                <div className="flex items-center gap-3 shrink-0">
                    <LogoMark size={52} />
                    <div className="leading-tight">
                        <div className="text-xl md:text-2xl font-black text-white tracking-tight">
                            Desh<span style={{ color: C.gold }}>Exam</span>
                        </div>
                        <div className="text-[10px] md:text-xs font-semibold text-slate-300 tracking-wider">
                            LEARN • PRACTICE • SUCCEED
                        </div>
                    </div>
                </div>

                {/* Center Title & Chapter */}
                <div className="hidden lg:flex items-center gap-4 flex-1 justify-center px-4 max-w-2xl text-center">
                    <div className="h-9 w-0.5 bg-amber-400/60 shrink-0" />
                    <svg className="w-8 h-8 shrink-0" viewBox="0 0 80 62">
                        <path d="M40 10 C28 2 12 2 2 8 V56 C12 50 28 50 40 58 Z" fill={C.gold} stroke="#fff3c2" strokeWidth="2" />
                        <path d="M40 10 C52 2 68 2 78 8 V56 C68 50 52 50 40 58 Z" fill="#ffd45a" stroke="#fff3c2" strokeWidth="2" />
                        <path d="M40 10 V58" stroke="#a37a00" strokeWidth="2" />
                    </svg>
                    <div className="min-w-0">
                        <h1 className="text-base md:text-lg font-black text-white truncate">{examTitle}</h1>
                        <p className="text-xs text-amber-300 font-semibold truncate">{chapterText}</p>
                    </div>
                    <div className="h-9 w-0.5 bg-amber-400/60 shrink-0" />
                </div>

                {/* Right Timer & Global Controls */}
                <div className="flex items-center gap-3 shrink-0">
                    {/* Yellow Polygon Countdown Timer */}
                    <div
                        style={{
                            background: 'linear-gradient(90deg,#f6c026,#ffd84d)',
                            clipPath: 'polygon(12% 0, 100% 0, 100% 100%, 0 100%)',
                        }}
                        className="h-12 pl-6 pr-4 rounded-l-xl flex items-center gap-2.5 text-slate-950 font-black shadow-md"
                    >
                        <Clock className="h-5 w-5 stroke-[2.5]" />
                        <div className="leading-none">
                            <span className="text-[9px] uppercase tracking-wider block font-bold text-slate-800">সময় বাকি</span>
                            <span className="font-mono text-base md:text-lg font-extrabold">{timerText}</span>
                        </div>
                    </div>

                    {/* Toolbar Actions */}
                    <div className="flex items-center gap-1.5 bg-black/40 p-1 rounded-2xl border border-white/10 backdrop-blur-md">
                        {onToggleMode && (
                            <button
                                onClick={() => onToggleMode('vertical')}
                                className="h-8 px-2.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 text-amber-300 hover:text-white text-xs font-bold transition-colors flex items-center gap-1 border border-amber-400/30"
                                title="৯:১৬ ভার্টিক্যাল মোডে পরিবর্তন করুন"
                            >
                                <Smartphone className="h-3.5 w-3.5" />
                                <span className="hidden sm:inline">৯:১৬ মোড</span>
                            </button>
                        )}

                        {recordingButton}

                        <button
                            onClick={onRetry}
                            className="h-8 px-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors flex items-center gap-1"
                            title="রিসেট"
                        >
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">রিসেট</span>
                        </button>

                        {onPrev && index > 0 && (
                            <button
                                onClick={onPrev}
                                className="h-8 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors flex items-center gap-1"
                            >
                                <ArrowLeft className="h-3.5 w-3.5" />
                                <span className="hidden sm:inline">আগের</span>
                            </button>
                        )}

                        <button
                            onClick={onNext}
                            className="h-8 px-3.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 text-xs font-black shadow transition-transform active:scale-95 flex items-center gap-1"
                        >
                            <span>পরবর্তী</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                        </button>

                        <button
                            onClick={onClose}
                            className="h-8 w-8 rounded-xl bg-rose-600/80 hover:bg-rose-600 text-white flex items-center justify-center transition-colors"
                            title="বন্ধ করুন"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </header>

            {/* ================= MAIN STAGE (100% Full Edge-to-Edge) ================= */}
            <main className="relative z-10 flex-1 flex w-full overflow-hidden p-2.5 sm:p-3.5 gap-3 items-stretch">
                {/* 1. LEFT PANEL (w-60 to w-64, flex col) */}
                <div className="w-56 xl:w-64 shrink-0 flex flex-col gap-2.5 h-full overflow-hidden">
                    {/* Top Scorers */}
                    <div className="rounded-2xl border border-blue-500/30 bg-[#0a1f4d]/80 p-3 shadow-xl backdrop-blur-sm">
                        <div className="flex items-center justify-between text-xs font-black text-white pb-2 border-b border-white/10">
                            <span className="flex items-center gap-1.5 text-amber-300">
                                🏆 TOP SCORERS
                            </span>
                            <span className="text-[10px] text-blue-300">»</span>
                        </div>
                        <div className="mt-2 space-y-1.5">
                            {scorers.map((s, i) => (
                                <div key={s.n} className="flex items-center justify-between text-xs font-bold text-white">
                                    <div className="flex items-center gap-2">
                                        <span
                                            style={{ background: s.c }}
                                            className="h-5 w-5 rounded-full text-slate-950 text-[10px] flex items-center justify-center font-black"
                                        >
                                            {i + 1}
                                        </span>
                                        <span className="truncate max-w-[90px] xl:max-w-[110px]">{s.n}</span>
                                    </div>
                                    <span className="text-amber-400 font-mono">{s.s}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Live Chat */}
                    <div className="flex-1 rounded-2xl border border-blue-500/30 bg-[#0a1f4d]/80 p-3 shadow-xl backdrop-blur-sm flex flex-col overflow-hidden">
                        <div className="flex items-center justify-between text-xs font-black text-white pb-2 border-b border-white/10 shrink-0">
                            <span className="flex items-center gap-1.5">
                                <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse"></span>
                                LIVE CHAT
                            </span>
                            <span className="text-[10px] text-blue-300">»</span>
                        </div>
                        <div className="flex-1 overflow-y-auto my-2 space-y-2 pr-1 text-[11px] scrollbar-thin">
                            {chats.map((c, i) => (
                                <div key={i} className="leading-snug">
                                    <span className="font-bold text-blue-300">{c.n}: </span>
                                    <span className="text-slate-200">{c.t}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Analog Wall Clock */}
                    <div className="rounded-2xl border border-blue-500/30 bg-[#0a1f4d]/80 p-2.5 shadow-xl backdrop-blur-sm flex flex-col items-center justify-center shrink-0">
                        <svg className="w-24 h-24" viewBox="-100 -100 200 200">
                            <circle r="96" fill="#fff8e1" stroke={C.gold} strokeWidth="8" />
                            {Array.from({ length: 12 }).map((_, i) => {
                                const a = ((i + 1) * 30 * Math.PI) / 180;
                                return (
                                    <text
                                        key={i}
                                        x={Math.sin(a) * 74}
                                        y={-Math.cos(a) * 74 + 6}
                                        fontSize="24"
                                        fontWeight="700"
                                        textAnchor="middle"
                                        fill={C.ink}
                                        fontFamily="system-ui"
                                    >
                                        {i + 1}
                                    </text>
                                );
                            })}
                            <line x1="0" y1="0" x2="0" y2="-42" stroke={C.ink} strokeWidth="6" strokeLinecap="round" transform={`rotate(${hourDeg})`} />
                            <line x1="0" y1="0" x2="0" y2="-64" stroke={C.ink} strokeWidth="4" strokeLinecap="round" transform={`rotate(${minDeg})`} />
                            <line x1="0" y1="14" x2="0" y2="-70" stroke={C.red} strokeWidth="2" transform={`rotate(${secDeg})`} />
                            <circle r="5" fill={C.red} />
                        </svg>
                        <span className="mt-1 font-mono text-xs font-bold text-amber-300 flex items-center gap-1">
                            <span>▣</span> {digitalTimeStr}
                        </span>
                    </div>

                    {/* Subscribe Button */}
                    <div className="h-10 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 border border-red-400 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-lg shrink-0 animate-pulse">
                        <span>▶</span> SUBSCRIBE <span>🔔</span>
                    </div>
                </div>

                {/* 2. CENTER PANEL (Premium Dark Royal-Navy Broadcast Stage) */}
                <div className="flex-1 rounded-xl p-4 xl:p-6 shadow-2xl flex flex-col justify-between gap-4 overflow-y-auto relative text-white border border-amber-400/20 bg-gradient-to-b from-[#0b1730] via-[#081226] to-[#050b18]">
                    {/* Top Row: Question Badge + 3 Pills */}
                    <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
                        <div className="inline-flex items-center gap-2.5 h-10 px-4 rounded-lg bg-gradient-to-r from-[#0d2763] to-[#173f9e] border border-blue-400/35 text-white font-bold text-sm md:text-base shadow-md">
                            <span className="flex h-6 w-6 items-center justify-center rounded bg-amber-400 text-slate-950 text-xs font-bold">
                                ☰
                            </span>
                            <span>
                                প্রশ্ন <span className="text-amber-300">{toBn(index + 1)} / {toBn(total)}</span>
                            </span>
                        </div>

                        <div className="flex items-center gap-2">
                            <span className="px-3 py-1 rounded-full text-xs font-bold text-emerald-100 bg-emerald-600/90 border border-emerald-400/40 shadow-sm">
                                {marksText}
                            </span>
                            <span className="px-3 py-1 rounded-full text-xs font-bold text-rose-100 bg-rose-600/85 border border-rose-400/40 shadow-sm">
                                {negativeText}
                            </span>
                            <span className="px-3 py-1 rounded-full text-xs font-bold text-slate-200 bg-slate-700/85 border border-white/15 shadow-sm">
                                {levelText}
                            </span>
                        </div>
                    </div>

                    {/* Center Quiz Block (vertically balanced — no oversized stretched cards) */}
                    <div className="flex-1 flex flex-col justify-center gap-4 min-h-0">
                        {/* Premium Question Card */}
                        <div className="rounded-xl bg-[#0f1d38] border border-white/15 border-t-4 border-t-amber-400 p-5 xl:p-6 shadow-xl relative overflow-hidden">
                            <div className="flex items-center gap-4">
                                <div className="hidden sm:flex shrink-0 opacity-90">
                                    <AshokaChakra size={54} />
                                </div>
                                <h2 className="flex-1 text-left font-bold text-lg md:text-2xl lg:text-[26px] text-white leading-relaxed">
                                    {questionText}
                                </h2>
                            </div>
                        </div>

                        {/* Compact 2x2 Options Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {options.map((opt, i) => {
                                const isSelected = selected === opt.key || activeAnswer?.key === opt.key;
                                const isCorrect = i === correctIndex && isAnswered;
                                const isWrongSelection = isSelected && !isCorrectOption(question, opt.key) && isAnswered;
                                const dim = isAnswered && !isCorrect && !isSelected;

                                const badgePalette = [
                                    'bg-[#4285F4]',
                                    'bg-[#34A853]',
                                    'bg-[#F9AB00]',
                                    'bg-[#EA4335]',
                                ];

                                let bgClass =
                                    'bg-[#111f3b] hover:bg-[#16284d] border-white/15 hover:border-amber-400/50';
                                if (isCorrect) {
                                    bgClass =
                                        'bg-emerald-950/90 border-emerald-400 shadow-lg shadow-emerald-500/20';
                                } else if (isWrongSelection) {
                                    bgClass =
                                        'bg-rose-950/90 border-rose-400 shadow-lg shadow-rose-500/20';
                                }

                                return (
                                    <button
                                        type="button"
                                        key={opt.key}
                                        onClick={() => handleSelectOption(opt.key)}
                                        className={`w-full text-left rounded-xl border px-4 py-3 min-h-[64px] flex items-center justify-between gap-3 cursor-pointer transition-all ${bgClass} ${
                                            dim ? 'opacity-45' : 'opacity-100'
                                        }`}
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div
                                                className={`h-9 w-9 rounded-full flex items-center justify-center font-bold text-sm shrink-0 text-white shadow ${
                                                    isCorrect
                                                        ? 'bg-emerald-500'
                                                        : isWrongSelection
                                                        ? 'bg-rose-500'
                                                        : badgePalette[i % badgePalette.length]
                                                }`}
                                            >
                                                {LETTERS[i]}
                                            </div>
                                            <span className="font-bold text-sm md:text-base text-slate-100 leading-snug break-words">
                                                {opt.text}
                                            </span>
                                        </div>

                                        {isCorrect && (
                                            <div className="h-7 w-7 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow">
                                                <Check className="h-4 w-4 stroke-[3]" />
                                            </div>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Sleek Dark Explanation Strip */}
                    <div className="rounded-xl border border-amber-400/35 bg-amber-500/10 px-4 py-3 flex items-start gap-3 shrink-0">
                        <span className="inline-flex shrink-0 items-center gap-1 px-2.5 py-0.5 rounded-md bg-amber-400 text-slate-950 font-bold text-xs">
                            💡 ব্যাখ্যা
                        </span>
                        {isAnswered ? (
                            <p className="text-xs md:text-sm font-medium text-amber-50/95 line-clamp-3 leading-relaxed">
                                {explanationText}
                            </p>
                        ) : (
                            <p className="text-xs md:text-sm text-slate-400 italic">
                                যেকোনো একটি অপশন নির্বাচন করুন — সঠিক উত্তর ও বিস্তারিত ব্যাখ্যা এখানে দেখাবে।
                            </p>
                        )}
                    </div>
                </div>

                {/* 3. RIGHT PANEL (w-64 to w-72, Palette & Camera) */}
                <div className="w-60 xl:w-72 shrink-0 flex flex-col gap-2.5 h-full overflow-hidden">
                    {/* Question Palette */}
                    <div className="flex-1 rounded-2xl border border-blue-500/30 bg-[#0a1f4d]/80 p-3 shadow-xl backdrop-blur-sm flex flex-col overflow-hidden">
                        <div className="flex items-center justify-between text-xs font-black text-white pb-2 border-b border-white/10 shrink-0">
                            <span className="flex items-center gap-1.5 text-amber-300">
                                ▦ প্রশ্ন প্যালেট
                            </span>
                            <span className="text-[11px] text-slate-300">{toBn(index + 1)} / {toBn(total)}</span>
                        </div>

                        {/* Grid Numbers 1..total */}
                        <div className="flex-1 overflow-y-auto my-2 grid grid-cols-5 xl:grid-cols-6 gap-1.5 p-1 scrollbar-thin">
                            {Array.from({ length: total }).map((_, i) => {
                                const n = i + 1;
                                const isCurrent = i === index;
                                const isDone = answers[i] !== undefined;

                                let bg = 'bg-[#1d3a80] text-white hover:bg-[#25499f]';
                                if (isCurrent) bg = 'bg-amber-400 text-slate-950 font-black ring-2 ring-amber-300 shadow-lg';
                                else if (isDone) bg = 'bg-emerald-600 text-white font-bold';

                                return (
                                    <button
                                        key={n}
                                        onClick={() => onJump(i)}
                                        className={`h-7 rounded-lg text-xs font-bold flex items-center justify-center transition-all ${bg}`}
                                    >
                                        {n}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Palette Legend */}
                        <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] text-slate-300 shrink-0">
                            <span className="flex items-center gap-1">
                                <span className="h-2 w-2 rounded-full bg-emerald-500"></span> সম্পন্ন
                            </span>
                            <span className="flex items-center gap-1">
                                <span className="h-2 w-2 rounded-full bg-amber-400"></span> বর্তমান
                            </span>
                            <span className="flex items-center gap-1">
                                <span className="h-2 w-2 rounded-full bg-slate-500"></span> বাকি
                            </span>
                        </div>
                    </div>

                    {/* Progress Bar Box */}
                    <div className="rounded-2xl border border-blue-500/30 bg-[#0a1f4d]/80 p-3 shadow-xl backdrop-blur-sm shrink-0">
                        <div className="flex items-center justify-between text-xs font-bold text-white mb-1.5">
                            <span className="text-amber-300">মোট প্রশ্ন: {toBn(total)}</span>
                            <span className="font-mono text-amber-400">{Math.round(((index + 1) / total) * 100)}%</span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                            <div
                                style={{ width: `${((index + 1) / total) * 100}%` }}
                                className="h-full bg-amber-400 rounded-full transition-all duration-300"
                            />
                        </div>
                    </div>

                    {/* Presenter Camera Frame Slot */}
                    <div className="h-36 xl:h-44 rounded-2xl border-2 border-amber-400 bg-gradient-to-br from-blue-900 to-indigo-950 overflow-hidden relative shadow-xl shrink-0 flex items-center justify-center">
                        <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            muted
                            className={`w-full h-full object-cover ${!isCamActive ? 'hidden' : ''}`}
                        />
                        {!isCamActive && (
                            <div
                                onClick={toggleCamera}
                                className="w-full h-full flex flex-col items-center justify-center text-blue-100 font-bold text-xs cursor-pointer hover:bg-blue-600/30 transition-colors p-2 text-center"
                            >
                                <Camera className="h-6 w-6 mb-1 text-amber-300" />
                                <span>Presenter Camera</span>
                                <span className="text-[10px] text-amber-300/80 font-normal mt-0.5">ক্লিক করে ক্যামেরা চালু করুন</span>
                            </div>
                        )}
                        {isCamActive && (
                            <button
                                onClick={toggleCamera}
                                className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/60 text-white hover:bg-black/80"
                                title="ক্যামেরা বন্ধ করুন"
                            >
                                <CameraOff className="h-3.5 w-3.5" />
                            </button>
                        )}
                    </div>
                </div>
            </main>

            {/* ================= BOTTOM BAR (100% Full Width) ================= */}
            <footer className="relative z-10 w-full h-11 px-4 md:px-6 flex items-center justify-between border-t-2 border-blue-900/60 bg-gradient-to-r from-[#071640] via-[#0d2a66] to-[#071640] shadow-2xl shrink-0 text-xs">
                <div className="flex items-center gap-2 font-bold text-white shrink-0">
                    <span className="text-amber-400 text-sm">🎓</span>
                    <span>DeshExam Mock Test Studio</span>
                </div>

                {/* Animated Marquee Promo Ticker */}
                <div className="flex-1 max-w-2xl mx-4 overflow-hidden rounded-lg bg-blue-950/60 border border-blue-500/20 px-3 py-1">
                    <div className="whitespace-nowrap animate-marquee text-white font-medium text-xs">
                        <span>{promoText} • DeshExam Live Studio • {promoText}</span>
                    </div>
                </div>

                <div className="flex items-center gap-1.5 font-bold text-slate-300 shrink-0 font-mono">
                    <span>🌐</span>
                    <span>deshexam.vercel.app</span>
                </div>
            </footer>
        </div>
    );
}

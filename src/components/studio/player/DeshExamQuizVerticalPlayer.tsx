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
    Volume2,
    VolumeX,
    Play,
    Pause,
    Monitor
} from 'lucide-react';
import { normalizeOptions, isCorrectOption, optionLetter, StudioOption } from './questions';
import { toBn } from '@/lib/wb-board';
import type { StudioTest } from './types';

const W = 1080;
const H = 1920;

const BN = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
const formatBn = (n: number | string) => String(n).replace(/\d/g, (d) => BN[Number(d)]);
const LETTERS = ['ক', 'খ', 'গ', 'ঘ', 'ঙ'];
const pad = (n: number) => String(n).padStart(2, '0');

const C = {
    navy: '#0a1f4d',
    navyDeep: '#06122e',
    navyMid: '#12306f',
    gold: '#f6c026',
    green: '#16a34a',
    greenSoft: '#dcfce7',
    ink: '#0b1b3b',
    paper: '#f3f6fb',
};

const box = (x: number, y: number, w: number, h: number): React.CSSProperties => ({
    position: 'absolute',
    left: x,
    top: y,
    width: w,
    height: h,
});

const AshokaChakra: React.FC<{ size: number; color?: string }> = ({ size, color = '#7a5c2e' }) => (
    <svg width={size} height={size} viewBox="-50 -50 100 100">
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

const BarsIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
    <svg width={size} height={size * 0.92} viewBox="0 0 26 24" style={{ flexShrink: 0 }}>
        <rect x="0" y="14" width="6" height="10" rx="1.5" fill={color} />
        <rect x="10" y="7" width="6" height="17" rx="1.5" fill={color} />
        <rect x="20" y="0" width="6" height="24" rx="1.5" fill={color} />
    </svg>
);

export interface DeshExamQuizVerticalPlayerProps {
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

export default function DeshExamQuizVerticalPlayer({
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
}: DeshExamQuizVerticalPlayerProps) {
    const rawOptions = normalizeOptions(question);
    const options: StudioOption[] = rawOptions.length > 0 ? rawOptions.slice(0, 4) : [
        { key: 'a', text: 'অপশন ক' },
        { key: 'b', text: 'অপশন খ' },
        { key: 'c', text: 'অপশন গ' },
        { key: 'd', text: 'অপশন ঘ' },
    ];

    // Find correct index
    const correctIndex = options.findIndex((opt) => isCorrectOption(question, opt.key));
    const activeAnswer = answers[index];
    const isAnswered = !!selected || !!activeAnswer;

    // Timer countdown state
    const [secondsRemaining, setSecondsRemaining] = useState<number>(
        (test.durationMin ? test.durationMin * 60 : 705)
    );

    // Wall clock state
    const [wallTime, setWallTime] = useState(new Date());

    // Scale calculation to perfectly fit screen
    const containerRef = useRef<HTMLDivElement>(null);
    const [scale, setScale] = useState(1);

    // Auto update wall clock and timer
    useEffect(() => {
        const interval = setInterval(() => {
            setWallTime(new Date());
            setSecondsRemaining((prev) => Math.max(0, prev - 1));
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    // Calculate dynamic scaling so 1080x1920 fits viewport
    useEffect(() => {
        const updateScale = () => {
            if (typeof window === 'undefined') return;
            const availableHeight = window.innerHeight - 40; // padding
            const availableWidth = window.innerWidth - 40;
            const scaleY = availableHeight / H;
            const scaleX = availableWidth / W;
            const s = Math.min(scaleX, scaleY, 1);
            setScale(Math.max(0.3, s));
        };

        updateScale();
        window.addEventListener('resize', updateScale);
        return () => window.removeEventListener('resize', updateScale);
    }, []);

    // Sound effect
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

    // Timer format
    const timerText = `${pad(Math.floor(secondsRemaining / 3600))}:${pad(
        Math.floor((secondsRemaining % 3600) / 60)
    )}:${pad(secondsRemaining % 60)}`;

    // Wall clock angles
    const hours = wallTime.getHours();
    const minutes = wallTime.getMinutes();
    const seconds = wallTime.getSeconds();
    const secDeg = seconds * 6;
    const minDeg = minutes * 6 + seconds * 0.1;
    const hourDeg = (hours % 12) * 30 + minutes * 0.5;
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const digitalTimeStr = `${pad(hours % 12 || 12)}:${pad(minutes)} ${ampm}`;

    // Question marks and details
    const marksText = test.totalMarks ? `★ +${toBn(Math.round(test.totalMarks / total) || 1)} নম্বর` : '★ +১ নম্বর';
    const negativeText = test.negativeMarking ? `▬ -${toBn(test.negativeMarking)} নেগেটিভ` : '▬ -০.২৫ নেগেটিভ';
    const levelText = test.difficulty || 'সহজ';

    const pills = [
        { x: 80, w: 300, t: marksText, bg: 'linear-gradient(#22c55e,#15803d)', icon: null },
        { x: 400, w: 340, t: negativeText, bg: 'linear-gradient(#ef4444,#b91c1c)', icon: null },
        { x: 760, w: 240, t: levelText, bg: 'linear-gradient(#64748b,#475569)', icon: <BarsIcon size={24} color="#fff" /> },
    ];

    const examTitle = test.title || 'ভারতীয় সংবিধান : গুরুত্বপূর্ণ প্রশ্নমালা';
    const chapterText = test.topicLine || test.classLine || 'অধ্যায় : ভারতীয় সংবিধানের মূল বৈশিষ্ট্য';
    const questionText = question.question || question.title || 'ভারতের সংবিধান কবে কার্যকর হয়?';
    const explanationText = question.explanation || 'ভারতীয় সংবিধান ২৬ নভেম্বর ১৯৪৯ তারিখে গৃহীত হয় এবং ২৬ জানুয়ারি ১৯৫০ থেকে কার্যকর হয়।';
    const promoText = 'আমাদের চ্যানেলে সাবস্ক্রাইব করুন 🔔 নতুন প্রশ্নোত্তর ও মক টেস্টের জন্য দেখতে থাকুন';

    return (
        <div className="fixed inset-0 z-[130] bg-black/95 flex items-center justify-center overflow-hidden p-2 sm:p-4 select-none">
            {/* Top Global Controls overlay (Close, Next, Retry, Recording) */}
            <div className="absolute top-4 right-4 z-50 flex items-center gap-2">
                {onToggleMode && (
                    <button
                        onClick={() => onToggleMode('widescreen')}
                        className="flex h-10 px-3.5 items-center gap-1.5 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black shadow-lg transition-transform hover:scale-105 active:scale-95"
                        title="১৬:৯ ফুল স্ক্রিন ওয়াইডস্ক্রিন মোড"
                    >
                        <Monitor className="h-4 w-4" />
                        <span>১৬:৯ মোড</span>
                    </button>
                )}

                {recordingButton}

                <button
                    onClick={onRetry}
                    className="flex h-10 px-3.5 items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold backdrop-blur-md border border-white/10 transition-colors"
                    title="রিসেট"
                >
                    <RotateCcw className="h-4 w-4" />
                    <span>রিসেট</span>
                </button>

                {onPrev && index > 0 && (
                    <button
                        onClick={onPrev}
                        className="flex h-10 px-4 items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold backdrop-blur-md border border-white/10 transition-colors"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span>আগের প্রশ্ন</span>
                    </button>
                )}

                <button
                    onClick={onNext}
                    className="flex h-10 px-5 items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 text-xs font-black shadow-lg transition-transform hover:scale-105 active:scale-95"
                >
                    <span>পরবর্তী প্রশ্ন</span>
                    <ArrowRight className="h-4 w-4" />
                </button>

                <button
                    onClick={onClose}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-600/80 hover:bg-rose-600 text-white font-black shadow-lg transition-transform hover:scale-110"
                    title="বন্ধ করুন"
                >
                    <X className="h-5 w-5" />
                </button>
            </div>

            {/* Scaled 9:16 Canvas matching DeshExamQuizVertical.tsx */}
            <div
                ref={containerRef}
                style={{
                    width: W,
                    height: H,
                    transform: `scale(${scale})`,
                    transformOrigin: 'center center',
                    boxShadow: '0 0 60px rgba(0,0,0,0.9), 0 0 20px rgba(246,192,38,0.2)',
                }}
                className="relative shrink-0 overflow-hidden rounded-3xl bg-[#06122e] text-white border-2 border-amber-400/40"
            >
                {/* Background Gradient */}
                <div
                    style={{
                        position: 'absolute',
                        inset: 0,
                        background: `radial-gradient(circle at 50% 0%, ${C.navyMid}, ${C.navyDeep} 70%)`,
                    }}
                />

                {/* ===== HEADER ===== */}
                <div
                    style={{
                        ...box(0, 0, W, 150),
                        background: 'linear-gradient(90deg,#071640,#0d2a66 55%,#071640)',
                        borderBottom: `3px solid ${C.gold}`,
                    }}
                />

                {/* DE Shield Circle Logo */}
                <div
                    style={{
                        ...box(36, 25, 100, 100),
                        borderRadius: '50%',
                        border: `4px solid ${C.gold}`,
                        background: C.navyDeep,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: 'system-ui, sans-serif',
                        fontWeight: 800,
                        fontStyle: 'italic',
                        color: C.gold,
                        fontSize: 42,
                        boxShadow: '0 0 18px rgba(246,192,38,.45)',
                    }}
                >
                    DE
                </div>

                {/* Brand Name */}
                <div
                    style={{
                        ...box(156, 20, 500, 56),
                        color: '#fff',
                        fontFamily: 'system-ui, sans-serif',
                        fontWeight: 700,
                        fontSize: 52,
                        lineHeight: '56px',
                        whiteSpace: 'nowrap',
                    }}
                >
                    Desh<span style={{ color: C.gold }}>Exam</span>
                </div>

                {/* Tagline */}
                <div
                    style={{
                        ...box(158, 84, 500, 28),
                        color: '#fff',
                        fontFamily: 'system-ui, sans-serif',
                        fontWeight: 600,
                        fontSize: 19,
                        letterSpacing: 0.4,
                        whiteSpace: 'nowrap',
                    }}
                >
                    LEARN • PRACTICE • SUCCEED
                </div>

                {/* Timer Countdown Badge (Yellow Polygon) */}
                <div
                    style={{
                        ...box(668, 18, 396, 114),
                        background: 'linear-gradient(90deg,#f6c026,#ffd84d)',
                        clipPath: 'polygon(8% 0, 100% 0, 100% 100%, 0 100%)',
                        borderRadius: '0 0 0 14px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 14,
                        paddingLeft: 40,
                        boxSizing: 'border-box',
                    }}
                >
                    <svg width="56" height="56" viewBox="-26 -26 52 52">
                        <circle r="23" fill="none" stroke={C.ink} strokeWidth="3.5" />
                        <line x1="0" y1="0" x2="0" y2="-14" stroke={C.ink} strokeWidth="3.5" strokeLinecap="round" />
                        <line x1="0" y1="0" x2="10" y2="4" stroke={C.ink} strokeWidth="3.5" strokeLinecap="round" />
                    </svg>
                    <div>
                        <div style={{ fontSize: 24, fontWeight: 700, color: C.ink, lineHeight: '26px' }}>
                            সময় বাকি
                        </div>
                        <div
                            style={{
                                fontFamily: 'monospace, system-ui',
                                fontWeight: 700,
                                fontSize: 44,
                                color: C.ink,
                                lineHeight: '48px',
                                fontVariantNumeric: 'tabular-nums',
                                whiteSpace: 'nowrap',
                            }}
                        >
                            {timerText}
                        </div>
                    </div>
                </div>

                {/* ===== TITLE & CHAPTER ===== */}
                <div
                    style={{
                        ...box(0, 166, W, 50),
                        textAlign: 'center',
                        color: '#fff',
                        fontWeight: 700,
                        fontSize: 40,
                        lineHeight: '50px',
                        whiteSpace: 'nowrap',
                    }}
                >
                    {examTitle}
                </div>

                <div
                    style={{
                        ...box(0, 218, W, 36),
                        textAlign: 'center',
                        color: '#fff',
                        fontWeight: 500,
                        fontSize: 27,
                        lineHeight: '36px',
                    }}
                >
                    {chapterText}
                </div>

                {/* ===== 3 PILLS (Marks, Negative, Level) ===== */}
                {pills.map((pl, i) => (
                    <div
                        key={i}
                        style={{
                            ...box(pl.x, 276, pl.w, 60),
                            background: pl.bg,
                            borderRadius: 30,
                            color: '#fff',
                            fontWeight: 700,
                            fontSize: 28,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 8,
                            whiteSpace: 'nowrap',
                            boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
                        }}
                    >
                        {pl.icon}
                        {pl.t}
                    </div>
                ))}

                {/* ===== QUESTION BADGE (Blue Polygon) ===== */}
                <div
                    style={{
                        ...box(40, 360, 470, 64),
                        background: 'linear-gradient(90deg,#0a2a78,#1546b8)',
                        clipPath: 'polygon(0 0, 88% 0, 100% 100%, 0 100%)',
                        borderRadius: 14,
                        display: 'flex',
                        alignItems: 'center',
                        paddingLeft: 20,
                        gap: 16,
                        color: '#fff',
                        fontWeight: 700,
                        fontSize: 36,
                        whiteSpace: 'nowrap',
                    }}
                >
                    <span>
                        প্রশ্ন <span style={{ color: C.gold }}>{toBn(index + 1)} / {toBn(total)}</span>
                    </span>
                </div>

                {/* ===== QUESTION CARD ===== */}
                <div
                    style={{
                        ...box(40, 440, 1000, 180),
                        background: 'linear-gradient(90deg,#fff3e0 0%,#ffffff 25%,#ffffff 70%,#e8f5e9 100%)',
                        borderRadius: 18,
                        boxShadow: '0 8px 24px rgba(0,0,0,.25)',
                        overflow: 'hidden',
                    }}
                >
                    {/* Ashoka Chakra Emblem */}
                    <div
                        style={{
                            position: 'absolute',
                            left: 24,
                            top: 30,
                            width: 120,
                            height: 120,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <AshokaChakra size={104} />
                    </div>

                    {/* Question Statement */}
                    <div
                        style={{
                            position: 'absolute',
                            left: 170,
                            right: 36,
                            top: 0,
                            bottom: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 700,
                            fontSize: 48,
                            lineHeight: '64px',
                            color: C.ink,
                            textAlign: 'center',
                        }}
                    >
                        {questionText}
                    </div>
                </div>

                {/* ===== 4 OPTIONS (ক, খ, গ, ঘ) ===== */}
                {options.map((opt, i) => {
                    const isSelected = selected === opt.key || activeAnswer?.key === opt.key;
                    const isCorrect = i === correctIndex && isAnswered;
                    const isWrongSelection = isSelected && !isCorrectOption(question, opt.key) && isAnswered;
                    const dim = isAnswered && !isCorrect && !isSelected;

                    let bg = '#ffffff';
                    let border = '2px solid #e5e7eb';
                    let shadow = '0 4px 10px rgba(0,0,0,.15)';

                    if (isCorrect) {
                        bg = C.greenSoft;
                        border = `3px solid ${C.green}`;
                        shadow = '0 0 24px rgba(22,163,74,.45)';
                    } else if (isWrongSelection) {
                        bg = '#fee2e2';
                        border = '3px solid #ef4444';
                        shadow = '0 0 24px rgba(239,68,68,.45)';
                    }

                    return (
                        <div
                            key={opt.key}
                            onClick={() => handleSelectOption(opt.key)}
                            style={{
                                ...box(40, 640 + i * 122, 1000, 110),
                                background: bg,
                                border: border,
                                borderRadius: 18,
                                boxShadow: shadow,
                                display: 'flex',
                                alignItems: 'center',
                                boxSizing: 'border-box',
                                paddingLeft: 22,
                                gap: 22,
                                cursor: isAnswered ? 'default' : 'pointer',
                                opacity: dim ? 0.6 : 1,
                                transition: 'all 0.25s ease',
                            }}
                        >
                            {/* Circular Letter Badge (ক, খ, গ, ঘ) */}
                            <div
                                style={{
                                    width: 76,
                                    height: 76,
                                    borderRadius: '50%',
                                    background: isCorrect ? C.green : isWrongSelection ? '#ef4444' : C.navy,
                                    color: '#fff',
                                    fontWeight: 700,
                                    fontSize: 42,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                    boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
                                }}
                            >
                                {LETTERS[i]}
                            </div>

                            {/* Option Text */}
                            <div
                                style={{
                                    fontWeight: 700,
                                    fontSize: 38,
                                    color: C.ink,
                                    whiteSpace: 'nowrap',
                                }}
                            >
                                {opt.text}
                            </div>

                            {/* Correct Checkmark Pop Badge */}
                            {isCorrect && (
                                <div
                                    style={{
                                        position: 'absolute',
                                        right: 22,
                                        top: 27,
                                        width: 56,
                                        height: 56,
                                        borderRadius: '50%',
                                        background: C.green,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                                    }}
                                >
                                    <svg width="32" height="32" viewBox="0 0 24 24">
                                        <path
                                            d="M4 12.5l5 5L20 6.5"
                                            fill="none"
                                            stroke="#fff"
                                            strokeWidth="3.5"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                </div>
                            )}
                        </div>
                    );
                })}

                {/* ===== EXPLANATION BOX (Reveals or visible) ===== */}
                <div
                    style={{
                        ...box(40, 1136, 1000, 260),
                        background: 'linear-gradient(90deg,#fff7d6,#fff3c4)',
                        border: '2px solid #f6c026',
                        borderRadius: 16,
                        overflow: 'hidden',
                        opacity: isAnswered ? 1 : 0.85,
                    }}
                >
                    {/* Gold Tab Badge */}
                    <div
                        style={{
                            position: 'absolute',
                            left: 0,
                            top: 0,
                            height: 56,
                            padding: '0 34px 0 28px',
                            background: C.gold,
                            borderRadius: '0 0 28px 0',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 12,
                            fontWeight: 700,
                            fontSize: 34,
                            color: C.ink,
                        }}
                    >
                        <span style={{ fontSize: 30 }}>💡</span> ব্যাখ্যা
                    </div>

                    {/* Explanation Text */}
                    <div
                        style={{
                            position: 'absolute',
                            left: 28,
                            top: 84,
                            width: 680,
                            fontWeight: 600,
                            fontSize: 34,
                            lineHeight: '50px',
                            color: C.ink,
                        }}
                    >
                        {explanationText}
                    </div>

                    {/* Constitution of India 3D Book Illustration */}
                    <div
                        style={{
                            position: 'absolute',
                            right: 16,
                            top: 20,
                            width: 240,
                            height: 220,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <div
                            style={{
                                width: 140,
                                height: 190,
                                transform: 'rotate(-8deg)',
                                background: 'linear-gradient(135deg,#3b2a1a,#1b120a)',
                                border: '3px solid #a37a00',
                                borderRadius: 6,
                                color: C.gold,
                                fontFamily: 'serif',
                                fontWeight: 700,
                                fontSize: 18,
                                textAlign: 'center',
                                paddingTop: 50,
                                boxSizing: 'border-box',
                                boxShadow: '0 8px 16px rgba(0,0,0,.4)',
                            }}
                        >
                            CONSTITUTION<br />of<br />INDIA
                        </div>
                    </div>
                </div>

                {/* ===== BOTTOM: ANALOG CLOCK + QUESTION PALETTE ===== */}
                {/* Real-time Analog Wall Clock */}
                <svg style={{ ...box(40, 1420, 220, 220) }} viewBox="-100 -100 200 200">
                    <circle r="96" fill="#fff8e1" stroke={C.gold} strokeWidth="8" />
                    {Array.from({ length: 12 }).map((_, i) => {
                        const a = ((i + 1) * 30 * Math.PI) / 180;
                        return (
                            <text
                                key={i}
                                x={Math.sin(a) * 74}
                                y={-Math.cos(a) * 74 + 8}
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
                    <line
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="-42"
                        stroke={C.ink}
                        strokeWidth="6"
                        strokeLinecap="round"
                        transform={`rotate(${hourDeg})`}
                    />
                    <line
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="-64"
                        stroke={C.ink}
                        strokeWidth="4"
                        strokeLinecap="round"
                        transform={`rotate(${minDeg})`}
                    />
                    <line
                        x1="0"
                        y1="14"
                        x2="0"
                        y2="-70"
                        stroke="#dc2626"
                        strokeWidth="2"
                        transform={`rotate(${secDeg})`}
                    />
                    <circle r="5" fill="#dc2626" />
                </svg>

                {/* Digital Clock beneath Analog Clock */}
                <div
                    style={{
                        ...box(40, 1648, 220, 34),
                        color: '#fff',
                        fontFamily: 'system-ui',
                        fontWeight: 600,
                        fontSize: 24,
                        textAlign: 'center',
                    }}
                >
                    <span style={{ color: C.gold }}>▣</span> {digitalTimeStr}
                </div>

                {/* Question Palette Container */}
                <div
                    style={{
                        ...box(290, 1420, 750, 300),
                        background: 'rgba(10,31,77,.85)',
                        border: '1px solid #2a4a8f',
                        borderRadius: 14,
                    }}
                />

                {/* Question Palette Header */}
                <div
                    style={{
                        ...box(308, 1430, 720, 36),
                        color: '#fff',
                        fontWeight: 700,
                        fontSize: 26,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        whiteSpace: 'nowrap',
                    }}
                >
                    <span style={{ color: C.gold, fontSize: 28 }}>▦</span> প্রশ্ন প্যালেট
                </div>

                {/* Question Numbers Grid (1..total) */}
                {Array.from({ length: Math.min(total, 51) }).map((_, i) => {
                    const n = i + 1;
                    const col = i % 17;
                    const row = Math.floor(i / 17);
                    const done = answers[i] !== undefined;
                    const current = i === index;

                    return (
                        <div
                            key={n}
                            onClick={() => onJump(i)}
                            style={{
                                ...box(308 + col * 43, 1474 + row * 46, 38, 38),
                                borderRadius: 7,
                                background: done ? C.green : current ? C.gold : '#1d3a80',
                                color: current ? C.ink : '#fff',
                                fontFamily: 'system-ui',
                                fontWeight: 700,
                                fontSize: 17,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                boxShadow: current ? '0 0 14px rgba(246,192,38,.8)' : 'none',
                                transition: 'transform 0.15s ease',
                            }}
                        >
                            {n}
                        </div>
                    );
                })}

                {/* Palette Legend */}
                <div
                    style={{
                        ...box(308, 1620, 720, 30),
                        display: 'flex',
                        gap: 16,
                        color: '#fff',
                        fontSize: 20,
                        alignItems: 'center',
                        whiteSpace: 'nowrap',
                    }}
                >
                    <span style={{ width: 16, height: 16, borderRadius: '50%', background: C.green }} /> উত্তর হয়েছে
                    <span style={{ width: 16, height: 16, borderRadius: '50%', background: C.gold }} /> বর্তমান
                    <span style={{ width: 16, height: 16, borderRadius: '50%', background: '#cbd5e1' }} /> বাকি
                </div>

                {/* Progress bar */}
                <div
                    style={{
                        ...box(308, 1656, 720, 14),
                        background: '#27407f',
                        borderRadius: 7,
                        overflow: 'hidden',
                    }}
                >
                    <div
                        style={{
                            height: '100%',
                            width: `${((index + 1) / total) * 100}%`,
                            background: C.gold,
                            borderRadius: 7,
                            transition: 'width 0.3s ease',
                        }}
                    />
                </div>

                {/* Question Count Stats */}
                <div
                    style={{
                        ...box(308, 1676, 720, 30),
                        display: 'flex',
                        alignItems: 'center',
                        color: '#fff',
                        fontWeight: 600,
                        fontSize: 22,
                        whiteSpace: 'nowrap',
                    }}
                >
                    <BarsIcon size={20} color={C.gold} />
                    <span style={{ marginLeft: 10 }}>মোট প্রশ্ন : {toBn(total)}</span>
                    <span
                        style={{
                            marginLeft: 'auto',
                            color: C.gold,
                            fontFamily: 'system-ui',
                            fontWeight: 700,
                            fontSize: 24,
                        }}
                    >
                        {toBn(index + 1)} / {toBn(total)}
                    </span>
                </div>

                {/* Subscribe Button */}
                <div
                    style={{
                        ...box(40, 1684, 220, 64),
                        background: 'linear-gradient(90deg,#ff1a1a,#d90000)',
                        border: '2px solid #ff6b6b',
                        borderRadius: 32,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8,
                        color: '#fff',
                        fontFamily: 'system-ui',
                        fontWeight: 700,
                        fontSize: 22,
                        whiteSpace: 'nowrap',
                        boxShadow: '0 4px 14px rgba(255,26,26,.4)',
                    }}
                >
                    <span style={{ fontSize: 20 }}>▶</span> SUBSCRIBE <span>🔔</span>
                </div>

                {/* ===== PROMO TICKER (Scrolling Marquee) ===== */}
                <div
                    style={{
                        ...box(40, 1760, 1000, 64),
                        overflow: 'hidden',
                        border: '2px solid #3b5bb0',
                        borderRadius: 14,
                        background: 'rgba(15,40,100,.7)',
                    }}
                >
                    <div className="flex items-center h-full whitespace-nowrap animate-marquee">
                        <span
                            style={{
                                display: 'inline-block',
                                color: '#fff',
                                fontFamily: 'system-ui',
                                fontWeight: 600,
                                fontSize: 26,
                                paddingLeft: 24,
                            }}
                        >
                            {promoText} • DeshExam Studio Live • {promoText}
                        </span>
                    </div>
                </div>

                {/* ===== FOOTER ===== */}
                <div
                    style={{
                        ...box(40, 1846, 500, 56),
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        whiteSpace: 'nowrap',
                    }}
                >
                    <span style={{ fontSize: 36 }}>🎓</span>
                    <div>
                        <div
                            style={{
                                fontFamily: 'system-ui',
                                fontWeight: 700,
                                fontSize: 26,
                                color: '#fff',
                                lineHeight: '30px',
                            }}
                        >
                            Desh<span style={{ color: C.gold }}>Exam</span>
                        </div>
                    </div>
                </div>

                <div
                    style={{
                        ...box(560, 1846, 480, 56),
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'flex-end',
                        gap: 8,
                        color: '#fff',
                        fontFamily: 'system-ui',
                        fontWeight: 600,
                        fontSize: 24,
                        whiteSpace: 'nowrap',
                    }}
                >
                    <span style={{ fontSize: 24 }}>🌐</span>deshexam.app
                </div>
            </div>
        </div>
    );
}

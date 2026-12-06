'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
    BarChart3,
    Flame,
    Play,
    Download,
    Calendar,
    Trophy,
    ChevronRight,
    ChevronLeft,
    Zap,
    Settings,
    GraduationCap,
    LogIn
} from 'lucide-react';
import {
    useStudioUserStats,
    submissionPercent,
} from '../useStudioUserStats';
import {
    getStudioQuestionCount,
    countTestsByClass,
} from '@/lib/studio';
import {
    CLASSES,
    SUBJECTS_BY_CLASS,
    boardForClass,
    classLabel,
    toBn,
} from '@/lib/wb-board';

interface StudioDashboardViewProps {
    tests: any[];
    onStartTest: (test: any) => void;
    onSwitchToLive: () => void;
    onSwitchToMockTests: () => void;
    onSwitchToNotes: () => void;
    onSwitchToRevision: () => void;
}

const BN_MONTHS = [
    'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
    'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর',
];

function formatBnDate(d: any): string {
    const date = d instanceof Date ? d : new Date(d);
    if (isNaN(date.getTime())) return '';
    return `${toBn(date.getDate())} ${BN_MONTHS[date.getMonth()]} ${toBn(date.getFullYear())}`;
}

export default function StudioDashboardView({
    tests,
    onStartTest,
    onSwitchToLive,
    onSwitchToMockTests,
    onSwitchToNotes,
    onSwitchToRevision,
}: StudioDashboardViewProps) {
    const [activeSlide, setActiveSlide] = useState(0);
    const featuredTest = tests[0] || null;
    const stats = useStudioUserStats();

    const totalQuestions = useMemo(
        () => tests.reduce((sum, t) => sum + getStudioQuestionCount(t), 0),
        [tests],
    );
    const testsByClass = useMemo(() => countTestsByClass(tests), [tests]);
    const featuredClasses = useMemo(
        () =>
            [...CLASSES]
                .sort((a, b) => (testsByClass[b] || 0) - (testsByClass[a] || 0) || b - a)
                .slice(0, 3),
        [testsByClass],
    );

    const accuracy = stats.accuracy;
    const donutOffset = 238.76 - (238.76 * (accuracy ?? 0)) / 100;

    return (
        <div className="flex flex-col gap-5 w-full">
            {/* Top Grid: Hero Carousel (Left 8 cols) & Progress Card (Right 4 cols) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 w-full items-stretch">
                {/* Hero Banner (8 cols) */}
                <div className="lg:col-span-8 relative rounded-3xl border border-amber-400/30 bg-[#06122e] overflow-hidden flex flex-col justify-between shadow-2xl min-h-[300px]">
                    {/* Background Images Overlay */}
                    <div className="absolute left-0 top-0 bottom-0 w-1/3 z-0 pointer-events-none overflow-hidden">
                        <img
                            src="/launch/student.jpg"
                            alt="Student"
                            className="h-full w-full object-cover object-left opacity-90"
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#06122e]/80 to-[#06122e]" />
                    </div>

                    <div className="absolute right-0 top-0 bottom-0 w-2/5 z-0 pointer-events-none overflow-hidden">
                        <img
                            src="/launch/bldg.jpg"
                            alt="Heritage Building"
                            className="h-full w-full object-cover object-right opacity-80"
                        />
                        <div className="absolute inset-0 bg-gradient-to-l from-transparent via-[#06122e]/85 to-[#06122e]" />
                    </div>

                    <div className="absolute inset-0 bg-radial from-blue-600/15 via-transparent to-transparent pointer-events-none" />

                    <button
                        onClick={() => setActiveSlide((prev) => (prev > 0 ? prev - 1 : 2))}
                        className="absolute left-3 top-1/2 -translate-y-1/2 z-20 h-8 w-8 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/20 flex items-center justify-center transition-all hover:scale-110"
                        aria-label="Previous slide"
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                        onClick={() => setActiveSlide((prev) => (prev < 2 ? prev + 1 : 0))}
                        className="absolute right-3 top-1/2 -translate-y-1/2 z-20 h-8 w-8 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/20 flex items-center justify-center transition-all hover:scale-110"
                        aria-label="Next slide"
                    >
                        <ChevronRight className="h-4 w-4" />
                    </button>

                    <div className="relative z-10 flex items-center justify-end p-5 pb-0">
                        <div className="rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-black text-[11px] px-3.5 py-1 shadow-lg shadow-amber-500/20">
                            সফলতার জন্য আজই প্রস্তুতি নিন!
                        </div>
                    </div>

                    <div className="relative z-10 px-8 py-2 flex flex-col items-center text-center">
                        <div className="flex items-center justify-center mb-1">
                            <img
                                src="/launch/emb.png"
                                alt="Emblem"
                                className="h-9 w-auto object-contain filter drop-shadow"
                                onError={(e) => {
                                    (e.target as HTMLElement).style.display = 'none';
                                }}
                            />
                        </div>

                        <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-white tracking-wide drop-shadow-md">
                            Desh<span className="text-white">Exam</span>
                        </h2>

                        <div className="mt-1 inline-flex items-center px-6 py-1 rounded-full bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 text-slate-950 font-black text-base md:text-xl shadow-lg tracking-wide">
                            Mock Test
                        </div>

                        <p className="text-lg md:text-xl font-black text-white mt-2 drop-shadow">
                            স্টার ট্যালেন্ট পরীক্ষা
                        </p>
                        <p className="text-xs md:text-sm text-blue-100 font-medium mt-1">
                            নিজেকে যাচাই করুন, এগিয়ে যান আরও দূরে...
                        </p>

                        {featuredTest ? (
                            <button
                                onClick={() => onStartTest(featuredTest)}
                                className="mt-3.5 px-6 py-2.5 rounded-full bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-sm md:text-base shadow-xl shadow-amber-500/30 flex items-center gap-2 hover:scale-105 active:scale-95 transition-all"
                            >
                                <span>▶</span>
                                <span>টেস্ট শুরু করেন ≫</span>
                            </button>
                        ) : (
                            <span className="mt-3.5 px-6 py-2.5 rounded-full bg-white/10 text-slate-300 font-black text-sm md:text-base">
                                টেস্ট শীঘ্রই আসছে
                            </span>
                        )}
                    </div>

                    <div className="relative z-10 px-6 pb-4 pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                        <div className="flex items-center gap-3 text-[11px] md:text-xs font-bold text-amber-300">
                            <span className="flex items-center gap-1">✔ সঠিক প্রস্তুতি</span>
                            <span className="flex items-center gap-1">✔ শক্তি মূল্যায়ন</span>
                            <span className="flex items-center gap-1">✔ উজ্জ্বল ভবিষ্যৎ</span>
                        </div>

                        <div className="flex items-center gap-1.5 self-center">
                            {[0, 1, 2].map((i) => (
                                <button
                                    key={i}
                                    onClick={() => setActiveSlide(i)}
                                    className={`h-2 rounded-full transition-all ${
                                        activeSlide === i ? 'w-5 bg-amber-400' : 'w-2 bg-blue-300/40'
                                    }`}
                                    aria-label={`Go to slide ${i + 1}`}
                                />
                            ))}
                        </div>

                        <div className="hidden sm:block w-24" />
                    </div>
                </div>

                {/* Right Column: "আমার প্রগতি" Progress Card (4 cols) — real user data only */}
                <div className="lg:col-span-4 rounded-3xl border border-white/10 bg-[#07132c] p-5 flex flex-col justify-between shadow-2xl">
                    <div className="flex items-center justify-between pb-3 border-b border-white/10">
                        <h3 className="text-base font-bold text-white flex items-center gap-2">
                            <BarChart3 className="h-5 w-5 text-amber-400" />
                            আমার প্রগতি
                        </h3>
                    </div>

                    {stats.user ? (
                        <>
                            <div className="my-4 flex items-center justify-center gap-5">
                                <div className="relative h-28 w-28 flex items-center justify-center shrink-0">
                                    <svg className="h-full w-full -rotate-90 transform" viewBox="0 0 100 100">
                                        <circle
                                            cx="50"
                                            cy="50"
                                            r="38"
                                            stroke="currentColor"
                                            strokeWidth="9"
                                            className="text-slate-800"
                                            fill="transparent"
                                        />
                                        <circle
                                            cx="50"
                                            cy="50"
                                            r="38"
                                            stroke="currentColor"
                                            strokeWidth="9"
                                            strokeDasharray="238.76"
                                            strokeDashoffset={donutOffset}
                                            strokeLinecap="round"
                                            className="text-blue-500"
                                            fill="transparent"
                                        />
                                    </svg>
                                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                                        <span className="text-2xl font-black text-white">
                                            {accuracy !== null ? `${toBn(accuracy)}%` : '০%'}
                                        </span>
                                        <span className="text-[10px] font-bold text-slate-400">
                                            {accuracy !== null ? 'সঠিক উত্তর হার' : 'এখনো শুরু হয়নি'}
                                        </span>
                                    </div>
                                </div>

                                <div className="space-y-2.5 text-xs font-bold">
                                    <div className="flex items-center gap-2 text-slate-200">
                                        <span className="h-4 w-4 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-400/40 flex items-center justify-center text-[10px] shrink-0">
                                            ✔
                                        </span>
                                        <span>সম্পন্ন টেস্ট: {toBn(stats.completedCount)}টি</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-slate-200">
                                        <span className="h-4 w-4 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-400/40 flex items-center justify-center text-[10px] shrink-0">
                                            ✔
                                        </span>
                                        <span>
                                            সেরা স্কোর: {stats.bestScore !== null ? `${toBn(stats.bestScore)}%` : '—'}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-slate-200">
                                        <span className="h-4 w-4 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-400/40 flex items-center justify-center text-[10px] shrink-0">
                                            ✔
                                        </span>
                                        <span>ধারাবাহিক স্টাডি: {toBn(stats.streak)} দিন</span>
                                    </div>
                                </div>
                            </div>

                            {stats.completedCount > 0 ? (
                                <div className="py-2.5 px-4 rounded-2xl bg-amber-400/10 border border-amber-400/25 flex items-center justify-center gap-2 text-xs font-black text-amber-300">
                                    <Trophy className="h-4 w-4 text-amber-400" />
                                    <span>
                                        মোট স্কোর: {accuracy !== null ? `${toBn(accuracy)}%` : '—'}
                                    </span>
                                </div>
                            ) : (
                                <button
                                    onClick={onSwitchToMockTests}
                                    className="py-2.5 px-4 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 flex items-center justify-center gap-2 text-xs font-black transition-transform active:scale-95"
                                >
                                    প্রথম মক টেস্ট দিয়ে শুরু করুন ➔
                                </button>
                            )}
                        </>
                    ) : (
                        <>
                            <div className="my-4 flex items-center justify-center gap-5">
                                <div className="relative h-28 w-28 flex items-center justify-center shrink-0">
                                    <svg className="h-full w-full -rotate-90 transform" viewBox="0 0 100 100">
                                        <circle
                                            cx="50"
                                            cy="50"
                                            r="38"
                                            stroke="currentColor"
                                            strokeWidth="9"
                                            className="text-slate-800"
                                            fill="transparent"
                                        />
                                    </svg>
                                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                                        <span className="text-2xl font-black text-white">০%</span>
                                        <span className="text-[10px] font-bold text-slate-400">এখনো শুরু হয়নি</span>
                                    </div>
                                </div>

                                <div className="space-y-2.5 text-xs font-bold">
                                    <div className="flex items-center gap-2 text-slate-200">
                                        <span className="h-4 w-4 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-400/40 flex items-center justify-center text-[10px] shrink-0">
                                            ✔
                                        </span>
                                        <span>মোট টেস্ট ও কুইজ: {toBn(tests.length)}টি</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-slate-200">
                                        <span className="h-4 w-4 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-400/40 flex items-center justify-center text-[10px] shrink-0">
                                            ✔
                                        </span>
                                        <span>মোট প্রশ্ন: {toBn(totalQuestions)}টি</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-slate-400">
                                        <span className="h-4 w-4 rounded-full border border-slate-600 flex items-center justify-center text-[10px] shrink-0">
                                            ○
                                        </span>
                                        <span>আপনার প্রগতি: লগইন করলে দেখা যাবে</span>
                                    </div>
                                </div>
                            </div>

                            <Link
                                href="/login"
                                className="py-2.5 px-4 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 flex items-center justify-center gap-2 text-xs font-black transition-transform active:scale-95"
                            >
                                <LogIn className="h-4 w-4" />
                                লগইন করে শুরু করো
                            </Link>
                        </>
                    )}
                </div>
            </div>

            {/* 4 Stat Cards — real counts only */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
                <div className="rounded-2xl border border-blue-500/20 bg-gradient-to-r from-blue-900/70 via-blue-950/70 to-[#07132c] p-4 flex items-center gap-4 shadow-xl">
                    <div className="h-11 w-11 rounded-xl bg-blue-500/20 border border-blue-400/40 flex items-center justify-center text-blue-300 shrink-0 font-black text-lg shadow-inner">
                        ?
                    </div>
                    <div>
                        <h3 className="text-xl md:text-2xl font-black text-white">{toBn(totalQuestions)}</h3>
                        <p className="text-xs text-blue-200 font-semibold mt-0.5">মোট প্রশ্নব্যাংক</p>
                    </div>
                </div>

                <div className="rounded-2xl border border-emerald-500/20 bg-gradient-to-r from-emerald-900/70 via-emerald-950/70 to-[#07132c] p-4 flex items-center gap-4 shadow-xl">
                    <div className="h-11 w-11 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300 shrink-0 font-black text-lg shadow-inner">
                        ✔
                    </div>
                    <div>
                        <h3 className="text-xl md:text-2xl font-black text-white">{toBn(tests.length)}</h3>
                        <p className="text-xs text-emerald-200 font-semibold mt-0.5">মোট টেস্ট ও কুইজ</p>
                    </div>
                </div>

                <div className="rounded-2xl border border-purple-500/20 bg-gradient-to-r from-purple-900/70 via-purple-950/70 to-[#07132c] p-4 flex items-center gap-4 shadow-xl">
                    <div className="h-11 w-11 rounded-xl bg-purple-500/20 border border-purple-400/40 flex items-center justify-center text-purple-300 shrink-0 shadow-inner">
                        <BarChart3 className="h-5 w-5" />
                    </div>
                    <div>
                        <h3 className="text-xl md:text-2xl font-black text-white">{toBn(stats.completedCount)}</h3>
                        <p className="text-xs text-purple-200 font-semibold mt-0.5">সম্পন্ন টেস্ট</p>
                    </div>
                </div>

                <div className="rounded-2xl border border-amber-500/20 bg-gradient-to-r from-amber-900/70 via-orange-950/70 to-[#07132c] p-4 flex items-center gap-4 shadow-xl">
                    <div className="h-11 w-11 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0 shadow-inner">
                        <Flame className="h-5 w-5" />
                    </div>
                    <div>
                        <h3 className="text-xl md:text-2xl font-black text-white">{toBn(stats.streak)} দিন</h3>
                        <p className="text-xs text-amber-200 font-semibold mt-0.5">ধারাবাহিক স্টাডি</p>
                    </div>
                </div>
            </div>

            {/* Quick Access Bar */}
            <div className="rounded-2xl border border-white/10 bg-[#07132c] p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-xl">
                <div className="flex items-center gap-2 text-xs font-black text-amber-300 shrink-0">
                    <Zap className="h-4 w-4 fill-amber-400 text-amber-400" />
                    <span>দ্রুত অ্যাক্সেস</span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    <button
                        onClick={onSwitchToMockTests}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-black text-xs shadow-md transition-transform hover:scale-105 active:scale-95"
                    >
                        <BarChart3 className="h-3.5 w-3.5" />
                        <span>মক টেস্ট ➔</span>
                    </button>

                    <button
                        onClick={onSwitchToLive}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-white font-bold text-xs transition-colors"
                    >
                        <Play className="h-3 w-3 fill-white" />
                        <span>লাইভ ক্লাস স্টুডিও</span>
                    </button>

                    <button
                        onClick={onSwitchToMockTests}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-white font-bold text-xs transition-colors"
                    >
                        <Play className="h-3 w-3 fill-white" />
                        <span>কোর্সসমূহ</span>
                    </button>

                    <button
                        onClick={onSwitchToNotes}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-white font-bold text-xs transition-colors"
                    >
                        <Download className="h-3.5 w-3.5" />
                        <span>নোটস</span>
                    </button>

                    <button
                        onClick={onSwitchToRevision}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-white font-bold text-xs transition-colors"
                    >
                        <Calendar className="h-3.5 w-3.5" />
                        <span>রিভিশন প্ল্যান</span>
                    </button>
                </div>

                <button
                    onClick={onSwitchToMockTests}
                    className="text-xs font-bold text-amber-400 hover:text-amber-300 transition-colors flex items-center gap-1 shrink-0 self-end md:self-auto"
                >
                    সব দেখুন ➔
                </button>
            </div>

            {/* Classes Section (Left 8 cols) & Recent Activity + CTA Banner (Right 4 cols) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 w-full items-start">
                <div className="lg:col-span-8 flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                        <h3 className="text-base font-bold text-white flex items-center gap-2">
                            <GraduationCap className="h-5 w-5 text-amber-400" />
                            ক্লাসসমূহ — পশ্চিমবঙ্গ বোর্ড
                        </h3>
                        <button
                            onClick={onSwitchToMockTests}
                            className="text-xs font-bold text-amber-400 hover:text-amber-300 transition-colors"
                        >
                            সব টেস্ট দেখুন ➔
                        </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {featuredClasses.map((n) => {
                            const count = testsByClass[n] || 0;
                            const subjects = SUBJECTS_BY_CLASS[n] || [];
                            return (
                                <div
                                    key={n}
                                    className="rounded-2xl border border-white/10 bg-[#07132c] overflow-hidden flex flex-col justify-between shadow-xl group hover:border-white/20 transition-colors"
                                >
                                    <div className="relative aspect-[16/10] w-full bg-gradient-to-br from-blue-900/80 via-[#0a1a3d] to-[#07132c] overflow-hidden flex items-center justify-center">
                                        <span className="text-6xl font-black text-amber-400/90 drop-shadow">
                                            {toBn(n)}
                                        </span>
                                        {(n === 10 || n === 12) && (
                                            <span className="absolute top-2.5 right-2.5 rounded-lg bg-amber-400 text-slate-950 font-black text-[10px] px-2.5 py-0.5 shadow">
                                                {n === 10 ? 'মাধ্যমিক' : 'উচ্চমাধ্যমিক'}
                                            </span>
                                        )}
                                    </div>
                                    <div className="p-4 flex-1 flex flex-col justify-between">
                                        <div>
                                            <h4 className="text-sm font-black text-white leading-snug line-clamp-1">
                                                {classLabel(n)}
                                            </h4>
                                            <p className="text-[11px] text-slate-300 font-semibold mt-1">
                                                {boardForClass(n)} · {toBn(subjects.length)}টি বিষয়
                                            </p>
                                            <div className="mt-2.5 flex items-center gap-3 text-[11px] text-slate-400">
                                                <span className="flex items-center gap-1">
                                                    ▶ {count > 0 ? `${toBn(count)}টি টেস্ট ও কুইজ` : 'টেস্ট শীঘ্রই আসছে'}
                                                </span>
                                            </div>
                                        </div>

                                        <Link
                                            href={`/class/${n}`}
                                            className="mt-4 w-full py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs flex items-center justify-center gap-1 transition-transform active:scale-95"
                                        >
                                            🎓 ক্লাসে যান ➔
                                        </Link>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Right Column: Recent Activity & CTA Banner */}
                <div className="lg:col-span-4 flex flex-col gap-4">
                    <div className="rounded-3xl border border-white/10 bg-[#07132c] p-5 shadow-xl">
                        <div className="flex items-center justify-between pb-3 border-b border-white/10">
                            <h4 className="text-sm font-bold text-white flex items-center gap-2">
                                <Settings className="h-4 w-4 text-slate-400" />
                                সাম্প্রতিক কার্যকলাপ
                            </h4>
                            <span
                                onClick={onSwitchToMockTests}
                                className="text-xs text-amber-400 font-semibold cursor-pointer hover:underline"
                            >
                                সব দেখুন ➔
                            </span>
                        </div>

                        {stats.recent.length > 0 ? (
                            <div className="mt-4 space-y-3.5 text-xs">
                                {stats.recent.map((s: any) => {
                                    const pct = submissionPercent(s);
                                    return (
                                        <div key={s.id} className="flex items-start gap-3">
                                            <span className="h-5 w-5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-400/40 flex items-center justify-center shrink-0 text-xs">
                                                ✔
                                            </span>
                                            <div>
                                                <p className="font-bold text-white">
                                                    {s.testTitle || 'মক টেস্ট'}
                                                    {pct !== null ? ` — ${toBn(pct)}%` : ''}
                                                </p>
                                                <span className="text-[11px] text-slate-400">
                                                    {formatBnDate(s.submittedAt)}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="mt-4 text-xs">
                                <p className="font-bold text-white">এখনো কোনো কার্যকলাপ নেই</p>
                                <p className="text-slate-400 mt-1 leading-relaxed">
                                    {stats.user
                                        ? 'প্রথম মক টেস্ট দিলে এখানে আপনার আসল ফলাফল দেখা যাবে।'
                                        : 'লগইন করে প্রথম মক টেস্ট দিলে এখানে আপনার আসল ফলাফল দেখা যাবে।'}
                                </p>
                                {stats.user ? (
                                    <button
                                        onClick={onSwitchToMockTests}
                                        className="mt-3 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs transition-transform active:scale-95"
                                    >
                                        মক টেস্ট শুরু করুন ➔
                                    </button>
                                ) : (
                                    <Link
                                        href="/login"
                                        className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs transition-transform active:scale-95"
                                    >
                                        <LogIn className="h-3.5 w-3.5" />
                                        লগইন করে শুরু করো
                                    </Link>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="rounded-3xl border border-indigo-500/30 bg-gradient-to-r from-[#1c1568] via-[#211a7c] to-[#161250] p-5 shadow-2xl relative overflow-hidden flex items-center justify-between">
                        <div className="relative z-10 flex-1 pr-2">
                            <h4 className="text-sm md:text-base font-black text-white leading-snug">
                                এখনই শুরু করুন
                                <br />
                                আপনার স্বপ্নের প্রস্তুতি!
                            </h4>

                            {featuredTest ? (
                                <button
                                    onClick={() => onStartTest(featuredTest)}
                                    className="mt-3.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs flex items-center justify-center gap-1 shadow-lg shadow-amber-500/25 transition-transform active:scale-95"
                                >
                                    স্টার্ট করুন ➔
                                </button>
                            ) : (
                                <button
                                    onClick={onSwitchToMockTests}
                                    className="mt-3.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs flex items-center justify-center gap-1 shadow-lg shadow-amber-500/25 transition-transform active:scale-95"
                                >
                                    টেস্ট দেখুন ➔
                                </button>
                            )}
                        </div>

                        <div className="relative z-10 w-24 h-28 shrink-0 flex items-end justify-center">
                            <img
                                src="/studio/student-3d.png"
                                alt="Student"
                                className="max-h-full max-w-full object-contain filter drop-shadow-xl"
                            />
                        </div>

                        <div className="absolute right-0 top-0 bottom-0 w-32 bg-indigo-500/10 blur-xl pointer-events-none" />
                    </div>
                </div>
            </div>
        </div>
    );
}

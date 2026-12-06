'use client';

import React, { useMemo } from 'react';
import {
    Play,
    Sparkles,
    Film,
    FileText,
    Layers,
    Radio,
    ArrowRight,
    Clock,
    Zap,
} from 'lucide-react';
import { getStudioQuestionCount } from '@/lib/studio';
import { toBn } from '@/lib/wb-board';

interface StudioDashboardViewProps {
    tests: any[];
    onStartTest: (test: any) => void;
    onLaunchOverlay?: (test: any) => void;
    onAutoVideo?: (test: any) => void;
    onSwitchToLive: () => void;
    onSwitchToMockTests: () => void;
}

export default function StudioDashboardView({
    tests,
    onStartTest,
    onLaunchOverlay,
    onAutoVideo,
    onSwitchToLive,
    onSwitchToMockTests,
}: StudioDashboardViewProps) {
    const safeTests = useMemo(() => (Array.isArray(tests) ? tests : []), [tests]);
    const featuredTest = safeTests[0] || {
        title: 'DeshExam স্পেশাল মক টেস্ট',
        slug: 'wbcs-special-test',
        durationMin: 30,
        totalQuestions: 25,
    };

    const stats = useMemo(() => {
        let totalQuestions = 0;
        let mockCount = 0;
        let quizCount = 0;
        for (const t of safeTests) {
            totalQuestions += getStudioQuestionCount(t);
            if (t?.type === 'Mock Test') mockCount += 1;
            else quizCount += 1;
        }
        return {
            totalAssessments: safeTests.length,
            totalQuestions,
            mockCount,
            quizCount,
        };
    }, [safeTests]);

    const recentTests = useMemo(() => safeTests.slice(0, 6), [safeTests]);

    return (
        <div className="flex flex-col gap-5 w-full">
            {/* Hero Creator Banner */}
            <div className="relative rounded-xl border border-amber-400/30 bg-[#06122e] overflow-hidden p-6 md:p-8 shadow-2xl">
                <div className="absolute right-0 top-0 bottom-0 w-1/2 z-0 pointer-events-none overflow-hidden opacity-35">
                    <img
                        src="/launch/bldg.jpg"
                        alt="Studio Background"
                        className="h-full w-full object-cover object-right"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#06122e] via-[#06122e]/85 to-transparent" />
                </div>

                <div className="relative z-10 flex flex-col gap-4 max-w-2xl">
                    <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-400/15 px-3 py-1 text-xs font-extrabold text-amber-300">
                        <Sparkles className="h-3.5 w-3.5" />
                        স্ক্রিন রেকর্ডিং ছাড়াই সরাসরি MP4 ও লাইভ প্রেজেন্টেশন
                    </div>

                    <h1 className="text-2xl md:text-3xl font-black text-white leading-tight">
                        {featuredTest.title || 'DeshExam Creator Studio'}
                    </h1>
                    <p className="text-xs md:text-sm text-slate-300">
                        যেকোনো মক টেস্ট বা কুইজ থেকে ১ ক্লিকে 16:9 YouTube ভিডিও, 9:16 Shorts অথবা লাইভ হোয়াইটবোর্ড প্রেজেন্টেশন চালু করুন।
                    </p>

                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                        {onAutoVideo && (
                            <button
                                onClick={() => onAutoVideo(featuredTest)}
                                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-amber-400 to-yellow-500 px-5 py-3 text-xs md:text-sm font-black text-slate-950 shadow-xl hover:brightness-105 transition-all"
                            >
                                <Film className="h-4 w-4" />
                                অটো MP4 ভিডিও বানান
                            </button>
                        )}
                        {onLaunchOverlay && (
                            <button
                                onClick={() => onLaunchOverlay(featuredTest)}
                                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-3 text-xs md:text-sm font-black text-white shadow-lg hover:brightness-110 transition-all"
                            >
                                <Sparkles className="h-4 w-4 text-amber-300" />
                                ফুল প্রেজেন্টেশন
                            </button>
                        )}
                        <button
                            onClick={() => onStartTest(featuredTest)}
                            className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/[0.06] hover:bg-white/[0.12] px-4 py-3 text-xs md:text-sm font-bold text-white transition-colors"
                        >
                            <Play className="h-4 w-4" />
                            স্টুডিও প্লেয়ার
                        </button>
                    </div>
                </div>
            </div>

            {/* Real Dynamic Studio Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-xl border border-blue-500/25 bg-[#09152b] p-4 flex items-center gap-3.5">
                    <div className="h-11 w-11 rounded-lg bg-blue-500/20 text-blue-300 flex items-center justify-center shrink-0">
                        <Layers className="h-5 w-5" />
                    </div>
                    <div>
                        <p className="text-2xl font-black text-white">{toBn(stats.totalAssessments)}</p>
                        <p className="text-xs text-slate-400 font-semibold">মোট অ্যাসেসমেন্ট</p>
                    </div>
                </div>

                <div className="rounded-xl border border-emerald-500/25 bg-[#09152b] p-4 flex items-center gap-3.5">
                    <div className="h-11 w-11 rounded-lg bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0">
                        <FileText className="h-5 w-5" />
                    </div>
                    <div>
                        <p className="text-2xl font-black text-white">{toBn(stats.totalQuestions)}+</p>
                        <p className="text-xs text-slate-400 font-semibold">মোট প্রশ্নব্যাংক</p>
                    </div>
                </div>

                <div className="rounded-xl border border-violet-500/25 bg-[#09152b] p-4 flex items-center gap-3.5">
                    <div className="h-11 w-11 rounded-lg bg-violet-500/20 text-violet-300 flex items-center justify-center shrink-0">
                        <Sparkles className="h-5 w-5" />
                    </div>
                    <div>
                        <p className="text-2xl font-black text-white">{toBn(stats.mockCount)}</p>
                        <p className="text-xs text-slate-400 font-semibold">মক টেস্ট</p>
                    </div>
                </div>

                <div className="rounded-xl border border-amber-500/25 bg-[#09152b] p-4 flex items-center gap-3.5">
                    <div className="h-11 w-11 rounded-lg bg-amber-500/20 text-amber-300 flex items-center justify-center shrink-0">
                        <Film className="h-5 w-5" />
                    </div>
                    <div>
                        <p className="text-2xl font-black text-white">{toBn(stats.quizCount)}</p>
                        <p className="text-xs text-slate-400 font-semibold">কুইজ ও প্র্যাকটিস</p>
                    </div>
                </div>
            </div>

            {/* Quick Access Studio Actions */}
            <div className="rounded-xl border border-white/10 bg-[#09152b] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-extrabold text-amber-300">
                    <Zap className="h-4 w-4" />
                    দ্রুত অ্যাক্সেস
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    {onAutoVideo && (
                        <button
                            onClick={() => onAutoVideo(featuredTest)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-black text-slate-950 hover:brightness-105"
                        >
                            <Film className="h-3.5 w-3.5" /> অটো MP4
                        </button>
                    )}
                    {onLaunchOverlay && (
                        <button
                            onClick={() => onLaunchOverlay(featuredTest)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-500"
                        >
                            <Sparkles className="h-3.5 w-3.5" /> ফুল প্রেজেন্টেশন
                        </button>
                    )}
                    <button
                        onClick={onSwitchToMockTests}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-bold text-slate-200 hover:bg-white/10"
                    >
                        সব মক টেস্ট <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                        onClick={onSwitchToLive}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/15 px-3.5 py-2 text-xs font-bold text-rose-200 hover:bg-rose-500/25"
                    >
                        <Radio className="h-3.5 w-3.5" /> লাইভ ক্লাস
                    </button>
                </div>
            </div>

            {/* Recent Assessments Grid with 1-click MP4 / Presentation / Player */}
            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <h2 className="text-base md:text-lg font-black text-white">
                        সাম্প্রতিক মক টেস্ট ও কুইজ
                    </h2>
                    <button
                        onClick={onSwitchToMockTests}
                        className="inline-flex items-center gap-1 text-xs font-bold text-amber-300 hover:text-amber-200"
                    >
                        সব দেখুন <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {recentTests.map((t, idx) => {
                        const qCount = getStudioQuestionCount(t);
                        return (
                            <div
                                key={t.id || t.slug || idx}
                                className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#081326] p-4 hover:border-amber-400/35 transition-colors"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400 mb-2">
                                        <span className="rounded-full bg-white/5 border border-white/10 px-2.5 py-0.5 font-bold text-slate-300">
                                            {t.type || 'Mock Test'}
                                        </span>
                                        <span className="inline-flex items-center gap-1">
                                            <Clock className="h-3 w-3" /> {toBn(qCount)} প্রশ্ন
                                        </span>
                                    </div>
                                    <h3 className="text-sm md:text-base font-black text-white line-clamp-2">
                                        {t.title || 'DeshExam Quiz'}
                                    </h3>
                                </div>

                                <div className="mt-4 flex items-center gap-2">
                                    {onAutoVideo && (
                                        <button
                                            onClick={() => onAutoVideo(t)}
                                            className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl border border-amber-400/35 bg-amber-400/15 hover:bg-amber-400/25 py-2 text-xs font-extrabold text-amber-200"
                                        >
                                            <Film className="h-3.5 w-3.5" /> MP4
                                        </button>
                                    )}
                                    {onLaunchOverlay && (
                                        <button
                                            onClick={() => onLaunchOverlay(t)}
                                            className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-blue-600/85 hover:bg-blue-600 py-2 text-xs font-extrabold text-white"
                                        >
                                            <Sparkles className="h-3.5 w-3.5" /> প্রেজেন্ট
                                        </button>
                                    )}
                                    <button
                                        onClick={() => onStartTest(t)}
                                        className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 px-3 py-2 text-xs font-bold text-slate-200"
                                        title="স্টুডিও প্লেয়ার"
                                    >
                                        <Play className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

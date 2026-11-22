'use client';

import React, { useState } from 'react';
import {
    HelpCircle,
    CheckCircle2,
    BarChart3,
    Flame,
    Play,
    BookOpen,
    Download,
    Calendar,
    Award,
    Trophy,
    ChevronRight,
    ChevronLeft,
    Clock,
    Sparkles,
    FileText,
    Star,
    Layers,
    ArrowRight
} from 'lucide-react';

interface StudioDashboardViewProps {
    tests: any[];
    onStartTest: (test: any) => void;
    onSwitchToLive: () => void;
    onSwitchToMockTests: () => void;
}

export default function StudioDashboardView({
    tests,
    onStartTest,
    onSwitchToLive,
    onSwitchToMockTests,
}: StudioDashboardViewProps) {
    const [activeSlide, setActiveSlide] = useState(0);
    const featuredTest = tests[0] || {
        title: 'পশ্চিমবঙ্গের ইতিহাস ও সংবিধান স্পেশাল মক টেস্ট',
        slug: 'wbcs-special-test',
        durationMin: 30,
        totalQuestions: 25,
    };

    return (
        <div className="flex flex-col gap-6 w-full">
            {/* Top Grid: Hero Carousel (Left 8 cols) & Progress Card (Right 4 cols) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 w-full items-stretch">
                {/* Hero Banner (8 cols) matching Image 1 */}
                <div className="lg:col-span-8 relative rounded-3xl border border-amber-400/30 bg-gradient-to-r from-[#07132c] via-[#091b3f] to-[#0d2757] overflow-hidden p-6 md:p-8 flex flex-col justify-between shadow-2xl">
                    {/* Background Glow */}
                    <div className="absolute -right-10 -top-10 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl" />
                    <div className="absolute -left-10 -bottom-10 h-64 w-64 rounded-full bg-amber-500/10 blur-3xl" />

                    {/* Banner Top Row */}
                    <div className="relative z-10 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-400 text-slate-950 font-black text-xs shadow">
                                📖
                            </span>
                            <span className="text-amber-300 font-bold text-xs tracking-wider uppercase">
                                DeshExam Star Talent
                            </span>
                        </div>
                        <div className="rounded-full bg-amber-400/15 border border-amber-400/30 px-3 py-1 text-[11px] font-bold text-amber-300">
                            সফলতার জন্য আজই প্রস্তুতি নিন!
                        </div>
                    </div>

                    {/* Banner Content Layout */}
                    <div className="relative z-10 my-4 flex flex-col md:flex-row items-center justify-between gap-6">
                        {/* Left Text & CTA */}
                        <div className="flex-1 text-center md:text-left">
                            <h2 className="text-2xl md:text-3xl lg:text-4xl font-black text-white leading-tight">
                                Desh<span className="text-amber-400">Exam</span>{' '}
                                <span className="bg-gradient-to-r from-amber-300 to-amber-500 bg-clip-text text-transparent">
                                    Mock Test
                                </span>
                            </h2>
                            <p className="text-lg md:text-xl font-bold text-slate-100 mt-1">
                                স্টার ট্যালেন্ট পরীক্ষা
                            </p>
                            <p className="text-xs md:text-sm text-slate-300 mt-1.5 max-w-md">
                                নিজেকে যাচাই করুন, এগিয়ে যান আরও দূরে... আপনার স্বপ্ন পূরণ করুন।
                            </p>

                            {/* Tags */}
                            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mt-3 text-xs font-semibold text-amber-200">
                                <span className="flex items-center gap-1">✔ সঠিক প্রস্তুতি</span>
                                <span className="flex items-center gap-1">✔ শক্তি মূল্যায়ন</span>
                                <span className="flex items-center gap-1">✔ উজ্জ্বল ভবিষ্যৎ</span>
                            </div>

                            {/* Big CTA Button */}
                            <div className="mt-5">
                                <button
                                    onClick={() => onStartTest(featuredTest)}
                                    className="inline-flex items-center gap-2 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 px-6 py-3 text-sm md:text-base font-black shadow-xl shadow-amber-500/20 transition-all hover:scale-105 active:scale-95"
                                >
                                    <Play className="h-4 w-4 fill-slate-950" />
                                    টেস্ট শুরু করেন ➔
                                </button>
                            </div>
                        </div>

                        {/* Right Decorative Graphic / Student Photo */}
                        <div className="hidden md:flex relative h-48 w-60 rounded-2xl overflow-hidden border border-white/10 shadow-2xl shrink-0">
                            <img
                                src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=600&q=80"
                                alt="Student"
                                className="h-full w-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end p-3">
                                <span className="text-[11px] font-bold text-amber-300">WBCS / WPSC 2026 Batch</span>
                            </div>
                        </div>
                    </div>

                    {/* Banner Carousel Controls */}
                    <div className="relative z-10 flex items-center justify-between pt-2">
                        <div className="flex items-center gap-1.5">
                            {[0, 1, 2].map((i) => (
                                <button
                                    key={i}
                                    onClick={() => setActiveSlide(i)}
                                    className={`h-2 rounded-full transition-all ${
                                        activeSlide === i ? 'w-6 bg-amber-400' : 'w-2 bg-white/20'
                                    }`}
                                />
                            ))}
                        </div>
                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => setActiveSlide((prev) => (prev > 0 ? prev - 1 : 2))}
                                className="h-7 w-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </button>
                            <button
                                onClick={() => setActiveSlide((prev) => (prev < 2 ? prev + 1 : 0))}
                                className="h-7 w-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
                            >
                                <ChevronRight className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right Column: "আমার অগ্রগতি" Progress Card (4 cols) matching Image 1 */}
                <div className="lg:col-span-4 rounded-3xl border border-white/10 bg-[#0b1528] p-5 flex flex-col justify-between shadow-2xl">
                    <div className="flex items-center justify-between pb-3 border-b border-white/10">
                        <h3 className="text-base font-bold text-white flex items-center gap-2">
                            <BarChart3 className="h-5 w-5 text-amber-400" />
                            আমার অগ্রগতি
                        </h3>
                        <span className="text-xs text-slate-400">এই সপ্তাহের রিপোর্ট</span>
                    </div>

                    {/* Circular Radial Donut Meter */}
                    <div className="my-3 flex items-center justify-center gap-6">
                        <div className="relative h-32 w-32 flex items-center justify-center">
                            {/* SVG Donut */}
                            <svg className="h-full w-full -rotate-90 transform" viewBox="0 0 100 100">
                                <circle
                                    cx="50"
                                    cy="50"
                                    r="40"
                                    stroke="currentColor"
                                    strokeWidth="10"
                                    className="text-slate-800"
                                    fill="transparent"
                                />
                                <circle
                                    cx="50"
                                    cy="50"
                                    r="40"
                                    stroke="currentColor"
                                    strokeWidth="10"
                                    strokeDasharray="251.2"
                                    strokeDashoffset="70.3"
                                    strokeLinecap="round"
                                    className="text-blue-500"
                                    fill="transparent"
                                />
                                <circle
                                    cx="50"
                                    cy="50"
                                    r="40"
                                    stroke="currentColor"
                                    strokeWidth="10"
                                    strokeDasharray="251.2"
                                    strokeDashoffset="180"
                                    strokeLinecap="round"
                                    className="text-amber-400"
                                    fill="transparent"
                                />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                                <span className="text-2xl font-black text-white">72%</span>
                                <span className="text-[10px] font-bold text-slate-400">সফলতা হার</span>
                            </div>
                        </div>

                        {/* Checklist on Right of Meter */}
                        <div className="space-y-2 text-xs font-bold">
                            <div className="flex items-center gap-2 text-slate-200">
                                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400"></span>
                                <span>মক টেস্ট: 12 / 15</span>
                            </div>
                            <div className="flex items-center gap-2 text-slate-200">
                                <span className="h-2.5 w-2.5 rounded-full bg-blue-400"></span>
                                <span>কোর্স: 4 / 6</span>
                            </div>
                            <div className="flex items-center gap-2 text-slate-400">
                                <span className="h-2.5 w-2.5 rounded-full bg-slate-600"></span>
                                <span>রিভিশন: 0 / 2</span>
                            </div>
                        </div>
                    </div>

                    {/* Total Score Badge */}
                    <div className="p-3 rounded-2xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-between text-xs font-black text-amber-300">
                        <span className="flex items-center gap-1.5">
                            <Trophy className="h-4 w-4" />
                            মোট স্কোর: 78%
                        </span>
                        <span className="text-slate-400 font-normal">টপ ১০% পরীক্ষার্থী</span>
                    </div>
                </div>
            </div>

            {/* 4 Stat Cards matching Image 1 */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
                {/* 1. Questions Bank (Blue) */}
                <div className="rounded-2xl border border-blue-500/20 bg-gradient-to-r from-blue-900/60 to-blue-950/60 p-4 flex items-center gap-4 shadow-xl">
                    <div className="h-12 w-12 rounded-xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center text-blue-300 shrink-0 font-black text-lg">
                        ?
                    </div>
                    <div>
                        <h3 className="text-xl md:text-2xl font-black text-white">325+</h3>
                        <p className="text-xs text-blue-200 font-semibold mt-0.5">মোট প্রশ্নব্যাংক</p>
                    </div>
                </div>

                {/* 2. Accuracy Rate (Green) */}
                <div className="rounded-2xl border border-emerald-500/20 bg-gradient-to-r from-emerald-900/60 to-emerald-950/60 p-4 flex items-center gap-4 shadow-xl">
                    <div className="h-12 w-12 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300 shrink-0 font-black text-lg">
                        ✔
                    </div>
                    <div>
                        <h3 className="text-xl md:text-2xl font-black text-white">85%</h3>
                        <p className="text-xs text-emerald-200 font-semibold mt-0.5">সঠিক উত্তর হার</p>
                    </div>
                </div>

                {/* 3. Completed Mocks (Purple) */}
                <div className="rounded-2xl border border-purple-500/20 bg-gradient-to-r from-purple-900/60 to-purple-950/60 p-4 flex items-center gap-4 shadow-xl">
                    <div className="h-12 w-12 rounded-xl bg-purple-500/20 border border-purple-400/30 flex items-center justify-center text-purple-300 shrink-0">
                        <BarChart3 className="h-6 w-6" />
                    </div>
                    <div>
                        <h3 className="text-xl md:text-2xl font-black text-white">12</h3>
                        <p className="text-xs text-purple-200 font-semibold mt-0.5">সম্পন্ন মক টেস্ট</p>
                    </div>
                </div>

                {/* 4. Streak Days (Orange) */}
                <div className="rounded-2xl border border-amber-500/20 bg-gradient-to-r from-amber-900/60 to-orange-950/60 p-4 flex items-center gap-4 shadow-xl">
                    <div className="h-12 w-12 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-300 shrink-0">
                        <Flame className="h-6 w-6" />
                    </div>
                    <div>
                        <h3 className="text-xl md:text-2xl font-black text-white">7 দিন</h3>
                        <p className="text-xs text-amber-200 font-semibold mt-0.5">ধারাবাহিক স্টাডি</p>
                    </div>
                </div>
            </div>

            {/* Quick Access Bar matching Image 1 */}
            <div className="rounded-2xl border border-white/10 bg-[#0b1528] p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-xl">
                <div className="flex items-center gap-2 text-xs font-black text-amber-300">
                    <Sparkles className="h-4 w-4" />
                    <span>দ্রুত অ্যাক্সেস</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        onClick={onSwitchToMockTests}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-black text-xs shadow-md transition-transform hover:scale-105 active:scale-95"
                    >
                        <span>📝 মক টেস্ট ➔</span>
                    </button>

                    <button
                        onClick={onSwitchToLive}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-white font-bold text-xs transition-colors"
                    >
                        <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse"></span>
                        <span>LIVE লাইভ ক্লাস</span>
                    </button>

                    <button
                        onClick={onSwitchToMockTests}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-white font-bold text-xs transition-colors"
                    >
                        <span>▶ কোর্সসমূহ</span>
                    </button>

                    <button
                        onClick={() => alert('নোটস ডাউনলোড সেকশন লোড হচ্ছে...')}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-white font-bold text-xs transition-colors"
                    >
                        <Download className="h-3.5 w-3.5" />
                        <span>নোটস ডাউনলোড</span>
                    </button>

                    <button
                        onClick={() => alert('রিভিশন প্ল্যানার লোড হচ্ছে...')}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-white font-bold text-xs transition-colors"
                    >
                        <Calendar className="h-3.5 w-3.5" />
                        <span>রিভিশন প্ল্যান</span>
                    </button>
                </div>

                <button
                    onClick={onSwitchToMockTests}
                    className="text-xs font-bold text-amber-400 hover:text-amber-300 transition-colors flex items-center gap-1 shrink-0"
                >
                    সব দেখুন ➔
                </button>
            </div>

            {/* Courses Section (Left ~68%) & Recent Activity + Cartoon Banner (Right ~32%) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 w-full items-start">
                {/* Courses 3 Cards Grid (8 cols) matching Image 1 */}
                <div className="lg:col-span-8 flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                        <h3 className="text-base font-bold text-white flex items-center gap-2">
                            <BookOpen className="h-5 w-5 text-amber-400" />
                            কোর্সসমূহ
                        </h3>
                        <button
                            onClick={onSwitchToMockTests}
                            className="text-xs font-bold text-amber-400 hover:text-amber-300 transition-colors"
                        >
                            সব দেখুন ➔
                        </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {/* Course 1 */}
                        <div className="rounded-2xl border border-white/10 bg-[#0b1528] overflow-hidden flex flex-col justify-between shadow-xl group hover:border-white/20 transition-colors">
                            <div className="relative aspect-[16/10] w-full bg-slate-800 overflow-hidden">
                                <img
                                    src="https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&w=600&q=80"
                                    alt="History"
                                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                                <span className="absolute top-2.5 right-2.5 rounded-lg bg-emerald-500 text-white font-black text-[10px] px-2 py-0.5 shadow">
                                    নতুন
                                </span>
                            </div>
                            <div className="p-4 flex-1 flex flex-col justify-between">
                                <div>
                                    <h4 className="text-sm font-black text-white leading-snug line-clamp-1">
                                        পশ্চিমবঙ্গের ইতিহাস
                                    </h4>
                                    <p className="text-[11px] text-amber-400 font-semibold mt-1">
                                        WBCS | WPSC | Others
                                    </p>
                                    <div className="mt-2 flex items-center gap-3 text-[11px] text-slate-400">
                                        <span className="flex items-center gap-1">▶ 50+ লেকচার</span>
                                        <span className="flex items-center gap-1">⏱️ 8 ঘণ্টা</span>
                                    </div>
                                </div>

                                <button
                                    onClick={() => onStartTest(featuredTest)}
                                    className="mt-4 w-full py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs flex items-center justify-center gap-1 transition-transform active:scale-95"
                                >
                                    🎓 কোর্সে যোগ দিন ➔
                                </button>
                            </div>
                        </div>

                        {/* Course 2 */}
                        <div className="rounded-2xl border border-white/10 bg-[#0b1528] overflow-hidden flex flex-col justify-between shadow-xl group hover:border-white/20 transition-colors">
                            <div className="relative aspect-[16/10] w-full bg-slate-800 overflow-hidden">
                                <img
                                    src="https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=600&q=80"
                                    alt="Constitution"
                                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                                <span className="absolute top-2.5 right-2.5 rounded-lg bg-purple-600 text-white font-black text-[10px] px-2 py-0.5 shadow">
                                    জনপ্রিয়
                                </span>
                            </div>
                            <div className="p-4 flex-1 flex flex-col justify-between">
                                <div>
                                    <h4 className="text-sm font-black text-white leading-snug line-clamp-1">
                                        ভারতের সংবিধান
                                    </h4>
                                    <p className="text-[11px] text-amber-400 font-semibold mt-1">
                                        WBCS | UPSC | Others
                                    </p>
                                    <div className="mt-2 flex items-center gap-3 text-[11px] text-slate-400">
                                        <span className="flex items-center gap-1">▶ 60+ লেকচার</span>
                                        <span className="flex items-center gap-1">⏱️ 10 ঘণ্টা</span>
                                    </div>
                                </div>

                                <button
                                    onClick={() => onStartTest(featuredTest)}
                                    className="mt-4 w-full py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs flex items-center justify-center gap-1 transition-transform active:scale-95"
                                >
                                    🎓 কোর্সে যোগ দিন ➔
                                </button>
                            </div>
                        </div>

                        {/* Course 3 */}
                        <div className="rounded-2xl border border-white/10 bg-[#0b1528] overflow-hidden flex flex-col justify-between shadow-xl group hover:border-white/20 transition-colors">
                            <div className="relative aspect-[16/10] w-full bg-slate-800 overflow-hidden">
                                <img
                                    src="https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=600&q=80"
                                    alt="Geography"
                                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                                <span className="absolute top-2.5 right-2.5 rounded-lg bg-orange-600 text-white font-black text-[10px] px-2 py-0.5 shadow">
                                    সর্বাধিক বেশি দেখা
                                </span>
                            </div>
                            <div className="p-4 flex-1 flex flex-col justify-between">
                                <div>
                                    <h4 className="text-sm font-black text-white leading-snug line-clamp-1">
                                        ভারতের ভূগোল
                                    </h4>
                                    <p className="text-[11px] text-amber-400 font-semibold mt-1">
                                        WBCS | UPSC | Others
                                    </p>
                                    <div className="mt-2 flex items-center gap-3 text-[11px] text-slate-400">
                                        <span className="flex items-center gap-1">▶ 70+ লেকচার</span>
                                        <span className="flex items-center gap-1">⏱️ 12 ঘণ্টা</span>
                                    </div>
                                </div>

                                <button
                                    onClick={() => onStartTest(featuredTest)}
                                    className="mt-4 w-full py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs flex items-center justify-center gap-1 transition-transform active:scale-95"
                                >
                                    🎓 কোর্সে যোগ দিন ➔
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Recent Activity Timeline & Cartoon CTA Banner (4 cols) */}
                <div className="lg:col-span-4 flex flex-col gap-4">
                    {/* Recent Activity Card matching Image 1 */}
                    <div className="rounded-3xl border border-white/10 bg-[#0b1528] p-5 shadow-xl">
                        <div className="flex items-center justify-between pb-3 border-b border-white/10">
                            <h4 className="text-sm font-bold text-white flex items-center gap-2">
                                <Clock className="h-4 w-4 text-blue-400" />
                                সাম্প্রতিক কার্যকলাপ
                            </h4>
                            <span className="text-xs text-amber-400 font-semibold cursor-pointer">সব দেখুন ➔</span>
                        </div>

                        <div className="mt-4 space-y-3.5 text-xs">
                            <div className="flex items-start gap-3">
                                <span className="h-5 w-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 text-xs">
                                    ✔
                                </span>
                                <div>
                                    <p className="font-bold text-white">আপনি মক টেস্ট ৮০% পেয়েছেন</p>
                                    <span className="text-[11px] text-slate-400">আজ, 02:30 PM</span>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <span className="h-5 w-5 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 text-xs">
                                    ▶
                                </span>
                                <div>
                                    <p className="font-bold text-white">সম্প্রতি দেখা হয়েছে: ভারতের ইতিহাস</p>
                                    <span className="text-[11px] text-slate-400">আজ, 01:15 PM</span>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <span className="h-5 w-5 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 text-xs">
                                    📄
                                </span>
                                <div>
                                    <p className="font-bold text-white">ডাউনলোড করেছেন: সংবিধান নোটস</p>
                                    <span className="text-[11px] text-slate-400">14 Nov, 2026</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Cartoon Student Banner matching Image 1 Bottom-Right */}
                    <div className="rounded-3xl border border-indigo-500/30 bg-gradient-to-br from-indigo-900/60 via-purple-900/50 to-blue-950/80 p-5 shadow-2xl flex flex-col justify-between">
                        <div>
                            <span className="text-2xl block mb-1">👨‍🎓</span>
                            <h4 className="text-sm md:text-base font-black text-white leading-snug">
                                এখনই শুরু করুন আপনার স্বপ্নের প্রস্তুতি!
                            </h4>
                            <p className="text-xs text-indigo-200 mt-1">
                                যেকোনো প্রশ্ন বা লাইভ সেশনে নিজেকে প্রস্তুত রাখুন।
                            </p>
                        </div>

                        <button
                            onClick={() => onStartTest(featuredTest)}
                            className="mt-4 w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-amber-500/20 transition-transform active:scale-95"
                        >
                            স্টার্ট করুন ➔
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

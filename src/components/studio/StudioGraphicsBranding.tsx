'use client';

import React, { useState } from 'react';
import {
    Palette,
    Layers,
    Type,
    Tv,
    Sparkles,
    Check,
    Save,
    RotateCcw
} from 'lucide-react';

export default function StudioGraphicsBranding() {
    const [instructorName, setInstructorName] = useState('মোশাররফ হোসেন');
    const [designation, setDesignation] = useState('সিনিয়র শিক্ষক, গণিত ও বিজ্ঞান');
    const [subjectTopic, setSubjectTopic] = useState('মাধ্যমিক টেস্ট প্রস্তুতি — অধ্যায়ভিত্তিক লাইভ এমসিকিউ');
    const [accentTheme, setAccentTheme] = useState<'navy' | 'crimson' | 'emerald' | 'amber'>('navy');

    const [tickerText, setTickerText] = useState('🔴 লাইভ ক্লাস চলছে • প্রতিদিনের ফ্রি মক টেস্ট ও লাইভ কুইজে অংশ নিন DeshExam-এ • কমেন্টে আপনার উত্তর জানান');
    const [tickerTheme, setTickerTheme] = useState<'red' | 'gold' | 'blue'>('red');

    const [brandName, setBrandName] = useState('DeshExam Live');
    const [watermarkPos, setWatermarkPos] = useState<'top-left' | 'top-right'>('top-right');

    const [isSaved, setIsSaved] = useState(false);

    const handleSave = () => {
        try {
            const config = {
                instructorName,
                designation,
                subjectTopic,
                accentTheme,
                tickerText,
                tickerTheme,
                brandName,
                watermarkPos,
            };
            localStorage.setItem('deshexam_studio_branding', JSON.stringify(config));
            setIsSaved(true);
            setTimeout(() => setIsSaved(false), 2500);
        } catch {
            // Ignore
        }
    };

    const resetDefaults = () => {
        setInstructorName('মোশাররফ হোসেন');
        setDesignation('সিনিয়র শিক্ষক, গণিত ও বিজ্ঞান');
        setSubjectTopic('মাধ্যমিক টেস্ট প্রস্তুতি — অধ্যায়ভিত্তিক লাইভ এমসিকিউ');
        setAccentTheme('navy');
        setTickerText('🔴 লাইভ ক্লাস চলছে • প্রতিদিনের ফ্রি মক টেস্ট ও লাইভ কুইজে অংশ নিন DeshExam-এ • কমেন্টে আপনার উত্তর জানান');
        setTickerTheme('red');
        setBrandName('DeshExam Live');
        setWatermarkPos('top-right');
    };

    return (
        <div className="flex flex-col gap-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-3xl border border-white/10 bg-white/[0.04]">
                <div>
                    <h2 className="text-xl md:text-2xl font-black text-white">🎨 লোয়ার-থার্ড, টিকার ও ব্র্যান্ডিং ডিজাইন</h2>
                    <p className="text-xs md:text-sm text-slate-400 mt-1">
                        আপনার লাইভ স্ট্রিম ও ভিডিওর জন্য টিভি স্টাইলের লোয়ার-থার্ড ব্যানার, ব্রেকিং টিকার ও ওয়াটারমার্ক কাস্টমাইজ করুন
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={resetDefaults}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.05] hover:bg-white/[0.1] text-xs font-bold text-slate-300 px-3.5 py-2 transition-colors"
                    >
                        <RotateCcw className="h-3.5 w-3.5" />
                        রিসেট
                    </button>
                    <button
                        onClick={handleSave}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-black px-4 py-2 shadow-lg transition-transform active:scale-95"
                    >
                        {isSaved ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Save className="h-3.5 w-3.5" />}
                        {isSaved ? 'সেভ হয়েছে!' : 'সেটিংস সেভ করুন'}
                    </button>
                </div>
            </div>

            {/* Live Graphics Preview Card */}
            <div className="rounded-3xl border border-white/15 bg-gradient-to-br from-slate-950 via-[#060c1a] to-slate-900 p-6 shadow-2xl flex flex-col gap-4">
                <span className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
                    <Tv className="h-4 w-4 text-blue-400" />
                    রিয়েল-টাইম গ্রাফিক্স প্রিভিউ (Live Overlay Preview)
                </span>

                <div className="relative aspect-video w-full rounded-2xl border border-white/15 bg-gradient-to-br from-slate-900 via-indigo-950/40 to-slate-950 overflow-hidden flex flex-col justify-between p-5 shadow-2xl">
                    {/* Watermark */}
                    <div className="flex items-center justify-between">
                        {watermarkPos === 'top-left' ? (
                            <div className="flex items-center gap-2 rounded-xl bg-black/60 border border-white/15 px-3 py-1.5 text-xs font-black text-white shadow">
                                <span className="h-2 w-2 rounded-full bg-amber-400"></span>
                                {brandName}
                            </div>
                        ) : <div />}

                        {watermarkPos === 'top-right' && (
                            <div className="flex items-center gap-2 rounded-xl bg-black/60 border border-white/15 px-3 py-1.5 text-xs font-black text-white shadow">
                                <span className="h-2 w-2 rounded-full bg-amber-400"></span>
                                {brandName}
                            </div>
                        )}
                    </div>

                    {/* Middle Info */}
                    <div className="text-center text-slate-500 text-xs">
                        [ ক্লাসের মূল স্লাইড ও প্রেজেন্টেশন স্ক্রিন এখানে থাকবে ]
                    </div>

                    {/* Lower Third Banner */}
                    <div className="flex flex-col gap-3">
                        <div className={`rounded-2xl border p-3.5 shadow-2xl backdrop-blur-md max-w-xl transition-all ${
                            accentTheme === 'navy'
                                ? 'bg-gradient-to-r from-blue-900/95 via-indigo-900/90 to-slate-900/95 border-l-4 border-l-amber-400 border-white/10'
                                : accentTheme === 'crimson'
                                ? 'bg-gradient-to-r from-rose-900/95 via-red-900/90 to-slate-900/95 border-l-4 border-l-rose-400 border-white/10'
                                : accentTheme === 'emerald'
                                ? 'bg-gradient-to-r from-emerald-900/95 via-teal-900/90 to-slate-900/95 border-l-4 border-l-emerald-400 border-white/10'
                                : 'bg-gradient-to-r from-amber-900/95 via-orange-900/90 to-slate-900/95 border-l-4 border-l-amber-400 border-white/10'
                        }`}>
                            <h4 className="text-sm md:text-base font-black text-white flex items-center gap-2">
                                {instructorName}
                                <span className="text-xs font-normal text-amber-300">• {designation}</span>
                            </h4>
                            <p className="text-xs text-slate-200 mt-1 line-clamp-1">{subjectTopic}</p>
                        </div>

                        {/* Ticker Preview */}
                        <div className={`-mx-5 -mb-5 py-1.5 px-4 flex items-center shadow-lg ${
                            tickerTheme === 'red'
                                ? 'bg-gradient-to-r from-rose-700 via-red-600 to-amber-600'
                                : tickerTheme === 'gold'
                                ? 'bg-gradient-to-r from-amber-600 via-orange-600 to-yellow-600'
                                : 'bg-gradient-to-r from-blue-700 via-indigo-600 to-cyan-600'
                        }`}>
                            <span className="bg-black/80 text-amber-300 text-[10px] font-black uppercase px-2 py-0.5 rounded mr-2 shrink-0">
                                LIVE
                            </span>
                            <div className="overflow-hidden whitespace-nowrap text-xs font-semibold text-white">
                                <span className="inline-block animate-marquee">{tickerText}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Customization Controls Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Lower Third Settings */}
                <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 flex flex-col gap-4">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2 pb-2 border-b border-white/10">
                        <Type className="h-4 w-4 text-amber-400" />
                        লোয়ার-থার্ড ব্যানার এডিটর
                    </h3>

                    <div>
                        <label className="text-xs font-semibold text-slate-300 block mb-1">শিক্ষকের নাম:</label>
                        <input
                            value={instructorName}
                            onChange={(e) => setInstructorName(e.target.value)}
                            className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="text-xs font-semibold text-slate-300 block mb-1">পদবী ও বিষয়:</label>
                        <input
                            value={designation}
                            onChange={(e) => setDesignation(e.target.value)}
                            className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="text-xs font-semibold text-slate-300 block mb-1">ক্লাস বা অধ্যায়ের শিরোনাম:</label>
                        <input
                            value={subjectTopic}
                            onChange={(e) => setSubjectTopic(e.target.value)}
                            className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="text-xs font-semibold text-slate-300 block mb-1">কালার থিম:</label>
                        <div className="grid grid-cols-4 gap-2">
                            {(['navy', 'crimson', 'emerald', 'amber'] as const).map((t) => (
                                <button
                                    key={t}
                                    onClick={() => setAccentTheme(t)}
                                    className={`py-2 rounded-xl text-xs font-bold border capitalize transition-all ${
                                        accentTheme === t
                                            ? 'border-blue-400 bg-blue-600 text-white shadow'
                                            : 'border-white/10 bg-white/[0.04] text-slate-300'
                                    }`}
                                >
                                    {t === 'navy' && 'নেভি ব্লু'}
                                    {t === 'crimson' && 'ক্রিমসন'}
                                    {t === 'emerald' && 'এমারেল্ড'}
                                    {t === 'amber' && 'অ্যাম্বার'}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Ticker & Watermark Settings */}
                <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 flex flex-col gap-4">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2 pb-2 border-b border-white/10">
                        <Palette className="h-4 w-4 text-emerald-400" />
                        টিকার ও ওয়াটারমার্ক সেটিংস
                    </h3>

                    <div>
                        <label className="text-xs font-semibold text-slate-300 block mb-1">স্ক্রলিং নিউজ টিকার টেক্সট:</label>
                        <textarea
                            rows={3}
                            value={tickerText}
                            onChange={(e) => setTickerText(e.target.value)}
                            className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 resize-none"
                        />
                    </div>

                    <div>
                        <label className="text-xs font-semibold text-slate-300 block mb-1">টিকার কালার স্টাইল:</label>
                        <div className="grid grid-cols-3 gap-2">
                            {(['red', 'gold', 'blue'] as const).map((c) => (
                                <button
                                    key={c}
                                    onClick={() => setTickerTheme(c)}
                                    className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                                        tickerTheme === c
                                            ? 'border-blue-400 bg-blue-600 text-white shadow'
                                            : 'border-white/10 bg-white/[0.04] text-slate-300'
                                    }`}
                                >
                                    {c === 'red' && 'ব্রেকিং রেড'}
                                    {c === 'gold' && 'গোল্ডেন ফায়ার'}
                                    {c === 'blue' && 'ডিপ ব্লু'}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="text-xs font-semibold text-slate-300 block mb-1">ব্র্যান্ড বা চ্যানেলের নাম:</label>
                        <input
                            value={brandName}
                            onChange={(e) => setBrandName(e.target.value)}
                            className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="text-xs font-semibold text-slate-300 block mb-1">ওয়াটারমার্ক পজিশন:</label>
                        <div className="grid grid-cols-2 gap-2">
                            <button
                                onClick={() => setWatermarkPos('top-left')}
                                className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                                    watermarkPos === 'top-left'
                                        ? 'border-blue-400 bg-blue-600 text-white'
                                        : 'border-white/10 bg-white/[0.04] text-slate-300'
                                }`}
                            >
                                উপরে বামে (Top Left)
                            </button>
                            <button
                                onClick={() => setWatermarkPos('top-right')}
                                className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                                    watermarkPos === 'top-right'
                                        ? 'border-blue-400 bg-blue-600 text-white'
                                        : 'border-white/10 bg-white/[0.04] text-slate-300'
                                }`}
                            >
                                উপরে ডানে (Top Right)
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

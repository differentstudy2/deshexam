'use client';

import React, { ReactNode } from 'react';
import Link from 'next/link';
import {
    Home,
    Calendar,
    Play,
    Settings,
    Search,
    Film,
    ArrowLeft,
    X,
    Radio,
    FileText,
    Video,
} from 'lucide-react';

export type StudioNavTab =
    | 'dashboard'
    | 'mock_tests'
    | 'courses'
    | 'study_material'
    | 'live_class'
    | 'revision'
    | 'progress'
    | 'notes'
    | 'settings';

interface StudioLayoutProps {
    currentTab: StudioNavTab;
    onSelectTab: (tab: StudioNavTab) => void;
    search?: string;
    onSearchChange?: (val: string) => void;
    onQuickAutoVideo?: () => void;
    children: ReactNode;
}

const NAV_ITEMS: { id: StudioNavTab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'ড্যাশবোর্ড', icon: <Home className="h-5 w-5" /> },
    { id: 'mock_tests', label: 'মক টেস্ট ও কুইজ', icon: <Calendar className="h-5 w-5" /> },
    { id: 'live_class', label: 'লাইভ ক্লাস স্টেজ', icon: <Play className="h-5 w-5" /> },
    { id: 'settings', label: 'স্টুডিও সেটিংস', icon: <Settings className="h-5 w-5" /> },
];

export default function StudioLayout({
    currentTab,
    onSelectTab,
    search = '',
    onSearchChange,
    onQuickAutoVideo,
    children,
}: StudioLayoutProps) {
    return (
        <div className="min-h-screen bg-[#040916] text-white flex flex-col font-sans selection:bg-amber-400 selection:text-slate-950">
            {/* Clean Dedicated Creator Studio Top Bar */}
            <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#060d1f]/95 backdrop-blur-md px-4 sm:px-6 py-3">
                <div className="max-w-[1720px] mx-auto flex items-center justify-between gap-4">
                    {/* Left Brand Title */}
                    <div className="flex items-center gap-3">
                        <Link href="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
                            <span className="text-xl md:text-2xl font-black tracking-tight text-white">
                                Desh<span className="text-amber-400">Exam</span> Studio
                            </span>
                        </Link>
                        <span className="hidden md:inline text-slate-600">|</span>
                        <span className="hidden md:inline-flex items-center rounded-full border border-amber-400/25 bg-amber-400/10 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                            ক্রিয়েটর ওয়ার্কস্পেস
                        </span>
                    </div>

                    {/* Center Live Search Input */}
                    <div className="flex-1 max-w-md relative hidden sm:block">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => onSearchChange?.(e.target.value)}
                            placeholder="মক টেস্ট, কুইজ বা বিষয় খুঁজুন..."
                            className="w-full rounded-lg border border-white/10 bg-black/40 py-2 pl-10 pr-9 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400 transition-colors"
                        />
                        {search && (
                            <button
                                onClick={() => onSearchChange?.('')}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white"
                                aria-label="Clear search"
                            >
                                <X className="h-3.5 w-3.5" />
                            </button>
                        )}
                    </div>

                    {/* Right Quick Action */}
                    <div className="flex items-center gap-2.5">
                        {onQuickAutoVideo && (
                            <button
                                onClick={onQuickAutoVideo}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-400 to-yellow-500 px-3.5 py-2 text-xs font-black text-slate-950 shadow-lg hover:brightness-105 transition-all"
                            >
                                <Film className="h-4 w-4" />
                                <span className="hidden sm:inline">অটো MP4 বানান</span>
                                <span className="sm:hidden">MP4</span>
                            </button>
                        )}
                        <Link
                            href="/"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] hover:bg-white/[0.1] px-3 py-2 text-xs font-bold text-slate-300 hover:text-white transition-colors"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" />
                            <span className="hidden md:inline">মূল সাইট</span>
                        </Link>
                    </div>
                </div>
            </header>

            {/* Main Studio Body: Left Sidebar + Center View */}
            <div className="flex-1 max-w-[1720px] w-full mx-auto flex flex-col lg:flex-row p-4 sm:p-6 gap-6">
                {/* Focused Left Sidebar */}
                <aside className="w-full lg:w-64 shrink-0 lg:sticky lg:top-20 self-start flex flex-col gap-4">
                    {/* Brand Shield Logo Card */}
                    <div className="rounded-xl border border-white/10 bg-[#070e1f] p-5 shadow-2xl flex flex-col items-center text-center">
                        <div className="h-14 w-14 rounded-lg bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 p-0.5 shadow-xl shadow-amber-500/20 flex items-center justify-center mb-2.5">
                            <div className="h-full w-full rounded-lg bg-[#091326] flex flex-col items-center justify-center border border-amber-400/30">
                                <span className="text-lg font-black text-amber-400 tracking-wider">DE</span>
                            </div>
                        </div>
                        <h2 className="text-base font-black text-white">
                            Desh<span className="text-amber-400">Exam</span>
                        </h2>
                        <span className="text-[11px] font-black uppercase text-amber-300 tracking-widest -mt-0.5">
                            CREATOR STUDIO
                        </span>
                    </div>

                    {/* Focused Navigation Menu */}
                    <nav className="rounded-xl border border-white/10 bg-[#070e1f] p-3 shadow-2xl flex flex-col gap-1.5">
                        {NAV_ITEMS.map((item) => {
                            const isActive = currentTab === item.id;
                            return (
                                <button
                                    key={item.id}
                                    onClick={() => onSelectTab(item.id)}
                                    className={`flex items-center gap-3.5 px-4 py-3 rounded-lg text-xs md:text-sm font-bold tracking-normal transition-all ${
                                        isActive
                                            ? 'bg-amber-400 text-slate-950 shadow-xl shadow-amber-500/20 scale-[1.01]'
                                            : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                                    }`}
                                >
                                    <span className={isActive ? 'text-slate-950' : 'text-slate-400'}>
                                        {item.icon}
                                    </span>
                                    <span className="flex-1 text-left">{item.label}</span>
                                    {item.id === 'live_class' && !isActive && (
                                        <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse"></span>
                                    )}
                                </button>
                            );
                        })}
                    </nav>

                    {/* Direct Standalone Tools Shortcuts */}
                    <div className="rounded-xl border border-white/10 bg-[#070e1f] p-3 shadow-xl flex flex-col gap-1.5">
                        <span className="px-2 pb-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                            টুলস
                        </span>
                        <Link
                            href="/tools/youtube-live"
                            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-bold text-rose-200 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 transition-colors"
                        >
                            <Radio className="h-4 w-4 text-rose-400" />
                            <span>YouTube Live টুল</span>
                        </Link>
                        <Link
                            href="/screen-recorder"
                            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-bold text-slate-300 hover:bg-white/[0.06] hover:text-white transition-colors"
                        >
                            <Video className="h-4 w-4 text-purple-400" />
                            <span>Screen Recorder</span>
                        </Link>
                        <Link
                            href="/tools/text-extractor"
                            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-bold text-slate-300 hover:bg-white/[0.06] hover:text-white transition-colors"
                        >
                            <FileText className="h-4 w-4 text-slate-400" />
                            <span>Text Extractor</span>
                        </Link>
                    </div>
                </aside>

                {/* Center Main Stage Content */}
                <main className="flex-1 min-w-0">
                    {children}
                </main>
            </div>
        </div>
    );
}

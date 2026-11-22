'use client';

import React, { ReactNode } from 'react';
import {
    Home,
    Calendar,
    GraduationCap,
    BookOpen,
    Play,
    CalendarRange,
    BarChart3,
    FileText,
    Settings,
    Crown,
    Headphones,
    Search,
    Bell,
    ChevronRight,
    Radio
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
    children: ReactNode;
}

const NAV_ITEMS: { id: StudioNavTab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'ড্যাশবোর্ড', icon: <Home className="h-5 w-5" /> },
    { id: 'mock_tests', label: 'মক টেস্ট', icon: <Calendar className="h-5 w-5" /> },
    { id: 'courses', label: 'কোর্সসমূহ', icon: <GraduationCap className="h-5 w-5" /> },
    { id: 'study_material', label: 'স্টাডি ম্যাটেরিয়াল', icon: <BookOpen className="h-5 w-5" /> },
    { id: 'live_class', label: 'লাইভ ক্লাস', icon: <Play className="h-5 w-5" /> },
    { id: 'revision', label: 'রিভিশন প্ল্যান', icon: <CalendarRange className="h-5 w-5" /> },
    { id: 'progress', label: 'আমার অগ্রগতি', icon: <BarChart3 className="h-5 w-5" /> },
    { id: 'notes', label: 'নোটস', icon: <FileText className="h-5 w-5" /> },
    { id: 'settings', label: 'সেটিংস', icon: <Settings className="h-5 w-5" /> },
];

export default function StudioLayout({
    currentTab,
    onSelectTab,
    children,
}: StudioLayoutProps) {
    return (
        <div className="min-h-screen bg-[#040916] text-white flex flex-col font-sans selection:bg-amber-400 selection:text-slate-950">
            {/* Top Bar matching Image 1 & 2 */}
            <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#060d1f]/95 backdrop-blur-md px-4 sm:px-6 py-3">
                <div className="max-w-[1720px] mx-auto flex items-center justify-between gap-4">
                    {/* Left Brand Title */}
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                            <span className="text-xl md:text-2xl font-black tracking-tight text-white">
                                Desh<span className="text-amber-400">Exam</span> Studio
                            </span>
                        </div>
                        <span className="hidden md:inline text-slate-500">|</span>
                        <div className="hidden md:flex items-center gap-1.5 text-xs text-amber-300 font-bold">
                            <span>📖</span>
                            <span>সঠিক প্রস্তুতি, সফলতার পথে</span>
                        </div>
                    </div>

                    {/* Center Search Input */}
                    <div className="flex-1 max-w-md relative hidden sm:block">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="কোনো কিছু খুঁজুন..."
                            className="w-full rounded-2xl border border-white/10 bg-black/40 py-2 pl-10 pr-4 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400 transition-colors"
                        />
                    </div>

                    {/* Right User & Notifications */}
                    <div className="flex items-center gap-3">
                        {/* Notification Bell with Badge 3 */}
                        <button
                            onClick={() => alert('৩টি নতুন লাইভ ক্লাস ও মক টেস্ট নোটিফিকেশন আছে')}
                            className="relative p-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 transition-colors"
                        >
                            <Bell className="h-5 w-5" />
                            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-[10px] font-black text-white shadow">
                                3
                            </span>
                        </button>

                        {/* User Profile Avatar */}
                        <div className="flex items-center gap-2.5 pl-2 border-l border-white/10">
                            <div className="relative h-9 w-9 rounded-full overflow-hidden border-2 border-amber-400 bg-slate-800">
                                <img
                                    src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80"
                                    alt="User Avatar"
                                    className="h-full w-full object-cover"
                                />
                                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 border border-black"></span>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Studio Body: Left Sidebar + Center View */}
            <div className="flex-1 max-w-[1720px] w-full mx-auto flex flex-col lg:flex-row p-4 sm:p-6 gap-6">
                {/* Left Sidebar matching Image 1 & 2 */}
                <aside className="w-full lg:w-64 shrink-0 lg:sticky lg:top-20 self-start flex flex-col gap-5">
                    {/* Brand Shield Logo Card */}
                    <div className="rounded-3xl border border-white/10 bg-[#070e1f] p-5 shadow-2xl flex flex-col items-center text-center">
                        {/* Golden DE Shield Logo */}
                        <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 p-0.5 shadow-xl shadow-amber-500/20 flex items-center justify-center mb-3">
                            <div className="h-full w-full rounded-2xl bg-[#091326] flex flex-col items-center justify-center border border-amber-400/30">
                                <span className="text-xl font-black text-amber-400 tracking-wider">DE</span>
                            </div>
                        </div>

                        <h2 className="text-lg font-black text-white">
                            Desh<span className="text-amber-400">Exam</span>
                        </h2>
                        <span className="text-xs font-black uppercase text-amber-300 tracking-widest -mt-1">
                            STUDIO
                        </span>
                        <p className="mt-1 text-[9px] font-bold text-slate-400 tracking-wider uppercase">
                            LEARN • PRACTICE • SUCCEED
                        </p>
                    </div>

                    {/* Navigation Menu */}
                    <nav className="rounded-3xl border border-white/10 bg-[#070e1f] p-3 shadow-2xl flex flex-col gap-1.5">
                        {NAV_ITEMS.map((item) => {
                            const isActive = currentTab === item.id;
                            return (
                                <button
                                    key={item.id}
                                    onClick={() => onSelectTab(item.id)}
                                    className={`flex items-center gap-3.5 px-4 py-3 rounded-2xl text-xs md:text-sm font-black transition-all ${
                                        isActive
                                            ? 'bg-amber-400 text-slate-950 shadow-xl shadow-amber-500/20 scale-[1.02]'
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

                    {/* Bottom Upgrade Card matching Image 1 & 2 */}
                    <div className="rounded-3xl border border-amber-400/30 bg-gradient-to-br from-amber-950/40 via-amber-900/20 to-[#070e1f] p-4 flex flex-col gap-2.5 shadow-xl">
                        <div className="flex items-center gap-2">
                            <Crown className="h-5 w-5 text-amber-400" />
                            <h4 className="text-xs font-black text-white">Premium Plan</h4>
                        </div>
                        <p className="text-[11px] text-amber-200">
                            আরও বেশি সুবিধা পান — আনলিমিটেড মক টেস্ট ও লাইভ ক্লাস।
                        </p>
                        <button
                            onClick={() => alert('প্রিমিয়াম প্ল্যান প্যাকেজ সমূহ শীঘ্রই চালু হবে')}
                            className="mt-1 w-full py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs flex items-center justify-center gap-1 shadow-md transition-transform active:scale-95"
                        >
                            Upgrade Now ➔
                        </button>
                    </div>

                    {/* Help / Contact Footer */}
                    <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-3 flex items-center gap-3 text-xs text-slate-400">
                        <Headphones className="h-4 w-4 text-amber-400 shrink-0" />
                        <div>
                            <span className="font-bold text-slate-300 block">সাহায্য চাই?</span>
                            <span className="text-[10px] text-slate-400">আমাদের সাথে যোগাযোগ করুন</span>
                        </div>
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

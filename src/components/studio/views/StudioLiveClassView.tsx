'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
    Play,
    Pause,
    Volume2,
    VolumeX,
    Maximize,
    Settings,
    FileText,
    Download,
    CheckCircle2,
    Send,
    Smile,
    Award,
    Trophy,
    Calendar,
    Clock,
    Users,
    Radio,
    BookOpen,
    HelpCircle,
    Layers,
    MessageSquare,
    Sparkles
} from 'lucide-react';

interface ChatMessage {
    id: string;
    sender: string;
    initial: string;
    avatarBg: string;
    text: string;
    time?: string;
}

const INITIAL_MESSAGES: ChatMessage[] = [
    { id: '1', sender: 'Riya Mondal', initial: 'R', avatarBg: 'bg-blue-600', text: 'দারুণ ক্লাস স্যার! 🙏' },
    { id: '2', sender: 'Rahul Das', initial: 'R', avatarBg: 'bg-amber-600', text: 'স্যার, এই টপিকটা আরেকবার বলবেন?' },
    { id: '3', sender: 'Debashis Paul', initial: 'D', avatarBg: 'bg-rose-600', text: 'খুব ভালো লাগছে ❤️' },
    { id: '4', sender: 'Mousumi Dutta', initial: 'M', avatarBg: 'bg-emerald-600', text: 'স্যার, নোটস কি পরে পাব?' },
    { id: '5', sender: 'Akash Roy', initial: 'A', avatarBg: 'bg-purple-600', text: 'অসাধারণ স্যার 👍' },
    { id: '6', sender: 'Subhajit Sen', initial: 'S', avatarBg: 'bg-indigo-600', text: 'মুঘল প্রশাসনের এই চার্টটা দারুণ।' },
    { id: '7', sender: 'Priyanka Dey', initial: 'P', avatarBg: 'bg-pink-600', text: 'নোটস ডাউনলোড অপশন পেয়েছি, ধন্যবাদ।' },
];

interface StudioLiveClassViewProps {
    onOpenQuiz?: () => void;
    onOpenMockTest?: () => void;
}

export default function StudioLiveClassView({
    onOpenQuiz,
    onOpenMockTest,
}: StudioLiveClassViewProps) {
    const [isPlaying, setIsPlaying] = useState(true);
    const [isMuted, setIsMuted] = useState(false);
    const [volume, setVolume] = useState(80);
    const [elapsedTime, setElapsedTime] = useState(2537); // ~ 42 mins 17 secs
    const [activeBottomTab, setActiveBottomTab] = useState<'notes' | 'pdf' | 'quiz' | 'mock' | 'questions'>('notes');

    // Live chat state
    const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
    const [newChatText, setNewChatText] = useState('');
    const chatContainerRef = useRef<HTMLDivElement>(null);

    // Live elapsed timer
    useEffect(() => {
        const timer = setInterval(() => {
            setElapsedTime((t) => t + 1);
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const formatElapsedTime = (totalSeconds: number) => {
        const hrs = Math.floor(totalSeconds / 3600);
        const mins = Math.floor((totalSeconds % 3600) / 60);
        const secs = totalSeconds % 60;
        return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const handleSendMessage = (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!newChatText.trim()) return;

        const newMsg: ChatMessage = {
            id: String(Date.now()),
            sender: 'আপনি',
            initial: 'আ',
            avatarBg: 'bg-amber-500',
            text: newChatText.trim(),
        };

        setMessages((prev) => [...prev, newMsg]);
        setNewChatText('');

        setTimeout(() => {
            if (chatContainerRef.current) {
                chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
            }
        }, 50);
    };

    return (
        <div className="flex flex-col gap-6 w-full">
            {/* Top Row: Video Player (Left ~68%) & Live Chat Panel (Right ~32%) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 w-full items-start">
                {/* 16:9 Cinema Live Stage (8 of 12 cols) */}
                <div className="lg:col-span-8 flex flex-col gap-4">
                    {/* Main Video Frame matching Screenshot 2 */}
                    <div className="relative aspect-video w-full rounded-2xl border border-white/10 bg-[#070e1e] overflow-hidden shadow-2xl flex flex-col justify-between group">
                        {/* Background Video / Teacher Classroom Visual */}
                        <div
                            className="absolute inset-0 bg-cover bg-center transition-transform duration-700"
                            style={{
                                backgroundImage: `linear-gradient(to bottom, rgba(5, 10, 24, 0.25), rgba(5, 10, 24, 0.75)), url('https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=1920&q=80')`,
                            }}
                        >
                            {/* Smartboard Overlay inside video */}
                            <div className="absolute right-6 top-8 bottom-16 w-[48%] rounded-xl bg-white/95 text-slate-900 p-5 shadow-2xl backdrop-blur-md border border-slate-200 hidden sm:flex flex-col justify-between">
                                <div>
                                    <div className="inline-block bg-amber-400 text-slate-950 font-black px-3 py-1 rounded-lg text-xs md:text-sm tracking-wide mb-3">
                                        আজকের আলোচনা
                                    </div>
                                    <div className="space-y-3 text-xs md:text-sm font-bold text-slate-800">
                                        <div className="flex items-start gap-2">
                                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-blue-600 text-white text-xs">✔</span>
                                            <div>
                                                <p className="font-extrabold text-blue-950">পশ্চিমবঙ্গের ইতিহাস:</p>
                                                <p className="text-slate-600 text-xs font-semibold">মুঘল যুগ ও প্রাদেশিক শাসন</p>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-2">
                                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-blue-600 text-white text-xs">✔</span>
                                            <div>
                                                <p className="font-extrabold text-blue-950">ভারতের সংবিধান:</p>
                                                <p className="text-slate-600 text-xs font-semibold">মৌলিক অধিকার ও অনুচ্ছেদ</p>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-2">
                                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-blue-600 text-white text-xs">✔</span>
                                            <div>
                                                <p className="font-extrabold text-blue-950">ভারতের ভূগোল:</p>
                                                <p className="text-slate-600 text-xs font-semibold">নদী ও পর্বতপ্রণালী</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="text-[10px] text-slate-500 font-bold border-t border-slate-200 pt-2 flex items-center justify-between">
                                    <span>DeshExam Live Smartboard</span>
                                    <span className="text-blue-700">WBCS / WPSC Special</span>
                                </div>
                            </div>
                        </div>

                        {/* Top Badges (Red LIVE + 12.5K Viewers) */}
                        <div className="relative z-10 flex items-center justify-between p-4">
                            <div className="flex items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-3 py-1 text-xs font-black text-white shadow-lg animate-pulse">
                                    <span className="h-2 w-2 rounded-full bg-white"></span>
                                    LIVE
                                </span>
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-black/60 backdrop-blur-md px-3 py-1 text-xs font-bold text-slate-200 border border-white/10">
                                    <Users className="h-3.5 w-3.5 text-blue-400" />
                                    12.5K দর্শক
                                </span>
                            </div>
                            <div className="rounded-xl bg-black/50 backdrop-blur-md px-3 py-1 border border-white/10 text-xs font-black text-amber-400">
                                🎓 DeshExam Studio Pro
                            </div>
                        </div>

                        {/* Bottom Video Controls Bar */}
                        <div className="relative z-10 bg-gradient-to-t from-black/95 via-black/80 to-transparent p-4 flex flex-col gap-2">
                            {/* Red progress line */}
                            <div className="w-full h-1 bg-white/20 rounded-full overflow-hidden">
                                <div className="h-full bg-rose-600 w-full" />
                            </div>

                            <div className="flex items-center justify-between text-white text-xs">
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => setIsPlaying(!isPlaying)}
                                        className="p-1.5 rounded-lg hover:bg-white/10 text-white transition-colors"
                                    >
                                        {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                                    </button>
                                    <button
                                        onClick={() => setIsMuted(!isMuted)}
                                        className="p-1.5 rounded-lg hover:bg-white/10 text-white transition-colors"
                                    >
                                        {isMuted ? <VolumeX className="h-4 w-4 text-rose-400" /> : <Volume2 className="h-4 w-4" />}
                                    </button>
                                    <span className="inline-flex items-center gap-1.5 font-bold text-rose-500">
                                        <span className="h-2 w-2 rounded-full bg-rose-500 animate-ping"></span>
                                        LIVE
                                    </span>
                                </div>

                                <div className="flex items-center gap-2">
                                    <span className="rounded bg-white/20 px-1.5 py-0.5 text-[10px] font-bold">CC</span>
                                    <button className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300 transition-colors">
                                        <Settings className="h-4 w-4" />
                                    </button>
                                    <button
                                        onClick={() => {
                                            if (!document.fullscreenElement) {
                                                document.documentElement.requestFullscreen().catch(() => {});
                                            } else {
                                                document.exitFullscreen().catch(() => {});
                                            }
                                        }}
                                        className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300 transition-colors"
                                    >
                                        <Maximize className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Bottom Navigation Tabs matching Image 2 */}
                    <div className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-2">
                        <button
                            onClick={() => setActiveBottomTab('notes')}
                            className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs md:text-sm font-black transition-all ${
                                activeBottomTab === 'notes'
                                    ? 'bg-amber-400 text-slate-950 shadow-lg'
                                    : 'bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]'
                            }`}
                        >
                            <BookOpen className="h-4 w-4" />
                            ক্লাস নোটস
                        </button>

                        <button
                            onClick={() => setActiveBottomTab('pdf')}
                            className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs md:text-sm font-bold transition-all ${
                                activeBottomTab === 'pdf'
                                    ? 'bg-amber-400 text-slate-950 shadow-lg'
                                    : 'bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]'
                            }`}
                        >
                            <FileText className="h-4 w-4" />
                            পিডিএফ
                        </button>

                        <button
                            onClick={() => {
                                setActiveBottomTab('quiz');
                                if (onOpenQuiz) onOpenQuiz();
                            }}
                            className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs md:text-sm font-bold transition-all ${
                                activeBottomTab === 'quiz'
                                    ? 'bg-amber-400 text-slate-950 shadow-lg'
                                    : 'bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]'
                            }`}
                        >
                            <Sparkles className="h-4 w-4" />
                            কুইজ
                        </button>

                        <button
                            onClick={() => {
                                setActiveBottomTab('mock');
                                if (onOpenMockTest) onOpenMockTest();
                            }}
                            className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs md:text-sm font-bold transition-all ${
                                activeBottomTab === 'mock'
                                    ? 'bg-amber-400 text-slate-950 shadow-lg'
                                    : 'bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]'
                            }`}
                        >
                            <Layers className="h-4 w-4" />
                            মক টেস্ট
                        </button>

                        <button
                            onClick={() => setActiveBottomTab('questions')}
                            className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs md:text-sm font-bold transition-all ${
                                activeBottomTab === 'questions'
                                    ? 'bg-amber-400 text-slate-950 shadow-lg'
                                    : 'bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]'
                            }`}
                        >
                            <HelpCircle className="h-4 w-4" />
                            সংশ্লিষ্ট প্রশ্ন
                        </button>
                    </div>

                    {/* Bottom Content Panels (3 Cards in a row matching Image 2) */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Card 1: PDF Download */}
                        <div className="rounded-2xl border border-white/10 bg-[#0b1528] p-4 flex flex-col justify-between shadow-xl">
                            <div className="flex items-start gap-3">
                                <div className="h-12 w-10 rounded-lg bg-rose-600/20 border border-rose-500/30 flex flex-col items-center justify-center text-rose-400 shrink-0">
                                    <FileText className="h-5 w-5" />
                                    <span className="text-[9px] font-black uppercase mt-0.5">PDF</span>
                                </div>
                                <div className="min-w-0">
                                    <h4 className="text-xs md:text-sm font-bold text-white leading-snug line-clamp-2">
                                        পশ্চিমবঙ্গের ইতিহাস - ক্লাস নোটস.pdf
                                    </h4>
                                    <span className="text-[11px] text-slate-400 font-mono mt-1 block">2.4 MB</span>
                                </div>
                            </div>

                            <button
                                onClick={() => alert('ক্লাস নোটস ডাউনলোড শুরু হচ্ছে...')}
                                className="mt-4 w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 shadow-md transition-transform active:scale-95"
                            >
                                <Download className="h-3.5 w-3.5" />
                                ডাউনলোড
                            </button>
                        </div>

                        {/* Card 2: Main Points */}
                        <div className="rounded-2xl border border-white/10 bg-[#0b1528] p-4 flex flex-col justify-between shadow-xl">
                            <div>
                                <h4 className="text-xs md:text-sm font-black text-amber-300 mb-2.5">
                                    আজকের ক্লাসের মূল পয়েন্ট
                                </h4>
                                <ul className="space-y-1.5 text-xs text-slate-200">
                                    <li className="flex items-center gap-2">
                                        <CheckCircle2 className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                                        <span>মুঘল প্রশাসনের বৈশিষ্ট্য</span>
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <CheckCircle2 className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                                        <span>বাংলায় মুঘল প্রভাব ও সুবাদার</span>
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <CheckCircle2 className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                                        <span>সংবিধানের মৌলিক অধিকার</span>
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <CheckCircle2 className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                                        <span>ভারতের প্রধান নদী ও পর্বত</span>
                                    </li>
                                </ul>
                            </div>
                        </div>

                        {/* Card 3: Trophy Next Class Encouragement */}
                        <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#0c1a36] to-[#0a1122] p-4 flex flex-col justify-between shadow-xl">
                            <div className="flex items-center gap-3">
                                <div className="h-12 w-12 rounded-2xl bg-amber-400/20 border border-amber-400/30 flex items-center justify-center text-amber-300 shrink-0">
                                    <Trophy className="h-6 w-6" />
                                </div>
                                <div>
                                    <h4 className="text-xs md:text-sm font-bold text-white">
                                        নিয়মিত লাইভ ক্লাসে থাকুন, এগিয়ে থাকুন!
                                    </h4>
                                    <p className="text-[11px] text-slate-400 mt-0.5">প্রতিদিনের রেগুলারিটি লিডারবোর্ড স্কোর বাড়ায়</p>
                                </div>
                            </div>

                            <button
                                onClick={() => alert('আগামীকালের ক্লাসের রিমাইন্ডার সেট করা হয়েছে!')}
                                className="mt-4 w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 shadow-md transition-transform active:scale-95"
                            >
                                আগামী ক্লাস দেখুন ➔
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right Panel: Class Info & Live Chat (4 of 12 cols) */}
                <div className="lg:col-span-4 flex flex-col gap-4">
                    {/* Top Class Info Card */}
                    <div className="rounded-3xl border border-white/10 bg-[#0b1528] p-5 shadow-xl">
                        <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-2.5 py-0.5 text-xs font-black text-white">
                                <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse"></span>
                                LIVE
                            </span>
                            <span className="font-mono text-xs font-bold text-slate-300 flex items-center gap-1">
                                <Clock className="h-3.5 w-3.5 text-amber-400" />
                                {formatElapsedTime(elapsedTime)}
                            </span>
                        </div>

                        <h3 className="mt-3 text-base md:text-lg font-black text-white leading-snug">
                            পশ্চিমবঙ্গের ইতিহাস <span className="text-amber-300 text-sm font-bold">(Important Topics)</span>
                        </h3>

                        <div className="mt-2.5 flex items-center gap-4 text-xs text-slate-400 font-semibold">
                            <span className="flex items-center gap-1">
                                <Calendar className="h-3.5 w-3.5 text-blue-400" />
                                আজ, 16 Nov, 2026
                            </span>
                            <span className="flex items-center gap-1">
                                <Clock className="h-3.5 w-3.5 text-emerald-400" />
                                সন্ধ্যা 07:00 PM
                            </span>
                        </div>

                        {/* Teacher Profile Box */}
                        <div className="mt-4 flex items-center gap-3 p-3 rounded-2xl bg-white/[0.04] border border-white/5">
                            <div className="h-11 w-11 rounded-full overflow-hidden border-2 border-amber-400 shrink-0 bg-slate-800">
                                <img
                                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
                                    alt="Instructor"
                                    className="h-full w-full object-cover"
                                />
                            </div>
                            <div>
                                <h4 className="text-xs md:text-sm font-bold text-white">অরুণদীপ সেনগুপ্ত</h4>
                                <p className="text-[11px] text-amber-300 font-medium">History Expert • WBCS Special</p>
                            </div>
                        </div>
                    </div>

                    {/* Live Chat Panel matching Image 2 */}
                    <div className="rounded-3xl border border-white/10 bg-[#0b1528] p-4 flex flex-col h-[460px] shadow-2xl">
                        {/* Chat Header */}
                        <div className="flex items-center justify-between pb-3 border-b border-white/10 px-1">
                            <h4 className="text-sm font-bold text-white flex items-center gap-2">
                                <MessageSquare className="h-4 w-4 text-amber-400" />
                                লাইভ চ্যাট
                            </h4>
                            <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1">
                                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
                                2.8K মেসেজ
                            </span>
                        </div>

                        {/* Messages Feed */}
                        <div
                            ref={chatContainerRef}
                            className="flex-1 overflow-y-auto py-3 space-y-3 pr-1 text-xs scrollbar-thin scrollbar-thumb-white/10"
                        >
                            {messages.map((m) => (
                                <div key={m.id} className="flex items-start gap-2.5">
                                    <div
                                        className={`h-7 w-7 rounded-full ${m.avatarBg} text-white font-bold text-xs flex items-center justify-center shrink-0 shadow`}
                                    >
                                        {m.initial}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <span className="font-bold text-slate-300 text-[11px] block">{m.sender}</span>
                                        <p className="text-white text-xs mt-0.5 leading-relaxed break-words">{m.text}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Chat Input Box matching Image 2 */}
                        <form onSubmit={handleSendMessage} className="pt-2 border-t border-white/10 flex items-center gap-2">
                            <div className="flex-1 relative">
                                <input
                                    value={newChatText}
                                    onChange={(e) => setNewChatText(e.target.value)}
                                    placeholder="মেসেজ লিখুন..."
                                    className="w-full rounded-2xl border border-white/10 bg-black/40 py-2.5 pl-4 pr-9 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                                />
                                <button
                                    type="button"
                                    onClick={() => setNewChatText((prev) => prev + ' 👍')}
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-amber-300"
                                >
                                    <Smile className="h-4 w-4" />
                                </button>
                            </div>
                            <button
                                type="submit"
                                className="h-9 w-9 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 flex items-center justify-center shrink-0 shadow-lg transition-transform active:scale-95"
                            >
                                <Send className="h-4 w-4" />
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}

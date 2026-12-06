'use client';

import React, { useState, useEffect } from 'react';
import {
    Video,
    Clock,
    Calendar,
    Download,
    Trash2,
    HardDrive,
    Youtube,
    Facebook,
    Share2,
    CheckCircle2,
    ExternalLink
} from 'lucide-react';

interface VaultItem {
    id: string;
    title: string;
    date: string;
    duration: string;
    quality: string;
    size: string;
}

export default function StudioVault() {
    const [items, setItems] = useState<VaultItem[]>([]);

    useEffect(() => {
        try {
            const saved = JSON.parse(localStorage.getItem('deshexam_recordings_vault') || '[]');
            if (saved.length > 0) {
                setItems(saved);
            } else {
                // Initial demo recordings to showcase format
                setItems([
                    {
                        id: 'demo_1',
                        title: 'দশম শ্রেণি গণিত — ত্রিকোণমিতি লাইভ ক্লাস রেকর্ডিং',
                        date: new Date(Date.now() - 86400000).toISOString(),
                        duration: '42:15',
                        quality: '4k',
                        size: '840 MB',
                    },
                    {
                        id: 'demo_2',
                        title: 'মাধ্যমিক জীবন বিজ্ঞান — বংশগতি ও কয়েকটি সাধারণ রোগ',
                        date: new Date(Date.now() - 172800000).toISOString(),
                        duration: '35:20',
                        quality: 'ultra',
                        size: '520 MB',
                    },
                ]);
            }
        } catch {
            // Ignore
        }
    }, []);

    const handleDelete = (id: string) => {
        const updated = items.filter(i => i.id !== id);
        setItems(updated);
        try {
            localStorage.setItem('deshexam_recordings_vault', JSON.stringify(updated));
        } catch {}
    };

    const handleClearAll = () => {
        if (confirm('আপনি কি সব রেকর্ডিং হিস্ট্রি মুছে ফেলতে চান?')) {
            setItems([]);
            try {
                localStorage.removeItem('deshexam_recordings_vault');
            } catch {}
        }
    };

    return (
        <div className="flex flex-col gap-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-3xl border border-white/10 bg-white/[0.04]">
                <div>
                    <h2 className="text-xl md:text-2xl font-black text-white">💾 স্টুডিও রেকর্ডিংস ভল্ট (Studio Vault)</h2>
                    <p className="text-xs md:text-sm text-slate-400 mt-1">
                        আপনার পূর্বে রেকর্ড করা সকল লেকচার, মক টেস্ট ক্লাস এবং ভিডিও সেশনের তালিকা
                    </p>
                </div>
                {items.length > 0 && (
                    <button
                        onClick={handleClearAll}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/20 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-xs font-bold px-3.5 py-2 transition-colors"
                    >
                        <Trash2 className="h-3.5 w-3.5" />
                        হিস্ট্রি মুছুন
                    </button>
                )}
            </div>

            {/* Recordings List */}
            {items.length === 0 ? (
                <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-12 text-center text-slate-400">
                    <Video className="h-12 w-12 mx-auto mb-3 opacity-30 text-slate-500" />
                    <p className="text-base font-bold text-white">বর্তমানে কোনো সংরক্ষিত রেকর্ডিং নেই</p>
                    <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                        রেকর্ডার সেকশন থেকে যেকোনো ক্লাস রেকর্ড করলে তা স্বয়ংক্রিয়ভাবে এই ভল্টে যুক্ত হবে।
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {items.map((item) => (
                        <div
                            key={item.id}
                            className="flex flex-col justify-between rounded-3xl border border-white/10 bg-white/[0.04] p-5 shadow-sm transition-all hover:border-white/25"
                        >
                            <div>
                                <div className="flex items-center justify-between gap-2">
                                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-300 bg-amber-400/10 border border-amber-400/20 px-2.5 py-0.5 rounded-full uppercase">
                                        {item.quality.toUpperCase()}
                                    </span>
                                    <span className="text-xs font-mono text-slate-400">{item.size}</span>
                                </div>

                                <h3 className="mt-3 text-base font-bold text-white leading-snug line-clamp-2">
                                    {item.title}
                                </h3>

                                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-400 font-medium">
                                    <span className="flex items-center gap-1">
                                        <Clock className="h-3.5 w-3.5 text-blue-400" />
                                        {item.duration}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Calendar className="h-3.5 w-3.5 text-emerald-400" />
                                        {new Date(item.date).toLocaleDateString('bn-BD')}
                                    </span>
                                </div>
                            </div>

                            <div className="mt-5 flex items-center justify-between pt-3 border-t border-white/10">
                                <div className="flex items-center gap-2">
                                    <a
                                        href="https://studio.youtube.com"
                                        target="_blank"
                                        rel="noreferrer"
                                        className="p-2 rounded-xl bg-red-600/10 hover:bg-red-600/20 text-red-400 transition-colors"
                                        title="ইউটিউবে আপলোড করুন"
                                    >
                                        <Youtube className="h-4 w-4" />
                                    </a>
                                    <a
                                        href="https://facebook.com"
                                        target="_blank"
                                        rel="noreferrer"
                                        className="p-2 rounded-xl bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 transition-colors"
                                        title="ফেসবুকে আপলোড করুন"
                                    >
                                        <Facebook className="h-4 w-4" />
                                    </a>
                                </div>

                                <button
                                    onClick={() => handleDelete(item.id)}
                                    className="p-2 rounded-xl hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 transition-colors"
                                    title="মুছুন"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Publishing Tips Card */}
            <div className="rounded-3xl border border-white/10 bg-gradient-to-r from-blue-950/40 via-indigo-950/30 to-slate-900 p-6 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0">
                        <HardDrive className="h-6 w-6" />
                    </div>
                    <div>
                        <h4 className="text-sm font-bold text-white">ভিডিও আপলোড ও পাবলিশিং পরামর্শ:</h4>
                        <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                            রেকর্ডকৃত ভিডিওগুলো সরাসরি YouTube Shorts, Full Videos অথবা Facebook Page-এ প্রিমিয়ার হিসেবে প্রচার করতে পারেন।
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

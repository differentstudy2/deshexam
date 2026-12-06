'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Search, Film, ChevronLeft, ChevronRight } from 'lucide-react';
import StudioCardGrid from '../StudioCardGrid';
import { toBn } from '@/lib/wb-board';

const PAGE_SIZE = 12;

interface StudioMockTestsViewProps {
    tests: any[];
    search: string;
    onSearchChange: (val: string) => void;
    selectedType: string;
    onSelectedTypeChange: (val: string) => void;
    loading: boolean;
    onPresent: (test: any) => void;
    onLaunchOverlay: (test: any) => void;
    onAutoVideo: (test: any) => void;
}

export default function StudioMockTestsView({
    tests,
    search,
    onSearchChange,
    selectedType,
    onSelectedTypeChange,
    loading,
    onPresent,
    onLaunchOverlay,
    onAutoVideo,
}: StudioMockTestsViewProps) {
    const [page, setPage] = useState(1);

    const totalPages = Math.max(1, Math.ceil(tests.length / PAGE_SIZE));

    useEffect(() => {
        setPage(1);
    }, [search, selectedType]);

    const currentPage = Math.min(page, totalPages);
    const pagedTests = useMemo(() => {
        const start = (currentPage - 1) * PAGE_SIZE;
        return tests.slice(start, start + PAGE_SIZE);
    }, [tests, currentPage]);

    return (
        <div className="flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-xl border border-white/10 bg-[#0b1528] shadow-xl">
                <div>
                    <h2 className="text-xl md:text-2xl font-black text-white">
                        📝 সকল মক টেস্ট ও কুইজ প্রশ্নব্যাংক
                    </h2>
                    <p className="text-xs md:text-sm text-slate-400 mt-1">
                        মোট {toBn(tests.length)}টি টেস্ট • ফুল প্রেজেন্টেশন, স্টুডিও প্লেয়ার বা অটো MP4 ভিডিও বানান
                    </p>
                </div>
                <button
                    onClick={() => onAutoVideo(tests[0] || {})}
                    disabled={loading}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-amber-400 to-yellow-500 px-4 py-2.5 text-xs md:text-sm font-black text-slate-950 shadow-lg hover:brightness-105 transition-all disabled:opacity-60"
                >
                    <Film className="h-4 w-4" />
                    অটো MP4 জেনারেটর
                </button>
            </div>

            {/* Search & Filter pills */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                        value={search}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="মক টেস্ট বা বিষয় খুঁজুন…"
                        className="w-full rounded-lg border border-white/10 bg-black/40 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                    />
                </div>
                <div className="flex flex-wrap gap-2">
                    {(['all', 'Mock Test', 'Quiz', 'Practice Set'] as const).map((t) => (
                        <button
                            key={t}
                            onClick={() => onSelectedTypeChange(t)}
                            className={`rounded-lg border px-3.5 py-2 text-xs font-bold transition-all ${
                                selectedType === t
                                    ? 'border-amber-400 bg-amber-400 text-slate-950 shadow-md'
                                    : 'border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/20'
                            }`}
                        >
                            {t === 'all' ? 'সব টেস্ট' : t}
                        </button>
                    ))}
                </div>
            </div>

            <StudioCardGrid
                tests={pagedTests}
                loading={loading}
                onPresent={onPresent}
                onLaunchOverlay={onLaunchOverlay}
                onAutoVideo={onAutoVideo}
            />

            {/* Pagination Controls */}
            {totalPages > 1 && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#081326] px-4 py-3">
                    <span className="text-xs font-semibold text-slate-400">
                        পেজ {toBn(currentPage)} / {toBn(totalPages)}
                    </span>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                            disabled={currentPage <= 1}
                            className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-white/10 disabled:opacity-40"
                        >
                            <ChevronLeft className="h-3.5 w-3.5" />
                            পূর্ববর্তী
                        </button>
                        <button
                            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                            disabled={currentPage >= totalPages}
                            className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-white/10 disabled:opacity-40"
                        >
                            পরবর্তী
                            <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

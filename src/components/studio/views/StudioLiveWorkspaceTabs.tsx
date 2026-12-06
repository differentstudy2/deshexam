'use client';

import React, { useState } from 'react';
import { Film, MonitorUp } from 'lucide-react';
import StudioYouTubeLivePanel from './StudioYouTubeLivePanel';
import StudioScreenLivePanel from './StudioScreenLivePanel';

export default function StudioLiveWorkspaceTabs() {
    const [tab, setTab] = useState<'mp4' | 'screen'>('mp4');

    return (
        <div className="space-y-4 w-full">
            <div className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0b1528] p-1.5">
                <button
                    type="button"
                    onClick={() => setTab('mp4')}
                    className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs md:text-sm font-bold transition-all ${
                        tab === 'mp4'
                            ? 'bg-amber-400 text-slate-950 shadow'
                            : 'text-slate-300 hover:text-white hover:bg-white/5'
                    }`}
                >
                    <Film className="h-4 w-4" />
                    MP4 / URL লাইভ (24/7)
                </button>
                <button
                    type="button"
                    onClick={() => setTab('screen')}
                    className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs md:text-sm font-bold transition-all ${
                        tab === 'screen'
                            ? 'bg-rose-600 text-white shadow'
                            : 'text-slate-300 hover:text-white hover:bg-white/5'
                    }`}
                >
                    <MonitorUp className="h-4 w-4" />
                    সরাসরি স্ক্রিন শেয়ার ➔ লাইভ
                </button>
            </div>

            {tab === 'mp4' ? <StudioYouTubeLivePanel /> : <StudioScreenLivePanel />}
        </div>
    );
}

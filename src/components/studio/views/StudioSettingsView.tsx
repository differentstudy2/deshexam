'use client';

import React from 'react';
import StudioCameraAudioMixer from '../StudioCameraAudioMixer';
import StudioGraphicsBranding from '../StudioGraphicsBranding';
import StudioBroadcastConsole from '../StudioBroadcastConsole';

interface StudioSettingsViewProps {
    assessments: any[];
    onLaunchOverlay: (test: any) => void;
    onLaunchPlayer: (test: any) => void;
}

export default function StudioSettingsView({
    assessments,
    onLaunchOverlay,
    onLaunchPlayer,
}: StudioSettingsViewProps) {
    return (
        <div className="flex flex-col gap-6">
            <div className="p-5 rounded-xl border border-white/10 bg-[#0b1528] shadow-xl">
                <h2 className="text-xl md:text-2xl font-black text-white">
                    ⚙️ স্টুডিও প্রোডাকশন ও ব্রডকাস্ট কন্ট্রোল সেটিংস
                </h2>
                <p className="text-xs md:text-sm text-slate-400 mt-1">
                    OBS Studio, YouTube Live, ওয়েবক্যাম, অডিও ফিল্টার এবং 4K রেকর্ডিং সেটআপ
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <StudioCameraAudioMixer />
                <StudioGraphicsBranding />
            </div>

            <div className="mt-2">
                <StudioBroadcastConsole
                    tests={assessments}
                    onLaunchOverlay={onLaunchOverlay}
                    onLaunchPlayer={onLaunchPlayer}
                />
            </div>
        </div>
    );
}

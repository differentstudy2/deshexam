"use client";

import React from "react";
import {
  Radio,
  LayoutGrid,
  Video,
  Mic,
  Palette,
  FolderOpen
} from "lucide-react";

export type StudioSection =
  | "broadcast"
  | "presentations"
  | "recorder"
  | "camera_audio"
  | "graphics"
  | "recordings";

const SECTIONS: {
  id: StudioSection;
  label: string;
  icon: React.ReactNode;
  ready: boolean;
  blurb: string;
}[] = [
  {
    id: "broadcast",
    label: "ব্রডকাস্ট কনসোল",
    icon: <Radio className="h-5 w-5" />,
    ready: true,
    blurb: "YouTube, Facebook Live এবং OBS-এর জন্য রিয়েল-টাইম কন্ট্রোল রুম ও গ্রাফিক্স সুইট।"
  },
  {
    id: "presentations",
    label: "প্রেজেন্টেশন তালিকা",
    icon: <LayoutGrid className="h-5 w-5" />,
    ready: true,
    blurb: "সকল মক টেস্ট, কুইজ ও প্রশ্নমালা ব্রডকাস্ট বা রেকর্ডিংয়ের জন্য নির্বাচন করুন।"
  },
  {
    id: "recorder",
    label: "এইচডি রেকর্ডার",
    icon: <Video className="h-5 w-5" />,
    ready: true,
    blurb: "সরাসরি ব্রাউজারে 1080p ও 4K কোয়ালিটিতে সম্পূর্ণ লেকচার ভিডিও রেকর্ড করুন।"
  },
  {
    id: "camera_audio",
    label: "ক্যামেরা ও অডিও",
    icon: <Mic className="h-5 w-5" />,
    ready: true,
    blurb: "ওয়েবক্যাম ফিড, ড্র্যাগেবল PiP ও স্টুডিও নয়েজ ক্যান্সেলেশন মাইক্রোফোন ফিল্টার।"
  },
  {
    id: "graphics",
    label: "লোয়ার-থার্ড ও ব্র্যান্ডিং",
    icon: <Palette className="h-5 w-5" />,
    ready: true,
    blurb: "টিভি স্টাইলের লোয়ার-থার্ড ব্যানার, ব্রেকিং নিউজ টিকার ও নিজস্ব চ্যানেল ওয়াটারমার্ক।"
  },
  {
    id: "recordings",
    label: "রেকর্ডিংস ভল্ট",
    icon: <FolderOpen className="h-5 w-5" />,
    ready: true,
    blurb: "পূর্বে রেকর্ড করা সকল লেকচার ও প্রেজেন্টেশন ভিডিওর তালিকা ও ডাউনলোড লিংক।"
  },
];

export function getStudioSection(id: StudioSection) {
  return SECTIONS.find((s) => s.id === id) || SECTIONS[0];
}

/** Left sidebar — the studio's section nav. */
export default function StudioSidebar({
  section,
  onSelect,
}: {
  section: StudioSection;
  onSelect: (s: StudioSection) => void;
}) {
  return (
    <aside className="w-full shrink-0 lg:sticky lg:top-6 lg:w-64">
      <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-3 shadow-xl backdrop-blur-md">
        <div className="px-3 pb-4 pt-2">
          <div className="flex items-center gap-2">
            <span className="flex h-3 w-3 rounded-full bg-rose-500 animate-pulse"></span>
            <h1 className="text-2xl font-black text-white tracking-tight">
              DeshExam <span className="text-amber-400">Studio</span>
            </h1>
          </div>
          <p className="mt-1 text-xs text-slate-400 leading-relaxed">
            লাইভ ব্রডকাস্ট, প্রেজেন্টেশন ও 4K ভিডিও রেকর্ডিং কন্ট্রোল রুম।
          </p>
        </div>

        <nav className="flex gap-1.5 overflow-x-auto lg:flex-col lg:overflow-visible">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              onClick={() => onSelect(s.id)}
              className={`flex shrink-0 items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-bold transition-all ${
                section === s.id
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-900/30"
                  : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
              }`}
            >
              <span className={section === s.id ? "text-white" : "text-slate-400"}>
                {s.icon}
              </span>
              <span className="flex-1">{s.label}</span>
            </button>
          ))}
        </nav>
      </div>
    </aside>
  );
}

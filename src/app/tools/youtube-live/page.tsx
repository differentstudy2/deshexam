import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Film, Radio, KeyRound, PlayCircle, Sparkles } from "lucide-react";
import StudioYouTubeLivePanel from "@/components/studio/views/StudioYouTubeLivePanel";

export const metadata: Metadata = {
  title: "YouTube Live Streamer (MP4 to Live) | DeshExam",
  description:
    "OBS ছাড়াই রেকর্ডেড MP4 ভিডিও থেকে সরাসরি YouTube Live (RTMP) স্ট্রিম করার টুল।",
};

export default function YouTubeLiveToolPage() {
  return (
    <div className="min-h-screen bg-[#040916] text-white flex flex-col font-sans selection:bg-amber-400 selection:text-slate-950">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#060d1f]/95 backdrop-blur-md px-4 sm:px-6 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-600/20 border border-rose-500/40 text-rose-400">
              <Radio className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base md:text-lg font-black text-white leading-tight">
                Desh<span className="text-amber-400">Exam</span> YouTube Live
              </h1>
              <p className="text-[11px] text-slate-400">
                MP4-to-YouTube-Live স্ট্রিমার টুল
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/studio"
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400/15 border border-amber-400/35 hover:bg-amber-400/25 px-3 py-2 text-xs font-bold text-amber-200 transition-colors"
            >
              <Film className="h-3.5 w-3.5" />
              স্টুডিও
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] hover:bg-white/[0.1] px-3 py-2 text-xs font-bold text-slate-300 hover:text-white transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              হোম
            </Link>
          </div>
        </div>
      </header>

      {/* Main Tool Area */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 md:py-8 space-y-6">
        <StudioYouTubeLivePanel />

        {/* Quick 3-Step Guide */}
        <div className="rounded-xl border border-white/10 bg-[#071022] p-5 space-y-4">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-300">
            <Sparkles className="h-4 w-4" />
            কীভাবে ব্যবহার করবেন
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-lg border border-white/10 bg-white/[0.02] p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-black text-white">
                <Film className="h-4 w-4 text-amber-400" />
                ১. MP4 ভিডিও সিলেক্ট করুন
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                আপনার রেকর্ডেড বা `/studio` অটো MP4 জেনারেটর দিয়ে বানানো যেকোনো `.mp4` ভিডিও ফাইল বেছে নিন।
              </p>
            </div>

            <div className="rounded-lg border border-white/10 bg-white/[0.02] p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-black text-white">
                <KeyRound className="h-4 w-4 text-rose-400" />
                ২. Stream Key বসান
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                YouTube Studio ➔ Go Live ➔ Stream ট্যাব থেকে আপনার <b>Stream Key</b> কপি করে বসিয়ে দিন (টেস্টের জন্য Unlisted রাখতে পারেন)।
              </p>
            </div>

            <div className="rounded-lg border border-white/10 bg-white/[0.02] p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-black text-white">
                <PlayCircle className="h-4 w-4 text-emerald-400" />
                ৩. Go Live চালু করুন
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                <b>YouTube Live শুরু করুন</b> বাটনে ক্লিক করলে FFmpeg সরাসরি লাইভ পাঠাতে শুরু করবে; চাইলে <b>লুপ</b> অন করে ২৪ ঘণ্টাও চালাতে পারবেন।
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

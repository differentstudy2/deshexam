import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Film,
  Radio,
  Sparkles,
  Wrench,
  FileText,
  ScanText,
  Video,
  Cpu,
} from "lucide-react";
import StudioLiveWorkspaceTabs from "@/components/studio/views/StudioLiveWorkspaceTabs";

export const metadata: Metadata = {
  title: "DeshExam StreamLoop | YouTube Live Streamer",
  description:
    "OBS ছাড়াই রেকর্ডেড MP4 ভিডিও থেকে সরাসরি YouTube Live (RTMP) স্ট্রিম করার স্টুডিও ড্যাশবোর্ড।",
};

export default function YouTubeLiveToolPage() {
  return (
    <div className="min-h-screen bg-[#050a18] text-white flex font-sans selection:bg-rose-500 selection:text-white">
      {/* Left SaaS Sidebar */}
      <aside className="hidden lg:flex w-60 shrink-0 flex-col justify-between border-r border-white/10 bg-[#060d1f] p-4 sticky top-0 h-screen">
        <div className="space-y-6">
          {/* Brand */}
          <Link href="/tools/youtube-live" className="flex items-center gap-2.5 px-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-600 text-white shadow-lg shadow-rose-600/30">
              <Radio className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-base font-bold tracking-tight text-white">
                Desh<span className="text-amber-400">Exam</span> Live
              </span>
              <span className="block text-[10px] font-bold text-slate-400">
                STREAM STUDIO
              </span>
            </div>
          </Link>

          {/* Nav Links */}
          <nav className="space-y-1">
            <Link
              href="/tools/youtube-live"
              className="flex items-center gap-3 rounded-lg bg-rose-600/20 border border-rose-500/35 px-3 py-2.5 text-xs font-bold text-rose-200"
            >
              <Radio className="h-4 w-4 text-rose-400" />
              <span>Go Live (MP4)</span>
            </Link>
            <Link
              href="/studio"
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-bold text-slate-300 hover:bg-white/[0.06] hover:text-white transition-colors"
            >
              <Film className="h-4 w-4 text-amber-400" />
              <span>অটো MP4 স্টুডিও</span>
            </Link>
            <Link
              href="/presentation"
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-bold text-slate-300 hover:bg-white/[0.06] hover:text-white transition-colors"
            >
              <Sparkles className="h-4 w-4 text-blue-400" />
              <span>প্রেজেন্টেশন মোড</span>
            </Link>
            <Link
              href="/screen-recorder"
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-bold text-slate-300 hover:bg-white/[0.06] hover:text-white transition-colors"
            >
              <Video className="h-4 w-4 text-purple-400" />
              <span>Screen Recorder</span>
            </Link>
            <Link
              href="/tools/image-to-text"
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-bold text-slate-300 hover:bg-white/[0.06] hover:text-white transition-colors"
            >
              <ScanText className="h-4 w-4 text-cyan-400" />
              <span>অফলাইন OCR</span>
            </Link>
            <Link
              href="/tools/text-extractor"
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-bold text-slate-300 hover:bg-white/[0.06] hover:text-white transition-colors"
            >
              <FileText className="h-4 w-4 text-emerald-400" />
              <span>Text Extractor</span>
            </Link>
            <Link
              href="/tools"
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-bold text-slate-300 hover:bg-white/[0.06] hover:text-white transition-colors"
            >
              <Wrench className="h-4 w-4 text-slate-400" />
              <span>সব টুলস হাব</span>
            </Link>
          </nav>
        </div>

        {/* Bottom Engine Status Card */}
        <div className="rounded-xl border border-white/10 bg-[#0b1528] p-3.5 space-y-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-bold text-amber-300">FFmpeg ইঞ্জিন</span>
            <span className="inline-flex items-center gap-1 text-emerald-400 font-bold">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              রেডি
            </span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Direct Copy (`-c copy`) মোডে প্রায় ০% CPU খরচে লোকাল বা Render/VPS থেকে লাইভ চলে।
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-white/10 bg-[#060d1f]/95 backdrop-blur-md px-4 sm:px-6 py-3">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="lg:hidden flex h-8 w-8 items-center justify-center rounded-lg bg-rose-600 text-white">
                <Radio className="h-4 w-4" />
              </div>
              <h1 className="text-sm md:text-base font-bold text-white">
                YouTube Live স্ট্রিম ড্যাশবোর্ড
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                <Cpu className="h-3 w-3" /> Direct Copy Ready
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/studio"
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 px-3 py-1.5 text-xs font-bold text-slate-950 transition-colors"
              >
                <Film className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">অটো MP4 বানান</span>
              </Link>
              <Link
                href="/"
                className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] hover:bg-white/[0.1] px-3 py-1.5 text-xs font-bold text-slate-300 hover:text-white transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                হোম
              </Link>
            </div>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-5">
          <StudioLiveWorkspaceTabs />
        </main>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import {
  Film,
  Radio,
  Sparkles,
  FileText,
  ScanText,
  Video,
  ArrowRight,
  ArrowLeft,
  Wrench,
} from "lucide-react";

export const metadata: Metadata = {
  title: "DeshExam Tools | ক্রিয়েটর ও স্টুডিও টুলস",
  description:
    "DeshExam-এর সব ক্রিয়েটর ও ইউটিলিটি টুল এক জায়গায় — অটো MP4 স্টুডিও, YouTube Live Streamer, প্রেজেন্টেশন মোড এবং Text Extractor।",
};

const TOOLS = [
  {
    href: "/studio",
    title: "DeshExam Creator Studio",
    badge: "অটো MP4",
    badgeStyle: "border-amber-400/35 bg-amber-400/15 text-amber-300",
    icon: <Film className="h-5 w-5 text-amber-400" />,
    iconBg: "bg-amber-500/15 border-amber-500/30",
    description:
      "স্ক্রিন রেকর্ডিং ছাড়াই যেকোনো মক টেস্ট বা কুইজ থেকে 16:9 YouTube ভিডিও বা 9:16 Shorts MP4 তৈরি করুন।",
    cta: "স্টুডিও খুলুন",
  },
  {
    href: "/tools/youtube-live",
    title: "YouTube Live Streamer (MP4)",
    badge: "FFmpeg Live",
    badgeStyle: "border-rose-400/35 bg-rose-500/15 text-rose-300",
    icon: <Radio className="h-5 w-5 text-rose-400" />,
    iconBg: "bg-rose-500/15 border-rose-500/30",
    description:
      "OBS ছাড়াই রেকর্ডেড MP4 ভিডিও সরাসরি YouTube Live-এ (RTMP) চালান — লুপ ও লাইভ লগ সহ।",
    cta: "YouTube Live খুলুন",
  },
  {
    href: "/presentation",
    title: "Presentation Mode",
    badge: "লাইভ ক্লাস",
    badgeStyle: "border-blue-400/35 bg-blue-500/15 text-blue-300",
    icon: <Sparkles className="h-5 w-5 text-blue-400" />,
    iconBg: "bg-blue-500/15 border-blue-500/30",
    description:
      "হোয়াইটবোর্ড, কলম দিয়ে আঁকা, ক্যামেরা PIP, টাইমার, TTS ও ব্যাখ্যাসহ ফুল-স্ক্রিন ক্লাস প্রেজেন্টেশন।",
    cta: "প্রেজেন্টেশন খুলুন",
  },
  {
    href: "/screen-recorder",
    title: "Screen Recorder",
    badge: "রেকর্ডিং",
    badgeStyle: "border-purple-400/35 bg-purple-500/15 text-purple-300",
    icon: <Video className="h-5 w-5 text-purple-400" />,
    iconBg: "bg-purple-500/15 border-purple-500/30",
    description:
      "ব্রাউজার থেকেই স্ক্রিন, ক্যামেরা ও মাইক্রোফোন অডিও সহ ভিডিও রেকর্ড করে ডাউনলোড করুন।",
    cta: "Screen Recorder খুলুন",
  },
  {
    href: "/tools/image-to-text",
    title: "Image to Text (অফলাইন OCR)",
    badge: "API ছাড়াই ফ্রি",
    badgeStyle: "border-cyan-400/35 bg-cyan-500/15 text-cyan-300",
    icon: <ScanText className="h-5 w-5 text-cyan-400" />,
    iconBg: "bg-cyan-500/15 border-cyan-500/30",
    description:
      "কোনো API Key ছাড়াই সরাসরি ব্রাউজারে (Tesseract.js) ছবি থেকে বাংলা ও ইংরেজি টেক্সট বের করুন।",
    cta: "অফলাইন OCR খুলুন",
  },
  {
    href: "/tools/text-extractor",
    title: "Text Extractor Tool",
    badge: "ইউটিলিটি",
    badgeStyle: "border-emerald-400/35 bg-emerald-500/15 text-emerald-300",
    icon: <FileText className="h-5 w-5 text-emerald-400" />,
    iconBg: "bg-emerald-500/15 border-emerald-500/30",
    description:
      "ছবি বা ডকুমেন্ট থেকে দ্রুত বাংলা ও ইংরেজি টেক্সট এক্সট্রাক্ট করে প্রশ্ন ও নোট তৈরি করুন।",
    cta: "Text Extractor খুলুন",
  },
];

export default function ToolsHubPage() {
  return (
    <div className="min-h-screen bg-[#040916] text-white flex flex-col font-sans">
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 md:py-12 space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#081326] p-5 md:p-6 shadow-xl">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-amber-400/15 border border-amber-400/35 text-amber-300 shrink-0">
              <Wrench className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-white">
                DeshExam টুলস হাব
              </h1>
              <p className="text-xs md:text-sm text-slate-400 mt-0.5">
                সব ক্রিয়েটর, ভিডিও, লাইভ ও ইউটিলিটি টুল এক জায়গায়
              </p>
            </div>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] hover:bg-white/[0.1] px-3.5 py-2 text-xs font-bold text-slate-300 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            মূল সাইট
          </Link>
        </div>

        {/* Tools Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {TOOLS.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="group flex flex-col justify-between rounded-xl border border-white/10 bg-[#081326] p-5 hover:border-amber-400/40 hover:bg-[#0b1830] transition-all shadow-lg"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-lg border ${tool.iconBg}`}
                  >
                    {tool.icon}
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${tool.badgeStyle}`}
                  >
                    {tool.badge}
                  </span>
                </div>

                <div>
                  <h2 className="text-base md:text-lg font-bold text-white group-hover:text-amber-300 transition-colors">
                    {tool.title}
                  </h2>
                  <p className="mt-1.5 text-xs md:text-sm text-slate-400 leading-relaxed">
                    {tool.description}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-center gap-1.5 text-xs font-bold text-amber-300 group-hover:gap-2.5 transition-all">
                <span>{tool.cta}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}

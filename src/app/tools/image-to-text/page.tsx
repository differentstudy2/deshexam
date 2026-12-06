import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ScanText, Wrench } from "lucide-react";
import OfflineOcrTool from "@/components/tools/OfflineOcrTool";

export const metadata: Metadata = {
  title: "Image to Text (Offline OCR - API ছাড়াই) | DeshExam",
  description:
    "কোনো API Key ছাড়াই সরাসরি ব্রাউজারে ছবি থেকে বাংলা ও ইংরেজি টেক্সট এক্সট্রাক্ট করুন।",
};

export default function OfflineImageToTextPage() {
  return (
    <div className="min-h-screen bg-[#040916] text-white flex flex-col font-sans">
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 md:py-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#081326] p-5 shadow-xl">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 shrink-0">
              <ScanText className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg md:text-2xl font-bold text-white">
                Image to Text (ফ্রি অফলাইন OCR)
              </h1>
              <p className="text-xs md:text-sm text-slate-400 mt-0.5">
                কোনো API ছাড়াই সরাসরি ব্রাউজারে (`Tesseract.js`) ছবি থেকে বাংলা ও ইংরেজি লেখা বের করুন
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/tools"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] hover:bg-white/[0.1] px-3 py-2 text-xs font-bold text-slate-300 hover:text-white transition-colors"
            >
              <Wrench className="h-3.5 w-3.5" />
              সব টুলস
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

        <OfflineOcrTool />
      </main>
    </div>
  );
}

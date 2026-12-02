"use client";

import Link from "next/link";
import { Clock, Eye, FileText, Film, Play, Sparkles } from "lucide-react";
import { toBn } from "@/lib/wb-board";
import { getStudioQuestionCount } from "@/lib/studio";

const TYPE_LABEL: Record<string, string> = {
  "Mock Test": "মক টেস্ট",
  Quiz: "কুইজ",
  "Practice Set": "প্র্যাকটিস সেট",
};

const TYPE_STYLE: Record<string, string> = {
  "Mock Test": "bg-blue-500/15 text-blue-300 border-blue-500/30",
  Quiz: "bg-violet-500/15 text-violet-300 border-violet-500/30",
  "Practice Set": "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
};

export default function StudioCardGrid({
  tests,
  loading,
  onPresent,
  onLaunchOverlay,
  onAutoVideo,
}: {
  tests: any[];
  loading: boolean;
  onPresent: (test: any) => void;
  onLaunchOverlay?: (test: any) => void;
  onAutoVideo?: (test: any) => void;
}) {
  if (tests.length === 0) {
    return (
      <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-10 text-center">
        <p className="text-xl font-black text-white">
          কোনো প্রেজেন্টেশন পাওয়া যায়নি।
        </p>
        <p className="mt-2 text-slate-400">
          অন্য কিছু লিখে খুঁজুন, বা ফিল্টার বদলান।
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {tests.map((test) => {
        const slug = test.slug || test.id;
        const qCount = getStudioQuestionCount(test);
        const duration = test.durationMin ?? test.timeLimitMin ?? null;
        return (
          <div
            key={slug}
            className="flex flex-col justify-between rounded-3xl border border-white/10 bg-white/[0.04] p-5 shadow-sm transition-colors hover:border-white/25"
          >
            <div>
              <span
                className={`inline-flex w-fit rounded-full border px-2.5 py-1 text-xs font-bold ${
                  TYPE_STYLE[test.type || "Mock Test"] || TYPE_STYLE["Mock Test"]
                }`}
              >
                {TYPE_LABEL[test.type || "Mock Test"] || test.type}
              </span>
              <h3 className="mt-3 line-clamp-2 min-h-[3.25rem] text-lg font-black leading-snug text-white">
                {test.title}
              </h3>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-semibold text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <FileText className="h-4 w-4" />
                  {toBn(qCount)}টি প্রশ্ন
                </span>
                {duration ? (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {toBn(duration)} মিনিট
                  </span>
                ) : null}
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-2">
              <div className="flex items-center gap-2">
                {onLaunchOverlay && (
                  <button
                    onClick={() => onLaunchOverlay(test)}
                    disabled={loading}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-2.5 text-xs md:text-sm font-black text-white shadow-lg transition-transform hover:scale-[1.02] active:scale-95 disabled:opacity-60"
                    title="হোয়াইটবোর্ড ও লাইভ ড্রয়িং মোড সহ ফুল প্রেজেন্টেশন খুলুন"
                  >
                    <Sparkles className="h-4 w-4 text-amber-300" />
                    ফুল প্রেজেন্টেশন
                  </button>
                )}
                <button
                  onClick={() => onPresent(test)}
                  disabled={loading}
                  className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-white/20 bg-white/[0.06] hover:bg-white/[0.12] px-3.5 py-2.5 text-xs md:text-sm font-bold text-white transition-colors disabled:opacity-60"
                  title="ক্লিন স্টুডিও প্লেয়ার"
                >
                  <Play className="h-3.5 w-3.5" />
                  স্টুডিও প্লেয়ার
                </button>
              </div>

              {onAutoVideo && (
                <button
                  onClick={() => onAutoVideo(test)}
                  disabled={loading}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-2xl border border-amber-400/35 bg-gradient-to-r from-amber-500/20 to-yellow-500/15 hover:from-amber-500/30 hover:to-yellow-500/25 py-2 text-xs font-extrabold text-amber-200 transition-colors disabled:opacity-60"
                  title="স্ক্রিন রেকর্ডিং ছাড়াই সরাসরি MP4 ভিডিও বানান"
                >
                  <Film className="h-3.5 w-3.5 text-amber-300" />
                  অটো MP4 ভিডিও বানান (স্ক্রিন রেকর্ডিং ছাড়াই)
                </button>
              )}

              <Link
                href={`/presentation/${slug}`}
                className="inline-flex w-full items-center justify-center gap-1 rounded-2xl border border-white/10 bg-black/20 py-2 text-xs font-semibold text-slate-400 transition-colors hover:border-white/20 hover:text-white"
              >
                <Eye className="h-3.5 w-3.5" />
                পেজে আলাদাভাবে খুলুন
              </Link>
            </div>
          </div>
        );
      })}
    </div>
  );
}

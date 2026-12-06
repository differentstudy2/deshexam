"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Upload,
  Copy,
  Check,
  Download,
  Loader2,
  Trash2,
  ScanText,
  Sparkles,
  AlertCircle,
} from "lucide-react";

type OcrLang = "ben+eng" | "ben" | "eng";

export default function OfflineOcrTool() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [lang, setLang] = useState<OcrLang>("ben+eng");
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("");
  const [extractedText, setExtractedText] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // Support Ctrl+V image paste directly on the page
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith("image/")) {
          const f = items[i].getAsFile();
          if (f) {
            handleSelectFile(f);
            break;
          }
        }
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, []);

  const handleSelectFile = (file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrorMsg("অনুগ্রহ করে একটি বৈধ ছবি (PNG, JPG, WebP) সিলেক্ট করুন।");
      return;
    }
    setErrorMsg(null);
    setExtractedText("");
    setImageFile(file);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
  };

  const handleExtract = async () => {
    if (!imageFile) {
      setErrorMsg("প্রথমে একটি ছবি আপলোড বা পেস্ট (`Ctrl+V`) করুন।");
      return;
    }

    setErrorMsg(null);
    setIsRunning(true);
    setProgress(5);
    setStatusText("OCR ইঞ্জিন লোড হচ্ছে...");

    try {
      const Tesseract = await import("tesseract.js");
      const result = await Tesseract.recognize(imageFile, lang, {
        logger: (m: { status?: string; progress?: number }) => {
          if (typeof m.progress === "number") {
            setProgress(Math.max(5, Math.round(m.progress * 100)));
          }
          if (m.status) {
            if (m.status.includes("loading language")) {
              setStatusText("বাংলা/ইংরেজি ভাষা মডেল লোড হচ্ছে...");
            } else if (m.status.includes("recognizing text")) {
              setStatusText("ছবি থেকে লেখা পড়া হচ্ছে...");
            } else {
              setStatusText(m.status);
            }
          }
        },
      });

      const text = (result?.data?.text || "").trim();
      setExtractedText(text || "ছবিতে কোনো স্পষ্ট লেখা পাওয়া যায়নি।");
      setProgress(100);
      setStatusText("সম্পন্ন!");
    } catch (err: any) {
      console.error("[OfflineOCR] Failed:", err);
      setErrorMsg(err?.message || "টেক্সট এক্সট্রাক্ট করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setIsRunning(false);
    }
  };

  const handleCopy = async () => {
    if (!extractedText) return;
    await navigator.clipboard.writeText(extractedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadTxt = () => {
    if (!extractedText) return;
    const blob = new Blob([extractedText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `extracted_text_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClear = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setImageFile(null);
    setExtractedText("");
    setErrorMsg(null);
    setProgress(0);
    setStatusText("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left: Image Upload & Controls */}
      <div className="lg:col-span-5 rounded-xl border border-white/10 bg-[#081326] p-5 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-amber-300 flex items-center gap-2">
            <ScanText className="h-4 w-4" />
            ১. ছবি আপলোড বা পেস্ট করুন
          </h2>
          {imageFile && (
            <button
              onClick={handleClear}
              disabled={isRunning}
              className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" /> মুছুন
            </button>
          )}
        </div>

        {/* Dropzone / Preview */}
        <label
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleSelectFile(e.dataTransfer.files?.[0] || null);
          }}
          className="flex min-h-[220px] cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-white/20 bg-black/30 p-4 text-center hover:border-amber-400/60 transition-colors"
        >
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Selected preview"
              className="max-h-[260px] w-auto rounded-lg object-contain"
            />
          ) : (
            <div className="space-y-2">
              <Upload className="mx-auto h-8 w-8 text-amber-400" />
              <p className="text-xs font-bold text-slate-200">
                ছবি সিলেক্ট করুন, ড্র্যাগ করুন অথবা <kbd className="rounded bg-white/10 px-1.5 py-0.5 text-[11px]">Ctrl+V</kbd> দিয়ে পেস্ট করুন
              </p>
              <p className="text-[11px] text-slate-400">
                PNG, JPG, WebP — সম্পূর্ণ আপনার ব্রাউজারেই প্রসেস হবে
              </p>
            </div>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            disabled={isRunning}
            className="hidden"
            onChange={(e) => handleSelectFile(e.target.files?.[0] || null)}
          />
        </label>

        {/* Language Picker */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-300">ভাষা নির্বাচন</label>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ["ben+eng", "বাংলা + Eng"],
                ["ben", "শুধু বাংলা"],
                ["eng", "শুধু English"],
              ] as [OcrLang, string][]
            ).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                disabled={isRunning}
                onClick={() => setLang(val)}
                className={`rounded-lg border py-2 text-xs font-bold transition-all ${
                  lang === val
                    ? "border-amber-400 bg-amber-400/15 text-amber-300"
                    : "border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/10"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        {errorMsg && (
          <div className="flex items-start gap-2 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Action Button */}
        <button
          onClick={handleExtract}
          disabled={isRunning || !imageFile}
          className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-amber-400 to-yellow-500 py-3 text-sm font-bold text-slate-950 shadow-lg hover:brightness-105 disabled:opacity-50 transition-all"
        >
          {isRunning ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              প্রসেস হচ্ছে ({progress}%)...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              টেক্সট এক্সট্রাক্ট করুন (API ছাড়াই)
            </>
          )}
        </button>

        {isRunning && (
          <div className="space-y-1.5">
            <div className="flex justify-between text-[11px] text-slate-300">
              <span>{statusText}</span>
              <span>{progress}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-amber-400 transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Right: Extracted Text Editor */}
      <div className="lg:col-span-7 rounded-xl border border-white/10 bg-[#081326] p-5 flex flex-col gap-3 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-emerald-300">
            ২. এক্সট্রাক্ট করা টেক্সট (এডিটযোগ্য)
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              disabled={!extractedText}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] hover:bg-white/10 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-40"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "কপি হয়েছে" : "কপি করুন"}
            </button>
            <button
              onClick={handleDownloadTxt}
              disabled={!extractedText}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/35 bg-emerald-500/15 hover:bg-emerald-500/25 px-3 py-1.5 text-xs font-bold text-emerald-200 disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" />
              .TXT ডাউনলোড
            </button>
          </div>
        </div>

        <textarea
          value={extractedText}
          onChange={(e) => setExtractedText(e.target.value)}
          placeholder="এখানে ছবি থেকে পাওয়া বাংলা ও ইংরেজি লেখা দেখাবে..."
          className="flex-1 min-h-[320px] w-full rounded-lg border border-white/10 bg-black/40 p-4 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-amber-400 focus:outline-none resize-y"
        />
      </div>
    </div>
  );
}

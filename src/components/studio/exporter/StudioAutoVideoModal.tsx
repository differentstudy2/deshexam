"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  X,
  Film,
  Download,
  Sparkles,
  Music,
  Mic,
  Square,
  Upload,
  Play,
  Loader2,
  RotateCcw,
  Volume2,
  Clock,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { CLOUD_VOICES } from "@/utils/cloudTTS";
import {
  EXPORT_MUSIC_TRACKS,
  type ExportAspect,
  type ExportAudioMode,
  type ExportConfig,
  type ExportProgress,
  type ExportQuality,
  type ExportThemeId,
} from "./types";
import {
  preloadLaunchAssets,
  drawLaunchFrame,
  drawQuestionFrame,
  drawResultFrame,
  type LaunchAssets,
} from "./canvasRenderer";
import { exportQuizMp4Video, type ExportResult } from "./mp4Exporter";

type PreviewPhase = "intro" | "read" | "countdown" | "reveal" | "outro";

export default function StudioAutoVideoModal({
  test,
  questions,
  onClose,
}: {
  test: any;
  questions: any[];
  onClose: () => void;
}) {
  const safeQuestions = useMemo(() => (Array.isArray(questions) ? questions : []), [questions]);
  const totalAvailable = Math.max(1, safeQuestions.length);

  const [config, setConfig] = useState<ExportConfig>(() => ({
    aspect: "16:9",
    quality: "1080p",
    fps: 30,
    theme: "obsidian-blue",
    uiLang: "bn",
    includeIntro: true,
    includeOutro: true,
    includeExplanation: true,
    introDurationSec: 3.5,
    questionReadSec: 4,
    countdownSec: 5,
    revealSec: 4,
    outroDurationSec: 4,
    maxQuestions: Math.min(10, totalAvailable),
    audioMode: "music_sfx",
    musicTrackUrl: EXPORT_MUSIC_TRACKS[1]?.url || "",
    musicVolume: 0.42,
    ttsProvider: "google",
    ttsVoiceId: CLOUD_VOICES.google[1]?.id || "bn-BD-Wavenet-B",
    ttsRate: 1.0,
    customAudioFile: null,
  }));

  const [previewPhase, setPreviewPhase] = useState<PreviewPhase>("countdown");
  const [assets, setAssets] = useState<LaunchAssets | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState<ExportProgress | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [exportResult, setExportResult] = useState<{
    result: ExportResult;
    url: string;
  } | null>(null);

  // Mic voiceover recording state
  const [isRecordingMic, setIsRecordingMic] = useState(false);
  const [micSeconds, setMicSeconds] = useState(0);
  const [customAudioPreviewUrl, setCustomAudioPreviewUrl] = useState<string | null>(null);

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const micRecorderRef = useRef<MediaRecorder | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const micTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    let mounted = true;
    preloadLaunchAssets().then((loaded) => {
      if (mounted) setAssets(loaded);
    });
    return () => {
      mounted = false;
      abortRef.current?.abort();
      if (micTimerRef.current) clearInterval(micTimerRef.current);
      micStreamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  useEffect(() => {
    return () => {
      if (exportResult?.url) URL.revokeObjectURL(exportResult.url);
    };
  }, [exportResult?.url]);

  useEffect(() => {
    return () => {
      if (customAudioPreviewUrl) URL.revokeObjectURL(customAudioPreviewUrl);
    };
  }, [customAudioPreviewUrl]);

  // Keep preview canvas updated whenever settings or phase change (when not actively exporting)
  useEffect(() => {
    if (isExporting || exportResult) return;
    const canvas = previewCanvasRef.current;
    if (!canvas || !assets) return;

    const isVert = config.aspect === "9:16";
    const pw = isVert ? 540 : 960;
    const ph = isVert ? 960 : 540;
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const taxonomy = [test?.examName || test?.exam, test?.subject, test?.chapter]
      .filter(Boolean)
      .join(" • ");
    const title = test?.title || "DeshExam Quiz";
    const sampleQ = safeQuestions[0];

    if (previewPhase === "intro") {
      drawLaunchFrame(ctx, pw, ph, 0.78, {
        title,
        taxonomy,
        totalQuestions: Math.min(config.maxQuestions, totalAvailable),
        durationMin: test?.durationMinutes || test?.duration,
        typeLabel: test?.type || "PRACTICE",
        uiLang: config.uiLang,
        theme: config.theme,
        assets,
      });
    } else if (previewPhase === "outro") {
      drawResultFrame(ctx, pw, ph, 0.85, {
        title,
        totalQuestions: Math.min(config.maxQuestions, totalAvailable),
        uiLang: config.uiLang,
        theme: config.theme,
        assets,
      });
    } else if (sampleQ) {
      const readEnd = config.questionReadSec;
      const cdEnd = readEnd + Math.max(1, config.countdownSec);
      const revEnd = cdEnd + config.revealSec;
      const relSec =
        previewPhase === "read"
          ? Math.min(readEnd * 0.6, readEnd - 0.1)
          : previewPhase === "countdown"
            ? readEnd + Math.max(1, config.countdownSec) * 0.45
            : cdEnd + Math.min(1.2, config.revealSec * 0.5);

      drawQuestionFrame(ctx, pw, ph, {
        question: sampleQ,
        qIndex: 0,
        total: Math.min(config.maxQuestions, totalAvailable),
        testTitle: title,
        taxonomy,
        uiLang: config.uiLang,
        theme: config.theme,
        relSec,
        readEndRel: readEnd,
        countdownEndRel: cdEnd,
        revealEndRel: revEnd,
        countdownTotalSec: Math.max(1, config.countdownSec),
        includeExplanation: config.includeExplanation,
        assets,
      });
    }
  }, [
    assets,
    config,
    exportResult,
    isExporting,
    previewPhase,
    safeQuestions,
    test,
    totalAvailable,
  ]);

  const activeCount = Math.max(1, Math.min(totalAvailable, config.maxQuestions));
  const estDurationSec = useMemo(() => {
    const intro = config.includeIntro ? config.introDurationSec : 0;
    const outro = config.includeOutro ? config.outroDurationSec : 0;
    const perQ =
      (config.audioMode === "cloud_tts"
        ? Math.max(config.questionReadSec, 5.5)
        : config.questionReadSec) +
      Math.max(1, config.countdownSec) +
      (config.audioMode === "cloud_tts" ? Math.max(config.revealSec, 4.5) : config.revealSec);
    return intro + activeCount * perQ + outro;
  }, [activeCount, config]);

  const formatSec = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.round(sec % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  const handleProviderChange = (provider: "google" | "azure" | "elevenlabs") => {
    const firstVoice = CLOUD_VOICES[provider]?.[0]?.id || "";
    setConfig((prev) => ({
      ...prev,
      ttsProvider: provider,
      ttsVoiceId: firstVoice,
    }));
  };

  const handleAttachCustomFile = (file: File | null) => {
    if (!file) return;
    if (customAudioPreviewUrl) URL.revokeObjectURL(customAudioPreviewUrl);
    const url = URL.createObjectURL(file);
    setCustomAudioPreviewUrl(url);
    setConfig((prev) => ({ ...prev, customAudioFile: file, audioMode: "custom_audio" }));
  };

  const startMicRecording = async () => {
    setErrorMsg(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      const mime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : "audio/webm";
      const rec = new MediaRecorder(stream, { mimeType: mime });
      micRecorderRef.current = rec;
      const chunks: Blob[] = [];
      rec.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        micStreamRef.current = null;
        const blob = new Blob(chunks, { type: mime });
        const file = new File([blob], `voiceover_${Date.now()}.webm`, { type: mime });
        handleAttachCustomFile(file);
      };
      rec.start(250);
      setIsRecordingMic(true);
      setMicSeconds(0);
      if (micTimerRef.current) clearInterval(micTimerRef.current);
      micTimerRef.current = setInterval(() => {
        setMicSeconds((s) => s + 1);
      }, 1000);
    } catch (err: any) {
      setErrorMsg(err?.message || "মাইক্রোফোন অ্যাক্সেস পাওয়া যায়নি।");
    }
  };

  const stopMicRecording = () => {
    if (micTimerRef.current) {
      clearInterval(micTimerRef.current);
      micTimerRef.current = null;
    }
    setIsRecordingMic(false);
    try {
      if (micRecorderRef.current && micRecorderRef.current.state !== "inactive") {
        micRecorderRef.current.stop();
      }
    } catch {}
  };

  const handleStartExport = async () => {
    if (safeQuestions.length === 0) {
      setErrorMsg("এই অ্যাসেসমেন্টে কোনো প্রশ্ন নেই।");
      return;
    }
    if (isRecordingMic) stopMicRecording();

    setErrorMsg(null);
    if (exportResult?.url) {
      URL.revokeObjectURL(exportResult.url);
    }
    setExportResult(null);
    setIsExporting(true);
    setProgress({
      phase: "preparing",
      percent: 1,
      message: "ভিডিও এক্সপোর্ট শুরু হচ্ছে...",
    });

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const result = await exportQuizMp4Video({
        test,
        questions: safeQuestions,
        config,
        previewCanvas: previewCanvasRef.current,
        onProgress: (p) => setProgress(p),
        signal: controller.signal,
      });

      const url = URL.createObjectURL(result.blob);
      setExportResult({ result, url });
    } catch (err: any) {
      if (err?.name === "AbortError") {
        setProgress(null);
      } else {
        console.error("[AutoMP4] Export failed:", err);
        setErrorMsg(err?.message || "ভিডিও তৈরি করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
      }
    } finally {
      setIsExporting(false);
      abortRef.current = null;
    }
  };

  const handleCancelExport = () => {
    abortRef.current?.abort();
  };

  const voicesForProvider = CLOUD_VOICES[config.ttsProvider] || [];

  return (
    <div className="fixed inset-0 z-[100050] flex items-center justify-center bg-black/80 backdrop-blur-md p-3 md:p-6">
      <div className="relative flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-amber-400/25 bg-[#050a18] text-white shadow-2xl">
        {/* Top Modal Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#08122b] px-5 py-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-600 text-slate-950 shadow-lg">
              <Film className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="truncate text-base md:text-lg font-black text-white">
                  অটো MP4 ভিডিও জেনারেটর
                </h2>
                <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                  <Sparkles className="h-3 w-3" /> স্ক্রিন রেকর্ডিং ছাড়াই
                </span>
              </div>
              <p className="truncate text-xs text-slate-400">
                {test?.title || "DeshExam Quiz"} • মোট {safeQuestions.length}টি প্রশ্ন • আনুমানিক দৈর্ঘ্য ~{formatSec(estDurationSec)}
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              if (isExporting) handleCancelExport();
              onClose();
            }}
            className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
            title="বন্ধ করুন"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Main Body: Left Live Preview / Video Result | Right Settings */}
        <div className="grid flex-1 min-h-0 grid-cols-1 lg:grid-cols-12 overflow-y-auto lg:overflow-hidden">
          {/* Left Column: Live Canvas Preview OR Finished Video Player */}
          <div className="lg:col-span-6 flex flex-col items-center justify-between border-b lg:border-b-0 lg:border-r border-white/10 bg-[#030712] p-4 md:p-5 gap-4 min-h-0">
            <div className="w-full flex items-center justify-between text-xs text-slate-400">
              <span className="font-bold text-amber-300 uppercase tracking-wider">
                {exportResult
                  ? "🎉 এক্সপোর্ট রেডি প্রিভিউ"
                  : isExporting
                    ? "⚡ লাইভ রেন্ডারিং..."
                    : "🎨 লাইভ স্লাইড প্রিভিউ"}
              </span>

              {!isExporting && !exportResult && (
                <div className="flex items-center gap-1 rounded-xl bg-white/5 p-1 border border-white/10">
                  {(
                    [
                      ["intro", "ইনট্রো"],
                      ["read", "প্রশ্ন"],
                      ["countdown", "টাইমার"],
                      ["reveal", "উত্তর"],
                      ["outro", "রেজাল্ট"],
                    ] as [PreviewPhase, string][]
                  ).map(([ph, lbl]) => (
                    <button
                      key={ph}
                      onClick={() => setPreviewPhase(ph)}
                      className={`rounded-lg px-2 py-1 text-[11px] font-bold transition-colors ${
                        previewPhase === ph
                          ? "bg-amber-400 text-slate-950"
                          : "text-slate-300 hover:text-white"
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Canvas or Final Video */}
            <div className="flex flex-1 w-full items-center justify-center min-h-[260px]">
              {exportResult ? (
                <video
                  key={exportResult.url}
                  src={exportResult.url}
                  controls
                  autoPlay
                  playsInline
                  className={`rounded-2xl border border-amber-400/30 shadow-2xl bg-black ${
                    config.aspect === "9:16"
                      ? "max-h-[420px] w-auto aspect-[9/16]"
                      : "w-full max-h-[380px] aspect-video"
                  }`}
                />
              ) : (
                <canvas
                  ref={previewCanvasRef}
                  className={`rounded-2xl border border-white/15 shadow-2xl bg-[#050a18] ${
                    config.aspect === "9:16"
                      ? "max-h-[420px] w-auto aspect-[9/16]"
                      : "w-full max-h-[380px] aspect-video"
                  }`}
                />
              )}
            </div>

            {/* Progress / Status / Download Footer inside Left Pane */}
            <div className="w-full space-y-3">
              {errorMsg && (
                <div className="flex items-start gap-2 rounded-2xl border border-red-500/35 bg-red-500/10 p-3 text-xs text-red-200">
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {isExporting && progress && (
                <div className="rounded-2xl border border-amber-400/25 bg-white/[0.04] p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="flex items-center gap-2 text-amber-300">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {progress.message}
                    </span>
                    <span className="text-white">{progress.percent}%</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 transition-all duration-150"
                      style={{ width: `${progress.percent}%` }}
                    />
                  </div>
                </div>
              )}

              {exportResult && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-3.5">
                  <div className="flex items-center gap-2.5 text-xs">
                    <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                    <div>
                      <p className="font-bold text-white truncate max-w-[230px]">
                        {exportResult.result.filename}
                      </p>
                      <p className="text-emerald-200/80">
                        {(exportResult.result.blob.size / (1024 * 1024)).toFixed(2)} MB •{" "}
                        {exportResult.result.width}×{exportResult.result.height} •{" "}
                        {formatSec(exportResult.result.durationSec)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        URL.revokeObjectURL(exportResult.url);
                        setExportResult(null);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-bold text-slate-200 hover:bg-white/10"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      সেটিংস বদলান
                    </button>
                    <a
                      href={exportResult.url}
                      download={exportResult.result.filename}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 px-4 py-2 text-xs font-black text-white shadow-lg hover:brightness-110"
                    >
                      <Download className="h-4 w-4" />
                      MP4 ডাউনলোড করুন
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Configuration Controls */}
          <div className="lg:col-span-6 flex flex-col justify-between p-4 md:p-5 space-y-4 min-h-0 lg:overflow-y-auto">
            <div className="space-y-4">
              {/* 1. Video Size, Aspect, Theme */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                  ১. ভিডিও সাইজ ও থিম
                </h3>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">অ্যাসপেক্ট রেশিও</label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(
                        [
                          ["16:9", "16:9 YouTube"],
                          ["9:16", "9:16 Shorts"],
                        ] as [ExportAspect, string][]
                      ).map(([val, lbl]) => (
                        <button
                          key={val}
                          disabled={isExporting}
                          onClick={() => setConfig((p) => ({ ...p, aspect: val }))}
                          className={`rounded-xl px-2.5 py-2 text-xs font-bold border transition-all ${
                            config.aspect === val
                              ? "border-amber-400 bg-amber-400/15 text-amber-300"
                              : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                          }`}
                        >
                          {lbl}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">রেজোলিউশন ও FPS</label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <select
                        disabled={isExporting}
                        value={config.quality}
                        onChange={(e) =>
                          setConfig((p) => ({ ...p, quality: e.target.value as ExportQuality }))
                        }
                        className="rounded-xl border border-white/10 bg-[#0b1530] px-2.5 py-2 text-xs font-bold text-white"
                      >
                        <option value="1080p">1080p Full HD</option>
                        <option value="720p">720p Fast</option>
                      </select>
                      <select
                        disabled={isExporting}
                        value={config.fps}
                        onChange={(e) =>
                          setConfig((p) => ({ ...p, fps: Number(e.target.value) as 30 | 60 }))
                        }
                        className="rounded-xl border border-white/10 bg-[#0b1530] px-2.5 py-2 text-xs font-bold text-white"
                      >
                        <option value={30}>30 FPS</option>
                        <option value={60}>60 FPS</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">স্টুডিও থিম</label>
                    <select
                      disabled={isExporting}
                      value={config.theme}
                      onChange={(e) =>
                        setConfig((p) => ({ ...p, theme: e.target.value as ExportThemeId }))
                      }
                      className="w-full rounded-xl border border-white/10 bg-[#0b1530] px-2.5 py-2 text-xs font-bold text-white"
                    >
                      <option value="obsidian-blue">Obsidian Blue (রয়্যাল নেভি)</option>
                      <option value="obsidian-gold">Obsidian Gold (প্রিমিয়াম গোল্ড)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">লেবেল ভাষা</label>
                    <select
                      disabled={isExporting}
                      value={config.uiLang}
                      onChange={(e) =>
                        setConfig((p) => ({ ...p, uiLang: e.target.value as "bn" | "en" }))
                      }
                      className="w-full rounded-xl border border-white/10 bg-[#0b1530] px-2.5 py-2 text-xs font-bold text-white"
                    >
                      <option value="bn">বাংলা (প্রশ্ন/অপশন)</option>
                      <option value="en">English (Q/Options)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* 2. Questions Count & Slide Timings */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-300">
                    <Clock className="h-3.5 w-3.5" /> ২. প্রশ্ন সংখ্যা ও স্লাইড টাইমিং
                  </h3>
                  <span className="text-xs font-bold text-slate-300">
                    {activeCount} / {totalAvailable} প্রশ্ন
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    disabled={isExporting}
                    min={1}
                    max={totalAvailable}
                    value={activeCount}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, maxQuestions: Number(e.target.value) }))
                    }
                    className="flex-1 accent-amber-400"
                  />
                  <div className="flex gap-1">
                    {[5, 10, totalAvailable]
                      .filter((v, idx, arr) => v <= totalAvailable && arr.indexOf(v) === idx)
                      .map((preset) => (
                        <button
                          key={preset}
                          disabled={isExporting}
                          onClick={() => setConfig((p) => ({ ...p, maxQuestions: preset }))}
                          className={`rounded-lg px-2 py-1 text-[11px] font-bold border ${
                            activeCount === preset
                              ? "border-amber-400 bg-amber-400/20 text-amber-300"
                              : "border-white/10 bg-white/5 text-slate-300"
                          }`}
                        >
                          {preset === totalAvailable ? "সব" : preset}
                        </button>
                      ))}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">প্রশ্ন পড়া (সে.)</label>
                    <input
                      type="number"
                      disabled={isExporting}
                      min={1}
                      max={20}
                      step={0.5}
                      value={config.questionReadSec}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          questionReadSec: Math.max(1, Number(e.target.value) || 4),
                        }))
                      }
                      className="w-full rounded-xl border border-white/10 bg-[#0b1530] px-2.5 py-1.5 text-xs font-bold text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">কাউন্টডাউন (সে.)</label>
                    <input
                      type="number"
                      disabled={isExporting}
                      min={1}
                      max={15}
                      value={config.countdownSec}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          countdownSec: Math.max(1, Number(e.target.value) || 5),
                        }))
                      }
                      className="w-full rounded-xl border border-white/10 bg-[#0b1530] px-2.5 py-1.5 text-xs font-bold text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">উত্তর ও ব্যাখ্যা (সে.)</label>
                    <input
                      type="number"
                      disabled={isExporting}
                      min={1}
                      max={20}
                      step={0.5}
                      value={config.revealSec}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          revealSec: Math.max(1, Number(e.target.value) || 4),
                        }))
                      }
                      className="w-full rounded-xl border border-white/10 bg-[#0b1530] px-2.5 py-1.5 text-xs font-bold text-white"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-300">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      disabled={isExporting}
                      checked={config.includeIntro}
                      onChange={(e) =>
                        setConfig((p) => ({ ...p, includeIntro: e.target.checked }))
                      }
                      className="accent-amber-400"
                    />
                    লঞ্চ ইনট্রো ({config.introDurationSec}s)
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      disabled={isExporting}
                      checked={config.includeOutro}
                      onChange={(e) =>
                        setConfig((p) => ({ ...p, includeOutro: e.target.checked }))
                      }
                      className="accent-amber-400"
                    />
                    আউটট্রো ({config.outroDurationSec}s)
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      disabled={isExporting}
                      checked={config.includeExplanation}
                      onChange={(e) =>
                        setConfig((p) => ({ ...p, includeExplanation: e.target.checked }))
                      }
                      className="accent-amber-400"
                    />
                    ব্যাখ্যা কার্ড দেখাও
                  </label>
                </div>
              </div>

              {/* 3. Audio & Voiceover */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
                <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-300">
                  <Volume2 className="h-3.5 w-3.5" /> ৩. অডিও, মিউজিক ও ভয়েসওভার
                </h3>

                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      ["music_sfx", "মিউজিক + SFX"],
                      ["cloud_tts", "Auto Cloud TTS"],
                      ["custom_audio", "নিজের ভয়েস/অডিও"],
                    ] as [ExportAudioMode, string][]
                  ).map(([mode, lbl]) => (
                    <button
                      key={mode}
                      disabled={isExporting}
                      onClick={() => setConfig((p) => ({ ...p, audioMode: mode }))}
                      className={`rounded-xl px-2 py-2 text-[11px] md:text-xs font-bold border transition-all ${
                        config.audioMode === mode
                          ? "border-amber-400 bg-amber-400/15 text-amber-300"
                          : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>

                {/* Cloud TTS options */}
                {config.audioMode === "cloud_tts" && (
                  <div className="rounded-xl border border-indigo-400/25 bg-indigo-500/10 p-3 space-y-2.5">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] text-slate-300 mb-1">TTS প্রোভাইডার</label>
                        <select
                          disabled={isExporting}
                          value={config.ttsProvider}
                          onChange={(e) =>
                            handleProviderChange(
                              e.target.value as "google" | "azure" | "elevenlabs",
                            )
                          }
                          className="w-full rounded-xl border border-white/10 bg-[#0b1530] px-2.5 py-1.5 text-xs font-bold text-white"
                        >
                          <option value="google">Google Cloud TTS</option>
                          <option value="azure">Azure Neural TTS</option>
                          <option value="elevenlabs">ElevenLabs AI</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-300 mb-1">
                          কথার গতি ({config.ttsRate.toFixed(2)}x)
                        </label>
                        <input
                          type="range"
                          disabled={isExporting}
                          min={0.8}
                          max={1.3}
                          step={0.05}
                          value={config.ttsRate}
                          onChange={(e) =>
                            setConfig((p) => ({ ...p, ttsRate: Number(e.target.value) }))
                          }
                          className="w-full accent-indigo-400 mt-2"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-300 mb-1">ভয়েস</label>
                      <select
                        disabled={isExporting}
                        value={config.ttsVoiceId}
                        onChange={(e) =>
                          setConfig((p) => ({ ...p, ttsVoiceId: e.target.value }))
                        }
                        className="w-full rounded-xl border border-white/10 bg-[#0b1530] px-2.5 py-1.5 text-xs font-bold text-white"
                      >
                        {voicesForProvider.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {/* Custom Audio / Mic Recorder */}
                {config.audioMode === "custom_audio" && (
                  <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/10 p-3 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs font-bold text-white hover:bg-white/15">
                        <Upload className="h-3.5 w-3.5" />
                        অডিও ফাইল আপলোড
                        <input
                          type="file"
                          accept="audio/*"
                          disabled={isExporting}
                          className="hidden"
                          onChange={(e) => handleAttachCustomFile(e.target.files?.[0] || null)}
                        />
                      </label>

                      {!isRecordingMic ? (
                        <button
                          type="button"
                          disabled={isExporting}
                          onClick={startMicRecording}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-white hover:bg-rose-500"
                        >
                          <Mic className="h-3.5 w-3.5" />
                          মাইক্রোফোনে রেকর্ড করুন
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={stopMicRecording}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-red-500 px-3 py-2 text-xs font-black text-white animate-pulse"
                        >
                          <Square className="h-3.5 w-3.5 fill-current" />
                          থামুন ({formatSec(micSeconds)})
                        </button>
                      )}
                    </div>

                    {config.customAudioFile && (
                      <div className="space-y-1.5">
                        <p className="text-[11px] font-bold text-emerald-300 truncate">
                          সংযুক্ত অডিও: {config.customAudioFile.name}
                        </p>
                        {customAudioPreviewUrl && (
                          <audio
                            controls
                            src={customAudioPreviewUrl}
                            className="h-8 w-full"
                          />
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Background Music Track & Volume */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
                  <div className="sm:col-span-2">
                    <label className="flex items-center gap-1 text-[11px] text-slate-400 mb-1">
                      <Music className="h-3 w-3" /> ব্যাকগ্রাউন্ড মিউজিক (অটো-ডাকিং সহ)
                    </label>
                    <select
                      disabled={isExporting}
                      value={config.musicTrackUrl}
                      onChange={(e) =>
                        setConfig((p) => ({ ...p, musicTrackUrl: e.target.value }))
                      }
                      className="w-full rounded-xl border border-white/10 bg-[#0b1530] px-2.5 py-2 text-xs font-bold text-white"
                    >
                      {EXPORT_MUSIC_TRACKS.map((t) => (
                        <option key={t.id} value={t.url}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">
                      মিউজিক ভলিউম ({Math.round(config.musicVolume * 100)}%)
                    </label>
                    <input
                      type="range"
                      disabled={isExporting || !config.musicTrackUrl}
                      min={0}
                      max={1}
                      step={0.05}
                      value={config.musicVolume}
                      onChange={(e) =>
                        setConfig((p) => ({ ...p, musicVolume: Number(e.target.value) }))
                      }
                      className="w-full accent-amber-400 my-2"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Primary Export / Cancel Action */}
            <div className="flex items-center gap-3 pt-2 border-t border-white/10">
              {isExporting ? (
                <button
                  onClick={handleCancelExport}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl border border-red-400/40 bg-red-500/15 py-3 text-sm font-black text-red-200 hover:bg-red-500/25 transition-colors"
                >
                  <X className="h-4 w-4" />
                  এক্সপোর্ট বাতিল করুন
                </button>
              ) : (
                <button
                  onClick={handleStartExport}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 py-3.5 text-sm font-black text-slate-950 shadow-xl hover:brightness-105 active:scale-[0.99] transition-all"
                >
                  <Play className="h-4 w-4 fill-current" />
                  🎬 MP4 ভিডিও তৈরি করুন ({config.aspect}, {config.quality})
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useState, useEffect } from "react";
import { Video, Square, Play, Pause, Sliders, Settings, Film } from "lucide-react";
import { getStudioChromeTheme, type StudioChromeThemeId } from "../data/studioChromeThemes";

export interface LeftSidebarProps {
  chromeTheme?: StudioChromeThemeId;
  q?: any;
  isSpeaking?: boolean;
  isTimerEnabled?: boolean;
  timerDisplay?: { secs: number; total: number | null; pct: number | null };
  timerMode?: string;
  isDarkMode?: boolean;
  step?: number;
  mode?: string;
  isDraggingTimer?: boolean;
  handleTimerPointerDown?: (e: React.PointerEvent<HTMLDivElement>) => void;
  handleTimerPointerMove?: (e: React.PointerEvent<HTMLDivElement>) => void;
  handleTimerPointerUp?: (e: React.PointerEvent<HTMLDivElement>) => void;
  // Studio Quick Controls moved from FooterControlBar
  isRecording?: boolean;
  isRecordingPaused?: boolean;
  toggleRecording?: () => void;
  toggleRecordingPause?: () => void;
  showAudioSettings?: boolean;
  setShowAudioSettings?: (val: boolean) => void;
  isSettingsOpen?: boolean;
  setIsSettingsOpen?: (val: boolean) => void;
  onOpenAutoMp4?: () => void;
}

function formatRecTime(totalSecs: number): string {
  const h = Math.floor(totalSecs / 3600);
  const m = Math.floor((totalSecs % 3600) / 60);
  const s = totalSecs % 60;
  if (h > 0) {
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function LeftSidebar({
  chromeTheme,
  isRecording,
  isRecordingPaused,
  toggleRecording,
  toggleRecordingPause,
  showAudioSettings,
  setShowAudioSettings,
  isSettingsOpen,
  setIsSettingsOpen,
  onOpenAutoMp4,
}: LeftSidebarProps) {
  const theme = getStudioChromeTheme(chromeTheme);
  const [recSeconds, setRecSeconds] = useState(0);
  const originalTitleRef = React.useRef<string>("");

  // Reset recording timer & save/restore document.title when recording starts or stops
  useEffect(() => {
    if (isRecording) {
      if (!originalTitleRef.current) {
        originalTitleRef.current = document.title;
      }
    } else {
      setRecSeconds(0);
      if (originalTitleRef.current) {
        document.title = originalTitleRef.current;
        originalTitleRef.current = "";
      }
    }
    return () => {
      if (originalTitleRef.current) {
        document.title = originalTitleRef.current;
      }
    };
  }, [isRecording]);

  // Increment recording timer every second while actively recording (not paused)
  useEffect(() => {
    if (!isRecording || isRecordingPaused) return;
    const interval = setInterval(() => {
      setRecSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isRecording, isRecordingPaused]);

  // Show live recording timer in the browser tab title (keeps recorded video 100% clean)
  useEffect(() => {
    if (!isRecording) return;
    const prefix = isRecordingPaused ? "⏸" : "⏺";
    document.title = `${prefix} ${formatRecTime(recSeconds)} • DeshExam`;
  }, [isRecording, isRecordingPaused, recSeconds]);

  return (
    <div className={`hidden xl:flex w-[200px] h-full min-h-0 shrink-0 flex-col gap-2 p-2 rounded-none transition-colors duration-500 ${theme.leftSidebar} z-10`}>
      {/* Top Studio Quick Controls Bar (Record, Audio Settings, Settings) */}
      <div className="w-full flex flex-col gap-1.5 shrink-0">
        <div className="w-full flex items-center justify-between gap-1.5 p-1.5 rounded-xl bg-slate-900/75 border border-white/10 backdrop-blur-md shadow-lg">
          {/* Screen Record Button (Calm dark studio styling — no harsh red flash) */}
          <button
            onClick={toggleRecording}
            className={`flex-1 h-9 rounded-lg flex items-center justify-center transition-all ${
              isRecording
                ? "bg-white/15 hover:bg-white/25 text-white border border-white/25 shadow-sm"
                : "bg-white/[0.06] hover:bg-white/15 text-slate-200 hover:text-white"
            }`}
            title={isRecording ? "Stop Recording" : "Start Recording"}
          >
            {isRecording ? (
              <Square className="w-3.5 h-3.5 fill-current" />
            ) : (
              <Video className="w-4 h-4" />
            )}
          </button>

          {/* Pause/Resume Recording (only visible while recording) */}
          {isRecording && toggleRecordingPause && (
            <button
              onClick={toggleRecordingPause}
              className={`flex-1 h-9 rounded-lg flex items-center justify-center transition-all ${
                isRecordingPaused
                  ? "bg-white/20 text-white border border-white/25 shadow-sm"
                  : "bg-white/[0.06] hover:bg-white/15 text-slate-200 hover:text-white"
              }`}
              title={isRecordingPaused ? "Resume Recording" : "Pause Recording"}
            >
              {isRecordingPaused ? (
                <Play className="w-3.5 h-3.5 fill-current" />
              ) : (
                <Pause className="w-3.5 h-3.5 fill-current" />
              )}
            </button>
          )}

          {/* Advanced Audio Settings Button */}
          <button
            onClick={() => setShowAudioSettings?.(!showAudioSettings)}
            className={`flex-1 h-9 rounded-lg flex items-center justify-center transition-all ${
              showAudioSettings
                ? "bg-blue-500/30 text-blue-200 border border-blue-400/50 shadow-sm"
                : "bg-white/[0.06] hover:bg-white/15 text-slate-200 hover:text-white"
            }`}
            title="Advanced Audio Settings"
          >
            <Sliders className="w-4 h-4" />
          </button>

          {/* Display Settings Button */}
          <button
            onClick={() => setIsSettingsOpen?.(!isSettingsOpen)}
            className={`flex-1 h-9 rounded-lg flex items-center justify-center transition-all ${
              isSettingsOpen
                ? "bg-cyan-500/30 text-cyan-200 border border-cyan-400/50 shadow-sm"
                : "bg-white/[0.06] hover:bg-white/15 text-slate-200 hover:text-white"
            }`}
            title="Display Settings"
          >
            <Settings
              className={`w-4 h-4 transition-transform duration-500 ${
                isSettingsOpen ? "rotate-90" : ""
              }`}
            />
          </button>
        </div>

        {onOpenAutoMp4 && (
          <button
            onClick={onOpenAutoMp4}
            className="w-full h-9 px-2.5 rounded-xl bg-gradient-to-r from-amber-400/20 to-yellow-500/15 hover:from-amber-400/30 hover:to-yellow-500/25 border border-amber-400/35 text-amber-200 text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all shadow-md"
            title="স্ক্রিন রেকর্ডিং ছাড়াই সরাসরি MP4 ভিডিও বানান"
          >
            <Film className="w-3.5 h-3.5 text-amber-300" />
            অটো MP4 ভিডিও
          </button>
        )}
      </div>

      {/* Clean reserved space for future planned studio widgets */}
      <div className="flex-1 min-h-0" />
    </div>
  );
}

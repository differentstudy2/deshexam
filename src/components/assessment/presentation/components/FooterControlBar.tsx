"use client";

import React from "react";
import { X, ChevronLeft, ChevronRight, Play, Pause, Settings, Pen, Focus, MousePointer2, Maximize, Minimize, LayoutGrid, Sun, Moon, Square, Presentation, Music, Keyboard, Printer, Globe, ImageDown, FileDown, Video, Sliders, Camera, Film, Zap } from "lucide-react";
import { toBanglaNumber } from "../data/localeMaps";
import { getStudioChromeTheme } from "../data/studioChromeThemes";

export function FooterControlBar({
  chromeTheme,
  isCursorHighlightActive,
  setIsCursorHighlightActive,
  isSpotlightActive,
  setIsSpotlightActive,
  L,
  activeSlideBtnRef,
  answeredSlidesRef,
  currentSlide,
  downloadPdf,
  expFontScale,
  handleReadAloud,
  handleSaveAsImage,
  isAutoPlayReadAloud,
  isDarkMode,
  isFullscreen,
  isGeneratingPdf,
  isLofiEnabled,
  isNavigatorOpen,
  isPenActive,
  isRecording,
  isRecordingPaused,
  isSavingImage,
  isSettingsOpen,
  isShortcutsOpen,
  isSpeaking,
  isWebcamActive,
  isWhiteboardMode,
  mode,
  optFontScale,
  q,
  qFontScale,
  questions,
  setCurrentSlide,
  setIsAutoPlayReadAloud,
  setIsDarkMode,
  setIsLofiEnabled,
  setIsNavigatorOpen,
  setIsPenActive,
  setIsSettingsOpen,
  setIsShortcutsOpen,
  setIsSpeaking,
  setIsWhiteboardMode,
  setSelectedOption,
  setShowAudioSettings,
  setStep,
  setTimerSeconds,
  setUiLang,
  showAudioSettings,
  step,
  toggleFullscreen,
  toggleRecording,
  toggleRecordingPause,
  toggleWebcam,
  uiLang,
  user,
  onOpenAutoMp4,
  isLowLagMode,
  setIsLowLagMode,
}: any) {
  const theme = getStudioChromeTheme(chromeTheme);
  return (
    <>
          {/* Desktop Footer */}
          <div
            className={`group/footer hidden md:flex shrink-0 ${theme.bottomBar} py-2 px-2 md:pl-12 md:pr-8 justify-between items-center w-full z-30 relative transition-colors duration-500 overflow-visible`}
            style={{
              boxShadow: theme.bottomShadow,
            }}
          >
            {/* Broadcast / Recording Mode Lower-Third Ticker (visible while recording, hides on hover to reveal controls) */}
            {isRecording && (
              <div className="absolute inset-0 z-10 flex items-center justify-center px-6 bg-slate-950/90 backdrop-blur-md transition-all duration-300 opacity-100 group-hover/footer:opacity-0 group-hover/footer:pointer-events-none">
                <div className="flex items-center gap-3 max-w-full overflow-hidden">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-600/20 border border-red-500/50 text-red-400 text-xs font-black tracking-wider uppercase shrink-0">
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                    REC
                  </span>
                  <p className="text-sm md:text-base font-bold tracking-wide text-slate-100 truncate">
                    © DeshExam.app • ফ্রি মক টেস্ট ও PDF লিংক ডেসক্রিপশনে • Subscribe 🔔
                  </p>
                </div>
              </div>
            )}

            <div
              className={`hidden md:flex items-center text-indigo-200/80 dark:text-indigo-300/70 font-semibold text-sm md:text-lg whitespace-nowrap mr-2 md:mr-4 transition-opacity duration-300 ${isRecording ? "opacity-0 group-hover/footer:opacity-100" : "opacity-100"}`}
            >
              © DeshExam.app
            </div>

            <div
              className={`flex items-center gap-2 md:gap-4 lg:gap-8 ml-auto w-full md:w-auto justify-center md:justify-end transition-all duration-300 ${isRecording ? "opacity-0 pointer-events-none group-hover/footer:opacity-100 group-hover/footer:pointer-events-auto" : "opacity-100"}`}
            >
              <div className="flex items-center gap-2 md:gap-4">
                {/* Read Aloud Toggle Button (Footer) */}
                <button
                  onClick={() => {
                    if (isAutoPlayReadAloud || isSpeaking) {
                      setIsAutoPlayReadAloud(false);
                      window.speechSynthesis.cancel();
                      setIsSpeaking(false);
                    } else {
                      setIsAutoPlayReadAloud(true);
                      // If not on step 0, manually start reading so user gets immediate feedback
                      if (step !== 0) handleReadAloud(true);
                    }
                  }}
                  className={`p-2 md:p-3 rounded-full transition-all shrink-0 ${isAutoPlayReadAloud || isSpeaking ? "bg-white/20 text-white shadow-sm" : "hover:bg-white/10 text-white/80 hover:text-white"}`}
                  title={
                    isAutoPlayReadAloud || isSpeaking
                      ? "Stop Auto Read (R)"
                      : "Start Auto Read (R)"
                  }
                >
                  {isAutoPlayReadAloud || isSpeaking ? (
                    <Pause className="w-5 h-5 md:w-6 md:h-6 fill-current" />
                  ) : (
                    <Play className="w-5 h-5 md:w-6 md:h-6 fill-current" />
                  )}
                </button>

                {/* Dark Mode Toggle Button */}
                <button
                  onClick={() => setIsDarkMode(!isDarkMode)}
                  className="p-2 md:p-3 rounded-full transition-all hover:bg-white/10 text-white/80 hover:text-white shrink-0"
                  title="Toggle Dark Mode (Shift+N)"
                >
                  {isDarkMode ? (
                    <Sun className="w-5 h-5 md:w-6 md:h-6" />
                  ) : (
                    <Moon className="w-5 h-5 md:w-6 md:h-6" />
                  )}
                </button>

                {/* Language Toggle Button */}
                <button
                  onClick={() => setUiLang((l: any) => (l === "bn" ? "en" : "bn"))}
                  className="p-2 md:p-3 rounded-full transition-all hover:bg-white/10 text-white/80 hover:text-white shrink-0 flex items-center justify-center relative"
                  title="Toggle Language (বাং/EN)"
                >
                  <Globe className="w-5 h-5 md:w-6 md:h-6 opacity-100" />
                  <span className="absolute text-[10px] md:text-xs font-black tracking-widest uppercase">
                    {uiLang === "bn" ? "বাং" : "EN"}
                  </span>
                </button>
                {/* Fullscreen Toggle Button */}
                <button
                  onClick={toggleFullscreen}
                  className="p-2 md:p-3 rounded-full transition-all hover:bg-white/10 text-white/80 hover:text-white shrink-0"
                  title="Toggle Fullscreen (F11)"
                >
                  {isFullscreen ? (
                    <Minimize className="w-5 h-5 md:w-6 md:h-6" />
                  ) : (
                    <Maximize className="w-5 h-5 md:w-6 md:h-6" />
                  )}
                </button>

                {/* Print Button */}
                <button
                  onClick={() => window.print()}
                  className="hidden md:block p-2 md:p-3 rounded-full transition-all hover:bg-white/10 text-white/80 hover:text-white shrink-0"
                  title="Print Slides (Ctrl+P)"
                >
                  <Printer className="w-5 h-5 md:w-6 md:h-6" />
                </button>

                {/* Save as Image Button */}
                <button
                  onClick={handleSaveAsImage}
                  disabled={isSavingImage}
                  className={`hidden md:block p-2 md:p-3 rounded-full transition-all shrink-0 ${isSavingImage
                    ? "bg-white/30 text-white cursor-wait"
                    : "hover:bg-white/10 text-white/80 hover:text-white"
                    }`}
                  title="Save Slide as Image"
                >
                  {isSavingImage ? (
                    <span className="w-5 h-5 md:w-6 md:h-6 flex items-center justify-center">
                      <svg
                        className="animate-spin"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <circle
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="white"
                          strokeWidth="3"
                          strokeDasharray="31.4"
                          strokeDashoffset="10"
                        />
                      </svg>
                    </span>
                  ) : (
                    <ImageDown className="w-5 h-5 md:w-6 md:h-6" />
                  )}
                </button>

                {/* Download PDF Button */}
                <button
                  onClick={downloadPdf}
                  disabled={isGeneratingPdf}
                  className={`hidden md:block p-2 md:p-3 rounded-full transition-all shrink-0 ${isGeneratingPdf
                    ? "bg-white/30 text-white cursor-wait"
                    : "hover:bg-white/10 text-white/80 hover:text-white"
                    }`}
                  title="Download Presentation as PDF"
                >
                  {isGeneratingPdf ? (
                    <span className="w-5 h-5 md:w-6 md:h-6 flex items-center justify-center">
                      <svg
                        className="animate-spin"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <circle
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="white"
                          strokeWidth="3"
                          strokeDasharray="31.4"
                          strokeDashoffset="10"
                        />
                      </svg>
                    </span>
                  ) : (
                    <FileDown className="w-5 h-5 md:w-6 md:h-6" />
                  )}
                </button>

                {/* Screen Record Pause Button (shown in LeftSidebar on xl+) */}
                {isRecording && (
                  <button
                    onClick={toggleRecordingPause}
                    className={`hidden md:block xl:hidden p-2 md:p-3 rounded-full transition-all shrink-0 ${isRecordingPaused
                      ? "bg-yellow-500 text-white shadow-md ring-2 ring-yellow-300"
                      : "hover:bg-white/10 text-white/80 hover:text-white"
                      }`}
                    title={
                      isRecordingPaused ? "Resume Recording" : "Pause Recording"
                    }
                  >
                    {isRecordingPaused ? (
                      <Play className="w-5 h-5 md:w-6 md:h-6 fill-current" />
                    ) : (
                      <Pause className="w-5 h-5 md:w-6 md:h-6 fill-current" />
                    )}
                  </button>
                )}

                {/* Smooth Low-Lag Performance Mode Toggle */}
                {typeof setIsLowLagMode === "function" && (
                  <button
                    onClick={() => setIsLowLagMode(!isLowLagMode)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-bold border transition-all shrink-0 ${
                      isLowLagMode
                        ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                        : "border-white/15 bg-white/5 text-white/75 hover:bg-white/15 hover:text-white"
                    }`}
                    title="স্মুথ রেকর্ডিং মোড (ল্যাগ কমাতে blur ও ভারী ইফেক্ট বন্ধ রাখে)"
                  >
                    <Zap className="w-3.5 h-3.5 text-emerald-300" />
                    <span className="hidden md:inline">স্মুথ</span>
                  </button>
                )}

                {/* Auto MP4 Export Button (Always visible on all screen sizes) */}
                {onOpenAutoMp4 && (
                  <button
                    onClick={onOpenAutoMp4}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 md:px-3 md:py-2 rounded-full bg-gradient-to-r from-amber-400/20 to-yellow-500/20 hover:from-amber-400/35 hover:to-yellow-500/35 border border-amber-400/40 text-amber-200 text-xs font-extrabold transition-all shrink-0 shadow-sm"
                    title="স্ক্রিন রেকর্ডিং ছাড়াই সরাসরি অটো MP4 ভিডিও বানান"
                  >
                    <Film className="w-4 h-4 text-amber-300" />
                    <span className="hidden sm:inline">অটো MP4</span>
                  </button>
                )}

                {/* Screen Record Button (moved to LeftSidebar top on xl+) */}
                <button
                  onClick={toggleRecording}
                  className={`hidden md:block xl:hidden p-2 md:p-3 rounded-full transition-all shrink-0 ${isRecording
                    ? "bg-red-500 text-white shadow-md animate-pulse ring-2 ring-red-300"
                    : "hover:bg-white/10 text-white/80 hover:text-white"
                    }`}
                  title={isRecording ? "Stop Recording" : "Start Recording"}
                >
                  {isRecording ? (
                    <Square className="w-5 h-5 md:w-6 md:h-6 fill-current" />
                  ) : (
                    <Video className="w-5 h-5 md:w-6 md:h-6" />
                  )}
                </button>

                {/* Audio Settings Button (moved to LeftSidebar top on xl+) */}
                <button
                  onClick={() => setShowAudioSettings(!showAudioSettings)}
                  className={`xl:hidden p-2 md:p-3 rounded-full transition-all shrink-0 ${showAudioSettings
                    ? "bg-blue-500 text-white shadow-md ring-2 ring-blue-300"
                    : "hover:bg-white/10 text-white/80 hover:text-white"
                    }`}
                  title="Advanced Audio Settings"
                >
                  <Sliders className="w-5 h-5 md:w-6 md:h-6" />
                </button>

                {/* Whiteboard Toggle Button */}
                <button
                  onClick={() => setIsWhiteboardMode(!isWhiteboardMode)}
                  className={`hidden md:block p-2 md:p-3 rounded-full transition-all shrink-0 ${isWhiteboardMode ? "bg-white/20 text-white shadow-sm" : "hover:bg-white/10 text-white/80 hover:text-white"}`}
                  title="Toggle Whiteboard Mode (Shift+W)"
                >
                  <Presentation className="w-5 h-5 md:w-6 md:h-6" />
                </button>

                {/* Keyboard Shortcuts Toggle Button */}
                <div className="relative shrink-0 hidden md:block">
                  <button
                    onClick={() => setIsShortcutsOpen(!isShortcutsOpen)}
                    className={`p-2 md:p-3 rounded-full transition-all ${isShortcutsOpen ? "bg-white/20 text-white shadow-sm" : "hover:bg-white/10 text-white/80 hover:text-white"}`}
                    title="Keyboard Shortcuts (Shift+?)"
                  >
                    <Keyboard className="w-5 h-5 md:w-6 md:h-6" />
                  </button>

                  {isShortcutsOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-[60]"
                        onClick={() => setIsShortcutsOpen(false)}
                      ></div>
                      <div className="fixed bottom-[80px] left-1/2 -translate-x-1/2 md:absolute md:bottom-full md:left-auto md:right-0 md:translate-x-0 md:mb-4 bg-white dark:bg-gray-900 !bg-opacity-100 !opacity-100 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-[0_20px_40px_-15px_rgba(0,0,0,0.3)] p-5 w-[90vw] sm:w-[400px] z-[70] animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[70vh] md:max-h-[60vh]">
                        <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-100 dark:border-gray-800 shrink-0">
                          <h3 className="font-bold text-gray-800 dark:text-gray-200 text-lg flex items-center gap-2">
                            <Keyboard className="w-5 h-5 text-gray-500 dark:text-gray-400" />{" "}
                            Keyboard Shortcuts
                          </h3>
                          <button
                            onClick={() => setIsShortcutsOpen(false)}
                            className="p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                        <div className="space-y-3 overflow-y-auto overscroll-contain custom-scrollbar pr-2 pb-2 text-sm text-gray-700 dark:text-gray-300">
                          <div className="flex justify-between items-center border-b border-gray-50 dark:border-gray-800 pb-2">
                            <span className="font-medium">
                              Toggle Shortcuts
                            </span>
                            <kbd className="bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 px-2 py-0.5 rounded font-mono text-xs shadow-sm">
                              Shift + ?
                            </kbd>
                          </div>
                          <div className="flex justify-between items-center border-b border-gray-50 dark:border-gray-800 pb-2">
                            <span className="font-medium">Next / Previous</span>
                            <kbd className="bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 px-2 py-0.5 rounded font-mono text-xs shadow-sm">
                              ← / →
                            </kbd>
                          </div>
                          <div className="flex justify-between items-center border-b border-gray-50 dark:border-gray-800 pb-2">
                            <span className="font-medium">
                              Select Option A-E
                            </span>
                            <kbd className="bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 px-2 py-0.5 rounded font-mono text-xs shadow-sm">
                              A - E
                            </kbd>
                          </div>
                          <div className="flex justify-between items-center border-b border-gray-50 dark:border-gray-800 pb-2">
                            <span className="font-medium">Read Aloud</span>
                            <kbd className="bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 px-2 py-0.5 rounded font-mono text-xs shadow-sm">
                              Shift + R
                            </kbd>
                          </div>
                          <div className="flex justify-between items-center border-b border-gray-50 dark:border-gray-800 pb-2">
                            <span className="font-medium">
                              Auto-Play Read Aloud
                            </span>
                            <kbd className="bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 px-2 py-0.5 rounded font-mono text-xs shadow-sm">
                              Shift + A
                            </kbd>
                          </div>
                          <div className="flex justify-between items-center border-b border-gray-50 dark:border-gray-800 pb-2">
                            <span className="font-medium">Toggle Timer</span>
                            <kbd className="bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 px-2 py-0.5 rounded font-mono text-xs shadow-sm">
                              T
                            </kbd>
                          </div>
                          <div className="flex justify-between items-center border-b border-gray-50 dark:border-gray-800 pb-2">
                            <span className="font-medium">
                              Toggle Dark Mode
                            </span>
                            <kbd className="bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 px-2 py-0.5 rounded font-mono text-xs shadow-sm">
                              Shift + N
                            </kbd>
                          </div>
                          <div className="flex justify-between items-center border-b border-gray-50 dark:border-gray-800 pb-2">
                            <span className="font-medium">
                              Toggle Fullscreen
                            </span>
                            <kbd className="bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 px-2 py-0.5 rounded font-mono text-xs shadow-sm">
                              F11
                            </kbd>
                          </div>
                          <div className="flex justify-between items-center border-b border-gray-50 dark:border-gray-800 pb-2">
                            <span className="font-medium">Toggle Settings</span>
                            <kbd className="bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 px-2 py-0.5 rounded font-mono text-xs shadow-sm">
                              S
                            </kbd>
                          </div>
                          <div className="flex justify-between items-center border-b border-gray-50 dark:border-gray-800 pb-2">
                            <span className="font-medium">
                              Toggle Spotlight
                            </span>
                            <kbd className="bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 px-2 py-0.5 rounded font-mono text-xs shadow-sm">
                              Shift + F
                            </kbd>
                          </div>
                          <div className="flex justify-between items-center border-b border-gray-50 dark:border-gray-800 pb-2">
                            <span className="font-medium">Whiteboard Mode</span>
                            <kbd className="bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 px-2 py-0.5 rounded font-mono text-xs shadow-sm">
                              Shift + W
                            </kbd>
                          </div>
                          <div className="flex justify-between items-center border-b border-gray-50 dark:border-gray-800 pb-2">
                            <span className="font-medium">Toggle Pen Tool</span>
                            <kbd className="bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 px-2 py-0.5 rounded font-mono text-xs shadow-sm">
                              Shift + D
                            </kbd>
                          </div>
                          <div className="flex justify-between items-center border-b border-gray-50 dark:border-gray-800 pb-2">
                            <span className="font-medium">
                              Show Explanation
                            </span>
                            <kbd className="bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 px-2 py-0.5 rounded font-mono text-xs shadow-sm">
                              Shift + X
                            </kbd>
                          </div>
                          <div className="flex justify-between items-center border-b border-gray-50 dark:border-gray-800 pb-2">
                            <span className="font-medium">
                              Show Option Explanations
                            </span>
                            <kbd className="bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 px-2 py-0.5 rounded font-mono text-xs shadow-sm">
                              Shift + O
                            </kbd>
                          </div>
                          <div className="flex justify-between items-center border-b border-gray-50 dark:border-gray-800 pb-2">
                            <span className="font-medium">
                              Presentation Mode
                            </span>
                            <kbd className="bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 px-2 py-0.5 rounded font-mono text-xs shadow-sm">
                              M
                            </kbd>
                          </div>
                          <div className="flex justify-between items-center border-b border-gray-50 dark:border-gray-800 pb-2">
                            <span className="font-medium">
                              Question Font Size
                            </span>
                            <kbd className="bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 px-2 py-0.5 rounded font-mono text-xs shadow-sm">
                              Q / W
                            </kbd>
                          </div>
                          <div className="flex justify-between items-center border-b border-gray-50 dark:border-gray-800 pb-2">
                            <span className="font-medium">
                              Options Font Size
                            </span>
                            <kbd className="bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 px-2 py-0.5 rounded font-mono text-xs shadow-sm">
                              O / P
                            </kbd>
                          </div>
                          <div className="flex justify-between items-center border-b border-gray-50 dark:border-gray-800 pb-2">
                            <span className="font-medium">
                              Explanation Font Size
                            </span>
                            <kbd className="bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 px-2 py-0.5 rounded font-mono text-xs shadow-sm">
                              [ / ]
                            </kbd>
                          </div>
                          <div className="flex justify-between items-center border-b border-gray-50 dark:border-gray-800 pb-2">
                            <span className="font-medium">Options Layout</span>
                            <kbd className="bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 px-2 py-0.5 rounded font-mono text-xs shadow-sm">
                              L / G
                            </kbd>
                          </div>
                          <div className="flex justify-between items-center pb-2">
                            <span className="font-medium">Clear Canvas</span>
                            <kbd className="bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 px-2 py-0.5 rounded font-mono text-xs shadow-sm">
                              Shift + C
                            </kbd>
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Settings Dropdown (moved to LeftSidebar top on xl+) */}
                <div className="relative shrink-0 xl:hidden">
                  <button
                    onClick={() => setIsSettingsOpen(!isSettingsOpen)}
                    className={`p-2 md:p-3 rounded-full transition-all duration-300 ${isSettingsOpen ? "bg-white/20 text-white shadow-md scale-105" : "hover:bg-white/10 text-white/80 hover:text-white"}`}
                    title="Display Settings"
                  >
                    <Settings
                      className={`w-5 h-5 md:w-6 md:h-6 transition-transform duration-500 ${isSettingsOpen ? "rotate-90" : ""}`}
                    />
                  </button>
                </div>
              </div>

              {/* Music Toggle Button */}
              <button
                onClick={() => setIsLofiEnabled(!isLofiEnabled)}
                className={`hidden md:block p-2 md:p-3 rounded-full transition-all shrink-0 ${isLofiEnabled ? "bg-indigo-500 text-white shadow-sm ring-2 ring-indigo-300" : "hover:bg-white/10 text-white/80 hover:text-white"}`}
                title="Toggle Background Music (V)"
              >
                <Music className="w-5 h-5 md:w-6 md:h-6" />
              </button>
            </div>
          </div>

          {/* Mobile Bottom Tab Bar */}
          <div className="md:hidden shrink-0 w-full bg-[#155ab2] dark:bg-[#0f4082] border-t border-white/10 flex items-center justify-around px-2 py-2.5 shadow-[0_-8px_30px_rgba(0,0,0,0.15)] z-30 relative">
            {/* 1. Theme */}
            <button
              className="p-2 text-white/80 active:text-white active:scale-95 transition-transform"
              onClick={() => setIsDarkMode(!isDarkMode)}
            >
              {isDarkMode ? (
                <Sun className="w-5 h-5" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </button>
            {/* 2. Language */}
            <button
              className="p-2 text-white/80 active:text-white active:scale-95 transition-transform"
              onClick={() => setUiLang((l: any) => (l === "bn" ? "en" : "bn"))}
            >
              <Globe className="w-5 h-5" />
            </button>
            {/* 3. Audio / Read Aloud */}
            <button
              className={`p-2 active:scale-95 transition-transform ${isAutoPlayReadAloud || isSpeaking ? "text-blue-300" : "text-white/80 active:text-white"}`}
              onClick={() => {
                if (isAutoPlayReadAloud || isSpeaking) {
                  setIsAutoPlayReadAloud(false);
                  window.speechSynthesis.cancel();
                  setIsSpeaking(false);
                } else {
                  setIsAutoPlayReadAloud(true);
                  if (step !== 0) handleReadAloud(true);
                }
              }}
            >
              {isAutoPlayReadAloud || isSpeaking ? (
                <Pause className="w-5 h-5 fill-current" />
              ) : (
                <Play className="w-5 h-5 fill-current" />
              )}
            </button>
            {/* Whiteboard Mode */}
            <button
              className={`p-2 active:scale-95 transition-transform ${isWhiteboardMode ? "text-blue-300" : "text-white/80 active:text-white"}`}
              onClick={() => setIsWhiteboardMode(!isWhiteboardMode)}
            >
              <Presentation className="w-5 h-5" />
            </button>
            {/* Background Music */}
            <button
              className={`p-2 active:scale-95 transition-transform ${isLofiEnabled ? "text-blue-300" : "text-white/80 active:text-white"}`}
              onClick={() => setIsLofiEnabled(!isLofiEnabled)}
            >
              <Music className="w-5 h-5" />
            </button>
            {/* Save as Image */}
            <button
              className={`p-2 active:scale-95 transition-transform ${isSavingImage ? "text-blue-300 animate-pulse" : "text-white/80 active:text-white"}`}
              onClick={handleSaveAsImage}
              disabled={isSavingImage}
            >
              {isSavingImage ? (
                <span className="w-5 h-5 flex items-center justify-center">
                  <svg
                    className="animate-spin w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeDasharray="31.4"
                      strokeDashoffset="10"
                    />
                  </svg>
                </span>
              ) : (
                <ImageDown className="w-5 h-5" />
              )}
            </button>
            {/* 4. Advance Settings */}
            <button
              className={`p-2 active:scale-95 transition-transform ${showAudioSettings ? "text-blue-300" : "text-white/80 active:text-white"}`}
              onClick={() => setShowAudioSettings(!showAudioSettings)}
            >
              <Sliders className="w-5 h-5" />
            </button>
            {/* 5. Fullscreen */}
            <button
              className="p-2 text-white/80 active:text-white active:scale-95 transition-transform"
              onClick={toggleFullscreen}
            >
              {isFullscreen ? (
                <Minimize className="w-5 h-5" />
              ) : (
                <Maximize className="w-5 h-5" />
              )}
            </button>
            {/* 6. Settings */}
            <button
              className={`p-2 active:scale-95 transition-transform ${isSettingsOpen ? "text-blue-300" : "text-white/80 active:text-white"}`}
              onClick={() => setIsSettingsOpen(!isSettingsOpen)}
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>

          {/* Dynamic Responsive Font Styles */}
          <style
            dangerouslySetInnerHTML={{
              __html: `
                        .responsive-fonts {
                            --base-q-size: ${24 * qFontScale}px;
                            --q-size: var(--base-q-size);
                            --base-opt-size: ${16 * optFontScale}px;
                            --opt-size: var(--base-opt-size);
                            --exp-size: ${15 * expFontScale}px;
                        }
                        @media (min-width: 768px) {
                            .responsive-fonts {
                                --base-q-size: ${32 * qFontScale}px;
                                --q-size: var(--base-q-size);
                                --base-opt-size: ${20 * optFontScale}px;
                                --opt-size: var(--base-opt-size);
                                --exp-size: ${18 * expFontScale}px;
                            }
                        }
                        @media (min-width: 1024px) {
                            .responsive-fonts {
                                --base-q-size: ${42 * qFontScale}px;
                                --q-size: var(--base-q-size);
                                --base-opt-size: ${30 * optFontScale}px;
                                --opt-size: var(--base-opt-size);
                                --exp-size: ${24 * expFontScale}px;
                            }
                        }
                    `,
            }}
          />

    </>
  );
}

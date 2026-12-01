"use client";

import React from "react";
import { X, ChevronLeft, Play, Settings, Clock, Pen, Trash2, Focus, Highlighter, MousePointer2, LayoutGrid, Sun, Eraser, Square, Circle, ArrowUpRight, Type, ZoomIn, Volume2, VolumeX, MonitorPlay, Lightbulb, MessageCircle, Stamp, Music, Printer, Sparkles, ImageDown, Video, Sliders, List } from "lucide-react";
import { MUSIC_OPTIONS, VIDEO_OPTIONS } from "../data/mediaOptions";
import { STUDIO_CHROME_THEME_LIST, type StudioChromeThemeId } from "../data/studioChromeThemes";
import type { TransitionType } from "../types";

export function SettingsDrawer({
  chromeTheme,
  setChromeTheme,
  isCursorHighlightActive,
  setIsCursorHighlightActive,
  isSpotlightActive,
  setIsSpotlightActive,
  L,
  animSpeed,
  autoChangeDelay,
  bgBlur,
  bgOpacity,
  bgTheme,
  canUsePremium,
  celebrationDuration,
  clearCanvas,
  countdownTotal,
  customBgColor,
  downloadAllSlides,
  drawingTool,
  expFontScale,
  fontFamily,
  handleThemeChange,
  headerScale,
  headerTitleAlign,
  headerTitleScale,
  isAutoChangeQuestion,
  isAutoPlayReadAloud,
  isCelebrationEnabled,
  isCelebrationSoundEnabled,
  isExpEnabled,
  isLofiEnabled,
  isMicDuckingEnabled,
  isOptionExpEnabled,
  isPenActive,
  isPrintAsList,
  isPrintBothVersions,
  isPrintWithAnswers,
  isSettingsOpen,
  isTimerEnabled,
  isUserSpeaking,
  lofiAudioRef,
  lowCutFreq,
  mode,
  musicAutoDucking,
  musicDuckRatio,
  musicIdleRatio,
  musicVolume,
  noiseGateThreshold,
  optBgColor,
  optFontScale,
  optTextColor,
  optionsLayout,
  penColor,
  penSize,
  qBgColor,
  qFontScale,
  qTextColor,
  recordingQuality,
  saveWithCorrectOption,
  selectedMusic,
  selectedVideo,
  setAnimSpeed,
  setAutoChangeDelay,
  setBgBlur,
  setBgOpacity,
  setCelebrationDuration,
  setCountdownTotal,
  setCustomBgColor,
  setDownloadAllSlides,
  setDrawingTool,
  setExpFontScale,
  setFontFamily,
  setHeaderScale,
  setHeaderTitleAlign,
  setHeaderTitleScale,
  setIsAutoChangeQuestion,
  setIsAutoPlayReadAloud,
  setIsCelebrationEnabled,
  setIsCelebrationSoundEnabled,
  setIsExpEnabled,
  setIsLofiEnabled,
  setIsMicDuckingEnabled,
  setIsOptionExpEnabled,
  setIsPenActive,
  setIsPrintAsList,
  setIsPrintBothVersions,
  setIsPrintWithAnswers,
  setIsSettingsOpen,
  setIsTimerEnabled,
  setLowCutFreq,
  setMode,
  setMusicAutoDucking,
  setMusicDuckRatio,
  setMusicIdleRatio,
  setMusicVolume,
  setNoiseGateThreshold,
  setOptBgColor,
  setOptFontScale,
  setOptTextColor,
  setOptionsLayout,
  setPenColor,
  setPenSize,
  setQBgColor,
  setQFontScale,
  setQTextColor,
  setRecordingQuality,
  setSaveWithCorrectOption,
  setSelectedMusic,
  setSelectedVideo,
  setShowAudioSettings,
  setShowHeader,
  setShowLogo,
  setTimerMode,
  setTransitionType,
  setTrebleBoost,
  setUseCompressor,
  setVideoOpacity,
  setWmOpacity,
  setWmSize,
  setWmSpacing,
  setWmText,
  setWmVisible,
  showAudioSettings,
  showHeader,
  showLogo,
  step,
  timerMode,
  transitionType,
  trebleBoost,
  useCompressor,
  videoOpacity,
  wmOpacity,
  wmSize,
  wmSpacing,
  wmText,
  wmVisible,
}: any) {
  return (
    <>
      {isSettingsOpen && (
        <>
          <div
            className="fixed inset-0 z-[100000]"
            onClick={() => setIsSettingsOpen(false)}
          ></div>
          <div className="fixed bottom-[90px] left-1/2 -translate-x-1/2 md:fixed md:bottom-[70px] md:left-auto md:right-4 md:translate-x-0 md:mb-0 bg-white/95 dark:bg-gray-950/95 backdrop-blur-xl border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl p-5 md:p-6 w-[92vw] sm:w-[350px] z-[100001] animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[75vh] md:max-h-[65vh]">
            <div className="flex justify-between items-center mb-2 pb-2 border-b border-gray-100 dark:border-gray-800/60 shrink-0">
              <h3 className="font-bold text-gray-800 dark:text-gray-200 text-lg flex items-center gap-2">
                <Settings className="w-5 h-5 text-indigo-500" /> Settings
              </h3>
              <button
                onClick={() => setIsSettingsOpen(false)}
                className="p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto overscroll-contain custom-scrollbar pr-2 pb-2 flex-1 min-h-0 space-y-3">
              {/* Studio Frame Theme (Top Bar, Bottom Bar & Sidebars) */}
              {setChromeTheme && (
                <div className="pb-2.5 border-b border-gray-100 dark:border-gray-800/60">
                  <div className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 flex justify-between items-center">
                    <span className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-blue-500" />
                      Studio Frame Theme
                    </span>
                    <span className="text-[10px] font-semibold text-gray-400">
                      Top • Bottom • Sidebars
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {STUDIO_CHROME_THEME_LIST.map((t) => {
                      const active = (chromeTheme || "obsidian-blue") === t.id;
                      return (
                        <button
                          key={t.id}
                          onClick={() => setChromeTheme(t.id as StudioChromeThemeId)}
                          className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border text-center transition-all ${
                            active
                              ? `${t.accentRing} ring-2 bg-gray-100 dark:bg-gray-800/90 shadow-md`
                              : "border-gray-200 dark:border-gray-800 hover:border-gray-400 dark:hover:border-gray-600 bg-gray-50/70 dark:bg-gray-900/50"
                          }`}
                        >
                          <div
                            className="w-full h-7 rounded-lg border border-white/15 shadow-inner"
                            style={{ background: t.swatch }}
                          />
                          <span className="text-[11px] font-bold text-gray-800 dark:text-gray-100 leading-tight">
                            {t.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="pb-2 border-b border-gray-100 dark:border-gray-800/60 last:border-0 last:pb-0">
                <div className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 flex justify-between items-center">
                  <span className="flex items-center gap-2">
                    <MonitorPlay className="w-4 h-4 text-indigo-500" />{" "}
                    Presentation Mode
                  </span>
                </div>
                <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
                  <button
                    onClick={() => setMode("test")}
                    className={`flex-1 py-1.5 text-sm font-bold rounded-lg transition-colors ${mode === "test" ? "bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm" : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"}`}
                  >
                    Test Mode
                  </button>
                  <button
                    onClick={() => setMode("read")}
                    className={`flex-1 py-1.5 text-sm font-bold rounded-lg transition-colors ${mode === "read" ? "bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm" : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"}`}
                  >
                    Read Mode
                  </button>
                </div>
              </div>

              <div className="pb-2 border-b border-gray-100 dark:border-gray-800/60 last:border-0 last:pb-0">
                <div className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 flex justify-between items-center">
                  <span className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-500" /> Celebration
                    Settings
                  </span>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-500 dark:text-gray-400">
                      Enable Celebration
                    </span>
                    <button
                      onClick={() =>
                        setIsCelebrationEnabled(!isCelebrationEnabled)
                      }
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 focus:outline-none shadow-inner ${isCelebrationEnabled ? "bg-indigo-500" : "bg-gray-200 dark:bg-gray-700"}`}
                    >
                      <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform duration-300 ${isCelebrationEnabled ? "translate-x-5" : "translate-x-1"}`}
                      />
                    </button>
                  </div>
                  {isCelebrationEnabled && (
                    <>
                      <div className="flex items-center justify-between mt-2 pl-4 md:pl-6">
                        <span className="text-xs font-bold text-gray-500 dark:text-gray-400">
                          Celebration Sound
                        </span>
                        <button
                          onClick={() =>
                            setIsCelebrationSoundEnabled(
                              !isCelebrationSoundEnabled,
                            )
                          }
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 focus:outline-none shadow-inner ${isCelebrationSoundEnabled ? "bg-indigo-500" : "bg-gray-200 dark:bg-gray-700"}`}
                        >
                          <span
                            className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform duration-300 ${isCelebrationSoundEnabled ? "translate-x-5" : "translate-x-1"}`}
                          />
                        </button>
                      </div>
                      <div className="flex items-center justify-between mt-2 pl-4 md:pl-6">
                        <span className="text-xs font-bold text-gray-500 dark:text-gray-400">
                          Duration
                        </span>
                        <select
                          value={celebrationDuration}
                          onChange={(e) =>
                            setCelebrationDuration(Number(e.target.value))
                          }
                          className="text-xs font-medium bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded px-2 py-1 outline-none focus:border-indigo-500 dark:text-gray-200"
                        >
                          <option value={1}>1 Sec.</option>
                          <option value={2}>2 Sec.</option>
                          <option value={3}>3 Sec.</option>
                          <option value={4}>4 Sec.</option>
                          <option value={5}>5 Sec.</option>
                          <option value={6}>6 Sec.</option>
                          <option value={7}>7 Sec.</option>
                          <option value={8}>8 Sec.</option>
                          <option value={9}>9 Sec.</option>
                          <option value={10}>10 Sec.</option>
                          <option value={15}>15 Sec.</option>
                        </select>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="pb-2 border-b border-gray-100 dark:border-gray-800/60 last:border-0 last:pb-0">
                <div className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 flex justify-between items-center">
                  <span className="flex items-center gap-2">
                    <Video className="w-4 h-4 text-indigo-500" /> Recording
                    Quality
                  </span>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-500 dark:text-gray-400">
                      Resolution & FPS
                    </span>
                    <select
                      value={recordingQuality}
                      onChange={(e) =>
                        setRecordingQuality(e.target.value as any)
                      }
                      className="text-xs font-medium bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded px-2 py-1 outline-none focus:border-indigo-500 dark:text-gray-200"
                    >
                      <option value="standard">Standard (720p / 30fps)</option>
                      <option value="high">High (1080p / 60fps)</option>
                      <option value="ultra">Ultra (1440p / 60fps)</option>
                      <option value="4k">4K (2160p / 60fps)</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="pb-2 border-b border-gray-100 dark:border-gray-800/60 last:border-0 last:pb-0">
                <button
                  onClick={() => setShowAudioSettings(!showAudioSettings)}
                  className="w-full text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 flex justify-between items-center focus:outline-none"
                >
                  <span className="flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-pink-500" /> Advanced Audio
                  </span>
                  <span
                    className={`text-gray-400 transform transition-transform ${showAudioSettings ? "-rotate-90" : "rotate-180"}`}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </span>
                </button>
                {showAudioSettings && (
                  <div className="space-y-4 px-2 mt-3">
                    {/* Auto Volume Leveler */}
                    <div className="flex items-center justify-between">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-gray-700 dark:text-gray-300">
                          Auto Volume Leveler
                        </span>
                        <span className="text-[10px] text-gray-500 dark:text-gray-400">
                          Balances loud and soft sounds
                        </span>
                      </div>
                      <button
                        onClick={() => setUseCompressor(!useCompressor)}
                        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors duration-300 focus:outline-none shadow-inner ${useCompressor ? "bg-pink-500" : "bg-gray-200 dark:bg-gray-700"}`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-md transition-transform duration-300 ${useCompressor ? "translate-x-5" : "translate-x-1"}`}
                        />
                      </button>
                    </div>

                    {/* Low-Cut Filter */}
                    <div className="flex flex-col gap-1">
                      <div className="flex justify-between items-center">
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-gray-700 dark:text-gray-300">
                            Low-Cut Filter (AC/Fan)
                          </span>
                          <span className="text-[10px] text-gray-500 dark:text-gray-400">
                            Removes low rumble noise
                          </span>
                        </div>
                        <span className="text-xs font-bold text-pink-500">
                          {lowCutFreq} Hz
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="300"
                        step="10"
                        value={lowCutFreq}
                        onChange={(e) => setLowCutFreq(Number(e.target.value))}
                        className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-pink-500"
                      />
                    </div>

                    {/* Treble Boost */}
                    <div className="flex flex-col gap-1">
                      <div className="flex justify-between items-center">
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-gray-700 dark:text-gray-300">
                            Treble Boost (Crispness)
                          </span>
                          <span className="text-[10px] text-gray-500 dark:text-gray-400">
                            Adds presence to voice
                          </span>
                        </div>
                        <span className="text-xs font-bold text-pink-500">
                          {trebleBoost} dB
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="15"
                        step="1"
                        value={trebleBoost}
                        onChange={(e) => setTrebleBoost(Number(e.target.value))}
                        className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-pink-500"
                      />
                    </div>

                    {/* Noise Gate */}
                    <div className="flex flex-col gap-1">
                      <div className="flex justify-between items-center">
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-gray-700 dark:text-gray-300">
                            Noise Gate Threshold
                          </span>
                          <span className="text-[10px] text-gray-500 dark:text-gray-400">
                            Mutes mic when silent
                          </span>
                        </div>
                        <span className="text-xs font-bold text-pink-500">
                          {Math.round(noiseGateThreshold * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="0.1"
                        step="0.005"
                        value={noiseGateThreshold}
                        onChange={(e) =>
                          setNoiseGateThreshold(Number(e.target.value))
                        }
                        className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-pink-500"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="mb-1.5 pb-1.5 border-b border-gray-100 dark:border-gray-800/60 last:border-0 last:pb-0 last:mb-0">
                <div className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 flex justify-between items-center">
                  <span className="flex items-center gap-2">
                    <ImageDown className="w-4 h-4 text-indigo-500" /> Export
                    Settings
                  </span>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-gray-500 dark:text-gray-400">
                        Download All Slides
                      </span>
                      <span className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">
                        Save every slide at once
                      </span>
                    </div>
                    <button
                      onClick={() => setDownloadAllSlides(!downloadAllSlides)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 focus:outline-none shadow-inner ${downloadAllSlides ? "bg-indigo-500" : "bg-gray-200 dark:bg-gray-700"}`}
                    >
                      <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform duration-300 ${downloadAllSlides ? "translate-x-5" : "translate-x-1"}`}
                      />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-gray-500 dark:text-gray-400">
                        Save with Correct Option
                      </span>
                      <span className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">
                        Show answer in the image
                      </span>
                    </div>
                    <button
                      onClick={() =>
                        setSaveWithCorrectOption(!saveWithCorrectOption)
                      }
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 focus:outline-none shadow-inner ${saveWithCorrectOption ? "bg-indigo-500" : "bg-gray-200 dark:bg-gray-700"}`}
                    >
                      <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform duration-300 ${saveWithCorrectOption ? "translate-x-5" : "translate-x-1"}`}
                      />
                    </button>
                  </div>
                </div>
              </div>

              <div className="mb-1.5 pb-1.5 border-b border-gray-100 dark:border-gray-800/60 last:border-0 last:pb-0 last:mb-0">
                <div className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 flex justify-between items-center">
                  <span className="flex items-center gap-2">
                    <Printer className="w-4 h-4 text-indigo-500" /> Print
                    Settings
                  </span>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-500 dark:text-gray-400">
                      Include Correct Answers
                    </span>
                    <button
                      onClick={() => setIsPrintWithAnswers(!isPrintWithAnswers)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 focus:outline-none shadow-inner ${isPrintWithAnswers ? "bg-indigo-500" : "bg-gray-200 dark:bg-gray-700"}`}
                    >
                      <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform duration-300 ${isPrintWithAnswers ? "translate-x-5" : "translate-x-1"}`}
                      />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-500 dark:text-gray-400">
                      Print as Continuous List
                    </span>
                    <button
                      onClick={() => setIsPrintAsList(!isPrintAsList)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 focus:outline-none shadow-inner ${isPrintAsList ? "bg-indigo-500" : "bg-gray-200 dark:bg-gray-700"}`}
                    >
                      <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform duration-300 ${isPrintAsList ? "translate-x-5" : "translate-x-1"}`}
                      />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-gray-500 dark:text-gray-400">
                        Print Both Versions
                      </span>
                      <span className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">
                        Test copy + Answer key
                      </span>
                    </div>
                    <button
                      onClick={() =>
                        setIsPrintBothVersions(!isPrintBothVersions)
                      }
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 focus:outline-none shadow-inner ${isPrintBothVersions ? "bg-indigo-600" : "bg-gray-200 dark:bg-gray-700"}`}
                    >
                      <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform duration-300 ${isPrintBothVersions ? "translate-x-5" : "translate-x-1"}`}
                      />
                    </button>
                  </div>
                </div>
              </div>

              <div className="mb-1.5 pb-1.5 border-b border-gray-100 dark:border-gray-800/60 last:border-0 last:pb-0 last:mb-0">
                <div className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 flex justify-between items-center">
                  <span className="flex items-center gap-2">
                    <LayoutGrid className="w-4 h-4 text-indigo-500" /> Options
                    Layout
                  </span>
                </div>
                <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
                  <button
                    onClick={() => setOptionsLayout("grid")}
                    className={`flex-1 py-1.5 text-sm font-bold rounded-lg transition-colors ${optionsLayout === "grid" ? "bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm" : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"}`}
                  >
                    Grid
                  </button>
                  <button
                    onClick={() => setOptionsLayout("list")}
                    className={`flex-1 py-1.5 text-sm font-bold rounded-lg transition-colors ${optionsLayout === "list" ? "bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm" : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"}`}
                  >
                    List
                  </button>
                </div>
              </div>

              <div className="mb-1.5 pb-1.5 border-b border-gray-100 dark:border-gray-800/60 last:border-0 last:pb-0 last:mb-0">
                <div className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 flex justify-between items-center">
                  <span className="flex items-center gap-2">
                    <LayoutGrid className="w-4 h-4 text-indigo-500" /> Header
                    Settings
                  </span>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-500 dark:text-gray-400">
                      Show Header
                    </span>
                    <button
                      onClick={() => setShowHeader(!showHeader)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 focus:outline-none shadow-inner ${showHeader ? "bg-indigo-500" : "bg-gray-200 dark:bg-gray-700"}`}
                    >
                      <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform duration-300 ${showHeader ? "translate-x-5" : "translate-x-1"}`}
                      />
                    </button>
                  </div>
                  {showHeader && (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-gray-500 dark:text-gray-400">
                          Show Logo
                        </span>
                        <button
                          onClick={() => setShowLogo(!showLogo)}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 focus:outline-none shadow-inner ${showLogo ? "bg-indigo-500" : "bg-gray-200 dark:bg-gray-700"}`}
                        >
                          <span
                            className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform duration-300 ${showLogo ? "translate-x-5" : "translate-x-1"}`}
                          />
                        </button>
                      </div>
                      <div className="flex items-center gap-3 bg-gray-50 dark:bg-gray-800/80 px-2 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700">
                        <span className="text-xs font-bold text-gray-500 dark:text-gray-400 min-w-[50px]">
                          Scale
                        </span>
                        <input
                          type="range"
                          min="0.5"
                          max="1.5"
                          step="0.1"
                          value={headerScale}
                          onChange={(e) =>
                            setHeaderScale(Number(e.target.value))
                          }
                          className="flex-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                        />
                        <span className="text-xs font-bold text-gray-500 dark:text-gray-400 w-8 text-right">
                          {(headerScale * 100).toFixed(0)}%
                        </span>
                      </div>
                      <div className="flex items-center gap-3 bg-gray-50 dark:bg-gray-800/80 px-2 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700">
                        <span className="text-xs font-bold text-gray-500 dark:text-gray-400 min-w-[50px]">
                          Text Size
                        </span>
                        <input
                          type="range"
                          min="0.5"
                          max="2.5"
                          step="0.1"
                          value={headerTitleScale}
                          onChange={(e) =>
                            setHeaderTitleScale(Number(e.target.value))
                          }
                          className="flex-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                        />
                        <span className="text-xs font-bold text-gray-500 dark:text-gray-400 w-8 text-right">
                          {(headerTitleScale * 100).toFixed(0)}%
                        </span>
                      </div>
                      <div className="flex flex-col gap-1.5 bg-gray-50 dark:bg-gray-800/80 px-2 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700">
                        <span className="text-xs font-bold text-gray-500 dark:text-gray-400">
                          Text Alignment
                        </span>
                        <div className="flex items-center justify-between gap-2">
                          <button
                            onClick={() => setHeaderTitleAlign("left")}
                            className={`flex-1 py-1 rounded text-xs font-bold transition-colors ${headerTitleAlign === "left" ? "bg-blue-500 text-white" : "bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"}`}
                          >
                            Left
                          </button>
                          <button
                            onClick={() => setHeaderTitleAlign("center")}
                            className={`flex-1 py-1 rounded text-xs font-bold transition-colors ${headerTitleAlign === "center" ? "bg-blue-500 text-white" : "bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"}`}
                          >
                            Center
                          </button>
                          <button
                            onClick={() => setHeaderTitleAlign("right")}
                            className={`flex-1 py-1 rounded text-xs font-bold transition-colors ${headerTitleAlign === "right" ? "bg-blue-500 text-white" : "bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"}`}
                          >
                            Right
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Transition Type */}
              <div className="mb-1.5 pb-1.5 border-b border-gray-100 dark:border-gray-800/60 last:border-0 last:pb-0 last:mb-0">
                <div className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                  <span className="flex items-center gap-2">
                    <Play className="w-4 h-4 text-indigo-500" /> {L.transition}
                  </span>
                </div>
                <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl flex-wrap gap-1">
                  {(["slide", "zoom", "flip", "fade", "bounce"] as const).map(
                    (t) => (
                      <button
                        key={t}
                        onClick={() => setTransitionType(t)}
                        className={`flex-1 py-1 px-1 text-[10px] font-bold rounded-lg capitalize transition-colors ${transitionType === t ? "bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm" : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"}`}
                      >
                        {t}
                      </button>
                    ),
                  )}
                </div>
              </div>

              {/* Countdown Timer Settings */}
              <div className="mb-1.5 pb-1.5 border-b border-gray-100 dark:border-gray-800/60 last:border-0 last:pb-0 last:mb-0">
                <div className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                  <span className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-indigo-500" /> {L.countdown}
                  </span>
                </div>
                <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl mb-2">
                  <button
                    onClick={() => setTimerMode("stopwatch")}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-colors ${timerMode === "stopwatch" ? "bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm" : "text-gray-500 dark:text-gray-400"}`}
                  >
                    Stopwatch
                  </button>
                  <button
                    onClick={() => setTimerMode("countdown")}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-colors ${timerMode === "countdown" ? "bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm" : "text-gray-500 dark:text-gray-400"}`}
                  >
                    Countdown
                  </button>
                </div>
                {timerMode === "countdown" && (
                  <div className="flex items-center gap-3 bg-gray-50 dark:bg-gray-800/80 px-2 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700">
                    <span className="text-xs font-bold text-gray-500 dark:text-gray-400 min-w-[40px]">
                      Secs
                    </span>
                    <input
                      type="range"
                      min="10"
                      max="300"
                      step="5"
                      value={countdownTotal}
                      onChange={(e) =>
                        setCountdownTotal(Number(e.target.value))
                      }
                      className="flex-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                    <span className="text-xs font-bold text-gray-500 dark:text-gray-400 w-10 text-right">
                      {countdownTotal}s
                    </span>
                  </div>
                )}
              </div>

              <div className="mb-1.5 pb-1.5 border-b border-gray-100 dark:border-gray-800/60 last:border-0 last:pb-0 last:mb-0">
                <div className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 flex justify-between items-center">
                  <span className="flex items-center gap-2">
                    <Play className="w-4 h-4 text-indigo-500" /> Animation Speed
                  </span>
                </div>
                <div className="flex items-center gap-3 bg-gray-50 dark:bg-gray-800/80 px-2 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700">
                  <input
                    type="range"
                    min="0.1"
                    max="2.0"
                    step="0.1"
                    value={animSpeed}
                    onChange={(e) => setAnimSpeed(Number(e.target.value))}
                    className="flex-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                  <span className="text-xs font-bold text-gray-500 dark:text-gray-400 w-8 text-right">
                    {animSpeed.toFixed(1)}s
                  </span>
                </div>
              </div>

              <div className="mb-1.5 pb-1.5 border-b border-gray-100 dark:border-gray-800/60 last:border-0 last:pb-0 last:mb-0">
                <div className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 flex justify-between items-center">
                  <span className="flex items-center gap-2">
                    <LayoutGrid className="w-4 h-4 text-indigo-500" />{" "}
                    Background Theme
                  </span>
                </div>
                <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
                  <select
                    value={bgTheme}
                    onChange={(e) => handleThemeChange(e.target.value as any)}
                    className="w-full text-sm font-bold bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 border-none rounded-lg px-3 py-2 outline-none cursor-pointer focus:ring-2 focus:ring-indigo-500 shadow-sm"
                  >
                    <option value="default">Default</option>
                    <option value="mesh">Mesh</option>
                    <option value="grid">Grid</option>
                    <option value="dots">Dots</option>
                    <option value="video">Video</option>
                    <option value="midnight">Midnight</option>
                    <option value="aurora">Aurora</option>
                    <option value="sunset">Sunset</option>
                    <option value="cyberpunk">Cyberpunk</option>
                    <option value="ocean">Deep Ocean</option>
                    <option value="forest">Dark Forest</option>
                    <option value="fire">Firescape</option>
                    <option value="nebula">Cosmic Nebula</option>
                    <option value="hologram">Holographic</option>
                    <option value="solid">Solid Color (Chroma Key)</option>
                  </select>
                </div>
                {bgTheme === "solid" && (
                  <div className="mt-2 flex items-center gap-3 bg-gray-50 dark:bg-gray-800/80 px-2 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700">
                    <span className="text-sm font-bold text-gray-700 dark:text-gray-300 whitespace-nowrap">Pick Color:</span>
                    <input
                      type="color"
                      value={customBgColor}
                      onChange={(e) => setCustomBgColor(e.target.value)}
                      className="w-full h-8 cursor-pointer rounded-md border-0 p-0"
                    />
                  </div>
                )}
                {bgTheme === "video" && (
                  <div className="mt-2 space-y-2">
                    <select
                      value={selectedVideo}
                      onChange={(e) => setSelectedVideo(e.target.value)}
                      className="w-full text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-2 py-1.5 focus:outline-none focus:border-blue-500 text-gray-700 dark:text-gray-200 font-semibold"
                    >
                      {VIDEO_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.url}>
                          {opt.name}
                        </option>
                      ))}
                    </select>
                    <div className="flex items-center gap-3 bg-gray-50 dark:bg-gray-800/80 px-2 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700">
                      <Sun className="w-4 h-4 text-gray-400 shrink-0" />
                      <input
                        type="range"
                        min="5"
                        max="100"
                        value={videoOpacity}
                        onChange={(e) =>
                          setVideoOpacity(Number(e.target.value))
                        }
                        className="flex-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                      />
                      <span className="text-xs font-bold text-gray-500 dark:text-gray-400 w-8 text-right">
                        {videoOpacity}%
                      </span>
                    </div>
                  </div>
                )}
                {bgTheme !== "video" && (
                  <div className="mt-2 flex items-center gap-3 bg-gray-50 dark:bg-gray-800/80 px-2 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700">
                    <Sun className="w-4 h-4 text-gray-400 shrink-0" />
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={bgOpacity}
                      onChange={(e) => setBgOpacity(Number(e.target.value))}
                      className="flex-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                    <span className="text-xs font-bold text-gray-500 dark:text-gray-400 w-8 text-right">
                      {bgOpacity}%
                    </span>
                  </div>
                )}

                {/* Quiz Background Blur Control */}
                {typeof bgBlur === "number" && setBgBlur && (
                  <div className="mt-2 space-y-1.5 bg-gray-50 dark:bg-gray-800/80 px-2.5 py-2 rounded-lg border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-gray-700 dark:text-gray-300">
                        Background Blur
                      </span>
                      <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
                        {bgBlur}px
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="30"
                      step="1"
                      value={bgBlur}
                      onChange={(e) => setBgBlur(Number(e.target.value))}
                      className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                    />
                    <div className="flex items-center gap-1.5 pt-0.5">
                      {[
                        { label: "Off", val: 0 },
                        { label: "Soft", val: 6 },
                        { label: "Medium", val: 14 },
                        { label: "Strong", val: 24 },
                      ].map((preset) => (
                        <button
                          key={preset.label}
                          onClick={() => setBgBlur(preset.val)}
                          className={`flex-1 py-0.5 rounded text-[10px] font-bold transition-colors ${
                            bgBlur === preset.val
                              ? "bg-indigo-500 text-white shadow-sm"
                              : "bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600"
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="mb-1.5 pb-1.5 border-b border-gray-100 dark:border-gray-800/60 last:border-0 last:pb-0 last:mb-0">
                <div className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 flex justify-between items-center">
                  <span className="flex items-center gap-2">
                    <Highlighter className="w-4 h-4 text-indigo-500" /> Question
                    Styling
                  </span>
                </div>
                <div className="space-y-3">
                  {/* Background Color */}
                  <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800/80 px-2 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700">
                    <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 min-w-[50px] uppercase">
                      Bg Color:
                    </span>
                    <div className="flex gap-1.5 flex-1 justify-end flex-wrap">
                      <button
                        onClick={() => setQBgColor("transparent")}
                        className={`w-5 h-5 rounded-full border-2 ${qBgColor === "transparent" ? "border-blue-500" : "border-transparent"} relative`}
                        title="Transparent"
                      >
                        <div className="absolute inset-0 rounded-full bg-transparent overflow-hidden border border-gray-300">
                          <div
                            className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200"
                            style={{
                              backgroundImage:
                                "repeating-linear-gradient(45deg, #e5e7eb 25%, transparent 25%, transparent 75%, #e5e7eb 75%, #e5e7eb), repeating-linear-gradient(45deg, #e5e7eb 25%, transparent 25%, transparent 75%, #e5e7eb 75%, #e5e7eb)",
                              backgroundPosition: "0 0, 3px 3px",
                              backgroundSize: "6px 6px",
                            }}
                          ></div>
                        </div>
                      </button>
                      <button
                        onClick={() =>
                          setQBgColor("bg-white/90 dark:bg-gray-800/90")
                        }
                        className={`w-5 h-5 rounded-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 shadow-sm ring-2 ${qBgColor === "bg-white/90 dark:bg-gray-800/90" ? "ring-blue-500" : "ring-transparent"}`}
                        title="White/Dark"
                      ></button>
                      <button
                        onClick={() =>
                          setQBgColor("bg-blue-50/90 dark:bg-blue-900/50")
                        }
                        className={`w-5 h-5 rounded-full border border-blue-200 dark:border-blue-700 bg-blue-100 dark:bg-blue-900 shadow-sm ring-2 ${qBgColor === "bg-blue-50/90 dark:bg-blue-900/50" ? "ring-blue-500" : "ring-transparent"}`}
                        title="Blue"
                      ></button>
                      <button
                        onClick={() =>
                          setQBgColor("bg-indigo-50/90 dark:bg-indigo-900/50")
                        }
                        className={`w-5 h-5 rounded-full border border-indigo-200 dark:border-indigo-700 bg-indigo-100 dark:bg-indigo-900 shadow-sm ring-2 ${qBgColor === "bg-indigo-50/90 dark:bg-indigo-900/50" ? "ring-blue-500" : "ring-transparent"}`}
                        title="Indigo"
                      ></button>
                      <button
                        onClick={() =>
                          setQBgColor("bg-black/50 dark:bg-black/80")
                        }
                        className={`w-5 h-5 rounded-full border border-gray-700 dark:border-gray-600 bg-gray-900 shadow-sm ring-2 ${qBgColor === "bg-black/50 dark:bg-black/80" ? "ring-blue-500" : "ring-transparent"}`}
                        title="Black/Dark"
                      ></button>
                      <button
                        onClick={() => setQBgColor("bg-gradient-to-br from-fuchsia-900 via-purple-900 to-violet-950")}
                        className={`w-5 h-5 rounded-full border border-fuchsia-500/50 bg-gradient-to-br from-fuchsia-900 via-purple-900 to-violet-950 shadow-sm ring-2 ${qBgColor === "bg-gradient-to-br from-fuchsia-900 via-purple-900 to-violet-950" ? "ring-blue-500" : "ring-transparent"}`}
                        title="Cyberpunk"
                      ></button>
                      <button
                        onClick={() => setQBgColor("bg-gradient-to-br from-cyan-900 via-blue-900 to-slate-950")}
                        className={`w-5 h-5 rounded-full border border-cyan-500/50 bg-gradient-to-br from-cyan-900 via-blue-900 to-slate-950 shadow-sm ring-2 ${qBgColor === "bg-gradient-to-br from-cyan-900 via-blue-900 to-slate-950" ? "ring-blue-500" : "ring-transparent"}`}
                        title="Deep Ocean"
                      ></button>
                      <button
                        onClick={() => setQBgColor("bg-gradient-to-br from-emerald-900 via-green-900 to-slate-950")}
                        className={`w-5 h-5 rounded-full border border-emerald-500/50 bg-gradient-to-br from-emerald-900 via-green-900 to-slate-950 shadow-sm ring-2 ${qBgColor === "bg-gradient-to-br from-emerald-900 via-green-900 to-slate-950" ? "ring-blue-500" : "ring-transparent"}`}
                        title="Forest Dark"
                      ></button>
                      <input
                        type="color"
                        value={qBgColor.startsWith("#") ? qBgColor : "#ffffff"}
                        onChange={(e) => setQBgColor(e.target.value)}
                        className="w-5 h-5 ml-1 cursor-pointer border-0 rounded overflow-hidden bg-transparent"
                        title="Custom Color"
                      />
                    </div>
                  </div>

                  {/* Text Color */}
                  <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800/80 px-2 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700">
                    <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 min-w-[50px] uppercase">
                      Text Color:
                    </span>
                    <div className="flex gap-1.5 flex-1 justify-end">
                      <button
                        onClick={() => setQTextColor("default")}
                        className={`w-5 h-5 rounded-full border border-gray-300 dark:border-gray-600 shadow-sm text-[9px] font-bold flex items-center justify-center bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-300 ring-2 ${qTextColor === "default" ? "ring-blue-500" : "ring-transparent"}`}
                        title="Auto"
                      >
                        A
                      </button>
                      <button
                        onClick={() => setQTextColor("#000000")}
                        className={`w-5 h-5 rounded-full border border-gray-800 shadow-sm bg-black ring-2 ${qTextColor === "#000000" ? "ring-blue-500" : "ring-transparent"}`}
                        title="Black"
                      ></button>
                      <button
                        onClick={() => setQTextColor("#ffffff")}
                        className={`w-5 h-5 rounded-full border border-gray-300 shadow-sm bg-white ring-2 ${qTextColor === "#ffffff" ? "ring-blue-500" : "ring-transparent"}`}
                        title="White"
                      ></button>
                      <button
                        onClick={() => setQTextColor("#ef4444")}
                        className={`w-5 h-5 rounded-full border border-red-500 shadow-sm bg-red-500 ring-2 ${qTextColor === "#ef4444" ? "ring-blue-500" : "ring-transparent"}`}
                        title="Red"
                      ></button>
                      <button
                        onClick={() => setQTextColor("#3b82f6")}
                        className={`w-5 h-5 rounded-full border border-blue-500 shadow-sm bg-blue-500 ring-2 ${qTextColor === "#3b82f6" ? "ring-blue-500" : "ring-transparent"}`}
                        title="Blue"
                      ></button>
                      <button
                        onClick={() => setQTextColor("#f59e0b")}
                        className={`w-5 h-5 rounded-full border border-amber-500 shadow-sm bg-amber-500 ring-2 ${qTextColor === "#f59e0b" ? "ring-blue-500" : "ring-transparent"}`}
                        title="Yellow"
                      ></button>
                      <input
                        type="color"
                        value={
                          qTextColor.startsWith("#") ? qTextColor : "#000000"
                        }
                        onChange={(e) => setQTextColor(e.target.value)}
                        className="w-5 h-5 ml-1 cursor-pointer border-0 rounded overflow-hidden bg-transparent"
                        title="Custom Color"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Options Styling */}
              <div className="mb-1.5 pb-1.5 border-b border-gray-100 dark:border-gray-800/60 last:border-0 last:pb-0 last:mb-0">
                <div className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 flex justify-between items-center">
                  <span className="flex items-center gap-2">
                    <List className="w-4 h-4 text-indigo-500" /> Options Styling
                  </span>
                </div>
                <div className="space-y-3">
                  {/* Background Color */}
                  <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800/80 px-2 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700">
                    <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 min-w-[50px] uppercase">
                      Bg Color:
                    </span>
                    <div className="flex gap-1.5 flex-1 justify-end items-center flex-wrap">
                      <button
                        onClick={() => setOptBgColor("default")}
                        className={`w-5 h-5 rounded-full border border-gray-300 dark:border-gray-600 shadow-sm text-[9px] font-bold flex items-center justify-center bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-300 ring-2 ${optBgColor === "default" ? "ring-blue-500" : "ring-transparent"}`}
                        title="Auto"
                      >
                        A
                      </button>
                      <button
                        onClick={() =>
                          setOptBgColor("bg-white dark:bg-gray-800")
                        }
                        className={`w-5 h-5 rounded-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 shadow-sm ring-2 ${optBgColor === "bg-white dark:bg-gray-800" ? "ring-blue-500" : "ring-transparent"}`}
                        title="White/Dark"
                      ></button>
                      <button
                        onClick={() =>
                          setOptBgColor("bg-blue-50/90 dark:bg-blue-900/50")
                        }
                        className={`w-5 h-5 rounded-full border border-blue-200 dark:border-blue-700 bg-blue-100 dark:bg-blue-900 shadow-sm ring-2 ${optBgColor === "bg-blue-50/90 dark:bg-blue-900/50" ? "ring-blue-500" : "ring-transparent"}`}
                        title="Blue"
                      ></button>
                      <button
                        onClick={() =>
                          setOptBgColor("bg-indigo-50/90 dark:bg-indigo-900/50")
                        }
                        className={`w-5 h-5 rounded-full border border-indigo-200 dark:border-indigo-700 bg-indigo-100 dark:bg-indigo-900 shadow-sm ring-2 ${optBgColor === "bg-indigo-50/90 dark:bg-indigo-900/50" ? "ring-blue-500" : "ring-transparent"}`}
                        title="Indigo"
                      ></button>
                      <button
                        onClick={() =>
                          setOptBgColor("bg-black/50 dark:bg-black/80")
                        }
                        className={`w-5 h-5 rounded-full border border-gray-700 dark:border-gray-600 bg-gray-900 shadow-sm ring-2 ${optBgColor === "bg-black/50 dark:bg-black/80" ? "ring-blue-500" : "ring-transparent"}`}
                        title="Black/Dark"
                      ></button>
                      <button
                        onClick={() => setOptBgColor("bg-gradient-to-br from-fuchsia-900 via-purple-900 to-violet-950")}
                        className={`w-5 h-5 rounded-full border border-fuchsia-500/50 bg-gradient-to-br from-fuchsia-900 via-purple-900 to-violet-950 shadow-sm ring-2 ${optBgColor === "bg-gradient-to-br from-fuchsia-900 via-purple-900 to-violet-950" ? "ring-blue-500" : "ring-transparent"}`}
                        title="Cyberpunk"
                      ></button>
                      <button
                        onClick={() => setOptBgColor("bg-gradient-to-br from-cyan-900 via-blue-900 to-slate-950")}
                        className={`w-5 h-5 rounded-full border border-cyan-500/50 bg-gradient-to-br from-cyan-900 via-blue-900 to-slate-950 shadow-sm ring-2 ${optBgColor === "bg-gradient-to-br from-cyan-900 via-blue-900 to-slate-950" ? "ring-blue-500" : "ring-transparent"}`}
                        title="Deep Ocean"
                      ></button>
                      <button
                        onClick={() => setOptBgColor("bg-gradient-to-br from-emerald-900 via-green-900 to-slate-950")}
                        className={`w-5 h-5 rounded-full border border-emerald-500/50 bg-gradient-to-br from-emerald-900 via-green-900 to-slate-950 shadow-sm ring-2 ${optBgColor === "bg-gradient-to-br from-emerald-900 via-green-900 to-slate-950" ? "ring-blue-500" : "ring-transparent"}`}
                        title="Forest Dark"
                      ></button>
                      <input
                        type="color"
                        value={
                          optBgColor.startsWith("#") ? optBgColor : "#ffffff"
                        }
                        onChange={(e) => setOptBgColor(e.target.value)}
                        className="w-5 h-5 ml-1 cursor-pointer border-0 rounded overflow-hidden bg-transparent"
                        title="Custom Color"
                      />
                    </div>
                  </div>

                  {/* Text Color */}
                  <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800/80 px-2 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700">
                    <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 min-w-[50px] uppercase">
                      Text Color:
                    </span>
                    <div className="flex gap-1.5 flex-1 justify-end items-center">
                      <button
                        onClick={() => setOptTextColor("default")}
                        className={`w-5 h-5 rounded-full border border-gray-300 dark:border-gray-600 shadow-sm text-[9px] font-bold flex items-center justify-center bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-300 ring-2 ${optTextColor === "default" ? "ring-blue-500" : "ring-transparent"}`}
                        title="Auto"
                      >
                        A
                      </button>
                      <button
                        onClick={() => setOptTextColor("#000000")}
                        className={`w-5 h-5 rounded-full border border-gray-800 shadow-sm bg-black ring-2 ${optTextColor === "#000000" ? "ring-blue-500" : "ring-transparent"}`}
                        title="Black"
                      ></button>
                      <button
                        onClick={() => setOptTextColor("#ffffff")}
                        className={`w-5 h-5 rounded-full border border-gray-300 shadow-sm bg-white ring-2 ${optTextColor === "#ffffff" ? "ring-blue-500" : "ring-transparent"}`}
                        title="White"
                      ></button>
                      <button
                        onClick={() => setOptTextColor("#ef4444")}
                        className={`w-5 h-5 rounded-full border border-red-500 shadow-sm bg-red-500 ring-2 ${optTextColor === "#ef4444" ? "ring-blue-500" : "ring-transparent"}`}
                        title="Red"
                      ></button>
                      <button
                        onClick={() => setOptTextColor("#3b82f6")}
                        className={`w-5 h-5 rounded-full border border-blue-500 shadow-sm bg-blue-500 ring-2 ${optTextColor === "#3b82f6" ? "ring-blue-500" : "ring-transparent"}`}
                        title="Blue"
                      ></button>
                      <button
                        onClick={() => setOptTextColor("#f59e0b")}
                        className={`w-5 h-5 rounded-full border border-amber-500 shadow-sm bg-amber-500 ring-2 ${optTextColor === "#f59e0b" ? "ring-blue-500" : "ring-transparent"}`}
                        title="Yellow"
                      ></button>
                      <input
                        type="color"
                        value={
                          optTextColor.startsWith("#")
                            ? optTextColor
                            : "#000000"
                        }
                        onChange={(e) => setOptTextColor(e.target.value)}
                        className="w-5 h-5 ml-1 cursor-pointer border-0 rounded overflow-hidden bg-transparent"
                        title="Custom Color"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50/50 dark:bg-gray-900/40 border border-gray-200/60 dark:border-gray-800/60 rounded-xl p-3 mb-2 shadow-sm backdrop-blur-sm flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-indigo-500" />
                    Question Timer
                  </div>
                  <button
                    onClick={() => setIsTimerEnabled(!isTimerEnabled)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${isTimerEnabled ? "bg-blue-600" : "bg-gray-300 dark:bg-gray-700"}`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isTimerEnabled ? "translate-x-6" : "translate-x-1"}`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-indigo-500" /> Auto Change
                    Question
                  </div>
                  <button
                    onClick={() =>
                      setIsAutoChangeQuestion(!isAutoChangeQuestion)
                    }
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 focus:outline-none shadow-inner ${isAutoChangeQuestion ? "bg-indigo-500" : "bg-gray-200 dark:bg-gray-700"}`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform duration-300 ${isAutoChangeQuestion ? "translate-x-5" : "translate-x-1"}`}
                    />
                  </button>
                </div>
                {isAutoChangeQuestion && (
                  <div className="flex items-center justify-between mt-2 pl-6">
                    <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                      Delay Time
                    </span>
                    <select
                      value={autoChangeDelay}
                      onChange={(e) =>
                        setAutoChangeDelay(Number(e.target.value))
                      }
                      className="text-xs font-medium bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded px-2 py-1 outline-none focus:border-indigo-500 dark:text-gray-200"
                    >
                      <option value={1}>1 Sec.</option>
                      <option value={2}>2 Sec.</option>
                      <option value={3}>3 Sec.</option>
                      <option value={4}>4 Sec.</option>
                      <option value={5}>5 Sec.</option>
                      <option value={6}>6 Sec.</option>
                      <option value={7}>7 Sec.</option>
                      <option value={8}>8 Sec.</option>
                      <option value={9}>9 Sec.</option>
                      <option value={10}>10 Sec.</option>
                      <option value={15}>15 Sec.</option>
                    </select>
                  </div>
                )}
              </div>

              <div className="mb-1.5 pb-1.5 border-b border-gray-100 dark:border-gray-800/60 last:border-0 last:pb-0 last:mb-0">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                    <Volume2 className="w-4 h-4 text-indigo-500" />
                    Auto Play Read Aloud
                  </div>
                  <button
                    onClick={() => setIsAutoPlayReadAloud(!isAutoPlayReadAloud)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${isAutoPlayReadAloud ? "bg-blue-600" : "bg-gray-300 dark:bg-gray-700"}`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isAutoPlayReadAloud ? "translate-x-6" : "translate-x-1"}`}
                    />
                  </button>
                </div>

                <div className="flex flex-col gap-2 mb-2">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                      <Music className="w-4 h-4 text-indigo-500" />
                      Focus Mode (Music)
                    </div>
                    <button
                      onClick={() => setIsLofiEnabled(!isLofiEnabled)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${isLofiEnabled ? "bg-blue-600" : "bg-gray-300 dark:bg-gray-700"}`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isLofiEnabled ? "translate-x-6" : "translate-x-1"}`}
                      />
                    </button>
                  </div>
                  {isLofiEnabled && (
                    <div className="pl-6 pr-2 flex flex-col gap-3 mt-1">
                      <select
                        value={selectedMusic}
                        onChange={(e) => {
                          setSelectedMusic(e.target.value);
                          // Restart audio if it's already playing
                          if (isLofiEnabled && lofiAudioRef.current) {
                            lofiAudioRef.current.src = e.target.value;
                            lofiAudioRef.current.play().catch(console.warn);
                          }
                        }}
                        className="w-full text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-2 py-1.5 focus:outline-none focus:border-blue-500 text-gray-700 dark:text-gray-200 font-semibold"
                      >
                        {MUSIC_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.url}>
                            {opt.name}
                          </option>
                        ))}
                      </select>
                      <div className="flex items-center gap-3">
                        <VolumeX className="w-4 h-4 text-gray-400" />
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.05"
                          value={musicVolume}
                          onChange={(e) =>
                            setMusicVolume(parseFloat(e.target.value))
                          }
                          className="flex-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                        />
                        <div className="flex items-center gap-1 min-w-[3.5rem]">
                          <Volume2 className="w-4 h-4 text-gray-400" />
                          <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                            {Math.round(musicVolume * 100)}%
                          </span>
                        </div>
                      </div>

                      {/* Auto-Ducking Toggle */}
                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100 dark:border-gray-800/60">
                        <div>
                          <div className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                            <span>🎙️</span> AI Auto-Ducking
                          </div>
                          <div className="text-[10px] text-gray-400 mt-0.5">
                            Music fades when TTS speaks
                          </div>
                        </div>
                        <button
                          onClick={() => setMusicAutoDucking(!musicAutoDucking)}
                          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none ${musicAutoDucking ? "bg-blue-600" : "bg-gray-300 dark:bg-gray-700"}`}
                        >
                          <span
                            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${musicAutoDucking ? "translate-x-[18px]" : "translate-x-1"}`}
                          />
                        </button>
                      </div>

                      {/* Mic Auto-Ducking Toggle */}
                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100 dark:border-gray-800/60">
                        <div>
                          <div className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                            <span>🎤</span> Mic Auto-Ducking
                            {isUserSpeaking && (
                              <span
                                className="w-2 h-2 rounded-full bg-green-500 animate-pulse ml-1"
                                title="Voice Detected"
                              />
                            )}
                          </div>
                          <div className="text-[10px] text-gray-400 mt-0.5">
                            Music fades when YOU speak
                          </div>
                        </div>
                        <button
                          onClick={() =>
                            setIsMicDuckingEnabled(!isMicDuckingEnabled)
                          }
                          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none ${isMicDuckingEnabled ? "bg-blue-600" : "bg-gray-300 dark:bg-gray-700"}`}
                        >
                          <span
                            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${isMicDuckingEnabled ? "translate-x-[18px]" : "translate-x-1"}`}
                          />
                        </button>
                      </div>

                      {/* Duck Ratio Sliders */}
                      {musicAutoDucking && (
                        <div className="flex flex-col gap-2 mt-2">
                          <div className="flex items-center gap-3">
                            <span className="text-[10px] text-gray-400 whitespace-nowrap min-w-[3rem]">
                              Idle at
                            </span>
                            <input
                              type="range"
                              min="0"
                              max="1"
                              step="0.01"
                              value={musicIdleRatio}
                              onChange={(e) =>
                                setMusicIdleRatio(parseFloat(e.target.value))
                              }
                              className="flex-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-green-500"
                            />
                            <span className="text-[10px] font-bold text-green-500 min-w-[2.5rem] text-right">
                              {Math.round(musicIdleRatio * 100)}%
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-[10px] text-gray-400 whitespace-nowrap min-w-[3rem]">
                              Duck to
                            </span>
                            <input
                              type="range"
                              min="0"
                              max="0.5"
                              step="0.01"
                              value={musicDuckRatio}
                              onChange={(e) =>
                                setMusicDuckRatio(parseFloat(e.target.value))
                              }
                              className="flex-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                            />
                            <span className="text-[10px] font-bold text-blue-500 min-w-[2.5rem] text-right">
                              {Math.round(musicDuckRatio * 100)}%
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between mb-2">
                  <div className="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                    <Lightbulb className="w-4 h-4 text-indigo-500" /> Show
                    Explanation
                  </div>
                  <button
                    onClick={() => setIsExpEnabled(!isExpEnabled)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${isExpEnabled ? "bg-blue-600" : "bg-gray-300 dark:bg-gray-700"}`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isExpEnabled ? "translate-x-6" : "translate-x-1"}`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                    <MessageCircle className="w-4 h-4 text-indigo-500" /> Show
                    Options Explanation
                  </div>
                  <button
                    onClick={() => setIsOptionExpEnabled(!isOptionExpEnabled)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${isOptionExpEnabled ? "bg-blue-600" : "bg-gray-300 dark:bg-gray-700"}`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isOptionExpEnabled ? "translate-x-6" : "translate-x-1"}`}
                    />
                  </button>
                </div>
              </div>

              <div className="mb-1.5 pb-1.5 border-b border-gray-100 dark:border-gray-800/60 last:border-0 last:pb-0 last:mb-0">
                <div className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 flex justify-between items-center">
                  <span className="flex items-center gap-2">
                    <Type className="w-4 h-4 text-orange-500" /> Font Family
                  </span>
                </div>
                <select
                  value={fontFamily}
                  onChange={(e) => setFontFamily(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2 text-sm font-semibold text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                >
                  <option value="system-ui, sans-serif">System Default</option>
                  <option value="'Kalpurush', sans-serif">
                    Kalpurush (কালপুরুষ)
                  </option>
                  <option value="'SolaimanLipi', sans-serif">
                    SolaimanLipi (সোলাইমানলিপি)
                  </option>
                  <option value="'Hind Siliguri', sans-serif">
                    Hind Siliguri
                  </option>
                  <option value="'Noto Sans Bengali', sans-serif">
                    Noto Sans Bengali
                  </option>
                  <option value="'Inter', sans-serif">Inter</option>
                </select>
              </div>

              <div className="mb-1.5 pb-1.5 border-b border-gray-100 dark:border-gray-800/60 last:border-0 last:pb-0 last:mb-0">
                <div className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 flex justify-between">
                  <span className="flex items-center gap-2">
                    <Type className="w-4 h-4 text-indigo-500" /> Question Font
                    Size
                  </span>
                  <span className="text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-2 rounded text-xs py-0.5">
                    {Math.round(qFontScale * 100)}%
                  </span>
                </div>
                <div className="flex items-center bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 w-full overflow-hidden shadow-inner">
                  <button
                    onClick={() => setQFontScale((s: any) => Math.max(0.6, s - 0.1))}
                    className="flex-1 py-2 flex justify-center items-center gap-2 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700 font-bold border-r border-gray-200 dark:border-gray-700 transition-colors"
                  >
                    A-
                  </button>
                  <button
                    onClick={() => setQFontScale((s: any) => Math.min(2.0, s + 0.1))}
                    className="flex-1 py-2 flex justify-center items-center gap-2 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700 font-bold transition-colors"
                  >
                    A+
                  </button>
                </div>
              </div>

              <div className="mb-1.5 pb-1.5 border-b border-gray-100 dark:border-gray-800/60 last:border-0 last:pb-0 last:mb-0">
                <div className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 flex justify-between">
                  <span className="flex items-center gap-2">
                    <Type className="w-4 h-4 text-green-500" /> Options Font
                    Size
                  </span>
                  <span className="text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/30 px-2 rounded text-xs py-0.5">
                    {Math.round(optFontScale * 100)}%
                  </span>
                </div>
                <div className="flex items-center bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 w-full overflow-hidden shadow-inner">
                  <button
                    onClick={() =>
                      setOptFontScale((s: any) => Math.max(0.6, s - 0.1))
                    }
                    className="flex-1 py-2 flex justify-center items-center gap-2 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700 font-bold border-r border-gray-200 dark:border-gray-700 transition-colors"
                  >
                    A-
                  </button>
                  <button
                    onClick={() =>
                      setOptFontScale((s: any) => Math.min(2.0, s + 0.1))
                    }
                    className="flex-1 py-2 flex justify-center items-center gap-2 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700 font-bold transition-colors"
                  >
                    A+
                  </button>
                </div>
              </div>

              <div className="mb-1.5 pb-1.5 border-b border-gray-100 dark:border-gray-800/60 last:border-0 last:pb-0 last:mb-0">
                <div className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 flex justify-between">
                  <span className="flex items-center gap-2">
                    <Type className="w-4 h-4 text-purple-500" /> Explanation
                    Font Size
                  </span>
                  <span className="text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/30 px-2 rounded text-xs py-0.5">
                    {Math.round(expFontScale * 100)}%
                  </span>
                </div>
                <div className="flex items-center bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 w-full overflow-hidden shadow-inner">
                  <button
                    onClick={() =>
                      setExpFontScale((s: any) => Math.max(0.6, s - 0.1))
                    }
                    className="flex-1 py-2 flex justify-center items-center gap-2 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700 font-bold border-r border-gray-200 dark:border-gray-700 transition-colors"
                  >
                    A-
                  </button>
                  <button
                    onClick={() =>
                      setExpFontScale((s: any) => Math.min(2.0, s + 0.1))
                    }
                    className="flex-1 py-2 flex justify-center items-center gap-2 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700 font-bold transition-colors"
                  >
                    A+
                  </button>
                </div>
              </div>

              <div className="mb-1.5 pb-1.5 border-b border-gray-100 dark:border-gray-800/60 last:border-0 last:pb-0 last:mb-0">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                    <MousePointer2 className="w-4 h-4 text-yellow-500" />
                    Cursor Highlight
                  </div>
                  <button
                    onClick={() =>
                      setIsCursorHighlightActive(!isCursorHighlightActive)
                    }
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${isCursorHighlightActive ? "bg-yellow-500" : "bg-gray-300 dark:bg-gray-700"}`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isCursorHighlightActive ? "translate-x-6" : "translate-x-1"}`}
                    />
                  </button>
                </div>
              </div>

              <div className="mb-1.5 pb-1.5 border-b border-gray-100 dark:border-gray-800/60 last:border-0 last:pb-0 last:mb-0">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                    <Focus className="w-4 h-4 text-yellow-500" />
                    Spotlight Mode
                  </div>
                  <button
                    onClick={() => setIsSpotlightActive(!isSpotlightActive)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${isSpotlightActive ? "bg-yellow-500" : "bg-gray-300 dark:bg-gray-700"}`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isSpotlightActive ? "translate-x-6" : "translate-x-1"}`}
                    />
                  </button>
                </div>
              </div>

              <div className="mb-1.5 pb-1.5 border-b border-gray-100 dark:border-gray-800/60 last:border-0 last:pb-0 last:mb-0">
                <div className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-3 flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Pen className="w-4 h-4 text-indigo-500" /> Presentation
                    Tools
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsPenActive(!isPenActive)}
                      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none ${isPenActive ? "bg-blue-600" : "bg-gray-300 dark:bg-gray-700"}`}
                    >
                      <span
                        className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${isPenActive ? "translate-x-5" : "translate-x-1"}`}
                      />
                    </button>
                  </div>
                </div>
                {isPenActive && (
                  <div className="space-y-4 bg-gray-50 dark:bg-gray-800/80 p-3 rounded-xl border border-gray-100 dark:border-gray-700 shadow-inner mb-4">
                    {/* Tool Selector */}
                    <div className="flex gap-2 p-1.5 bg-gray-200/50 dark:bg-gray-700/50 rounded-lg flex-wrap">
                      <button
                        onClick={() => setDrawingTool("pen")}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-bold transition-all ${drawingTool === "pen" ? "bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-sm border border-gray-200/50 dark:border-gray-500" : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"}`}
                        title="Pen (Shift+P)"
                      >
                        <Pen className="w-3.5 h-3.5" /> Pen
                      </button>
                      <button
                        onClick={() => setDrawingTool("highlighter")}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-bold transition-all ${drawingTool === "highlighter" ? "bg-white dark:bg-gray-600 text-yellow-600 dark:text-yellow-400 shadow-sm border border-gray-200/50 dark:border-gray-500" : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"}`}
                        title="Marker (Shift+M)"
                      >
                        <Highlighter className="w-3.5 h-3.5" /> Marker
                      </button>
                      <button
                        onClick={() => setDrawingTool("laser")}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-bold transition-all ${drawingTool === "laser" ? "bg-white dark:bg-gray-600 text-red-500 dark:text-red-400 shadow-sm border border-gray-200/50 dark:border-gray-500" : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"}`}
                        title="Laser (Shift+L)"
                      >
                        <MousePointer2 className="w-3.5 h-3.5" /> Laser
                      </button>
                      <button
                        onClick={() => setDrawingTool("eraser")}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-bold transition-all ${drawingTool === "eraser" ? "bg-white dark:bg-gray-600 text-gray-800 dark:text-gray-200 shadow-sm border border-gray-200/50 dark:border-gray-500" : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"}`}
                        title="Eraser (Shift+E)"
                      >
                        <Eraser className="w-3.5 h-3.5" /> Eraser
                      </button>
                    </div>
                    <div className="flex gap-2 p-1.5 bg-gray-200/50 dark:bg-gray-700/50 rounded-lg flex-wrap mt-2">
                      <button
                        onClick={() => setDrawingTool("rectangle")}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-bold transition-all ${drawingTool === "rectangle" ? "bg-white dark:bg-gray-600 text-indigo-600 dark:text-indigo-400 shadow-sm border border-gray-200/50 dark:border-gray-500" : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"}`}
                        title="Rect (Shift+B)"
                      >
                        <Square className="w-3.5 h-3.5" /> Rect
                      </button>
                      <button
                        onClick={() => setDrawingTool("circle")}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-bold transition-all ${drawingTool === "circle" ? "bg-white dark:bg-gray-600 text-indigo-600 dark:text-indigo-400 shadow-sm border border-gray-200/50 dark:border-gray-500" : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"}`}
                        title="Circle (Shift+C)"
                      >
                        <Circle className="w-3.5 h-3.5" /> Circle
                      </button>
                      <button
                        onClick={() => setDrawingTool("arrow")}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-bold transition-all ${drawingTool === "arrow" ? "bg-white dark:bg-gray-600 text-indigo-600 dark:text-indigo-400 shadow-sm border border-gray-200/50 dark:border-gray-500" : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"}`}
                        title="Arrow (Shift+V)"
                      >
                        <ArrowUpRight className="w-3.5 h-3.5" /> Arrow
                      </button>
                      <button
                        onClick={() => setDrawingTool("text")}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-bold transition-all ${drawingTool === "text" ? "bg-white dark:bg-gray-600 text-indigo-600 dark:text-indigo-400 shadow-sm border border-gray-200/50 dark:border-gray-500" : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"}`}
                        title="Text (Shift+T)"
                      >
                        <Type className="w-3.5 h-3.5" /> Text
                      </button>
                      <button
                        onClick={() => setDrawingTool("magnifier")}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-bold transition-all ${drawingTool === "magnifier" ? "bg-white dark:bg-gray-600 text-indigo-600 dark:text-indigo-400 shadow-sm border border-gray-200/50 dark:border-gray-500" : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"}`}
                        title="Zoom (Shift+Z)"
                      >
                        <ZoomIn className="w-3.5 h-3.5" /> Zoom
                      </button>
                    </div>

                    <div
                      className={
                        drawingTool === "laser" ||
                          drawingTool === "text" ||
                          drawingTool === "magnifier"
                          ? "opacity-50 pointer-events-none transition-opacity flex flex-col gap-4 mt-2"
                          : "transition-opacity flex flex-col gap-4 mt-2"
                      }
                    >
                      <div>
                        <div className="flex justify-between text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2">
                          <span>Color</span>
                        </div>
                        <div className="flex gap-2 items-center flex-wrap">
                          {[
                            "#ef4444",
                            "#3b82f6",
                            "#22c55e",
                            "#facc15",
                            "#000000",
                            "#ffffff",
                          ].map((c) => (
                            <button
                              key={c}
                              onClick={() => setPenColor(c)}
                              className={`w-5 h-5 rounded-full border-2 ${penColor === c ? "border-gray-900 dark:border-white scale-110" : "border-transparent hover:scale-110"} transition-all shadow-sm`}
                              style={{ backgroundColor: c }}
                            />
                          ))}
                          <input
                            type="color"
                            value={penColor}
                            onChange={(e) => setPenColor(e.target.value)}
                            className="w-6 h-6 ml-1 cursor-pointer border-0 rounded overflow-hidden bg-transparent"
                            title="Custom Color"
                          />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2">
                          <span>Size</span>
                          <span className="text-blue-600 dark:text-blue-400 font-bold">
                            {penSize}px
                          </span>
                        </div>
                        <input
                          type="range"
                          min="2"
                          max="24"
                          value={penSize}
                          onChange={(e) => setPenSize(Number(e.target.value))}
                          className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
                        />
                      </div>
                    </div>
                    <button
                      onClick={clearCanvas}
                      className="w-full py-2 text-red-500 dark:text-red-400 bg-red-50 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-900/40 rounded-lg border border-red-200/50 dark:border-red-900/50 transition-colors flex items-center justify-center gap-1.5 text-xs font-bold"
                    >
                      <Trash2 className="w-4 h-4" /> Clear Canvas
                    </button>
                  </div>
                )}
              </div>

              <div className="mb-1.5 pb-1.5 border-b border-gray-100 dark:border-gray-800/60 last:border-0 last:pb-0 last:mb-0">
                <div className="relative">
                  {!canUsePremium && (
                    <div className="absolute inset-0 z-10 bg-gray-50/40 dark:bg-gray-900/60 backdrop-blur-[1.5px] rounded-xl flex items-center justify-center mt-6">
                      <a
                        href="/pricing"
                        className="bg-gradient-to-r from-amber-500 to-orange-600 text-white text-[10px] font-bold px-3 py-1.5 rounded-full shadow-lg flex items-center gap-1.5 hover:scale-105 transition-transform cursor-pointer"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="w-3 h-3"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                        >
                          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                        </svg>
                        Premium Only
                      </a>
                    </div>
                  )}
                  <div
                    className={`text-sm font-bold text-gray-700 dark:text-gray-300 mb-3 flex items-center justify-between ${!canUsePremium ? "opacity-50" : ""}`}
                  >
                    <span className="flex items-center gap-2">
                      <Stamp className="w-4 h-4 text-indigo-500" /> Watermark
                    </span>
                    <button
                      onClick={() => setWmVisible(!wmVisible)}
                      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none ${wmVisible ? "bg-blue-600" : "bg-gray-300 dark:bg-gray-700"}`}
                    >
                      <span
                        className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${wmVisible ? "translate-x-5" : "translate-x-1"}`}
                      />
                    </button>
                  </div>
                  {wmVisible && (
                    <div
                      className={`flex flex-col gap-3 bg-gray-50 dark:bg-gray-800/80 p-2.5 rounded-xl border border-gray-100 dark:border-gray-700 shadow-inner ${!canUsePremium ? "opacity-50 pointer-events-none select-none" : ""}`}
                    >
                      <input
                        type="text"
                        value={wmText}
                        onChange={(e) => setWmText(e.target.value)}
                        placeholder="Watermark Text"
                        className="w-full text-sm bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-gray-700 dark:text-gray-200 font-semibold"
                      />
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-gray-500 dark:text-gray-400 w-16 whitespace-nowrap">
                          Opacity
                        </span>
                        <input
                          type="range"
                          min="0"
                          max="0.6"
                          step="0.01"
                          value={wmOpacity}
                          onChange={(e) => setWmOpacity(Number(e.target.value))}
                          className="flex-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
                        />
                        <span className="text-xs font-bold text-blue-600 dark:text-blue-400 w-10 text-right bg-blue-50 dark:bg-blue-900/30 px-1 py-0.5 rounded">
                          {Math.round(wmOpacity * 100)}%
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-gray-500 dark:text-gray-400 w-16 whitespace-nowrap">
                          Size
                        </span>
                        <input
                          type="range"
                          min="10"
                          max="100"
                          step="1"
                          value={wmSize}
                          onChange={(e) => setWmSize(Number(e.target.value))}
                          className="flex-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
                        />
                        <span className="text-xs font-bold text-blue-600 dark:text-blue-400 w-10 text-right bg-blue-50 dark:bg-blue-900/30 px-1 py-0.5 rounded">
                          {wmSize}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-gray-500 dark:text-gray-400 w-16 whitespace-nowrap">
                          Spacing
                        </span>
                        <input
                          type="range"
                          min="50"
                          max="500"
                          step="5"
                          value={wmSpacing}
                          onChange={(e) => setWmSpacing(Number(e.target.value))}
                          className="flex-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
                        />
                        <span className="text-xs font-bold text-blue-600 dark:text-blue-400 w-10 text-right bg-blue-50 dark:bg-blue-900/30 px-1 py-0.5 rounded">
                          {wmSpacing}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

    </>
  );
}

"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Square, Circle, Trophy, BarChart2, Camera, LayoutGrid, ChevronsRight } from "lucide-react";
import { toBanglaNumber } from "../data/localeMaps";
import { SevenSegmentDigit, SevenSegmentColon } from "./SevenSegmentClock";
import { LiveSubscriberFeed, StreamEngagementWidget } from "./YouTubeBrandingOverlay";
import { PresenterPip } from "./PresenterPip";
import { getStudioChromeTheme } from "../data/studioChromeThemes";

export function RightSidebar({
  chromeTheme,
  L,
  answeredSlidesRef,
  classLine,
  currentSlide,
  fetchLeaderboard,
  headerScale,
  isScoreVisible,
  isSpeaking,
  isTimerEnabled,
  isWebcamActive,
  mode,
  questions,
  saveFinalScore,
  sessionScore,
  setCurrentSlide,
  setIsFinalScoreOpen,
  setIsLeaderboardOpen,
  setIsScoreVisible,
  setSelectedOption,
  setStep,
  setTimerSeconds,
  setWebcamShape,
  timerDisplay,
  toggleWebcam,
  uiLang,
  webcamShape,
  webcamVideoRef,
}: any) {
  const theme = getStudioChromeTheme(chromeTheme);
  return (
    <>
        {/* Right Sidebar Column */}
        <div className={`hidden xl:flex w-[200px] h-full min-h-0 shrink-0 flex-col gap-2 p-2 rounded-none transition-colors duration-500 ${theme.rightSidebar} z-10`}>
          {/* প্রশ্ন প্যালেট (Question Navigation Palette) */}
          <div className="flex-1 min-h-0 w-full rounded-2xl bg-[#040d21]/90 border border-blue-400/25 shadow-[0_8px_24px_rgba(0,0,0,0.6)] p-2 flex flex-col overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between pb-2 mb-1.5 border-b border-white/10 shrink-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="w-5 h-5 rounded-md bg-amber-400/15 flex items-center justify-center shrink-0">
                  <LayoutGrid className="w-3.5 h-3.5 text-amber-400" strokeWidth={2.5} />
                </span>
                <span className="text-[13px] font-black text-white tracking-tight truncate">
                  {uiLang === "bn" ? "প্রশ্ন প্যালেট" : "Questions"}
                </span>
              </div>
              <ChevronsRight className="w-4 h-4 text-blue-400/50 shrink-0" />
            </div>

            {/* 6-Column Number Grid */}
            <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar pr-0.5">
              <div className="grid grid-cols-6 gap-1">
                {(questions || []).map((_: any, idx: number) => {
                  const isCurrent = currentSlide === idx;
                  const isAnswered = answeredSlidesRef?.current?.has(idx);

                  let btnClass =
                    "h-6 w-full rounded-md flex items-center justify-center text-[10px] font-extrabold transition-all cursor-pointer select-none tabular-nums ";

                  if (isCurrent) {
                    btnClass +=
                      "bg-gradient-to-b from-[#facc15] to-[#eab308] text-slate-950 font-black shadow-[0_0_8px_rgba(250,204,21,0.5)] scale-[1.04] z-10";
                  } else if (isAnswered) {
                    btnClass +=
                      "bg-gradient-to-b from-[#16a34a] to-[#15803d] hover:from-[#22c55e] hover:to-[#16a34a] text-white border border-emerald-400/35 shadow-xs";
                  } else {
                    btnClass +=
                      "bg-[#162d54] hover:bg-[#1f3f75] text-white/95 border border-blue-400/15";
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => {
                        setCurrentSlide?.(idx);
                        setStep?.(mode === "read" ? 2 : 0);
                        setSelectedOption?.(null);
                        setTimerSeconds?.(0);
                      }}
                      className={btnClass}
                      title={`${uiLang === "bn" ? "প্রশ্ন" : "Question"} ${idx + 1}`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom Status Legend */}
            <div className="pt-2 mt-1.5 border-t border-white/10 flex items-center justify-between gap-1 shrink-0 text-[9.5px] font-bold">
              <span className="flex items-center gap-1 text-white/95 whitespace-nowrap">
                <span className="w-2.5 h-2.5 rounded-full bg-[#22c55e] shrink-0" />
                {uiLang === "bn" ? "উত্তর হয়েছে" : "Done"}
              </span>
              <span className="flex items-center gap-1 text-amber-400 whitespace-nowrap">
                <span className="w-2.5 h-2.5 rounded-full bg-[#facc15] shrink-0" />
                {uiLang === "bn" ? "বর্তমান" : "Now"}
              </span>
              <span className="flex items-center gap-1 text-slate-300 whitespace-nowrap">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-300 shrink-0" />
                {uiLang === "bn" ? "বাকি" : "Left"}
              </span>
            </div>
          </div>

          {/* Bottom spacer reserved under the floating draggable/resizable PresenterPip */}
          <div className="h-[220px] shrink-0 pointer-events-none" />
        </div>

        {/* Floating, Draggable & Resizable Broadcast Presenter Window */}
        <PresenterPip
          isWebcamActive={isWebcamActive}
          webcamVideoRef={webcamVideoRef}
          webcamShape={webcamShape}
          setWebcamShape={setWebcamShape}
          toggleWebcam={toggleWebcam}
          isSpeaking={isSpeaking}
        />

        {/* ── Session Score Overlay ── */}
        <AnimatePresence>
          {isScoreVisible && (
            <motion.div
              key="score-overlay"
              initial={{ x: 80, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 80, opacity: 0 }}
              className="fixed top-20 right-4 z-[60] bg-gradient-to-br from-emerald-600 to-teal-700 dark:from-emerald-800 dark:to-teal-900 border border-teal-500/30 rounded-2xl shadow-[0_10px_40px_rgba(4,47,46,0.5)] p-4 w-52 text-white"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-sm text-white flex items-center gap-2 drop-shadow-sm">
                  <BarChart2 className="w-4 h-4 text-emerald-300" />
                  {L.sessionScore}
                </h3>
                <button
                  onClick={() => setIsScoreVisible(false)}
                  className="p-1 text-teal-200 hover:text-white bg-teal-800/30 hover:bg-teal-800/60 rounded-full transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="flex items-center gap-1.5 font-semibold text-emerald-100">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block shadow-[0_0_8px_rgba(52,211,153,0.5)]"></span>
                    {L.correct}
                  </span>
                  <motion.span
                    key={sessionScore.correct}
                    initial={{ scale: 1.5, color: '#a7f3d0' }}
                    animate={{ scale: 1, color: '#ffffff' }}
                    transition={{ type: 'spring', stiffness: 300, damping: 10 }}
                    className="font-black text-white inline-block"
                  >
                    {uiLang === "bn"
                      ? toBanglaNumber(sessionScore.correct)
                      : sessionScore.correct}
                  </motion.span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="flex items-center gap-1.5 font-semibold text-rose-200">
                    <span className="w-2 h-2 rounded-full bg-rose-400 inline-block shadow-[0_0_8px_rgba(251,113,133,0.5)]"></span>
                    {L.wrong}
                  </span>
                  <span className="font-black text-white">
                    {uiLang === "bn"
                      ? toBanglaNumber(sessionScore.wrong)
                      : sessionScore.wrong}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="flex items-center gap-1.5 font-semibold text-teal-200">
                    <span className="w-2 h-2 rounded-full bg-teal-400 inline-block"></span>
                    {L.unanswered}
                  </span>
                  <span className="font-black text-teal-100">
                    {uiLang === "bn"
                      ? toBanglaNumber(
                        questions.length -
                        sessionScore.correct -
                        sessionScore.wrong,
                      )
                      : questions.length -
                      sessionScore.correct -
                      sessionScore.wrong}
                  </span>
                </div>
              </div>
              {/* Progress bar */}
              <div className="mt-3 h-2 bg-teal-900/50 rounded-full overflow-hidden flex gap-0.5 shadow-inner">
                <div
                  className="bg-green-500 h-full rounded-full transition-all"
                  style={{
                    width: `${(sessionScore.correct / questions.length) * 100}%`,
                  }}
                />
                <div
                  className="bg-red-500 h-full rounded-full transition-all"
                  style={{
                    width: `${(sessionScore.wrong / questions.length) * 100}%`,
                  }}
                />
              </div>
              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => {
                    const aid = `presentation_${classLine.substring(0, 40)}`;
                    fetchLeaderboard(aid);
                    setIsLeaderboardOpen(true);
                  }}
                  className="flex-1 text-[10px] font-bold py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors flex items-center justify-center gap-1"
                >
                  <Trophy className="w-3 h-3" />
                  {L.leaderboard}
                </button>
                <button
                  onClick={async () => {
                    await saveFinalScore();
                    setIsFinalScoreOpen(true);
                  }}
                  className="flex-1 text-[10px] font-bold py-1.5 rounded-lg bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/50 transition-colors"
                >
                  {L.finalScore}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

    </>
  );
}

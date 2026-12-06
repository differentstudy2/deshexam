"use client";

import React from "react";
import { motion } from "framer-motion";
import { X, Lightbulb } from "lucide-react";
import { toBanglaNumber } from "../data/localeMaps";
import { ColorfulTaxonomy } from "./YouTubeBrandingOverlay";
import { getStudioChromeTheme } from "../data/studioChromeThemes";

export function TopControlBar({
  chromeTheme,
  displayTitle,
  displayTaxonomy,
  closePresentation,
  currentSlide,
  headerScale,
  headerTitleAlign,
  headerTitleScale,
  isExpEnabled,
  isScoreVisible,
  questions,
  sessionScore,
  setIsExpEnabled,
  setIsScoreVisible,
  showHeader,
  showLogo,
  uiLang,
}: any) {
  const theme = getStudioChromeTheme(chromeTheme);
  return (
    <>
          {/* Header */}
          {showHeader && (
            <div
              className={`shrink-0 ${theme.topBar} w-full z-30 relative transition-all duration-500`}
              style={{
                boxShadow: theme.topShadow,
              }}
            >
              {/* Mobile Header Row */}
              <div className="flex md:hidden relative items-center justify-between px-3 py-3 gap-2">
                {/* Left: Logo + Title */}
                <div className="flex items-center gap-3 min-w-0 flex-1 px-1">
                  {showLogo && (
                    <img
                      src="/icons/icon-192x192.png"
                      alt="DeshExam"
                      className="w-10 h-10 shrink-0 object-contain drop-shadow-sm rounded-[10px] bg-white p-[3px]"
                    />
                  )}
                  <div className="flex flex-col min-w-0">
                    <h1 className="text-white/95 font-bold text-[15px] leading-tight truncate drop-shadow-sm">
                      {displayTitle}
                    </h1>
                    {displayTaxonomy && (
                      <p className="font-bold text-[11px] leading-tight mt-0.5 truncate drop-shadow-sm">
                        <ColorfulTaxonomy text={displayTaxonomy} />
                      </p>
                    )}
                  </div>
                </div>
                {/* Right: X */}
                <div className="flex items-center shrink-0 pr-1 pb-1">
                  <button
                    onClick={closePresentation}
                    className="bg-white/10 hover:bg-white/20 rounded-full text-white border border-white/20 flex items-center justify-center w-8 h-8 transition-colors shadow-sm"
                  >
                    <X className="w-4 h-4" strokeWidth={2.5} />
                  </button>
                </div>

                {/* Drop-down Tab for Scores (Left) */}
                <button
                  onClick={() => setIsScoreVisible(!isScoreVisible)}
                  className="absolute -bottom-6 left-0 h-6 w-[115px] bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 pr-4 pl-3 flex items-center justify-center rounded-br-[1.1rem] shadow-[0_4px_10px_rgba(0,0,0,0.3)] border-b border-r border-indigo-400/30 z-20 gap-2 hover:brightness-110 active:scale-95 transition-all cursor-pointer"
                >
                  <span className="text-white font-extrabold text-[10px] whitespace-nowrap drop-shadow-md flex items-center gap-1">
                    <span className="text-emerald-200">✓</span>
                    <motion.span
                      key={sessionScore.correct}
                      initial={{ scale: 2, color: '#6ee7b7' }}
                      animate={{ scale: 1, color: '#ffffff' }}
                      transition={{ type: 'spring', stiffness: 300, damping: 10 }}
                      className="inline-block"
                    >
                      {uiLang === "bn"
                        ? toBanglaNumber(sessionScore.correct)
                        : sessionScore.correct}
                    </motion.span>
                  </span>
                  <span className="text-white/40 text-[10px] pb-0.5">|</span>
                  <span className="text-white font-extrabold text-[10px] whitespace-nowrap drop-shadow-md flex items-center gap-1">
                    <span className="text-rose-200">✗</span>
                    {uiLang === "bn"
                      ? toBanglaNumber(sessionScore.wrong)
                      : sessionScore.wrong}
                  </span>
                  {/* Inner Curve (Concave) */}
                  <svg
                    className="absolute top-0 -right-[14px] w-[14px] h-[14px] text-purple-600 pointer-events-none"
                    fill="currentColor"
                    viewBox="0 0 16 16"
                  >
                    <path d="M0 16V0h16C7.2 0 0 7.2 0 16z" />
                  </svg>
                </button>

                {/* Drop-down Tab for Question Number (Right) */}
                <div className="absolute -bottom-6 right-0 h-6 w-[115px] bg-gradient-to-r from-fuchsia-600 to-pink-600 pl-4 pr-3 flex items-center justify-center rounded-bl-[1.1rem] shadow-[0_4px_10px_rgba(0,0,0,0.3)] border-b border-l border-pink-400/30 z-20">
                  <span className="text-white font-extrabold tracking-widest text-[10px] whitespace-nowrap drop-shadow-md">
                    {uiLang === "bn"
                      ? `প্রশ্ন ${toBanglaNumber(currentSlide + 1).padStart(2, "০")} / ${toBanglaNumber(questions.length).padStart(2, "০")}`
                      : `QUESTION ${String(currentSlide + 1).padStart(2, "0")} OF ${String(questions.length).padStart(2, "0")}`}
                  </span>
                  {/* Inner Curve (Concave) */}
                  <svg
                    className="absolute top-0 -left-[14px] w-[14px] h-[14px] text-fuchsia-600"
                    fill="currentColor"
                    viewBox="0 0 16 16"
                  >
                    <path d="M16 16V0H0c8.8 0 16 7.2 16 16z" />
                  </svg>
                </div>
              </div>

              {/* Desktop Header Row */}
              <div
                className="hidden md:flex flex-row justify-between items-center px-5 relative"
                style={{
                  paddingTop: `${0.75 * headerScale}rem`,
                  paddingBottom: `${0.75 * headerScale}rem`,
                  gap: `${0.5 * headerScale}rem`,
                }}
              >
                {/* Desktop Logo */}
                {showLogo && (
                  <div className="flex items-center gap-3 shrink-0">
                    <img
                      src="/icons/icon-192x192.png"
                      alt="DeshExam"
                      style={{ height: `${2.25 * headerScale}rem` }}
                      className="w-auto object-contain drop-shadow-sm rounded-full bg-white p-1"
                    />
                    <div className="flex flex-col justify-center select-none">
                      <div
                        className="flex items-center gap-1.5 font-black leading-tight tracking-tight drop-shadow-sm"
                        style={{ fontSize: `${1.15 * headerScale}rem` }}
                      >
                        <span className="text-[#FF9F57] font-black tracking-tight drop-shadow-sm">
                          DESH
                        </span>
                        <span className="text-white font-black tracking-tight drop-shadow-sm">
                          EXAM
                        </span>
                      </div>
                      <div
                        className="flex items-center gap-1 font-extrabold tracking-widest uppercase mt-0.5"
                        style={{ fontSize: `${0.55 * headerScale}rem` }}
                      >
                        <span className="text-orange-300">Learn</span>
                        <span className="text-white/60 font-bold">•</span>
                        <span className="text-white/80">Practice</span>
                        <span className="text-white/60 font-bold">•</span>
                        <span className="text-emerald-300">Succeed</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Desktop Title */}
                <div
                  className={`flex-1 px-6 flex flex-col justify-center ${headerTitleAlign === "left" ? "items-start text-left" : headerTitleAlign === "right" ? "items-end text-right" : "items-center text-center"}`}
                >
                  <h1
                    className="font-extrabold text-white dark:text-gray-100 tracking-tight line-clamp-none drop-shadow-sm"
                    style={{
                      fontSize: `${1.1 * headerScale * headerTitleScale}rem`,
                    }}
                  >
                    {displayTitle}
                  </h1>
                  {displayTaxonomy && (
                    <div
                      className="flex items-center flex-wrap gap-1 font-bold tracking-wider uppercase mt-1"
                      style={{
                        fontSize: `${0.72 * headerScale * headerTitleScale}rem`,
                      }}
                    >
                      <ColorfulTaxonomy text={displayTaxonomy} />
                    </div>
                  )}
                </div>

                {/* Desktop Actions (Close Button) */}
                <div className="flex items-center gap-2.5 justify-end shrink-0">
                  <button
                    onClick={closePresentation}
                    className="bg-white/10 hover:bg-white/20 rounded-full text-white shadow-sm border border-white/20 transition-all hover:scale-105 flex items-center justify-center shrink-0"
                    style={{
                      width: `${2.75 * headerScale}rem`,
                      height: `${2.75 * headerScale}rem`,
                    }}
                    title="Close Presentation"
                  >
                    <X
                      style={{
                        width: `${1.4 * headerScale}rem`,
                        height: `${1.4 * headerScale}rem`,
                      }}
                      strokeWidth={2.5}
                    />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Mobile Centered Progress Bar */}
          <div className="md:hidden w-1/2 mx-auto h-1.5 mt-2.5 mb-1 bg-black/10 dark:bg-slate-800 rounded-full shrink-0 z-20 overflow-hidden shadow-inner">
            <div
              className="h-full bg-gradient-to-r from-pink-500 to-amber-400 dark:from-pink-500 dark:to-amber-400 transition-all duration-500 ease-out rounded-full"
              style={{
                width: `${Math.max(3, ((currentSlide + 1) / Math.max(1, questions.length)) * 100)}%`,
              }}
            ></div>
          </div>

          {/* Mobile Explanation Toggle */}
          <div className="md:hidden w-full h-0 relative z-30 shrink-0">
            <div className="absolute top-2 left-0.5">
              <button
                onClick={() => setIsExpEnabled(!isExpEnabled)}
                className={`flex items-center justify-center w-6 h-6 rounded-full border transition-all ${isExpEnabled ? "bg-amber-100 border-amber-300 dark:bg-amber-900/30 dark:border-amber-700/50 shadow-[0_0_8px_rgba(251,191,36,0.3)]" : "bg-white/80 dark:bg-gray-800/80 border-gray-200 dark:border-gray-700 shadow-sm backdrop-blur-sm"}`}
                title="Toggle Explanation"
              >
                <Lightbulb
                  className={`w-4 h-4 ${isExpEnabled ? "text-amber-500 fill-amber-500/20" : "text-gray-400"}`}
                />
              </button>
            </div>
          </div>

    </>
  );
}

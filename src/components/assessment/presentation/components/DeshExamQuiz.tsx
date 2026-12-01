"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, Check, Lightbulb, ListChecks, Star, BarChart2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { remarkPluginsList, rehypePluginsList } from "../utils/markdownPlugins";
import Confetti from "react-dom-confetti";
import { CONFETTI_CONFIG } from "../data/celebrationData";
import { getOptionLabel, toBanglaNumber, TRANSITION_VARIANTS } from "../data/localeMaps";
import { MetallicScrew } from "./MetallicScrew";
import { PresentationLaunchScreen } from "./PresentationLaunchScreen";
import { PresentationResultScreen } from "./PresentationResultScreen";

export function DeshExamQuiz({
  displayTitle,
  displayTaxonomy,
  durationMin,
  negativeMarking,
  typeLabel,
  parsedOptions,
  activeTTSBlock,
  animSpeed,
  bgBlur = 0,
  bgTheme,
  closePresentation,
  consecutiveCorrect,
  contentZoom,
  currentSlide,
  currentYoutubeTimer,
  dingAudioRef,
  eliminatedOptions,
  handleContentTouchEnd,
  handleContentTouchMove,
  handleContentWheel,
  isCelebrationSoundEnabled,
  isConfettiActive,
  isDarkMode,
  isExpEnabled,
  isMagnified,
  isManualExpOpen,
  isOptionExpEnabled,
  isSavingImage,
  magnifierPos,
  mode,
  nextStep,
  onRetake,
  optBgColor,
  optTextColor,
  optionsLayout,
  panOffset,
  popAudioRef,
  presentationStage,
  prevStep,
  q,
  qBgColor,
  qTextColor,
  questions,
  scrollContainerRef,
  selectedOption,
  sessionScore,
  setConsecutiveCorrect,
  setEliminatedOptions,
  setFloatingScores,
  setIsConfettiActive,
  setIsManualExpOpen,
  setSelectedOption,
  setStep,
  step,
  transitionType,
  triggerCelebration,
  ttsAnimation,
  ttsDuration,
  ttsHighlightStyle,
  uiLang,
  updateSessionScore,
  wowAudioRef,
  wrongAudioRef,
  youtubeTimerDuration,
}: any) {
  return (
    <>
          {/* Full-screen clipped Confetti Layer (outside scroll container so particles never trigger scrollbars) */}
          <div className="fixed inset-0 z-[60] pointer-events-none overflow-hidden flex items-center justify-center">
            <Confetti active={isConfettiActive} config={CONFETTI_CONFIG} />
          </div>

          {/* Main Content Area */}
          <div
            ref={scrollContainerRef}
            className={`flex-1 w-full min-h-0 relative flex flex-col items-center z-10 bg-transparent ${
              presentationStage !== "slides"
                ? "p-0 m-0 overflow-hidden"
                : "px-0 md:px-24 py-0 md:py-5 overflow-y-auto overflow-x-hidden custom-scrollbar md:gap-6"
            }`}
            style={
              presentationStage === "slides" && bgBlur > 0
                ? {
                    backdropFilter: `blur(${bgBlur}px)`,
                    WebkitBackdropFilter: `blur(${bgBlur}px)`,
                  }
                : undefined
            }
          >
            {/* Zoomable Content Wrapper */}
            <div
              className={`w-full flex flex-col items-center flex-1 min-h-0 transition-transform duration-100 ease-out ${
                presentationStage !== "slides" ? "h-full" : ""
              }`}
              style={
                isMagnified
                  ? {
                    transform: "scale(1.7)",
                    transformOrigin: `${magnifierPos.x}% ${magnifierPos.y}%`,
                  }
                  : contentZoom !== 1
                    ? {
                      transform: `scale(${contentZoom}) translate(${panOffset.x}px, ${panOffset.y}px)`,
                      transformOrigin: "center center",
                    }
                    : {}
              }
              onWheel={handleContentWheel}
              onTouchMove={handleContentTouchMove}
              onTouchEnd={handleContentTouchEnd}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={presentationStage === "slides" ? currentSlide : presentationStage}
                  initial={{ ...(TRANSITION_VARIANTS as any)[transitionType].initial }}
                  animate={{ opacity: 1, x: 0, y: 0, scale: 1, rotateY: 0 }}
                  exit={{ ...(TRANSITION_VARIANTS as any)[transitionType].exit }}
                  transition={{ duration: animSpeed, ease: "easeOut" }}
                  className={`w-full flex flex-col items-center flex-1 min-h-0 md:gap-0 gap-0 ${
                    presentationStage !== "slides" ? "h-full" : ""
                  }`}
                >
                  {presentationStage === "intro" && (
                    <PresentationLaunchScreen
                      displayTitle={displayTitle}
                      displayTaxonomy={displayTaxonomy}
                      questionCount={questions?.length || 0}
                      durationMin={durationMin}
                      negativeMarking={negativeMarking}
                      typeLabel={typeLabel}
                      isDarkMode={isDarkMode}
                      uiLang={uiLang}
                      onStart={nextStep}
                    />
                  )}

                  {presentationStage === "outro" && (
                    <PresentationResultScreen
                      displayTitle={displayTitle}
                      displayTaxonomy={displayTaxonomy}
                      questionCount={questions?.length || 0}
                      sessionScore={sessionScore}
                      isDarkMode={isDarkMode}
                      uiLang={uiLang}
                      onRetake={onRetake}
                      onFinish={closePresentation}
                    />
                  )}

                  {presentationStage === "slides" && (
                    <>
                      {/* Mobile Unified White Card Wrapper */}
                      <div className="md:hidden w-full px-4 pt-4 pb-3 flex flex-col gap-3">
                        {/* Question Card */}
                        <div
                          className={`relative rounded-t-[1rem] rounded-b-[0.3rem] shadow-md overflow-visible border-t-4 border-t-blue-500 mt-3 transition-colors duration-300 ${qBgColor !== "transparent" && !qBgColor.startsWith("#") ? qBgColor : bgTheme === "video" ? "bg-black/40 border border-white/10 backdrop-blur-md" : isDarkMode ? "bg-slate-800 border border-slate-700" : "bg-white border border-gray-100"}`}
                          style={{
                            backgroundColor:
                              qBgColor !== "transparent" && qBgColor.startsWith("#")
                                ? qBgColor
                                : undefined,
                            ...(bgTheme === "dots"
                              ? {
                                backgroundImage: `radial-gradient(${isDarkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.06)"} 1.5px, transparent 1.5px)`,
                                backgroundSize: "12px 12px",
                              }
                              : bgTheme === "grid"
                                ? {
                                  backgroundImage: `linear-gradient(to right, ${isDarkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.05)"} 1px, transparent 1px), linear-gradient(to bottom, ${isDarkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.05)"} 1px, transparent 1px)`,
                                  backgroundSize: "12px 12px",
                                }
                                : {}),
                          }}
                        >
                          {/* Mobile Question Number Pill (Top Center) */}
                          <div className="absolute -top-[1.15rem] left-1/2 -translate-x-1/2 z-20 flex items-center bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full shadow-md border-2 border-white dark:border-slate-800 px-4 py-1.5 whitespace-nowrap">
                            <span className="font-extrabold text-[13px] font-mono leading-none pt-[1px] text-white uppercase tracking-wider drop-shadow-sm">
                              {uiLang === "bn"
                                ? `প্রশ্ন ${toBanglaNumber(currentSlide + 1).padStart(2, "০")}`
                                : `Q ${String(currentSlide + 1).padStart(2, "0")}`}
                            </span>
                          </div>{" "}
                          {/* Mobile Question Text */}
                          <div className="px-5 pb-4 pt-6">
                            <div
                              data-read-cursor-target="question"
                              className={`prose dark:prose-invert max-w-none w-full prose-p:font-extrabold text-[length:var(--q-size)] leading-relaxed text-left font-extrabold [&_*]:!text-[length:var(--q-size)] [&_*]:!leading-relaxed [&_*]:!m-0 ${qTextColor !== "default" ? "text-[var(--q-color)] [&_*]:!text-[var(--q-color)]" : bgTheme === "video" ? "text-white [&_*]:!text-white" : "text-slate-900 dark:text-white [&_*]:!text-slate-900 dark:[&_*]:!text-white"} ${activeTTSBlock === "question" ? "scale-[1.01] origin-left transition-all duration-300" : "transition-all duration-300"}`}
                              style={
                                {
                                  "--q-color":
                                    qTextColor !== "default"
                                      ? qTextColor
                                      : undefined,
                                } as React.CSSProperties
                              }
                            >
                              <ReactMarkdown
                                remarkPlugins={remarkPluginsList}
                                rehypePlugins={rehypePluginsList}
                              >
                                {q.questionText}
                              </ReactMarkdown>
                            </div>
                            {q.statements && q.statements.length > 0 && (
                              <div className="mt-2 flex flex-col gap-1 w-full pl-3 border-l-4 border-indigo-200 dark:border-indigo-800/50">
                                {q.statements.map((stmt: string, sIdx: number) => (
                                  <div
                                    key={sIdx}
                                    className="prose dark:prose-invert max-w-none w-full text-[calc(var(--q-size)*0.85)] leading-snug text-left font-bold text-slate-700 dark:text-gray-300"
                                  >
                                    <ReactMarkdown
                                      remarkPlugins={remarkPluginsList}
                                      rehypePlugins={rehypePluginsList}
                                    >
                                      {stmt}
                                    </ReactMarkdown>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Mobile Options */}
                        {!(
                          (step >= 2 && q.explanation && isExpEnabled) ||
                          isManualExpOpen
                        ) &&
                          parsedOptions.length > 0 && (
                            <div className="flex flex-col gap-2.5">
                              {parsedOptions.map(
                                (
                                  opt: { key: string; text: string },
                                  oIdx: number,
                                ) => {
                                  const isCorrect =
                                    q.correctAnswer &&
                                    q.correctAnswer.toLowerCase().includes(opt.key);
                                  const optLetter = getOptionLabel(opt.key, uiLang);
                                  const showCorrect = step >= 1 && isCorrect;
                                  const showWrong = step >= 1 && !isCorrect;
                                  const isSelected = selectedOption === opt.key;
                                  const isEliminated = eliminatedOptions.includes(
                                    opt.key,
                                  );

                                  const mobileColors = [
                                    {
                                      bg: "bg-[#4285F4]",
                                      selectedBg: "bg-blue-50 dark:bg-blue-950",
                                      selectedBorder: "border-[#4285F4]",
                                      border: "border-[#4285F4]/40",
                                    },
                                    {
                                      bg: "bg-[#34A853]",
                                      selectedBg: "bg-green-50 dark:bg-green-950",
                                      selectedBorder: "border-[#34A853]",
                                      border: "border-[#34A853]/40",
                                    },
                                    {
                                      bg: "bg-[#F9AB00]",
                                      selectedBg: "bg-yellow-50 dark:bg-yellow-950",
                                      selectedBorder: "border-[#F9AB00]",
                                      border: "border-[#F9AB00]/40",
                                    },
                                    {
                                      bg: "bg-[#EA4335]",
                                      selectedBg: "bg-red-50 dark:bg-red-950",
                                      selectedBorder: "border-[#EA4335]",
                                      border: "border-[#EA4335]/40",
                                    },
                                  ];
                                  const mc =
                                    mobileColors[oIdx % mobileColors.length];

                                  let rowBg =
                                    optBgColor !== "default" && !optBgColor.startsWith("#")
                                      ? optBgColor
                                      : bgTheme === "video"
                                        ? "bg-black/40 backdrop-blur-md"
                                        : "bg-[rgba(15,23,42,0.09)] dark:bg-slate-800";
                                  let rowBorder =
                                    bgTheme === "video"
                                      ? "border border-white/10"
                                      : `border ${mc.border} dark:border-slate-700`;
                                  let textOpacity = "";
                                  if (isEliminated && step === 0) {
                                    textOpacity = "opacity-40 grayscale";
                                  } else if (isSelected && step === 0) {
                                    rowBg = mc.selectedBg;
                                    rowBorder = `border border-l-4 ${mc.selectedBorder}`;
                                  } else if (showCorrect) {
                                    rowBg = "bg-green-50 dark:bg-green-950";
                                    rowBorder =
                                      "border border-l-4 border-[#34A853]";
                                  } else if (showWrong && isSelected) {
                                    rowBg = "bg-red-50 dark:bg-red-950";
                                    rowBorder =
                                      "border border-l-4 border-[#EA4335]";
                                  }

                                  return (
                                    <div
                                      id={`mobile-option-card-${opt.key}`}
                                      key={oIdx}
                                      className={`relative flex items-center gap-3 px-4 py-2 rounded-2xl shadow-md cursor-pointer active:scale-[0.99] select-none transition-all duration-150 ${rowBg} ${rowBorder} ${textOpacity}`}
                                      style={{
                                        animationDuration: (ttsAnimation === 'typewriter' && activeTTSBlock === `option-card-${opt.key}`) ? `${ttsDuration}s` : undefined,
                                        backgroundColor:
                                          optBgColor !== "default" &&
                                            optBgColor.startsWith("#")
                                            ? optBgColor
                                            : undefined,
                                        ...(bgTheme === "dots"
                                          ? {
                                            backgroundImage: `radial-gradient(${isDarkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.06)"} 1.5px, transparent 1.5px)`,
                                            backgroundSize: "12px 12px",
                                          }
                                          : bgTheme === "grid"
                                            ? {
                                              backgroundImage: `linear-gradient(to right, ${isDarkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.05)"} 1px, transparent 1px), linear-gradient(to bottom, ${isDarkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.05)"} 1px, transparent 1px)`,
                                              backgroundSize: "12px 12px",
                                            }
                                            : {}),
                                      }}
                                      onClick={(e: any) => {
                                        if (step === 0 && !isEliminated) {
                                          setSelectedOption(opt.key);
                                          setStep(1);
                                          if (q.correctAnswer) {
                                            // Trigger confetti and celebration if correct
                                            if (
                                              q.correctAnswer
                                                .toLowerCase()
                                                .trim()
                                                .includes(opt.key)
                                            ) {
                                              const newConsecutive =
                                                consecutiveCorrect + 1;
                                              setConsecutiveCorrect(newConsecutive);
                                              setIsConfettiActive(true);

                                              triggerCelebration(newConsecutive);

                                              if (
                                                newConsecutive > 0 &&
                                                newConsecutive % 5 === 0
                                              ) {
                                                // Play WOW sound every 5 consecutive correct answers
                                                if (wowAudioRef.current) {
                                                  wowAudioRef.current.currentTime = 0;
                                                  wowAudioRef.current
                                                    .play()
                                                    .catch((e: any) =>
                                                      console.warn(
                                                        "Wow audio failed:",
                                                        e,
                                                      ),
                                                    );
                                                }
                                              } else {
                                                if (
                                                  !isCelebrationSoundEnabled &&
                                                  popAudioRef.current
                                                ) {
                                                  popAudioRef.current.currentTime = 0;
                                                  popAudioRef.current
                                                    .play()
                                                    .catch((e: any) =>
                                                      console.warn(
                                                        "Pop audio failed:",
                                                        e,
                                                      ),
                                                    );
                                                }
                                                if (dingAudioRef.current) {
                                                  dingAudioRef.current.currentTime = 0;
                                                  dingAudioRef.current
                                                    .play()
                                                    .catch((e: any) =>
                                                      console.warn(
                                                        "Ding audio failed:",
                                                        e,
                                                      ),
                                                    );
                                                }
                                              }
                                              setTimeout(
                                                () => setIsConfettiActive(false),
                                                2000,
                                              );
                                            } else {
                                              // Reset on wrong answer and play buzzer
                                              setConsecutiveCorrect(0);
                                              if (wrongAudioRef.current) {
                                                wrongAudioRef.current.currentTime = 0;
                                                wrongAudioRef.current
                                                  .play()
                                                  .catch((e: any) =>
                                                    console.warn(
                                                      "Wrong audio failed:",
                                                      e,
                                                    ),
                                                  );
                                              }
                                            }
                                            // Track session score
                                            const isCor = q.correctAnswer
                                              .toLowerCase()
                                              .trim()
                                              .includes(opt.key);
                                            if (isCor) {
                                              const id = Date.now();
                                              setFloatingScores((prev: any) => [
                                                ...prev,
                                                { id, x: e.clientX, y: e.clientY },
                                              ]);
                                              setTimeout(() => {
                                                updateSessionScore(
                                                  currentSlide,
                                                  true,
                                                );
                                              }, 800);
                                            } else {
                                              updateSessionScore(
                                                currentSlide,
                                                false,
                                              );
                                            }
                                          }
                                        }
                                      }}
                                    >
                                      <div
                                        className={`shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-white font-black text-base ${mc.bg} ${showCorrect ? "bg-[#34A853]" : showWrong && isSelected ? "bg-[#EA4335]" : ""}`}
                                      >
                                        {optLetter}
                                      </div>
                                      <div
                                        className={`prose dark:prose-invert max-w-none flex-1 font-bold text-[17px] leading-snug [&_*]:!text-[17px] [&_*]:!leading-snug [&_*]:!m-0 ${optTextColor !== "default" ? "text-[var(--opt-color)] [&_*]:!text-[var(--opt-color)]" : "text-slate-800 dark:text-white [&_*]:!text-slate-800 dark:[&_*]:!text-white"}`}
                                        style={
                                          {
                                            "--opt-color":
                                              optTextColor !== "default"
                                                ? optTextColor
                                                : undefined,
                                          } as React.CSSProperties
                                        }
                                      >
                                        <ReactMarkdown
                                          remarkPlugins={remarkPluginsList}
                                          rehypePlugins={rehypePluginsList}
                                        >
                                          {opt.text}
                                        </ReactMarkdown>
                                      </div>

                                      {isSelected && step === 0 && (
                                        <motion.div
                                          initial={{ scale: 0, opacity: 0 }}
                                          animate={{ scale: 1, opacity: 1 }}
                                          className="shrink-0 text-white bg-blue-500 rounded-full p-1.5 shadow-sm relative z-20"
                                        >
                                          <Check className="w-5 h-5 stroke-[3]" />
                                        </motion.div>
                                      )}

                                      {step >= 1 &&
                                        showCorrect &&
                                        (isSavingImage ? (
                                          <div className="shrink-0 text-white bg-[#34A853] rounded-full p-1.5 shadow-sm relative z-20">
                                            <Check className="w-6 h-6 stroke-[3]" />
                                          </div>
                                        ) : (
                                          <motion.div
                                            initial={{
                                              x: -200,
                                              opacity: 0,
                                              scale: 0.5,
                                            }}
                                            animate={{ x: 0, opacity: 1, scale: 1 }}
                                            transition={{
                                              type: "spring",
                                              stiffness: 200,
                                              damping: 15,
                                              delay: 0.1,
                                            }}
                                            className="shrink-0 text-white bg-[#34A853] rounded-full p-1.5 shadow-sm relative z-20"
                                          >
                                            <Check className="w-6 h-6 stroke-[3]" />
                                          </motion.div>
                                        ))}

                                      {step >= 1 &&
                                        showWrong &&
                                        isSelected &&
                                        (isSavingImage ? (
                                          <div className="shrink-0 text-white bg-[#EA4335] rounded-full p-1.5 shadow-sm relative z-20">
                                            <X className="w-5 h-5 stroke-[3.5]" />
                                          </div>
                                        ) : (
                                          <motion.div
                                            initial={{
                                              scale: 0,
                                              opacity: 0,
                                              rotate: -45,
                                            }}
                                            animate={{
                                              scale: 1,
                                              opacity: 1,
                                              rotate: 0,
                                            }}
                                            transition={{
                                              type: "spring",
                                              stiffness: 250,
                                              damping: 12,
                                            }}
                                            className="shrink-0 text-white bg-[#EA4335] rounded-full p-1.5 shadow-sm relative z-20"
                                          >
                                            <X className="w-5 h-5 stroke-[3.5]" />
                                          </motion.div>
                                        ))}
                                    </div>
                                  );
                                },
                              )}
                            </div>
                          )}

                        {/* Mobile Explanation */}
                        {((step >= 2 && q.explanation && isExpEnabled) ||
                          isManualExpOpen) &&
                          q.explanation && (
                            <div className="bg-blue-50 dark:bg-blue-950/50 rounded-2xl border border-blue-100 dark:border-blue-900 px-5 py-4 shadow-sm">
                              <div className="flex items-center gap-2 mb-2">
                                <div className="bg-blue-500 text-white px-3 py-0.5 rounded-full text-xs font-bold">
                                  Explanation
                                </div>
                              </div>
                              <div className="prose dark:prose-invert max-w-none text-gray-800 dark:text-gray-200 text-[15px] leading-relaxed font-semibold">
                                <ReactMarkdown
                                  remarkPlugins={remarkPluginsList}
                                  rehypePlugins={rehypePluginsList}
                                >
                                  {q.explanation}
                                </ReactMarkdown>
                              </div>
                            </div>
                          )}
                      </div>

                      {/* Desktop Layout — hidden on mobile */}
                      <div className="hidden md:contents">
                        {/* Question Header Strip (প্রশ্ন X / Y + Marks + Difficulty) */}
                        <div className="w-[94%] sm:w-full min-w-[300px] md:min-w-[600px] max-w-4xl xl:max-w-5xl mx-auto mb-2.5 flex items-center justify-between gap-3 z-10">
                          {/* Left: Broadcast-Grade Stylish Question Number Ribbon */}
                          <div className="relative flex items-center shrink-0 group/qbadge">
                            {/* Main Ribbon with Metallic Rim & Glossy Glass Sheen */}
                            <div className="relative p-[1.5px] rounded-2xl bg-gradient-to-r from-cyan-400/80 via-blue-500/70 to-amber-400/80 shadow-[0_8px_28px_rgba(29,78,216,0.45),0_0_16px_rgba(56,189,248,0.2)]">
                              <div className="relative h-12 pl-3 pr-6 rounded-[14.5px] bg-gradient-to-r from-[#040d24] via-[#0a2463] to-[#071845] flex items-center gap-3 overflow-hidden">
                                {/* Top Glossy Specular Highlight */}
                                <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/[0.14] to-transparent pointer-events-none" />

                                {/* Subtle Diagonal Broadcast Light Sweep */}
                                <div className="absolute -right-4 -top-6 w-16 h-24 bg-gradient-to-b from-cyan-400/20 to-transparent rotate-[22deg] pointer-events-none" />

                                {/* Glowing Gold Icon Pill */}
                                <span className="relative z-10 w-8 h-8 rounded-xl bg-gradient-to-br from-amber-300 via-amber-400 to-orange-500 text-slate-950 flex items-center justify-center shadow-[0_0_14px_rgba(251,191,36,0.55)] ring-1 ring-white/40 shrink-0">
                                  <ListChecks className="w-4 h-4 stroke-[2.75]" />
                                </span>

                                {/* Label + Current / Total Counter */}
                                <div className="relative z-10 flex items-baseline gap-2 whitespace-nowrap">
                                  <span className="text-sm font-extrabold tracking-wider text-blue-100/90 drop-shadow-sm">
                                    {uiLang === "bn" ? "প্রশ্ন" : "QUESTION"}
                                  </span>
                                  <span className="flex items-baseline gap-1 tabular-nums">
                                    <span className="text-2xl font-black leading-none bg-gradient-to-b from-amber-200 via-amber-300 to-amber-500 bg-clip-text text-transparent drop-shadow-[0_2px_8px_rgba(251,191,36,0.35)]">
                                      {uiLang === "bn"
                                        ? toBanglaNumber(currentSlide + 1).padStart(2, "০")
                                        : String(currentSlide + 1).padStart(2, "0")}
                                    </span>
                                    <span className="text-sm font-bold text-blue-300/60">/</span>
                                    <span className="text-base font-extrabold text-white/85">
                                      {uiLang === "bn"
                                        ? toBanglaNumber(questions.length).padStart(2, "০")
                                        : String(questions.length).padStart(2, "0")}
                                    </span>
                                  </span>
                                </div>

                                {/* Live Micro Progress Bar along Bottom Edge */}
                                <div className="absolute inset-x-0 bottom-0 h-[3px] bg-white/10">
                                  <div
                                    className="h-full bg-gradient-to-r from-cyan-400 via-blue-400 to-amber-400 transition-all duration-500 ease-out"
                                    style={{
                                      width: `${Math.max(4, ((currentSlide + 1) / Math.max(1, questions.length)) * 100)}%`,
                                    }}
                                  />
                                </div>
                              </div>
                            </div>

                            {/* Angled TV-Broadcast Speed Accents on Right */}
                            <div className="flex items-center gap-1 ml-1.5 pointer-events-none select-none">
                              <span className="w-1.5 h-8 rounded-sm bg-gradient-to-b from-amber-300 to-amber-500 -skew-x-[20deg] shadow-[0_0_10px_rgba(251,191,36,0.5)]" />
                              <span className="w-1 h-6 rounded-sm bg-gradient-to-b from-cyan-300 to-blue-500 -skew-x-[20deg] opacity-80" />
                            </div>
                          </div>

                          {/* Right: Marks & Difficulty Pills */}
                          <div className="flex items-center gap-2.5 shrink-0">
                            {/* Positive Marks Pill */}
                            <div className="h-10 px-4 rounded-full bg-gradient-to-b from-[#16a34a] to-[#15803d] border border-emerald-400/40 shadow-[0_4px_14px_rgba(22,163,74,0.4)] flex items-center gap-1.5 text-white font-black text-sm whitespace-nowrap">
                              <Star className="w-4 h-4 fill-white text-white shrink-0" />
                              <span>
                                {uiLang === "bn"
                                  ? `+${toBanglaNumber(q?.marks ?? 1)} নম্বর`
                                  : `+${q?.marks ?? 1} Mark`}
                              </span>
                            </div>

                            {/* Difficulty Pill */}
                            <div className="h-10 px-4 rounded-full bg-gradient-to-b from-[#475569] to-[#334155] border border-slate-400/35 shadow-[0_4px_14px_rgba(15,23,42,0.45)] flex items-center gap-1.5 text-white font-black text-sm whitespace-nowrap">
                              <BarChart2 className="w-4 h-4 text-white shrink-0 stroke-[2.5]" />
                              <span>
                                {(() => {
                                  const raw = String(q?.difficulty || "easy").toLowerCase();
                                  if (uiLang === "bn") {
                                    if (raw.includes("hard") || raw.includes("কঠিন")) return "কঠিন";
                                    if (raw.includes("med") || raw.includes("মাঝারি")) return "মাঝারি";
                                    return "সহজ";
                                  }
                                  if (raw.includes("hard")) return "Hard";
                                  if (raw.includes("med")) return "Medium";
                                  return "Easy";
                                })()}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Question */}
                        <div
                          className={`flex flex-col items-center justify-center gap-4 w-[94%] sm:w-full min-w-[300px] md:min-w-[600px] max-w-4xl xl:max-w-5xl min-h-[120px] md:min-h-[160px] md:max-h-[260px] mx-auto mt-6 md:mt-1 transition-all duration-300 relative z-10 rounded-[2rem] md:rounded-t-2xl md:rounded-b-[0.5rem] border shadow-sm md:shadow-[0_8px_32px_rgba(0,0,0,0.10)] p-5 md:p-8 md:px-10 ${qBgColor !== "transparent" ? `${qBgColor.startsWith("#") ? "bg-white dark:bg-slate-800" : qBgColor} md:border-gray-200/50 dark:border-gray-700/50` : "bg-white/90 dark:bg-slate-900/90 md:backdrop-blur-md border-gray-200 dark:border-slate-700 md:border-gray-100/80 md:dark:border-slate-700/40"}`}
                          style={
                            {
                              containerType: "inline-size",
                              backgroundColor: qBgColor.startsWith("#")
                                ? qBgColor
                                : undefined,
                              "--q-size": (() => {
                                const hasStmts =
                                  q.statements && q.statements.length > 0;
                                const stmtLines = q.statements
                                  ? q.statements.length
                                  : 0;
                                const stmtLen = q.statements
                                  ? q.statements.join(" ").length
                                  : 0;
                                const tLen =
                                  (q.questionText?.length || 0) + stmtLen;
                                const multiplier = tLen <= 45 ? 1.6 : 2.8;
                                if (hasStmts) {
                                  return `min(calc(var(--base-q-size) * 0.85), calc((min(94vw, 1000px) - 120px) * ${multiplier} / ${Math.max(1, tLen)}))`;
                                }
                                return `min(var(--base-q-size), calc((min(94vw, 1000px) - 120px) * ${multiplier} / ${Math.max(1, tLen)}))`;
                              })(),
                              "--q-color":
                                qTextColor !== "default" ? qTextColor : undefined,
                              borderTopColor:
                                bgTheme === "video"
                                  ? "rgba(255,255,255,0.4)"
                                  : [
                                    "#6366f1",
                                    "#3b82f6",
                                    "#10b981",
                                    "#f43f5e",
                                    "#f59e0b",
                                    "#a855f7",
                                  ][currentSlide % 6],
                              borderTopWidth: "4px",
                              ...(qBgColor !== "transparent" && bgTheme === "dots"
                                ? {
                                  backgroundImage: `radial-gradient(${isDarkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.06)"} 1.5px, transparent 1.5px)`,
                                  backgroundSize: "16px 16px",
                                }
                                : qBgColor !== "transparent" && bgTheme === "grid"
                                  ? {
                                    backgroundImage: `linear-gradient(to right, ${isDarkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.05)"} 1px, transparent 1px), linear-gradient(to bottom, ${isDarkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.05)"} 1px, transparent 1px)`,
                                    backgroundSize: "16px 16px",
                                  }
                                  : {
                                    backgroundImage: "none",
                                    backgroundSize: "auto",
                                  }),
                            } as unknown as React.CSSProperties
                          }
                        >
                          {/* Mobile Question Number Pill */}
                          <div className="md:hidden absolute -top-4 left-1/2 -translate-x-1/2 z-20">
                            <div className="bg-blue-500 dark:bg-blue-600 text-white px-4 py-0.5 rounded-full text-[13px] font-bold shadow-md whitespace-nowrap">
                              {uiLang === "bn" ? "প্রশ্ন" : "Question"}{" "}
                              {uiLang === "bn"
                                ? toBanglaNumber(currentSlide + 1).padStart(2, "০")
                                : String(currentSlide + 1).padStart(2, "0")}
                            </div>
                          </div>

                          {/* Top-Left Metallic Rivets / Screws (৩টি তারকাঁটা/স্ক্রু) */}
                          <div className="absolute top-2.5 md:top-3.5 left-4 md:left-8 flex items-center gap-2 md:gap-2.5 z-20 pointer-events-none select-none">
                            <MetallicScrew rotation={15} />
                            <MetallicScrew rotation={68} />
                            <MetallicScrew rotation={125} />
                          </div>

                          {/* Top-Right Metallic Rivets / Screws (৩টি তারকাঁটা/স্ক্রু) */}
                          <div className="absolute top-2.5 md:top-3.5 right-4 md:right-8 flex items-center gap-2 md:gap-2.5 z-20 pointer-events-none select-none">
                            <MetallicScrew rotation={35} />
                            <MetallicScrew rotation={95} />
                            <MetallicScrew rotation={155} />
                          </div>

                          {/* Subtle horizontal divider line */}
                          <div className="w-full border-t border-gray-200 dark:border-gray-700/60 mt-1 md:mt-2 mb-1"></div>

                          <div
                            data-read-cursor-target="question"
                            className={`prose dark:prose-invert max-w-none w-full prose-p:font-extrabold text-[length:var(--q-size)] leading-relaxed text-left font-extrabold [&_*]:!text-[length:var(--q-size)] [&_*]:!leading-relaxed [&_*]:!m-0 ${qTextColor !== "default" ? "text-[var(--q-color)] [&_*]:!text-[var(--q-color)] drop-shadow-sm [&_*]:!drop-shadow-sm" : bgTheme === "video" ? "text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] [&_*]:!text-white [&_*]:!drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]" : "text-slate-900 dark:text-white [&_*]:!text-slate-900 dark:[&_*]:!text-white"} ${activeTTSBlock === "question"
                              ? (ttsHighlightStyle === "bg"
                                ? "p-3 -m-3 transition-all duration-500 bg-blue-50/80 dark:bg-blue-900/40 rounded-xl"
                                : "text-pink-600 dark:text-pink-400 [&_*]:!text-pink-600 dark:[&_*]:!text-pink-400 p-2 -m-2 transition-all duration-300 drop-shadow-md origin-left")
                              + " " + (
                                ttsAnimation === "zoom" ? "transform scale-[1.04] z-20 shadow-[0_10px_30px_rgba(0,0,0,0.1)]" :
                                  ttsAnimation === "pulse" ? "animate-pulse transform scale-[1.02]" :
                                    ttsAnimation === "bounce" ? "animate-bounce" :
                                      ttsAnimation === "pop" ? "animate-pop-in" :
                                        ttsAnimation === "glow" ? "shadow-[0_0_20px_rgba(236,72,153,0.5)] transform scale-[1.02]" :
                                          ttsAnimation === "typewriter" ? "animate-typewriter shadow-[0_10px_30px_rgba(0,0,0,0.1)]" :
                                            ttsAnimation === "shake" ? "animate-shake transform scale-[1.02]" : ""
                              )
                              : "p-2 -m-2 transition-all duration-300"
                              }`}
                            style={{ animationDuration: ttsAnimation === 'typewriter' ? `${ttsDuration}s` : undefined }}
                          >
                            <ReactMarkdown
                              remarkPlugins={remarkPluginsList}
                              rehypePlugins={rehypePluginsList}
                            >
                              {q.questionText}
                            </ReactMarkdown>
                          </div>
                          {q.statements && q.statements.length > 0 && (
                            <div className="mt-2 flex flex-col gap-1 w-full pl-3 md:pl-6 border-l-4 border-indigo-200 dark:border-indigo-800/50">
                              {q.statements.map((stmt: string, sIdx: number) => (
                                <div
                                  key={sIdx}
                                  className={`prose dark:prose-invert max-w-none w-full prose-p:font-bold text-[calc(var(--q-size)*0.85)] leading-[1] text-left font-bold [&_*]:!text-[calc(var(--q-size)*0.85)] [&_*]:!leading-[1] [&_*]:!m-0 ${qTextColor !== "default" ? "text-[var(--q-color)] [&_*]:!text-[var(--q-color)]" : bgTheme === "video" ? "text-white/90 [&_*]:!text-white/90" : "text-slate-700 dark:text-gray-300 [&_*]:!text-slate-700 dark:[&_*]:!text-gray-300"}`}
                                >
                                  <ReactMarkdown
                                    remarkPlugins={remarkPluginsList}
                                    rehypePlugins={rehypePluginsList}
                                  >
                                    {stmt}
                                  </ReactMarkdown>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Options Area with Side Navigation */}
                        <div className="relative w-full max-w-[1200px] flex justify-center mt-4 md:mt-4 mb-1 mx-auto">
                          {/* Exp Toggle */}
                          {q.explanation && (
                            <div className="absolute left-[-10px] md:left-[-50px] lg:left-[-70px] top-[-60px] md:top-[-80px] z-[45] group hidden md:flex flex-col gap-4 items-center">
                              <button
                                onClick={() => setIsManualExpOpen(!isManualExpOpen)}
                                className={`p-3 rounded-full shadow-lg backdrop-blur-sm border transition-all hover:scale-110 active:scale-95 ${isManualExpOpen ? "bg-yellow-100 dark:bg-yellow-900/40 text-yellow-600 dark:text-yellow-400 border-yellow-300 dark:border-yellow-600" : "bg-white/70 hover:bg-white dark:bg-gray-800/70 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 border-gray-200 dark:border-gray-600"}`}
                                title="Toggle Explanation"
                              >
                                <Lightbulb
                                  className="w-8 h-8 md:w-6 md:h-6"
                                  strokeWidth={2.5}
                                />
                              </button>
                            </div>
                          )}
                          {/* Prev Arrow */}
                          {currentSlide > 0 && (
                            <div className="absolute left-[-10px] md:left-[-50px] lg:left-[-70px] top-1/2 -translate-y-1/2 z-[45] group hidden md:block">
                              <button
                                onClick={prevStep}
                                className="p-3 bg-white/70 hover:bg-white dark:bg-gray-800/70 dark:hover:bg-gray-800 text-indigo-600 dark:text-indigo-400 rounded-full shadow-lg backdrop-blur-sm border border-gray-200 dark:border-gray-600 transition-all hover:scale-110 active:scale-95"
                              >
                                <ChevronLeft
                                  className="w-8 h-8"
                                  strokeWidth={2.5}
                                />
                              </button>
                            </div>
                          )}

                          <motion.div
                            className={
                              optionsLayout === "grid"
                                ? "grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 w-full max-w-6xl"
                                : "flex flex-col gap-y-3 w-[90%] sm:w-fit min-w-[300px] md:min-w-[450px] lg:min-w-[500px] max-w-4xl mx-auto"
                            }
                            initial="hidden"
                            animate="visible"
                            variants={{
                              hidden: {},
                              visible: {
                                transition: { staggerChildren: animSpeed / 2 },
                              },
                            }}
                          >
                            {!(
                              (step >= 2 && q.explanation && isExpEnabled) ||
                              isManualExpOpen
                            ) &&
                              parsedOptions.length > 0 &&
                              parsedOptions.map(
                                (
                                  opt: { key: string; text: string },
                                  oIdx: number,
                                ) => {
                                  const isCorrect =
                                    q.correctAnswer &&
                                    q.correctAnswer.toLowerCase().includes(opt.key);
                                  const optLetter = getOptionLabel(opt.key, uiLang);

                                  const showCorrect = step >= 1 && isCorrect;
                                  const showWrong = step >= 1 && !isCorrect;
                                  const isSelected = selectedOption === opt.key;

                                  // Colors closely matching the image
                                  const colorThemes = [
                                    {
                                      border: "border-[#4285F4]/30",
                                      bg: "bg-[rgba(15,23,42,0.09)] dark:bg-gray-800/80",
                                      letterBg: "bg-[#4285F4]",
                                      letterText: "text-white",
                                    }, // Blue
                                    {
                                      border: "border-[#34A853]/30",
                                      bg: "bg-[rgba(15,23,42,0.09)] dark:bg-gray-800/80",
                                      letterBg: "bg-[#34A853]",
                                      letterText: "text-white",
                                    }, // Green
                                    {
                                      border: "border-[#F9AB00]/30",
                                      bg: "bg-[rgba(15,23,42,0.09)] dark:bg-gray-800/80",
                                      letterBg: "bg-[#F9AB00]",
                                      letterText: "text-white",
                                    }, // Yellow/Orange
                                    {
                                      border: "border-[#EA4335]/30",
                                      bg: "bg-[rgba(15,23,42,0.09)] dark:bg-gray-800/80",
                                      letterBg: "bg-[#EA4335]",
                                      letterText: "text-white",
                                    }, // Red
                                    {
                                      border: "border-[#9C27B0]/30",
                                      bg: "bg-[rgba(15,23,42,0.09)] dark:bg-gray-800/80",
                                      letterBg: "bg-[#9C27B0]",
                                      letterText: "text-white",
                                    }, // Purple
                                  ];

                                  const theme =
                                    colorThemes[oIdx % colorThemes.length];

                                  const bgClass =
                                    optBgColor === "default"
                                      ? theme.bg
                                      : optBgColor.startsWith("#")
                                        ? ""
                                        : optBgColor;
                                  let containerClasses = `flex items-center justify-between gap-2 sm:gap-3 md:gap-4 py-1.5 sm:py-2 md:py-2 px-3 sm:px-4 md:px-5 rounded-xl border-[1.5px] transition-all duration-200 shadow-md relative z-10 select-none ${bgClass} ${theme.border}`;
                                  let letterClasses = `shrink-0 w-8 h-8 sm:w-10 sm:h-10 md:w-11 md:h-11 text-base md:text-lg flex items-center justify-center rounded-full font-black transition-colors duration-300 shadow-sm ${theme.letterBg} ${theme.letterText}`;

                                  if (step === 0) {
                                    if (eliminatedOptions.includes(opt.key)) {
                                      containerClasses = `flex items-center justify-between gap-3 md:gap-4 py-2 md:py-2 px-4 md:px-5 rounded-xl border-2 transition-all duration-200 opacity-40 grayscale border-gray-300 bg-gray-50 dark:bg-gray-800 relative z-10 cursor-not-allowed select-none`;
                                      letterClasses = `shrink-0 w-10 h-10 md:w-11 md:h-11 flex items-center justify-center rounded-full font-black transition-colors duration-300 bg-gray-300 text-gray-500`;
                                    } else if (isSelected) {
                                      containerClasses = `flex items-center justify-between gap-3 md:gap-4 py-2 md:py-2 px-4 md:px-5 rounded-xl border-2 transition-all duration-200 shadow-[0_8px_20px_rgba(66,133,244,0.15)] bg-[#e8f0fe] dark:bg-[#1e293b] border-[#4285F4] scale-[1.02] cursor-pointer ring-2 ring-[#4285F4]/30 relative z-10 select-none active:scale-[0.99]`;
                                      letterClasses = `shrink-0 w-10 h-10 md:w-11 md:h-11 flex items-center justify-center rounded-full font-black transition-colors duration-300 bg-[#4285F4] text-white`;
                                    } else {
                                      containerClasses += ` hover:scale-[1.02] hover:shadow-md cursor-pointer hover:border-gray-300 active:scale-[0.99]`;
                                    }
                                  } else {
                                    if (showCorrect) {
                                      containerClasses = `flex items-center gap-3 md:gap-4 py-2 md:py-2 px-4 md:px-5 rounded-xl border-2 ring-4 ring-[#34A853]/30 bg-[#f0fdf4] dark:bg-[#064e3b] border-[#34A853] z-10 relative animate-pop-in select-none`;
                                      letterClasses = `shrink-0 w-10 h-10 md:w-11 md:h-11 flex items-center justify-center rounded-full font-black transition-colors duration-300 bg-[#34A853] text-white`;
                                    } else if (showWrong && isSelected) {
                                      containerClasses = `flex items-center gap-3 md:gap-4 py-2 md:py-2 px-4 md:px-5 rounded-xl border-2 transition-all duration-200 shadow-[0_8px_20px_rgba(234,67,53,0.15)] bg-[#fce8e6] dark:bg-[#7f1d1d] border-[#EA4335] scale-[1.02] relative z-10 select-none`;
                                      letterClasses = `shrink-0 w-10 h-10 md:w-11 md:h-11 flex items-center justify-center rounded-full font-black transition-colors duration-300 bg-[#EA4335] text-white`;
                                    } else if (showWrong) {
                                      containerClasses = `flex items-center gap-3 md:gap-4 py-2 md:py-2 px-4 md:px-5 rounded-xl border-2 transition-all duration-200 shadow-sm bg-yellow-50 dark:bg-yellow-950/50 border-yellow-400 dark:border-yellow-600 relative z-10 select-none`;
                                      letterClasses = `shrink-0 w-10 h-10 md:w-11 md:h-11 flex items-center justify-center rounded-full font-black transition-colors duration-300 bg-yellow-300 dark:bg-yellow-700 text-yellow-800 dark:text-yellow-100`;
                                    }
                                  }

                                  const isActiveTTS =
                                    activeTTSBlock === `option-card-${opt.key}`;
                                  if (isActiveTTS) {
                                    let animClass = "";
                                    if (ttsAnimation === "zoom") {
                                      animClass =
                                        " transform scale-[1.06] z-20 shadow-[0_10px_30px_rgba(0,0,0,0.15)] ";
                                    } else if (ttsAnimation === "pulse") {
                                      animClass =
                                        " animate-pulse transform scale-[1.02] z-20 shadow-md ";
                                    } else if (ttsAnimation === "bounce") {
                                      animClass = " animate-bounce z-20 shadow-md ";
                                    } else if (ttsAnimation === "pop") {
                                      animClass = " animate-pop-in z-20 ";
                                    } else if (ttsAnimation === "glow") {
                                      animClass =
                                        " transform scale-[1.02] z-20 shadow-[0_0_30px_rgba(59,130,246,0.6)] dark:shadow-[0_0_30px_rgba(96,165,250,0.6)] ";
                                    } else if (ttsAnimation === "typewriter") {
                                      animClass = " animate-typewriter z-20 overflow-hidden shadow-md ";
                                    } else if (ttsAnimation === "shake") {
                                      animClass = " animate-shake z-20 transform scale-[1.02] shadow-md ";
                                    } else {
                                      animClass =
                                        " transform scale-100 z-10 shadow-sm ";
                                    }

                                    if (ttsHighlightStyle === "bg") {
                                      containerClasses +=
                                        " bg-blue-50/80 dark:bg-blue-900/40 backdrop-blur-sm ring-2 ring-blue-400/50 dark:ring-blue-500/50 transition-all duration-300 " +
                                        animClass;
                                    } else {
                                      containerClasses +=
                                        " ring-2 ring-pink-500/50 transition-all duration-300 text-pink-700 dark:text-pink-300 " +
                                        animClass
                                          .replace(
                                            "rgba(59,130,246,0.6)",
                                            "rgba(236,72,153,0.6)",
                                          )
                                          .replace(
                                            "rgba(96,165,250,0.6)",
                                            "rgba(244,114,182,0.6)",
                                          );
                                    }
                                  }

                                  return (
                                    <motion.div
                                      key={opt.key}
                                      variants={{
                                        hidden: { opacity: 0, y: 20 },
                                        visible: {
                                          opacity: 1,
                                          y: 0,
                                          transition: {
                                            type: "spring",
                                            stiffness: 100,
                                            damping: 14,
                                          },
                                        },
                                      }}
                                      className="flex flex-col gap-2 w-full relative"
                                    >
                                      <div
                                        id={`desktop-option-card-${opt.key}`}
                                        className={containerClasses}
                                        style={{
                                          animationDuration: (ttsAnimation === 'typewriter' && isActiveTTS) ? `${ttsDuration}s` : undefined,
                                          containerType: "inline-size",
                                          backgroundColor:
                                            optBgColor !== "default" &&
                                              optBgColor.startsWith("#")
                                              ? optBgColor
                                              : undefined,
                                          ...(bgTheme === "dots"
                                            ? {
                                              backgroundImage: `radial-gradient(${isDarkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.06)"} 1.5px, transparent 1.5px)`,
                                              backgroundSize: "12px 12px",
                                            }
                                            : bgTheme === "grid"
                                              ? {
                                                backgroundImage: `linear-gradient(to right, ${isDarkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.05)"} 1px, transparent 1px), linear-gradient(to bottom, ${isDarkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.05)"} 1px, transparent 1px)`,
                                                backgroundSize: "12px 12px",
                                              }
                                              : {
                                                backgroundImage: "none",
                                                backgroundSize: "auto",
                                              }),
                                        }}
                                        onContextMenu={(e: any) => {
                                          e.preventDefault();
                                          if (step === 0) {
                                            setEliminatedOptions((prev: any) =>
                                              prev.includes(opt.key)
                                                ? prev.filter((k: any) => k !== opt.key)
                                                : [...prev, opt.key],
                                            );
                                          }
                                        }}
                                        onClick={(e: any) => {
                                          if (step === 0) {
                                            if (eliminatedOptions.includes(opt.key))
                                              return;
                                            setSelectedOption(opt.key);
                                            setStep(1);

                                            // Trigger confetti and celebration if correct (Single Question Perform)
                                            if (
                                              q.correctAnswer &&
                                              q.correctAnswer
                                                .toLowerCase()
                                                .trim()
                                                .includes(opt.key)
                                            ) {
                                              const newConsecutive =
                                                consecutiveCorrect + 1;
                                              setConsecutiveCorrect(newConsecutive);
                                              setIsConfettiActive(true);

                                              // Show celebration on every 10 consecutive correct answers
                                              triggerCelebration(newConsecutive);

                                              if (
                                                newConsecutive > 0 &&
                                                newConsecutive % 5 === 0
                                              ) {
                                                // Play WOW sound every 5 consecutive correct answers
                                                if (wowAudioRef.current) {
                                                  wowAudioRef.current.currentTime = 0;
                                                  wowAudioRef.current
                                                    .play()
                                                    .catch((e: any) =>
                                                      console.warn(
                                                        "Wow audio failed:",
                                                        e,
                                                      ),
                                                    );
                                                }
                                              } else {
                                                if (
                                                  !isCelebrationSoundEnabled &&
                                                  popAudioRef.current
                                                ) {
                                                  popAudioRef.current.currentTime = 0;
                                                  popAudioRef.current
                                                    .play()
                                                    .catch((e: any) =>
                                                      console.warn(
                                                        "Pop audio failed:",
                                                        e,
                                                      ),
                                                    );
                                                }
                                                if (dingAudioRef.current) {
                                                  dingAudioRef.current.currentTime = 0;
                                                  dingAudioRef.current
                                                    .play()
                                                    .catch((e: any) =>
                                                      console.warn(
                                                        "Ding audio failed:",
                                                        e,
                                                      ),
                                                    );
                                                }
                                              }
                                              setTimeout(
                                                () => setIsConfettiActive(false),
                                                2000,
                                              );
                                            } else {
                                              // Reset on wrong answer and play buzzer
                                              setConsecutiveCorrect(0);
                                              if (wrongAudioRef.current) {
                                                wrongAudioRef.current.currentTime = 0;
                                                wrongAudioRef.current
                                                  .play()
                                                  .catch((e: any) =>
                                                    console.warn(
                                                      "Wrong audio failed:",
                                                      e,
                                                    ),
                                                  );
                                              }
                                            }
                                            // Feature 8: Track session score
                                            if (q.correctAnswer) {
                                              const isCor = q.correctAnswer
                                                .toLowerCase()
                                                .trim()
                                                .includes(opt.key);
                                              if (isCor) {
                                                const id = Date.now();
                                                setFloatingScores((prev: any) => [
                                                  ...prev,
                                                  {
                                                    id,
                                                    x: e.clientX,
                                                    y: e.clientY,
                                                  },
                                                ]);
                                                setTimeout(() => {
                                                  updateSessionScore(
                                                    currentSlide,
                                                    true,
                                                  );
                                                }, 800);
                                              } else {
                                                updateSessionScore(
                                                  currentSlide,
                                                  false,
                                                );
                                              }
                                            }
                                          }
                                        }}
                                      >
                                        <div
                                          className={letterClasses}
                                          style={{ fontSize: "var(--opt-size)" }}
                                        >
                                          {optLetter}
                                        </div>
                                        <div
                                          className={`prose dark:prose-invert max-w-none ${optTextColor !== "default" ? "text-[var(--opt-color)] [&_*]:!text-[var(--opt-color)]" : "text-slate-900 dark:text-white [&_*]:!text-slate-900 dark:[&_*]:!text-white"} [&>p]:m-0 [&>p]:text-[length:var(--opt-size)] [&>p]:font-semibold [&>p]:leading-snug [&>p]:whitespace-nowrap [&>p]:overflow-hidden [&>p]:text-ellipsis flex-1 capitalize ${eliminatedOptions.includes(opt.key) && step === 0 ? "line-through opacity-50" : ""}`}
                                          style={
                                            {
                                              "--opt-color":
                                                optTextColor !== "default"
                                                  ? optTextColor
                                                  : undefined,
                                              "--opt-size": (() => {
                                                const maxOptLen =
                                                  parsedOptions.length > 0
                                                    ? Math.max(
                                                      ...parsedOptions.map(
                                                        (o: any) =>
                                                          o.text?.length || 0,
                                                      ),
                                                    )
                                                    : 1;
                                                const isGrid =
                                                  optionsLayout === "grid";
                                                const cardWidth = isGrid
                                                  ? "min(45vw, 500px)"
                                                  : "min(94vw, 1000px)";
                                                return `min(var(--base-opt-size), calc((${cardWidth} - 100px) * 1.2 / ${Math.max(1, maxOptLen)}))`;
                                              })(),
                                            } as React.CSSProperties
                                          }
                                        >
                                          <ReactMarkdown
                                            remarkPlugins={remarkPluginsList}
                                            rehypePlugins={rehypePluginsList}
                                          >
                                            {opt.text}
                                          </ReactMarkdown>
                                        </div>

                                        {step >= 1 &&
                                          showCorrect &&
                                          (isSavingImage ? (
                                            <div className="shrink-0 text-white bg-[#34A853] rounded-full p-1.5 shadow-sm relative z-20">
                                              <Check className="w-7 h-7 stroke-[3]" />
                                            </div>
                                          ) : (
                                            <motion.div
                                              initial={{
                                                x: -200,
                                                opacity: 0,
                                                scale: 0.5,
                                              }}
                                              animate={{
                                                x: 0,
                                                opacity: 1,
                                                scale: 1,
                                              }}
                                              transition={{
                                                type: "spring",
                                                stiffness: 200,
                                                damping: 15,
                                                delay: 0.1,
                                              }}
                                              className="shrink-0 text-white bg-[#34A853] rounded-full p-1.5 shadow-sm relative z-20"
                                            >
                                              <Check className="w-7 h-7 stroke-[3]" />
                                            </motion.div>
                                          ))}
                                        {step >= 1 &&
                                          showWrong &&
                                          isSelected &&
                                          (isSavingImage ? (
                                            <div className="shrink-0 text-white bg-[#EA4335] rounded-full p-1.5 shadow-sm relative z-20">
                                              <X className="w-7 h-7 stroke-[3]" />
                                            </div>
                                          ) : (
                                            <motion.div
                                              initial={{
                                                x: -200,
                                                opacity: 0,
                                                scale: 0.5,
                                              }}
                                              animate={{
                                                x: 0,
                                                opacity: 1,
                                                scale: 1,
                                              }}
                                              transition={{
                                                type: "spring",
                                                stiffness: 200,
                                                damping: 15,
                                                delay: 0.1,
                                              }}
                                              className="shrink-0 text-white bg-[#EA4335] rounded-full p-1.5 shadow-sm relative z-20"
                                            >
                                              <X className="w-7 h-7 stroke-[3]" />
                                            </motion.div>
                                          ))}
                                      </div>

                                      {/* Option Explanation */}
                                      {step >= 2 &&
                                        isOptionExpEnabled &&
                                        q.optionExplanations?.[opt.key] && (
                                          <div
                                            className="ml-4 mt-2 pl-4 pr-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-50/90 dark:bg-gray-800/90 rounded-xl border-l-4 border-l-[#4285F4] shadow-sm animate-in fade-in duration-500 prose dark:prose-invert max-w-none [&>p]:m-0 [&_*]:!text-[length:var(--exp-size)]"
                                            style={{ fontSize: "var(--exp-size)" }}
                                          >
                                            <ReactMarkdown
                                              remarkPlugins={remarkPluginsList}
                                              rehypePlugins={rehypePluginsList}
                                            >
                                              {q.optionExplanations[opt.key]}
                                            </ReactMarkdown>
                                          </div>
                                        )}
                                    </motion.div>
                                  );
                                },
                              )}
                          </motion.div>

                          {/* Next Arrow */}
                          {currentSlide < questions.length - 1 && (
                            <div className="absolute right-[-10px] md:right-[-50px] lg:right-[-70px] top-1/2 -translate-y-1/2 z-[45] group hidden md:block">
                              <button
                                onClick={nextStep}
                                className="p-3 bg-white/70 hover:bg-white dark:bg-gray-800/70 dark:hover:bg-gray-800 text-indigo-600 dark:text-indigo-400 rounded-full shadow-lg backdrop-blur-sm border border-gray-200 dark:border-gray-600 transition-all hover:scale-110 active:scale-95"
                              >
                                <ChevronRight
                                  className="w-8 h-8"
                                  strokeWidth={2.5}
                                />
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Explanation */}
                        {((step >= 2 && q.explanation && isExpEnabled) ||
                          isManualExpOpen) &&
                          q.explanation && (
                            <div className="w-full max-w-5xl mt-6 animate-in fade-in slide-in-from-bottom-8 duration-700 !print-color-adjust-exact">
                              <div className="bg-white dark:bg-gray-800 p-6 pt-10 md:p-8 md:pt-10 rounded-t-2xl rounded-b-[0.5rem] border-2 border-t-4 border-blue-600/30 border-t-blue-600 dark:border-blue-500/40 dark:border-t-blue-500 shadow-xl relative overflow-visible transition-colors duration-500">
                                {/* Top Center Badge */}
                                <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-gradient-to-r from-blue-500 to-sky-500 text-white px-8 py-2 rounded-full font-bold text-lg md:text-xl shadow-[0_4px_12px_rgba(59,130,246,0.3)] flex items-center gap-2 border-[4px] border-indigo-300 dark:border-indigo-700 z-10 whitespace-nowrap !print-color-adjust-exact">
                                  Explanation
                                </div>

                                <div
                                  className="prose prose-xl dark:prose-invert max-w-none text-gray-800 dark:text-gray-200 font-medium [&_*]:!text-[length:var(--exp-size)] [&_*]:!leading-relaxed"
                                  style={{ fontSize: "var(--exp-size)" }}
                                >
                                  <ReactMarkdown
                                    remarkPlugins={remarkPluginsList}
                                    rehypePlugins={rehypePluginsList}
                                  >
                                    {q.explanation}
                                  </ReactMarkdown>
                                </div>
                              </div>
                            </div>
                          )}
                        {/* YouTube Suspense Timer */}
                        {currentYoutubeTimer !== null && (
                          <div className="absolute inset-0 z-50 flex items-center justify-center pointer-events-none">
                            <div className="relative flex items-center justify-center animate-in zoom-in-50 duration-500 fade-in">
                              <svg className="w-64 h-64 md:w-80 md:h-80 transform -rotate-90">
                                <circle
                                  cx="50%"
                                  cy="50%"
                                  r="40%"
                                  stroke="currentColor"
                                  strokeWidth="12"
                                  fill="transparent"
                                  className="text-gray-800/40 dark:text-gray-900/60"
                                />
                                <circle
                                  cx="50%"
                                  cy="50%"
                                  r="40%"
                                  stroke="currentColor"
                                  strokeWidth="12"
                                  fill="transparent"
                                  strokeDasharray="1000" // approximated for percentage r
                                  strokeDashoffset={1000 - (1000 * currentYoutubeTimer) / youtubeTimerDuration}
                                  className={`transition-all duration-1000 ease-linear ${currentYoutubeTimer <= 3 ? "text-red-500 drop-shadow-[0_0_20px_rgba(239,68,68,0.8)]" : "text-emerald-400 drop-shadow-[0_0_20px_rgba(52,211,153,0.8)]"}`}
                                  style={{
                                    strokeDasharray: "251.2%",
                                    strokeDashoffset: `${251.2 - (251.2 * currentYoutubeTimer) / youtubeTimerDuration}%`
                                  }}
                                />
                              </svg>
                              <div className={`absolute text-7xl md:text-9xl font-black tabular-nums transition-colors duration-300 ${currentYoutubeTimer <= 3 ? "text-red-500 drop-shadow-[0_0_20px_rgba(239,68,68,1)]" : "text-white drop-shadow-[0_0_15px_rgba(0,0,0,0.8)]"}`}>
                                {currentYoutubeTimer}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                      {/* END: Desktop Layout hidden on mobile */}
                    </>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

    </>
  );
}

"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CELEBRATION_PARTICLES } from "../data/celebrationData";

export function CelebrationOverlay({
  currentPraise,
  duration,
  showCelebration,
  uiLang,
}: any) {
  return (
    <>
          {/* ── Grand Full-Page Celebration Across Entire Screen ── */}
          <AnimatePresence>
            {showCelebration && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: "easeInOut" }}
                className="fixed inset-0 z-[999998] pointer-events-none select-none overflow-hidden flex items-center justify-center"
              >
                {/* Full Page Ambient Radiant Glow */}
                <div
                  className="absolute inset-0 opacity-40 dark:opacity-50 transition-opacity"
                  style={{
                    background: `radial-gradient(ellipse at center, ${currentPraise.glow} 0%, rgba(0,0,0,0) 70%)`,
                  }}
                />

                {/* Floating Celebration Confetti Paper Pieces */}
                {CELEBRATION_PARTICLES.map((p, idx) => (
                  <motion.div
                    key={idx}
                    initial={{
                      opacity: 0,
                      y: -40,
                      rotate: p.rot - 180,
                      scale: 0,
                    }}
                    animate={{
                      opacity: [0, 1, 1, 0.9],
                      y: [-40, 30, 10, 20],
                      rotate: [p.rot - 180, p.rot + 60, p.rot - 30, p.rot],
                      scale: [0, 1.15, 0.95, 1],
                    }}
                    exit={{
                      opacity: 0,
                      y: 80,
                      scale: 0,
                      transition: { duration: 0.5, ease: "easeIn" },
                    }}
                    transition={{
                      duration: 1.4,
                      delay: p.delay,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    style={{
                      position: "absolute",
                      left: p.left,
                      top: p.top,
                      width: p.w,
                      height: p.h,
                      backgroundColor: p.color,
                      borderRadius:
                        p.shape === "circle"
                          ? "50%"
                          : p.shape === "ribbon"
                            ? "2px"
                            : p.shape === "square"
                              ? "2px"
                              : "3px",
                      boxShadow: `0 2px 8px ${p.color}88`,
                      transformOrigin: "center center",
                    }}
                  />
                ))}

                {/* Grand Floating Central Praise Badge - Transparent Glass Card with rounded-[0.5rem] */}
                <motion.div
                  initial={{ scale: 0.5, opacity: 0, y: 80 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{
                    scale: 0.75,
                    opacity: 0,
                    y: -40,
                    transition: { duration: 0.35, ease: "easeIn" },
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 220,
                    damping: 22,
                    mass: 0.9,
                  }}
                  className="relative z-10 flex flex-col items-center justify-center max-w-[92vw] sm:max-w-xl md:max-w-2xl px-4"
                >
                  <div className="relative bg-white/50 dark:bg-black/50 backdrop-blur-xl px-6 sm:px-10 md:px-12 py-6 sm:py-7 md:py-8 rounded-[0.5rem] flex flex-col items-center text-center gap-3.5 border-2 border-white/60 dark:border-white/20 shadow-[0_8px_32px_rgba(0,0,0,0.2)]">
                    {/* Top animated emoji flair */}
                    <div className="flex items-center gap-3 sm:gap-5">
                      <motion.span
                        animate={{ y: [0, -8, 0] }}
                        transition={{
                          repeat: Infinity,
                          duration: 1.4,
                          ease: "easeInOut",
                        }}
                        className="text-4xl sm:text-5xl md:text-6xl inline-block drop-shadow-md"
                      >
                        {currentPraise.emojiLeft}
                      </motion.span>
                      <motion.span
                        animate={{
                          scale: [1, 1.25, 1],
                          rotate: [0, 15, -15, 0],
                        }}
                        transition={{
                          repeat: Infinity,
                          duration: 1.8,
                          ease: "easeInOut",
                        }}
                        className="text-3xl sm:text-4xl md:text-5xl inline-block drop-shadow-md"
                      >
                        ✨
                      </motion.span>
                      <motion.span
                        animate={{ y: [0, -8, 0] }}
                        transition={{
                          repeat: Infinity,
                          duration: 1.4,
                          ease: "easeInOut",
                          delay: 0.2,
                        }}
                        className="text-4xl sm:text-5xl md:text-6xl inline-block drop-shadow-md"
                      >
                        {currentPraise.emojiRight}
                      </motion.span>
                    </div>

                    {/* Dynamic Appreciation Title */}
                    <h2
                      className={`text-2xl sm:text-3xl md:text-5xl font-black tracking-wide bg-gradient-to-r ${currentPraise.textGradient} bg-clip-text text-transparent drop-shadow-[0_2px_4px_rgba(255,255,255,0.5)] dark:drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] uppercase leading-tight`}
                    >
                      {uiLang === "bn"
                        ? currentPraise.titleBn
                        : currentPraise.titleEn}
                    </h2>

                    {/* Subtitle Praise */}
                    <p className="text-xs sm:text-sm md:text-base font-bold text-slate-800 dark:text-slate-100 tracking-wide max-w-md drop-shadow-sm">
                      {uiLang === "bn"
                        ? currentPraise.subtitleBn
                        : currentPraise.subtitleEn}
                    </p>

                    {/* Accuracy badge pill with 0.5rem radius */}
                    <div className="mt-1 px-4 py-1.5 rounded-[0.5rem] bg-emerald-50/80 dark:bg-emerald-500/20 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-black text-xs md:text-sm tracking-wider uppercase flex items-center gap-2 shadow-sm backdrop-blur-md">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                      {uiLang === "bn"
                        ? "১০০% নির্ভুল উত্তর"
                        : "100% Accurate Answer"}
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

    </>
  );
}

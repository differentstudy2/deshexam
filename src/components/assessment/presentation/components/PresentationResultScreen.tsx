"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { toBanglaNumber } from "../data/localeMaps";

const GOLD = "#FFC62A";
const NAVY = "#071535";
const PANEL = "rgba(13,35,85,0.8)";
const CANVAS_W = 1920;

const panelStyle: React.CSSProperties = {
  background: PANEL,
  border: "2px solid rgba(80,130,255,0.38)",
  borderRadius: 28,
  padding: "28px 34px",
  boxSizing: "border-box",
  backdropFilter: "blur(8px)",
};

const CountUp: React.FC<{
  to: number;
  color?: string;
  size?: number;
  uiLang: string;
}> = ({ to, color = "#fff", size = 50, uiLang }) => {
  const [val, setVal] = useState(0);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const dur = 800;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      setVal(Math.round(to * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);

  return (
    <span
      style={{
        fontSize: size,
        fontWeight: 800,
        color,
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {uiLang === "bn" ? toBanglaNumber(val) : val}
    </span>
  );
};

const Donut: React.FC<{
  size: number;
  stroke: number;
  progress: number;
  color: string;
  track: string;
  label: string;
  subLabel?: string;
  fontSize: number;
}> = ({ size, stroke, progress, color, track, label, subLabel, fontSize }) => {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={track}
          strokeWidth={stroke}
          fill="none"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{
            strokeDashoffset: c * (1 - Math.max(0, Math.min(1, progress))),
          }}
          transition={{ duration: 0.95, delay: 0.2, ease: "easeOut" }}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          lineHeight: 1.1,
        }}
      >
        <span style={{ fontSize, fontWeight: 800, color: "#fff" }}>{label}</span>
        {subLabel && (
          <span style={{ fontSize: 20, fontWeight: 600, color: "#cbd5e1", marginTop: 4 }}>
            {subLabel}
          </span>
        )}
      </div>
    </div>
  );
};

const ResultRow: React.FC<{
  icon: string;
  bg: string;
  label: string;
  n: number;
  p: number;
  color: string;
  delay: number;
  uiLang: string;
  last?: boolean;
}> = ({ icon, bg, label, n, p, color, delay, uiLang, last }) => (
  <motion.div
    initial={{ opacity: 0, y: 18 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.35, delay }}
    style={{
      display: "flex",
      alignItems: "center",
      height: 82,
      borderBottom: last ? "none" : "1px solid rgba(255,255,255,0.12)",
    }}
  >
    <div
      style={{
        width: 54,
        height: 54,
        borderRadius: 27,
        background: bg,
        display: "grid",
        placeItems: "center",
        fontSize: 28,
        marginRight: 20,
        fontWeight: 800,
        flexShrink: 0,
      }}
    >
      {icon}
    </div>
    <div style={{ flex: 1, fontSize: 33, fontWeight: 600 }}>{label}</div>
    <CountUp to={n} color={color} uiLang={uiLang} />
    <span
      style={{
        width: 112,
        textAlign: "right",
        fontSize: 28,
        opacity: 0.85,
        fontWeight: 600,
      }}
    >
      ({uiLang === "bn" ? `${toBanglaNumber(p)}%` : `${p}%`})
    </span>
  </motion.div>
);

export interface PresentationResultScreenProps {
  displayTitle?: string;
  questionCount: number;
  sessionScore?: { correct: number; wrong: number };
  uiLang: "bn" | "en" | string;
  onRetake?: () => void;
  onFinish: () => void;
}

export function PresentationResultScreen({
  displayTitle,
  questionCount,
  sessionScore,
  uiLang,
  onRetake,
  onFinish,
}: PresentationResultScreenProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState<{ scale: number; virtualH: number; ready: boolean }>({
    scale: 0.5,
    virtualH: 960,
    ready: false,
  });

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const s = rect.width / CANVAS_W;
      const vH = Math.max(820, Math.round(rect.height / s));
      setDims({ scale: s, virtualH: vH, ready: true });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener("resize", update);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  const total = Math.max(1, questionCount || 1);
  const correct = Math.min(total, sessionScore?.correct ?? 0);
  const wrong = Math.min(total - correct, sessionScore?.wrong ?? 0);
  const skipped = Math.max(0, total - correct - wrong);
  const attempted = correct + wrong;

  const pct = (n: number) => Math.round((n / total) * 100);
  const acc = pct(correct);
  const wrongPct = pct(wrong);
  const skippedPct = pct(skipped);

  const ribbonPraise =
    attempted === 0
      ? uiLang === "bn"
        ? "মক টেস্ট সমাপ্ত!"
        : "Quiz Completed!"
      : acc >= 75
        ? uiLang === "bn"
          ? "দারুণ করেছেন!"
          : "Awesome Job!"
        : acc >= 45
          ? uiLang === "bn"
            ? "ভালো চেষ্টা!"
            : "Good Effort!"
          : uiLang === "bn"
            ? "আরও অনুশীলন করুন!"
            : "Keep Practicing!";

  const topicLine = displayTitle || (uiLang === "bn" ? "মক টেস্ট" : "Mock Test");
  const { scale, virtualH, ready } = dims;

  return (
    <>
      {/* Mobile Responsive Result Card (< md) */}
      <div
        className="flex md:hidden w-full h-full flex-col items-center justify-center p-4 text-center overflow-y-auto"
        style={{
          background: `radial-gradient(circle at 50% 35%, #1a4fb0 0%, #0a2257 45%, ${NAVY} 100%)`,
        }}
      >
        <div className="w-full max-w-md rounded-3xl border border-amber-400/35 bg-slate-950/40 p-5 shadow-2xl flex flex-col items-center gap-3 text-white backdrop-blur-md">
          <img
            src="/launch/trophy.png"
            alt="Trophy"
            className="h-24 w-auto object-contain drop-shadow-xl"
          />
          <div
            className="px-6 py-2 rounded-xl font-black text-2xl text-[#3a2300] shadow-lg"
            style={{ background: "linear-gradient(#ffe27a,#f2a900)" }}
          >
            {ribbonPraise}
          </div>
          <p className="text-sm font-bold text-blue-200 line-clamp-2">{topicLine}</p>

          {attempted > 0 ? (
            <div className="w-full grid grid-cols-3 gap-2 text-xs">
              <div className="rounded-xl bg-emerald-950/70 border border-emerald-400/30 p-2.5">
                <div className="text-xl font-black text-emerald-400">
                  {uiLang === "bn" ? toBanglaNumber(correct) : correct}
                </div>
                <div className="text-slate-200">{uiLang === "bn" ? "সঠিক" : "Correct"}</div>
              </div>
              <div className="rounded-xl bg-rose-950/70 border border-rose-400/30 p-2.5">
                <div className="text-xl font-black text-rose-400">
                  {uiLang === "bn" ? toBanglaNumber(wrong) : wrong}
                </div>
                <div className="text-slate-200">{uiLang === "bn" ? "ভুল" : "Wrong"}</div>
              </div>
              <div className="rounded-xl bg-blue-950/70 border border-blue-400/30 p-2.5">
                <div className="text-xl font-black text-amber-300">
                  {uiLang === "bn" ? `${toBanglaNumber(acc)}%` : `${acc}%`}
                </div>
                <div className="text-slate-200">{uiLang === "bn" ? "হার" : "Score"}</div>
              </div>
            </div>
          ) : (
            <p className="text-sm font-semibold text-amber-200 bg-blue-950/60 border border-blue-400/30 rounded-xl px-4 py-2.5">
              {uiLang === "bn"
                ? "আপনার কতটি উত্তর সঠিক হলো কমেন্টে জানান!"
                : "Share how many you got right in the comments!"}
            </p>
          )}

          <div className="flex gap-2 w-full mt-2">
            {onRetake && (
              <button
                onClick={onRetake}
                className="flex-1 py-2.5 rounded-full bg-[#0b1f4d] border border-white/25 text-white font-bold text-xs"
              >
                ⟳ {uiLang === "bn" ? "পুনরায় পরীক্ষা দিন" : "Retake Test"}
              </button>
            )}
            <button
              onClick={onFinish}
              className="flex-1 py-2.5 rounded-full text-[#2a1a00] font-black text-xs"
              style={{ background: "linear-gradient(#ffd54a,#f2a900)" }}
            >
              ▶ {uiLang === "bn" ? "ফিরে যান" : "Finish & Exit"}
            </button>
          </div>
        </div>
      </div>

      {/* Desktop 100% Full-Bleed Scaled Broadcast Result Canvas (md+, Clean Zero-Clutter) */}
      <div
        ref={wrapRef}
        className="hidden md:block w-full h-full flex-1 min-h-0 overflow-hidden relative select-none"
        style={{
          background: `radial-gradient(circle at 50% 35%, #1a4fb0 0%, #0a2257 45%, ${NAVY} 100%)`,
        }}
      >
        <div
          style={{
            width: CANVAS_W,
            height: virtualH,
            position: "absolute",
            top: 0,
            left: 0,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            overflow: "hidden",
            color: "#fff",
            opacity: ready ? 1 : 0,
            transition: "opacity 0.15s ease-out",
          }}
        >
          {/* Ambient Animated Confetti Particles */}
          <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
            {Array.from({ length: 28 }).map((_, i) => {
              const x = (i * 211 + 50) % 1860;
              const dur = 5.5 + (i % 4) * 1.4;
              const delay = (i % 7) * 0.6;
              return (
                <motion.div
                  key={i}
                  initial={{ y: -40, rotate: i * 30, opacity: 0.8 }}
                  animate={{ y: virtualH + 60, rotate: i * 30 + 360 }}
                  transition={{
                    duration: dur,
                    delay,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                  style={{
                    position: "absolute",
                    left: x,
                    top: 0,
                    width: 11,
                    height: 18,
                    borderRadius: 2,
                    background: i % 3 === 0 ? "#38bdf8" : i % 5 === 0 ? "#34d399" : GOLD,
                    opacity: 0.7,
                  }}
                />
              );
            })}
          </div>

          {/* Centered Layout Stack */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "space-between",
              padding: `${Math.round(virtualH * 0.05)}px 72px`,
              boxSizing: "border-box",
            }}
          >
            {attempted > 0 ? (
              /* Interactive Exam Completed: Clean 2-Column Hero + Single Unified Scorecard */
              <div
                style={{
                  flex: 1,
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 64,
                }}
              >
                {/* Left Hero: Trophy + Praise Ribbon + Topic */}
                <div
                  style={{
                    flex: "0 1 760px",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    textAlign: "center",
                  }}
                >
                  <motion.img
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 180, damping: 14, delay: 0.08 }}
                    src="/launch/trophy.png"
                    alt="Trophy"
                    style={{
                      height: 250,
                      display: "block",
                      filter: "drop-shadow(0 18px 36px rgba(0,0,0,0.5))",
                    }}
                  />

                  <motion.div
                    initial={{ scale: 0.75, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 200, damping: 16, delay: 0.22 }}
                    style={{
                      marginTop: 18,
                      padding: "12px 56px",
                      fontSize: 66,
                      lineHeight: 1.28,
                      fontWeight: 800,
                      color: "#3a2300",
                      background: "linear-gradient(#ffe27a,#f2a900)",
                      borderRadius: 18,
                      boxShadow: "0 12px 32px rgba(0,0,0,0.45)",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {ribbonPraise}
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.35 }}
                    style={{
                      fontSize: 36,
                      lineHeight: 1.35,
                      fontWeight: 700,
                      color: "#e2e8f0",
                      marginTop: 20,
                      maxWidth: 740,
                    }}
                  >
                    {topicLine}
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.45 }}
                    style={{
                      marginTop: 14,
                      fontSize: 30,
                      fontWeight: 600,
                      color: GOLD,
                    }}
                  >
                    {uiLang === "bn"
                      ? "অংশগ্রহণের জন্য ধন্যবাদ! আপনার স্কোর কমেন্টে জানান।"
                      : "Thanks for participating! Share your score in the comments."}
                  </motion.div>
                </div>

                {/* Right Card: Single Unified Scorecard (No Duplicate Donut) */}
                <motion.div
                  initial={{ opacity: 0, y: 32 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.14 }}
                  style={{
                    ...panelStyle,
                    width: 680,
                  }}
                >
                  {/* Top Summary Header with Single Accuracy Donut + Score */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 28,
                      paddingBottom: 24,
                      borderBottom: "1px solid rgba(255,255,255,0.18)",
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 42, fontWeight: 800, color: GOLD }}>
                        {uiLang === "bn" ? "আপনার ফলাফল" : "Your Result"}
                      </div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "baseline",
                          gap: 10,
                          marginTop: 12,
                        }}
                      >
                        <span style={{ fontSize: 30, color: "#cbd5e1", fontWeight: 600 }}>
                          {uiLang === "bn" ? "মোট নম্বর:" : "Score:"}
                        </span>
                        <CountUp to={correct} color={GOLD} size={62} uiLang={uiLang} />
                        <span style={{ fontSize: 40, color: GOLD, fontWeight: 700 }}>
                          / {uiLang === "bn" ? toBanglaNumber(total) : total}
                        </span>
                      </div>
                    </div>

                    <Donut
                      size={172}
                      stroke={20}
                      progress={acc / 100}
                      color="#22c55e"
                      track="rgba(255,255,255,0.16)"
                      label={uiLang === "bn" ? `${toBanglaNumber(acc)}%` : `${acc}%`}
                      subLabel={uiLang === "bn" ? "সঠিকতা" : "Accuracy"}
                      fontSize={42}
                    />
                  </div>

                  {/* Clean Breakdown Rows */}
                  <div style={{ marginTop: 8 }}>
                    <ResultRow
                      icon="✓"
                      bg="#22b04a"
                      label={uiLang === "bn" ? "সঠিক উত্তর" : "Correct"}
                      n={correct}
                      p={acc}
                      color="#33e06a"
                      delay={0.22}
                      uiLang={uiLang}
                    />
                    <ResultRow
                      icon="✕"
                      bg="#e0242b"
                      label={uiLang === "bn" ? "ভুল উত্তর" : "Wrong"}
                      n={wrong}
                      p={wrongPct}
                      color="#ff4d4d"
                      delay={0.3}
                      uiLang={uiLang}
                    />
                    <ResultRow
                      icon="−"
                      bg="#64748b"
                      label={uiLang === "bn" ? "এড়িয়ে গেছেন" : "Skipped"}
                      n={skipped}
                      p={skippedPct}
                      color="#cbd5e1"
                      delay={0.38}
                      uiLang={uiLang}
                      last
                    />
                  </div>
                </motion.div>
              </div>
            ) : (
              /* YouTube Video / Read Mode (No Options Clicked): Clean Broadcast Outro */
              <div
                style={{
                  flex: 1,
                  width: "100%",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                }}
              >
                <motion.img
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 180, damping: 14, delay: 0.08 }}
                  src="/launch/trophy.png"
                  alt="Trophy"
                  style={{
                    height: 250,
                    display: "block",
                    filter: "drop-shadow(0 18px 36px rgba(0,0,0,0.5))",
                  }}
                />

                <motion.div
                  initial={{ scale: 0.75, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 16, delay: 0.2 }}
                  style={{
                    marginTop: 18,
                    padding: "14px 72px",
                    fontSize: 70,
                    lineHeight: 1.28,
                    fontWeight: 800,
                    color: "#3a2300",
                    background: "linear-gradient(#ffe27a,#f2a900)",
                    borderRadius: 20,
                    boxShadow: "0 12px 32px rgba(0,0,0,0.45)",
                  }}
                >
                  {ribbonPraise}
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.34 }}
                  style={{
                    fontSize: 42,
                    fontWeight: 700,
                    color: "#fff",
                    marginTop: 22,
                    maxWidth: 1100,
                  }}
                >
                  {topicLine} •{" "}
                  <span style={{ color: GOLD }}>
                    {uiLang === "bn"
                      ? `মোট ${toBanglaNumber(total)}টি প্রশ্ন`
                      : `${total} Questions`}
                  </span>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.46 }}
                  style={{
                    ...panelStyle,
                    marginTop: 24,
                    padding: "20px 48px",
                    border: `2px solid ${GOLD}`,
                    fontSize: 34,
                    fontWeight: 700,
                    color: "#f8fafc",
                  }}
                >
                  {uiLang === "bn"
                    ? "👇 আপনার কতটি উত্তর সঠিক হলো কমেন্টে অবশ্যই জানান!"
                    : "👇 Comment below how many answers you got right!"}
                </motion.div>
              </div>
            )}

            {/* Bottom 2 Functional Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.52 }}
              style={{
                width: "100%",
                maxWidth: 1080,
                display: "flex",
                gap: 36,
                marginTop: 18,
              }}
            >
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={onRetake || onFinish}
                style={{
                  flex: 1,
                  height: 88,
                  borderRadius: 44,
                  background: "#0b1f4d",
                  color: "#fff",
                  fontSize: 34,
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 14,
                  border: "2px solid rgba(255,255,255,0.3)",
                  cursor: "pointer",
                  boxShadow: "0 10px 28px rgba(0,0,0,0.4)",
                }}
              >
                <span>⟳</span>
                <span>{uiLang === "bn" ? "পুনরায় পরীক্ষা দিন" : "Retake Test"}</span>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={onFinish}
                style={{
                  flex: 1,
                  height: 88,
                  borderRadius: 44,
                  background: "linear-gradient(#ffd54a,#f2a900)",
                  color: "#2a1a00",
                  fontSize: 34,
                  fontWeight: 800,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 14,
                  border: "2px solid rgba(255,255,255,0.4)",
                  cursor: "pointer",
                  boxShadow: "0 10px 30px rgba(251,191,36,0.35)",
                }}
              >
                <span>▶</span>
                <span>{uiLang === "bn" ? "ফিরে যান" : "Finish & Exit"}</span>
              </motion.button>
            </motion.div>
          </div>
        </div>
      </div>
    </>
  );
}

"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { toBanglaNumber } from "../data/localeMaps";

const GOLD = "#FFC62A";
const NAVY = "#071535";
const PANEL = "rgba(13,35,85,0.78)";
const CANVAS_W = 1920;

const panelStyle: React.CSSProperties = {
  background: PANEL,
  border: "2px solid rgba(80,130,255,0.38)",
  borderRadius: 26,
  padding: "24px 30px",
  boxSizing: "border-box",
  backdropFilter: "blur(8px)",
};

const CountUp: React.FC<{
  to: number;
  color?: string;
  size?: number;
  uiLang: string;
}> = ({ to, color = "#fff", size = 54, uiLang }) => {
  const [val, setVal] = useState(0);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const dur = 850;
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
    <span style={{ fontSize: size, fontWeight: 700, color, fontVariantNumeric: "tabular-nums" }}>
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
  fontSize: number;
}> = ({ size, stroke, progress, color, track, label, fontSize }) => {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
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
          animate={{ strokeDashoffset: c * (1 - Math.max(0, Math.min(1, progress))) }}
          transition={{ duration: 1.0, delay: 0.25, ease: "easeOut" }}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "grid",
          placeItems: "center",
          fontSize,
          fontWeight: 700,
          color: "#fff",
        }}
      >
        {label}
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
}> = ({ icon, bg, label, n, p, color, delay, uiLang }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, delay }}
    style={{
      display: "flex",
      alignItems: "center",
      height: 78,
      borderBottom: "1px solid rgba(255,255,255,0.12)",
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
        fontSize: 30,
        marginRight: 20,
        fontWeight: 800,
        flexShrink: 0,
      }}
    >
      {icon}
    </div>
    <div style={{ flex: 1, fontSize: 32, fontWeight: 600 }}>{label}</div>
    <CountUp to={n} color={color} uiLang={uiLang} />
    <span style={{ width: 104, textAlign: "right", fontSize: 28, opacity: 0.85, fontWeight: 600 }}>
      ({uiLang === "bn" ? `${toBanglaNumber(p)}%` : `${p}%`})
    </span>
  </motion.div>
);

export interface PresentationResultScreenProps {
  displayTitle?: string;
  displayTaxonomy?: string;
  questionCount: number;
  sessionScore?: { correct: number; wrong: number };
  isDarkMode: boolean;
  uiLang: "bn" | "en" | string;
  onRetake?: () => void;
  onFinish: () => void;
}

export function PresentationResultScreen({
  displayTitle,
  displayTaxonomy,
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

  const pct = (n: number) => Math.round((n / total) * 100);
  const acc = pct(correct);
  const wrongPct = pct(wrong);
  const skippedPct = pct(skipped);

  const rankText =
    acc >= 80
      ? uiLang === "bn"
        ? "Top 10-এ"
        : "Top 10%"
      : acc >= 55
        ? uiLang === "bn"
          ? "Top 25-এ"
          : "Top 25%"
        : acc > 0
          ? uiLang === "bn"
            ? "ভালো চেষ্টা"
            : "Good Effort"
          : uiLang === "bn"
            ? "প্রস্তুত!"
            : "Completed!";

  const ribbonPraise =
    acc >= 75
      ? uiLang === "bn"
        ? "দারুণ করেছেন!"
        : "Awesome Job!"
      : acc >= 40
        ? uiLang === "bn"
          ? "খুব ভালো চেষ্টা!"
          : "Great Effort!"
        : uiLang === "bn"
          ? "দারুণ করেছেন!"
          : "Well Done!";

  const topicLine =
    displayTitle || (uiLang === "bn" ? "মক টেস্ট" : "Mock Test");

  const learned =
    uiLang === "bn"
      ? [
          `${topicLine.slice(0, 42)} সম্পর্কে ভালো ধারণা তৈরি হয়েছে।`,
          wrong > 0
            ? `ভুল হওয়া ${toBanglaNumber(wrong)}টি প্রশ্ন আরেকবার রিভিশন দিন।`
            : "সকল গুরুত্বপূর্ণ প্রশ্ন নিয়মিত অনুশীলন চালিয়ে যান।",
          "প্রতিদিন মক টেস্ট দিয়ে গতি ও নির্ভুলতা আরও বাড়ান।",
        ]
      : [
          `Strong grasp on ${topicLine.slice(0, 40)}.`,
          wrong > 0
            ? `Review the ${wrong} incorrect question(s) for mastery.`
            : "Keep practicing core concepts regularly.",
          "Practice daily mock tests to boost speed and accuracy.",
        ];

  const { scale, virtualH, ready } = dims;
  const contentBottom = Math.round(virtualH * 0.045);
  const buttonsY = virtualH - 130;
  const panelsTop = Math.max(24, Math.round((buttonsY - 660) / 2));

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
          <p className="text-sm font-bold text-amber-300">{rankText}</p>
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
          <div className="flex gap-2 w-full mt-2">
            {onRetake && (
              <button
                onClick={onRetake}
                className="flex-1 py-2.5 rounded-full bg-[#0b1f4d] border border-white/25 text-white font-bold text-xs"
              >
                ⟳ {uiLang === "bn" ? "পুনরায় দিন" : "Retake"}
              </button>
            )}
            <button
              onClick={onFinish}
              className="flex-1 py-2.5 rounded-full text-[#2a1a00] font-black text-xs"
              style={{ background: "linear-gradient(#ffd54a,#f2a900)" }}
            >
              ▶ {uiLang === "bn" ? "ফিরে যান" : "Exit"}
            </button>
          </div>
        </div>
      </div>

      {/* Desktop 100% Full-Bleed Scaled Broadcast Result Canvas (md+, No extra header/footer) */}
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
          {/* Ambient Animated Golden Confetti Particles */}
          <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
            {Array.from({ length: 32 }).map((_, i) => {
              const x = (i * 197 + 40) % 1880;
              const dur = 5 + (i % 4) * 1.4;
              const delay = (i % 7) * 0.55;
              return (
                <motion.div
                  key={i}
                  initial={{ y: -40, rotate: i * 30, opacity: 0.85 }}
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
                    opacity: 0.75,
                  }}
                />
              );
            })}
          </div>

          {/* Left Panel: আপনার ফলাফল */}
          <motion.div
            initial={{ opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            style={{
              ...panelStyle,
              position: "absolute",
              left: 44,
              top: panelsTop,
              width: 540,
              height: 660,
            }}
          >
            <div
              style={{
                fontSize: 40,
                fontWeight: 800,
                color: GOLD,
                paddingBottom: 14,
                borderBottom: "1px solid rgba(255,255,255,0.2)",
              }}
            >
              {uiLang === "bn" ? "আপনার ফলাফল" : "Your Result"}
            </div>

            <ResultRow
              icon="✓"
              bg="#22b04a"
              label={uiLang === "bn" ? "সঠিক উত্তর" : "Correct"}
              n={correct}
              p={acc}
              color="#33e06a"
              delay={0.18}
              uiLang={uiLang}
            />
            <ResultRow
              icon="✕"
              bg="#e0242b"
              label={uiLang === "bn" ? "ভুল উত্তর" : "Wrong"}
              n={wrong}
              p={wrongPct}
              color="#ff4d4d"
              delay={0.26}
              uiLang={uiLang}
            />
            <ResultRow
              icon="−"
              bg="#64748b"
              label={uiLang === "bn" ? "এড়িয়ে গেছেন" : "Skipped"}
              n={skipped}
              p={skippedPct}
              color="#cbd5e1"
              delay={0.34}
              uiLang={uiLang}
            />

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.42 }}
              style={{
                display: "flex",
                alignItems: "center",
                height: 86,
                borderBottom: "1px solid rgba(255,255,255,0.12)",
              }}
            >
              <span style={{ fontSize: 42, marginRight: 18 }}>🏅</span>
              <span style={{ flex: 1, fontSize: 32, fontWeight: 600 }}>
                {uiLang === "bn" ? "মোট নম্বর" : "Total Score"}
              </span>
              <CountUp to={correct} color={GOLD} size={60} uiLang={uiLang} />
              <span style={{ fontSize: 40, color: GOLD, fontWeight: 700 }}>
                &nbsp;/ {uiLang === "bn" ? toBanglaNumber(total) : total}
              </span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.5 }}
              style={{ display: "flex", alignItems: "center", marginTop: 14 }}
            >
              <span style={{ fontSize: 42, marginRight: 18 }}>🎯</span>
              <span style={{ flex: 1, fontSize: 32, fontWeight: 600 }}>
                {uiLang === "bn" ? "সঠিকতার হার" : "Accuracy"}
              </span>
              <Donut
                size={156}
                stroke={18}
                progress={acc / 100}
                color={GOLD}
                track="rgba(255,255,255,0.15)"
                label={uiLang === "bn" ? `${toBanglaNumber(acc)}%` : `${acc}%`}
                fontSize={40}
              />
            </motion.div>
          </motion.div>

          {/* Center Stack: Trophy + Ribbon + Rank */}
          <div
            style={{
              position: "absolute",
              left: 604,
              width: 712,
              top: panelsTop - 10,
              textAlign: "center",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <motion.img
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 180, damping: 14, delay: 0.1 }}
              src="/launch/trophy.png"
              alt="Trophy"
              style={{ height: 224, display: "block", filter: "drop-shadow(0 16px 32px rgba(0,0,0,0.45))" }}
            />

            <motion.div
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 16, delay: 0.28 }}
              style={{
                marginTop: 14,
                width: 660,
                padding: "10px 0",
                fontSize: 68,
                lineHeight: 1.32,
                fontWeight: 800,
                color: "#3a2300",
                background: "linear-gradient(#ffe27a,#f2a900)",
                borderRadius: 16,
                boxShadow: "0 10px 30px rgba(0,0,0,0.4)",
              }}
            >
              {ribbonPraise}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.45 }}
              style={{ fontSize: 42, lineHeight: 1.4, fontWeight: 700, marginTop: 14 }}
            >
              {uiLang === "bn" ? "আপনি সত্যিই অসাধারণ!" : "You did really great!"}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.55 }}
              style={{
                ...panelStyle,
                marginTop: 18,
                width: 620,
                padding: "12px 24px",
                border: `2px solid ${GOLD}`,
              }}
            >
              <div style={{ fontSize: 34, lineHeight: 1.4, fontWeight: 600 }}>
                👑 {uiLang === "bn" ? "আপনার অবস্থান" : "Your Position"}
              </div>
              <div style={{ fontSize: 74, lineHeight: 1.25, fontWeight: 800, color: GOLD }}>
                {rankText}
              </div>
            </motion.div>
          </div>

          {/* Right Top Panel: বিষয়ভিত্তিক বিশ্লেষণ */}
          <motion.div
            initial={{ opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.14 }}
            style={{
              ...panelStyle,
              position: "absolute",
              right: 44,
              top: panelsTop,
              width: 540,
              height: 360,
            }}
          >
            <div style={{ fontSize: 38, fontWeight: 800, marginBottom: 14 }}>
              {uiLang === "bn" ? "বিষয়ভিত্তিক বিশ্লেষণ" : "Topic Analysis"}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
              <div style={{ textAlign: "center" }}>
                <Donut
                  size={186}
                  stroke={24}
                  progress={acc / 100}
                  color="#1fe07a"
                  track="rgba(255,255,255,0.18)"
                  label={uiLang === "bn" ? `${toBanglaNumber(acc)}%` : `${acc}%`}
                  fontSize={46}
                />
                <div style={{ fontSize: 25, lineHeight: 1.3, marginTop: 8, fontWeight: 600 }}>
                  {uiLang === "bn" ? "সঠিকতার হার" : "Accuracy"}
                </div>
              </div>
              <div style={{ flex: 1, fontSize: 31, lineHeight: 1.9, fontWeight: 600 }}>
                {[
                  ["#1fe07a", uiLang === "bn" ? "সঠিক" : "Correct", acc],
                  ["#ff5a5a", uiLang === "bn" ? "ভুল" : "Wrong", wrongPct],
                  ["#9aa3b8", uiLang === "bn" ? "এড়িয়ে" : "Skipped", skippedPct],
                ].map(([c, l, v]) => (
                  <div key={l as string} style={{ display: "flex", alignItems: "center" }}>
                    <span
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: 11,
                        background: c as string,
                        marginRight: 14,
                        flexShrink: 0,
                      }}
                    />
                    <span style={{ flex: 1 }}>{l}</span>
                    <b>
                      {uiLang === "bn" ? `${toBanglaNumber(v as number)}%` : `${v}%`}
                    </b>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Right Bottom Panel: 💡 কী শিখলেন? */}
          <motion.div
            initial={{ opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.24 }}
            style={{
              ...panelStyle,
              position: "absolute",
              right: 44,
              top: panelsTop + 380,
              width: 540,
              height: 280,
              padding: "20px 30px",
            }}
          >
            <div style={{ fontSize: 36, fontWeight: 800, color: GOLD, marginBottom: 8 }}>
              💡 {uiLang === "bn" ? "কী শিখলেন?" : "Key Takeaways"}
            </div>
            {learned.map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.55 + i * 0.1 }}
                style={{
                  display: "flex",
                  gap: 14,
                  fontSize: 23,
                  lineHeight: 1.38,
                  marginTop: 10,
                  fontWeight: 500,
                }}
              >
                <span style={{ color: "#33e06a", fontWeight: 800 }}>✔</span>
                <span>{t}</span>
              </motion.div>
            ))}
          </motion.div>

          {/* Bottom Action Buttons (Pinned cleanly near bottom edge) */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.65 }}
            style={{
              position: "absolute",
              left: 120,
              right: 120,
              bottom: contentBottom,
              display: "flex",
              gap: 36,
            }}
          >
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={onRetake || onFinish}
              style={{
                flex: 1,
                height: 92,
                borderRadius: 46,
                background: "#0b1f4d",
                color: "#fff",
                fontSize: 34,
                fontWeight: 700,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 12,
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
                height: 92,
                borderRadius: 46,
                background: "linear-gradient(#ffd54a,#f2a900)",
                color: "#2a1a00",
                fontSize: 34,
                fontWeight: 800,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 12,
                border: "2px solid rgba(255,255,255,0.4)",
                cursor: "pointer",
                boxShadow: "0 10px 30px rgba(251,191,36,0.35)",
              }}
            >
              <span>▶</span>
              <span>{uiLang === "bn" ? "আরও মক টেস্ট দেখুন" : "More Mock Tests"}</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={onFinish}
              style={{
                flex: 1,
                height: 92,
                borderRadius: 46,
                background: "linear-gradient(#e41818,#a80000)",
                color: "#fff",
                fontSize: 34,
                fontWeight: 800,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 12,
                border: "2px solid rgba(255,255,255,0.3)",
                cursor: "pointer",
                boxShadow: "0 10px 28px rgba(220,38,38,0.4)",
              }}
            >
              <span>▶</span>
              <span>Subscribe • DeshExam</span>
            </motion.button>
          </motion.div>
        </div>
      </div>
    </>
  );
}

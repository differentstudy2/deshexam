"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { toBanglaNumber } from "../data/localeMaps";

const GOLD = "#FFC62A";
const CANVAS_W = 1920;

const maskL: React.CSSProperties = {
  WebkitMaskImage:
    "linear-gradient(to right,#000 76%,transparent),linear-gradient(to bottom,#000 80%,transparent)",
  WebkitMaskComposite: "source-in",
};

const maskR: React.CSSProperties = {
  WebkitMaskImage:
    "linear-gradient(to left,#000 72%,transparent),linear-gradient(to bottom,#000 80%,transparent)",
  WebkitMaskComposite: "source-in",
};

const maskBooks: React.CSSProperties = {
  WebkitMaskImage:
    "linear-gradient(to right,#000 80%,transparent),linear-gradient(to top,#000 84%,transparent)",
  WebkitMaskComposite: "source-in",
};

const maskEmblem: React.CSSProperties = {
  WebkitMaskImage: "linear-gradient(to bottom,#000 83%,transparent 96%)",
};

const pillStyle: React.CSSProperties = {
  background: "linear-gradient(180deg, #ffe27a 0%, #f2a900 100%)",
  color: "#1a1200",
  textAlign: "center",
  fontWeight: 700,
  whiteSpace: "nowrap",
};

const panelStyle: React.CSSProperties = {
  background: "rgba(13,35,85,0.82)",
  border: "2px solid rgba(80,130,255,0.45)",
  borderRadius: 26,
  backdropFilter: "blur(8px)",
};

const features: [string, string][] = [
  ["🎯", "সঠিক প্রস্তুতি"],
  ["📊", "শক্তি মূল্যায়ন"],
  ["💡", "উন্নতির পরিকল্পনা"],
];

const Row: React.FC<{ i: string; l: string; v?: string; last?: boolean }> = ({
  i,
  l,
  v,
  last,
}) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      height: 76,
      fontSize: 31,
      borderBottom: last ? "none" : "1px solid rgba(255,255,255,.14)",
      color: "#fff",
      fontWeight: 600,
    }}
  >
    <span style={{ width: 52, fontSize: 35, marginRight: 14, textAlign: "center" }}>
      {i}
    </span>
    <span>{l}</span>
    {v && (
      <span
        style={{
          marginLeft: "auto",
          fontWeight: 700,
          color: GOLD,
          fontSize: v.length > 9 ? 26 : 31,
        }}
      >
        {v}
      </span>
    )}
  </div>
);

export interface PresentationLaunchScreenProps {
  displayTitle?: string;
  displayTaxonomy?: string;
  questionCount: number;
  durationMin?: number;
  negativeMarking?: number;
  typeLabel?: string;
  isDarkMode: boolean;
  uiLang: "bn" | "en" | string;
  onStart: () => void;
}

export function PresentationLaunchScreen({
  displayTitle,
  displayTaxonomy,
  questionCount,
  durationMin,
  negativeMarking,
  typeLabel,
  uiLang,
  onStart,
}: PresentationLaunchScreenProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState<{ scale: number; virtualH: number; ready: boolean }>({
    scale: 0.5,
    virtualH: 1080,
    ready: false,
  });

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const s = rect.width / CANVAS_W;
      // Match the exact container aspect ratio so width & height fill 100% edge-to-edge with zero gaps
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

  const qCountText =
    uiLang === "bn"
      ? `${toBanglaNumber(questionCount)}টি`
      : `${questionCount}`;
  const timeText = durationMin
    ? uiLang === "bn"
      ? `${toBanglaNumber(durationMin)} মিনিট`
      : `${durationMin} Min`
    : uiLang === "bn"
      ? `${toBanglaNumber(Math.max(10, Math.round(questionCount * 0.9)))} মিনিট`
      : `${Math.max(10, Math.round(questionCount * 0.9))} Min`;
  const negText =
    negativeMarking && negativeMarking > 0
      ? uiLang === "bn"
        ? `-${toBanglaNumber(negativeMarking)}`
        : `-${negativeMarking}`
      : uiLang === "bn"
        ? "নেই"
        : "None";

  const info: [string, string, string][] = [
    ["❓", uiLang === "bn" ? "মোট প্রশ্ন" : "Questions", qCountText],
    ["⏱️", uiLang === "bn" ? "সময়" : "Duration", timeText],
    ["⛔", uiLang === "bn" ? "নেগেটিভ মার্কিং" : "Negative", negText],
    [
      "📶",
      uiLang === "bn" ? "মোট স্তর" : "Level",
      uiLang === "bn" ? "সহজ - মাঝারি" : "Easy - Medium",
    ],
  ];

  const mainTitle =
    displayTitle || (uiLang === "bn" ? "স্টার ট্যালেন্ট পরীক্ষা" : "Mock Test");
  const titleFontSize =
    mainTitle.length > 36 ? 48 : mainTitle.length > 24 ? 62 : 76;

  // Pick meaningful Class / Subject badge from taxonomy (e.g. "Class 3 • Bengali Literature")
  const taxonomyParts = displayTaxonomy
    ? displayTaxonomy
        .split(/[•|]/)
        .map((p) => p.trim())
        .filter(Boolean)
    : [];
  const classBadgeText =
    taxonomyParts.length >= 2
      ? `${taxonomyParts[1]}${taxonomyParts[2] ? ` • ${taxonomyParts[2]}` : ""}`
      : taxonomyParts[0] ||
        (uiLang === "bn" ? "স্পেশাল মক টেস্ট" : "Special Mock Test");

  const { scale, virtualH, ready } = dims;
  const studentH = Math.round(virtualH * 0.54);
  const bldgH = Math.round(virtualH * 0.5);
  const featuresBottom = Math.round(virtualH * 0.22);
  const infoBottom = Math.round(virtualH * 0.06);

  return (
    <>
      {/* Mobile Responsive Launch Card (< md) */}
      <div
        className="flex md:hidden w-full h-full flex-col items-center justify-center p-4 text-center"
        style={{
          background:
            "radial-gradient(circle at 50% 30%, #16449c 0%, #0a2257 60%, #071535 100%)",
        }}
      >
        <div className="w-full max-w-md rounded-3xl border border-amber-400/35 bg-slate-950/35 p-5 shadow-2xl flex flex-col items-center gap-3 text-white backdrop-blur-md">
          <img
            src="/launch/emb.png"
            alt="Emblem"
            className="h-12 w-auto object-contain"
            style={maskEmblem}
          />
          <img
            src="/launch/logo.png"
            alt="DeshExam"
            className="h-9 w-auto object-contain -mt-2"
          />
          <span
            style={pillStyle}
            className="px-5 py-1 rounded-full text-sm italic shadow"
          >
            {typeLabel || "Mock Test"}
          </span>
          <h1 className="text-xl font-extrabold leading-snug text-white">
            {mainTitle}
          </h1>
          <span
            style={pillStyle}
            className="px-4 py-1 rounded-lg text-xs max-w-full truncate"
          >
            {classBadgeText}
          </span>
          <div className="w-full grid grid-cols-2 gap-2 mt-1 text-xs">
            {info.map(([icon, label, val]) => (
              <div
                key={label}
                className="rounded-xl bg-blue-950/60 border border-blue-400/30 px-3 py-2 flex items-center justify-between"
              >
                <span className="text-slate-200">
                  {icon} {label}
                </span>
                <span className="font-bold text-amber-300">{val}</span>
              </div>
            ))}
          </div>
          <button
            onClick={onStart}
            style={pillStyle}
            className="mt-2 w-full py-3 rounded-full text-base font-black shadow-[0_0_24px_rgba(255,198,42,0.5)] active:scale-95 transition-transform"
          >
            ▶ {uiLang === "bn" ? "টেস্ট শুরু করো »" : "Start Test »"}
          </button>
        </div>
      </div>

      {/* Desktop 100% Full-Bleed Scaled Broadcast Launch Canvas (md+) */}
      <div
        ref={wrapRef}
        className="hidden md:block w-full h-full flex-1 min-h-0 overflow-hidden relative select-none"
        style={{
          background:
            "radial-gradient(circle at 50% 42%, #16449c 0%, #0a2257 52%, #071535 100%)",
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
          {/* Left Column: Student + Features + Books */}
          <motion.div
            initial={{ opacity: 0, x: -90 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
            style={{ position: "absolute", top: 0, left: 0 }}
          >
            <img
              src="/launch/student.jpg"
              alt="Student"
              style={{
                width: 590,
                height: studentH,
                objectFit: "cover",
                objectPosition: "center top",
                display: "block",
                ...maskL,
              }}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -90 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2, ease: "easeOut" }}
            style={{
              position: "absolute",
              ...panelStyle,
              bottom: featuresBottom,
              left: 34,
              width: 448,
              height: 270,
              padding: "18px 30px",
              boxSizing: "border-box",
            }}
          >
            {features.map(([i, l], k) => (
              <Row key={l} i={i} l={l} last={k === features.length - 1} />
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -90 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.28, ease: "easeOut" }}
            style={{ position: "absolute", bottom: 0, left: 0, zIndex: 3 }}
          >
            <img
              src="/launch/books.jpg"
              alt="Books"
              style={{ width: 360, display: "block", ...maskBooks }}
            />
          </motion.div>

          {/* Right Column: Heritage Building + Exam Info Panel */}
          <motion.div
            initial={{ opacity: 0, x: 90 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
            style={{ position: "absolute", top: 0, right: 0 }}
          >
            <img
              src="/launch/bldg.jpg"
              alt="Parliament"
              style={{
                width: 620,
                height: bldgH,
                objectFit: "cover",
                objectPosition: "center top",
                display: "block",
                ...maskR,
              }}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 90 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2, ease: "easeOut" }}
            style={{
              position: "absolute",
              right: 36,
              bottom: infoBottom,
              width: 470,
            }}
          >
            <div
              style={{
                ...pillStyle,
                position: "relative",
                zIndex: 2,
                width: 380,
                height: 68,
                margin: "0 auto -22px",
                borderRadius: 34,
                fontSize: 36,
                lineHeight: "68px",
                boxShadow: "0 6px 20px rgba(0,0,0,0.4)",
              }}
            >
              📋 পরীক্ষার তথ্য
            </div>

            <div
              style={{
                ...panelStyle,
                width: "100%",
                padding: "32px 28px 12px",
                boxSizing: "border-box",
              }}
            >
              {info.map(([i, l, v], k) => (
                <Row key={l} i={i} l={l} v={v} last={k === info.length - 1} />
              ))}
            </div>
          </motion.div>

          {/* Center Column: Vertically & Horizontally Centered Stack */}
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: 470,
              right: 470,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "24px 20px",
              boxSizing: "border-box",
            }}
          >
            <motion.img
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.15 }}
              src="/launch/emb.png"
              alt="Emblem"
              style={{
                width: 340,
                display: "block",
                marginBottom: -26,
                ...maskEmblem,
              }}
            />

            <motion.img
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.25 }}
              src="/launch/logo.png"
              alt="DeshExam"
              style={{ width: 730, display: "block", position: "relative", zIndex: 2 }}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.35 }}
              style={{
                ...pillStyle,
                width: 560,
                height: 86,
                marginTop: 14,
                borderRadius: 43,
                fontSize: 56,
                lineHeight: "86px",
                fontStyle: "italic",
                boxShadow: "0 8px 24px rgba(0,0,0,0.35)",
              }}
            >
              {typeLabel || "Mock Test"}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.43 }}
              style={{
                width: "100%",
                marginTop: 18,
                textAlign: "center",
                fontWeight: 800,
                fontSize: titleFontSize,
                lineHeight: 1.22,
                textShadow: "0 4px 20px rgba(0,0,0,0.45)",
              }}
            >
              <span className="line-clamp-2">{mainTitle}</span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.51 }}
              style={{
                ...pillStyle,
                maxWidth: 640,
                minWidth: 460,
                height: 76,
                marginTop: 18,
                borderRadius: 16,
                fontSize: classBadgeText.length > 22 ? 32 : 40,
                lineHeight: "76px",
                padding: "0 32px",
                overflow: "hidden",
                textOverflow: "ellipsis",
                boxShadow: "0 6px 20px rgba(0,0,0,0.35)",
              }}
            >
              {classBadgeText}
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.45, delay: 0.59 }}
              style={{
                marginTop: 20,
                fontSize: 32,
                lineHeight: 1.4,
                textAlign: "center",
                fontWeight: 500,
                whiteSpace: "nowrap",
              }}
            >
              <span style={{ color: GOLD }}>—</span>&nbsp; নিজেকে যাচাই করুন,
              এগিয়ে যান আরও দূরে... &nbsp;<span style={{ color: GOLD }}>—</span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.67 }}
              style={{ marginTop: 26 }}
            >
              <motion.button
                onClick={onStart}
                animate={{ scale: [1, 1.03, 1] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
                style={{
                  ...pillStyle,
                  width: 720,
                  height: 108,
                  borderRadius: 54,
                  fontSize: 52,
                  border: "none",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 16,
                  boxShadow: "0 0 40px rgba(255,198,42,.6)",
                }}
              >
                <span>▶</span>
                <span>{uiLang === "bn" ? "টেস্ট শুরু করো »" : "Start Test »"}</span>
              </motion.button>
            </motion.div>
          </div>
        </div>
      </div>
    </>
  );
}

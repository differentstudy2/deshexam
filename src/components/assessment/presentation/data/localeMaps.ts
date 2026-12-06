import type { UiLang, TransitionType } from "../types";

export const bnOptionsMap: Record<string, string> = {
  a: "ক",
  b: "খ",
  c: "গ",
  d: "ঘ",
  e: "ঙ",
};


export const bnNumbersMap: Record<number, string> = {
  0: "০",
  1: "১",
  2: "২",
  3: "৩",
  4: "৪",
  5: "৫",
  6: "৬",
  7: "৭",
  8: "৮",
  9: "৯",
};


export const toBanglaNumber = (n: number): string =>
  String(n)
    .split("")
    .map((d) => bnNumbersMap[parseInt(d)] ?? d)
    .join("");


export const UI_LABELS = {
  bn: {
    settings: "সেটিংস",
    close: "বন্ধ",
    leaderboard: "লিডারবোর্ড",
    score: "স্কোর",
    correct: "সঠিক",
    wrong: "ভুল",
    unanswered: "উত্তরহীন",
    sessionScore: "সেশন স্কোর",
    transition: "ট্রানজিশন",
    layout: "লেআউট",
    zoomReset: "জুম রিসেট",
    language: "ভাষা",
    finalScore: "চূড়ান্ত ফলাফল",
    topScorers: "শীর্ষ স্কোরার",
    page: "পাতা",
    countdown: "কাউন্টডাউন",
  },
  en: {
    settings: "Settings",
    close: "Close",
    leaderboard: "Leaderboard",
    score: "Score",
    correct: "Correct",
    wrong: "Wrong",
    unanswered: "Unanswered",
    sessionScore: "Session Score",
    transition: "Transition",
    layout: "Layout",
    zoomReset: "Reset Zoom",
    language: "Language",
    finalScore: "Final Results",
    topScorers: "Top Scorers",
    page: "Page",
    countdown: "Countdown",
  },
} as const;


export const enOptionsMap: Record<string, string> = {
  ক: "A",
  খ: "B",
  গ: "C",
  ঘ: "D",
  ঙ: "E",
  "০": "0",
  "১": "1",
  "২": "2",
  "৩": "3",
  "৪": "4",
  "৫": "5",
  "৬": "6",
  "৭": "7",
  "৮": "8",
  "৯": "9",
};


export const getOptionLabel = (key: string, lang: UiLang): string => {
  const k = (key || "").toLowerCase();
  if (lang === "bn") {
    return bnOptionsMap[k] || bnNumbersMap[parseInt(k)] || key;
  } else {
    return enOptionsMap[key] || enOptionsMap[k] || k.toUpperCase();
  }
};


export const TRANSITION_VARIANTS: Record<TransitionType, { initial: any; exit: any }> =
{
  slide: { initial: { x: 60, opacity: 0 }, exit: { x: -60, opacity: 0 } },
  zoom: {
    initial: { scale: 0.85, opacity: 0 },
    exit: { scale: 1.1, opacity: 0 },
  },
  flip: {
    initial: { rotateY: 90, opacity: 0 },
    exit: { rotateY: -90, opacity: 0 },
  },
  fade: { initial: { opacity: 0 }, exit: { opacity: 0 } },
  bounce: { initial: { y: -50, opacity: 0 }, exit: { y: 50, opacity: 0 } },
};


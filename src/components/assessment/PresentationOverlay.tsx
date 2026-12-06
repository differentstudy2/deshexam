"use client";

import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
  useMemo,
} from "react";
import { createPortal } from "react-dom";
import { CLOUD_VOICES, fetchCloudTTS, TTSProvider } from "../../utils/cloudTTS";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import Confetti from "react-dom-confetti";
import canvasConfetti from "canvas-confetti";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import {
  saveExamAttempt,
  getTopScorersForAssessment,
} from "@/lib/firebase/student-analytics";
import { getUserProfile } from "@/lib/firebase/firestore";
import domtoimage from "dom-to-image-more";
import jsPDF from "jspdf";


import "katex/dist/katex.min.css";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Settings,
  Check,
  Clock,
  Pen,
  Trash2,
  Focus,
  Highlighter,
  MousePointer2,
  Maximize,
  Minimize,
  LayoutGrid,
  Sun,
  Moon,
  Eraser,
  Square,
  Circle,
  ArrowUpRight,
  Type,
  Presentation,
  ZoomIn,
  Volume2,
  VolumeX,
  MonitorPlay,
  Lightbulb,
  MessageCircle,
  Stamp,
  Droplet,
  Music,
  AlignLeft,
  Keyboard,
  Printer,
  Trophy,
  Globe,
  BarChart2,
  Sparkles,
  ImageDown,
  FileDown,
  Video,
  Sliders,
  List,
  Key,
  Camera,
  Youtube,
  Bell,
  Eye,
  ThumbsUp,
  Layers,
} from "lucide-react";


import type {
  UiLang,
  TransitionType,
  LayoutTemplate,
  PresentationOverlayProps,
} from "./presentation/types";
import { MUSIC_OPTIONS, VIDEO_OPTIONS } from "./presentation/data/mediaOptions";
import {
  CONFETTI_CONFIG,
  CELEBRATION_PRAISES,
  CONFETTI_COLORS,
  CELEBRATION_PARTICLES,
} from "./presentation/data/celebrationData";
import {
  bnOptionsMap,
  bnNumbersMap,
  toBanglaNumber,
  UI_LABELS,
  enOptionsMap,
  getOptionLabel,
  TRANSITION_VARIANTS,
} from "./presentation/data/localeMaps";
import {
  remarkPluginsList,
  rehypePluginsList,
} from "./presentation/utils/markdownPlugins";
import { getWatermarkSvg } from "./presentation/utils/watermark";
import {
  clearWordHighlight,
  highlightWordInElement,
} from "./presentation/utils/highlightWord";
import { FloatingScore } from "./presentation/components/FloatingScore";
import { MetallicScrew } from "./presentation/components/MetallicScrew";
import {
  SevenSegmentDigit,
  SevenSegmentColon,
} from "./presentation/components/SevenSegmentClock";
import {
  LiveSubscriberFeed,
  StreamEngagementWidget,
  LeftStreamWidgets,
  ColorfulTaxonomy,
} from "./presentation/components/YouTubeBrandingOverlay";
import { useVideoRecorder } from "./presentation/hooks/useVideoRecorder";
import { useWhiteboard } from "./presentation/hooks/useWhiteboard";
import { useExamSession } from "./presentation/hooks/useExamSession";
import { CelebrationOverlay } from "./presentation/components/CelebrationOverlay";
import { ScoreModals } from "./presentation/components/ScoreModals";
import type { StudioChromeThemeId } from "./presentation/data/studioChromeThemes";
import { PrintDocumentView } from "./presentation/components/PrintDocumentView";
import { SettingsDrawer } from "./presentation/components/SettingsDrawer";
import { TTSDrawer } from "./presentation/components/TTSDrawer";
import { useAudioEngine } from "./presentation/hooks/useAudioEngine";
import { useTTSEngine } from "./presentation/hooks/useTTSEngine";
import { TopControlBar } from "./presentation/components/TopControlBar";
import { DeshExamQuiz } from "./presentation/components/DeshExamQuiz";
import { FooterControlBar } from "./presentation/components/FooterControlBar";
import { WhiteboardOverlay } from "./presentation/components/WhiteboardOverlay";
import { LeftSidebar } from "./presentation/components/LeftSidebar";
import { RightSidebar } from "./presentation/components/RightSidebar";
import StudioAutoVideoModal from "@/components/studio/exporter/StudioAutoVideoModal";
import {
  exportSlidesAsImage,
  exportSlidesAsPdf,
} from "./presentation/utils/exportPdf";

export default function PresentationOverlay({
  questions,
  classLine,
  chapterName,
  topicName,
  autoStart,
  onClose,
  isPremiumUser,
  testLanguage,
  durationMin,
  negativeMarking,
  typeLabel,
}: PresentationOverlayProps) {
  const { user, userProfile } = useAuth();
  const [fetchedIsAdmin, setFetchedIsAdmin] = useState(false);

  useEffect(() => {
    if (user?.uid) {
      getUserProfile(user.uid)
        .then((p) => {
          if (p?.role === "admin" || p?.isAdmin === true) {
            setFetchedIsAdmin(true);
          }
        })
        .catch(console.error);
    }
  }, [user?.uid]);

  const isAdmin =
    fetchedIsAdmin ||
    userProfile?.role === "admin" ||
    userProfile?.isAdmin === true;
  const canUsePremium =
    isPremiumUser ||
    isAdmin ||
    userProfile?.subscriptionPlan === "pro" ||
    userProfile?.subscriptionPlan === "pass";

  const [isOpen, setIsOpen] = useState(autoStart === true);
  const [showAutoMp4Modal, setShowAutoMp4Modal] = useState(false);
  const [isLowLagMode, setIsLowLagMode] = useState(true);

  useEffect(() => {
    if (autoStart) {
      setIsOpen(true);
    }
  }, [autoStart]);

  const [currentSlide, setCurrentSlide] = useState(0);
  const [step, setStep] = useState(0); // 0: Question, 1: Show Answer, 2: Show Explanation
  const [qFontScale, setQFontScale] = useState(1);
  const [optFontScale, setOptFontScale] = useState(1);
  const [fontFamily, setFontFamily] = useState<string>("system-ui, sans-serif");
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [isNavigatorOpen, setIsNavigatorOpen] = useState(false);
  const activeSlideBtnRef = useRef<HTMLButtonElement>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [chromeTheme, setChromeThemeState] = useState<StudioChromeThemeId>("obsidian-blue");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("deshexam_chrome_theme");
      if (saved === "obsidian-blue" || saved === "obsidian-gold" || saved === "classic") {
        setChromeThemeState(saved);
      }
    } catch {}
  }, []);

  const setChromeTheme = (next: StudioChromeThemeId) => {
    setChromeThemeState(next);
    try {
      localStorage.setItem("deshexam_chrome_theme", next);
    } catch {}
  };
  const [mode, setMode] = useState<"test" | "read">("test");
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isTimerEnabled, setIsTimerEnabled] = useState(true);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [totalExamTimeElapsed, setTotalExamTimeElapsed] = useState(0);
  const [wmText, setWmText] = useState("DESHEXAM");
  const [wmOpacity, setWmOpacity] = useState(0.1);
  const [wmSize, setWmSize] = useState(13);
  const [wmSpacing, setWmSpacing] = useState(80);
  const [wmVisible, setWmVisible] = useState(false);

  // ── Feature 7: Multi-language UI ──────────────────────────────────────────
  const [uiLang, setUiLang] = useState<UiLang>(() => {
    const lang = testLanguage?.toLowerCase() || "";
    if (lang === "english" || lang === "en") {
      return "en";
    }
    return "bn";
  });

  useEffect(() => {
    if (testLanguage) {
      const lang = testLanguage.toLowerCase();
      if (lang === "english" || lang === "en") {
        setUiLang("en");
      } else {
        setUiLang("bn");
      }
    }
  }, [testLanguage]);

  const L = UI_LABELS[uiLang];

  // ── Feature 1: Slide Transition ──────────────────────────────────────────
  const [transitionType, setTransitionType] = useState<TransitionType>("slide");

  // ── Feature 5: Layout Template ───────────────────────────────────────────
  const [layoutTemplate, setLayoutTemplate] =
    useState<LayoutTemplate>("default");

  // ── Feature 2: Circular Countdown Timer ──────────────────────────────────
  const [timerMode, setTimerMode] = useState<"stopwatch" | "countdown">(
    "stopwatch",
  );
  const [countdownTotal, setCountdownTotal] = useState(30);

  // ── Feature 4: Zoom/Pan ──────────────────────────────────────────────────
  const [contentZoom, setContentZoom] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const isPanningRef = useRef(false);
  const panStartRef = useRef({ x: 0, y: 0, ox: 0, oy: 0 });
  const lastTouchDistRef = useRef<number | null>(null);

  // ── Feature 8: Session Score + Firebase Leaderboard ──────────────────────
  const {
    sessionScore,
    setSessionScore,
    answeredSlidesRef,
    isLeaderboardOpen,
    setIsLeaderboardOpen,
    leaderboardData,
    setLeaderboardData,
    leaderboardLoading,
    isFinalScoreOpen,
    setIsFinalScoreOpen,
    updateSessionScore,
    fetchLeaderboard,
    saveFinalScore,
  } = useExamSession({
    user,
    classLine,
    questionsCount: questions.length,
  });
  const [isScoreVisible, setIsScoreVisible] = useState(false);
  const [floatingScores, setFloatingScores] = useState<
    { id: number; x: number; y: number }[]
  >([]);
  const [userDisplayName, setUserDisplayName] = useState<string>("You");
  const [optionsLayout, setOptionsLayout] = useState<"grid" | "list">("grid");
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [isExpEnabled, setIsExpEnabled] = useState(false);
  const [isOptionExpEnabled, setIsOptionExpEnabled] = useState(false);
  const [expFontScale, setExpFontScale] = useState(1);

  const [timerPos, setTimerPos] = useState({ x: 0, y: 0 });
  const [isDraggingTimer, setIsDraggingTimer] = useState(false);
  const dragStartPos = useRef({ x: 0, y: 0 });

  // Pen Tool State
  const [isPenActive, setIsPenActive] = useState(false);
  const [penColor, setPenColor] = useState("#ef4444");
  const [penSize, setPenSize] = useState(2);
  const [isManualExpOpen, setIsManualExpOpen] = useState(false);

  // Drawing Tool State
  const [drawingTool, setDrawingTool] = useState<
    | "pen"
    | "highlighter"
    | "laser"
    | "eraser"
    | "rectangle"
    | "circle"
    | "arrow"
    | "text"
    | "magnifier"
  >("pen");
  const [isMagnified, setIsMagnified] = useState(false);
  const [magnifierPos, setMagnifierPos] = useState({ x: 50, y: 50 });
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isWhiteboardMode, setIsWhiteboardMode] = useState(false);
  const [isAutoPlayReadAloud, setIsAutoPlayReadAloud] = useState(false);
  const [textInput, setTextInput] = useState<{
    x: number;
    y: number;
    text: string;
  } | null>(null);
  const textInputRef = useRef<HTMLTextAreaElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const lofiAudioRef = useRef<HTMLAudioElement>(null);
  const popAudioRef = useRef<HTMLAudioElement>(null);
  const wowAudioRef = useRef<HTMLAudioElement>(null);
  const winAudioRef = useRef<HTMLAudioElement>(null);
  // YouTube SFX
  const swooshAudioRef = useRef<HTMLAudioElement>(null);
  const tickAudioRef = useRef<HTMLAudioElement>(null);
  const dingAudioRef = useRef<HTMLAudioElement>(null);
  const wrongAudioRef = useRef<HTMLAudioElement>(null);
  const bubbleAudioRef = useRef<HTMLAudioElement>(null);

  const slideRef = useRef<HTMLDivElement>(null);
  const [isSavingImage, setIsSavingImage] = useState(false);

  const isAutoPlayRef = useRef(false);
  const {
    isRecording,
    isRecordingPaused,
    recordingQuality,
    setRecordingQuality,
    isWebcamActive,
    webcamShape,
    setWebcamShape,
    webcamVideoRef,
    toggleWebcam,
    showAudioSettings,
    setShowAudioSettings,
    useCompressor,
    setUseCompressor,
    lowCutFreq,
    setLowCutFreq,
    trebleBoost,
    setTrebleBoost,
    noiseGateThreshold,
    setNoiseGateThreshold,
    toggleRecording,
    toggleRecordingPause,
  } = useVideoRecorder({ chapterName, classLine, topicName, isAutoPlayRef });
  const [downloadAllSlides, setDownloadAllSlides] = useState(false);
  const [saveWithCorrectOption, setSaveWithCorrectOption] = useState(false);

  const [virtualCursor, setVirtualCursor] = useState<{
    visible: boolean;
    x: number;
    y: number;
    isClicking: boolean;
  }>({
    visible: false,
    x: 0,
    y: 0,
    isClicking: false,
  });

  const {
    showCelebration,
    setShowCelebration,
    isCelebrationEnabled,
    setIsCelebrationEnabled,
    isCelebrationSoundEnabled,
    setIsCelebrationSoundEnabled,
    celebrationDuration,
    setCelebrationDuration,
    isAutoChangeQuestion,
    setIsAutoChangeQuestion,
    autoChangeDelay,
    setAutoChangeDelay,
    currentPraise,
    setCurrentPraise,
    triggerCelebration,
  } = useAudioEngine({ winAudioRef, wowAudioRef });

  const [isConfettiActive, setIsConfettiActive] = useState(false);
  const [isLofiEnabled, setIsLofiEnabled] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [eliminatedOptions, setEliminatedOptions] = useState<string[]>([]);
  const [showHeader, setShowHeader] = useState(true);
  const [showLogo, setShowLogo] = useState(true);
  const [headerScale, setHeaderScale] = useState(0.9);
  const [headerTitleScale, setHeaderTitleScale] = useState(0.9);
  const [headerTitleAlign, setHeaderTitleAlign] = useState<
    "left" | "center" | "right"
  >("left");
  const [selectedMusic, setSelectedMusic] = useState(
    MUSIC_OPTIONS.find((m) => m.id === "tiptoe_still")?.url ??
    MUSIC_OPTIONS[0].url,
  );
  const [musicVolume, setMusicVolume] = useState(0.1);
  const [musicAutoDucking, setMusicAutoDucking] = useState(true);
  const [isMicDuckingEnabled, setIsMicDuckingEnabled] = useState(false);
  const [isUserSpeaking, setIsUserSpeaking] = useState(false);

  const [musicDuckRatio, setMusicDuckRatio] = useState(0.1); // volume ratio when TTS speaks
  const [musicIdleRatio, setMusicIdleRatio] = useState(0.59); // volume ratio when not speaking
  const [consecutiveCorrect, setConsecutiveCorrect] = useState(0);

  const [isYoutubeMode, setIsYoutubeMode] = useState(false);
  const [youtubeTimerDuration, setYoutubeTimerDuration] = useState(5);
  const [currentYoutubeTimer, setCurrentYoutubeTimer] = useState<number | null>(null);
  const youtubeTimerRef = useRef<NodeJS.Timeout | null>(null);

  const [presentationStage, setPresentationStage] = useState<"intro" | "slides" | "outro">("intro");
  const [showIntroSlide, setShowIntroSlide] = useState(true);
  const [showOutroSlide, setShowOutroSlide] = useState(true);
  const [bgTheme, setBgTheme] = useState<
    | "default"
    | "mesh"
    | "grid"
    | "dots"
    | "video"
    | "midnight"
    | "aurora"
    | "sunset"
    | "cyberpunk"
    | "ocean"
    | "forest"
    | "fire"
    | "nebula"
    | "hologram"
    | "solid"
  >("grid");
  const [selectedVideo, setSelectedVideo] = useState(VIDEO_OPTIONS[0].url);
  const [videoOpacity, setVideoOpacity] = useState(40);
  const [bgOpacity, setBgOpacity] = useState(100);
  const [bgBlur, setBgBlurState] = useState(8);

  useEffect(() => {
    try {
      const savedBlur = localStorage.getItem("deshexam_bg_blur");
      if (savedBlur !== null) {
        const parsed = Number(savedBlur);
        if (!Number.isNaN(parsed) && parsed >= 0 && parsed <= 40) {
          setBgBlurState(parsed);
        }
      }
    } catch {}
  }, []);

  const setBgBlur = (val: number) => {
    setBgBlurState(val);
    try {
      localStorage.setItem("deshexam_bg_blur", String(val));
    } catch {}
  };
  const [customBgColor, setCustomBgColor] = useState("#00FF00"); // Default green screen
  const [qBgColor, setQBgColor] = useState("bg-white dark:bg-gray-800");
  const [qTextColor, setQTextColor] = useState("default");
  const [optBgColor, setOptBgColor] = useState("default");
  const [optTextColor, setOptTextColor] = useState("default");
  const [animSpeed, setAnimSpeed] = useState(0.1);
  const [isPrintWithAnswers, setIsPrintWithAnswers] = useState(true);
  const [isPrintAsList, setIsPrintAsList] = useState(false);
  const [isPrintBothVersions, setIsPrintBothVersions] = useState(false);

  // TTS State & Logic
  const [ttsVoiceURI, setTtsVoiceURI] = useState("");
  const [ttsRate, setTtsRate] = useState(1);
  const [isTTSPlaying, setIsTTSPlaying] = useState(false);
  const [availableVoices, setAvailableVoices] = useState<
    SpeechSynthesisVoice[]
  >([]);
  const [activeTTSBlock, setActiveTTSBlock] = useState<string | null>(null);
  const [ttsHighlightStyle, setTtsHighlightStyle] = useState<"bg" | "text">(
    "text",
  );
  const [ttsAnimation, setTtsAnimation] = useState<
    "zoom" | "pulse" | "bounce" | "pop" | "glow" | "none" | "typewriter" | "shake"
  >("typewriter");
  const [ttsDuration, setTtsDuration] = useState<number>(2.5);
  const [ttsVolume, setTtsVolume] = useState(1); // 0 to 1
  const [ttsPitch, setTtsPitch] = useState(1); // 0.5 to 2
  const [ttsDelay, setTtsDelay] = useState(0.7); // seconds between segments
  const [ttsReadParts, setTtsReadParts] = useState<
    "both" | "question" | "options"
  >("both");
  const [ttsReadCorrectAnswer, setTtsReadCorrectAnswer] = useState(true);
  const [ttsReadOptionLabels, setTtsReadOptionLabels] = useState(true);
  // Word highlight appearance
  const [ttsWordHighlightColor, setTtsWordHighlightColor] = useState("#facc15"); // yellow
  const [ttsWordHighlightStyle, setTtsWordHighlightStyle] = useState<
    "bg" | "underline" | "glow"
  >("underline");
  const [ttsWordHighlightRadius, setTtsWordHighlightRadius] = useState(4); // px

  const [ttsProvider, setTtsProvider] = useState<any>(() => {
    if (typeof window !== "undefined")
      return localStorage.getItem("ttsProvider") || "browser";
    return "browser";
  });
  const [googleTtsApiKey, setGoogleTtsApiKey] = useState(() => {
    if (typeof window !== "undefined")
      return (
        localStorage.getItem("googleTtsApiKey") ||
        process.env.NEXT_PUBLIC_GOOGLE_TTS_API_KEY ||
        ""
      );
    return process.env.NEXT_PUBLIC_GOOGLE_TTS_API_KEY || "";
  });
  const [azureTtsApiKey, setAzureTtsApiKey] = useState(() => {
    if (typeof window !== "undefined")
      return (
        localStorage.getItem("azureTtsApiKey") ||
        process.env.NEXT_PUBLIC_AZURE_TTS_API_KEY ||
        ""
      );
    return process.env.NEXT_PUBLIC_AZURE_TTS_API_KEY || "";
  });
  const [azureRegion, setAzureRegion] = useState(() => {
    if (typeof window !== "undefined")
      return (
        localStorage.getItem("azureRegion") ||
        process.env.NEXT_PUBLIC_AZURE_REGION ||
        "eastus"
      );
    return process.env.NEXT_PUBLIC_AZURE_REGION || "eastus";
  });
  const [elevenLabsApiKey, setElevenLabsApiKey] = useState(() => {
    if (typeof window !== "undefined")
      return (
        localStorage.getItem("elevenLabsApiKey") ||
        process.env.NEXT_PUBLIC_ELEVENLABS_API_KEY ||
        ""
      );
    return process.env.NEXT_PUBLIC_ELEVENLABS_API_KEY || "";
  });
  const [elevenLabsModel, setElevenLabsModel] = useState(() => {
    if (typeof window !== "undefined")
      return (
        localStorage.getItem("elevenLabsModel") || "eleven_multilingual_v3"
      );
    return "eleven_multilingual_v3";
  });
  const cloudAudioRef = useRef<HTMLAudioElement | null>(null);
  const [isCloudTTSLoading, setIsCloudTTSLoading] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("ttsProvider", ttsProvider);
      localStorage.setItem("googleTtsApiKey", googleTtsApiKey);
      localStorage.setItem("azureTtsApiKey", azureTtsApiKey);
      localStorage.setItem("azureRegion", azureRegion);
      localStorage.setItem("elevenLabsApiKey", elevenLabsApiKey);
      localStorage.setItem("elevenLabsModel", elevenLabsModel);
    }
  }, [
    ttsProvider,
    googleTtsApiKey,
    azureTtsApiKey,
    azureRegion,
    elevenLabsApiKey,
    elevenLabsModel,
  ]);

  useEffect(() => {
    let intervalId: any;
    const loadVoices = () => {
      if (!("speechSynthesis" in window)) return;
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        setAvailableVoices(voices);
        setTtsVoiceURI((prev) => {
          if (!prev) {
            const bnVoice = voices.find(
              (v) => v.lang.includes("bn") || v.lang.includes("bd"),
            );
            return bnVoice ? bnVoice.voiceURI : "bn-BD-network";
          }
          return prev;
        });
        if (intervalId) clearInterval(intervalId);
      }
    };

    loadVoices();

    if ("speechSynthesis" in window) {
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = loadVoices;
      }
      intervalId = setInterval(() => {
        if (window.speechSynthesis.getVoices().length > 0) {
          loadVoices();
        }
      }, 500);
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, []);

  const taxonomyString = [chapterName, topicName].filter(Boolean).join(" | ");
  let displayTitle = classLine;
  let displayTaxonomy = taxonomyString;

  if (taxonomyString && classLine.includes(taxonomyString)) {
    displayTitle = classLine
      .replace(taxonomyString, "")
      .replace(/^[-|\s]+/, "")
      .replace(/[-|\s]+$/, "")
      .trim();
    if (!displayTitle) {
      displayTitle = taxonomyString;
      displayTaxonomy = "";
    }
  }

  const handleThemeChange = (theme: typeof bgTheme) => {
    setBgTheme(theme);
    setQBgColor("bg-white dark:bg-gray-800");
    setOptBgColor("bg-white dark:bg-gray-800");
    setQTextColor("default");
    setOptTextColor("default");
  };

  const getBgThemeClasses = () => {
    switch (bgTheme) {
      case "solid":
        return "";
      case "mesh":
        return "bg-indigo-50 dark:bg-indigo-950";
      case "grid":
        return "bg-[#f8fafc] dark:bg-gray-900";
      case "dots":
        return "bg-[#f8fafc] dark:bg-gray-900";
      case "video":
        return "bg-black/90 text-white";
      case "midnight":
        return "bg-slate-950 text-white";
      case "aurora":
        return "bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-[#022c22] text-white";
      case "sunset":
        return "bg-gradient-to-br from-[#4c1d95] via-[#9f1239] to-[#fb923c] text-white";
      case "cyberpunk":
        return "bg-gradient-to-br from-[#1a0b2e] via-[#120521] to-[#0a0014] text-white";
      case "ocean":
        return "bg-gradient-to-br from-[#061e36] via-[#021021] to-[#00050c] text-white";
      case "forest":
        return "bg-gradient-to-br from-[#082b1d] via-[#031c11] to-[#010c07] text-white";
      case "fire":
        return "bg-gradient-to-br from-[#381008] via-[#210602] to-[#0f0200] text-white";
      case "nebula":
        return "bg-gradient-to-br from-[#2a0e4a] via-[#15042b] to-[#0a001a] text-white";
      case "hologram":
        return "bg-gradient-to-br from-[#0a2e30] via-[#041a1c] to-[#010d0e] text-white";
      default:
        return "bg-slate-50 dark:bg-slate-950";
    }
  };

  const getBgThemeOverlayClasses = () => {
    switch (bgTheme) {
      case "mesh":
        return "bg-gradient-to-br from-indigo-100 via-purple-50 to-teal-100 dark:from-indigo-950 dark:via-purple-900 dark:to-teal-950";
      case "grid":
        return "bg-[linear-gradient(to_right,#8080801a_1px,transparent_1px),linear-gradient(to_bottom,#8080801a_1px,transparent_1px)] bg-[size:24px_24px]";
      case "dots":
        return "bg-[radial-gradient(#cbd5e1_1.5px,transparent_1.5px)] dark:bg-[radial-gradient(#374151_1.5px,transparent_1.5px)] [background-size:20px_20px]";
      case "midnight":
        return "bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.3),rgba(255,255,255,0))]";
      case "video":
      case "aurora":
      case "sunset":
      case "cyberpunk":
      case "ocean":
      case "forest":
      case "fire":
      case "nebula":
      case "hologram":
        return "";
      default:
        return "bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.25),rgba(255,255,255,0))] dark:bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.2),rgba(255,255,255,0))]";
    }
  };

  const stepRef = useRef(step);

  // Mic Auto-Ducking: Monitor user's microphone for voice activity
  const micDuckingStreamRef = useRef<MediaStream | null>(null);
  const micDuckingAudioCtxRef = useRef<any>(null);
  const micDuckingAnimFrameRef = useRef<number | null>(null);
  const userSpeakingTimeoutRef = useRef<any>(null);

  useEffect(() => {
    if (!isMicDuckingEnabled) {
      // Cleanup and stop when disabled
      if (micDuckingAnimFrameRef.current)
        cancelAnimationFrame(micDuckingAnimFrameRef.current);
      if (userSpeakingTimeoutRef.current)
        clearTimeout(userSpeakingTimeoutRef.current);
      if (micDuckingStreamRef.current) {
        micDuckingStreamRef.current
          .getTracks()
          .forEach((track) => track.stop());
        micDuckingStreamRef.current = null;
      }
      if (micDuckingAudioCtxRef.current) {
        micDuckingAudioCtxRef.current.close().catch(() => { });
        micDuckingAudioCtxRef.current = null;
      }
      setIsUserSpeaking(false);
      return;
    }

    let isMounted = true;
    const AudioContextClass =
      window.AudioContext || (window as any).webkitAudioContext;

    const startMicMonitor = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: false,
        });
        if (!isMounted) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        micDuckingStreamRef.current = stream;

        const audioCtx = new AudioContextClass();
        micDuckingAudioCtxRef.current = audioCtx;

        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.4;
        source.connect(analyser);

        const dataArray = new Uint8Array(analyser.frequencyBinCount);

        const checkAudioLevel = () => {
          analyser.getByteFrequencyData(dataArray);
          let sum = 0;
          for (let i = 0; i < dataArray.length; i++) {
            sum += dataArray[i];
          }
          const average = sum / dataArray.length;

          // Threshold for voice activity (adjust between 5 and 20 based on mic sensitivity)
          if (average > 10) {
            setIsUserSpeaking(true);
            if (userSpeakingTimeoutRef.current)
              clearTimeout(userSpeakingTimeoutRef.current);

            // Hold the ducking for 1 second after voice drops below threshold
            userSpeakingTimeoutRef.current = setTimeout(() => {
              if (isMounted) setIsUserSpeaking(false);
            }, 1000);
          }
          micDuckingAnimFrameRef.current =
            requestAnimationFrame(checkAudioLevel);
        };

        checkAudioLevel();
      } catch (err) {
        console.warn("Mic ducking requires microphone permissions.", err);
        setIsMicDuckingEnabled(false);
      }
    };

    startMicMonitor();

    return () => {
      isMounted = false;
      if (micDuckingAnimFrameRef.current)
        cancelAnimationFrame(micDuckingAnimFrameRef.current);
      if (userSpeakingTimeoutRef.current)
        clearTimeout(userSpeakingTimeoutRef.current);
      if (micDuckingStreamRef.current) {
        micDuckingStreamRef.current
          .getTracks()
          .forEach((track) => track.stop());
        micDuckingStreamRef.current = null;
      }
      if (micDuckingAudioCtxRef.current) {
        micDuckingAudioCtxRef.current.close().catch(() => { });
        micDuckingAudioCtxRef.current = null;
      }
      setIsUserSpeaking(false);
    };
  }, [isMicDuckingEnabled]);

  // Background Music Volume Management (Idle vs Ducking)
  const duckingIntervalRef = useRef<any>(null);
  useEffect(() => {
    if (!lofiAudioRef.current || !isLofiEnabled) return;

    const isAnySpeaking = isSpeaking || isUserSpeaking;

    const targetVolume =
      musicAutoDucking && isAnySpeaking
        ? musicVolume * musicDuckRatio // duck down when TTS speaks
        : musicAutoDucking
          ? musicVolume * musicIdleRatio
          : musicVolume; // idle level or full volume

    // Smoothly transition to targetVolume
    if (duckingIntervalRef.current) clearInterval(duckingIntervalRef.current);

    const STEP = 0.02;
    const MS = 30;

    duckingIntervalRef.current = setInterval(() => {
      if (!lofiAudioRef.current) {
        clearInterval(duckingIntervalRef.current);
        return;
      }
      const cur = lofiAudioRef.current.volume;
      const diff = targetVolume - cur;

      if (Math.abs(diff) <= STEP) {
        lofiAudioRef.current.volume = Math.max(0, Math.min(1, targetVolume));
        clearInterval(duckingIntervalRef.current);
      } else {
        lofiAudioRef.current.volume = Math.max(
          0,
          Math.min(1, cur + (diff > 0 ? STEP : -STEP)),
        );
      }
    }, MS);

    return () => {
      if (duckingIntervalRef.current) clearInterval(duckingIntervalRef.current);
    };
  }, [
    musicVolume,
    musicIdleRatio,
    musicDuckRatio,
    musicAutoDucking,
    isSpeaking,
    isUserSpeaking,
    isLofiEnabled,
  ]);

  useEffect(() => {
    isAutoPlayRef.current = isAutoPlayReadAloud;
    stepRef.current = step;
  }, [isAutoPlayReadAloud, step]);

  useEffect(() => {
    if (textInput && textInputRef.current) {
      textInputRef.current.focus();
    }
  }, [textInput]);

  // ── Feature 8: Load user display name ────────────────────────────────────
  useEffect(() => {
    if (!user) return;
    getUserProfile(user.uid)
      .then((p: any) => {
        if (p?.displayName) setUserDisplayName(p.displayName);
        else if (user.email)
          setUserDisplayName((user.email as string).split("@")[0]);
      })
      .catch(() => { });
  }, [user]);

  // ── Feature 4: Zoom reset on slide change ─────────────────────────────────
  useEffect(() => {
    setContentZoom(1);
    setPanOffset({ x: 0, y: 0 });
    setIsManualExpOpen(false);
  }, [currentSlide]);

  useEffect(() => {
    if (isNavigatorOpen && activeSlideBtnRef.current) {
      activeSlideBtnRef.current.scrollIntoView({
        block: "nearest",
        behavior: "smooth",
      });
    }
  }, [isNavigatorOpen]);

  // ── Feature 4: Wheel zoom handler ─────────────────────────────────────────
  const handleContentWheel = useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      if (isPenActive) return;
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        setContentZoom((z) => Math.min(3, Math.max(0.5, z - e.deltaY * 0.001)));
      } else if (contentZoom > 1) {
        e.preventDefault();
        setPanOffset((p) => ({ x: p.x - e.deltaX, y: p.y - e.deltaY }));
      }
    },
    [isPenActive, contentZoom],
  );

  // ── Feature 4: Touch pinch-to-zoom ────────────────────────────────────────
  const handleContentTouchMove = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      if (e.touches.length === 2) {
        const d = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY,
        );
        if (lastTouchDistRef.current !== null) {
          const delta = d - lastTouchDistRef.current;
          setContentZoom((z) => Math.min(3, Math.max(0.5, z + delta * 0.01)));
        }
        lastTouchDistRef.current = d;
      }
    },
    [],
  );

  const handleContentTouchEnd = useCallback(() => {
    lastTouchDistRef.current = null;
  }, []);

  // ── Feature 2: Computed timer display values ──────────────────────────────
  const timerDisplay = useMemo(() => {
    if (timerMode === "countdown") {
      const remaining = Math.max(0, countdownTotal - timerSeconds);
      return {
        secs: remaining,
        total: countdownTotal,
        pct: remaining / countdownTotal,
      };
    }
    return { secs: timerSeconds, total: null as null, pct: null as null };
  }, [timerMode, timerSeconds, countdownTotal]);


  const triggerHumanClick = useCallback(
    (targetKey: string, onDone?: () => void) => {
      const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
      const optionEl = document.getElementById(
        isMobile
          ? `mobile-option-card-${targetKey}`
          : `desktop-option-card-${targetKey}`,
      );
      if (!optionEl) {
        setSelectedOption(targetKey);
        setStep(1);
        const newConsecutive = consecutiveCorrect + 1;
        setConsecutiveCorrect(newConsecutive);
        triggerCelebration(newConsecutive);
        if (onDone) onDone();
        return;
      }

      const rect = optionEl.getBoundingClientRect();
      const targetX = rect.left + 36;
      const targetY = rect.top + rect.height / 2;

      const startX = Math.min(
        window.innerWidth - 80,
        Math.max(120, targetX + 200 + (Math.random() * 80 - 40)),
      );
      const startY = Math.min(
        window.innerHeight - 80,
        targetY + 150 + (Math.random() * 60 - 30),
      );

      setVirtualCursor({
        visible: true,
        x: startX,
        y: startY,
        isClicking: false,
      });

      // Give React time to render at start position, then start the CSS glide
      const glideTimer = setTimeout(() => {
        setVirtualCursor((prev) => ({ ...prev, x: targetX, y: targetY }));
      }, 50);

      const clickTimer = setTimeout(() => {
        setVirtualCursor((prev) => ({ ...prev, isClicking: true }));

        setSelectedOption(targetKey);
        setStep(1);

        const newConsecutive = consecutiveCorrect + 1;
        setConsecutiveCorrect(newConsecutive);
        setIsConfettiActive(true);
        setTimeout(() => setIsConfettiActive(false), 2400);

        // Play the correct sounds just like manual click
        if (newConsecutive > 0 && newConsecutive % 5 === 0) {
          if (wowAudioRef.current) {
            wowAudioRef.current.currentTime = 0;
            wowAudioRef.current.play().catch(console.warn);
          }
        } else {
          if (!isCelebrationSoundEnabled && popAudioRef.current) {
            popAudioRef.current.currentTime = 0;
            popAudioRef.current.play().catch(console.warn);
          }
          if (dingAudioRef.current) {
            dingAudioRef.current.currentTime = 0;
            dingAudioRef.current.play().catch(console.warn);
          }
        }

        // Trigger grand celebration with dynamic praise and victory fanfare every 10 correct
        triggerCelebration(newConsecutive);

        updateSessionScore(currentSlide, true);

        setTimeout(() => {
          setVirtualCursor({ visible: false, x: 0, y: 0, isClicking: false });
          if (onDone) onDone();
        }, 700);
      }, 700);

      return () => {
        clearTimeout(glideTimer);
        clearTimeout(clickTimer);
      };
    },
    [currentSlide, triggerCelebration, updateSessionScore, consecutiveCorrect],
  );

  // ── Save as Image ─────────────────────────────────────────────────────────
  const handleSaveAsImage = useCallback(async () => {
    if (!slideRef.current || isSavingImage) return;
    await exportSlidesAsImage({
      slideRef,
      questions,
      currentSlide,
      step,
      selectedOption,
      saveWithCorrectOption,
      downloadAllSlides,
      setCurrentSlide,
      setStep,
      setSelectedOption,
      setIsSavingImage,
    });
  }, [
    isSavingImage,
    currentSlide,
    questions,
    step,
    selectedOption,
    downloadAllSlides,
    saveWithCorrectOption,
  ]);

  const {
    finalizeText,
    handleCanvasWheel,
    canvasRef,
    activeCanvasRef,
    clearCanvas,
    startDrawing,
    draw,
    stopDrawing,
    isCursorHighlightActive,
    setIsCursorHighlightActive,
    cursorHighlightRef,
    isSpotlightActive,
    setIsSpotlightActive,
    spotlightRef,
  } = useWhiteboard({
    textInput,
    setTextInput,
    penSize,
    setPenSize,
    penColor,
    isPenActive,
    scrollContainerRef,
    isOpen,
    drawingTool,
    setEliminatedOptions,
    currentSlide,
    cursorRef,
    isMagnified,
    setIsMagnified,
    setMagnifierPos,
  });

  const handleTimerPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    setIsDraggingTimer(true);
    dragStartPos.current = {
      x: e.clientX - timerPos.x,
      y: e.clientY - timerPos.y,
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // fallback
    }
  };

  const handleTimerPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingTimer) return;
    setTimerPos({
      x: e.clientX - dragStartPos.current.x,
      y: e.clientY - dragStartPos.current.y,
    });
  };

  const handleTimerPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDraggingTimer) {
      setIsDraggingTimer(false);
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
  };

  const handleRetakeQuiz = useCallback(() => {
    answeredSlidesRef.current.clear();
    setSessionScore({ correct: 0, wrong: 0, skipped: 0 });
    setSelectedOption(null);
    setEliminatedOptions([]);
    setConsecutiveCorrect(0);
    setStep(mode === "read" ? 2 : 0);
    setCurrentSlide(0);
    setTimerSeconds(0);
    setPresentationStage("slides");
  }, [answeredSlidesRef, setSessionScore, mode]);

  useEffect(() => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      if (cloudAudioRef.current) {
        cloudAudioRef.current.pause();
        cloudAudioRef.current = null;
      }
      setIsSpeaking(false);

      if (isOpen && isAutoPlayReadAloud) {
        const timer = setTimeout(() => {
          handleReadAloud(true);
        }, 300);
        return () => clearTimeout(timer);
      }
    }
  }, [currentSlide, isOpen, isAutoPlayReadAloud]);

  const nextStepRef = useRef<(() => void) | null>(null);
  const { handleReadAloud, handleReadAloudRef } = useTTSEngine({
    availableVoices,
    cloudAudioRef,
    currentSlide,
    elevenLabsModel,
    isAutoPlayRef,
    isSpeaking,
    isYoutubeMode,
    nextStepRef,
    questions,
    setActiveTTSBlock,
    setCurrentYoutubeTimer,
    setIsCloudTTSLoading,
    setIsSpeaking,
    setTtsDuration,
    setTtsProvider,
    setVirtualCursor,
    stepRef,
    triggerHumanClick,
    ttsPitch,
    ttsProvider,
    ttsRate,
    ttsReadCorrectAnswer,
    ttsReadOptionLabels,
    ttsReadParts,
    ttsVoiceURI,
    ttsVolume,
    uiLang,
    youtubeTimerDuration,
    youtubeTimerRef,
  });
  const openPresentation = useCallback(() => {
    setIsOpen(true);
    setPresentationStage(showIntroSlide ? "intro" : "slides");
    setCurrentSlide(0);
    setStep(mode === "read" ? 2 : 0);
    setSelectedOption(null);
    setTimerSeconds(0);
    document.body.style.overflow = "hidden";
  }, [mode, showIntroSlide]);

  useEffect(() => {
    if (autoStart) {
      openPresentation();
    }
  }, [autoStart, openPresentation]);

  const closePresentation = useCallback(() => {
    setIsOpen(false);
    document.body.style.overflow = "";
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch((err) => console.error(err));
    }
    if (onClose) {
      onClose();
    }
  }, [onClose]);

  const nextStep = useCallback(() => {
    if (presentationStage === "intro") {
      setPresentationStage("slides");
      setCurrentSlide(0);
      setStep(mode === "read" ? 2 : 0);
      setSelectedOption(null);
      setTimerSeconds(0);
      return;
    }
    if (presentationStage === "outro") {
      return;
    }

    if (mode === "read") {
      if (currentSlide < questions.length - 1) {
        setCurrentSlide(currentSlide + 1);
        setStep(2);
        setSelectedOption(null);
        setTimerSeconds(0);
      } else if (showOutroSlide) {
        setPresentationStage("outro");
      }
    } else {
      const currentQ = questions[currentSlide];
      const hasExp = isExpEnabled && currentQ?.explanation;
      const hasOptExp =
        isOptionExpEnabled &&
        currentQ?.optionExplanations &&
        Object.keys(currentQ.optionExplanations).length > 0;
      const maxStep = hasExp || hasOptExp ? 2 : 1;

      if (step < maxStep) {
        setStep(step + 1);
      } else if (currentSlide < questions.length - 1) {
        setCurrentSlide(currentSlide + 1);
        setStep(0);
        setSelectedOption(null);
        setTimerSeconds(0);
      } else if (showOutroSlide) {
        setPresentationStage("outro");
      }
    }
  }, [step, currentSlide, questions, mode, isExpEnabled, isOptionExpEnabled, presentationStage, showOutroSlide]);

  useEffect(() => {
    nextStepRef.current = nextStep;
  });

  useEffect(() => {
    if (isAutoChangeQuestion && step === 1) {
      const timer = setTimeout(() => {
        nextStepRef.current?.();
      }, autoChangeDelay * 1000);
      return () => clearTimeout(timer);
    }
  }, [isAutoChangeQuestion, step, autoChangeDelay]);

  const prevStep = useCallback(() => {
    if (presentationStage === "outro") {
      setPresentationStage("slides");
      setCurrentSlide(questions.length - 1);
      setStep(mode === "read" ? 2 : (isExpEnabled || isOptionExpEnabled ? 2 : 1));
      return;
    }
    if (presentationStage === "intro") {
      return;
    }

    if (mode === "read") {
      if (currentSlide > 0) {
        setCurrentSlide(currentSlide - 1);
        setStep(2);
        setSelectedOption(null);
        setTimerSeconds(0);
      } else if (showIntroSlide) {
        setPresentationStage("intro");
      }
    } else {
      if (step > 0) {
        setStep(step - 1);
      } else if (currentSlide > 0) {
        setCurrentSlide(currentSlide - 1);
        setStep(2);
        setSelectedOption(null);
        setTimerSeconds(0);
      } else if (showIntroSlide) {
        setPresentationStage("intro");
      }
    }
  }, [step, currentSlide, mode, presentationStage, questions, showIntroSlide, isExpEnabled, isOptionExpEnabled]);

  useEffect(() => {
    if (mode === "read") {
      setStep(2);
    } else {
      setStep(0);
    }
  }, [mode]);

  useEffect(() => {
    if (youtubeTimerRef.current) {
      clearInterval(youtubeTimerRef.current);
      setCurrentYoutubeTimer(null);
    }
  }, [currentSlide]);

  useEffect(() => {
    if (!isOpen || !isTimerEnabled || step >= 1) return;

    const interval = setInterval(() => {
      setTimerSeconds((s) => s + 1);
      setTotalExamTimeElapsed((t) => t + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen, isTimerEnabled, step, currentSlide]);

  useEffect(() => {
    if (lofiAudioRef.current) {
      if (isLofiEnabled && isOpen) {
        lofiAudioRef.current
          .play()
          .catch((e) => console.warn("Audio play failed:", e));
      } else {
        lofiAudioRef.current.pause();
      }
    }
  }, [isLofiEnabled, isOpen]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    if (!document.fullscreenElement) {
      try {
        await document.documentElement.requestFullscreen();
      } catch (err) {
        console.error("Error attempting to enable fullscreen:", err);
      }
    } else {
      if (document.exitFullscreen) {
        await document.exitFullscreen();
      }
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      )
        return;

      // --- Unmodified / System Keys ---
      if (e.key === "Escape") {
        if (isSettingsOpen) setIsSettingsOpen(false);
        else if (isNavigatorOpen) setIsNavigatorOpen(false);
        else if (isShortcutsOpen) setIsShortcutsOpen(false);
        else closePresentation();
        return;
      }

      if (e.key === "F11") {
        e.preventDefault();
        toggleFullscreen();
        return;
      }

      // --- Modifiers (Shift) ---
      if (e.shiftKey) {
        if (e.key === "?") {
          setIsShortcutsOpen((prev) => !prev);
          return;
        }
        if (e.key === "R" || e.key === "r") {
          handleReadAloudRef.current?.();
          return;
        }
        if (e.key === "N" || e.key === "n") {
          setIsDarkMode((prev) => !prev);
          return;
        }
        if (e.key === "F" || e.key === "f") {
          setIsSpotlightActive((prev: boolean) => !prev);
          return;
        }
        if (e.key === "W" || e.key === "w") {
          setIsWhiteboardMode((prev) => !prev);
          return;
        }
        if (e.key === "D" || e.key === "d") {
          setIsPenActive((prev) => !prev);
          return;
        }
        if (e.key === "C" || e.key === "c") {
          setIsPenActive(true);
          setDrawingTool("circle");
          return;
        }
        if (e.key === "O" || e.key === "o") {
          setIsOptionExpEnabled((prev) => !prev);
          return;
        }
        if (e.key === "X" || e.key === "x") {
          // Show explanation
          const currentQ = questions[currentSlide];
          if (
            currentQ &&
            (currentQ.explanation ||
              (currentQ.optionExplanations &&
                Object.keys(currentQ.optionExplanations).length > 0))
          ) {
            setStep(2);
          }
          return;
        }
        const key = e.key.toLowerCase();
        if (["p", "m", "l", "e", "b", "v", "t", "z"].includes(key)) {
          setIsPenActive(true);
          if (key === "p") setDrawingTool("pen");
          else if (key === "m") setDrawingTool("highlighter");
          else if (key === "l") setDrawingTool("laser");
          else if (key === "e") setDrawingTool("eraser");
          else if (key === "b") setDrawingTool("rectangle");
          else if (key === "v") setDrawingTool("arrow");
          else if (key === "t") setDrawingTool("text");
          else if (key === "z") setDrawingTool("magnifier");
          return;
        }
        return; // Ignore other shift keys to prevent conflicts
      }

      // --- Special Action Keys ---
      if (e.key === "s" || e.key === "S") {
        setIsSettingsOpen((prev) => !prev);
        return;
      }
      if (e.key === "t" || e.key === "T") {
        setIsTimerEnabled((prev) => !prev);
        return;
      }
      if (e.key === "Delete" || e.key === "Backspace") {
        clearCanvas();
        return;
      }

      // --- Single Letter Shortcuts (No Modifiers) ---
      // Prevent conflicts with 'a', 'b', 'c', 'd', 'e'
      const key = e.key.toLowerCase();

      if (key === "s") {
        setIsSettingsOpen((prev) => !prev);
        return;
      }
      if (key === "t") {
        setIsTimerEnabled((prev) => !prev);
        return;
      }
      if (key === "m") {
        setMode((prev) => (prev === "test" ? "read" : "test"));
        return;
      }
      if (key === "v") {
        setIsLofiEnabled((prev) => !prev);
        return;
      }

      // Undocumented but useful font & layout shortcuts
      if (key === "q") {
        setQFontScale((s) => Math.max(0.6, s - 0.1));
        return;
      }
      if (key === "w") {
        setQFontScale((s) => Math.min(2.0, s + 0.1));
        return;
      }
      if (key === "o") {
        setOptFontScale((s) => Math.max(0.6, s - 0.1));
        return;
      }
      if (key === "p") {
        setOptFontScale((s) => Math.min(2.0, s + 0.1));
        return;
      }
      if (key === "[") {
        setExpFontScale((s) => Math.max(0.6, s - 0.1));
        return;
      }
      if (key === "]") {
        setExpFontScale((s) => Math.min(2.0, s + 0.1));
        return;
      }
      if (key === "l") {
        setOptionsLayout("list");
        return;
      }
      if (key === "g") {
        setOptionsLayout("grid");
        return;
      }

      if (!isSettingsOpen) {
        if (e.key === "ArrowRight" || e.key === " ") {
          e.preventDefault();
          nextStep();
        }
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          prevStep();
        }
        if (e.key === "Enter") {
          e.preventDefault();
          if (step === 0) {
            // step 0: উত্তর দেওয়া হয়নি → correct answer দেখাও
            const currentQ = questions[currentSlide];
            if (currentQ && currentQ.correctAnswer) {
              const correctKey = currentQ.correctAnswer.toLowerCase().trim();
              const validKeys = ["a", "b", "c", "d", "e"];
              const matchedKey = validKeys.find((k) => correctKey.includes(k));
              if (matchedKey) {
                triggerHumanClick(matchedKey);
              }
            }
          } else {
            // step >= 1: উত্তর দেওয়া হয়েছে → next slide-এ যাও
            nextStep();
          }
        }
        if (step === 0) {
          if (["a", "b", "c", "d", "e"].includes(key)) {
            const currentQ = questions[currentSlide];
            if (
              currentQ &&
              currentQ.options &&
              currentQ.options[key as keyof typeof currentQ.options]
            ) {
              setSelectedOption(key);
              setStep(1);
              if (
                currentQ.correctAnswer &&
                currentQ.correctAnswer.toLowerCase().trim().includes(key)
              ) {
                const newConsecutive = consecutiveCorrect + 1;
                setConsecutiveCorrect(newConsecutive);
                triggerCelebration(newConsecutive);
                setIsConfettiActive(true);
                setTimeout(() => setIsConfettiActive(false), 2400);
                updateSessionScore(currentSlide, true);
              } else {
                setConsecutiveCorrect(0);
                updateSessionScore(currentSlide, false);
              }
            }
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    isOpen,
    closePresentation,
    nextStep,
    prevStep,
    isSettingsOpen,
    step,
    currentSlide,
    questions,
    clearCanvas,
    triggerHumanClick,
    consecutiveCorrect,
    updateSessionScore,
    triggerCelebration,
  ]);
  const currentQ = questions[currentSlide];

  const parsedOptions = useMemo(() => {
    if (!currentQ || !currentQ.options) return [];
    const arr = [
      { key: "a", text: currentQ.options.a },
      { key: "b", text: currentQ.options.b },
      { key: "c", text: currentQ.options.c },
      { key: "d", text: currentQ.options.d },
    ];
    if (currentQ.options.e) arr.push({ key: "e", text: currentQ.options.e });
    return arr;
  }, [currentQ]);

  const downloadPdf = async () => {
    if (!slideRef.current || isGeneratingPdf) return;
    await exportSlidesAsPdf({
      slideRef,
      questions,
      currentSlide,
      step,
      selectedOption,
      saveWithCorrectOption,
      chapterName,
      setCurrentSlide,
      setStep,
      setSelectedOption,
      setIsGeneratingPdf,
    });
  };

  if (!isOpen) {
    return (
      <button
        onClick={openPresentation}
        className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 px-4 rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md hover:shadow-lg mt-6"
      >
        <Play className="w-5 h-5 fill-current" />
        Start Presentation
      </button>
    );
  }

  const q = questions[currentSlide];

  if (typeof window === "undefined") return null;

  const effectiveLowLag = isLowLagMode || isRecording;

  return createPortal(
    <>
      <div
        style={{
          fontFamily,
          backgroundColor: bgTheme === "solid" ? customBgColor : undefined,
        }}
        className={`print:hidden fixed inset-0 w-screen h-screen z-[99999] flex flex-col select-none font-sans overflow-hidden transition-colors duration-300 ${getBgThemeClasses()} ${isDarkMode ? "dark" : ""} ${effectiveLowLag ? "presentation-low-lag" : ""}`}
      >
        {/* Unified Full-Screen Background Pattern Overlay */}
        {bgTheme !== "video" && (
          <div
            className={`absolute inset-0 z-0 pointer-events-none ${getBgThemeOverlayClasses()}`}
            style={{
              opacity: bgOpacity / 100,
              filter: !effectiveLowLag && bgBlur > 0 ? `blur(${bgBlur}px)` : undefined,
              transform: !effectiveLowLag && bgBlur > 0 ? "scale(1.06)" : undefined,
            }}
          />
        )}

        {/* Unified Full-Screen Video Background (paused in Low-Lag mode to keep 60fps smooth) */}
        {bgTheme === "video" && !effectiveLowLag && (
          <>
            <video
              key={selectedVideo}
              autoPlay
              loop
              muted
              playsInline
              className="absolute inset-0 w-full h-full object-cover z-0 mix-blend-screen pointer-events-none transition-all duration-300"
              style={{
                opacity: videoOpacity / 100,
                filter: bgBlur > 0 ? `blur(${bgBlur}px)` : undefined,
                transform: bgBlur > 0 ? "scale(1.06)" : undefined,
              }}
            >
              <source src={selectedVideo} type="video/mp4" />
            </video>
            <div
              className="absolute inset-0 w-full h-full z-0 pointer-events-none bg-[radial-gradient(rgba(255,255,255,0.15)_1.5px,transparent_1.5px)] [background-size:20px_20px] transition-all duration-300"
              style={{
                filter: bgBlur > 0 ? `blur(${bgBlur}px)` : undefined,
                transform: bgBlur > 0 ? "scale(1.06)" : undefined,
              }}
            ></div>
          </>
        )}
        <style>{`
                    .presentation-low-lag * {
                        backdrop-filter: none !important;
                        -webkit-backdrop-filter: none !important;
                    }
                    .presentation-low-lag .shadow-2xl,
                    .presentation-low-lag .shadow-xl {
                        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.28) !important;
                    }
                    ::highlight(tts-word-highlight) {
                        ${ttsWordHighlightStyle === "bg" ? `background-color: ${ttsWordHighlightColor}88; color: inherit; border-radius: ${ttsWordHighlightRadius}px; text-shadow: 0 0 8px ${ttsWordHighlightColor}66;` : ""}
                        ${ttsWordHighlightStyle === "underline" ? `color: inherit; text-decoration-line: underline; text-decoration-color: ${ttsWordHighlightColor}; text-decoration-thickness: 3px;` : ""}
                        ${ttsWordHighlightStyle === "glow" ? `color: ${ttsWordHighlightColor}; text-shadow: 0 0 12px ${ttsWordHighlightColor}, 0 0 24px ${ttsWordHighlightColor}88; border-radius: ${ttsWordHighlightRadius}px;` : ""}
                    }
                    .dark ::highlight(tts-word-highlight) {
                        ${ttsWordHighlightStyle === "bg" ? `background-color: ${ttsWordHighlightColor}66;` : ""}
                        ${ttsWordHighlightStyle === "glow" ? `color: ${ttsWordHighlightColor}; text-shadow: 0 0 16px ${ttsWordHighlightColor};` : ""}
                    }
                    @keyframes popIn {
                        0% { transform: scale(1); box-shadow: 0 0 0 rgba(52,168,83,0); }
                        50% { transform: scale(1.05); box-shadow: 0 0 40px rgba(52,168,83,0.6); }
                        100% { transform: scale(1.03); box-shadow: 0 0 30px rgba(52,168,83,0.5); }
                    }
                    .animate-pop-in {
                        animation: popIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
                    }
                    @media print {
                        @page { size: A4 landscape; margin: 10mm; }
                        body { margin: 0 !important; overflow: visible !important; background: white !important; }
                        body > *:not(.print-only) { display: none !important; }
                        .print-only { display: block !important; position: static !important; width: 100% !important; margin: 0 !important; padding: 0 !important; }
                        * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                    }
                `}</style>

        {/* Top: Full-Width TopControlBar (100% screen width) */}
        <div className="w-full shrink-0 z-40">
          <TopControlBar
            chromeTheme={chromeTheme}
            displayTitle={displayTitle}
            displayTaxonomy={displayTaxonomy}
            closePresentation={closePresentation}
            currentSlide={currentSlide}
            headerScale={headerScale}
            headerTitleAlign={headerTitleAlign}
            headerTitleScale={headerTitleScale}
            isExpEnabled={isExpEnabled}
            isScoreVisible={isScoreVisible}
            questions={questions}
            sessionScore={sessionScore}
            setIsExpEnabled={setIsExpEnabled}
            setIsScoreVisible={setIsScoreVisible}
            showHeader={showHeader}
            showLogo={showLogo}
            uiLang={uiLang}
          />
        </div>

        {/* Middle Row: Left Sidebar + Center Stage + Right Sidebar */}
        <div className="relative z-10 flex-1 flex flex-row min-h-0 w-full overflow-hidden p-0 gap-0">
        <LeftSidebar
          chromeTheme={chromeTheme}
          q={q}
          isSpeaking={isSpeaking}
          isTimerEnabled={isTimerEnabled}
          timerDisplay={timerDisplay}
          timerMode={timerMode}
          isDarkMode={isDarkMode}
          step={step}
          mode={mode}
          isRecording={isRecording}
          isRecordingPaused={isRecordingPaused}
          toggleRecording={toggleRecording}
          toggleRecordingPause={toggleRecordingPause}
          showAudioSettings={showAudioSettings}
          setShowAudioSettings={setShowAudioSettings}
          isSettingsOpen={isSettingsOpen}
          setIsSettingsOpen={setIsSettingsOpen}
          onOpenAutoMp4={() => setShowAutoMp4Modal(true)}
        />

        {/* Main Presentation Area */}
        <div
          ref={slideRef}
          className={`responsive-fonts flex-1 min-w-0 min-h-0 relative w-full h-full bg-transparent flex flex-col overflow-hidden z-10 rounded-none transition-colors duration-500 ${isPenActive && drawingTool === "laser" ? "cursor-none [&_*]:cursor-none" : ""}`}
          onPointerMove={(e) => {
            if (isPenActive && drawingTool === "laser") {
              draw(e);
            }
          }}
        >

          {/* Main Drawing Canvas */}
          <canvas
            ref={canvasRef}
            className={`absolute inset-0 w-full h-full z-20 pointer-events-none`}
          />

          {/* Active Stroke Canvas (Top Layer) */}
          <canvas
            ref={activeCanvasRef}
            className={`absolute inset-0 w-full h-full z-30 touch-none ${isPenActive && drawingTool !== "laser" ? "pointer-events-auto" : "pointer-events-none"} ${isPenActive && drawingTool !== "laser" && drawingTool !== "pen" ? "cursor-none" : ""}`}
            style={
              isPenActive && drawingTool === "pen"
                ? {
                  cursor: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 24 24'><path d='M0 0l6 2 13 13a3 3 0 0 1-4 4L2 6z' fill='${encodeURIComponent(penColor)}' stroke='white' stroke-width='1.5' stroke-linejoin='round'/><path d='M6 2L2 6' stroke='white' stroke-width='1.5' stroke-linecap='round'/></svg>") 0 0, crosshair`,
                }
                : undefined
            }
            onPointerDown={startDrawing}
            onPointerMove={draw}
            onPointerUp={stopDrawing}
            onPointerCancel={stopDrawing}
            onPointerOut={stopDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={stopDrawing}
            onTouchCancel={stopDrawing}
            onWheel={handleCanvasWheel}
          />

          {/* Custom Mouse Cursor for Presentation Tools */}
          {isPenActive && drawingTool !== "pen" && (
            <div
              ref={cursorRef}
              className="absolute z-40 pointer-events-none flex items-center justify-center"
              style={{
                left: 0,
                top: 0,
                transform:
                  "translate3d(-100px, -100px, 0) translate(-50%, -50%)",
                willChange: "transform",
                ...(drawingTool === "laser"
                  ? {
                    width: "8px",
                    height: "8px",
                    backgroundColor: "#FF0000",
                    borderRadius: "50%",
                    boxShadow: "none",
                    border: "1px solid rgba(255,255,255,0.5)",
                  }
                  : drawingTool === "highlighter"
                    ? {
                      width: `${penSize * 5}px`,
                      height: `${penSize * 5}px`,
                      backgroundColor: penColor,
                      opacity: 0.5,
                      borderRadius: "50%",
                      mixBlendMode: "multiply",
                    }
                    : {
                      width: `${Math.max(penSize, 8)}px`,
                      height: `${Math.max(penSize, 8)}px`,
                      border: `2px solid ${penColor}`,
                      borderRadius: "50%",
                      backgroundColor: "transparent",
                    }),
              }}
            />
          )}

          {/* Background Decorations */}
          <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
            {/* Soft glowing mesh gradients */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-200/30 blur-[100px]"></div>
            <div className="absolute bottom-[-10%] right-[-5%] w-[50%] h-[50%] rounded-full bg-pink-200/30 blur-[100px]"></div>
            <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] rounded-full bg-purple-200/30 blur-[80px]"></div>

            {/* Dot Pattern */}
            <div
              className="absolute top-0 left-0 w-full h-full"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(99, 102, 241, 0.06) 2px, transparent 2px)",
                backgroundSize: "32px 32px",
                opacity: 0.8,
              }}
            ></div>

            {/* Clean geometric lines */}
            <div className="absolute top-[15%] right-[-5%] w-72 h-72 rounded-full border-[1px] border-indigo-200/40 opacity-60"></div>
            <div className="absolute top-[18%] right-[-2%] w-56 h-56 rounded-full border-[1px] border-purple-200/40 opacity-60"></div>
            <div className="absolute bottom-[20%] left-[5%] w-48 h-48 rounded-full border-[1px] border-pink-200/40 opacity-60"></div>
            {/* Watermark removed from here, moved to foreground */}
          </div>

          {/* Background Watermarks */}
          {wmVisible && wmText && (
            <>
              <style>{`
                                .watermark-mask {
                                    mask-image: linear-gradient(#000, #000), linear-gradient(#000, #000), linear-gradient(#000, #000), linear-gradient(#000, #000);
                                    -webkit-mask-image: linear-gradient(#000, #000), linear-gradient(#000, #000), linear-gradient(#000, #000), linear-gradient(#000, #000);
                                    
                                    /* Mobile sizes (less side margins) */
                                    mask-size: 100% 100px, 100% 100px, 16px 100%, 16px 100%;
                                    -webkit-mask-size: 100% 100px, 100% 100px, 16px 100%, 16px 100%;
                                    
                                    mask-position: top center, bottom center, left center, right center;
                                    -webkit-mask-position: top center, bottom center, left center, right center;
                                    mask-repeat: no-repeat;
                                    -webkit-mask-repeat: no-repeat;
                                }
                                @media (min-width: 768px) {
                                    .watermark-mask {
                                        /* Desktop sizes (larger side margins matching md:px-24) */
                                        mask-size: 100% 120px, 100% 120px, 96px 100%, 96px 100%;
                                        -webkit-mask-size: 100% 120px, 100% 120px, 96px 100%, 96px 100%;
                                    }
                                }
                            `}</style>
              <div
                className="absolute inset-0 pointer-events-none z-0 overflow-hidden watermark-mask"
                style={{
                  backgroundImage: getWatermarkSvg(
                    wmSpacing,
                    wmSize,
                    wmOpacity,
                    wmText,
                    isDarkMode,
                  ),
                  backgroundRepeat: "repeat",
                  backgroundPosition: "0px -30px",
                }}
              />
            </>
          )}

          {/* Whiteboard Layer */}
          {isWhiteboardMode && (
            <div
              className={`absolute inset-0 z-[15] transition-colors duration-500 ${isDarkMode ? "bg-gray-900" : "bg-white"}`}
            />
          )}

          {/* Text Input Overlay */}
          {textInput && (
            <textarea
              ref={textInputRef}
              value={textInput.text}
              onChange={(e) =>
                setTextInput({ ...textInput, text: e.target.value })
              }
              onBlur={finalizeText}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  finalizeText();
                }
              }}
              style={{
                left: textInput.x,
                top: textInput.y,
                color: penColor,
                fontSize: `${Math.max(penSize * 3, 16)}px`,
                fontWeight: "bold",
              }}
              className="absolute z-[60] bg-transparent outline-none border-2 border-blue-400 border-dashed resize-none min-w-[200px] min-h-[40px] overflow-hidden leading-tight p-1"
            />
          )}

          {/* Hidden Audio Elements */}
          <audio ref={lofiAudioRef} src={selectedMusic} loop />
          <audio
            ref={popAudioRef}
            src="/audio/correct-pop.mp3"
            preload="auto"
          />
          <audio ref={wowAudioRef} src="/audio/wow.mp3" preload="auto" />
          <audio ref={winAudioRef} src="/audio/win.mp3" preload="auto" />
          {/* YouTube SFX */}
          <audio
            ref={swooshAudioRef}
            src="/audio/SFX/swoosh-026.mp3"
            preload="auto"
          />
          <audio
            ref={tickAudioRef}
            src="/audio/SFX/Clock-Ticking-Sound-Effect.mp3"
            preload="auto"
          />
          <audio
            ref={dingAudioRef}
            src="/audio/SFX/ding-sound-effect_2.mp3"
            preload="auto"
          />
          <audio
            ref={wrongAudioRef}
            src="/audio/SFX/wrong-option.mp3"
            preload="auto"
          />
          <audio
            ref={bubbleAudioRef}
            src="/audio/SFX/Bubble-Pop.mp3"
            preload="auto"
          />

      <CelebrationOverlay
        currentPraise={currentPraise}
        showCelebration={showCelebration}
        uiLang={uiLang}
      />

          {/* Virtual Cursor Animation — only during auto-click */}
          {virtualCursor.visible && (
            <div
              className="fixed pointer-events-none z-[999999]"
              style={{
                left: `${virtualCursor.x}px`,
                top: `${virtualCursor.y}px`,
                transform: `translate(-4px, -4px) ${virtualCursor.isClicking ? "scale(0.80)" : "scale(1)"}`,
                transition: virtualCursor.isClicking
                  ? "transform 0.08s ease-in"
                  : virtualCursor.visible
                    ? "left 0.7s cubic-bezier(0.25, 1, 0.5, 1), top 0.7s ease-out, transform 0.12s ease-out"
                    : "left 0s, top 0s, transform 0.12s ease-out",
                filter: virtualCursor.isClicking
                  ? "drop-shadow(0 0 12px rgba(59,130,246,0.95)) drop-shadow(0 0 24px rgba(99,102,241,0.7))"
                  : "drop-shadow(0 4px 14px rgba(0,0,0,0.5)) drop-shadow(0 0 8px rgba(59,130,246,0.45))",
              }}
            >
              {/* Outer glow halo — only during auto-click animation */}
              {virtualCursor.visible && (
                <div
                  className="absolute rounded-full"
                  style={{
                    width: virtualCursor.isClicking ? "52px" : "40px",
                    height: virtualCursor.isClicking ? "52px" : "40px",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    background: virtualCursor.isClicking
                      ? "radial-gradient(circle, rgba(99,102,241,0.35) 0%, transparent 70%)"
                      : "radial-gradient(circle, rgba(59,130,246,0.2) 0%, transparent 70%)",
                    transition: "all 0.12s ease",
                  }}
                />
              )}
              <div className="relative">
                {/* Main cursor SVG */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="44"
                  height="44"
                  viewBox="0 0 24 24"
                  style={{ display: "block" }}
                >
                  {/* White stroke outline for contrast */}
                  <path
                    d="M4 0 L4 17 L8 13 L11.5 21 L13.5 20 L10 12 L15 12 Z"
                    fill="white"
                    stroke="white"
                    strokeWidth="1"
                    strokeLinejoin="round"
                  />
                  {/* Main blue cursor */}
                  <path
                    d="M4 0 L4 17 L8 13 L11.5 21 L13.5 20 L10 12 L15 12 Z"
                    fill={virtualCursor.isClicking ? "#4f46e5" : "#2563eb"}
                    stroke="#1e40af"
                    strokeWidth="0.6"
                    strokeLinejoin="round"
                  />
                </svg>

                {/* Click ripple rings — only during auto-click */}
                {virtualCursor.isClicking && (
                  <>
                    <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full border-2 border-indigo-400 animate-ping" />
                    <span
                      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-blue-400/30"
                      style={{
                        animation: "ping 0.5s ease-out 0.15s 1 forwards",
                      }}
                    />
                    <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-indigo-500/50 blur-[1px]" />
                  </>
                )}
              </div>
            </div>
          )}

      <DeshExamQuiz
        displayTitle={displayTitle}
        displayTaxonomy={displayTaxonomy}
        durationMin={durationMin}
        negativeMarking={negativeMarking}
        typeLabel={typeLabel}
        parsedOptions={parsedOptions}
        activeTTSBlock={activeTTSBlock}
        animSpeed={animSpeed}
        bgBlur={bgBlur}
        bgTheme={bgTheme}
        closePresentation={closePresentation}
        consecutiveCorrect={consecutiveCorrect}
        contentZoom={contentZoom}
        currentSlide={currentSlide}
        currentYoutubeTimer={currentYoutubeTimer}
        dingAudioRef={dingAudioRef}
        eliminatedOptions={eliminatedOptions}
        handleContentTouchEnd={handleContentTouchEnd}
        handleContentTouchMove={handleContentTouchMove}
        handleContentWheel={handleContentWheel}
        isCelebrationSoundEnabled={isCelebrationSoundEnabled}
        isConfettiActive={isConfettiActive}
        isDarkMode={isDarkMode}
        isExpEnabled={isExpEnabled}
        isMagnified={isMagnified}
        isManualExpOpen={isManualExpOpen}
        isOptionExpEnabled={isOptionExpEnabled}
        isSavingImage={isSavingImage}
        magnifierPos={magnifierPos}
        mode={mode}
        nextStep={nextStep}
        onRetake={handleRetakeQuiz}
        optBgColor={optBgColor}
        optTextColor={optTextColor}
        optionsLayout={optionsLayout}
        panOffset={panOffset}
        popAudioRef={popAudioRef}
        presentationStage={presentationStage}
        prevStep={prevStep}
        q={q}
        qBgColor={qBgColor}
        qTextColor={qTextColor}
        questions={questions}
        scrollContainerRef={scrollContainerRef}
        selectedOption={selectedOption}
        sessionScore={sessionScore}
        setConsecutiveCorrect={setConsecutiveCorrect}
        setEliminatedOptions={setEliminatedOptions}
        setFloatingScores={setFloatingScores}
        setIsConfettiActive={setIsConfettiActive}
        setIsManualExpOpen={setIsManualExpOpen}
        setSelectedOption={setSelectedOption}
        setStep={setStep}
        step={step}
        transitionType={transitionType}
        triggerCelebration={triggerCelebration}
        ttsAnimation={ttsAnimation}
        ttsDuration={ttsDuration}
        ttsHighlightStyle={ttsHighlightStyle}
        uiLang={uiLang}
        updateSessionScore={updateSessionScore}
        wowAudioRef={wowAudioRef}
        wrongAudioRef={wrongAudioRef}
        youtubeTimerDuration={youtubeTimerDuration}
      />

      <WhiteboardOverlay
        clearCanvas={clearCanvas}
        drawingTool={drawingTool}
        isPenActive={isPenActive}
        penColor={penColor}
        setDrawingTool={setDrawingTool}
        setIsPenActive={setIsPenActive}
        setPenColor={setPenColor}
      />
        </div>

      <RightSidebar
        chromeTheme={chromeTheme}
        L={L}
        answeredSlidesRef={answeredSlidesRef}
        classLine={classLine}
        currentSlide={currentSlide}
        fetchLeaderboard={fetchLeaderboard}
        headerScale={headerScale}
        isScoreVisible={isScoreVisible}
        isSpeaking={isSpeaking}
        isTimerEnabled={isTimerEnabled}
        isWebcamActive={isWebcamActive}
        mode={mode}
        questions={questions}
        saveFinalScore={saveFinalScore}
        sessionScore={sessionScore}
        setCurrentSlide={setCurrentSlide}
        setIsFinalScoreOpen={setIsFinalScoreOpen}
        setIsLeaderboardOpen={setIsLeaderboardOpen}
        setIsScoreVisible={setIsScoreVisible}
        setSelectedOption={setSelectedOption}
        setStep={setStep}
        setTimerSeconds={setTimerSeconds}
        setWebcamShape={setWebcamShape}
        timerDisplay={timerDisplay}
        toggleWebcam={toggleWebcam}
        uiLang={uiLang}
        webcamShape={webcamShape}
        webcamVideoRef={webcamVideoRef}
      />
        </div>

        {/* Bottom: Full-Width FooterControlBar (100% screen width) */}
        <div className="w-full shrink-0 z-40">
          <FooterControlBar
            chromeTheme={chromeTheme}
            isCursorHighlightActive={isCursorHighlightActive}
            setIsCursorHighlightActive={setIsCursorHighlightActive}
            isSpotlightActive={isSpotlightActive}
            setIsSpotlightActive={setIsSpotlightActive}
            L={L}
            activeSlideBtnRef={activeSlideBtnRef}
            answeredSlidesRef={answeredSlidesRef}
            currentSlide={currentSlide}
            downloadPdf={downloadPdf}
            expFontScale={expFontScale}
            handleReadAloud={handleReadAloud}
            handleSaveAsImage={handleSaveAsImage}
            isAutoPlayReadAloud={isAutoPlayReadAloud}
            isDarkMode={isDarkMode}
            isFullscreen={isFullscreen}
            isGeneratingPdf={isGeneratingPdf}
            isLofiEnabled={isLofiEnabled}
            isNavigatorOpen={isNavigatorOpen}
            isPenActive={isPenActive}
            isRecording={isRecording}
            isRecordingPaused={isRecordingPaused}
            isSavingImage={isSavingImage}
            isSettingsOpen={isSettingsOpen}
            isShortcutsOpen={isShortcutsOpen}
            isSpeaking={isSpeaking}
            isWebcamActive={isWebcamActive}
            isWhiteboardMode={isWhiteboardMode}
            mode={mode}
            optFontScale={optFontScale}
            q={q}
            qFontScale={qFontScale}
            questions={questions}
            setCurrentSlide={setCurrentSlide}
            setIsAutoPlayReadAloud={setIsAutoPlayReadAloud}
            setIsDarkMode={setIsDarkMode}
            setIsLofiEnabled={setIsLofiEnabled}
            setIsNavigatorOpen={setIsNavigatorOpen}
            setIsPenActive={setIsPenActive}
            setIsSettingsOpen={setIsSettingsOpen}
            setIsShortcutsOpen={setIsShortcutsOpen}
            setIsSpeaking={setIsSpeaking}
            setIsWhiteboardMode={setIsWhiteboardMode}
            setSelectedOption={setSelectedOption}
            setShowAudioSettings={setShowAudioSettings}
            setStep={setStep}
            setTimerSeconds={setTimerSeconds}
            setUiLang={setUiLang}
            showAudioSettings={showAudioSettings}
            step={step}
            toggleFullscreen={toggleFullscreen}
            toggleRecording={toggleRecording}
            toggleRecordingPause={toggleRecordingPause}
            toggleWebcam={toggleWebcam}
            uiLang={uiLang}
            user={user}
            onOpenAutoMp4={() => setShowAutoMp4Modal(true)}
            isLowLagMode={isLowLagMode}
            setIsLowLagMode={setIsLowLagMode}
          />
        </div>

      <ScoreModals
        L={L}
        classLine={classLine}
        contentZoom={contentZoom}
        isFinalScoreOpen={isFinalScoreOpen}
        isLeaderboardOpen={isLeaderboardOpen}
        leaderboardData={leaderboardData}
        leaderboardLoading={leaderboardLoading}
        questions={questions}
        sessionScore={sessionScore}
        setContentZoom={setContentZoom}
        setIsFinalScoreOpen={setIsFinalScoreOpen}
        setIsLeaderboardOpen={setIsLeaderboardOpen}
        setPanOffset={setPanOffset}
        uiLang={uiLang}
        user={user}
        userDisplayName={userDisplayName}
      />

        {/* Cursor Highlight Overlay */}
        {isCursorHighlightActive && (
          <div
            ref={cursorHighlightRef}
            className="fixed z-[9998] pointer-events-none rounded-full transition-opacity duration-150"
            style={{
              left: "0px",
              top: "0px",
              width: "40px",
              height: "40px",
              backgroundColor: "rgba(250, 204, 21, 0.4)",
              border: "2px solid rgba(250, 204, 21, 0.8)",
              boxShadow: "0 0 15px rgba(250, 204, 21, 0.5)",
              transform: "translate3d(-999px, -999px, 0)",
              willChange: "transform",
            }}
          />
        )}

        {/* Spotlight Overlay */}
        {isSpotlightActive && (
          <div
            ref={spotlightRef}
            className="fixed inset-0 z-[9999] pointer-events-none transition-opacity duration-300"
            style={{
              background: `radial-gradient(circle at -999px -999px, transparent 60px, rgba(0,0,0,0.85) 150px)`,
            }}
          />
        )}
      </div>{" "}
      {/* Close print:hidden container */}
      {/* Print Only Container */}
      <PrintDocumentView
        displayTitle={displayTitle}
        displayTaxonomy={displayTaxonomy}
        bgOpacity={bgOpacity}
        bgTheme={bgTheme}
        customBgColor={customBgColor}
        getBgThemeClasses={getBgThemeClasses}
        getBgThemeOverlayClasses={getBgThemeOverlayClasses}
        headerTitleAlign={headerTitleAlign}
        isDarkMode={isDarkMode}
        isExpEnabled={isExpEnabled}
        isManualExpOpen={isManualExpOpen}
        isPrintAsList={isPrintAsList}
        isPrintBothVersions={isPrintBothVersions}
        isPrintWithAnswers={isPrintWithAnswers}
        optBgColor={optBgColor}
        optTextColor={optTextColor}
        optionsLayout={optionsLayout}
        q={q}
        qBgColor={qBgColor}
        qTextColor={qTextColor}
        questions={questions}
        showHeader={showHeader}
        showLogo={showLogo}
        step={step}
        uiLang={uiLang}
        wmOpacity={wmOpacity}
        wmSize={wmSize}
        wmSpacing={wmSpacing}
        wmText={wmText}
        wmVisible={wmVisible}
      />
      <SettingsDrawer
        chromeTheme={chromeTheme}
        setChromeTheme={setChromeTheme}
        isCursorHighlightActive={isCursorHighlightActive}
        setIsCursorHighlightActive={setIsCursorHighlightActive}
        isSpotlightActive={isSpotlightActive}
        setIsSpotlightActive={setIsSpotlightActive}
        L={L}
        animSpeed={animSpeed}
        autoChangeDelay={autoChangeDelay}
        bgBlur={bgBlur}
        bgOpacity={bgOpacity}
        setBgBlur={setBgBlur}
        bgTheme={bgTheme}
        canUsePremium={canUsePremium}
        celebrationDuration={celebrationDuration}
        clearCanvas={clearCanvas}
        countdownTotal={countdownTotal}
        customBgColor={customBgColor}
        downloadAllSlides={downloadAllSlides}
        drawingTool={drawingTool}
        expFontScale={expFontScale}
        fontFamily={fontFamily}
        handleThemeChange={handleThemeChange}
        headerScale={headerScale}
        headerTitleAlign={headerTitleAlign}
        headerTitleScale={headerTitleScale}
        isAutoChangeQuestion={isAutoChangeQuestion}
        isAutoPlayReadAloud={isAutoPlayReadAloud}
        isCelebrationEnabled={isCelebrationEnabled}
        isCelebrationSoundEnabled={isCelebrationSoundEnabled}
        isExpEnabled={isExpEnabled}
        isLofiEnabled={isLofiEnabled}
        isMicDuckingEnabled={isMicDuckingEnabled}
        isOptionExpEnabled={isOptionExpEnabled}
        isPenActive={isPenActive}
        isPrintAsList={isPrintAsList}
        isPrintBothVersions={isPrintBothVersions}
        isPrintWithAnswers={isPrintWithAnswers}
        isSettingsOpen={isSettingsOpen}
        isTimerEnabled={isTimerEnabled}
        isUserSpeaking={isUserSpeaking}
        lofiAudioRef={lofiAudioRef}
        lowCutFreq={lowCutFreq}
        mode={mode}
        musicAutoDucking={musicAutoDucking}
        musicDuckRatio={musicDuckRatio}
        musicIdleRatio={musicIdleRatio}
        musicVolume={musicVolume}
        noiseGateThreshold={noiseGateThreshold}
        optBgColor={optBgColor}
        optFontScale={optFontScale}
        optTextColor={optTextColor}
        optionsLayout={optionsLayout}
        penColor={penColor}
        penSize={penSize}
        qBgColor={qBgColor}
        qFontScale={qFontScale}
        qTextColor={qTextColor}
        recordingQuality={recordingQuality}
        saveWithCorrectOption={saveWithCorrectOption}
        selectedMusic={selectedMusic}
        selectedVideo={selectedVideo}
        setAnimSpeed={setAnimSpeed}
        setAutoChangeDelay={setAutoChangeDelay}
        setBgOpacity={setBgOpacity}
        setCelebrationDuration={setCelebrationDuration}
        setCountdownTotal={setCountdownTotal}
        setCustomBgColor={setCustomBgColor}
        setDownloadAllSlides={setDownloadAllSlides}
        setDrawingTool={setDrawingTool}
        setExpFontScale={setExpFontScale}
        setFontFamily={setFontFamily}
        setHeaderScale={setHeaderScale}
        setHeaderTitleAlign={setHeaderTitleAlign}
        setHeaderTitleScale={setHeaderTitleScale}
        setIsAutoChangeQuestion={setIsAutoChangeQuestion}
        setIsAutoPlayReadAloud={setIsAutoPlayReadAloud}
        setIsCelebrationEnabled={setIsCelebrationEnabled}
        setIsCelebrationSoundEnabled={setIsCelebrationSoundEnabled}
        setIsExpEnabled={setIsExpEnabled}
        setIsLofiEnabled={setIsLofiEnabled}
        setIsMicDuckingEnabled={setIsMicDuckingEnabled}
        setIsOptionExpEnabled={setIsOptionExpEnabled}
        setIsPenActive={setIsPenActive}
        setIsPrintAsList={setIsPrintAsList}
        setIsPrintBothVersions={setIsPrintBothVersions}
        setIsPrintWithAnswers={setIsPrintWithAnswers}
        setIsSettingsOpen={setIsSettingsOpen}
        setIsTimerEnabled={setIsTimerEnabled}
        setLowCutFreq={setLowCutFreq}
        setMode={setMode}
        setMusicAutoDucking={setMusicAutoDucking}
        setMusicDuckRatio={setMusicDuckRatio}
        setMusicIdleRatio={setMusicIdleRatio}
        setMusicVolume={setMusicVolume}
        setNoiseGateThreshold={setNoiseGateThreshold}
        setOptBgColor={setOptBgColor}
        setOptFontScale={setOptFontScale}
        setOptTextColor={setOptTextColor}
        setOptionsLayout={setOptionsLayout}
        setPenColor={setPenColor}
        setPenSize={setPenSize}
        setQBgColor={setQBgColor}
        setQFontScale={setQFontScale}
        setQTextColor={setQTextColor}
        setRecordingQuality={setRecordingQuality}
        setSaveWithCorrectOption={setSaveWithCorrectOption}
        setSelectedMusic={setSelectedMusic}
        setSelectedVideo={setSelectedVideo}
        setShowAudioSettings={setShowAudioSettings}
        setShowHeader={setShowHeader}
        setShowLogo={setShowLogo}
        setTimerMode={setTimerMode}
        setTransitionType={setTransitionType}
        setTrebleBoost={setTrebleBoost}
        setUseCompressor={setUseCompressor}
        setVideoOpacity={setVideoOpacity}
        setWmOpacity={setWmOpacity}
        setWmSize={setWmSize}
        setWmSpacing={setWmSpacing}
        setWmText={setWmText}
        setWmVisible={setWmVisible}
        showAudioSettings={showAudioSettings}
        showHeader={showHeader}
        showLogo={showLogo}
        step={step}
        timerMode={timerMode}
        transitionType={transitionType}
        trebleBoost={trebleBoost}
        useCompressor={useCompressor}
        videoOpacity={videoOpacity}
        wmOpacity={wmOpacity}
        wmSize={wmSize}
        wmSpacing={wmSpacing}
        wmText={wmText}
        wmVisible={wmVisible}
      />
      <TTSDrawer
        availableVoices={availableVoices}
        azureRegion={azureRegion}
        azureTtsApiKey={azureTtsApiKey}
        elevenLabsApiKey={elevenLabsApiKey}
        elevenLabsModel={elevenLabsModel}
        googleTtsApiKey={googleTtsApiKey}
        isAutoPlayReadAloud={isAutoPlayReadAloud}
        isYoutubeMode={isYoutubeMode}
        lowCutFreq={lowCutFreq}
        noiseGateThreshold={noiseGateThreshold}
        questions={questions}
        setAzureRegion={setAzureRegion}
        setAzureTtsApiKey={setAzureTtsApiKey}
        setElevenLabsApiKey={setElevenLabsApiKey}
        setElevenLabsModel={setElevenLabsModel}
        setGoogleTtsApiKey={setGoogleTtsApiKey}
        setIsAutoPlayReadAloud={setIsAutoPlayReadAloud}
        setIsYoutubeMode={setIsYoutubeMode}
        setLowCutFreq={setLowCutFreq}
        setNoiseGateThreshold={setNoiseGateThreshold}
        setShowAudioSettings={setShowAudioSettings}
        setTrebleBoost={setTrebleBoost}
        setTtsAnimation={setTtsAnimation}
        setTtsDelay={setTtsDelay}
        setTtsHighlightStyle={setTtsHighlightStyle}
        setTtsPitch={setTtsPitch}
        setTtsProvider={setTtsProvider}
        setTtsRate={setTtsRate}
        setTtsReadCorrectAnswer={setTtsReadCorrectAnswer}
        setTtsReadOptionLabels={setTtsReadOptionLabels}
        setTtsReadParts={setTtsReadParts}
        setTtsVoiceURI={setTtsVoiceURI}
        setTtsVolume={setTtsVolume}
        setTtsWordHighlightColor={setTtsWordHighlightColor}
        setTtsWordHighlightRadius={setTtsWordHighlightRadius}
        setTtsWordHighlightStyle={setTtsWordHighlightStyle}
        setUseCompressor={setUseCompressor}
        setYoutubeTimerDuration={setYoutubeTimerDuration}
        showAudioSettings={showAudioSettings}
        step={step}
        trebleBoost={trebleBoost}
        ttsAnimation={ttsAnimation}
        ttsDelay={ttsDelay}
        ttsHighlightStyle={ttsHighlightStyle}
        ttsPitch={ttsPitch}
        ttsProvider={ttsProvider}
        ttsRate={ttsRate}
        ttsReadCorrectAnswer={ttsReadCorrectAnswer}
        ttsReadOptionLabels={ttsReadOptionLabels}
        ttsReadParts={ttsReadParts}
        ttsVoiceURI={ttsVoiceURI}
        ttsVolume={ttsVolume}
        ttsWordHighlightColor={ttsWordHighlightColor}
        ttsWordHighlightRadius={ttsWordHighlightRadius}
        ttsWordHighlightStyle={ttsWordHighlightStyle}
        useCompressor={useCompressor}
        youtubeTimerDuration={youtubeTimerDuration}
      />
      {/* Floating Scores */}
      {floatingScores.map((fs) => (
        <FloatingScore
          key={fs.id}
          id={fs.id}
          startX={fs.x}
          startY={fs.y}
          onComplete={(id) =>
            setFloatingScores((prev) => prev.filter((f) => f.id !== id))
          }
        />
      ))}
      {/* Auto MP4 Video Generator Modal */}
      {showAutoMp4Modal && (
        <StudioAutoVideoModal
          test={{
            title: chapterName || classLine || "DeshExam Quiz",
            examName: classLine,
            chapter: chapterName,
            subject: topicName,
            durationMinutes: durationMin,
            type: typeLabel,
          }}
          questions={questions}
          onClose={() => setShowAutoMp4Modal(false)}
        />
      )}
    </>,
    document.body,
  );
}

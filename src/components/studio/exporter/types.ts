export type ExportAspect = "16:9" | "9:16";
export type ExportQuality = "720p" | "1080p";
export type ExportThemeId = "obsidian-blue" | "obsidian-gold";
export type ExportAudioMode = "music_sfx" | "cloud_tts" | "custom_audio";

export interface ExportMusicTrack {
  id: string;
  name: string;
  url: string;
}

export const EXPORT_MUSIC_TRACKS: ExportMusicTrack[] = [
  { id: "none", name: "কোনো মিউজিক নয় (শুধু SFX)", url: "" },
  { id: "calc_guess", name: "A Calculated Guess (Quiz Focus)", url: "/audio/A_Calculated_Guess.mp3" },
  { id: "sec_solve", name: "Seconds to Solve (Countdown Beat)", url: "/audio/Seconds_to_Solve.mp3" },
  { id: "last_answer", name: "The Last Answer (Dramatic)", url: "/audio/The_Last_Answer.mp3" },
  { id: "steps_clarity", name: "Steps Toward Clarity (Calm)", url: "/audio/Steps_Toward_Clarity.mp3" },
  { id: "ticking_margin", name: "Ticking Margin (Suspense)", url: "/audio/Ticking_Margin.mp3" },
  { id: "sunlight_cedar", name: "Sunlight on Cedar (Lo-Fi Soft)", url: "/audio/Sunlight_on_Cedar.mp3" },
];

export interface ExportConfig {
  aspect: ExportAspect;
  quality: ExportQuality;
  fps: 30 | 60;
  theme: ExportThemeId;
  uiLang: "bn" | "en";
  includeIntro: boolean;
  includeOutro: boolean;
  includeExplanation: boolean;
  introDurationSec: number;
  questionReadSec: number;
  countdownSec: number;
  revealSec: number;
  outroDurationSec: number;
  maxQuestions: number;
  audioMode: ExportAudioMode;
  musicTrackUrl: string;
  musicVolume: number; // 0..1
  ttsProvider: "google" | "azure" | "elevenlabs";
  ttsVoiceId: string;
  ttsRate: number;
  customAudioFile?: File | null;
}

export interface TimelineSegment {
  kind: "intro" | "question" | "outro";
  qIndex?: number;
  startSec: number;
  durationSec: number;
  // Relative to startSec for question segments:
  readEndRel: number;
  countdownEndRel: number;
  revealEndRel: number;
  questionAudio?: AudioBuffer | null;
  answerAudio?: AudioBuffer | null;
}

export interface ExportProgress {
  phase: "preparing" | "tts" | "audio" | "rendering" | "muxing" | "done" | "error";
  percent: number;
  message: string;
  currentFrame?: number;
  totalFrames?: number;
}

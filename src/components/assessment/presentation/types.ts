export type UiLang = "bn" | "en";
export type TransitionType = "slide" | "zoom" | "flip" | "fade" | "bounce";
export type LayoutTemplate = "default" | "fullscreen_q" | "split" | "minimal" | "card";

export interface PresentationOverlayProps {
  questions: any[];
  classLine: string;
  chapterName?: string;
  topicName?: string;
  autoStart?: boolean;
  onClose?: () => void;
  isPremiumUser?: boolean;
  testLanguage?: string;
  durationMin?: number;
  totalMarks?: number;
  negativeMarking?: number;
  typeLabel?: string;
}

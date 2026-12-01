"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useStudioPlayer } from "./useStudioPlayer";
import { useStudioRecording } from "./useStudioRecording";
import LaunchScreen from "./LaunchScreen";
import DeshExamQuizVerticalPlayer from "./DeshExamQuizVerticalPlayer";
import DeshExamQuizLandscapePlayer from "./DeshExamQuizLandscapePlayer";
import EndScreen from "./EndScreen";
import RecordingButton from "./RecordingButton";
import { DEFAULT_STUDIO_QUESTIONS } from "./questions";
import type { StudioPlayerProps } from "./types";

/**
 * Studio player — full page immersive overlay (matching PresentationOverlay)
 * Supports:
 * 1. 16:9 Landscape Full Page (DeshExamQuiz with Top Scorers, Live Chat, Clock, 2x2 Options, Palette, Presenter Camera)
 * 2. 9:16 Vertical (DeshExamQuizVertical for YouTube Shorts, Reels, and Mobile Studio)
 */
export default function StudioPlayer({
  questions,
  test,
  theme,
  recordingQuality,
  onClose,
}: StudioPlayerProps) {
  const [mounted, setMounted] = useState(false);

  // Fallback to high-quality default questions if empty
  const activeQuestions =
    questions && questions.length > 0 ? questions : DEFAULT_STUDIO_QUESTIONS;

  const total = activeQuestions.length;
  // Start directly in 'questions' stage for instant quiz playback
  const p = useStudioPlayer(total, "questions");
  const rec = useStudioRecording(test.title, recordingQuality);
  const q = activeQuestions[p.index];
  const { stage, next, prev } = p;

  // Player layout mode: default to 'widescreen' (16:9 full page)
  const [playerMode, setPlayerMode] = useState<"widescreen" | "vertical">("widescreen");

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (stage !== "questions") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [stage, next, prev, onClose]);

  if (!mounted) return null;

  const content = (
    <div className="fixed inset-0 z-[99999] w-screen h-screen overflow-hidden bg-black text-white select-none">
      {stage === "launch" && (
        <LaunchScreen
          test={test}
          questionCount={total}
          onStart={p.start}
          recording={<RecordingButton rec={rec} />}
        />
      )}

      {stage === "questions" && q && (
        playerMode === "vertical" ? (
          <DeshExamQuizVerticalPlayer
            question={q}
            index={p.index}
            total={total}
            test={test}
            selected={p.selected}
            answers={p.answers}
            onPick={(key, isCorrect) => p.pick(p.index, key, isCorrect)}
            onNext={p.next}
            onPrev={p.prev}
            onJump={p.goTo}
            onRetry={p.retryCurrent}
            onClose={onClose}
            playerMode={playerMode}
            onToggleMode={setPlayerMode}
            recordingButton={<RecordingButton rec={rec} />}
          />
        ) : (
          <DeshExamQuizLandscapePlayer
            question={q}
            index={p.index}
            total={total}
            test={test}
            selected={p.selected}
            answers={p.answers}
            onPick={(key, isCorrect) => p.pick(p.index, key, isCorrect)}
            onNext={p.next}
            onPrev={p.prev}
            onJump={p.goTo}
            onRetry={p.retryCurrent}
            onClose={onClose}
            playerMode={playerMode}
            onToggleMode={setPlayerMode}
            recordingButton={<RecordingButton rec={rec} />}
          />
        )
      )}

      {stage === "end" && (
        <EndScreen
          correct={p.correct}
          wrong={p.wrong}
          skipped={p.skipped}
          total={total}
          accuracy={p.accuracy}
          totalMarks={test.totalMarks}
          test={test}
          onRetake={p.retake}
          onClose={onClose}
        />
      )}
    </div>
  );

  return createPortal(content, document.body);
}

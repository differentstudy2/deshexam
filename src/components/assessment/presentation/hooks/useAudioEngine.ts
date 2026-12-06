"use client";

import React, { useState, useCallback, useRef } from "react";
import canvasConfetti from "canvas-confetti";
import { CELEBRATION_PRAISES } from "../data/celebrationData";

export function useAudioEngine({
  winAudioRef,
  wowAudioRef,
}: {
  winAudioRef: React.RefObject<HTMLAudioElement | null>;
  wowAudioRef: React.RefObject<HTMLAudioElement | null>;
}) {
  const [showCelebration, setShowCelebration] = useState(false);
  const [isCelebrationEnabled, setIsCelebrationEnabled] = useState(true);
  const [isCelebrationSoundEnabled, setIsCelebrationSoundEnabled] =
    useState(true);
  const [celebrationDuration, setCelebrationDuration] = useState(5);
  const [isAutoChangeQuestion, setIsAutoChangeQuestion] = useState(true);
  const [autoChangeDelay, setAutoChangeDelay] = useState(5);
  const [currentPraise, setCurrentPraise] = useState(CELEBRATION_PRAISES[0]);
  const praiseIdxRef = useRef(0);

  const triggerCelebration = useCallback(
    (consecutiveCount: number) => {
      if (!isCelebrationEnabled) return;
      // Only show celebration card every 10 consecutive correct answers
      if (consecutiveCount === 0 || consecutiveCount % 10 !== 0) return;

      const nextPraise =
        CELEBRATION_PRAISES[praiseIdxRef.current % CELEBRATION_PRAISES.length];
      praiseIdxRef.current += 1;
      setCurrentPraise(nextPraise);

      setShowCelebration(true);

      // --- Realistic Fireworks with canvas-confetti ---
      const duration = 5 * 1000;
      const animationEnd = Date.now() + duration;
      const defaults = {
        startVelocity: 30,
        spread: 360,
        ticks: 60,
        zIndex: 99999,
      };

      function randomInRange(min: number, max: number) {
        return Math.random() * (max - min) + min;
      }

      const interval: any = setInterval(function () {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        // Fire from two sides of the screen
        canvasConfetti(
          Object.assign({}, defaults, {
            particleCount,
            origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
          }),
        );
        canvasConfetti(
          Object.assign({}, defaults, {
            particleCount,
            origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
          }),
        );
      }, 250);
      // ------------------------------------------------

      if (isCelebrationSoundEnabled) {
        if (winAudioRef.current) {
          winAudioRef.current.currentTime = 0;
          winAudioRef.current.play().catch(console.warn);
        } else if (wowAudioRef.current) {
          wowAudioRef.current.currentTime = 0;
          wowAudioRef.current.play().catch(console.warn);
        }
      }

      setTimeout(() => {
        setShowCelebration(false);
      }, celebrationDuration * 1000);
    },
    [isCelebrationEnabled, isCelebrationSoundEnabled, celebrationDuration],
  );

  return {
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
  };
}

"use client";

import { useRef, useEffect } from "react";
import { fetchCloudTTS, CLOUD_VOICES } from "../../../../utils/cloudTTS";
import { getOptionLabel, toBanglaNumber, bnOptionsMap } from "../data/localeMaps";
import { clearWordHighlight, highlightWordInElement } from "../utils/highlightWord";

export function useTTSEngine({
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
}: any) {
  const handleReadAloud = (forcePlay = false) => {
    if (!("speechSynthesis" in window)) return;

    if (isSpeaking && !forcePlay) {
      window.speechSynthesis.cancel();
      if (cloudAudioRef.current) {
        cloudAudioRef.current.pause();
        cloudAudioRef.current = null;
      }
      setIsSpeaking(false);
      setActiveTTSBlock(null);
      clearWordHighlight();
      return;
    }

    const q = questions[currentSlide];
    if (!q) return;

    // Clean up markdown before reading
    const cleanMarkdown = (text: string) =>
      text.replace(/[*_#]/g, "").replace(/\[(.*?)\]\(.*?\)/g, "$1");

    // Build text based on ttsReadParts setting
    let textToRead = "";
    if (ttsReadParts === "both" || ttsReadParts === "question") {
      textToRead = cleanMarkdown(q.questionText) + ". ";
    }

    // Collect valid option keys once (used for both textToRead and cursor segments)
    const optionKeys = ["a", "b", "c", "d", "e"].filter(
      (k) => q.options && q.options[k as keyof typeof q.options],
    );
    if (ttsReadParts === "both" || ttsReadParts === "options") {
      optionKeys.forEach((key) => {
        const optText = q.options![key as keyof typeof q.options];
        if (optText) {
          const optLabel = getOptionLabel(key, uiLang);
          textToRead += ttsReadOptionLabels
            ? `${optLabel}: ${cleanMarkdown(optText)}. `
            : `${cleanMarkdown(optText)}. `;
        }
      });
    }

    const currentSlideLocal = currentSlide;

    // Build char-offset → DOM element segment map for reading cursor
    // Segment lengths MUST exactly match the text added to textToRead above
    const qText = cleanMarkdown(q.questionText) + ". ";
    const segments: {
      startChar: number;
      endChar: number;
      elementId: string | "question";
    }[] = [];
    let cursorPos = 0;
    if (ttsReadParts === "both" || ttsReadParts === "question") {
      segments.push({
        startChar: 0,
        endChar: qText.length,
        elementId: "question",
      });
      cursorPos = qText.length;
    }
    if (ttsReadParts === "both" || ttsReadParts === "options") {
      optionKeys.forEach((key) => {
        const optText = q.options![key as keyof typeof q.options];
        if (optText) {
          const label = getOptionLabel(key, uiLang);
          // Use same format as textToRead to keep char offsets in sync
          const segText = ttsReadOptionLabels
            ? `${label}: ${cleanMarkdown(optText)}. `
            : `${cleanMarkdown(optText)}. `;
          const segLen = segText.length;
          segments.push({
            startChar: cursorPos,
            endChar: cursorPos + segLen,
            elementId: `option-card-${key}`,
          });
          cursorPos += segLen;
        }
      });
    }

    // Wavy cursor animation helper: position synced with speech charIndex
    let wavePhase = 0;
    const animateCursorToElement = (
      elId: string | "question",
      charIdx: number,
      seg: { startChar: number; endChar: number },
    ) => {
      let el: HTMLElement | null = null;
      if (elId === "question") {
        el = document.querySelector(
          '[data-read-cursor-target="question"]',
        ) as HTMLElement | null;
      } else {
        el = document.getElementById(elId);
      }
      if (!el) return;

      const rect = el.getBoundingClientRect();
      // Normalize wave increment by ttsRate so cursor speed matches speech speed
      wavePhase += 1 / Math.max(0.5, ttsRate);

      // Relative progress within this segment (0 → 1) matches speech position
      const segLen = Math.max(1, seg.endChar - seg.startChar);
      const relProgress = Math.min(1, (charIdx - seg.startChar) / segLen);
      const waveX = rect.left + 24 + relProgress * Math.max(0, rect.width - 48);
      // Sinusoidal frequency also normalized so wave looks consistent at any speed
      const waveY =
        rect.bottom +
        8 +
        Math.sin(wavePhase * (1.4 / Math.max(0.5, ttsRate))) * 4;

      setVirtualCursor({
        visible: false,
        x: waveX,
        y: waveY,
        isClicking: false,
      });
    };

    const speakText = async (
      text: string,
      isCorrectAnswer: boolean,
      onEndCallback: () => void,
    ) => {
      if (ttsProvider !== "browser") {
        setIsCloudTTSLoading(true);
        try {
          let finalVoiceURI = ttsVoiceURI;
          const validCloudVoices =
            CLOUD_VOICES[ttsProvider as keyof typeof CLOUD_VOICES];
          if (
            validCloudVoices &&
            !validCloudVoices.some((v: any) => v.id === finalVoiceURI)
          ) {
            finalVoiceURI = validCloudVoices[0].id;
          }

          const audioDataUrl = await fetchCloudTTS(
            ttsProvider,
            text,
            finalVoiceURI,
            ttsRate,
            elevenLabsModel,
          );

          if (currentSlideLocal !== currentSlide) return;

          const audio = new Audio(audioDataUrl);
          cloudAudioRef.current = audio;
          let interval: any;

          audio.onloadedmetadata = () => {
            setTtsDuration((audio.duration || 2.5) * 0.25);
            setIsSpeaking(true);
            setIsCloudTTSLoading(false);
            const totalChars = isCorrectAnswer
              ? text.length
              : segments[segments.length - 1].endChar;

            interval = setInterval(() => {
              if (
                !cloudAudioRef.current ||
                cloudAudioRef.current.paused ||
                cloudAudioRef.current.ended
              ) {
                clearInterval(interval);
                return;
              }
              if (!isCorrectAnswer) {
                const progress =
                  cloudAudioRef.current.currentTime /
                  (cloudAudioRef.current.duration || 1);
                const currentTargetChar = Math.floor(progress * totalChars);
                const seg = segments.find(
                  (s) =>
                    currentTargetChar >= s.startChar &&
                    currentTargetChar < s.endChar,
                );
                if (seg) {
                  setActiveTTSBlock(seg.elementId);
                  animateCursorToElement(seg.elementId, currentTargetChar, seg);
                }
              }
            }, 100);
          };

          audio.onended = () => {
            if (interval) clearInterval(interval);
            onEndCallback();
          };

          audio.play().catch((e) => {
            setIsCloudTTSLoading(false);
            console.error("Audio play error", e);
            onEndCallback();
          });
        } catch (e) {
          console.error("Cloud TTS Error:", e);
          setIsCloudTTSLoading(false);
          alert(
            "Cloud TTS failed: " +
            (e as Error).message +
            ". Switching to Browser Native.",
          );
          setTtsProvider("browser");
          setIsSpeaking(false);
        }
      } else {
        const utt = new SpeechSynthesisUtterance(text);
        utt.lang = uiLang === "bn" ? "bn-BD" : "en-US";
        if (ttsVoiceURI) {
          if (ttsVoiceURI.endsWith("-network")) {
            utt.lang = ttsVoiceURI.replace("-network", "");
          } else {
            const selectedVoice = availableVoices.find(
              (v: any) => v.voiceURI === ttsVoiceURI,
            );
            if (selectedVoice) utt.voice = selectedVoice;
          }
        }
        utt.rate = ttsRate;
        utt.volume = ttsVolume;
        utt.pitch = ttsPitch;

        if (!isCorrectAnswer) {
          utt.onboundary = (event: SpeechSynthesisEvent) => {
            if (event.name !== "word") return;
            const charIdx = event.charIndex;
            // Buffer of 2 chars: option segments only activate once charIdx is
            // clearly inside them — prevents the last question word-boundary
            // from prematurely highlighting the first option card.
            const seg = segments.find((s) => {
              const buffer = s.elementId === "question" ? 0 : 2;
              return charIdx >= s.startChar + buffer && charIdx < s.endChar;
            });
            if (seg) {
              setActiveTTSBlock(seg.elementId);
              const wordRect = highlightWordInElement(
                seg.elementId,
                charIdx,
                seg.startChar,
              );
              if (wordRect) {
                wavePhase += 1;
                const waveX = wordRect.left + wordRect.width / 2;
                const waveY =
                  wordRect.bottom + 6 + Math.sin(wavePhase * 1.4) * 4;
                setVirtualCursor({
                  visible: false,
                  x: waveX,
                  y: waveY,
                  isClicking: false,
                });
              } else {
                animateCursorToElement(seg.elementId, charIdx, seg);
              }
            }
          };
        }
        utt.onstart = () => {
          setTtsDuration((textToRead.length / (12 * ttsRate) || 2.5) * 0.25);
          setIsSpeaking(true);
        };
        utt.onend = onEndCallback;
        utt.onerror = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utt);
      }
    };

    speakText(textToRead, false, () => {
      setActiveTTSBlock(null);
      clearWordHighlight();
      setVirtualCursor({ visible: false, x: 0, y: 0, isClicking: false });

      if (
        isAutoPlayRef.current &&
        stepRef.current === 0 &&
        q.correctAnswer &&
        ttsReadCorrectAnswer
      ) {
        const correctKey = q.correctAnswer.toLowerCase().trim();
        const allOptKeys = ["a", "b", "c", "d", "e"].filter(
          (k) => q.options && q.options[k as keyof typeof q.options],
        );
        const validKey = allOptKeys.find((k) => correctKey.includes(k));

        const triggerReveal = () => {
          if (validKey) {
            const isBangla = uiLang === "bn";
            const correctOptText = cleanMarkdown(
              q.options![validKey as keyof typeof q.options] || "",
            );
            const correctText = isBangla
              ? `সঠিক উত্তর: ${bnOptionsMap[validKey]}, ${correctOptText}`
              : `Correct Answer is: ${validKey.toUpperCase()}, ${correctOptText}`;

            speakText(correctText, true, () => {
              triggerHumanClick(validKey, () => {
                setIsSpeaking(false);
                setTimeout(() => {
                  if (isAutoPlayRef.current) {
                    nextStepRef.current?.();
                  }
                }, 1500);
              });
            });
          } else {
            setIsSpeaking(false);
          }
        };

        if (isYoutubeMode) {
          setCurrentYoutubeTimer(youtubeTimerDuration);
          let timeLeft = youtubeTimerDuration;

          if (youtubeTimerRef.current) clearInterval(youtubeTimerRef.current);

          youtubeTimerRef.current = setInterval(() => {
            timeLeft -= 1;
            setCurrentYoutubeTimer(timeLeft);

            if (timeLeft <= 0) {
              if (youtubeTimerRef.current) clearInterval(youtubeTimerRef.current);
              setCurrentYoutubeTimer(null);
              triggerReveal();
            }
          }, 1000);
        } else {
          triggerReveal();
        }
      } else {
        setIsSpeaking(false);
      }
    });
  };

  const handleReadAloudRef = useRef(handleReadAloud);
  useEffect(() => {
    handleReadAloudRef.current = handleReadAloud;
  });


  return {
    handleReadAloud,
    handleReadAloudRef,
  };
}

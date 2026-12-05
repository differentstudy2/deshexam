import { normalizeOptions, isCorrectOption } from "@/components/studio/player/questions";
import { fetchCloudTTS } from "@/utils/cloudTTS";
import { toBn } from "@/lib/wb-board";
import type { ExportConfig, ExportProgress, TimelineSegment } from "./types";

export const EXPORT_SAMPLE_RATE = 44100;

function cleanForTts(raw?: string): string {
  if (!raw) return "";
  return String(raw)
    .replace(/!\[.*?\]\(.*?\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_`#>~]/g, "")
    .replace(/\$\$?/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

async function fetchDecodeAudio(
  url: string,
  decodeCtx: BaseAudioContext,
): Promise<AudioBuffer | null> {
  if (!url) return null;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const ab = await res.arrayBuffer();
    return await decodeCtx.decodeAudioData(ab.slice(0));
  } catch {
    return null;
  }
}

async function decodeFileAudio(
  file: File,
  decodeCtx: BaseAudioContext,
): Promise<AudioBuffer | null> {
  try {
    const ab = await file.arrayBuffer();
    return await decodeCtx.decodeAudioData(ab.slice(0));
  } catch {
    return null;
  }
}

function scheduleOneShot(
  ctx: OfflineAudioContext,
  buffer: AudioBuffer | null | undefined,
  whenSec: number,
  volume = 1,
  maxDurSec?: number,
  loop = false,
) {
  if (!buffer || whenSec < 0) return;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = loop;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(Math.max(0, volume), whenSec);
  src.connect(gain);
  gain.connect(ctx.destination);
  src.start(whenSec);
  if (maxDurSec !== undefined && maxDurSec > 0) {
    src.stop(whenSec + maxDurSec);
  } else if (!loop) {
    src.stop(whenSec + buffer.duration);
  }
}

export async function buildTimelineAndMixedAudio(params: {
  questions: any[];
  config: ExportConfig;
  onProgress?: (p: ExportProgress) => void;
  signal?: AbortSignal;
}): Promise<{
  segments: TimelineSegment[];
  totalDurationSec: number;
  audioBuffer: AudioBuffer;
}> {
  const { questions, config, onProgress, signal } = params;
  const decodeCtx = new OfflineAudioContext(2, 1, EXPORT_SAMPLE_RATE);

  const selectedQuestions = questions.slice(
    0,
    Math.max(1, Math.min(questions.length, config.maxQuestions || questions.length)),
  );

  // 1. Optional Cloud TTS generation per question & answer
  const qAudios: (AudioBuffer | null)[] = new Array(selectedQuestions.length).fill(null);
  const aAudios: (AudioBuffer | null)[] = new Array(selectedQuestions.length).fill(null);

  if (config.audioMode === "cloud_tts") {
    const bnLetters = ["ক", "খ", "গ", "ঘ", "ঙ", "চ"];
    const enLetters = ["A", "B", "C", "D", "E", "F"];

    for (let i = 0; i < selectedQuestions.length; i++) {
      if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
      const q = selectedQuestions[i];
      onProgress?.({
        phase: "tts",
        percent: Math.round(((i + 0.2) / selectedQuestions.length) * 25),
        message: `AI ভয়েসওভার তৈরি হচ্ছে (${i + 1}/${selectedQuestions.length})...`,
      });

      const opts = normalizeOptions(q);
      const qClean = cleanForTts(q?.question || q?.title);
      const optRead = opts
        .map((o, idx) => {
          const ltr = config.uiLang === "bn" ? bnLetters[idx] || String(idx + 1) : enLetters[idx] || o.key;
          return config.uiLang === "bn"
            ? `অপশন ${ltr}: ${cleanForTts(o.text)}`
            : `Option ${ltr}: ${cleanForTts(o.text)}`;
        })
        .join("। ");

      const qText =
        config.uiLang === "bn"
          ? `প্রশ্ন ${toBn(i + 1)}। ${qClean}। ${optRead}`
          : `Question ${i + 1}. ${qClean}. ${optRead}`;

      const correctOpt = opts.find((o) => isCorrectOption(q, o.key));
      const correctIdx = opts.findIndex((o) => isCorrectOption(q, o.key));
      const correctLtr =
        correctIdx >= 0
          ? config.uiLang === "bn"
            ? bnLetters[correctIdx] || String(correctIdx + 1)
            : enLetters[correctIdx] || correctOpt?.key
          : "";
      const expClean =
        config.includeExplanation && q?.explanation
          ? cleanForTts(q.explanation).slice(0, 260)
          : "";

      const aText =
        config.uiLang === "bn"
          ? `সঠিক উত্তর হলো ${correctLtr ? `অপশন ${correctLtr}, ` : ""}${cleanForTts(correctOpt?.text)}${expClean ? `। ব্যাখ্যা: ${expClean}` : ""}`
          : `The correct answer is ${correctLtr ? `Option ${correctLtr}, ` : ""}${cleanForTts(correctOpt?.text)}${expClean ? `. ${expClean}` : ""}`;

      try {
        const dataUrl = await fetchCloudTTS(
          config.ttsProvider,
          qText,
          config.ttsVoiceId,
          config.ttsRate,
        );
        qAudios[i] = await fetchDecodeAudio(dataUrl, decodeCtx);
      } catch {
        qAudios[i] = null;
      }

      if (signal?.aborted) throw new DOMException("Aborted", "AbortError");

      try {
        const ansUrl = await fetchCloudTTS(
          config.ttsProvider,
          aText,
          config.ttsVoiceId,
          config.ttsRate,
        );
        aAudios[i] = await fetchDecodeAudio(ansUrl, decodeCtx);
      } catch {
        aAudios[i] = null;
      }
    }
  }

  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");

  // 2. Build timeline segments
  const segments: TimelineSegment[] = [];
  let cursor = 0;

  if (config.includeIntro && config.introDurationSec > 0) {
    segments.push({
      kind: "intro",
      startSec: cursor,
      durationSec: config.introDurationSec,
      readEndRel: 0,
      countdownEndRel: 0,
      revealEndRel: config.introDurationSec,
    });
    cursor += config.introDurationSec;
  }

  for (let i = 0; i < selectedQuestions.length; i++) {
    const qBuf = qAudios[i];
    const aBuf = aAudios[i];
    const readDur = Math.max(config.questionReadSec, qBuf ? qBuf.duration + 0.35 : 0);
    const countdownDur = Math.max(1, config.countdownSec);
    const revealDur = Math.max(config.revealSec, aBuf ? aBuf.duration + 0.45 : 0);
    const totalSegDur = readDur + countdownDur + revealDur;

    segments.push({
      kind: "question",
      qIndex: i,
      startSec: cursor,
      durationSec: totalSegDur,
      readEndRel: readDur,
      countdownEndRel: readDur + countdownDur,
      revealEndRel: totalSegDur,
      questionAudio: qBuf,
      answerAudio: aBuf,
    });
    cursor += totalSegDur;
  }

  if (config.includeOutro && config.outroDurationSec > 0) {
    segments.push({
      kind: "outro",
      startSec: cursor,
      durationSec: config.outroDurationSec,
      readEndRel: 0,
      countdownEndRel: 0,
      revealEndRel: config.outroDurationSec,
    });
    cursor += config.outroDurationSec;
  }

  const totalDurationSec = Math.max(1, cursor);

  onProgress?.({
    phase: "audio",
    percent: config.audioMode === "cloud_tts" ? 28 : 12,
    message: "ব্যাকগ্রাউন্ড মিউজিক ও SFX মিক্স করা হচ্ছে...",
  });

  // 3. Load SFX, Music & Custom Audio in parallel
  const [musicBuffer, customBuffer, swooshBuf, tickBuf, correctBuf, winBuf] = await Promise.all([
    fetchDecodeAudio(config.musicTrackUrl, decodeCtx),
    config.audioMode === "custom_audio" && config.customAudioFile
      ? decodeFileAudio(config.customAudioFile, decodeCtx)
      : Promise.resolve(null),
    fetchDecodeAudio("/audio/SFX/swoosh-026.mp3", decodeCtx),
    fetchDecodeAudio("/audio/SFX/Clock-Ticking-Sound-Effect.mp3", decodeCtx),
    fetchDecodeAudio("/audio/correct.wav", decodeCtx),
    fetchDecodeAudio("/audio/win.mp3", decodeCtx),
  ]);

  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");

  // 4. Offline mix
  const totalSamples = Math.max(EXPORT_SAMPLE_RATE, Math.ceil(totalDurationSec * EXPORT_SAMPLE_RATE));
  const offline = new OfflineAudioContext(2, totalSamples, EXPORT_SAMPLE_RATE);

  const duckWindows: { start: number; end: number }[] = [];

  for (const seg of segments) {
    if (seg.kind === "intro") {
      scheduleOneShot(offline, swooshBuf, seg.startSec + 0.08, 0.35);
    } else if (seg.kind === "question") {
      scheduleOneShot(offline, swooshBuf, seg.startSec, 0.32);

      if (seg.questionAudio) {
        const qStart = seg.startSec + 0.2;
        scheduleOneShot(offline, seg.questionAudio, qStart, 1.0);
        duckWindows.push({ start: qStart, end: qStart + seg.questionAudio.duration });
      }

      const cdStart = seg.startSec + seg.readEndRel;
      const cdDur = seg.countdownEndRel - seg.readEndRel;
      if (tickBuf && cdDur > 0.2) {
        scheduleOneShot(offline, tickBuf, cdStart, 0.45, cdDur, tickBuf.duration < cdDur);
      }

      const revStart = seg.startSec + seg.countdownEndRel;
      scheduleOneShot(offline, correctBuf, revStart, 0.72);

      if (seg.answerAudio) {
        const aStart = revStart + 0.28;
        scheduleOneShot(offline, seg.answerAudio, aStart, 1.0);
        duckWindows.push({ start: aStart, end: aStart + seg.answerAudio.duration });
      }
    } else if (seg.kind === "outro") {
      scheduleOneShot(offline, winBuf, seg.startSec + 0.1, 0.75, seg.durationSec);
    }
  }

  if (customBuffer) {
    scheduleOneShot(offline, customBuffer, 0, 1.0, totalDurationSec);
  }

  if (musicBuffer && config.musicVolume > 0.01) {
    const src = offline.createBufferSource();
    src.buffer = musicBuffer;
    src.loop = true;

    const gain = offline.createGain();
    const baseVol = Math.min(1, Math.max(0, config.musicVolume));
    const duckVol = customBuffer ? baseVol * 0.28 : baseVol * 0.22;

    if (customBuffer) {
      gain.gain.setValueAtTime(duckVol, 0);
    } else {
      gain.gain.setValueAtTime(baseVol, 0);
      for (const w of duckWindows) {
        const fadeInDuck = Math.max(0, w.start - 0.15);
        const fadeOutDuck = Math.min(totalDurationSec - 0.2, w.end + 0.25);
        gain.gain.setValueAtTime(baseVol, fadeInDuck);
        gain.gain.linearRampToValueAtTime(duckVol, Math.min(totalDurationSec, w.start + 0.08));
        gain.gain.setValueAtTime(duckVol, Math.min(totalDurationSec, w.end));
        gain.gain.linearRampToValueAtTime(baseVol, fadeOutDuck);
      }
    }

    // Smooth fade out at end of video
    const fadeStart = Math.max(0, totalDurationSec - 1.2);
    gain.gain.setValueAtTime(customBuffer ? duckVol : baseVol, fadeStart);
    gain.gain.linearRampToValueAtTime(0.001, totalDurationSec);

    src.connect(gain);
    gain.connect(offline.destination);
    src.start(0);
    src.stop(totalDurationSec);
  }

  const mixedBuffer = await offline.startRendering();
  return {
    segments,
    totalDurationSec,
    audioBuffer: mixedBuffer,
  };
}

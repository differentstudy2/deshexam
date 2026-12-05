import { Muxer, ArrayBufferTarget } from "mp4-muxer";
import {
  preloadLaunchAssets,
  drawLaunchFrame,
  drawQuestionFrame,
  drawResultFrame,
  type LaunchAssets,
} from "./canvasRenderer";
import { buildTimelineAndMixedAudio, EXPORT_SAMPLE_RATE } from "./audioTimeline";
import type { ExportConfig, ExportProgress, TimelineSegment } from "./types";

export interface ExportResult {
  blob: Blob;
  filename: string;
  mimeType: string;
  durationSec: number;
  width: number;
  height: number;
}

export function getExportDimensions(config: ExportConfig): { width: number; height: number } {
  if (config.aspect === "9:16") {
    return config.quality === "1080p"
      ? { width: 1080, height: 1920 }
      : { width: 720, height: 1280 };
  }
  return config.quality === "1080p"
    ? { width: 1920, height: 1080 }
    : { width: 1280, height: 720 };
}

function yieldFrame(ms = 0): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function renderTimelineAtTime(params: {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  timeSec: number;
  segments: TimelineSegment[];
  test: any;
  questions: any[];
  config: ExportConfig;
  assets: LaunchAssets;
}) {
  const { ctx, width, height, timeSec, segments, test, questions, config, assets } = params;

  const seg =
    segments.find((s) => timeSec >= s.startSec && timeSec < s.startSec + s.durationSec) ||
    segments[segments.length - 1];

  if (!seg) return;

  const relSec = Math.max(0, timeSec - seg.startSec);
  const progress = seg.durationSec > 0 ? Math.min(1, relSec / seg.durationSec) : 1;
  const taxonomy = [test?.examName || test?.exam, test?.subject, test?.chapter]
    .filter(Boolean)
    .join(" • ");
  const title = test?.title || "DeshExam Quiz";

  if (seg.kind === "intro") {
    drawLaunchFrame(ctx, width, height, progress, {
      title,
      taxonomy,
      totalQuestions: questions.length,
      durationMin: test?.durationMinutes || test?.duration,
      typeLabel: test?.type || "PRACTICE",
      uiLang: config.uiLang,
      theme: config.theme,
      assets,
    });
  } else if (seg.kind === "question") {
    const idx = seg.qIndex ?? 0;
    const q = questions[idx];
    drawQuestionFrame(ctx, width, height, {
      question: q,
      qIndex: idx,
      total: questions.length,
      testTitle: title,
      taxonomy,
      uiLang: config.uiLang,
      theme: config.theme,
      relSec,
      readEndRel: seg.readEndRel,
      countdownEndRel: seg.countdownEndRel,
      revealEndRel: seg.revealEndRel,
      countdownTotalSec: Math.max(1, config.countdownSec),
      includeExplanation: config.includeExplanation,
      assets,
    });
  } else {
    drawResultFrame(ctx, width, height, progress, {
      title,
      totalQuestions: questions.length,
      uiLang: config.uiLang,
      theme: config.theme,
      assets,
    });
  }
}

async function pickSupportedVideoConfig(width: number, height: number, fps: number, bitrate: number) {
  if (typeof VideoEncoder === "undefined") return null;
  const candidates = [
    "avc1.64002a",
    "avc1.640028",
    "avc1.4d002a",
    "avc1.4d001f",
    "avc1.42E01E",
    "avc1.42001f",
  ];
  for (const codec of candidates) {
    try {
      const cfg: VideoEncoderConfig = {
        codec,
        width,
        height,
        bitrate,
        framerate: fps,
        avc: { format: "avc" },
      };
      const support = await VideoEncoder.isConfigSupported(cfg);
      if (support.supported) {
        return support.config || cfg;
      }
    } catch {
      // try next profile
    }
  }
  return null;
}

async function pickSupportedAudioConfig(sampleRate: number): Promise<AudioEncoderConfig | null> {
  if (typeof AudioEncoder === "undefined") return null;
  const candidates = ["mp4a.40.2", "mp4a.40.5"];
  for (const codec of candidates) {
    try {
      const cfg: AudioEncoderConfig = {
        codec,
        numberOfChannels: 2,
        sampleRate,
        bitrate: 128_000,
      };
      const support = await AudioEncoder.isConfigSupported(cfg);
      if (support.supported) {
        return support.config || cfg;
      }
    } catch {
      // ignore
    }
  }
  return null;
}

function sanitizeFilename(raw: string): string {
  return (
    raw
      .replace(/[\\/:*?"<>|]+/g, "_")
      .replace(/\s+/g, "_")
      .slice(0, 60) || "DeshExam_Quiz"
  );
}

async function fallbackMediaRecorderExport(params: {
  canvas: HTMLCanvasElement;
  previewCanvas?: HTMLCanvasElement | null;
  segments: TimelineSegment[];
  totalDurationSec: number;
  audioBuffer: AudioBuffer;
  test: any;
  questions: any[];
  config: ExportConfig;
  assets: LaunchAssets;
  onProgress?: (p: ExportProgress) => void;
  signal?: AbortSignal;
}): Promise<ExportResult> {
  const { canvas, previewCanvas, segments, totalDurationSec, audioBuffer, test, questions, config, assets, onProgress, signal } =
    params;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context তৈরি করা যায়নি।");

  const mimeCandidates = [
    "video/mp4;codecs=avc1,mp4a.40.2",
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
  ];
  const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || "video/webm";

  const stream = canvas.captureStream(config.fps);
  const actx = new AudioContext({ sampleRate: EXPORT_SAMPLE_RATE });
  const dest = actx.createMediaStreamDestination();
  const src = actx.createBufferSource();
  src.buffer = audioBuffer;
  src.connect(dest);
  dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));

  const recorder = new MediaRecorder(stream, {
    mimeType,
    videoBitsPerSecond: config.quality === "1080p" ? 6_000_000 : 3_500_000,
  });

  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  return await new Promise<ExportResult>((resolve, reject) => {
    let cancelled = false;
    const stopAll = () => {
      try {
        src.stop();
      } catch {}
      try {
        if (recorder.state !== "inactive") recorder.stop();
      } catch {}
      try {
        actx.close();
      } catch {}
    };

    const onAbort = () => {
      cancelled = true;
      stopAll();
      reject(new DOMException("Aborted", "AbortError"));
    };
    signal?.addEventListener("abort", onAbort, { once: true });

    recorder.onstop = () => {
      signal?.removeEventListener("abort", onAbort);
      if (cancelled) return;
      const ext = mimeType.includes("mp4") ? "mp4" : "webm";
      const blob = new Blob(chunks, { type: mimeType });
      resolve({
        blob,
        filename: `${sanitizeFilename(test?.title || "DeshExam")}_${config.aspect.replace(":", "x")}.${ext}`,
        mimeType,
        durationSec: totalDurationSec,
        width: canvas.width,
        height: canvas.height,
      });
    };

    recorder.onerror = (ev) => {
      signal?.removeEventListener("abort", onAbort);
      stopAll();
      reject(new Error("MediaRecorder fallback error: " + String((ev as any)?.error?.message || "Unknown")));
    };

    const startWall = performance.now();
    recorder.start(250);
    src.start(0);

    const drawLoop = () => {
      if (cancelled) return;
      const elapsed = (performance.now() - startWall) / 1000;
      if (elapsed >= totalDurationSec) {
        stopAll();
        return;
      }
      renderTimelineAtTime({
        ctx,
        width: canvas.width,
        height: canvas.height,
        timeSec: elapsed,
        segments,
        test,
        questions,
        config,
        assets,
      });
      if (previewCanvas) {
        const pctx = previewCanvas.getContext("2d");
        pctx?.drawImage(canvas, 0, 0, previewCanvas.width, previewCanvas.height);
      }
      onProgress?.({
        phase: "rendering",
        percent: Math.min(97, 30 + Math.round((elapsed / totalDurationSec) * 67)),
        message: `ভিডিও রেকর্ড হচ্ছে (Fallback Mode): ${elapsed.toFixed(1)}s / ${totalDurationSec.toFixed(1)}s`,
      });
      requestAnimationFrame(drawLoop);
    };

    requestAnimationFrame(drawLoop);
  });
}

export async function exportQuizMp4Video(params: {
  test: any;
  questions: any[];
  config: ExportConfig;
  previewCanvas?: HTMLCanvasElement | null;
  onProgress?: (p: ExportProgress) => void;
  signal?: AbortSignal;
}): Promise<ExportResult> {
  const { test, questions, config, previewCanvas, onProgress, signal } = params;

  onProgress?.({
    phase: "preparing",
    percent: 3,
    message: "ফন্ট ও স্টুডিও অ্যাসেট লোড হচ্ছে...",
  });

  if (typeof document !== "undefined" && (document as any).fonts?.ready) {
    try {
      await (document as any).fonts.ready;
    } catch {
      // continue even if font readiness check throws
    }
  }

  const [assets] = await Promise.all([preloadLaunchAssets()]);
  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");

  const activeQuestions = questions.slice(
    0,
    Math.max(1, Math.min(questions.length, config.maxQuestions || questions.length)),
  );

  // Build timeline + offline mixed audio
  const { segments, totalDurationSec, audioBuffer } = await buildTimelineAndMixedAudio({
    questions: activeQuestions,
    config,
    onProgress,
    signal,
  });

  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");

  const { width, height } = getExportDimensions(config);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) throw new Error("2D Canvas context পাওয়া যায়নি।");

  const bitrate = config.quality === "1080p" ? 6_500_000 : 3_800_000;
  const videoConfig = await pickSupportedVideoConfig(width, height, config.fps, bitrate);

  // If browser lacks WebCodecs VideoEncoder (e.g. older Safari/Firefox), use fallback MediaRecorder
  if (!videoConfig) {
    return fallbackMediaRecorderExport({
      canvas,
      previewCanvas,
      segments,
      totalDurationSec,
      audioBuffer,
      test,
      questions: activeQuestions,
      config,
      assets,
      onProgress,
      signal,
    });
  }

  const audioConfig = await pickSupportedAudioConfig(audioBuffer.sampleRate);
  let encoderError: Error | null = null;

  const target = new ArrayBufferTarget();
  const muxer = new Muxer({
    target,
    video: {
      codec: "avc",
      width,
      height,
      frameRate: config.fps,
    },
    audio: audioConfig
      ? {
          codec: "aac",
          numberOfChannels: 2,
          sampleRate: audioBuffer.sampleRate,
        }
      : undefined,
    fastStart: "in-memory",
    firstTimestampBehavior: "offset",
  });

  const videoEncoder = new VideoEncoder({
    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
    error: (err) => {
      encoderError = err instanceof Error ? err : new Error(String(err));
    },
  });
  videoEncoder.configure(videoConfig);

  let audioEncoder: AudioEncoder | null = null;
  if (audioConfig) {
    audioEncoder = new AudioEncoder({
      output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
      error: (err) => {
        encoderError = err instanceof Error ? err : new Error(String(err));
      },
    });
    audioEncoder.configure(audioConfig);
  }

  // 1. Encode all audio chunks cleanly
  if (audioEncoder && typeof AudioData !== "undefined") {
    onProgress?.({
      phase: "audio",
      percent: 32,
      message: "AAC অডিও এনকোড হচ্ছে...",
    });

    const sr = audioBuffer.sampleRate;
    const totalSamples = audioBuffer.length;
    const ch0 = audioBuffer.getChannelData(0);
    const ch1 = audioBuffer.numberOfChannels > 1 ? audioBuffer.getChannelData(1) : ch0;
    const chunkSize = 4096;

    for (let offset = 0; offset < totalSamples; offset += chunkSize) {
      if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
      if (encoderError) throw encoderError;

      const frames = Math.min(chunkSize, totalSamples - offset);
      const planar = new Float32Array(frames * 2);
      planar.set(ch0.subarray(offset, offset + frames), 0);
      planar.set(ch1.subarray(offset, offset + frames), frames);

      const audioData = new AudioData({
        format: "f32-planar",
        sampleRate: sr,
        numberOfFrames: frames,
        numberOfChannels: 2,
        timestamp: Math.round((offset / sr) * 1_000_000),
        data: planar,
      });

      while (audioEncoder.encodeQueueSize > 16) {
        if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
        await yieldFrame(5);
      }

      audioEncoder.encode(audioData);
      audioData.close();
    }

    await audioEncoder.flush();
    audioEncoder.close();
  }

  // 2. Render and encode every video frame faster-than-realtime
  const totalFrames = Math.max(1, Math.ceil(totalDurationSec * config.fps));
  const frameDurationUs = Math.round(1_000_000 / config.fps);
  const keyFrameInterval = config.fps * 2;

  for (let frameIdx = 0; frameIdx < totalFrames; frameIdx++) {
    if (signal?.aborted) {
      try {
        videoEncoder.close();
      } catch {}
      throw new DOMException("Aborted", "AbortError");
    }
    if (encoderError) throw encoderError;

    const timeSec = frameIdx / config.fps;
    renderTimelineAtTime({
      ctx,
      width,
      height,
      timeSec,
      segments,
      test,
      questions: activeQuestions,
      config,
      assets,
    });

    if (previewCanvas && frameIdx % 6 === 0) {
      const pctx = previewCanvas.getContext("2d");
      pctx?.drawImage(canvas, 0, 0, previewCanvas.width, previewCanvas.height);
    }

    while (videoEncoder.encodeQueueSize > 8) {
      if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
      await yieldFrame(6);
    }

    const timestampUs = Math.round((frameIdx / config.fps) * 1_000_000);
    const frame = new VideoFrame(canvas, {
      timestamp: timestampUs,
      duration: frameDurationUs,
    });

    videoEncoder.encode(frame, { keyFrame: frameIdx % keyFrameInterval === 0 });
    frame.close();

    if (frameIdx % 4 === 0 || frameIdx === totalFrames - 1) {
      const pct = 35 + Math.round(((frameIdx + 1) / totalFrames) * 60);
      onProgress?.({
        phase: "rendering",
        percent: Math.min(95, pct),
        currentFrame: frameIdx + 1,
        totalFrames,
        message: `ফ্রেম রেন্ডার ও H.264 এনকোড হচ্ছে: ${frameIdx + 1} / ${totalFrames}`,
      });
      await yieldFrame(0);
    }
  }

  onProgress?.({
    phase: "muxing",
    percent: 97,
    currentFrame: totalFrames,
    totalFrames,
    message: "MP4 ফাইল ফাইনাল প্যাকিং হচ্ছে...",
  });

  await videoEncoder.flush();
  videoEncoder.close();
  if (encoderError) throw encoderError;

  muxer.finalize();

  const blob = new Blob([target.buffer], { type: "video/mp4" });
  const aspectTag = config.aspect === "9:16" ? "Shorts_9x16" : "YouTube_16x9";
  const filename = `${sanitizeFilename(test?.title || "DeshExam")}_${aspectTag}_${config.quality}.mp4`;

  onProgress?.({
    phase: "done",
    percent: 100,
    currentFrame: totalFrames,
    totalFrames,
    message: "MP4 ভিডিও তৈরি সম্পন্ন!",
  });

  return {
    blob,
    filename,
    mimeType: "video/mp4",
    durationSec: totalDurationSec,
    width,
    height,
  };
}

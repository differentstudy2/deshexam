"use client";

import React, { useState, useEffect, useRef } from "react";

export function useVideoRecorder({
  chapterName,
  classLine,
  topicName,
  isAutoPlayRef,
}: {
  chapterName?: string;
  classLine: string;
  topicName?: string;
  isAutoPlayRef: React.MutableRefObject<boolean>;
}) {
  // --- Screen Recording State ---
  const [isRecording, setIsRecording] = useState(false);
  const [isRecordingPaused, setIsRecordingPaused] = useState(false);
  const [recordingQuality, setRecordingQuality] = useState<
    "standard" | "high" | "ultra" | "4k"
  >("4k");

  // --- Webcam PIP State ---
  const [isWebcamActive, setIsWebcamActive] = useState(false);
  const [webcamShape, setWebcamShape] = useState<"circle" | "square">("circle");
  const webcamVideoRef = useRef<HTMLVideoElement>(null);
  const webcamStreamRef = useRef<MediaStream | null>(null);

  const toggleWebcam = async () => {
    if (isWebcamActive) {
      // Stop webcam
      if (webcamStreamRef.current) {
        webcamStreamRef.current.getTracks().forEach((track) => track.stop());
        webcamStreamRef.current = null;
      }
      if (webcamVideoRef.current) {
        webcamVideoRef.current.srcObject = null;
      }
      setIsWebcamActive(false);
    } else {
      // Start webcam
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        alert(
          "ক্যামেরা অ্যাক্সেস করা যাচ্ছে না। অনুগ্রহ করে ব্রাউজারে http://localhost:9002 (অথবা HTTPS) লিংক ব্যবহার করুন।",
        );
        return;
      }
      try {
        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              width: { ideal: 1280 },
              height: { ideal: 720 },
              facingMode: "user",
            },
            audio: false,
          });
        } catch {
          // Fallback to basic camera constraint for desktop/USB/virtual webcams
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          });
        }
        webcamStreamRef.current = stream;
        setIsWebcamActive(true);
      } catch (err: any) {
        console.error("Error accessing webcam:", err);
        const name = err?.name || "";
        if (name === "NotAllowedError" || name === "PermissionDeniedError") {
          alert(
            "ব্রাউজার থেকে ক্যামেরার পারমিশন ব্লক করা আছে। অ্যাড্রেস বারের বাঁদিকে Camera/Lock আইকনে ক্লিক করে Camera Allow করুন।",
          );
        } else if (name === "NotReadableError" || name === "TrackStartError") {
          alert(
            "ক্যামেরাটি অন্য কোনো অ্যাপ (যেমন OBS, Zoom বা অন্য ট্যাব) ব্যবহার করছে। সেটি বন্ধ করে আবার চেষ্টা করুন।",
          );
        } else if (name === "NotFoundError" || name === "DevicesNotFoundError") {
          alert("কোনো ওয়েবক্যাম/ক্যামেরা খুঁজে পাওয়া যায়নি। ক্যামেরা কানেক্ট আছে কিনা চেক করুন।");
        } else {
          alert(`ক্যামেরা চালু করা যায়নি (${name || "Error"}): ${err?.message || "Permission চেক করুন।"}`);
        }
      }
    }
  };

  useEffect(() => {
    if (isWebcamActive && webcamVideoRef.current && webcamStreamRef.current) {
      webcamVideoRef.current.srcObject = webcamStreamRef.current;
      webcamVideoRef.current.play().catch(() => {});
    }
  }, [isWebcamActive]);

  useEffect(() => {
    // Cleanup webcam on unmount
    return () => {
      if (webcamStreamRef.current) {
        webcamStreamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // --- Advanced Audio Settings State ---
  const [showAudioSettings, setShowAudioSettings] = useState(false);
  const [useCompressor, setUseCompressor] = useState(true);
  const [lowCutFreq, setLowCutFreq] = useState(150); // 0 to 300 Hz
  const [trebleBoost, setTrebleBoost] = useState(5); // 0 to 10
  const [noiseGateThreshold, setNoiseGateThreshold] = useState(0); // 0 to 0.1

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<BlobPart[]>([]);

  const toggleRecording = async () => {
    if (isRecording) {
      // Stop recording
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== "inactive"
      ) {
        mediaRecorderRef.current.stop();
      }
      return;
    }

    setIsRecordingPaused(false);

    // Start recording
    try {
      // Configure Quality Constraints
      let frameRate = 60;
      let width = 1920;
      let height = 1080;
      let bitsPerSecond = 15000000; // 15 Mbps for crisp 1080p on YouTube

      if (recordingQuality === "standard") {
        frameRate = 30;
        width = 1280;
        height = 720;
        bitsPerSecond = 5000000; // 5 Mbps
      } else if (recordingQuality === "ultra") {
        frameRate = 60;
        width = 2560;
        height = 1440;
        bitsPerSecond = 30000000; // 30 Mbps
      } else if (recordingQuality === "4k") {
        frameRate = 60;
        width = 3840;
        height = 2160;
        bitsPerSecond = 60000000; // 60 Mbps for 4K 
      }

      // 1. Get Screen & Tab/System Audio
      const displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          displaySurface: "browser",
          frameRate: { ideal: frameRate },
          width: { ideal: width },
          height: { ideal: height },
        } as any,
        audio: true,
        // Allow the user to select the current tab (Chrome hides it by default)
        selfBrowserSurface: "include",
      } as any);

      // 2. Get Microphone Audio
      let micStream: MediaStream | null = null;
      try {
        micStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            noiseSuppression: true,
            echoCancellation: true,
            autoGainControl: true,
          },
          video: false,
        });
      } catch (err) {
        console.warn("Microphone not available or permission denied.", err);
      }

      // 3. Audio Mixing Logic
      let finalStream = displayStream;
      let finalAudioTracks: MediaStreamTrack[] = [];

      const hasDisplayAudio = displayStream.getAudioTracks().length > 0;
      const hasMicAudio = micStream && micStream.getAudioTracks().length > 0;

      if (hasDisplayAudio && hasMicAudio && micStream) {
        try {
          const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
          if (AudioContextClass) {
            const audioCtx = new AudioContextClass();
            if (audioCtx.state === "suspended") {
              await audioCtx.resume();
            }
            const dest = audioCtx.createMediaStreamDestination();

            const displaySource = audioCtx.createMediaStreamSource(new MediaStream([displayStream.getAudioTracks()[0]]));
            displaySource.connect(dest);

            const micSource = audioCtx.createMediaStreamSource(micStream);
            micSource.connect(dest);

            finalAudioTracks = dest.stream.getAudioTracks();
          } else {
            finalAudioTracks = micStream.getAudioTracks();
          }
        } catch (e) {
          console.warn("Audio mixing failed, falling back to mic audio", e);
          finalAudioTracks = micStream.getAudioTracks();
        }
      } else if (hasMicAudio && micStream) {
        finalAudioTracks = micStream.getAudioTracks();
      } else if (hasDisplayAudio) {
        finalAudioTracks = displayStream.getAudioTracks();
      }

      finalStream = new MediaStream([
        displayStream.getVideoTracks()[0],
        ...finalAudioTracks,
      ]);

      // --- Force Upscale to 4K / 1440p using Canvas ---
      let videoTrackToUse = finalStream.getVideoTracks()[0];
      let upscalerInterval: any = null;
      let upscalerVideo: HTMLVideoElement | null = null;
      let canvasStream: MediaStream | null = null;

      if (recordingQuality === "4k" || recordingQuality === "ultra") {
        try {
          const targetWidth = recordingQuality === "4k" ? 3840 : 2560;

          upscalerVideo = document.createElement("video");
          upscalerVideo.srcObject = new MediaStream([videoTrackToUse]);
          upscalerVideo.muted = true;
          // Must play the video to draw to canvas
          await upscalerVideo.play().catch(e => console.warn("Upscaler video play failed:", e));

          // Dynamically calculate height to perfectly preserve the aspect ratio!
          const settings = videoTrackToUse.getSettings();
          const sourceWidth = settings.width || 1920;
          const sourceHeight = settings.height || 1080;
          let targetHeight = Math.round(targetWidth * (sourceHeight / sourceWidth));
          // Ensure even dimensions for encoder compatibility
          if (targetHeight % 2 !== 0) targetHeight += 1;

          const canvas = document.createElement("canvas");
          canvas.width = targetWidth;
          canvas.height = targetHeight;
          const ctx = canvas.getContext("2d", { alpha: false, desynchronized: true });

          if (ctx) {
            // Disable smoothing for 4K - it's an integer scale usually and vastly improves performance!
            ctx.imageSmoothingEnabled = false;

            let lastTime = 0;

            const drawFrame = (time: number) => {
              // Dynamically drop FPS to 30 if Auto Read is on to prevent stuttering
              const currentFps = isAutoPlayRef.current ? 30 : (frameRate || 60);
              const currentInterval = 1000 / currentFps;

              if (upscalerVideo && upscalerVideo.readyState >= 2) {
                if (time - lastTime >= currentInterval) {
                  ctx.drawImage(upscalerVideo, 0, 0, targetWidth, targetHeight);
                  lastTime = time;
                }
              }
              upscalerInterval = requestAnimationFrame(drawFrame);
            };
            upscalerInterval = requestAnimationFrame(drawFrame);

            canvasStream = canvas.captureStream(frameRate || 60);
            videoTrackToUse = canvasStream.getVideoTracks()[0];

            // Rebuild final stream with the upscaled video track
            const audioTracks = finalStream.getAudioTracks();
            finalStream = new MediaStream([
              videoTrackToUse,
              ...audioTracks
            ]);
          }
        } catch (e) {
          console.warn("Failed to setup 4K canvas upscaler, falling back to native resolution", e);
        }
      }

      let mimeType = 'video/webm;codecs=vp9,opus';
      let extension = 'webm';
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = 'video/webm;codecs=vp8,opus';
        if (!MediaRecorder.isTypeSupported(mimeType)) {
          mimeType = 'video/webm';
        }
      }

      const mediaRecorder = new MediaRecorder(finalStream, {
        mimeType: mimeType || undefined,
        videoBitsPerSecond: bitsPerSecond,
      });
      mediaRecorderRef.current = mediaRecorder;
      recordedChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          recordedChunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        document.body.appendChild(a);
        a.style.display = "none";
        a.href = url;
        const baseName = (chapterName || topicName || classLine || "Test")
          .replace(/\s+/g, "_")
          .replace(/[<>:"/\\|?*]+/g, "");
        a.download = `DeshExam_${baseName}_${recordingQuality.toUpperCase()}.${extension}`;
        a.click();
        window.URL.revokeObjectURL(url);
        setIsRecording(false);
        setIsRecordingPaused(false);

        // Cleanup Upscaler
        if (upscalerInterval) cancelAnimationFrame(upscalerInterval);
        if (upscalerVideo) {
          upscalerVideo.pause();
          upscalerVideo.srcObject = null;
        }
        if (canvasStream) {
          canvasStream.getTracks().forEach((track) => track.stop());
        }

        // Stop all tracks to remove the recording icon from browser tab
        displayStream.getTracks().forEach((track) => track.stop());
        if (micStream) micStream.getTracks().forEach((track) => track.stop());
        if (finalStream && finalStream !== displayStream) {
          finalStream.getTracks().forEach((track) => track.stop());
        }
      };

      // Detect if user clicks "Stop sharing" on the browser's native UI
      displayStream.getVideoTracks()[0].onended = () => {
        if (
          mediaRecorderRef.current &&
          mediaRecorderRef.current.state !== "inactive"
        ) {
          mediaRecorderRef.current.stop();
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error("Error starting screen recording:", error);
      setIsRecording(false);
      setIsRecordingPaused(false);
    }
  };

  const toggleRecordingPause = () => {
    if (!mediaRecorderRef.current) return;

    if (isRecordingPaused) {
      mediaRecorderRef.current.resume();
      setIsRecordingPaused(false);
    } else {
      mediaRecorderRef.current.pause();
      setIsRecordingPaused(true);
    }
  };

  return {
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
  };
}

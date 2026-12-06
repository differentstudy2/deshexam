"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Camera,
  X,
  Square,
  Circle,
  RectangleHorizontal,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Move,
  FlipHorizontal2,
  Scan,
} from "lucide-react";

export interface PresenterPipProps {
  isWebcamActive: boolean;
  webcamVideoRef: React.RefObject<HTMLVideoElement>;
  webcamShape: "circle" | "square" | "rect";
  setWebcamShape: (shape: any) => void;
  toggleWebcam: () => void;
  isSpeaking: boolean;
}

const DEFAULT_WIDTH = 188;
const DEFAULT_HEIGHT = 212;
const MIN_WIDTH = 136;
const MAX_WIDTH = 640;
const PORTRAIT_RATIO = 1.125; // Clean studio portrait ratio fitting flush inside the 200px RightSidebar
const RECT_RATIO = 0.75; // 4:3 landscape ratio for wide mode

export function PresenterPip({
  isWebcamActive,
  webcamVideoRef,
  webcamShape,
  setWebcamShape,
  toggleWebcam,
  isSpeaking,
}: PresenterPipProps) {
  // Shape mode: default to portrait studio frame fitting cleanly inside the RightSidebar
  const [frameShape, setFrameShape] = useState<"portrait" | "rect" | "square" | "circle">(
    "portrait",
  );
  const [size, setSize] = useState({ width: DEFAULT_WIDTH, height: DEFAULT_HEIGHT });
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [isMirrored, setIsMirrored] = useState(true);
  const [fitMode, setFitMode] = useState<"cover" | "contain">("cover");

  const dragRef = useRef({
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  const resizeRef = useRef({
    corner: "tl" as "tl" | "tr" | "bl" | "br",
    startX: 0,
    startY: 0,
    origW: DEFAULT_WIDTH,
    origH: DEFAULT_HEIGHT,
    origX: 0,
    origY: 0,
  });

  const getRatioForShape = (shape: "portrait" | "rect" | "square" | "circle") => {
    if (shape === "portrait") return PORTRAIT_RATIO;
    if (shape === "rect") return RECT_RATIO;
    return 1;
  };

  // Compute default bottom-right position on mount (flush inside the 160px RightSidebar, above FooterControlBar)
  const getDefaultPos = (w: number, h: number) => {
    if (typeof window === "undefined") return { x: 20, y: 20 };
    return {
      x: Math.max(4, window.innerWidth - w - 4),
      y: Math.max(64, window.innerHeight - h - 54),
    };
  };

  useEffect(() => {
    if (pos === null && typeof window !== "undefined") {
      setPos(getDefaultPos(size.width, size.height));
    }
  }, []);

  // Keep inside viewport on window resize
  useEffect(() => {
    const onWinResize = () => {
      setPos((prev) => {
        if (!prev) return getDefaultPos(size.width, size.height);
        return {
          x: Math.min(Math.max(8, prev.x), Math.max(8, window.innerWidth - size.width - 8)),
          y: Math.min(Math.max(8, prev.y), Math.max(8, window.innerHeight - size.height - 8)),
        };
      });
    };
    window.addEventListener("resize", onWinResize);
    return () => window.removeEventListener("resize", onWinResize);
  }, [size.width, size.height]);

  // Sync shape change aspect ratio
  const cycleShape = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFrameShape((prev) => {
      const next =
        prev === "portrait"
          ? "square"
          : prev === "square"
            ? "circle"
            : prev === "circle"
              ? "rect"
              : "portrait";
      const ratio = getRatioForShape(next);
      setSize((s) => ({ width: s.width, height: Math.round(s.width * ratio) }));
      if (next === "circle" || next === "square") {
        setWebcamShape(next);
      }
      return next;
    });
  };

  const adjustSize = (delta: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setSize((prev) => {
      const newW = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, prev.width + delta));
      const ratio = getRatioForShape(frameShape);
      const newH = Math.round(newW * ratio);
      const dw = newW - prev.width;
      const dh = newH - prev.height;
      // Grow up & left when anchored near bottom-right
      setPos((p) =>
        p
          ? {
              x: Math.max(4, Math.min(window.innerWidth - newW - 4, p.x - dw)),
              y: Math.max(8, Math.min(window.innerHeight - newH - 8, p.y - dh)),
            }
          : getDefaultPos(newW, newH),
      );
      return { width: newW, height: newH };
    });
  };

  const resetFrame = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFrameShape("portrait");
    setSize({ width: DEFAULT_WIDTH, height: DEFAULT_HEIGHT });
    setPos(getDefaultPos(DEFAULT_WIDTH, DEFAULT_HEIGHT));
  };

  // Dragging logic
  const onDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button") || (e.target as HTMLElement).dataset.resizeHandle) {
      return;
    }
    e.preventDefault();
    const cur = pos ?? getDefaultPos(size.width, size.height);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: cur.x,
      origY: cur.y,
    };
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    const nextX = Math.min(
      Math.max(4, dragRef.current.origX + dx),
      Math.max(4, window.innerWidth - size.width - 4),
    );
    const nextY = Math.min(
      Math.max(4, dragRef.current.origY + dy),
      Math.max(4, window.innerHeight - size.height - 4),
    );
    setPos({ x: nextX, y: nextY });
  };

  const onDragEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}
  };

  // Corner Resizing logic
  const onResizeStart = (
    corner: "tl" | "tr" | "bl" | "br",
    e: React.PointerEvent<HTMLDivElement>,
  ) => {
    e.stopPropagation();
    e.preventDefault();
    const cur = pos ?? getDefaultPos(size.width, size.height);
    resizeRef.current = {
      corner,
      startX: e.clientX,
      startY: e.clientY,
      origW: size.width,
      origH: size.height,
      origX: cur.x,
      origY: cur.y,
    };
    setIsResizing(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onResizeMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isResizing) return;
    e.stopPropagation();
    const { corner, startX, origW, origH, origX, origY } = resizeRef.current;
    const dx = e.clientX - startX;
    const ratio = getRatioForShape(frameShape);

    let newW = origW;
    if (corner === "tl" || corner === "bl") {
      newW = origW - dx;
    } else {
      newW = origW + dx;
    }

    newW = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, newW));
    const newH = Math.round(newW * ratio);

    let newX = origX;
    let newY = origY;
    if (corner === "tl" || corner === "bl") {
      newX = origX + (origW - newW);
    }
    if (corner === "tl" || corner === "tr") {
      newY = origY + (origH - newH);
    }

    newX = Math.max(4, Math.min(window.innerWidth - newW - 4, newX));
    newY = Math.max(4, Math.min(window.innerHeight - newH - 4, newY));

    setSize({ width: newW, height: newH });
    setPos({ x: newX, y: newY });
  };

  const onResizeEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isResizing) return;
    e.stopPropagation();
    setIsResizing(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}
  };

  const shapeClass =
    frameShape === "circle"
      ? "rounded-full"
      : frameShape === "square"
        ? "rounded-2xl"
        : "rounded-xl";

  const resolvedPos = pos;
  if (!resolvedPos) return null;

  const videoFitClass =
    fitMode === "contain"
      ? "object-contain bg-slate-950"
      : "object-cover object-[50%_22%]";

  return (
    <div
      style={{
        left: `${resolvedPos.x}px`,
        top: `${resolvedPos.y}px`,
        width: `${size.width}px`,
        height: `${size.height}px`,
      }}
      onPointerDown={onDragStart}
      onPointerMove={onDragMove}
      onPointerUp={onDragEnd}
      onPointerCancel={onDragEnd}
      className={`fixed z-[85] group select-none touch-none ${
        isDragging ? "cursor-grabbing scale-[1.01]" : "cursor-grab"
      } transition-shadow duration-200`}
    >
      {/* Main Studio Video Frame */}
      <div
        className={`w-full h-full relative overflow-hidden bg-slate-950 border-2 border-cyan-400/50 ring-1 ring-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.75)] ${shapeClass}`}
      >
        {isWebcamActive ? (
          <video
            ref={webcamVideoRef}
            autoPlay
            playsInline
            muted
            className={`w-full h-full ${videoFitClass} pointer-events-none ${
              isMirrored ? "scale-x-[-1]" : ""
            }`}
          />
        ) : (
          <video
            src="/Teacher_speaking_to_camera.mp4"
            loop
            muted
            playsInline
            className={`w-full h-full ${videoFitClass} pointer-events-none transition-opacity duration-300`}
            style={{ opacity: isSpeaking ? 1 : 0.9 }}
            ref={(video) => {
              if (video) {
                if (isSpeaking) {
                  video.play().catch(() => {});
                } else {
                  video.pause();
                }
              }
            }}
          />
        )}

        {/* Speaking Audio Waveform Indicator */}
        {isSpeaking && !isWebcamActive && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1 items-center pointer-events-none bg-black/50 backdrop-blur-sm px-2 py-1 rounded-full">
            <div
              className="w-1 h-2.5 bg-cyan-400 rounded-full animate-bounce"
              style={{ animationDelay: "0ms" }}
            />
            <div
              className="w-1 h-4 bg-cyan-300 rounded-full animate-bounce"
              style={{ animationDelay: "100ms" }}
            />
            <div
              className="w-1 h-2 bg-cyan-400 rounded-full animate-bounce"
              style={{ animationDelay: "200ms" }}
            />
          </div>
        )}

        {/* Hover Controls Overlay */}
        <div
          className={`absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/65 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col justify-between p-1.5 pointer-events-none ${shapeClass}`}
        >
          {/* Top Bar: Drag Hint + Reset */}
          <div className="flex items-center justify-between pointer-events-auto">
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-black/70 backdrop-blur-md text-[9px] font-bold text-cyan-300 border border-white/10">
              <Move className="w-2.5 h-2.5" />
              Drag
            </span>
            <button
              onClick={resetFrame}
              className="p-1 rounded-full bg-black/70 hover:bg-white/20 text-white/80 hover:text-white border border-white/10 transition-colors"
              title="Reset Size & Position"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>

          {/* Center Primary Action: Always Visible Live Cam / Stop Cam */}
          <div className="flex items-center justify-center pointer-events-auto">
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleWebcam();
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-extrabold shadow-lg transition-transform hover:scale-105 active:scale-95 ${
                isWebcamActive
                  ? "bg-red-600 hover:bg-red-500 text-white"
                  : "bg-cyan-400 hover:bg-cyan-300 text-slate-950"
              }`}
              title={isWebcamActive ? "Stop Webcam" : "Start Live Webcam"}
            >
              {isWebcamActive ? (
                <>
                  <X className="w-3.5 h-3.5" />
                  Stop Cam
                </>
              ) : (
                <>
                  <Camera className="w-3.5 h-3.5" />
                  Live Cam
                </>
              )}
            </button>
          </div>

          {/* Bottom Compact Controls Pill */}
          <div className="flex items-center justify-center pointer-events-auto">
            <div className="flex items-center gap-0.5 bg-slate-900/90 backdrop-blur-md px-1.5 py-0.5 rounded-full border border-white/15 shadow-lg">
              <button
                onClick={(e) => adjustSize(-32, e)}
                className="p-1 rounded-full text-white/80 hover:text-white hover:bg-white/15 transition-colors"
                title="Smaller"
              >
                <ZoomOut className="w-3 h-3" />
              </button>
              <button
                onClick={(e) => adjustSize(32, e)}
                className="p-1 rounded-full text-white/80 hover:text-white hover:bg-white/15 transition-colors"
                title="Larger"
              >
                <ZoomIn className="w-3 h-3" />
              </button>
              <button
                onClick={cycleShape}
                className="p-1 rounded-full text-white/80 hover:text-cyan-300 hover:bg-white/15 transition-colors"
                title="Switch Shape (Portrait / Square / Circle / 4:3)"
              >
                {frameShape === "rect" || frameShape === "portrait" ? (
                  <RectangleHorizontal className="w-3 h-3" />
                ) : frameShape === "square" ? (
                  <Square className="w-3 h-3" />
                ) : (
                  <Circle className="w-3 h-3" />
                )}
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setFitMode((m) => (m === "cover" ? "contain" : "cover"));
                }}
                className={`p-1 rounded-full transition-colors ${
                  fitMode === "contain"
                    ? "text-cyan-300 bg-white/15"
                    : "text-white/80 hover:text-white hover:bg-white/15"
                }`}
                title={fitMode === "cover" ? "Full Frame (Fit)" : "Fill Frame"}
              >
                <Scan className="w-3 h-3" />
              </button>
              {isWebcamActive && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsMirrored((m) => !m);
                  }}
                  className={`p-1 rounded-full transition-colors ${
                    isMirrored
                      ? "text-cyan-300 bg-white/15"
                      : "text-white/80 hover:text-white hover:bg-white/15"
                  }`}
                  title="Mirror Camera"
                >
                  <FlipHorizontal2 className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Corner Resize Handles (Visible on hover) */}
      {(
        [
          { c: "tl", cls: "-top-1.5 -left-1.5 cursor-nwse-resize" },
          { c: "tr", cls: "-top-1.5 -right-1.5 cursor-nesw-resize" },
          { c: "bl", cls: "-bottom-1.5 -left-1.5 cursor-nesw-resize" },
          { c: "br", cls: "-bottom-1.5 -right-1.5 cursor-nwse-resize" },
        ] as const
      ).map(({ c, cls }) => (
        <div
          key={c}
          data-resize-handle="true"
          onPointerDown={(e) => onResizeStart(c, e)}
          onPointerMove={onResizeMove}
          onPointerUp={onResizeEnd}
          onPointerCancel={onResizeEnd}
          title="Drag corner to resize"
          className={`absolute ${cls} w-4 h-4 rounded-full bg-cyan-400 border-2 border-slate-950 shadow-md opacity-0 group-hover:opacity-100 transition-opacity z-20`}
        />
      ))}
    </div>
  );
}

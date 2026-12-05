"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";

export interface UseWhiteboardParams {
  textInput: { x: number; y: number; text: string } | null;
  setTextInput: React.Dispatch<
    React.SetStateAction<{ x: number; y: number; text: string } | null>
  >;
  penSize: number;
  setPenSize: React.Dispatch<React.SetStateAction<number>>;
  penColor: string;
  isPenActive: boolean;
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
  isOpen: boolean;
  drawingTool: string;
  setEliminatedOptions: React.Dispatch<React.SetStateAction<string[]>>;
  currentSlide: number;
  cursorRef: React.RefObject<HTMLDivElement | null>;
  isMagnified: boolean;
  setIsMagnified: React.Dispatch<React.SetStateAction<boolean>>;
  setMagnifierPos: React.Dispatch<React.SetStateAction<{ x: number; y: number }>>;
}

export function useWhiteboard({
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
}: UseWhiteboardParams) {
  const finalizeText = useCallback(() => {
    if (!textInput || !textInput.text.trim()) {
      setTextInput(null);
      return;
    }
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (ctx) {
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1.0;
      ctx.font = `bold ${Math.max(penSize * 3, 16)}px sans-serif`;
      ctx.fillStyle = penColor;
      ctx.textBaseline = "top";

      const lines = textInput.text.split("\n");
      const lineHeight = Math.max(penSize * 3, 16) * 1.2;

      lines.forEach((line, index) => {
        ctx.fillText(line, textInput.x, textInput.y + index * lineHeight);
      });
    }
    setTextInput(null);
  }, [textInput, penColor, penSize]);

  const handleCanvasWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    if (isPenActive) {
      e.stopPropagation();
      setPenSize((prev) => {
        const newSize = prev + (e.deltaY > 0 ? -2 : 2);
        return Math.max(2, Math.min(48, newSize));
      });
    } else if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop += e.deltaY;
    }
  };

  // Spotlight State
  const [isSpotlightActive, setIsSpotlightActive] = useState(false);
  const [isCursorHighlightActive, setIsCursorHighlightActive] = useState(false);
  const cursorHighlightRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);

  // Spotlight and Cursor Highlight mouse tracking
  useEffect(() => {
    if (!isSpotlightActive && !isCursorHighlightActive) return;
    const handleMouseMove = (e: MouseEvent) => {
      if (isCursorHighlightActive && cursorHighlightRef.current) {
        cursorHighlightRef.current.style.transform = `translate3d(${e.clientX - 20}px, ${e.clientY - 20}px, 0)`;
      }
      if (isSpotlightActive && spotlightRef.current) {
        spotlightRef.current.style.background = `radial-gradient(circle at ${e.clientX}px ${e.clientY}px, transparent 60px, rgba(0,0,0,0.85) 150px)`;
      }
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [isSpotlightActive, isCursorHighlightActive]);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeCanvasRef = useRef<HTMLCanvasElement>(null);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);
  const isDrawing = useRef(false);
  const currentStroke = useRef<{ x: number; y: number }[]>([]);

  // Initialize Canvas
  useEffect(() => {
    if (!isOpen) return;

    const resizeCanvas = () => {
      const canvas = canvasRef.current;
      const activeCanvas = activeCanvasRef.current;
      if (!canvas) return;
      const newWidth = canvas.offsetWidth;
      const newHeight = canvas.offsetHeight;

      // If the new dimensions are zero, don't set them, just return
      if (newWidth === 0 || newHeight === 0) return;

      if (canvas.width !== newWidth || canvas.height !== newHeight) {
        canvas.width = newWidth;
        canvas.height = newHeight;
        const context = canvas.getContext("2d");
        if (context) {
          context.lineCap = "round";
          context.lineJoin = "round";
          contextRef.current = context;
        }
      }

      if (
        activeCanvas &&
        (activeCanvas.width !== newWidth || activeCanvas.height !== newHeight)
      ) {
        activeCanvas.width = newWidth;
        activeCanvas.height = newHeight;
      }
    };

    // Call multiple times to ensure we catch the final size after any CSS transitions
    resizeCanvas();
    const t1 = setTimeout(resizeCanvas, 100);
    const t2 = setTimeout(resizeCanvas, 300);
    const t3 = setTimeout(resizeCanvas, 600);

    window.addEventListener("resize", resizeCanvas);
    return () => {
      window.removeEventListener("resize", resizeCanvas);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [isOpen]);

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const context = contextRef.current;
    if (canvas && context) {
      context.clearRect(0, 0, canvas.width, canvas.height);
    }
    const activeCanvas = activeCanvasRef.current;
    if (activeCanvas) {
      const activeCtx = activeCanvas.getContext("2d");
      if (activeCtx) {
        activeCtx.clearRect(0, 0, activeCanvas.width, activeCanvas.height);
      }
    }
  }, []);

  useEffect(() => {
    clearCanvas();
    setEliminatedOptions([]);
  }, [currentSlide, clearCanvas]);

  const cachedCanvasRect = useRef<DOMRect | null>(null);

  const getCoordinates = (e: any, updateCache = false) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    let rect = cachedCanvasRect.current;
    if (!rect || updateCache) {
      rect = canvas.getBoundingClientRect();
      cachedCanvasRect.current = rect;
    }

    let clientX = e.clientX;
    let clientY = e.clientY;

    if (clientX === undefined && e.touches && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    }

    return {
      x: (clientX || 0) - rect.left,
      y: (clientY || 0) - rect.top,
    };
  };

  // Drawing Handlers
  const startDrawing = (e: any) => {
    if (!isPenActive) return;

    const { x, y } = getCoordinates(e, true);
    if (cursorRef.current) {
      cursorRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    }

    if (drawingTool === "laser") {
      return;
    }

    if (drawingTool === "magnifier") {
      setIsMagnified(true);
      const rect = activeCanvasRef.current?.getBoundingClientRect();
      if (rect) {
        const mx = ((e.clientX - rect.left) / rect.width) * 100;
        const my = ((e.clientY - rect.top) / rect.height) * 100;
        setMagnifierPos({ x: mx, y: my });
      }
      try {
        if (
          e.target &&
          e.target.setPointerCapture &&
          e.pointerId !== undefined
        ) {
          (e.target as HTMLElement).setPointerCapture(e.pointerId);
        }
      } catch (err) { }
      return;
    }

    if (drawingTool === "text") {
      if (textInput) {
        finalizeText();
      } else {
        setTextInput({ x, y, text: "" });
      }
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    isDrawing.current = true;
    try {
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    } catch (err) { }
    currentStroke.current = [{ x, y }];
    redrawActiveStroke();
  };

  const drawArrow = (
    ctx: CanvasRenderingContext2D,
    fromx: number,
    fromy: number,
    tox: number,
    toy: number,
  ) => {
    const headlen = 15;
    const dx = tox - fromx;
    const dy = toy - fromy;
    const angle = Math.atan2(dy, dx);
    ctx.beginPath();
    ctx.moveTo(fromx, fromy);
    ctx.lineTo(tox, toy);
    ctx.lineTo(
      tox - headlen * Math.cos(angle - Math.PI / 6),
      toy - headlen * Math.sin(angle - Math.PI / 6),
    );
    ctx.moveTo(tox, toy);
    ctx.lineTo(
      tox - headlen * Math.cos(angle + Math.PI / 6),
      toy - headlen * Math.sin(angle + Math.PI / 6),
    );
    ctx.stroke();
  };

  const redrawActiveStroke = () => {
    const canvas = activeCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (currentStroke.current.length === 0) return;
    if (drawingTool === "eraser") return;

    ctx.globalAlpha = drawingTool === "highlighter" ? 0.3 : 1.0;
    ctx.globalCompositeOperation =
      drawingTool === "highlighter" ? "multiply" : "source-over";
    const size = drawingTool === "highlighter" ? penSize * 5 : penSize;

    ctx.strokeStyle = penColor;
    ctx.fillStyle = penColor;
    ctx.lineWidth = size;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const start = currentStroke.current[0];
    const current = currentStroke.current[currentStroke.current.length - 1];

    if (drawingTool === "rectangle") {
      ctx.strokeRect(
        start.x,
        start.y,
        current.x - start.x,
        current.y - start.y,
      );
      return;
    }

    if (drawingTool === "circle") {
      const radius = Math.sqrt(
        Math.pow(current.x - start.x, 2) + Math.pow(current.y - start.y, 2),
      );
      ctx.beginPath();
      ctx.arc(start.x, start.y, radius, 0, 2 * Math.PI);
      ctx.stroke();
      return;
    }

    if (drawingTool === "arrow") {
      drawArrow(ctx, start.x, start.y, current.x, current.y);
      return;
    }

    ctx.beginPath();
    ctx.moveTo(start.x, start.y);

    if (currentStroke.current.length === 1) {
      ctx.arc(start.x, start.y, size / 2, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    if (currentStroke.current.length < 3) {
      const b = currentStroke.current[1] || currentStroke.current[0];
      ctx.lineTo(b.x, b.y);
    } else {
      for (let i = 1; i < currentStroke.current.length - 1; i++) {
        const pt = currentStroke.current[i];
        const nextPt = currentStroke.current[i + 1];
        const midPoint = {
          x: pt.x + (nextPt.x - pt.x) / 2,
          y: pt.y + (nextPt.y - pt.y) / 2,
        };
        ctx.quadraticCurveTo(pt.x, pt.y, midPoint.x, midPoint.y);
      }
      const lastPt = currentStroke.current[currentStroke.current.length - 1];
      ctx.lineTo(lastPt.x, lastPt.y);
    }

    ctx.stroke();
  };

  const draw = (e: any) => {
    if (!isPenActive) return;

    const { x, y } = getCoordinates(e);

    if (cursorRef.current) {
      cursorRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    }

    if (drawingTool === "laser" || drawingTool === "text") {
      return;
    }

    if (drawingTool === "magnifier") {
      if (isMagnified) {
        const rect = activeCanvasRef.current?.getBoundingClientRect();
        if (rect) {
          const mx = ((e.clientX - rect.left) / rect.width) * 100;
          const my = ((e.clientY - rect.top) / rect.height) * 100;
          setMagnifierPos({ x: mx, y: my });
        }
      }
      return;
    }

    if (!isDrawing.current) return;

    const pushPointFiltered = (px: number, py: number) => {
      const lastPt = currentStroke.current[currentStroke.current.length - 1];
      if (!lastPt || Math.hypot(px - lastPt.x, py - lastPt.y) >= 2) {
        if (drawingTool === "eraser" && lastPt) {
          const canvas = canvasRef.current;
          const ctx = canvas?.getContext("2d");
          if (ctx) {
            ctx.globalCompositeOperation = "destination-out";
            ctx.beginPath();
            ctx.moveTo(lastPt.x, lastPt.y);
            ctx.lineTo(px, py);
            ctx.strokeStyle = "rgba(0,0,0,1)";
            ctx.lineWidth = penSize * 5;
            ctx.lineCap = "round";
            ctx.lineJoin = "round";
            ctx.stroke();
            ctx.globalCompositeOperation = "source-over";
          }
        }
        currentStroke.current.push({ x: px, y: py });
      }
    };

    if (
      e.nativeEvent &&
      typeof e.nativeEvent.getCoalescedEvents === "function"
    ) {
      const events = e.nativeEvent.getCoalescedEvents();
      if (events && events.length > 0) {
        for (const ev of events) {
          const coords = getCoordinates(ev);
          pushPointFiltered(coords.x, coords.y);
        }
      } else {
        pushPointFiltered(x, y);
      }
    } else {
      pushPointFiltered(x, y);
    }

    if (drawingTool !== "eraser") {
      redrawActiveStroke();
    }
  };

  const stopDrawing = (e: any) => {
    if (drawingTool === "magnifier") {
      setIsMagnified(false);
      try {
        if (
          e.target &&
          e.target.releasePointerCapture &&
          e.pointerId !== undefined
        ) {
          (e.target as HTMLElement).releasePointerCapture(e.pointerId);
        }
      } catch (err) { }
      return;
    }

    if (!isDrawing.current) return;

    isDrawing.current = false;
    try {
      if (
        e.target &&
        e.target.releasePointerCapture &&
        e.pointerId !== undefined
      ) {
        (e.target as HTMLElement).releasePointerCapture(e.pointerId);
      }
    } catch (err) { }

    const mainCanvas = canvasRef.current;
    const activeCanvas = activeCanvasRef.current;
    if (mainCanvas && activeCanvas && drawingTool !== "eraser") {
      const ctx = mainCanvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(activeCanvas, 0, 0);
      }
      const activeCtx = activeCanvas.getContext("2d");
      if (activeCtx) {
        activeCtx.clearRect(0, 0, activeCanvas.width, activeCanvas.height);
      }
    }
    currentStroke.current = [];
  };

  return {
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
  };
}

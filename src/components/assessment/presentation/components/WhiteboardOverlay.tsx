"use client";

import React from "react";
import { motion } from "framer-motion";
import { Pen, Eraser } from "lucide-react";

export function WhiteboardOverlay({
  clearCanvas,
  drawingTool,
  duration,
  isPenActive,
  penColor,
  setDrawingTool,
  setIsPenActive,
  setPenColor,
}: any) {
  return (
    <>
          {/* Floating Quick Pen Tool (Top-Left of Center Stage) */}
          <motion.div
            drag
            dragMomentum={false}
            className="absolute top-3 left-3 z-[70] flex flex-row gap-1 md:gap-2 items-center animate-in fade-in duration-300 cursor-move bg-slate-900/85 backdrop-blur-md px-2.5 py-1.5 rounded-full border border-white/15 shadow-lg"
          >
            {/* Clear Markings Button */}
            <button
              onClick={clearCanvas}
              className="p-1.5 md:p-2 text-white/70 hover:text-red-400 transition-colors bg-transparent rounded-full hover:bg-white/10"
              title="Clear All Markings"
            >
              <Eraser className="w-4 h-4 md:w-5 md:h-5" />
            </button>

            {/* Main Pen Toggle Button */}
            <button
              onClick={() => {
                if (isPenActive && drawingTool === "pen") {
                  setIsPenActive(false);
                } else {
                  setDrawingTool("pen");
                  setIsPenActive(true);
                }
              }}
              className={`p-1.5 md:p-2 rounded-full transition-all ${isPenActive && drawingTool === "pen"
                ? "bg-blue-500 text-white scale-110 shadow-lg"
                : "bg-transparent text-white/70 hover:bg-white/10 hover:text-white"
                }`}
              title="Quick Pen Toggle"
            >
              <Pen className="w-4 h-4 md:w-5 md:h-5" />
            </button>

            {/* Preset Colors (Visible when Pen is active, expands horizontally) */}
            <div
              className={`flex flex-row items-center gap-2 overflow-hidden transition-all duration-300 ${isPenActive && drawingTool === "pen" ? "w-auto opacity-100 pl-1" : "w-0 opacity-0 pointer-events-none"}`}
            >
              {[
                { color: "#ef4444", name: "Red" },
                { color: "#3b82f6", name: "Blue" },
                { color: "#22c55e", name: "Green" },
                { color: "#facc15", name: "Yellow" },
                { color: "#ffffff", name: "White" },
              ].map((preset) => (
                <button
                  key={preset.color}
                  onClick={(e) => {
                    e.stopPropagation();
                    setPenColor(preset.color);
                    setDrawingTool("pen");
                    setIsPenActive(true);
                  }}
                  className={`w-5 h-5 md:w-6 md:h-6 shrink-0 rounded-full transition-all shadow-sm ${penColor === preset.color ? "scale-110 ring-2 ring-blue-300 opacity-100" : "hover:scale-110 opacity-70 hover:opacity-100"}`}
                  style={{ backgroundColor: preset.color }}
                  title={preset.name}
                />
              ))}
            </div>
          </motion.div>

    </>
  );
}

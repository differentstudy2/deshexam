"use client";

import React from "react";

export const MetallicScrew = ({
  rotation = 0,
  className = "",
}: {
  rotation?: number;
  className?: string;
}) => (
  <div
    className={`relative w-4 h-4 md:w-5 md:h-5 rounded-full shrink-0 ${className}`}
    style={{
      background:
        "radial-gradient(circle at 35% 35%, #ffffff 0%, #cbd5e1 28%, #94a3b8 62%, #64748b 85%, #334155 100%)",
      boxShadow:
        "0 2px 4px rgba(0,0,0,0.32), inset 0 1px 1px rgba(255,255,255,0.85), inset 0 -1px 1px rgba(0,0,0,0.45)",
      border: "1px solid rgba(71, 85, 105, 0.45)",
    }}
  >
    {/* Inner concentric ring */}
    <div className="absolute inset-[1.5px] rounded-full border border-white/50 pointer-events-none" />

    {/* Screw head Phillips cross slot */}
    <div
      className="absolute inset-0 flex items-center justify-center pointer-events-none"
      style={{ transform: `rotate(${rotation}deg)` }}
    >
      {/* Horizontal slot */}
      <div
        className="absolute bg-slate-700/90 rounded-[0.5px] shadow-[inset_0_0.5px_1px_rgba(0,0,0,0.9)]"
        style={{ width: "56%", height: "2px" }}
      />
      {/* Vertical slot */}
      <div
        className="absolute bg-slate-700/90 rounded-[0.5px] shadow-[inset_0_0.5px_1px_rgba(0,0,0,0.9)]"
        style={{ height: "56%", width: "2px" }}
      />
      {/* Center dimple */}
      <div className="w-1 h-1 rounded-full bg-slate-900 shadow-inner" />
    </div>

    {/* Specular gleam */}
    <div className="absolute top-[1.5px] left-[1.5px] w-1.5 h-1.5 rounded-full bg-white/80 blur-[0.3px] pointer-events-none" />
  </div>
);


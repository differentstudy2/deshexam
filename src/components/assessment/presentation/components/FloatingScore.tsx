"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";

export const FloatingScore = ({
  id,
  startX,
  startY,
  onComplete,
}: {
  id: number;
  startX: number;
  startY: number;
  onComplete: (id: number) => void;
}) => {
  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
  // Target position for the score tabs: Left tab on mobile (x: 40, y: 30), Right side on desktop (x: innerWidth - 60, y: 30)
  // Fly to the left score tab (x: ~60px, y: ~40px)
  const destX = 60;
  const destY = 40;

  const [style, setStyle] = useState({
    left: startX,
    top: startY,
    opacity: 1,
    transform: "scale(1.5)",
    transition: "all 0.8s cubic-bezier(0.25, 1, 0.5, 1)",
  });

  useEffect(() => {
    const t1 = setTimeout(() => {
      setStyle({
        left: destX,
        top: destY,
        opacity: 0,
        transform: "scale(0.5)",
        transition: "all 0.8s cubic-bezier(0.25, 1, 0.5, 1)",
      });
    }, 50);

    const t2 = setTimeout(() => onComplete(id), 850);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [destX, destY, id, onComplete]);

  return (
    <div
      className="fixed z-[999999] pointer-events-none font-black text-2xl text-emerald-500 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] flex items-center justify-center -translate-x-1/2 -translate-y-1/2"
      style={style}
    >
      +1
    </div>
  );
};


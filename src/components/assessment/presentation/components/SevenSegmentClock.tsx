"use client";

import React from "react";

export const SevenSegmentDigit = ({
  digit,
  style,
}: {
  digit: string;
  style?: React.CSSProperties;
}) => {
  const s = {
    "0": [1, 1, 1, 1, 1, 1, 0],
    "1": [0, 1, 1, 0, 0, 0, 0],
    "2": [1, 1, 0, 1, 1, 0, 1],
    "3": [1, 1, 1, 1, 0, 0, 1],
    "4": [0, 1, 1, 0, 0, 1, 1],
    "5": [1, 0, 1, 1, 0, 1, 1],
    "6": [1, 0, 1, 1, 1, 1, 1],
    "7": [1, 1, 1, 0, 0, 0, 0],
    "8": [1, 1, 1, 1, 1, 1, 1],
    "9": [1, 1, 1, 1, 0, 1, 1],
  }[digit] || [0, 0, 0, 0, 0, 0, 0];

  const act = "#ff1515";
  const inact = "#300a0a";

  return (
    <svg
      viewBox="0 0 54 96"
      className="w-[0.6em] h-[1.5em] inline-block -skew-x-[6deg]"
      style={{ filter: "drop-shadow(0 0 3px rgba(255,0,0,0.4))", ...style }}
    >
      <polygon points="10,5 44,5 39,13 15,13" fill={s[0] ? act : inact} />
      <polygon
        points="46,7 51,12 51,44 46,40 40,35 40,12"
        fill={s[1] ? act : inact}
      />
      <polygon
        points="46,55 51,52 51,88 46,91 40,86 40,60"
        fill={s[2] ? act : inact}
      />
      <polygon points="10,93 44,93 39,85 15,85" fill={s[3] ? act : inact} />
      <polygon
        points="8,55 3,52 3,88 8,91 14,86 14,60"
        fill={s[4] ? act : inact}
      />
      <polygon
        points="8,7 3,12 3,44 8,40 14,35 14,12"
        fill={s[5] ? act : inact}
      />
      <polygon
        points="10,48 15,44 39,44 44,48 39,52 15,52"
        fill={s[6] ? act : inact}
      />
    </svg>
  );
};


export const SevenSegmentColon = () => {
  return (
    <svg
      viewBox="0 0 20 96"
      className="w-[0.3em] h-[1.5em] inline-block -skew-x-[6deg]"
      style={{ filter: "drop-shadow(0 0 3px rgba(255,0,0,0.4))" }}
    >
      <circle cx="10" cy="34" r="5" fill="#ff1515" />
      <circle cx="10" cy="62" r="5" fill="#ff1515" />
    </svg>
  );
};


export type StudioChromeThemeId = "obsidian-blue" | "obsidian-gold" | "classic";

export interface StudioChromeTheme {
  id: StudioChromeThemeId;
  label: string;
  subtitle: string;
  swatch: string;
  accentRing: string;
  topBar: string;
  topShadow: string;
  bottomBar: string;
  bottomShadow: string;
  leftSidebar: string;
  rightSidebar: string;
}

export const STUDIO_CHROME_THEMES: Record<StudioChromeThemeId, StudioChromeTheme> = {
  "obsidian-blue": {
    id: "obsidian-blue",
    label: "Obsidian Blue",
    subtitle: "Deep Navy + Cobalt Glow",
    swatch: "linear-gradient(135deg, #030712 0%, #0d2a5c 55%, #2563eb 100%)",
    accentRing: "ring-blue-500 border-blue-400",
    topBar:
      "bg-gradient-to-r from-[#030712] via-[#0a1e42] to-[#040916] border-b border-blue-500/35",
    topShadow:
      "0 8px 30px rgba(3, 7, 18, 0.7), 0 1px 0 rgba(59, 130, 246, 0.25)",
    bottomBar:
      "bg-gradient-to-r from-[#030712] via-[#0a1e42] to-[#040916] border-t border-blue-500/35",
    bottomShadow:
      "0 -6px 24px rgba(3, 7, 18, 0.7), 0 -1px 0 rgba(59, 130, 246, 0.22)",
    leftSidebar:
      "bg-gradient-to-b from-[#040a17]/90 via-[#07152e]/82 to-[#030712]/90 backdrop-blur-md border-r border-blue-500/20",
    rightSidebar:
      "bg-gradient-to-b from-[#040a17]/90 via-[#07152e]/82 to-[#030712]/90 backdrop-blur-md border-l border-blue-500/20",
  },
  "obsidian-gold": {
    id: "obsidian-gold",
    label: "Obsidian Gold",
    subtitle: "Midnight + Metallic Gold",
    swatch: "linear-gradient(135deg, #060911 0%, #2a1d06 55%, #f59e0b 100%)",
    accentRing: "ring-amber-400 border-amber-400",
    topBar:
      "bg-gradient-to-r from-[#060911] via-[#1c1406] to-[#071124] border-b border-amber-400/40",
    topShadow:
      "0 8px 30px rgba(6, 9, 17, 0.75), 0 1px 0 rgba(251, 191, 36, 0.28)",
    bottomBar:
      "bg-gradient-to-r from-[#060911] via-[#1c1406] to-[#071124] border-t border-amber-400/40",
    bottomShadow:
      "0 -6px 24px rgba(6, 9, 17, 0.75), 0 -1px 0 rgba(251, 191, 36, 0.25)",
    leftSidebar:
      "bg-gradient-to-b from-[#070a12]/90 via-[#151006]/82 to-[#060911]/90 backdrop-blur-md border-r border-amber-400/25",
    rightSidebar:
      "bg-gradient-to-b from-[#070a12]/90 via-[#151006]/82 to-[#060911]/90 backdrop-blur-md border-l border-amber-400/25",
  },
  classic: {
    id: "classic",
    label: "Classic",
    subtitle: "Green-Blue + Transparent",
    swatch: "linear-gradient(135deg, #008b18 0%, #3b82f6 60%, #030c06 100%)",
    accentRing: "ring-emerald-400 border-emerald-400",
    topBar:
      "md:bg-gradient-to-r md:from-[#008b18] md:via-[#3b82f6] md:to-[#030c06] md:dark:from-[#008b18]/90 md:dark:via-[#3b82f6]/90 md:dark:to-[#030c06]/90 bg-[#155ab2] dark:bg-[#0f4082] border-b border-blue-400/30 dark:border-blue-700/50",
    topShadow: "0 8px 30px rgba(0,0,0,0.2), 0 2px 4px rgba(0,0,0,0.1)",
    bottomBar:
      "bg-gradient-to-r from-[#008b18] via-[#3b82f6] to-[#030c06] dark:from-[#008b18]/90 dark:via-[#3b82f6]/90 dark:to-[#030c06]/90 border-t border-blue-400/30 dark:border-blue-700/50",
    bottomShadow:
      "0 -4px 20px rgba(0,0,0,0.3), 0 -1px 0 rgba(255,255,255,0.12)",
    leftSidebar: "bg-transparent border-r border-white/5",
    rightSidebar: "bg-transparent border-l border-white/5",
  },
};

export const STUDIO_CHROME_THEME_LIST: StudioChromeTheme[] = [
  STUDIO_CHROME_THEMES["obsidian-blue"],
  STUDIO_CHROME_THEMES["obsidian-gold"],
  STUDIO_CHROME_THEMES["classic"],
];

export function getStudioChromeTheme(id?: string): StudioChromeTheme {
  if (id && id in STUDIO_CHROME_THEMES) {
    return STUDIO_CHROME_THEMES[id as StudioChromeThemeId];
  }
  return STUDIO_CHROME_THEMES["obsidian-blue"];
}

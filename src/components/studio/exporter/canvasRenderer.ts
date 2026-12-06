import { normalizeOptions, isCorrectOption, optionLetter } from "@/components/studio/player/questions";
import { toBn } from "@/lib/wb-board";
import type { ExportThemeId } from "./types";

export interface LaunchAssets {
  student?: HTMLImageElement;
  bldg?: HTMLImageElement;
  books?: HTMLImageElement;
  emb?: HTMLImageElement;
  logo?: HTMLImageElement;
  deBadge?: HTMLImageElement;
  trophy?: HTMLImageElement;
}

const FONT_STACK = "'Hind Siliguri', 'Noto Sans Bengali', system-ui, -apple-system, sans-serif";
const GOLD = "#FFC62A";

function loadImage(src: string): Promise<HTMLImageElement | undefined> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(undefined);
    img.src = src;
  });
}

export async function preloadLaunchAssets(): Promise<LaunchAssets> {
  const [student, bldg, books, emb, logo, deBadge, trophy] = await Promise.all([
    loadImage("/launch/student.jpg"),
    loadImage("/launch/bldg.jpg"),
    loadImage("/launch/books.jpg"),
    loadImage("/launch/emb.png"),
    loadImage("/launch/logo.png"),
    loadImage("/launch/de-badge.jpg"),
    loadImage("/launch/trophy.png"),
  ]);
  return { student, bldg, books, emb, logo, deBadge, trophy };
}

function cleanText(raw?: string): string {
  if (!raw) return "";
  return String(raw)
    .replace(/!\[.*?\]\(.*?\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_`#>~]/g, "")
    .replace(/\$\$?/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 4,
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [""];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const test = current + " " + words[i];
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length === maxLines - 1) {
        // Append rest with ellipsis if needed
        const rest = [current, ...words.slice(i + 1)].join(" ");
        let trimmed = rest;
        while (trimmed.length > 3 && ctx.measureText(trimmed + "…").width > maxWidth) {
          trimmed = trimmed.slice(0, -1);
        }
        lines.push(rest.length === trimmed.length ? trimmed : trimmed + "…");
        return lines;
      }
    }
  }
  lines.push(current);
  return lines;
}

function drawStudioBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  theme: ExportThemeId,
) {
  const grad = ctx.createRadialGradient(w * 0.5, h * 0.35, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
  if (theme === "obsidian-gold") {
    grad.addColorStop(0, "#1c1506");
    grad.addColorStop(0.5, "#0b1120");
    grad.addColorStop(1, "#05070e");
  } else {
    grad.addColorStop(0, "#14377a");
    grad.addColorStop(0.5, "#091838");
    grad.addColorStop(1, "#050b18");
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural grid
  ctx.save();
  ctx.strokeStyle =
    theme === "obsidian-gold"
      ? "rgba(251, 191, 36, 0.05)"
      : "rgba(96, 165, 250, 0.06)";
  ctx.lineWidth = 1;
  const step = 44;
  for (let x = 0; x < w; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawGoldPill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  text: string,
  fontSize: number,
  italic = false,
) {
  ctx.save();
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, "#ffe27a");
  g.addColorStop(1, "#f2a900");
  ctx.shadowColor = "rgba(0,0,0,0.35)";
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  roundRect(ctx, x, y, w, h, radius);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowColor = "transparent";

  ctx.fillStyle = "#1a1200";
  ctx.font = `${italic ? "italic " : ""}800 ${fontSize}px ${FONT_STACK}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + w / 2, y + h / 2 + 2, w - 32);
  ctx.restore();
}

export function drawLaunchFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  progress: number, // 0..1
  params: {
    title: string;
    taxonomy: string;
    totalQuestions: number;
    durationMin?: number;
    typeLabel?: string;
    uiLang: "bn" | "en";
    theme: ExportThemeId;
    assets: LaunchAssets;
  },
) {
  const isVertical = h > w;
  const s = w / (isVertical ? 1080 : 1920);
  ctx.save();
  drawStudioBackground(ctx, w, h, params.theme);
  ctx.scale(s, s);
  const VW = isVertical ? 1080 : 1920;
  const VH = isVertical ? Math.round(h / s) : Math.round(h / s);

  const ease = Math.min(1, progress * 3.2);
  const fade = Math.min(1, progress * 4);

  // Decorative side images on landscape
  if (!isVertical) {
    if (params.assets.student) {
      ctx.save();
      ctx.globalAlpha = 0.72 * fade;
      ctx.drawImage(params.assets.student, 0, 0, 520, Math.round(VH * 0.56));
      const fadeGrad = ctx.createLinearGradient(200, 0, 520, 0);
      fadeGrad.addColorStop(0, "rgba(9,24,56,0)");
      fadeGrad.addColorStop(1, "rgba(9,24,56,1)");
      ctx.fillStyle = fadeGrad;
      ctx.fillRect(0, 0, 520, Math.round(VH * 0.56));
      const fadeBot = ctx.createLinearGradient(0, VH * 0.35, 0, VH * 0.56);
      fadeBot.addColorStop(0, "rgba(9,24,56,0)");
      fadeBot.addColorStop(1, "rgba(9,24,56,1)");
      ctx.fillStyle = fadeBot;
      ctx.fillRect(0, 0, 520, Math.round(VH * 0.56));
      ctx.restore();
    }
    if (params.assets.bldg) {
      ctx.save();
      ctx.globalAlpha = 0.68 * fade;
      ctx.drawImage(params.assets.bldg, VW - 560, 0, 560, Math.round(VH * 0.52));
      const fadeGrad = ctx.createLinearGradient(VW - 560, 0, VW - 220, 0);
      fadeGrad.addColorStop(0, "rgba(9,24,56,1)");
      fadeGrad.addColorStop(1, "rgba(9,24,56,0)");
      ctx.fillStyle = fadeGrad;
      ctx.fillRect(VW - 560, 0, 560, Math.round(VH * 0.52));
      ctx.restore();
    }
    if (params.assets.books) {
      ctx.save();
      ctx.globalAlpha = 0.85 * fade;
      ctx.drawImage(params.assets.books, 0, VH - 210, 340, 210);
      ctx.restore();
    }
  }

  // Center Emblem & Logo
  const centerX = VW / 2;
  const centerStartY = isVertical ? VH * 0.14 : VH * 0.09;

  ctx.save();
  ctx.globalAlpha = fade;
  ctx.translate(0, (1 - ease) * 28);

  if (params.assets.emb) {
    const embW = isVertical ? 260 : 320;
    const embH = Math.round(embW * (133 / 295));
    ctx.drawImage(params.assets.emb, centerX - embW / 2, centerStartY, embW, embH);
  }
  if (params.assets.logo) {
    const logoW = isVertical ? 600 : 690;
    const logoH = Math.round(logoW * (106 / 640));
    ctx.drawImage(
      params.assets.logo,
      centerX - logoW / 2,
      centerStartY + (isVertical ? 96 : 114),
      logoW,
      logoH,
    );
  }

  const pillY = centerStartY + (isVertical ? 220 : 254);
  drawGoldPill(
    ctx,
    centerX - (isVertical ? 230 : 270),
    pillY,
    isVertical ? 460 : 540,
    78,
    39,
    params.typeLabel || "Mock Test",
    48,
    true,
  );

  // Main Title
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  const titleFont = isVertical ? 54 : 64;
  ctx.font = `800 ${titleFont}px ${FONT_STACK}`;
  const titleLines = wrapLines(ctx, cleanText(params.title) || "DeshExam Mock Test", isVertical ? 940 : 880, 2);
  let ty = pillY + 105;
  for (const line of titleLines) {
    ctx.fillText(line, centerX, ty);
    ty += titleFont * 1.24;
  }

  // Taxonomy Badge
  if (params.taxonomy) {
    drawGoldPill(
      ctx,
      centerX - (isVertical ? 280 : 280),
      ty + 14,
      560,
      64,
      16,
      params.taxonomy,
      32,
    );
    ty += 98;
  }

  // Tagline
  ctx.fillStyle = "#e2e8f0";
  ctx.font = `600 ${isVertical ? 28 : 30}px ${FONT_STACK}`;
  ctx.fillText(
    params.uiLang === "bn"
      ? "— নিজেকে যাচাই করুন, এগিয়ে যান আরও দূরে... —"
      : "— Test Your Knowledge, Level Up —",
    centerX,
    ty + 18,
  );

  // Info Cards
  const qVal = params.uiLang === "bn" ? `${toBn(params.totalQuestions)}টি` : `${params.totalQuestions}`;
  const durVal = params.durationMin
    ? params.uiLang === "bn"
      ? `${toBn(params.durationMin)} মিনিট`
      : `${params.durationMin} Min`
    : params.uiLang === "bn"
      ? `${toBn(Math.max(5, params.totalQuestions))} মিনিট`
      : `${Math.max(5, params.totalQuestions)} Min`;

  if (!isVertical) {
    // Bottom-right Exam Info Box
    const boxX = VW - 490;
    const boxY = VH - 360;
    roundRect(ctx, boxX, boxY, 450, 310, 24);
    ctx.fillStyle = "rgba(13,35,85,0.85)";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(96,165,250,0.45)";
    ctx.stroke();

    drawGoldPill(ctx, boxX + 45, boxY - 28, 360, 58, 29, "📋 পরীক্ষার তথ্য", 30);

    const rows = [
      ["❓", params.uiLang === "bn" ? "মোট প্রশ্ন" : "Questions", qVal],
      ["⏱️", params.uiLang === "bn" ? "সময়" : "Duration", durVal],
      ["📶", params.uiLang === "bn" ? "স্তর" : "Level", params.uiLang === "bn" ? "সহজ - মাঝারি" : "Medium"],
    ];
    rows.forEach(([ic, lbl, val], idx) => {
      const ry = boxY + 62 + idx * 78;
      ctx.fillStyle = "#ffffff";
      ctx.font = `600 28px ${FONT_STACK}`;
      ctx.textAlign = "left";
      ctx.fillText(`${ic}  ${lbl}`, boxX + 28, ry);
      ctx.fillStyle = GOLD;
      ctx.font = `800 28px ${FONT_STACK}`;
      ctx.textAlign = "right";
      ctx.fillText(val, boxX + 422, ry);
      if (idx < rows.length - 1) {
        ctx.fillStyle = "rgba(255,255,255,0.14)";
        ctx.fillRect(boxX + 24, ry + 48, 402, 1);
      }
    });

    // Bottom-left Features Box
    const fx = 36;
    const fy = VH - 460;
    roundRect(ctx, fx, fy, 420, 230, 24);
    ctx.fillStyle = "rgba(13,35,85,0.85)";
    ctx.fill();
    ctx.strokeStyle = "rgba(96,165,250,0.45)";
    ctx.stroke();
    ["🎯  সঠিক প্রস্তুতি", "📊  শক্তি মূল্যায়ন", "💡  উন্নতির পরিকল্পনা"].forEach((txt, idx) => {
      ctx.fillStyle = "#ffffff";
      ctx.font = `600 28px ${FONT_STACK}`;
      ctx.textAlign = "left";
      ctx.fillText(txt, fx + 28, fy + 40 + idx * 68);
    });
  } else {
    // Vertical Info Row
    const cardY = ty + 84;
    roundRect(ctx, 70, cardY, 940, 170, 26);
    ctx.fillStyle = "rgba(13,35,85,0.85)";
    ctx.fill();
    ctx.strokeStyle = "rgba(96,165,250,0.45)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = `700 34px ${FONT_STACK}`;
    ctx.textAlign = "center";
    ctx.fillText(`❓ মোট প্রশ্ন: ${qVal}   •   ⏱️ সময়: ${durVal}`, centerX, cardY + 46);
    ctx.fillStyle = GOLD;
    ctx.font = `700 30px ${FONT_STACK}`;
    ctx.fillText("🎯 সঠিক প্রস্তুতি  •  📊 শক্তি মূল্যায়ন", centerX, cardY + 106);
  }

  // Pulsing Start Banner
  const pulse = 1 + 0.025 * Math.sin(progress * Math.PI * 6);
  const ctaW = isVertical ? 680 : 660;
  const ctaH = 98;
  const ctaY = isVertical ? VH - 280 : VH - 142;
  ctx.save();
  ctx.translate(centerX, ctaY + ctaH / 2);
  ctx.scale(pulse, pulse);
  drawGoldPill(ctx, -ctaW / 2, -ctaH / 2, ctaW, ctaH, 49, "▶  শুরু করা যাক »", 44);
  ctx.restore();

  ctx.restore();
  ctx.restore();
}

export function drawQuestionFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  params: {
    question: any;
    qIndex: number;
    total: number;
    testTitle: string;
    taxonomy: string;
    uiLang: "bn" | "en";
    theme: ExportThemeId;
    relSec: number;
    readEndRel: number;
    countdownEndRel: number;
    revealEndRel: number;
    countdownTotalSec: number;
    includeExplanation: boolean;
    assets: LaunchAssets;
  },
) {
  const isVertical = h > w;
  const VW = isVertical ? 1080 : 1920;
  const s = w / VW;
  const VH = Math.round(h / s);

  const isRevealed = params.relSec >= params.countdownEndRel;
  const inCountdown = params.relSec >= params.readEndRel && params.relSec < params.countdownEndRel;
  const remainingSec = inCountdown
    ? Math.max(1, Math.ceil(params.countdownEndRel - params.relSec))
    : 0;
  const countdownProgress = inCountdown
    ? Math.max(0, Math.min(1, (params.countdownEndRel - params.relSec) / Math.max(0.1, params.countdownTotalSec)))
    : 0;

  ctx.save();
  // Clean full-bleed DeshExamQuiz stage background (soft dark indigo/slate ambient glow, no outer bars)
  const bgGrad = ctx.createLinearGradient(0, 0, w, h);
  if (params.theme === "obsidian-gold") {
    bgGrad.addColorStop(0, "#0b0f1c");
    bgGrad.addColorStop(0.5, "#111827");
    bgGrad.addColorStop(1, "#0a0e1a");
  } else {
    bgGrad.addColorStop(0, "#0a1020");
    bgGrad.addColorStop(0.5, "#111a2e");
    bgGrad.addColorStop(1, "#0d1322");
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Soft ambient corner glows matching DeshExamQuiz stage
  const g1 = ctx.createRadialGradient(w * 0.15, h * 0.12, 0, w * 0.15, h * 0.12, w * 0.55);
  g1.addColorStop(0, "rgba(59, 130, 246, 0.14)");
  g1.addColorStop(1, "rgba(59, 130, 246, 0)");
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, w, h);

  const g2 = ctx.createRadialGradient(w * 0.85, h * 0.88, 0, w * 0.85, h * 0.88, w * 0.55);
  g2.addColorStop(0, params.theme === "obsidian-gold" ? "rgba(245, 158, 11, 0.12)" : "rgba(99, 102, 241, 0.14)");
  g2.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, w, h);

  ctx.scale(s, s);

  const footerH = 24;
  const accentColor = params.theme === "obsidian-gold" ? GOLD : "#38bdf8";

  // Main Content Area Bounds (clean full-screen stage without top/bottom broadcast bars)
  const padX = isVertical ? 56 : 130;
  const contentW = VW - padX * 2;
  const hasExpVisible = Boolean(isRevealed && params.includeExplanation && cleanText(params.question?.explanation));
  let curY = isVertical ? 140 : hasExpVisible ? 56 : 112;

  // Top-Left Sleek Question Ribbon Badge (Gold square icon + প্রশ্ন ০১ / ১০ + angled // slashes)
  const ribbonW = isVertical ? 320 : 325;
  const ribbonH = isVertical ? 64 : 62;
  ctx.save();
  roundRect(ctx, padX, curY, ribbonW, ribbonH, 16);
  const ribGrad = ctx.createLinearGradient(padX, curY, padX + ribbonW, curY);
  ribGrad.addColorStop(0, "#091a42");
  ribGrad.addColorStop(1, "#102a6b");
  ctx.fillStyle = ribGrad;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(56, 189, 248, 0.6)";
  ctx.stroke();

  // Gold icon box inside ribbon
  const iconSize = 40;
  roundRect(ctx, padX + 12, curY + (ribbonH - iconSize) / 2, iconSize, iconSize, 10);
  ctx.fillStyle = GOLD;
  ctx.fill();
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 2.5;
  ctx.lineCap = "round";
  for (let li = 0; li < 3; li++) {
    const ly = curY + (ribbonH - iconSize) / 2 + 12 + li * 8;
    ctx.beginPath();
    ctx.moveTo(padX + 21, ly);
    ctx.lineTo(padX + 43, ly);
    ctx.stroke();
  }

  const qCurStr = params.uiLang === "bn" ? toBn(params.qIndex + 1).padStart(2, "০") : String(params.qIndex + 1).padStart(2, "0");
  const qTotStr = params.uiLang === "bn" ? toBn(params.total).padStart(2, "০") : String(params.total).padStart(2, "0");
  const prefixStr = params.uiLang === "bn" ? "প্রশ্ন " : "Q ";
  ctx.font = `800 ${isVertical ? 26 : 26}px ${FONT_STACK}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  let tx = padX + 66;
  ctx.fillStyle = "#e2e8f0";
  ctx.fillText(prefixStr, tx, curY + ribbonH / 2 + 1);
  tx += ctx.measureText(prefixStr).width;
  ctx.fillStyle = GOLD;
  ctx.font = `900 ${isVertical ? 30 : 30}px ${FONT_STACK}`;
  ctx.fillText(qCurStr, tx, curY + ribbonH / 2 + 1);
  tx += ctx.measureText(qCurStr).width;
  ctx.fillStyle = "#94a3b8";
  ctx.font = `700 ${isVertical ? 24 : 24}px ${FONT_STACK}`;
  ctx.fillText(` / ${qTotStr}`, tx, curY + ribbonH / 2 + 1);

  // Decorative angled // slashes to the right of the ribbon
  const slashX = padX + ribbonW + 14;
  ctx.lineWidth = 4.5;
  ctx.lineCap = "round";
  ctx.strokeStyle = GOLD;
  ctx.beginPath();
  ctx.moveTo(slashX, curY + ribbonH - 12);
  ctx.lineTo(slashX + 12, curY + 12);
  ctx.stroke();
  ctx.strokeStyle = accentColor;
  ctx.beginPath();
  ctx.moveTo(slashX + 15, curY + ribbonH - 12);
  ctx.lineTo(slashX + 27, curY + 12);
  ctx.stroke();
  ctx.restore();

  // Top-Right Marks (+১ নম্বর) & Difficulty (সহজ) Pills
  const rawDiff = String(params.question?.difficulty || params.question?.level || "easy").toLowerCase();
  const diffLabel =
    params.uiLang === "bn"
      ? rawDiff.includes("hard") || rawDiff.includes("কঠিন")
        ? "কঠিন"
        : rawDiff.includes("med") || rawDiff.includes("মাঝারি")
          ? "মাঝারি"
          : "সহজ"
      : rawDiff.includes("hard")
        ? "Hard"
        : rawDiff.includes("med")
          ? "Medium"
          : "Easy";

  const diffW = 148;
  const marksW = 176;
  const pillGap = 14;
  const diffX = padX + contentW - diffW;
  const marksX = diffX - pillGap - marksW;
  const pillH = ribbonH - 10;
  const pillTop = curY + 5;

  // Green Marks Pill
  roundRect(ctx, marksX, pillTop, marksW, pillH, pillH / 2);
  ctx.fillStyle = "#16a34a";
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = `800 22px ${FONT_STACK}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const marksStr = params.uiLang === "bn" ? `★ +${toBn(params.question?.marks ?? 1)} নম্বর` : `★ +${params.question?.marks ?? 1} Mark`;
  ctx.fillText(marksStr, marksX + marksW / 2, pillTop + pillH / 2 + 1);

  // Dark Slate Difficulty Pill
  roundRect(ctx, diffX, pillTop, diffW, pillH, pillH / 2);
  ctx.fillStyle = "#334155";
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
  ctx.stroke();
  ctx.fillStyle = "#f1f5f9";
  ctx.font = `800 21px ${FONT_STACK}`;
  ctx.fillText(`📊 ${diffLabel}`, diffX + diffW / 2, pillTop + pillH / 2 + 1);

  // Countdown Ring (if active in top-center)
  if (inCountdown) {
    const cx = isVertical ? padX + ribbonW + 85 : padX + contentW / 2;
    const cy = curY + ribbonH / 2;
    const r = isVertical ? 28 : 30;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * countdownProgress);
    ctx.strokeStyle = remainingSec <= 2 ? "#ef4444" : "#22c55e";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.stroke();

    ctx.fillStyle = remainingSec <= 2 ? "#fca5a5" : "#ffffff";
    ctx.font = `900 ${isVertical ? 26 : 28}px ${FONT_STACK}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(params.uiLang === "bn" ? toBn(remainingSec) : String(remainingSec), cx, cy + 2);
    ctx.restore();
  }

  curY += ribbonH + (isVertical ? 32 : 28);

  // Question Card (DeshExamQuiz.tsx authentic style: cycling top accent, 6 MetallicScrews, divider, floating Q pill)
  const qCardColors = ["#6366f1", "#3b82f6", "#10b981", "#f43f5e", "#f59e0b", "#a855f7"];
  const cardTopAccent = qCardColors[params.qIndex % qCardColors.length];
  const qText = cleanText(params.question?.questionText || params.question?.question || params.question?.title || "প্রশ্ন");
  const qFontSize = isVertical
    ? qText.length > 90
      ? 44
      : 52
    : qText.length > 100
      ? 46
      : 60;
  ctx.font = `800 ${qFontSize}px ${FONT_STACK}`;
  const qLines = wrapLines(ctx, qText, contentW - 110, 4);
  const qCardH = Math.max(isVertical ? 280 : 265, qLines.length * (qFontSize * 1.38) + 110);

  // Entrance slide-up
  const enterT = Math.min(1, params.relSec / 0.35);
  const enterOffset = (1 - Math.pow(1 - enterT, 3)) * 0 + (1 - enterT) * 20;
  const cardY = curY + enterOffset;

  ctx.save();
  ctx.globalAlpha = Math.min(1, params.relSec / 0.25);

  // Card body with subtle inner grid
  ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 12;
  roundRect(ctx, padX, cardY, contentW, qCardH, 24);
  ctx.fillStyle = "#0f172a";
  ctx.fill();
  ctx.shadowColor = "transparent";

  ctx.save();
  roundRect(ctx, padX, cardY, contentW, qCardH, 24);
  ctx.clip();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.045)";
  ctx.lineWidth = 1;
  for (let gx = padX; gx < padX + contentW; gx += 18) {
    ctx.beginPath();
    ctx.moveTo(gx, cardY);
    ctx.lineTo(gx, cardY + qCardH);
    ctx.stroke();
  }
  for (let gy = cardY; gy < cardY + qCardH; gy += 18) {
    ctx.beginPath();
    ctx.moveTo(padX, gy);
    ctx.lineTo(padX + contentW, gy);
    ctx.stroke();
  }
  // Cycling 5px top accent bar
  ctx.fillStyle = cardTopAccent;
  ctx.fillRect(padX, cardY, contentW, 5);
  ctx.restore();

  roundRect(ctx, padX, cardY, contentW, qCardH, 24);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "rgba(148, 163, 184, 0.26)";
  ctx.stroke();

  // 3 Top-Left + 3 Top-Right MetallicScrews (matching MetallicScrew.tsx)
  const drawMetallicScrew = (sx: number, sy: number, rotDeg: number) => {
    const r = isVertical ? 9 : 8.5;
    ctx.save();
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    const sg = ctx.createRadialGradient(sx - r * 0.3, sy - r * 0.3, 1, sx, sy, r);
    sg.addColorStop(0, "#f1f5f9");
    sg.addColorStop(0.55, "#94a3b8");
    sg.addColorStop(1, "#475569");
    ctx.fillStyle = sg;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(15, 23, 42, 0.65)";
    ctx.stroke();

    ctx.translate(sx, sy);
    ctx.rotate((rotDeg * Math.PI) / 180);
    ctx.strokeStyle = "rgba(30, 41, 59, 0.85)";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-r * 0.55, 0);
    ctx.lineTo(r * 0.55, 0);
    ctx.stroke();
    ctx.restore();
  };
  const screwY = cardY + 22;
  [15, 68, 125].forEach((rot, idx) => drawMetallicScrew(padX + 34 + idx * 24, screwY, rot));
  [35, 95, 155].forEach((rot, idx) => drawMetallicScrew(padX + contentW - 82 + idx * 24, screwY, rot));

  // Subtle horizontal divider under screws
  ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padX + 26, cardY + 42);
  ctx.lineTo(padX + contentW - 26, cardY + 42);
  ctx.stroke();

  // Question Text inside Card (Left-aligned bold typography matching DeshExamQuiz.tsx)
  ctx.fillStyle = "#f8fafc";
  ctx.font = `800 ${qFontSize}px ${FONT_STACK}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  const lineH = qFontSize * 1.38;
  const textStartY = cardY + 56 + (qCardH - 64 - (qLines.length - 1) * lineH) / 2;
  qLines.forEach((line, idx) => {
    ctx.fillText(line, padX + 52, textStartY + idx * lineH);
  });
  ctx.restore();

  curY += qCardH + (isVertical ? 32 : 28);

  // Options Grid (DeshExamQuiz Google palette: #4285F4, #34A853, #F9AB00, #EA4335)
  const rawOptions = normalizeOptions(params.question);
  const options =
    rawOptions.length > 0
      ? rawOptions.slice(0, 4)
      : [
          { key: "a", text: "অপশন ক" },
          { key: "b", text: "অপশন খ" },
          { key: "c", text: "অপশন গ" },
          { key: "d", text: "অপশন ঘ" },
        ];

  const badgeColors = ["#4285F4", "#34A853", "#F9AB00", "#EA4335"];
  const cols = isVertical ? 1 : 2;
  const gapX = 32;
  const gapY = isVertical ? 26 : 26;
  const optW = isVertical ? contentW : (contentW - gapX) / 2;
  const optH = isVertical ? 132 : 122;

  options.forEach((opt, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const ox = padX + col * (optW + gapX);
    const oy = curY + row * (optH + gapY);

    const optDelay = 0.12 + idx * 0.08;
    const optAlpha = Math.max(0, Math.min(1, (params.relSec - optDelay) / 0.28));
    const isCorrect = isCorrectOption(params.question, opt.key);
    const baseColor = badgeColors[idx % badgeColors.length];

    ctx.save();
    if (isRevealed) {
      ctx.globalAlpha = isCorrect ? 1 : 0.72;
    } else {
      ctx.globalAlpha = optAlpha;
    }

    roundRect(ctx, ox, oy, optW, optH, 16);
    if (isRevealed && isCorrect) {
      ctx.shadowColor = "rgba(52, 168, 83, 0.45)";
      ctx.shadowBlur = 22;
      ctx.fillStyle = "#064e3b";
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#34A853";
      ctx.stroke();
    } else if (isRevealed) {
      ctx.fillStyle = "rgba(69, 26, 3, 0.42)";
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "rgba(234, 179, 8, 0.45)";
      ctx.stroke();
    } else {
      ctx.fillStyle = "rgba(30, 41, 59, 0.88)";
      ctx.fill();
      ctx.lineWidth = 1.75;
      ctx.strokeStyle = `${baseColor}66`;
      ctx.stroke();
    }

    // Option Letter Circle
    const circleR = isVertical ? 32 : 30;
    const cx = ox + 52;
    const cy = oy + optH / 2;
    ctx.beginPath();
    ctx.arc(cx, cy, circleR, 0, Math.PI * 2);
    ctx.fillStyle = isRevealed && isCorrect ? "#34A853" : isRevealed ? "#a16207" : baseColor;
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${isVertical ? 32 : 30}px ${FONT_STACK}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const letter =
      params.uiLang === "bn" ? optionLetter(idx, opt.key) : opt.key.toUpperCase();
    ctx.fillText(letter, cx, cy + 2);

    // Option Text
    const oText = cleanText(opt.text);
    const oFont = isVertical ? (oText.length > 35 ? 32 : 40) : oText.length > 35 ? 32 : 40;
    ctx.fillStyle = isRevealed && isCorrect ? "#ecfdf5" : "#f8fafc";
    ctx.font = `700 ${oFont}px ${FONT_STACK}`;
    ctx.textAlign = "left";
    ctx.fillText(oText, ox + 102, cy + 2, optW - (isRevealed && isCorrect ? 172 : 124));

    // Checkmark on correct option when revealed
    if (isRevealed && isCorrect) {
      const checkX = ox + optW - 42;
      ctx.beginPath();
      ctx.arc(checkX, cy, 23, 0, Math.PI * 2);
      ctx.fillStyle = "#34A853";
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(checkX - 9, cy);
      ctx.lineTo(checkX - 2, cy + 7);
      ctx.lineTo(checkX + 10, cy - 8);
      ctx.stroke();
    }

    ctx.restore();
  });

  // Explanation Box (Shown after Reveal when enabled)
  const expText = cleanText(params.question?.explanation);
  const rowsCount = Math.ceil(options.length / cols);
  const afterOptsY = curY + rowsCount * optH + (rowsCount - 1) * gapY + (isVertical ? 34 : 26);

  if (isRevealed && params.includeExplanation && expText) {
    const revealElapsed = Math.max(0, params.relSec - params.countdownEndRel);
    const expAlpha = Math.min(1, revealElapsed / 0.35);
    const expFont = isVertical ? 28 : 25;
    ctx.font = `600 ${expFont}px ${FONT_STACK}`;
    const expLines = wrapLines(ctx, expText, contentW - 72, isVertical ? 5 : 3);
    const expH = Math.max(116, expLines.length * (expFont * 1.35) + 64);

    if (afterOptsY + expH < VH - footerH - 12) {
      ctx.save();
      ctx.globalAlpha = expAlpha;
      roundRect(ctx, padX, afterOptsY, contentW, expH, 20);
      ctx.fillStyle = "rgba(15, 31, 61, 0.92)";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(251, 191, 36, 0.55)";
      ctx.stroke();

      // Label badge
      roundRect(ctx, padX + 24, afterOptsY + 14, isVertical ? 140 : 124, 34, 17);
      ctx.fillStyle = GOLD;
      ctx.fill();
      ctx.fillStyle = "#1a1200";
      ctx.font = `800 18px ${FONT_STACK}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(params.uiLang === "bn" ? "💡 ব্যাখ্যা" : "💡 Explain", padX + (isVertical ? 94 : 86), afterOptsY + 31);

      ctx.fillStyle = "#e2e8f0";
      ctx.font = `600 ${expFont}px ${FONT_STACK}`;
      ctx.textAlign = "left";
      expLines.forEach((l, li) => {
        ctx.fillText(l, padX + 28, afterOptsY + 72 + li * (expFont * 1.35));
      });
      ctx.restore();
    }
  }

  // Celebratory Confetti Particles right after Answer Reveal
  if (isRevealed) {
    const burstElapsed = params.relSec - params.countdownEndRel;
    if (burstElapsed >= 0 && burstElapsed < 2.2) {
      const confettiColors = ["#22c55e", "#facc15", "#38bdf8", "#f472b6", "#fb923c"];
      for (let i = 0; i < 24; i++) {
        const angle = (i / 24) * Math.PI * 2;
        const dist = (120 + (i % 5) * 95) * Math.min(1, burstElapsed / 1.1);
        const px = VW / 2 + Math.cos(angle) * dist;
        const py = VH * 0.48 + Math.sin(angle) * dist * 0.65 + burstElapsed * burstElapsed * 65;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - burstElapsed / 2.2);
        ctx.translate(px, py);
        ctx.rotate(burstElapsed * 4 + i);
        ctx.fillStyle = confettiColors[i % confettiColors.length];
        ctx.fillRect(-6, -4, 12, 8);
        ctx.restore();
      }
    }
  }

  ctx.restore();
}

export function drawResultFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  progress: number,
  params: {
    title: string;
    totalQuestions: number;
    uiLang: "bn" | "en";
    theme: ExportThemeId;
    assets: LaunchAssets;
  },
) {
  const isVertical = h > w;
  const VW = isVertical ? 1080 : 1920;
  const s = w / VW;
  const VH = Math.round(h / s);

  ctx.save();
  drawStudioBackground(ctx, w, h, params.theme);
  ctx.scale(s, s);

  // Falling golden confetti
  const colors = [GOLD, "#38bdf8", "#34d399"];
  for (let i = 0; i < 28; i++) {
    const cx = (i * 197 + 40) % (VW - 40);
    const cy = ((progress * (450 + (i % 4) * 140) + i * 73) % (VH + 80)) - 40;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(progress * 6 + i);
    ctx.fillStyle = colors[i % colors.length];
    ctx.globalAlpha = 0.75;
    ctx.fillRect(-6, -10, 12, 20);
    ctx.restore();
  }

  const centerX = VW / 2;
  const fade = Math.min(1, progress * 3.5);
  ctx.globalAlpha = fade;

  // Trophy Image
  const trophySize = isVertical ? 260 : 250;
  const topY = isVertical ? VH * 0.2 : VH * 0.14;
  if (params.assets.trophy) {
    const tw = Math.round(trophySize * (415 / 240));
    ctx.drawImage(params.assets.trophy, centerX - tw / 2, topY, tw, trophySize);
  }

  // Golden Ribbon
  const ribY = topY + trophySize + 30;
  drawGoldPill(
    ctx,
    centerX - (isVertical ? 320 : 340),
    ribY,
    isVertical ? 640 : 680,
    96,
    20,
    params.uiLang === "bn" ? "মক টেস্ট সমাপ্ত!" : "Quiz Completed!",
    54,
  );

  // Title + Count
  ctx.fillStyle = "#ffffff";
  ctx.font = `800 ${isVertical ? 40 : 42}px ${FONT_STACK}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  const qStr =
    params.uiLang === "bn"
      ? `মোট ${toBn(params.totalQuestions)}টি প্রশ্ন`
      : `${params.totalQuestions} Questions`;
  const lines = wrapLines(ctx, `${cleanText(params.title)} • ${qStr}`, isVertical ? 940 : 1200, 2);
  let ty = ribY + 130;
  for (const line of lines) {
    ctx.fillText(line, centerX, ty);
    ty += 54;
  }

  // Engagement CTA Box
  const ctaBoxW = isVertical ? 920 : 1080;
  const ctaBoxH = isVertical ? 160 : 120;
  const ctaBoxY = ty + 32;
  roundRect(ctx, centerX - ctaBoxW / 2, ctaBoxY, ctaBoxW, ctaBoxH, 24);
  ctx.fillStyle = "rgba(13,35,85,0.85)";
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = GOLD;
  ctx.stroke();

  ctx.fillStyle = GOLD;
  ctx.font = `800 ${isVertical ? 32 : 34}px ${FONT_STACK}`;
  ctx.textBaseline = "middle";
  ctx.fillText(
    params.uiLang === "bn"
      ? "👇 আপনার কতটি উত্তর সঠিক হলো কমেন্টে অবশ্যই জানান!"
      : "👇 Comment below how many answers you got right!",
    centerX,
    ctaBoxY + ctaBoxH / 2,
    ctaBoxW - 48,
  );

  ctx.fillStyle = "#cbd5e1";
  ctx.font = `700 ${isVertical ? 26 : 26}px ${FONT_STACK}`;
  ctx.fillText(
    "DeshExam.app • Like, Share & Subscribe 🔔",
    centerX,
    ctaBoxY + ctaBoxH + 54,
  );

  ctx.restore();
}

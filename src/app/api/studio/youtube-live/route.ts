import { NextResponse } from "next/server";
import { spawn, type ChildProcess } from "child_process";
import fs from "fs/promises";
import fsSync from "fs";
import path from "path";
import os from "os";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface StreamDestination {
  id: string;
  name: string;
  rtmpUrl: string;
  streamKey: string;
}

interface SavedStreamFile {
  name: string;
  path: string;
  size: number;
  isUrl?: boolean;
}

interface LiveStreamState {
  procs: Map<string, ChildProcess>;
  reconnectTimers: Map<string, ReturnType<typeof setTimeout>>;
  retryCounts: Map<string, number>;
  running: boolean;
  paused: boolean;
  startedAt: number | null;
  accumulatedSec: number;
  filename: string;
  files: SavedStreamFile[];
  activeIndex: number;
  playMode: "single" | "playlist";
  playlistFilePath: string | null;
  autoNext: boolean;
  shuffle: boolean;
  autoReconnect: boolean;
  loop: boolean;
  mode: string;
  bitrate: string;
  logoWatermark: boolean;
  tickerText: string;
  destinations: StreamDestination[];
  rtmpServer: string;
  activePlatforms: string[];
  logs: string[];
  lastError: string | null;
  sessionDir: string | null;
  generation: number;
}

const g = globalThis as unknown as { __deshexamYtLive?: LiveStreamState };

function getState(): LiveStreamState {
  if (!g.__deshexamYtLive) {
    g.__deshexamYtLive = {
      procs: new Map(),
      reconnectTimers: new Map(),
      retryCounts: new Map(),
      running: false,
      paused: false,
      startedAt: null,
      accumulatedSec: 0,
      filename: "",
      files: [],
      activeIndex: 0,
      playMode: "single",
      playlistFilePath: null,
      autoNext: true,
      shuffle: false,
      autoReconnect: true,
      loop: false,
      mode: "copy",
      bitrate: "4500k",
      logoWatermark: false,
      tickerText: "",
      destinations: [],
      rtmpServer: "rtmp://a.rtmp.youtube.com/live2",
      activePlatforms: [],
      logs: [],
      lastError: null,
      sessionDir: null,
      generation: 0,
    };
  }
  if (!g.__deshexamYtLive.procs) g.__deshexamYtLive.procs = new Map();
  if (!g.__deshexamYtLive.reconnectTimers) g.__deshexamYtLive.reconnectTimers = new Map();
  if (!g.__deshexamYtLive.retryCounts) g.__deshexamYtLive.retryCounts = new Map();
  if (!Array.isArray(g.__deshexamYtLive.files)) g.__deshexamYtLive.files = [];
  if (!Array.isArray(g.__deshexamYtLive.destinations)) g.__deshexamYtLive.destinations = [];
  return g.__deshexamYtLive;
}

function getSecretKeys(state: LiveStreamState): string[] {
  return state.destinations.map((d) => d.streamKey).filter(Boolean);
}

function pushLog(state: LiveStreamState, line: string, secretKeys?: string[]) {
  let safe = line.trim();
  if (!safe) return;
  const keys = secretKeys || getSecretKeys(state);
  for (const key of keys) {
    if (key) safe = safe.split(key).join("****");
  }
  state.logs.push(safe);
  if (state.logs.length > 50) {
    state.logs = state.logs.slice(-50);
  }
}

function getElapsedSec(state: LiveStreamState): number {
  const liveDelta =
    state.running && !state.paused && state.startedAt
      ? Math.max(0, Math.floor((Date.now() - state.startedAt) / 1000))
      : 0;
  return state.accumulatedSec + liveDelta;
}

function clearReconnectTimers(state: LiveStreamState) {
  for (const timer of state.reconnectTimers.values()) {
    clearTimeout(timer);
  }
  state.reconnectTimers.clear();
}

function killProcsOnly(state: LiveStreamState) {
  state.generation += 1;
  clearReconnectTimers(state);
  for (const [, proc] of state.procs.entries()) {
    try {
      proc.removeAllListeners("exit");
      proc.removeAllListeners("error");
      proc.kill("SIGTERM");
    } catch {
      try {
        proc.kill();
      } catch {}
    }
  }
  state.procs.clear();
}

function cleanupSessionFiles(state: LiveStreamState) {
  if (state.sessionDir) {
    const dir = state.sessionDir;
    state.sessionDir = null;
    fs.rm(dir, { recursive: true, force: true }).catch(() => {});
  }
  state.files = [];
  state.playlistFilePath = null;
}

function stopEverything(state: LiveStreamState) {
  killProcsOnly(state);
  state.retryCounts.clear();
  state.running = false;
  state.paused = false;
  state.startedAt = null;
  state.accumulatedSec = 0;
  state.activePlatforms = [];
  state.destinations = [];
  cleanupSessionFiles(state);
}

function parseDestinations(formData: FormData): StreamDestination[] {
  const rawJson = formData.get("destinations");
  if (typeof rawJson === "string" && rawJson.trim()) {
    try {
      const parsed = JSON.parse(rawJson);
      if (Array.isArray(parsed)) {
        return parsed
          .map((d: any, idx: number) => ({
            id: String(d?.id || `dest_${idx}`),
            name: String(d?.name || "RTMP"),
            rtmpUrl: String(d?.rtmpUrl || "").trim().replace(/\/+$/, ""),
            streamKey: String(d?.streamKey || "").trim(),
          }))
          .filter((d) => d.rtmpUrl && d.streamKey);
      }
    } catch {}
  }

  const streamKey = String(formData.get("streamKey") || "").trim();
  const rtmpUrl = String(formData.get("rtmpUrl") || "rtmp://a.rtmp.youtube.com/live2")
    .trim()
    .replace(/\/+$/, "");
  if (streamKey && rtmpUrl) {
    return [{ id: "youtube", name: "YouTube Live", rtmpUrl, streamKey }];
  }
  return [];
}

function normalizeVideoUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  const driveFileMatch = trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (driveFileMatch?.[1]) {
    return `https://drive.google.com/uc?export=download&id=${driveFileMatch[1]}&confirm=t`;
  }
  const driveOpenMatch = trimmed.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/);
  if (driveOpenMatch?.[1]) {
    return `https://drive.google.com/uc?export=download&id=${driveOpenMatch[1]}&confirm=t`;
  }
  return trimmed;
}

function parseVideoUrls(formData: FormData): SavedStreamFile[] {
  const rawJson = formData.get("videoUrls");
  if (typeof rawJson !== "string" || !rawJson.trim()) return [];
  try {
    const parsed = JSON.parse(rawJson);
    if (!Array.isArray(parsed)) return [];
    const results: SavedStreamFile[] = [];
    for (let i = 0; i < parsed.length; i++) {
      const item = parsed[i];
      const rawUrl = typeof item === "string" ? item : String(item?.url || "");
      const url = normalizeVideoUrl(rawUrl);
      if (!url.startsWith("http://") && !url.startsWith("https://")) continue;
      const fallbackName = (() => {
        try {
          const u = new URL(url);
          const base = decodeURIComponent(u.pathname.split("/").pop() || "");
          return base || `Video URL #${i + 1}`;
        } catch {
          return `Video URL #${i + 1}`;
        }
      })();
      results.push({
        name: typeof item === "object" && item?.name ? String(item.name) : fallbackName,
        path: url,
        size: 0,
        isUrl: true,
      });
    }
    return results;
  } catch {
    return [];
  }
}

function findLogoPath(): string | null {
  const candidates = [
    path.join(process.cwd(), "public", "launch", "logo.png"),
    path.join(process.cwd(), "public", "image", "logo.png"),
    path.join(process.cwd(), "public", "icons", "icon-192x192.png"),
  ];
  for (const p of candidates) {
    if (fsSync.existsSync(p)) return p;
  }
  return null;
}

function findDrawtextFont(): string | null {
  const candidates = [
    "C:/Windows/Fonts/Nirmala.ttf",
    "C:/Windows/Fonts/arial.ttf",
    "/usr/share/fonts/truetype/noto/NotoSansBengali-Bold.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
  ];
  for (const p of candidates) {
    if (fsSync.existsSync(p)) return p;
  }
  return null;
}

function escapeDrawtext(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/:/g, "\\:")
    .replace(/'/g, "\\'")
    .replace(/%/g, "\\%");
}

function buildFfmpegArgs(params: {
  inputPath: string;
  isUrl?: boolean;
  isPlaylist: boolean;
  dest: StreamDestination;
  loop: boolean;
  mode: string;
  bitrate: string;
  seekSec: number;
  logoWatermark: boolean;
  tickerText: string;
}): string[] {
  const {
    inputPath,
    isUrl,
    isPlaylist,
    dest,
    loop,
    mode,
    bitrate,
    seekSec,
    logoWatermark,
    tickerText,
  } = params;
  const allowedBitrates = new Set(["2500k", "4500k", "6000k"]);
  const safeBitrate = allowedBitrates.has(bitrate) ? bitrate : "4500k";
  const bufsize =
    safeBitrate === "6000k" ? "12000k" : safeBitrate === "2500k" ? "5000k" : "9000k";

  const args: string[] = [];
  if (isUrl && !isPlaylist) {
    args.push("-reconnect", "1", "-reconnect_streamed", "1", "-reconnect_delay_max", "5");
  }
  if (loop) {
    args.push("-stream_loop", "-1");
  }
  if (!isPlaylist && seekSec > 1) {
    args.push("-ss", String(seekSec));
  }
  args.push("-re");
  if (isPlaylist) {
    args.push("-f", "concat", "-safe", "0");
  }
  args.push("-i", inputPath);

  const useEncode = mode !== "copy";
  const logoPath = useEncode && logoWatermark ? findLogoPath() : null;
  const cleanTicker = useEncode ? tickerText.trim() : "";

  if (logoPath) {
    args.push("-i", logoPath);
  }

  if (!useEncode) {
    args.push("-c:v", "copy", "-c:a", "copy");
  } else {
    const filterParts: string[] = [];
    let currentVideoLabel = "[0:v]";

    if (logoPath) {
      filterParts.push("[1:v]scale=110:-1[lg]");
      filterParts.push(`${currentVideoLabel}[lg]overlay=W-w-24:24[v1]`);
      currentVideoLabel = "[v1]";
    }

    if (cleanTicker) {
      const fontPath = findDrawtextFont();
      const fontClause = fontPath
        ? `fontfile='${fontPath.replace(/\\/g, "/").replace(/:/g, "\\:")}':`
        : "";
      const escapedText = escapeDrawtext(cleanTicker);
      filterParts.push(
        `${currentVideoLabel}drawbox=x=0:y=ih-52:w=iw:h=52:color=black@0.68:t=fill,` +
          `drawtext=${fontClause}text='${escapedText}':fontcolor=white:fontsize=26:y=h-38:x=w-mod(t*120\\,w+tw)[vout]`,
      );
      currentVideoLabel = "[vout]";
    }

    if (filterParts.length > 0) {
      args.push("-filter_complex", filterParts.join(";"), "-map", currentVideoLabel, "-map", "0:a?");
    }

    args.push(
      "-c:v",
      "libx264",
      "-preset",
      "veryfast",
      "-b:v",
      safeBitrate,
      "-maxrate",
      safeBitrate,
      "-bufsize",
      bufsize,
      "-pix_fmt",
      "yuv420p",
      "-g",
      "60",
      "-c:a",
      "aac",
      "-b:a",
      "128k",
      "-ar",
      "44100",
    );
  }

  args.push("-flvflags", "no_duration_filesize", "-f", "flv", `${dest.rtmpUrl}/${dest.streamKey}`);
  return args;
}

function pickNextIndex(state: LiveStreamState, direction: 1 | -1 = 1): number | null {
  const n = state.files.length;
  if (n <= 1) return state.loop ? 0 : null;

  if (state.shuffle && direction === 1) {
    const candidates = Array.from({ length: n }, (_, i) => i).filter(
      (i) => i !== state.activeIndex,
    );
    return candidates[Math.floor(Math.random() * candidates.length)] ?? 0;
  }

  const next = state.activeIndex + direction;
  if (next >= 0 && next < n) return next;
  if (state.loop) {
    return next < 0 ? n - 1 : 0;
  }
  return null;
}

function spawnSingleDestination(params: {
  state: LiveStreamState;
  dest: StreamDestination;
  inputPath: string;
  inputIsUrl: boolean;
  isPlaylist: boolean;
  useSingleFileLoop: boolean;
  seekSec: number;
  gen: number;
  onNormalFinish: () => void;
}) {
  const {
    state,
    dest,
    inputPath,
    inputIsUrl,
    isPlaylist,
    useSingleFileLoop,
    seekSec,
    gen,
    onNormalFinish,
  } = params;

  const secretKeys = getSecretKeys(state);
  const args = buildFfmpegArgs({
    inputPath,
    isUrl: inputIsUrl,
    isPlaylist,
    dest,
    loop: useSingleFileLoop,
    mode: state.mode,
    bitrate: state.bitrate,
    seekSec,
    logoWatermark: state.logoWatermark,
    tickerText: state.tickerText,
  });

  const spawnTime = Date.now();
  const proc = spawn("ffmpeg", args, { windowsHide: true });
  state.procs.set(dest.name, proc);
  state.activePlatforms = Array.from(state.procs.keys());

  proc.stderr?.on("data", (chunk: Buffer) => {
    const text = chunk.toString("utf8");
    for (const line of text.split(/\r?\n/)) {
      if (
        line.includes("frame=") ||
        line.includes("Error") ||
        line.includes("error") ||
        line.includes("Connection") ||
        line.includes("tls") ||
        line.includes("Output #0")
      ) {
        pushLog(state, `[${dest.name}] ${line}`, secretKeys);
      }
    }
  });

  proc.on("error", (err) => {
    if (state.generation !== gen) return;
    pushLog(state, `[${dest.name}] FFmpeg এরর: ${err.message}`, secretKeys);
    state.procs.delete(dest.name);
    state.activePlatforms = Array.from(state.procs.keys());
    if (state.procs.size === 0 && !state.paused && state.reconnectTimers.size === 0) {
      state.running = false;
      state.startedAt = null;
    }
  });

  proc.on("exit", (code) => {
    if (state.generation !== gen) return;
    pushLog(state, `[${dest.name}] ভিডিও শেষ/বন্ধ (code: ${code ?? "stopped"})`, secretKeys);
    state.procs.delete(dest.name);
    state.activePlatforms = Array.from(state.procs.keys());

    if (state.paused) return;

    // Normal end of file (code === 0) -> trigger auto-next once all destinations finish
    if (code === 0) {
      if (state.procs.size === 0) {
        onNormalFinish();
      }
      return;
    }

    // Abnormal drop -> Auto-Reconnect for this destination if enabled
    const ranSec = (Date.now() - spawnTime) / 1000;
    const prevRetries = ranSec > 30 ? 0 : state.retryCounts.get(dest.name) || 0;
    if (state.autoReconnect && prevRetries < 10) {
      const nextRetry = prevRetries + 1;
      state.retryCounts.set(dest.name, nextRetry);
      pushLog(
        state,
        `🔄 [${dest.name}] কানেকশন ড্রপ হয়েছে — ৫ সেকেন্ড পর অটো-রিকানেক্ট চেষ্টা (#${nextRetry})...`,
        secretKeys,
      );
      const timer = setTimeout(() => {
        state.reconnectTimers.delete(dest.name);
        if (state.generation !== gen || state.paused || !state.running) return;
        const resumeOffset = getElapsedSec(state);
        spawnSingleDestination({
          state,
          dest,
          inputPath,
          inputIsUrl,
          isPlaylist,
          useSingleFileLoop,
          seekSec: isPlaylist ? 0 : resumeOffset,
          gen,
          onNormalFinish,
        });
      }, 5000);
      state.reconnectTimers.set(dest.name, timer);
      return;
    }

    if (state.procs.size === 0 && state.reconnectTimers.size === 0) {
      state.running = false;
      state.startedAt = null;
    }
  });
}

async function launchStreamsForState(state: LiveStreamState, seekSec = 0) {
  killProcsOnly(state);
  const gen = state.generation;

  const isPlaylist =
    state.playMode === "playlist" &&
    state.files.length > 1 &&
    state.files.every((f) => !f.isUrl);
  let inputPath = "";
  let inputIsUrl = false;

  if (isPlaylist && state.sessionDir) {
    const playlistPath = path.join(state.sessionDir, "playlist.txt");
    const content = state.files
      .map((f) => `file '${f.path.replace(/'/g, "'\\''")}'`)
      .join("\n");
    await fs.writeFile(playlistPath, content, "utf8");
    state.playlistFilePath = playlistPath;
    inputPath = playlistPath;
    state.filename = `প্লেলিস্ট (${state.files.length}টি ভিডিও)`;
  } else {
    const idx = Math.max(0, Math.min(state.files.length - 1, state.activeIndex));
    state.activeIndex = idx;
    inputPath = state.files[idx].path;
    inputIsUrl = Boolean(state.files[idx].isUrl);
    state.filename = state.files[idx].name;
  }

  const secretKeys = getSecretKeys(state);
  const useSingleFileLoop =
    state.loop && (!state.autoNext || state.files.length <= 1 || isPlaylist);

  state.running = true;
  state.paused = false;
  state.startedAt = Date.now();
  state.activePlatforms = state.destinations.map((d) => d.name);

  pushLog(
    state,
    `লাইভ চালু: ${state.filename} ➔ ${state.activePlatforms.join(" + ")}${seekSec > 1 && !isPlaylist ? ` (${seekSec}s থেকে)` : ""}`,
    secretKeys,
  );

  const handleNormalFinish = () => {
    if (state.generation !== gen || state.paused) return;
    if (state.autoNext && !isPlaylist && state.files.length > 1 && state.destinations.length > 0) {
      const nextIdx = pickNextIndex(state, 1);
      if (nextIdx !== null) {
        state.activeIndex = nextIdx;
        state.accumulatedSec = 0;
        pushLog(
          state,
          `⏭ অটো সুইচ: পরবর্তী ভিডিও (#${nextIdx + 1} ${state.files[nextIdx].name}) চালু হচ্ছে...`,
          secretKeys,
        );
        launchStreamsForState(state, 0).catch((e) => {
          pushLog(state, `অটো সুইচ এরর: ${e?.message || e}`, secretKeys);
          state.running = false;
          state.startedAt = null;
        });
        return;
      }
    }
    state.running = false;
    state.startedAt = null;
  };

  for (const dest of state.destinations) {
    spawnSingleDestination({
      state,
      dest,
      inputPath,
      inputIsUrl,
      isPlaylist,
      useSingleFileLoop,
      seekSec,
      gen,
      onNormalFinish: handleNormalFinish,
    });
  }
}

export async function GET() {
  const state = getState();
  return NextResponse.json({
    running: state.running,
    paused: state.paused,
    startedAt: state.startedAt,
    elapsedSec: getElapsedSec(state),
    filename: state.filename,
    playMode: state.playMode,
    activeIndex: state.activeIndex,
    queuedFiles: state.files.map((f, idx) => ({
      index: idx,
      name: f.name,
      size: f.size,
      isUrl: Boolean(f.isUrl),
    })),
    autoNext: state.autoNext,
    shuffle: state.shuffle,
    autoReconnect: state.autoReconnect,
    loop: state.loop,
    rtmpServer: state.rtmpServer,
    activePlatforms: state.activePlatforms,
    logs: state.logs.slice(-18),
    lastError: state.lastError,
  });
}

export async function POST(req: Request) {
  const state = getState();

  try {
    const formData = await req.formData();
    const rawFiles = formData.getAll("files");
    const singleFile = formData.get("file");
    const uploadedFiles: File[] = [];

    for (const item of rawFiles) {
      if (item instanceof File && item.size > 0) uploadedFiles.push(item);
    }
    if (uploadedFiles.length === 0 && singleFile instanceof File && singleFile.size > 0) {
      uploadedFiles.push(singleFile);
    }
    const urlVideos = parseVideoUrls(formData);

    const destinations = parseDestinations(formData);
    const loop = String(formData.get("loop") || "false") === "true";
    const autoNext = String(formData.get("autoNext") ?? "true") !== "false";
    const shuffle = String(formData.get("shuffle") || "false") === "true";
    const autoReconnect = String(formData.get("autoReconnect") ?? "true") !== "false";
    const logoWatermark = String(formData.get("logoWatermark") || "false") === "true";
    const tickerText = String(formData.get("tickerText") || "").trim();
    const bitrate = String(formData.get("bitrate") || "4500k").trim();
    const mode = String(formData.get("mode") || "copy").trim();
    const playMode = String(formData.get("playMode") || "single") === "playlist" ? "playlist" : "single";
    const activeIndex = Math.max(0, Number(formData.get("activeIndex") || 0) || 0);

    if (destinations.length === 0) {
      return NextResponse.json(
        { error: "অন্তত একটি প্ল্যাটফর্মের সঠিক RTMP URL এবং Stream Key দিন।" },
        { status: 400 },
      );
    }

    for (const dest of destinations) {
      if (!dest.rtmpUrl.startsWith("rtmp://") && !dest.rtmpUrl.startsWith("rtmps://")) {
        return NextResponse.json(
          { error: `${dest.name}: সঠিক RTMP URL দিন (rtmp:// বা rtmps://)।` },
          { status: 400 },
        );
      }
    }

    if (uploadedFiles.length === 0 && urlVideos.length === 0) {
      return NextResponse.json(
        { error: "অনুগ্রহ করে অন্তত একটি MP4 ভিডিও ফাইল অথবা ভিডিও URL যোগ করুন।" },
        { status: 400 },
      );
    }

    stopEverything(state);

    const sessionDir = path.join(os.tmpdir(), "deshexam-yt-live", `session_${Date.now()}`);
    await fs.mkdir(sessionDir, { recursive: true });
    const savedFiles: SavedStreamFile[] = [];

    for (let i = 0; i < uploadedFiles.length; i++) {
      const f = uploadedFiles[i];
      const ext = path.extname(f.name) || ".mp4";
      const filePath = path.join(sessionDir, `video_${Date.now()}_${i}${ext}`);
      const buffer = Buffer.from(await f.arrayBuffer());
      await fs.writeFile(filePath, buffer);
      savedFiles.push({ name: f.name, path: filePath, size: f.size });
    }

    for (const uv of urlVideos) {
      savedFiles.push(uv);
    }

    state.sessionDir = sessionDir;
    state.files = savedFiles;
    state.activeIndex = Math.min(activeIndex, savedFiles.length - 1);
    state.playMode = playMode;
    state.autoNext = autoNext;
    state.shuffle = shuffle;
    state.autoReconnect = autoReconnect;
    state.loop = loop;
    state.mode = mode;
    state.bitrate = bitrate;
    state.logoWatermark = logoWatermark;
    state.tickerText = tickerText;
    state.destinations = destinations;
    state.rtmpServer = destinations[0].rtmpUrl;
    state.logs = [];
    state.lastError = null;
    state.accumulatedSec = 0;
    state.retryCounts.clear();

    await launchStreamsForState(state, 0);

    return NextResponse.json({
      started: true,
      filename: state.filename,
      playMode: state.playMode,
      activeIndex: state.activeIndex,
      activePlatforms: state.activePlatforms,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "স্ট্রিম শুরু করতে সমস্যা হয়েছে।" },
      { status: 500 },
    );
  }
}

// PUT: Append new MP4 files or Video URLs to the active queue WITHOUT stopping the stream
export async function PUT(req: Request) {
  const state = getState();
  try {
    if (!state.running && !state.paused) {
      return NextResponse.json({ error: "কোনো সক্রিয় সেশন নেই।" }, { status: 400 });
    }

    const formData = await req.formData();
    const rawFiles = formData.getAll("files");
    const urlVideos = parseVideoUrls(formData);
    const added: SavedStreamFile[] = [];

    if (!state.sessionDir) {
      state.sessionDir = path.join(os.tmpdir(), "deshexam-yt-live", `session_${Date.now()}`);
      await fs.mkdir(state.sessionDir, { recursive: true });
    }

    for (let i = 0; i < rawFiles.length; i++) {
      const item = rawFiles[i];
      if (item instanceof File && item.size > 0) {
        const ext = path.extname(item.name) || ".mp4";
        const filePath = path.join(state.sessionDir, `added_${Date.now()}_${i}${ext}`);
        const buffer = Buffer.from(await item.arrayBuffer());
        await fs.writeFile(filePath, buffer);
        added.push({ name: item.name, path: filePath, size: item.size });
      }
    }

    for (const uv of urlVideos) {
      added.push(uv);
    }

    if (added.length === 0) {
      return NextResponse.json({ error: "যোগ করার মতো কোনো ফাইল বা URL পাওয়া যায়নি।" }, { status: 400 });
    }

    state.files.push(...added);
    pushLog(state, `➕ লাইভ কিউ-তে নতুন ${added.length}টি ভিডিও যোগ হয়েছে: ${added.map((a) => a.name).join(", ")}`);

    return NextResponse.json({
      addedCount: added.length,
      queuedFiles: state.files.map((f, idx) => ({
        index: idx,
        name: f.name,
        size: f.size,
        isUrl: Boolean(f.isUrl),
      })),
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "ভিডিও যোগ করতে সমস্যা হয়েছে।" },
      { status: 500 },
    );
  }
}

export async function PATCH(req: Request) {
  const state = getState();
  try {
    const body = await req.json();
    const action = String(body?.action || "");

    if (action === "pause") {
      if (!state.running || state.paused) {
        return NextResponse.json({ paused: state.paused });
      }
      state.accumulatedSec = getElapsedSec(state);
      killProcsOnly(state);
      state.paused = true;
      state.startedAt = null;
      pushLog(state, `⏸ স্ট্রিম পজ করা হয়েছে (${state.accumulatedSec}s-এ)।`);
      return NextResponse.json({ paused: true, elapsedSec: state.accumulatedSec });
    }

    if (action === "resume") {
      if (!state.paused || state.files.length === 0 || state.destinations.length === 0) {
        return NextResponse.json(
          { error: "রিজিউম করার মতো কোনো পজড সেশন নেই।" },
          { status: 400 },
        );
      }
      await launchStreamsForState(state, state.accumulatedSec);
      return NextResponse.json({ resumed: true, elapsedSec: state.accumulatedSec });
    }

    if (action === "next" || action === "prev") {
      if (state.files.length === 0 || state.destinations.length === 0) {
        return NextResponse.json({ error: "কোনো ভিডিও নেই।" }, { status: 400 });
      }
      const nextIdx = pickNextIndex(state, action === "next" ? 1 : -1);
      if (nextIdx === null) {
        return NextResponse.json({ error: "আর কোনো ভিডিও নেই।" }, { status: 400 });
      }
      state.playMode = "single";
      state.activeIndex = nextIdx;
      state.accumulatedSec = 0;
      await launchStreamsForState(state, 0);
      return NextResponse.json({
        switched: true,
        activeIndex: state.activeIndex,
        filename: state.filename,
      });
    }

    if (action === "switch") {
      const targetIndex = Number(body?.videoIndex);
      if (
        Number.isNaN(targetIndex) ||
        targetIndex < 0 ||
        targetIndex >= state.files.length ||
        state.destinations.length === 0
      ) {
        return NextResponse.json({ error: "সঠিক ভিডিও ইনডেক্স পাওয়া যায়নি।" }, { status: 400 });
      }
      state.playMode = "single";
      state.activeIndex = targetIndex;
      state.accumulatedSec = 0;
      await launchStreamsForState(state, 0);
      return NextResponse.json({
        switched: true,
        activeIndex: state.activeIndex,
        filename: state.filename,
      });
    }

    if (action === "toggleShuffle") {
      state.shuffle = Boolean(body?.shuffle);
      pushLog(state, `🔀 Shuffle মোড ${state.shuffle ? "চালু" : "বন্ধ"} করা হয়েছে।`);
      return NextResponse.json({ shuffle: state.shuffle });
    }

    if (action === "reorder") {
      const fromIndex = Number(body?.fromIndex);
      const toIndex = Number(body?.toIndex);
      if (
        Number.isNaN(fromIndex) ||
        Number.isNaN(toIndex) ||
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= state.files.length ||
        toIndex >= state.files.length
      ) {
        return NextResponse.json({ error: "অবৈধ অর্ডার ইনডেক্স।" }, { status: 400 });
      }
      const currentFile = state.files[state.activeIndex];
      const [moved] = state.files.splice(fromIndex, 1);
      state.files.splice(toIndex, 0, moved);
      const newActive = state.files.indexOf(currentFile);
      if (newActive >= 0) state.activeIndex = newActive;
      return NextResponse.json({
        reordered: true,
        activeIndex: state.activeIndex,
      });
    }

    if (action === "playlist") {
      if (state.files.length < 2 || state.destinations.length === 0) {
        return NextResponse.json(
          { error: "প্লেলিস্টের জন্য অন্তত ২টি ভিডিও দরকার।" },
          { status: 400 },
        );
      }
      state.playMode = "playlist";
      state.accumulatedSec = 0;
      await launchStreamsForState(state, 0);
      return NextResponse.json({ switched: true, playMode: "playlist", filename: state.filename });
    }

    return NextResponse.json({ error: "অজানা অ্যাকশন।" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "স্ট্রিম কন্ট্রোল আপডেট করা যায়নি।" },
      { status: 500 },
    );
  }
}

export async function DELETE() {
  const state = getState();
  stopEverything(state);
  pushLog(state, "ব্যবহারকারী সব প্ল্যাটফর্মে স্ট্রিম বন্ধ করেছেন।");
  return NextResponse.json({ stopped: true });
}

const express = require("express");
const http = require("http");
const { WebSocketServer } = require("ws");
const cors = require("cors");
const multer = require("multer");
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");
const os = require("os");

const app = express();
const PORT = process.env.PORT || 8080;
const API_SECRET = (process.env.STREAM_API_SECRET || "").trim();

app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "x-stream-secret"],
  }),
);
app.use(express.json());

const baseTempDir = path.join(os.tmpdir(), "deshexam-yt-live");
fs.mkdirSync(baseTempDir, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, baseTempDir),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname) || ".mp4";
      cb(null, `stream_${Date.now()}_${Math.random().toString(36).slice(2, 6)}${ext}`);
    },
  }),
  limits: {
    fileSize: 512 * 1024 * 1024,
  },
});

const state = {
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
  generation: 0,
};

function getSecretKeys() {
  return state.destinations.map((d) => d.streamKey).filter(Boolean);
}

function pushLog(line, secretKeys) {
  let safe = String(line || "").trim();
  if (!safe) return;
  const keys = secretKeys || getSecretKeys();
  for (const key of keys) {
    if (key) safe = safe.split(key).join("****");
  }
  state.logs.push(safe);
  if (state.logs.length > 50) {
    state.logs = state.logs.slice(-50);
  }
}

function getElapsedSec() {
  const liveDelta =
    state.running && !state.paused && state.startedAt
      ? Math.max(0, Math.floor((Date.now() - state.startedAt) / 1000))
      : 0;
  return state.accumulatedSec + liveDelta;
}

function clearReconnectTimers() {
  for (const timer of state.reconnectTimers.values()) {
    clearTimeout(timer);
  }
  state.reconnectTimers.clear();
}

function killProcsOnly() {
  state.generation += 1;
  clearReconnectTimers();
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

function cleanupFiles() {
  for (const f of state.files) {
    if (f?.path && !f.isUrl) fs.unlink(f.path, () => {});
  }
  if (state.playlistFilePath) {
    fs.unlink(state.playlistFilePath, () => {});
  }
  state.files = [];
  state.playlistFilePath = null;
}

function stopEverything() {
  killProcsOnly();
  state.retryCounts.clear();
  state.running = false;
  state.paused = false;
  state.startedAt = null;
  state.accumulatedSec = 0;
  state.activePlatforms = [];
  state.destinations = [];
  cleanupFiles();
}

function checkAuth(req, res, next) {
  if (!API_SECRET) return next();
  const provided = String(req.headers["x-stream-secret"] || "").trim();
  if (provided !== API_SECRET) {
    return res.status(401).json({ error: "Invalid stream server secret key." });
  }
  return next();
}

function parseDestinations(body) {
  if (typeof body?.destinations === "string" && body.destinations.trim()) {
    try {
      const parsed = JSON.parse(body.destinations);
      if (Array.isArray(parsed)) {
        return parsed
          .map((d, idx) => ({
            id: String(d?.id || `dest_${idx}`),
            name: String(d?.name || "RTMP"),
            rtmpUrl: String(d?.rtmpUrl || "").trim().replace(/\/+$/, ""),
            streamKey: String(d?.streamKey || "").trim(),
          }))
          .filter((d) => d.rtmpUrl && d.streamKey);
      }
    } catch {}
  }

  const streamKey = String(body?.streamKey || "").trim();
  const rtmpUrl = String(body?.rtmpUrl || "rtmp://a.rtmp.youtube.com/live2")
    .trim()
    .replace(/\/+$/, "");
  if (streamKey && rtmpUrl) {
    return [{ id: "youtube", name: "YouTube Live", rtmpUrl, streamKey }];
  }
  return [];
}

function normalizeVideoUrl(rawUrl) {
  const trimmed = String(rawUrl || "").trim();
  const driveFileMatch = trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (driveFileMatch && driveFileMatch[1]) {
    return `https://drive.google.com/uc?export=download&id=${driveFileMatch[1]}&confirm=t`;
  }
  const driveOpenMatch = trimmed.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/);
  if (driveOpenMatch && driveOpenMatch[1]) {
    return `https://drive.google.com/uc?export=download&id=${driveOpenMatch[1]}&confirm=t`;
  }
  return trimmed;
}

function parseVideoUrls(body) {
  if (typeof body?.videoUrls !== "string" || !body.videoUrls.trim()) return [];
  try {
    const parsed = JSON.parse(body.videoUrls);
    if (!Array.isArray(parsed)) return [];
    const results = [];
    for (let i = 0; i < parsed.length; i++) {
      const item = parsed[i];
      const rawUrl = typeof item === "string" ? item : String(item?.url || "");
      const url = normalizeVideoUrl(rawUrl);
      if (!url.startsWith("http://") && !url.startsWith("https://")) continue;
      let fallbackName = `Video URL #${i + 1}`;
      try {
        const u = new URL(url);
        const base = decodeURIComponent(u.pathname.split("/").pop() || "");
        if (base) fallbackName = base;
      } catch {}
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

function escapeDrawtext(text) {
  return String(text || "")
    .replace(/\\/g, "\\\\")
    .replace(/:/g, "\\:")
    .replace(/'/g, "\\'")
    .replace(/%/g, "\\%");
}

function buildFfmpegArgs({ inputPath, isUrl, isPlaylist, dest, loop, mode, bitrate, seekSec, tickerText }) {
  const allowedBitrates = new Set(["2500k", "4500k", "6000k"]);
  const safeBitrate = allowedBitrates.has(bitrate) ? bitrate : "4500k";
  const bufsize =
    safeBitrate === "6000k" ? "12000k" : safeBitrate === "2500k" ? "5000k" : "9000k";

  const args = [];
  if (isUrl && !isPlaylist) {
    args.push("-reconnect", "1", "-reconnect_streamed", "1", "-reconnect_delay_max", "5");
  }
  if (loop) args.push("-stream_loop", "-1");
  if (!isPlaylist && seekSec > 1) args.push("-ss", String(seekSec));
  args.push("-re");
  if (isPlaylist) args.push("-f", "concat", "-safe", "0");
  args.push("-i", inputPath);

  if (mode === "copy") {
    args.push("-c:v", "copy", "-c:a", "copy");
  } else {
    const cleanTicker = String(tickerText || "").trim();
    if (cleanTicker) {
      const escapedText = escapeDrawtext(cleanTicker);
      args.push(
        "-vf",
        `drawbox=x=0:y=ih-52:w=iw:h=52:color=black@0.68:t=fill,drawtext=text='${escapedText}':fontcolor=white:fontsize=26:y=h-38:x=w-mod(t*120\\,w+tw)`,
      );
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

function pickNextIndex(direction = 1) {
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
  if (state.loop) return next < 0 ? n - 1 : 0;
  return null;
}

function spawnSingleDestination({ dest, inputPath, inputIsUrl, isPlaylist, useSingleFileLoop, seekSec, gen, onNormalFinish }) {
  const secretKeys = getSecretKeys();
  const args = buildFfmpegArgs({
    inputPath,
    isUrl: inputIsUrl,
    isPlaylist,
    dest,
    loop: useSingleFileLoop,
    mode: state.mode,
    bitrate: state.bitrate,
    seekSec,
    tickerText: state.tickerText,
  });

  const spawnTime = Date.now();
  const proc = spawn("ffmpeg", args);
  state.procs.set(dest.name, proc);
  state.activePlatforms = Array.from(state.procs.keys());

  proc.stderr.on("data", (chunk) => {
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
        pushLog(`[${dest.name}] ${line}`, secretKeys);
      }
    }
  });

  proc.on("error", (err) => {
    if (state.generation !== gen) return;
    pushLog(`[${dest.name}] FFmpeg এরর: ${err.message}`, secretKeys);
    state.procs.delete(dest.name);
    state.activePlatforms = Array.from(state.procs.keys());
    if (state.procs.size === 0 && !state.paused && state.reconnectTimers.size === 0) {
      state.running = false;
      state.startedAt = null;
    }
  });

  proc.on("exit", (code) => {
    if (state.generation !== gen) return;
    pushLog(`[${dest.name}] ভিডিও শেষ/বন্ধ (code: ${code ?? "stopped"})`, secretKeys);
    state.procs.delete(dest.name);
    state.activePlatforms = Array.from(state.procs.keys());

    if (state.paused) return;

    if (code === 0) {
      if (state.procs.size === 0) onNormalFinish();
      return;
    }

    const ranSec = (Date.now() - spawnTime) / 1000;
    const prevRetries = ranSec > 30 ? 0 : state.retryCounts.get(dest.name) || 0;
    if (state.autoReconnect && prevRetries < 10) {
      const nextRetry = prevRetries + 1;
      state.retryCounts.set(dest.name, nextRetry);
      pushLog(`🔄 [${dest.name}] কানেকশন ড্রপ — ৫ সেকেন্ড পর অটো-রিকানেক্ট (#${nextRetry})...`, secretKeys);
      const timer = setTimeout(() => {
        state.reconnectTimers.delete(dest.name);
        if (state.generation !== gen || state.paused || !state.running) return;
        spawnSingleDestination({
          dest,
          inputPath,
          inputIsUrl,
          isPlaylist,
          useSingleFileLoop,
          seekSec: isPlaylist ? 0 : getElapsedSec(),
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

function launchStreamsForState(seekSec = 0) {
  killProcsOnly();
  const gen = state.generation;

  const isPlaylist =
    state.playMode === "playlist" &&
    state.files.length > 1 &&
    state.files.every((f) => !f.isUrl);
  let inputPath = "";
  let inputIsUrl = false;

  if (isPlaylist) {
    const playlistPath = path.join(baseTempDir, `playlist_${Date.now()}.txt`);
    const content = state.files
      .map((f) => `file '${f.path.replace(/'/g, "'\\''")}'`)
      .join("\n");
    fs.writeFileSync(playlistPath, content, "utf8");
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

  const secretKeys = getSecretKeys();
  const useSingleFileLoop = state.loop && (!state.autoNext || state.files.length <= 1 || isPlaylist);
  state.running = true;
  state.paused = false;
  state.startedAt = Date.now();
  state.activePlatforms = state.destinations.map((d) => d.name);

  pushLog(
    `লাইভ চালু: ${state.filename} ➔ ${state.activePlatforms.join(" + ")}${seekSec > 1 && !isPlaylist ? ` (${seekSec}s থেকে)` : ""}`,
    secretKeys,
  );

  const onNormalFinish = () => {
    if (state.generation !== gen || state.paused) return;
    if (state.autoNext && !isPlaylist && state.files.length > 1 && state.destinations.length > 0) {
      const nextIdx = pickNextIndex(1);
      if (nextIdx !== null) {
        state.activeIndex = nextIdx;
        state.accumulatedSec = 0;
        pushLog(`⏭ অটো সুইচ: পরবর্তী ভিডিও (#${nextIdx + 1} ${state.files[nextIdx].name}) চালু হচ্ছে...`, secretKeys);
        launchStreamsForState(0);
        return;
      }
    }
    state.running = false;
    state.startedAt = null;
  };

  for (const dest of state.destinations) {
    spawnSingleDestination({
      dest,
      inputPath,
      inputIsUrl,
      isPlaylist,
      useSingleFileLoop,
      seekSec,
      gen,
      onNormalFinish,
    });
  }
}

app.get("/", (_req, res) => {
  res.json({ service: "DeshExam Stream Server", status: "ok", running: state.running });
});

app.get("/health", (_req, res) => {
  res.json({ ok: true, running: state.running });
});

app.get("/api/studio/youtube-live", checkAuth, (_req, res) => {
  res.json({
    running: state.running,
    paused: state.paused,
    startedAt: state.startedAt,
    elapsedSec: getElapsedSec(),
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
});

app.post(
  "/api/studio/youtube-live",
  checkAuth,
  upload.fields([
    { name: "files", maxCount: 20 },
    { name: "file", maxCount: 1 },
  ]),
  (req, res) => {
    try {
      const filesField = (req.files && req.files.files) || [];
      const singleField = (req.files && req.files.file) || [];
      const uploaded = filesField.length > 0 ? filesField : singleField;
      const urlVideos = parseVideoUrls(req.body);
      const destinations = parseDestinations(req.body);
      const loop = String(req.body?.loop || "false") === "true";
      const autoNext = String(req.body?.autoNext ?? "true") !== "false";
      const shuffle = String(req.body?.shuffle || "false") === "true";
      const autoReconnect = String(req.body?.autoReconnect ?? "true") !== "false";
      const logoWatermark = String(req.body?.logoWatermark || "false") === "true";
      const tickerText = String(req.body?.tickerText || "").trim();
      const bitrate = String(req.body?.bitrate || "4500k").trim();
      const mode = String(req.body?.mode || "copy").trim();
      const playMode = String(req.body?.playMode || "single") === "playlist" ? "playlist" : "single";
      const activeIndex = Math.max(0, Number(req.body?.activeIndex || 0) || 0);

      if (destinations.length === 0) {
        uploaded.forEach((f) => fs.unlink(f.path, () => {}));
        return res.status(400).json({ error: "অন্তত একটি প্ল্যাটফর্মের সঠিক RTMP URL এবং Stream Key দিন।" });
      }

      if (uploaded.length === 0 && urlVideos.length === 0) {
        return res.status(400).json({ error: "অনুগ্রহ করে অন্তত একটি MP4 ফাইল অথবা ভিডিও URL যোগ করুন।" });
      }

      stopEverything();

      state.files = [
        ...uploaded.map((f) => ({
          name: f.originalname || "video.mp4",
          path: f.path,
          size: f.size,
          isUrl: false,
        })),
        ...urlVideos,
      ];
      state.activeIndex = Math.min(activeIndex, state.files.length - 1);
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

      launchStreamsForState(0);

      return res.json({
        started: true,
        filename: state.filename,
        playMode: state.playMode,
        activeIndex: state.activeIndex,
        activePlatforms: state.activePlatforms,
      });
    } catch (err) {
      return res.status(500).json({ error: err?.message || "স্ট্রিম শুরু করতে সমস্যা হয়েছে।" });
    }
  },
);

app.put(
  "/api/studio/youtube-live",
  checkAuth,
  upload.fields([{ name: "files", maxCount: 20 }]),
  (req, res) => {
    try {
      if (!state.running && !state.paused) {
        return res.status(400).json({ error: "কোনো সক্রিয় সেশন নেই।" });
      }
      const filesField = (req.files && req.files.files) || [];
      const urlVideos = parseVideoUrls(req.body);
      const added = [
        ...filesField.map((f) => ({
          name: f.originalname || "video.mp4",
          path: f.path,
          size: f.size,
          isUrl: false,
        })),
        ...urlVideos,
      ];
      if (added.length === 0) {
        return res.status(400).json({ error: "যোগ করার মতো কোনো ফাইল বা URL পাওয়া যায়নি।" });
      }
      state.files.push(...added);
      pushLog(`➕ লাইভ কিউ-তে নতুন ${added.length}টি ভিডিও যোগ হয়েছে: ${added.map((a) => a.name).join(", ")}`);
      return res.json({
        addedCount: added.length,
        queuedFiles: state.files.map((f, idx) => ({
          index: idx,
          name: f.name,
          size: f.size,
          isUrl: Boolean(f.isUrl),
        })),
      });
    } catch (err) {
      return res.status(500).json({ error: err?.message || "ভিডিও যোগ করতে সমস্যা হয়েছে।" });
    }
  },
);

app.patch("/api/studio/youtube-live", checkAuth, (req, res) => {
  try {
    const action = String(req.body?.action || "");

    if (action === "pause") {
      if (!state.running || state.paused) return res.json({ paused: state.paused });
      state.accumulatedSec = getElapsedSec();
      killProcsOnly();
      state.paused = true;
      state.startedAt = null;
      pushLog(`⏸ স্ট্রিম পজ করা হয়েছে (${state.accumulatedSec}s-এ)।`);
      return res.json({ paused: true, elapsedSec: state.accumulatedSec });
    }

    if (action === "resume") {
      if (!state.paused || state.files.length === 0 || state.destinations.length === 0) {
        return res.status(400).json({ error: "রিজিউম করার মতো কোনো পজড সেশন নেই।" });
      }
      launchStreamsForState(state.accumulatedSec);
      return res.json({ resumed: true, elapsedSec: state.accumulatedSec });
    }

    if (action === "next" || action === "prev") {
      const nextIdx = pickNextIndex(action === "next" ? 1 : -1);
      if (nextIdx === null) return res.status(400).json({ error: "আর কোনো ভিডিও নেই।" });
      state.playMode = "single";
      state.activeIndex = nextIdx;
      state.accumulatedSec = 0;
      launchStreamsForState(0);
      return res.json({ switched: true, activeIndex: state.activeIndex, filename: state.filename });
    }

    if (action === "switch") {
      const targetIndex = Number(req.body?.videoIndex);
      if (Number.isNaN(targetIndex) || targetIndex < 0 || targetIndex >= state.files.length) {
        return res.status(400).json({ error: "সঠিক ভিডিও ইনডেক্স পাওয়া যায়নি।" });
      }
      state.playMode = "single";
      state.activeIndex = targetIndex;
      state.accumulatedSec = 0;
      launchStreamsForState(0);
      return res.json({ switched: true, activeIndex: state.activeIndex, filename: state.filename });
    }

    if (action === "toggleShuffle") {
      state.shuffle = Boolean(req.body?.shuffle);
      pushLog(`🔀 Shuffle মোড ${state.shuffle ? "চালু" : "বন্ধ"} করা হয়েছে।`);
      return res.json({ shuffle: state.shuffle });
    }

    if (action === "reorder") {
      const fromIndex = Number(req.body?.fromIndex);
      const toIndex = Number(req.body?.toIndex);
      if (
        Number.isNaN(fromIndex) ||
        Number.isNaN(toIndex) ||
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= state.files.length ||
        toIndex >= state.files.length
      ) {
        return res.status(400).json({ error: "অবৈধ অর্ডার ইনডেক্স।" });
      }
      const currentFile = state.files[state.activeIndex];
      const [moved] = state.files.splice(fromIndex, 1);
      state.files.splice(toIndex, 0, moved);
      const newActive = state.files.indexOf(currentFile);
      if (newActive >= 0) state.activeIndex = newActive;
      return res.json({ reordered: true, activeIndex: state.activeIndex });
    }

    if (action === "playlist") {
      if (state.files.length < 2) {
        return res.status(400).json({ error: "প্লেলিস্টের জন্য অন্তত ২টি ভিডিও দরকার।" });
      }
      state.playMode = "playlist";
      state.accumulatedSec = 0;
      launchStreamsForState(0);
      return res.json({ switched: true, playMode: "playlist", filename: state.filename });
    }

    return res.status(400).json({ error: "অজানা অ্যাকশন।" });
  } catch (err) {
    return res.status(500).json({ error: err?.message || "স্ট্রিম কন্ট্রোল আপডেট করা যায়নি।" });
  }
});

app.delete("/api/studio/youtube-live", checkAuth, (_req, res) => {
  stopEverything();
  pushLog("ব্যবহারকারী সব প্ল্যাটফর্মে স্ট্রিম বন্ধ করেছেন।");
  res.json({ stopped: true });
});

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: "/ws/screen-live" });

wss.on("connection", (ws) => {
  const screenProcs = new Map();
  let secretKeys = [];

  const sendJson = (obj) => {
    if (ws.readyState === 1) {
      ws.send(JSON.stringify(obj));
    }
  };

  const maskLine = (raw) => {
    let safe = String(raw || "").trim();
    for (const k of secretKeys) {
      if (k) safe = safe.split(k).join("****");
    }
    return safe;
  };

  const stopScreenProcs = () => {
    for (const [, proc] of screenProcs.entries()) {
      try {
        if (proc.stdin && !proc.stdin.destroyed) proc.stdin.end();
      } catch {}
      try {
        proc.kill("SIGTERM");
      } catch {
        try {
          proc.kill();
        } catch {}
      }
    }
    screenProcs.clear();
  };

  ws.on("message", (data, isBinary) => {
    if (!isBinary) {
      try {
        const msg = JSON.parse(data.toString("utf8"));
        if (msg.type === "stop") {
          stopScreenProcs();
          sendJson({ type: "status", running: false, activePlatforms: [] });
          sendJson({ type: "log", line: "স্ক্রিন লাইভ বন্ধ করা হয়েছে।" });
          return;
        }

        if (msg.type === "start") {
          if (API_SECRET && String(msg.secret || "").trim() !== API_SECRET) {
            sendJson({ type: "error", message: "Invalid stream server secret key." });
            return;
          }

          const dests = Array.isArray(msg.destinations)
            ? msg.destinations
                .map((d, i) => ({
                  name: String(d?.name || `RTMP #${i + 1}`),
                  rtmpUrl: String(d?.rtmpUrl || "").trim().replace(/\/+$/, ""),
                  streamKey: String(d?.streamKey || "").trim(),
                }))
                .filter(
                  (d) =>
                    d.streamKey &&
                    (d.rtmpUrl.startsWith("rtmp://") || d.rtmpUrl.startsWith("rtmps://")),
                )
            : [];

          if (dests.length === 0) {
            sendJson({
              type: "error",
              message: "অন্তত একটি প্ল্যাটফর্মের সঠিক RTMP URL ও Stream Key দিন।",
            });
            return;
          }

          stopScreenProcs();
          secretKeys = dests.map((d) => d.streamKey);

          const allowed = new Set(["2500k", "3500k", "4500k", "6000k"]);
          const br = allowed.has(String(msg.bitrate || "")) ? String(msg.bitrate) : "3500k";
          const buf = br === "6000k" ? "12000k" : br === "2500k" ? "5000k" : "7000k";
          const useH264Copy = String(msg.videoCodec || "").toLowerCase() === "h264";

          for (const dest of dests) {
            const args = [
              "-fflags",
              "+genpts+nobuffer",
              "-i",
              "pipe:0",
              ...(useH264Copy
                ? ["-c:v", "copy"]
                : [
                    "-threads",
                    "2",
                    "-c:v",
                    "libx264",
                    "-preset",
                    "ultrafast",
                    "-tune",
                    "zerolatency",
                    "-b:v",
                    br,
                    "-maxrate",
                    br,
                    "-bufsize",
                    buf,
                    "-pix_fmt",
                    "yuv420p",
                    "-g",
                    "60",
                  ]),
              "-c:a",
              "aac",
              "-b:a",
              "128k",
              "-ar",
              "44100",
              "-flvflags",
              "no_duration_filesize",
              "-f",
              "flv",
              `${dest.rtmpUrl}/${dest.streamKey}`,
            ];

            const proc = spawn("ffmpeg", args);
            screenProcs.set(dest.name, proc);

            proc.stdin.on("error", () => {});

            proc.stderr.on("data", (chunk) => {
              const text = chunk.toString("utf8");
              for (const line of text.split(/\r?\n/)) {
                if (
                  line.includes("frame=") ||
                  line.includes("Error") ||
                  line.includes("error") ||
                  line.includes("Connection") ||
                  line.includes("Output #0")
                ) {
                  sendJson({ type: "log", line: `[${dest.name}] ${maskLine(line)}` });
                }
              }
            });

            proc.on("exit", (code) => {
              screenProcs.delete(dest.name);
              sendJson({
                type: "log",
                line: `[${dest.name}] স্ক্রিন স্ট্রিম শেষ (code: ${code ?? "stopped"})`,
              });
              sendJson({
                type: "status",
                running: screenProcs.size > 0,
                activePlatforms: Array.from(screenProcs.keys()),
              });
            });
          }

          sendJson({
            type: "status",
            running: true,
            activePlatforms: Array.from(screenProcs.keys()),
          });
          sendJson({
            type: "log",
            line: `🔴 লাইভ স্ক্রিন স্ট্রিম শুরু: ${dests.map((d) => d.name).join(" + ")} (${br})`,
          });
        }
      } catch (err) {
        sendJson({ type: "error", message: err?.message || "Invalid control message" });
      }
      return;
    }

    // Binary MediaRecorder video chunk -> pipe directly into every active FFmpeg stdin
    for (const [, proc] of screenProcs.entries()) {
      if (proc.stdin && proc.stdin.writable && !proc.stdin.destroyed) {
        proc.stdin.write(data);
      }
    }
  });

  ws.on("close", () => {
    stopScreenProcs();
  });
});

server.listen(PORT, () => {
  console.log(`DeshExam Stream Server (HTTP + WebSocket) running on port ${PORT}`);
});

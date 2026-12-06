import { NextResponse } from "next/server";
import { spawn, type ChildProcess } from "child_process";
import fs from "fs/promises";
import path from "path";
import os from "os";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface LiveStreamState {
  proc: ChildProcess | null;
  running: boolean;
  startedAt: number | null;
  filename: string;
  loop: boolean;
  rtmpServer: string;
  logs: string[];
  lastError: string | null;
  tempFilePath: string | null;
}

const g = globalThis as unknown as { __deshexamYtLive?: LiveStreamState };

function getState(): LiveStreamState {
  if (!g.__deshexamYtLive) {
    g.__deshexamYtLive = {
      proc: null,
      running: false,
      startedAt: null,
      filename: "",
      loop: false,
      rtmpServer: "rtmp://a.rtmp.youtube.com/live2",
      logs: [],
      lastError: null,
      tempFilePath: null,
    };
  }
  return g.__deshexamYtLive;
}

function pushLog(state: LiveStreamState, line: string, secretKey?: string) {
  let safe = line.trim();
  if (!safe) return;
  if (secretKey) {
    safe = safe.split(secretKey).join("****");
  }
  state.logs.push(safe);
  if (state.logs.length > 30) {
    state.logs = state.logs.slice(-30);
  }
}

function stopCurrentProcess(state: LiveStreamState) {
  if (state.proc) {
    try {
      state.proc.kill("SIGTERM");
    } catch {
      try {
        state.proc.kill();
      } catch {}
    }
  }
  state.proc = null;
  state.running = false;
  state.startedAt = null;
}

export async function GET() {
  const state = getState();
  const elapsedSec =
    state.running && state.startedAt
      ? Math.max(0, Math.floor((Date.now() - state.startedAt) / 1000))
      : 0;

  return NextResponse.json({
    running: state.running,
    startedAt: state.startedAt,
    elapsedSec,
    filename: state.filename,
    loop: state.loop,
    rtmpServer: state.rtmpServer,
    logs: state.logs.slice(-12),
    lastError: state.lastError,
  });
}

export async function POST(req: Request) {
  const state = getState();

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const streamKey = String(formData.get("streamKey") || "").trim();
    const rtmpServer = String(
      formData.get("rtmpUrl") || "rtmp://a.rtmp.youtube.com/live2",
    )
      .trim()
      .replace(/\/+$/, "");
    const loop = String(formData.get("loop") || "false") === "true";
    const bitrate = String(formData.get("bitrate") || "4500k").trim();

    if (!streamKey) {
      return NextResponse.json(
        { error: "YouTube Stream Key দেওয়া বাধ্যতামূলক।" },
        { status: 400 },
      );
    }

    if (!rtmpServer.startsWith("rtmp://") && !rtmpServer.startsWith("rtmps://")) {
      return NextResponse.json(
        { error: "সঠিক RTMP URL দিন (rtmp:// বা rtmps://)।" },
        { status: 400 },
      );
    }

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json(
        { error: "অনুগ্রহ করে একটি বৈধ MP4/ভিডিও ফাইল সিলেক্ট করুন।" },
        { status: 400 },
      );
    }

    // Stop any previous stream first
    if (state.running || state.proc) {
      stopCurrentProcess(state);
    }

    const tempDir = path.join(os.tmpdir(), "deshexam-yt-live");
    await fs.mkdir(tempDir, { recursive: true });
    const ext = path.extname(file.name) || ".mp4";
    const tempFilePath = path.join(tempDir, `stream_${Date.now()}${ext}`);
    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(tempFilePath, buffer);

    const allowedBitrates = new Set(["2500k", "4500k", "6000k"]);
    const safeBitrate = allowedBitrates.has(bitrate) ? bitrate : "4500k";
    const bufsize =
      safeBitrate === "6000k" ? "12000k" : safeBitrate === "2500k" ? "5000k" : "9000k";

    const rtmpTarget = `${rtmpServer}/${streamKey}`;
    const args: string[] = [];
    if (loop) {
      args.push("-stream_loop", "-1");
    }
    args.push(
      "-re",
      "-i",
      tempFilePath,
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
      "-f",
      "flv",
      rtmpTarget,
    );

    state.logs = [];
    state.lastError = null;
    state.filename = file.name;
    state.loop = loop;
    state.rtmpServer = rtmpServer;
    state.tempFilePath = tempFilePath;

    const proc = spawn("ffmpeg", args, { windowsHide: true });
    state.proc = proc;
    state.running = true;
    state.startedAt = Date.now();
    pushLog(state, `FFmpeg স্ট্রিম শুরু হয়েছে: ${file.name} (${safeBitrate})`);

    proc.stderr?.on("data", (chunk: Buffer) => {
      const text = chunk.toString("utf8");
      for (const line of text.split(/\r?\n/)) {
        if (
          line.includes("frame=") ||
          line.includes("Error") ||
          line.includes("error") ||
          line.includes("Connection") ||
          line.includes("Input #0") ||
          line.includes("Output #0")
        ) {
          pushLog(state, line, streamKey);
        }
      }
    });

    proc.on("error", (err) => {
      state.lastError = `FFmpeg চালু করা যায়নি: ${err.message}`;
      pushLog(state, state.lastError, streamKey);
      state.running = false;
      state.proc = null;
      state.startedAt = null;
    });

    proc.on("exit", (code) => {
      pushLog(state, `স্ট্রিম শেষ হয়েছে (exit code: ${code ?? "stopped"})`, streamKey);
      state.running = false;
      state.proc = null;
      state.startedAt = null;
      if (state.tempFilePath) {
        fs.unlink(state.tempFilePath).catch(() => {});
        state.tempFilePath = null;
      }
    });

    return NextResponse.json({
      started: true,
      filename: file.name,
      loop,
      bitrate: safeBitrate,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "স্ট্রিম শুরু করতে সমস্যা হয়েছে।" },
      { status: 500 },
    );
  }
}

export async function DELETE() {
  const state = getState();
  stopCurrentProcess(state);
  pushLog(state, "ব্যবহারকারী স্ট্রিম বন্ধ করেছেন।");
  return NextResponse.json({ stopped: true });
}

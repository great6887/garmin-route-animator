#!/usr/bin/env node
/**
 * Measure leader-line pin alignment on the exported MP4 (actual rendered pixels)
 * and write a zoomed pin-closeup contact sheet.
 *
 * Usage:
 *   node scripts/verify-alignment.mjs --video <mp4> --audit <audit.json> --out-dir <dir>
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const PIN_SEARCH_PX = 28;
const PIN_MASK_PX = 12;
const LEADER_EXCLUDE_PX = 3.5;
const ROUTE_SEARCH_PX = 80;
const DEFAULT_MAX_ROUTE_PX = 16;
const CLOSEUP = 200;

function printHelp() {
  console.log(`Usage: node scripts/verify-alignment.mjs --video <mp4> --audit <audit.json> --out-dir <dir>

Options:
  --video <mp4>         Exported flyover video (required)
  --audit <json>        audit.json from render.mjs (required)
  --out-dir <dir>       Directory for frames, pin-closeups.png, and report (required)
  --max-route-px <n>    Fail if pin-to-route distance exceeds this (default: ${DEFAULT_MAX_ROUTE_PX})
  -h, --help            Show this help
`);
}

function parseArgs(argv) {
  const opts = { video: null, audit: null, outDir: null, maxRoutePx: DEFAULT_MAX_ROUTE_PX };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "-h" || arg === "--help") {
      printHelp();
      process.exit(0);
    } else if (arg === "--video") opts.video = path.resolve(argv[++i]);
    else if (arg === "--audit") opts.audit = path.resolve(argv[++i]);
    else if (arg === "--out-dir") opts.outDir = path.resolve(argv[++i]);
    else if (arg === "--max-route-px") opts.maxRoutePx = Number(argv[++i]);
    else throw new Error(`Unknown argument: ${arg}`);
  }
  if (!opts.video) throw new Error("--video is required");
  if (!opts.audit) throw new Error("--audit is required");
  if (!opts.outDir) throw new Error("--out-dir is required");
  if (!Number.isFinite(opts.maxRoutePx) || opts.maxRoutePx <= 0) {
    throw new Error(`Invalid --max-route-px "${opts.maxRoutePx}"`);
  }
  return opts;
}

function run(cmd, args, opts = {}) {
  return execFileSync(cmd, args, { encoding: opts.encoding ?? "utf8", maxBuffer: 64 * 1024 * 1024, ...opts });
}

function probeVideo(videoPath) {
  const raw = run("ffprobe", [
    "-v", "error",
    "-select_streams", "v:0",
    "-show_entries", "stream=width,height,r_frame_rate,avg_frame_rate:format=duration",
    "-of", "json",
    videoPath,
  ]);
  const info = JSON.parse(raw);
  const stream = info.streams?.[0];
  if (!stream) throw new Error(`No video stream in ${videoPath}`);
  const fpsParts = String(stream.avg_frame_rate || stream.r_frame_rate || "30/1").split("/");
  const fps = Number(fpsParts[0]) / Number(fpsParts[1] || 1);
  return {
    width: Number(stream.width),
    height: Number(stream.height),
    fps: Number.isFinite(fps) && fps > 0 ? fps : 30,
    duration: Number(info.format?.duration || 0),
  };
}

function extractRgbFrame(videoPath, timeSec, width, height) {
  const buf = execFileSync(
    "ffmpeg",
    [
      "-v", "error",
      "-i", videoPath,
      "-ss", Math.max(0, timeSec).toFixed(3),
      "-frames:v", "1",
      "-f", "rawvideo",
      "-pix_fmt", "rgb24",
      "pipe:1",
    ],
    { maxBuffer: width * height * 3 + 1024 },
  );
  if (buf.length < width * height * 3) {
    throw new Error(`Failed to extract frame at t=${timeSec.toFixed(3)}s from ${videoPath}`);
  }
  return buf;
}

function pix(buf, w, x, y) {
  const o = (y * w + x) * 3;
  return [buf[o], buf[o + 1], buf[o + 2]];
}

function isWhite(r, g, b) {
  return r >= 210 && g >= 210 && b >= 210;
}

function isPinOrange(r, g, b) {
  return r >= 190 && g >= 50 && g <= 190 && b <= 120 && r - b >= 80;
}

function isRouteOrange(r, g, b) {
  return r >= 165 && g >= 35 && g <= 200 && b <= 120 && r - b >= 70 && r > g;
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function detectPin(buf, w, h, expected) {
  const cx0 = expected ? expected.x : w / 2;
  const cy0 = expected ? expected.y : h / 2;
  const rad = expected ? PIN_SEARCH_PX : Math.max(w, h);
  const x0 = clamp(Math.floor(cx0 - rad), 1, w - 2);
  const x1 = clamp(Math.ceil(cx0 + rad), 1, w - 2);
  const y0 = clamp(Math.floor(cy0 - rad), 1, h - 2);
  const y1 = clamp(Math.ceil(cy0 + rad), 1, h - 2);

  let best = null;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const [r, g, b] = pix(buf, w, x, y);
      if (!isWhite(r, g, b)) continue;
      let orange = 0;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx === 0 && dy === 0) continue;
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const [rr, gg, bb] = pix(buf, w, nx, ny);
          if (isPinOrange(rr, gg, bb)) orange++;
        }
      }
      if (orange < 4) continue;
      const dist = expected ? Math.hypot(x - expected.x, y - expected.y) : 0;
      if (!best || dist < best.dist || (dist === best.dist && orange > best.orange)) {
        best = { x, y, dist, orange };
      }
    }
  }
  return best;
}

function distToSegment(px, py, ax, ay, bx, by) {
  const vx = bx - ax;
  const vy = by - ay;
  const len2 = vx * vx + vy * vy;
  if (len2 <= 1e-6) return Math.hypot(px - ax, py - ay);
  let t = ((px - ax) * vx + (py - ay) * vy) / len2;
  t = clamp(t, 0, 1);
  return Math.hypot(px - (ax + t * vx), py - (ay + t * vy));
}

function measurePinToRoute(buf, w, h, pin, card) {
  const cardCx = Number.isFinite(card?.cardX) && Number.isFinite(card?.cardW)
    ? card.cardX + card.cardW / 2
    : null;
  const cardCy = Number.isFinite(card?.cardY) && Number.isFinite(card?.cardH)
    ? card.cardY + card.cardH / 2
    : null;

  const x0 = clamp(Math.floor(pin.x - ROUTE_SEARCH_PX), 0, w - 1);
  const x1 = clamp(Math.ceil(pin.x + ROUTE_SEARCH_PX), 0, w - 1);
  const y0 = clamp(Math.floor(pin.y - ROUTE_SEARCH_PX), 0, h - 1);
  const y1 = clamp(Math.ceil(pin.y + ROUTE_SEARCH_PX), 0, h - 1);

  let best = Infinity;
  let hit = null;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dPin = Math.hypot(x - pin.x, y - pin.y);
      // Mask the pin body/glow so its own orange pixels are not treated as the route.
      if (dPin <= PIN_MASK_PX) continue;
      if (cardCx != null && cardCy != null) {
        if (distToSegment(x, y, cardCx, cardCy, pin.x, pin.y) <= LEADER_EXCLUDE_PX) continue;
      }
      const [r, g, b] = pix(buf, w, x, y);
      if (!isRouteOrange(r, g, b)) continue;
      if (dPin < best) {
        best = dPin;
        hit = { x, y };
      }
    }
  }
  return {
    distancePx: Number.isFinite(best) ? Number(best.toFixed(2)) : null,
    routeHit: hit,
  };
}

function cardList(audit) {
  const schedule = Array.isArray(audit.schedule) ? audit.schedule : [];
  const cards = audit.cards && typeof audit.cards === "object" ? audit.cards : {};
  if (schedule.length) {
    return schedule.map((item) => {
      const rec = cards[item.card] || cards[String(item.card)] || {};
      return { ...rec, ...item, card: item.card ?? rec.card };
    });
  }
  return Object.values(cards);
}

function sampleTimes(card, anchors) {
  const start = Number(card.start);
  const end = Number(card.end ?? (start + Number(card.duration || 0)));
  const dur = Math.max(0.2, end - start);
  const fade = 0.40;
  const fallback = {
    head: start + Math.min(0.55, Math.max(0.40, dur * 0.20)),
    mid: start + dur * 0.5,
    tail: end - Math.min(0.55, Math.max(fade, dur * 0.18)),
  };
  const holdStart = start + 0.35;
  const holdEnd = end - fade;
  return ["head", "mid", "tail"].map((label) => {
    const rec = anchors?.[label];
    const recordedT = Number(rec?.t);
    const recordedInHold = Number.isFinite(recordedT) && recordedT >= holdStart && recordedT <= holdEnd;
    const t = recordedInHold ? recordedT : fallback[label];
    const expected = recordedInHold && Number.isFinite(rec?.x) && Number.isFinite(rec?.y)
      ? { x: rec.x, y: rec.y }
      : null;
    return { label, t, expected };
  });
}

function cropOrigin(pin, w, h) {
  const half = CLOSEUP / 2;
  const x = clamp(Math.round(pin.x - half), 0, Math.max(0, w - CLOSEUP));
  const y = clamp(Math.round(pin.y - half), 0, Math.max(0, h - CLOSEUP));
  return { x, y };
}

function makeCloseup(videoPath, timeSec, crop, label, outPng) {
  const safe = label.replace(/[:\\]/g, " ").replace(/'/g, "");
  const vf = [
    `crop=${CLOSEUP}:${CLOSEUP}:${crop.x}:${crop.y}`,
    `drawbox=x=0:y=0:w=${CLOSEUP}:h=36:color=black@0.72:t=fill`,
    `drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:text='${safe}':x=6:y=8:fontsize=12:fontcolor=white`,
  ].join(",");
  run("ffmpeg", [
    "-y", "-v", "error",
    "-i", videoPath,
    "-ss", Math.max(0, timeSec).toFixed(3),
    "-frames:v", "1",
    "-vf", vf,
    outPng,
  ]);
}

function buildContactSheet(pngs, outPath) {
  if (!pngs.length) return;
  const cols = Math.min(3, pngs.length);
  const rows = Math.ceil(pngs.length / cols);
  const args = ["-y", "-v", "error"];
  for (const png of pngs) args.push("-i", png);
  const inputs = pngs.map((_, i) => `[${i}:v]`).join("");
  args.push(
    "-filter_complex",
    `${inputs}xstack=inputs=${pngs.length}:layout=${layoutGrid(pngs.length, cols)}:fill=black[v]`,
    "-map", "[v]",
    outPath,
  );
  try {
    run("ffmpeg", args);
  } catch {
    // Fallback: tile filter if xstack layout fails on odd counts.
    const tileArgs = ["-y", "-v", "error"];
    for (const png of pngs) tileArgs.push("-i", png);
    tileArgs.push(
      "-filter_complex",
      `${inputs}tile=${cols}x${rows}:padding=4:color=black[v]`,
      "-map", "[v]",
      outPath,
    );
    run("ffmpeg", tileArgs);
  }
}

function layoutGrid(count, cols) {
  const parts = [];
  for (let i = 0; i < count; i++) {
    const c = i % cols;
    const r = Math.floor(i / cols);
    parts.push(`${c * CLOSEUP}_${r * CLOSEUP}`);
  }
  return parts.join("|");
}

function formatSummary(report) {
  const lines = [];
  lines.push("======== RENDERED PIN ALIGNMENT ========");
  if (report.skipped) {
    lines.push("mode: no-photo");
    lines.push("result: PASS");
    lines.push(report.message);
    lines.push("=======================================");
    return lines.join("\n");
  }
  lines.push(`video: ${report.video}`);
  lines.push(`cards: ${report.cards.length}  samples: ${report.samples.length}  max-route-px: ${report.maxRoutePx}`);
  for (const sample of report.samples) {
    const status = sample.ok ? "PASS" : "FAIL";
    const dist = sample.distancePx == null ? "n/a" : `${sample.distancePx.toFixed(2)} px`;
    lines.push(
      `  [${status}] card ${sample.card} ${sample.label} t=${sample.t.toFixed(2)}s  pin=(${sample.pin?.x ?? "?"},${sample.pin?.y ?? "?"})  route=${dist}${sample.reason ? `  ${sample.reason}` : ""}`,
    );
  }
  lines.push(`closeups: ${report.closeupPath}`);
  lines.push(`result: ${report.ok ? "PASS" : "FAIL"}`);
  lines.push("=======================================");
  return lines.join("\n");
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!fs.existsSync(opts.video)) throw new Error(`Video not found: ${opts.video}`);
  if (!fs.existsSync(opts.audit)) throw new Error(`Audit not found: ${opts.audit}`);

  const audit = JSON.parse(fs.readFileSync(opts.audit, "utf8"));
  fs.mkdirSync(opts.outDir, { recursive: true });

  if (audit?.photosEnabled === false || audit?.photoAuditSkipped === true) {
    const report = {
      ok: true,
      skipped: true,
      message: "audit.json indicates no-photo mode (photosEnabled: false); pin alignment checks skipped.",
      video: opts.video,
      audit: opts.audit,
    };
    fs.writeFileSync(path.join(opts.outDir, "verify-alignment.json"), JSON.stringify(report, null, 2));
    console.log("[verify-alignment] No-photo mode: photosEnabled is false; skipping pin alignment checks.");
    console.log(formatSummary(report));
    return;
  }

  const probe = probeVideo(opts.video);
  const cards = cardList(audit);
  if (!cards.length) {
    throw new Error("audit.json has photos enabled but no photo cards/schedule entries");
  }

  const framesDir = path.join(opts.outDir, "pin-frames");
  fs.mkdirSync(framesDir, { recursive: true });

  const samples = [];
  const closeupPngs = [];

  for (const card of cards) {
    const cardNo = card.card ?? "?";
    const day = card.photoDay ?? card.startDay ?? "?";
    const anchors = card.anchors || {};
    for (const sample of sampleTimes(card, anchors)) {
      const buf = extractRgbFrame(opts.video, sample.t, probe.width, probe.height);
      const pin = detectPin(buf, probe.width, probe.height, sample.expected);
      let ok = true;
      let reason = "";
      let distancePx = null;
      let routeHit = null;

      if (!pin) {
        ok = false;
        reason = sample.expected
          ? `pin not found within ${PIN_SEARCH_PX}px of recorded anchor (${sample.expected.x}, ${sample.expected.y})`
          : "pin not found in frame";
      } else {
        if (sample.expected && pin.dist > 12) {
          ok = false;
          reason = `detected pin is ${pin.dist.toFixed(1)}px from recorded anchor`;
        }
        const measured = measurePinToRoute(buf, probe.width, probe.height, pin, card);
        distancePx = measured.distancePx;
        routeHit = measured.routeHit;
        if (distancePx == null) {
          ok = false;
          reason = reason || `no orange route pixel within ${ROUTE_SEARCH_PX}px of the pin`;
        } else if (distancePx > opts.maxRoutePx) {
          ok = false;
          reason = reason || `pin-to-route ${distancePx.toFixed(2)}px > ${opts.maxRoutePx}px`;
        }
      }

      const pinForCrop = pin || sample.expected || { x: probe.width / 2, y: probe.height / 2 };
      const crop = cropOrigin(pinForCrop, probe.width, probe.height);
      const distLabel = distancePx == null ? "n/a" : `${distancePx.toFixed(1)}px`;
      const png = path.join(framesDir, `card${cardNo}-${sample.label}.png`);
      makeCloseup(
        opts.video,
        sample.t,
        crop,
        `C${cardNo} D${day} ${sample.label} ${sample.t.toFixed(2)}s ${distLabel}`,
        png,
      );
      closeupPngs.push(png);

      samples.push({
        card: cardNo,
        day,
        label: sample.label,
        t: Number(sample.t.toFixed(3)),
        expected: sample.expected,
        pin: pin ? { x: pin.x, y: pin.y } : null,
        distancePx,
        routeHit,
        ok,
        reason,
        closeup: png,
      });
    }
  }

  const closeupPath = path.join(opts.outDir, "pin-closeups.png");
  buildContactSheet(closeupPngs, closeupPath);

  const report = {
    ok: samples.every((s) => s.ok),
    skipped: false,
    video: opts.video,
    audit: opts.audit,
    width: probe.width,
    height: probe.height,
    fps: probe.fps,
    maxRoutePx: opts.maxRoutePx,
    cards: cards.map((c) => c.card),
    samples,
    closeupPath,
  };
  fs.writeFileSync(path.join(opts.outDir, "verify-alignment.json"), JSON.stringify(report, null, 2));
  console.log(formatSummary(report));
  if (!report.ok) {
    throw new Error("Rendered pin alignment check failed");
  }
}

const isDirect = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirect) {
  main().catch((err) => {
    console.error(`[verify-alignment] ERROR: ${err?.stack || err}`);
    process.exit(1);
  });
}

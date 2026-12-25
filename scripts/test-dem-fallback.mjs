#!/usr/bin/env node
/**
 * Unit + browser coverage for DEM 404 ancestor synthesis, setup timeout
 * messages, and --audit-only progress diagnostics.
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import {
  ancestorOf,
  cropRect,
  decodeTerrarium,
  encodeTerrarium,
  fallbackPlan,
  formatSetupTimeoutError,
  legacyFallbackAcceptsZoom,
  parseTileUrl,
  resampleNearest,
  terrariumUrl,
} from "./dem-fallback.mjs";
import {
  formatAuditTimeoutDiagnostics,
  resolveAuditTimeoutS,
  summarizeAuditProgress,
} from "./audit-wait.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const RENDER = path.join(__dirname, "render.mjs");
const WEB_APP = path.join(ROOT, "web-app");

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

function runNode(args) {
  return spawnSync(process.execPath, args, { encoding: "utf8" });
}

function startStaticServer(rootDir) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const url = new URL(req.url || "/", "http://127.0.0.1");
      const safe = path.normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.(\/|\\|$))+/, "");
      const filePath = path.join(rootDir, safe === "/" ? "index.html" : safe);
      if (!filePath.startsWith(rootDir) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      const ext = path.extname(filePath);
      const types = { ".html": "text/html", ".js": "application/javascript" };
      res.writeHead(200, { "Content-Type": types[ext] || "application/octet-stream" });
      fs.createReadStream(filePath).pipe(res);
    });
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      resolve({ server, baseUrl: `http://127.0.0.1:${server.address().port}` });
    });
  });
}

async function main() {
  const results = [];

  const parsed = parseTileUrl("https://tiles.mapterhorn.com/15/27449/14029.webp");
  assert(parsed && parsed.z === 15 && parsed.x === 27449 && parsed.y === 14029, "parse Mapterhorn URL");
  results.push("parse Mapterhorn tile URL");

  assert(!legacyFallbackAcceptsZoom(15), "legacy Kt accepts z15");
  assert(!legacyFallbackAcceptsZoom(16), "legacy Kt accepts z16");
  assert(legacyFallbackAcceptsZoom(13) && legacyFallbackAcceptsZoom(14), "legacy Kt should still cover z13-z14");
  assert(fallbackPlan(15).includes("terrarium-same-zoom"), "z15 plan missing Terrarium same-zoom");
  assert(fallbackPlan(16).includes("ancestor-terrarium-or-mapterhorn"), "z16 plan missing ancestor fallback");
  results.push("legacy z15/z16 bail vs new fallback plan");

  const anc = ancestorOf(16, 54898, 28058, 12);
  assert(anc.x === 3431 && anc.y === 1753 && anc.dz === 4, `Taipei z16 ancestor z12 was ${anc.x}/${anc.y}`);
  const crop = cropRect(512, 512, 16, 54898, 28058, 12, 3431, 1753);
  assert(crop.w === 32 && crop.h === 32, `z16 crop from z12 should be 32px, got ${crop.w}`);
  results.push("ancestor tile + crop rect");

  const [r0, g0, b0] = encodeTerrarium(0);
  assert(r0 === 128 && g0 === 0 && b0 === 0, `0 m Terrarium encoding was ${r0},${g0},${b0}`);
  assert(Math.abs(decodeTerrarium(128, 0, 0) - 0) < 1e-6, "decode 0 m");
  const sampleH = 21.37;
  const [r, g, b] = encodeTerrarium(sampleH);
  assert(Math.abs(decodeTerrarium(r, g, b) - sampleH) < 1 / 256, "Terrarium roundtrip");
  results.push("Terrarium encode/decode preserves height");

  const src = new Float32Array([10, 20, 30, 40]);
  const up = resampleNearest(src, 2, 2, { x: 0, y: 0, w: 2, h: 2 }, 4);
  assert(up[0] === 10 && up[3] === 20 && up[12] === 30 && up[15] === 40, "nearest-neighbor upsample changed heights");
  const rgbBlurWouldCorrupt = (() => {
    // Averaging Terrarium RGB bytes is not the same as averaging heights.
    const a = encodeTerrarium(255);
    const bEnc = encodeTerrarium(256);
    const mixed = [
      Math.round((a[0] + bEnc[0]) / 2),
      Math.round((a[1] + bEnc[1]) / 2),
      Math.round((a[2] + bEnc[2]) / 2),
    ];
    return Math.abs(decodeTerrarium(...mixed) - 255.5) > 1;
  })();
  assert(rgbBlurWouldCorrupt, "expected RGB averaging to corrupt Terrarium heights");
  results.push("nearest-neighbor keeps discrete heights; RGB blur would not");

  const timeoutMsg = formatSetupTimeoutError({
    timeoutMs: 120000,
    stage: "map-load",
    failedTiles: ["https://tiles.mapterhorn.com/15/27449/14029.webp (404)"],
  });
  assert(/Mapterhorn DEM/.test(timeoutMsg), "setup timeout omitted tile source");
  assert(/15\/27449\/14029/.test(timeoutMsg), "setup timeout omitted failing tile URL");
  results.push("setup timeout names Mapterhorn and failing tiles");

  assert(resolveAuditTimeoutS({ cliValue: 90 }) === 90, "cli audit timeout");
  assert(resolveAuditTimeoutS({ envValue: "120" }) === 120, "env audit timeout");
  let threw = false;
  try {
    resolveAuditTimeoutS({ cliValue: 0 });
  } catch {
    threw = true;
  }
  assert(threw, "invalid audit timeout should throw");
  const progress = summarizeAuditProgress(
    { setupStage: "map-load", audit: null, failedTiles: ["x"] },
    15,
  );
  assert(/stage=map-load/.test(progress) && /audit-uninitialized/.test(progress), "progress line missing stage");
  const diag = formatAuditTimeoutDiagnostics({
    timeoutS: 30,
    elapsedS: 30,
    snapshot: {
      setupStage: "map-load",
      audit: null,
      failedTiles: ["https://tiles.mapterhorn.com/16/54898/28058.webp (404)"],
    },
    consoleErrors: ["Tile request failed (404)"],
    pageErrors: [],
    alerts: [],
  });
  assert(/stage: map-load/.test(diag), "timeout diagnostics missing stage");
  assert(/54898\/28058/.test(diag), "timeout diagnostics missing tile URL");
  assert(/Tile request failed/.test(diag), "timeout diagnostics missing console error");
  results.push("audit progress + timeout diagnostics");

  const help = runNode([RENDER, "--help"]);
  assert(help.status === 0, "render.mjs --help failed");
  assert(/--audit-timeout/.test(help.stdout), "--help missing --audit-timeout");
  assert(/--tile-cache-dir/.test(help.stdout), "--help missing --tile-cache-dir");
  results.push("render.mjs --help documents new flags");

  const badTimeout = runNode([
    RENDER, "--tracks", "missing.gpx", "--out", "out.mp4", "--audit-timeout", "0",
  ]);
  assert(badTimeout.status !== 0, "invalid --audit-timeout exited 0");
  results.push("render.mjs rejects invalid --audit-timeout");

  // Live synthesis in Chromium: Taipei z15/z16 Mapterhorn 404s must become finite terrain.
  const require = createRequire(new URL("../runner/package.json", import.meta.url));
  const { chromium } = require("playwright-core");
  const chromePath = [
    process.env.CHROME_PATH,
    "/usr/bin/google-chrome-stable",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
  ].find((p) => p && fs.existsSync(p));
  assert(chromePath, "Chrome/Chromium not found for DEM fallback browser test");

  const { server, baseUrl } = await startStaticServer(WEB_APP);
  const browser = await chromium.launch({
    executablePath: chromePath,
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
  try {
    const page = await browser.newPage();
    await page.goto(`${baseUrl}/index.html`, { waitUntil: "domcontentloaded" });
    const synth = await page.evaluate(async () => {
      const urls = [
        "https://tiles.mapterhorn.com/13/6862/3507.webp",
        "https://tiles.mapterhorn.com/15/27449/14029.webp",
        "https://tiles.mapterhorn.com/16/54898/28058.webp",
      ];
      const out = [];
      for (const url of urls) {
        const res = await fetch(url);
        const buf = await res.arrayBuffer();
        const bmp = await createImageBitmap(new Blob([buf]));
        const canvas = new OffscreenCanvas(bmp.width, bmp.height);
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(bmp, 0, 0);
        const px = ctx.getImageData(Math.floor(bmp.width / 2), Math.floor(bmp.height / 2), 1, 1).data;
        const elev = px[0] * 256 + px[1] + px[2] / 256 - 32768;
        out.push({
          url,
          status: res.status,
          fallback: res.headers.get("X-DEM-Fallback"),
          width: bmp.width,
          height: bmp.height,
          elev,
        });
        bmp.close();
      }
      return {
        tiles: out,
        failures: window.__DEM_TILE_FAILURES__ || [],
        hasApi: Boolean(window.__DEM_FALLBACK__?.synthesizeMapterhorn),
      };
    });
    assert(synth.hasApi, "dem-fallback.js did not install window.__DEM_FALLBACK__");
    for (const tile of synth.tiles) {
      assert(tile.status === 200, `${tile.url} synthesized status ${tile.status}`);
      assert(tile.fallback === "synthesized", `${tile.url} missing X-DEM-Fallback header`);
      assert(tile.width === 512 && tile.height === 512, `${tile.url} size ${tile.width}x${tile.height}`);
      assert(Number.isFinite(tile.elev), `${tile.url} elevation is not finite`);
      assert(tile.elev > 1, `${tile.url} elevation ${tile.elev} looks flat; expected Taipei terrain`);
    }
    results.push(
      `browser synthesis Taipei z13/z15/z16 elevations ${synth.tiles.map((t) => t.elev.toFixed(1)).join("/")} m`,
    );
  } finally {
    await browser.close().catch(() => {});
    await new Promise((r) => server.close(r));
  }

  // Direct Terrarium fetch still works (used as the preferred high-zoom source).
  const terr = await fetch(terrariumUrl(15, 27449, 14029));
  assert(terr.ok, `Terrarium z15 Taipei tile HTTP ${terr.status}`);
  results.push("AWS Terrarium z15 Taipei tile is reachable");

  console.log("All DEM fallback / audit diagnostic tests passed:");
  for (const line of results) console.log(`  - ${line}`);
}

main().catch((err) => {
  console.error(`[test-dem-fallback] ${err?.stack || err}`);
  process.exit(1);
});

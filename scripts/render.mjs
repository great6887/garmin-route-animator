#!/usr/bin/env node
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { enforceAuditGate } from "./audit-invariants.mjs";
import {
  resolveAuditTimeoutS,
  summarizeAuditProgress,
  formatAuditTimeoutDiagnostics,
} from "./audit-wait.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
function resolveWebAppDir() {
  if (process.env.AV_WEB_APP_DIR) return path.resolve(process.env.AV_WEB_APP_DIR);
  const candidates = [
    path.join(__dirname, "web-app"),
    path.join(__dirname, "..", "web-app"),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(path.join(candidate, "index.html"))) return candidate;
  }
  return candidates[1];
}

const WEB_APP_DIR = resolveWebAppDir();

const require = createRequire(new URL("../runner/package.json", import.meta.url));
const { chromium } = require("playwright-core");

const VALID_ASPECTS = new Set(["9:16", "4:5", "1:1", "16:9", "21:9"]);
const VALID_RES = new Map([
  ["720p", "720p"],
  ["1080p", "1080p"],
  ["4k", "4K"],
]);
const VALID_FPS = new Set([30, 60]);
const VALID_DETAIL = new Map([
  ["lite", "Lite"],
  ["standard", "Standard"],
  ["high", "High"],
]);
const VALID_THEMES = new Map([
  ["night", "Night Run"],
  ["golden", "Golden Hour"],
  ["editorial", "Editorial"],
  ["satellite", "Satellite"],
  ["noir", "Noir"],
  ["bluehour", "Blue Hour"],
  ["blueprint", "Blueprint"],
]);
const VALID_UNITS = new Set(["metric", "imperial"]);
const VALID_DURATIONS = new Set([15, 30, 36, 40, 45, 60, 65, 90, 120, 150, 180, 210, 240, 270, 300]);
const IMAGE_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".heic", ".heif"]);

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".wasm": "application/wasm",
  ".xml": "application/xml; charset=utf-8",
};

function printHelp() {
  console.log(`Usage: node render.mjs --tracks <file1> [file2 ...] --out <output.mp4> [options]

Options:
  --tracks <files...>   One or more .fit, .gpx, .tcx, or .zip files (required)
  --photos <paths...>   Optional photo files or directories of images
  --photos-dir <dir>    Optional directory of images (same as passing a directory to --photos)
                        Omit photos, or pass a missing/empty directory, to render without photo cards.
  --out <path>          Output video file path, e.g. output.mp4 (required)
  --aspect <ratio>      9:16 | 4:5 | 1:1 | 16:9 | 21:9 (default: 9:16)
  --res <quality>       720p | 1080p | 4k (default: 720p)
  --fps <rate>          30 | 60 (default: 30)
  --duration <sec>      15|30|36|40|45|60|65|90|120|150|180|210|240|270|300 (default: 15)
  --detail <level>      lite | standard | high (default: lite, best for CPU SwiftShader)
  --opening <mode>      local | globe (default: local, skips slow globe dive)
  --theme <style>       night | golden | editorial | satellite | noir | bluehour | blueprint
                        (default: app default, Night Run). editorial = bright light topo map.
  --units <system>      metric (km/m) | imperial (mi/ft) (default: app default by browser locale)
  --no-credit           Disable the "Made with Activity Visualizer" credit
  --reduced-motion      Emulate prefers-reduced-motion: top-down camera, no orbits,
                        slightly shorter clip (fewer/cheaper frames)
  --screenshot <png>    Save a screenshot of the final page state (debugging)
  --timeout <sec>       Render timeout in seconds (default: 1800)
  --audit-only          Run the fast photo-card audit without encoding the full video
  --audit-out <path>    Write audit.json to this path (default: <out-dir>/audit.json)
  --audit-timeout <sec> Max seconds to wait for --audit-only (default: 3300, or AV_AUDIT_TIMEOUT_S)
  --tile-cache-dir <d>  Optional on-disk cache for proxied map-tile 200 responses
                        (or set AV_TILE_CACHE_DIR)
  --allow-audit-fail    Continue after a failed photo audit (debugging only)
  --check-audit <path>  Validate an existing audit.json and exit (no render)
  --photos-provided <n> Photo count used with --check-audit (default: 0)
  -h, --help            Show this help message
`);
}

function parseArgs(argv) {
  const opts = {
    tracks: [],
    photos: [],
    out: null,
    aspect: "9:16",
    res: "720p",
    fps: 30,
    duration: 15,
    detail: "lite",
    opening: "local",
    theme: null,
    units: null,
    noCredit: false,
    reducedMotion: false,
    screenshot: null,
    timeout: 1800,
    auditOnly: false,
    auditOut: null,
    auditTimeout: null,
    tileCacheDir: process.env.AV_TILE_CACHE_DIR ? path.resolve(process.env.AV_TILE_CACHE_DIR) : null,
    allowAuditFail: false,
    checkAudit: null,
    photosProvided: 0,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "-h" || arg === "--help") {
      printHelp();
      process.exit(0);
    } else if (arg === "--tracks") {
      while (i + 1 < argv.length && !argv[i + 1].startsWith("--")) {
        opts.tracks.push(argv[++i]);
      }
    } else if (arg === "--photos" || arg === "--photos-dir") {
      while (i + 1 < argv.length && !argv[i + 1].startsWith("--")) {
        opts.photos.push(argv[++i]);
      }
    } else if (arg === "--out") {
      opts.out = argv[++i];
    } else if (arg === "--aspect") {
      opts.aspect = argv[++i];
    } else if (arg === "--res") {
      opts.res = (argv[++i] || "").toLowerCase();
    } else if (arg === "--fps") {
      opts.fps = Number(argv[++i]);
    } else if (arg === "--duration") {
      opts.duration = Number(argv[++i]);
    } else if (arg === "--detail") {
      opts.detail = (argv[++i] || "").toLowerCase();
    } else if (arg === "--opening") {
      opts.opening = (argv[++i] || "").toLowerCase();
    } else if (arg === "--theme") {
      opts.theme = (argv[++i] || "").toLowerCase();
    } else if (arg === "--units") {
      opts.units = (argv[++i] || "").toLowerCase();
    } else if (arg === "--no-credit") {
      opts.noCredit = true;
    } else if (arg === "--reduced-motion") {
      opts.reducedMotion = true;
    } else if (arg === "--screenshot") {
      opts.screenshot = path.resolve(argv[++i]);
    } else if (arg === "--timeout") {
      opts.timeout = Number(argv[++i]);
    } else if (arg === "--audit-only") {
      opts.auditOnly = true;
    } else if (arg === "--audit-out") {
      opts.auditOut = path.resolve(argv[++i]);
    } else if (arg === "--audit-timeout") {
      opts.auditTimeout = Number(argv[++i]);
    } else if (arg === "--tile-cache-dir") {
      opts.tileCacheDir = path.resolve(argv[++i]);
    } else if (arg === "--allow-audit-fail") {
      opts.allowAuditFail = true;
    } else if (arg === "--check-audit") {
      opts.checkAudit = path.resolve(argv[++i]);
    } else if (arg === "--photos-provided") {
      opts.photosProvided = Number(argv[++i]);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  if (opts.checkAudit) {
    if (!Number.isFinite(opts.photosProvided) || opts.photosProvided < 0) {
      throw new Error(`Invalid --photos-provided "${opts.photosProvided}"`);
    }
    return opts;
  }

  if (opts.tracks.length === 0) throw new Error("--tracks is required (at least 1 track file)");
  if (!opts.out) throw new Error("--out is required");
  if (!VALID_ASPECTS.has(opts.aspect)) throw new Error(`Invalid --aspect "${opts.aspect}". Must be one of: ${[...VALID_ASPECTS].join(", ")}`);
  if (!VALID_RES.has(opts.res)) throw new Error(`Invalid --res "${opts.res}". Must be one of: 720p, 1080p, 4k`);
  if (!VALID_FPS.has(opts.fps)) throw new Error(`Invalid --fps "${opts.fps}". Must be 30 or 60`);
  if (!VALID_DURATIONS.has(opts.duration)) throw new Error(`Invalid --duration "${opts.duration}". Must be one of: ${[...VALID_DURATIONS].join(", ")}`);
  if (!VALID_DETAIL.has(opts.detail)) throw new Error(`Invalid --detail "${opts.detail}". Must be lite, standard, or high`);
  if (opts.theme !== null && !VALID_THEMES.has(opts.theme)) throw new Error(`Invalid --theme "${opts.theme}". Must be one of: ${[...VALID_THEMES.keys()].join(", ")}`);
  if (opts.units !== null && !VALID_UNITS.has(opts.units)) throw new Error(`Invalid --units "${opts.units}". Must be metric or imperial`);
  if (opts.opening !== "local" && opts.opening !== "globe") throw new Error(`Invalid --opening "${opts.opening}". Must be local or globe`);
  if (!Number.isFinite(opts.timeout) || opts.timeout <= 0) throw new Error(`Invalid --timeout "${opts.timeout}"`);
  opts.auditTimeout = resolveAuditTimeoutS({
    cliValue: opts.auditTimeout,
    envValue: process.env.AV_AUDIT_TIMEOUT_S,
  });

  // Resolve and verify track files
  opts.tracks = opts.tracks.map((p) => {
    const abs = path.resolve(p);
    if (!fs.existsSync(abs)) throw new Error(`Track file not found: ${abs}`);
    return abs;
  });

  opts.photos = collectPhotoFiles(opts.photos);
  opts.out = path.resolve(opts.out);
  if (!opts.auditOut) opts.auditOut = path.join(path.dirname(opts.out), "audit.json");
  return opts;
}

function collectPhotoFiles(photoInputs) {
  const expandedPhotos = [];
  const seen = new Set();
  const addFile = (full) => {
    if (seen.has(full)) return;
    seen.add(full);
    expandedPhotos.push(full);
  };

  for (const p of photoInputs) {
    if (!p) continue;
    const abs = path.resolve(p);
    if (!fs.existsSync(abs)) {
      console.warn(`[render] Photo path not found, continuing without it: ${abs}`);
      continue;
    }
    const st = fs.statSync(abs);
    if (st.isDirectory()) {
      let found = 0;
      for (const entry of fs.readdirSync(abs).sort()) {
        const full = path.join(abs, entry);
        if (fs.statSync(full).isFile() && IMAGE_EXTS.has(path.extname(entry).toLowerCase())) {
          addFile(full);
          found++;
        }
      }
      if (found === 0) {
        console.warn(`[render] No valid image files in ${abs}; photo cards will be skipped if none remain.`);
      }
    } else if (st.isFile() && IMAGE_EXTS.has(path.extname(abs).toLowerCase())) {
      addFile(abs);
    } else {
      console.warn(`[render] Skipping non-image photo path: ${abs}`);
    }
  }
  return expandedPhotos;
}

function lengthLabel(s) {
  return s < 60 ? `${s} s` : s % 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : `${s / 60} min`;
}

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    "/usr/bin/google-chrome-stable",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter(Boolean);
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  throw new Error("Could not find Chrome/Chromium executable. Set CHROME_PATH env var.");
}

const TILE_HOST_RE =
  /(?:tiles\.mapterhorn\.com|elevation-tiles-prod\/terrarium|tiles\.openfreemap\.org|server\.arcgisonline\.com)/i;

function tileCacheKey(url) {
  return createHash("sha1").update(url).digest("hex");
}

async function installTileCache(page, cacheDir) {
  if (!cacheDir) return;
  fs.mkdirSync(cacheDir, { recursive: true });
  console.log(`[render] Tile cache enabled at ${cacheDir}`);
  await page.route((url) => TILE_HOST_RE.test(url.href), async (route) => {
    const req = route.request();
    if (req.method() !== "GET") {
      await route.continue();
      return;
    }
    const url = req.url();
    const key = tileCacheKey(url);
    const bodyPath = path.join(cacheDir, key);
    const metaPath = `${bodyPath}.json`;
    try {
      if (fs.existsSync(bodyPath) && fs.existsSync(metaPath)) {
        const meta = JSON.parse(fs.readFileSync(metaPath, "utf8"));
        await route.fulfill({
          status: meta.status || 200,
          headers: meta.headers || { "content-type": "application/octet-stream" },
          body: fs.readFileSync(bodyPath),
        });
        return;
      }
      const response = await route.fetch();
      const body = await response.body();
      const status = response.status();
      const contentType = response.headers()["content-type"] || "application/octet-stream";
      if (status === 200) {
        fs.writeFileSync(bodyPath, body);
        fs.writeFileSync(
          metaPath,
          JSON.stringify({
            status,
            headers: {
              "content-type": contentType,
              "access-control-allow-origin": "*",
            },
          }),
        );
      }
      await route.fulfill({
        status,
        headers: {
          "content-type": contentType,
          "access-control-allow-origin": "*",
        },
        body,
      });
    } catch (err) {
      console.warn(`[render] Tile proxy failed for ${url}: ${err?.message || err}`);
      await route.continue().catch(() => {});
    }
  });
}

async function readAuditSnapshot(page) {
  try {
    return await page.evaluate(() => {
      const alerts = [...document.querySelectorAll('[role="alert"]')]
        .map((el) => (el.textContent || "").replace(/\s+/g, " ").trim())
        .filter(Boolean);
      return {
        setupStage: window.__MAP_SETUP__?.stage || null,
        failedTiles: Array.isArray(window.__DEM_TILE_FAILURES__)
          ? window.__DEM_TILE_FAILURES__.slice(-20)
          : [],
        audit: window.__AUDIT__ || null,
        alerts,
        crashed: false,
      };
    });
  } catch (err) {
    return {
      setupStage: "page-unavailable",
      failedTiles: [],
      audit: null,
      alerts: [],
      crashed: /closed|crashed/i.test(String(err?.message || err)),
      error: String(err?.message || err),
    };
  }
}

async function waitForAuditOnly(page, browser, opts, startTime, diagnostics) {
  const timeoutS = opts.auditTimeout;
  const deadline = Date.now() + timeoutS * 1000;
  const pollMs = 2000;
  const logEveryMs = 15000;
  let lastLog = 0;
  let crashMsg = null;
  page.on("crash", () => {
    crashMsg = "The browser tab crashed (out of memory?)";
  });

  console.log(
    `[render] Waiting for --audit-only pre-pass (timeout=${timeoutS}s, progress every 15s)...`,
  );

  while (Date.now() < deadline) {
    if (crashMsg) throw new Error(crashMsg);
    if (!browser.isConnected()) throw new Error("Browser closed unexpectedly during audit");
    const snap = await readAuditSnapshot(page);
    if (snap.crashed) throw new Error(`Page lost during audit: ${snap.error || "crashed"}`);
    if (snap.alerts?.length) {
      throw new Error(`Activity Visualizer reported a setup/audit error: ${snap.alerts.join(" | ")}`);
    }
    if (snap.audit && snap.audit.done) return snap.audit;

    const now = Date.now();
    if (now - lastLog >= logEveryMs) {
      lastLog = now;
      const elapsedS = ((now - startTime) / 1000).toFixed(0);
      console.log(summarizeAuditProgress(snap, elapsedS));
    }
    await new Promise((r) => setTimeout(r, pollMs));
  }

  const snap = await readAuditSnapshot(page);
  const elapsedS = ((Date.now() - startTime) / 1000).toFixed(0);
  const failedTiles = [...(snap.failedTiles || []), ...(diagnostics.failedTiles || [])];
  throw new Error(
    formatAuditTimeoutDiagnostics({
      timeoutS,
      elapsedS,
      snapshot: { ...snap, failedTiles },
      consoleErrors: diagnostics.consoleErrors,
      pageErrors: diagnostics.pageErrors,
      alerts: snap.alerts || [],
    }),
  );
}

function startStaticServer(rootDir) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      try {
        const url = new URL(req.url || "/", "http://127.0.0.1");
        const pathname = decodeURIComponent(url.pathname);

        if (pathname === "/api/health") {
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ ok: true }));
          return;
        }
        if (pathname === "/api/config") {
          res.writeHead(200, {
            "Content-Type": "application/json",
            "Cache-Control": "public, max-age=3600",
          });
          res.end(JSON.stringify({ satelliteAttribution: "Imagery © Esri, Maxar, Earthstar Geographics" }));
          return;
        }
        if (pathname.startsWith("/api/")) {
          res.writeHead(404, { "Content-Type": "text/plain" });
          res.end("Not found");
          return;
        }

        const safePath = path.normalize(pathname).replace(/^(\.\.(\/|\\|$))+/, "");
        let filePath = path.join(rootDir, safePath === "/" ? "index.html" : safePath);

        if (!filePath.startsWith(rootDir)) {
          res.writeHead(403);
          res.end("Forbidden");
          return;
        }

        if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
          // SPA fallback for client-side routes like /library, /flyover, /export
          if (!path.extname(safePath)) {
            filePath = path.join(rootDir, "index.html");
          } else {
            res.writeHead(404, { "Content-Type": "text/plain" });
            res.end("Not found");
            return;
          }
        }

        const ext = path.extname(filePath).toLowerCase();
        const contentType = MIME_TYPES[ext] || "application/octet-stream";
        res.writeHead(200, { "Content-Type": contentType });
        fs.createReadStream(filePath).pipe(res);
      } catch (err) {
        res.writeHead(500, { "Content-Type": "text/plain" });
        res.end(String(err));
      }
    });

    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, port: addr.port, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

async function chooseSegmented(page, groupName, optionLabel) {
  const btn = page.getByRole("group", { name: groupName }).getByRole("button", { name: optionLabel, exact: true });
  await btn.waitFor({ state: "visible", timeout: 15_000 });
  await btn.click();
}

async function main() {
  const startTime = Date.now();
  const opts = parseArgs(process.argv.slice(2));
  if (opts.checkAudit) {
    if (!fs.existsSync(opts.checkAudit)) throw new Error(`Audit file not found: ${opts.checkAudit}`);
    const audit = JSON.parse(fs.readFileSync(opts.checkAudit, "utf8"));
    const photosProvided = opts.photosProvided || opts.photos.length || Number(audit.photosProvided) || 0;
    enforceAuditGate(audit, {
      photosProvided,
      allowFail: opts.allowAuditFail,
      auditPath: opts.checkAudit,
    });
    return;
  }
  const chromePath = findChrome();

  if (!fs.existsSync(path.join(WEB_APP_DIR, "index.html"))) {
    throw new Error(`Built web app not found at ${WEB_APP_DIR}`);
  }

  fs.mkdirSync(path.dirname(opts.out), { recursive: true });

  const { server, baseUrl } = await startStaticServer(WEB_APP_DIR);
  console.log(`[render] Local server started at ${baseUrl}`);

  let browser;
  try {
    browser = await chromium.launch({
      executablePath: chromePath,
      headless: true,
      args: [
        "--use-gl=angle",
        "--use-angle=swiftshader",
        "--enable-unsafe-swiftshader",
        "--ignore-gpu-blocklist",
        "--no-sandbox",
        "--disable-dev-shm-usage",
      ],
    });

    const context = await browser.newContext({
      viewport: { width: 1280, height: 900 },
      acceptDownloads: true,
      timezoneId: "Europe/Paris",
      reducedMotion: opts.reducedMotion ? "reduce" : "no-preference",
    });
    // v8: disable the privacy zone (default radius 200 m around every part start/finish).
    await context.addInitScript(() => {
      try {
        localStorage.setItem("rv:privacy-radius", "0");
      } catch {}
    });
    if (opts.units || opts.theme) {
      // Units live in localStorage "rv:units"; the map style ("rv:look") is read at startup.
      await context.addInitScript(
        ([u, t]) => {
          try {
            if (u) localStorage.setItem("rv:units", u);
            if (t) localStorage.setItem("rv:look", t);
          } catch {}
        },
        [opts.units, opts.theme],
      );
    }

    const page = await context.newPage();
    await page.addInitScript(() => {
      window.__MAP_SETUP_TIMEOUT_MS__ = 120000;
    });
    await installTileCache(page, opts.tileCacheDir);
    // Headless Chrome: Activity Visualizer streams the MP4 into the Origin Private File
    // System (OPFS) and, after all frames are encoded, reads it back with getFile(). In
    // this headless setup that read failed with NotFoundError ("A requested file or
    // directory could not be found...") at 100%. Hiding getDirectory makes the app's
    // openVideoFile() return null, so it muxes into an in-memory BufferTarget instead.
    if (process.env.AV_KEEP_OPFS !== "1") {
      await context.addInitScript(() => {
        try {
          if (navigator.storage) {
            Object.defineProperty(navigator.storage, "getDirectory", { value: undefined, configurable: true });
          }
        } catch {}
      });
    }

    const pageErrors = [];
    const consoleErrors = [];
    const failedTileRequests = [];
    page.on("pageerror", (e) => {
      pageErrors.push(e.message);
      console.error(`[pageerror] ${e.message}`);
    });
    page.on("console", (msg) => {
      const txt = msg.text();
      if (txt.includes("[photos]")) console.log(txt);
      if (msg.type() === "error") {
        consoleErrors.push(txt);
        if (consoleErrors.length > 40) consoleErrors.shift();
        if (txt.includes("status of 404") || txt.includes("Tile request failed (404)")) return;
        console.error(`[console.error] ${txt}`);
      }
    });
    page.on("requestfailed", (req) => {
      const url = req.url();
      if (TILE_HOST_RE.test(url)) {
        failedTileRequests.push(`${url} (${req.failure()?.errorText || "failed"})`);
        if (failedTileRequests.length > 40) failedTileRequests.shift();
      }
    });
    page.on("response", (res) => {
      if (res.status() === 404 && TILE_HOST_RE.test(res.url())) {
        failedTileRequests.push(`${res.url()} (404)`);
        if (failedTileRequests.length > 40) failedTileRequests.shift();
      }
    });

    const isMultiOrZip = opts.tracks.length > 1 || opts.tracks.some((t) => t.toLowerCase().endsWith(".zip"));

    if (!isMultiOrZip) {
      console.log(`[render] Loading single track: ${path.basename(opts.tracks[0])}`);
      await page.goto(baseUrl, { waitUntil: "domcontentloaded" });
      await page.locator('input[type="file"]').first().setInputFiles(opts.tracks[0]);
      await page.waitForURL(/\/(flyover|analysis|check|overview)/, { timeout: 60_000 });
      await page.getByRole("navigation", { name: "Steps" }).getByRole("link", { name: /Export$/ }).click();
      await page.waitForURL(/\/export/, { timeout: 30_000 });
    } else {
      console.log(`[render] Loading ${opts.tracks.length} tracks via Library...`);
      await page.goto(`${baseUrl}/library`, { waitUntil: "domcontentloaded" });
      await page.locator('input[type="file"][multiple][accept]').first().setInputFiles(opts.tracks);

      // Wait until activities finish loading and the Activities tab is ready
      const activitiesTab = page.getByRole("navigation", { name: "Library views" }).getByRole("button", { name: "Activities" });
      await activitiesTab.waitFor({ state: "visible", timeout: 60_000 });

      // Wait for progress indicator (Reading X of Y files...) to disappear if present
      await page.waitForFunction(
        () => !document.body.innerText.includes("files…") && !document.body.innerText.includes("Unpacking"),
        null,
        { timeout: 60_000 },
      );

      await activitiesTab.click();

      // Wait for individual activity checkboxes to render
      const rowCheckboxes = page.locator('input[type="checkbox"][aria-label^="Pick "]:not([aria-label^="Pick all of"])');
      await rowCheckboxes.first().waitFor({ state: "visible", timeout: 30_000 });
      const count = await rowCheckboxes.count();
      console.log(`[render] Selecting ${count} activities in Library...`);
      for (let i = 0; i < count; i++) {
        const cb = rowCheckboxes.nth(i);
        if (!(await cb.isChecked())) {
          await cb.check();
        }
      }

      if (count >= 2) {
        const pickedRegion = page.getByRole("region", { name: "Picked activities" });
        const exportBtn = pickedRegion.getByRole("button", { name: "Export as one video" });
        await exportBtn.waitFor({ state: "visible", timeout: 15_000 });
        await exportBtn.click();
        await page.waitForURL(/\/export/, { timeout: 60_000 });
      } else {
        // Fallback if a zip only contained 1 activity
        const firstRowBtn = page.locator("tbody tr button").first();
        await firstRowBtn.click();
        await page.waitForURL(/\/(flyover|analysis|check|overview)/, { timeout: 60_000 });
        await page.getByRole("navigation", { name: "Steps" }).getByRole("link", { name: /Export$/ }).click();
        await page.waitForURL(/\/export/, { timeout: 30_000 });
      }
    }

    console.log("[render] On Export page. Configuring options...");

    // Ensure Output = Video
    await chooseSegmented(page, "Output", "Video");

    // Aspect ratio
    await page
      .getByRole("radiogroup", { name: "Format" })
      .getByRole("radio", { name: new RegExp(opts.aspect) })
      .click();

    // Quality
    await chooseSegmented(page, "Quality", VALID_RES.get(opts.res));

    // Frame rate
    await chooseSegmented(page, "Frame rate", `${opts.fps} fps`);

    // Route playback length
    await chooseSegmented(page, "Route playback length", lengthLabel(opts.duration));

    // Map detail (Lite dramatically speeds up SwiftShader CPU rendering)
    await chooseSegmented(page, "Map detail", VALID_DETAIL.get(opts.detail));
    if (opts.detail === "lite") {
      const bldCb = page.getByLabel(/3D buildings/i);
      if (await bldCb.isChecked()) await bldCb.uncheck();
    }

    // Map style
    if (opts.theme) {
      await chooseSegmented(page, "Map style", VALID_THEMES.get(opts.theme));
      console.log(`[render] Map style: ${VALID_THEMES.get(opts.theme)}`);
    }
    if (opts.units) console.log(`[render] Units: ${opts.units}`);

    // Opening (local = Over the route, globe = From the globe)
    await chooseSegmented(page, "Opening", opts.opening === "globe" ? "From the globe" : "Over the route");

    // Credit toggle
    if (opts.noCredit) {
      const creditCb = page.getByLabel(/Credit/i);
      if (await creditCb.isChecked()) {
        await creditCb.uncheck();
      }
    }

    // Photos are optional. Missing, empty, or image-free inputs skip Polaroid cards.
    if (opts.photos.length > 0) {
      console.log(`[render] Adding ${opts.photos.length} photo(s)...`);
      const photoInput = page.locator('input[type="file"][accept*="image"]').first();
      await photoInput.waitFor({ state: "attached", timeout: 15_000 });
      await photoInput.setInputFiles(opts.photos);

      // Wait for placement hint text to update
      await page.waitForFunction(
        () => document.body.innerText.includes("placed on the route"),
        null,
        { timeout: 30_000 },
      );

      const hint = await page.evaluate(() => {
        const match = document.body.innerText.match(/\d+ of \d+ placed on the route[^\n]*/);
        return match ? match[0] : "";
      });
      console.log(`[render] Photo status: ${hint}`);
    } else {
      console.log("[render] No photos provided; rendering the route flyover without Polaroid cards.");
    }

    // Start rendering
    console.log(
      `[render] Starting video render (aspect=${opts.aspect}, res=${opts.res}, fps=${opts.fps}, duration=${opts.duration}s, timeout=${opts.timeout}s)...`,
    );
    const renderBtn = page.getByRole("button", { name: /^Render video/ });
    await renderBtn.waitFor({ state: "visible", timeout: 15_000 });
    if (opts.auditOnly) {
      await page.evaluate(() => { window.__AUDIT_ONLY__ = true; });
    }
    await renderBtn.click();
    if (opts.auditOnly) {
      const audit = await waitForAuditOnly(page, browser, opts, startTime, {
        consoleErrors,
        pageErrors: [...pageErrors, ...failedTileRequests],
        failedTiles: failedTileRequests,
      });
      if (audit && typeof audit === "object") {
        audit.photosProvided = opts.photos.length;
        audit.photosPlaced = Array.isArray(audit.schedule) ? audit.schedule.length : 0;
      }
      fs.mkdirSync(path.dirname(opts.auditOut), { recursive: true });
      fs.writeFileSync(opts.auditOut, JSON.stringify(audit, null, 2));
      if (!opts.photos.length || audit?.photoAuditSkipped) {
        console.log("[render] No photos present; photo-specific audit checks were skipped.");
      }
      console.log("[render] Audit written -> " + opts.auditOut);
      enforceAuditGate(audit, {
        photosProvided: opts.photos.length,
        allowFail: opts.allowAuditFail,
        auditPath: opts.auditOut,
      });
      return;
    }

    // Poll the page for completion OR failure. Completion = the result heading
    // "Your video is ready" (h2) or the <a download> "Download video" link.
    // Failure = the role=alert overlay "The video didn't finish" (+ message), any
    // other visible alert, a crashed page, or a closed browser.
    const deadline = Date.now() + opts.timeout * 1000;
    let lastProgress = "";
    let outcome = null;
    let crashMsg = null;
    page.on("crash", () => { crashMsg = "The browser tab crashed (out of memory?)"; });
    while (Date.now() < deadline) {
      if (crashMsg) throw new Error(crashMsg);
      if (!browser.isConnected()) throw new Error("Browser closed unexpectedly during render");
      let st;
      try {
        st = await page.evaluate(() => {
          const txt = (el) => (el.textContent || "").replace(/\s+/g, " ").trim();
          const heads = [...document.querySelectorAll("h1,h2,h3")].map(txt);
          const dl = [...document.querySelectorAll("a[download]")].map(txt);
          const alerts = [...document.querySelectorAll('[role="alert"]')].map(txt).filter(Boolean);
          const pb = document.querySelector('[role="progressbar"][aria-label="Render progress"]');
          const body = document.body.innerText;
          const frame = (body.match(/Frame \d+ of \d+/) || body.match(/Preloading tile \d+ of \d+/) || [""])[0];
          const stage = pb ? (body.includes("Loading map tiles") && !frame.startsWith("Frame") ? "Loading map tiles" : "Rendering frames") : "";
          return {
            ready: heads.some((h) => /^Your video is ready$/.test(h)) || dl.some((d) => /Download video/.test(d)),
            alerts,
            pct: pb ? pb.getAttribute("aria-valuenow") : null,
            stage,
            frame,
            rendering: !!pb,
          };
        });
      } catch (e) {
        if (/closed|crashed/i.test(String(e?.message))) throw new Error(`Page lost during render: ${e.message}`);
        st = null;
      }
      if (st) {
        if (st.ready) { outcome = "ready"; break; }
        if (st.alerts.length) {
          if (opts.screenshot) await page.screenshot({ path: opts.screenshot }).catch(() => {});
          throw new Error(`Activity Visualizer reported a render error: ${st.alerts.join(" | ")}`);
        }
        const status = [st.stage, st.pct != null ? `${st.pct}%` : "", st.frame ? `(${st.frame})` : ""].filter(Boolean).join(" ");
        if (status && status !== lastProgress) {
          lastProgress = status;
          console.log(`[render +${((Date.now() - startTime) / 1000).toFixed(0)}s] ${status}`);
        }
      }
      await new Promise((r) => setTimeout(r, 2000));
    }
    if (outcome !== "ready") {
      if (opts.screenshot) await page.screenshot({ path: opts.screenshot }).catch(() => {});
      throw new Error(`Timed out after ${opts.timeout}s waiting for "Your video is ready" (last progress: ${lastProgress || "n/a"})`);
    }
    if (opts.screenshot) await page.screenshot({ path: opts.screenshot }).catch(() => {});
    console.log("[render] Video ready! Downloading...");
    let liveAudit = null;
    try {
      liveAudit = await page.evaluate(() => window.__AUDIT__ || null);
      if (liveAudit && typeof liveAudit === "object") {
        liveAudit.photosProvided = opts.photos.length;
        liveAudit.photosPlaced = Array.isArray(liveAudit.schedule) ? liveAudit.schedule.length : 0;
        liveAudit.done = true;
      }
      if (liveAudit && opts.auditOut) {
        fs.mkdirSync(path.dirname(opts.auditOut), { recursive: true });
        fs.writeFileSync(opts.auditOut, JSON.stringify(liveAudit, null, 2));
        console.log("[render] Live audit written -> " + opts.auditOut);
      } else if (!opts.photos.length && opts.auditOut) {
        liveAudit = {
          done: true,
          photosEnabled: false,
          photoAuditSkipped: true,
          photosProvided: 0,
          photosPlaced: 0,
          schedule: [],
          cards: {},
        };
        fs.mkdirSync(path.dirname(opts.auditOut), { recursive: true });
        fs.writeFileSync(opts.auditOut, JSON.stringify(liveAudit, null, 2));
        console.log("[render] No-photo audit written -> " + opts.auditOut);
      }
    } catch (e) {
      console.warn("[render] Warning: could not read __AUDIT__:", e?.message || e);
    }
    if (opts.photos.length && !liveAudit) {
      throw new Error("Photo render finished without window.__AUDIT__; refusing to treat the video as verified.");
    }

    const downloadLink = page.locator("a[download]").filter({ hasText: /Download video/ }).first();
    await downloadLink.waitFor({ state: "visible", timeout: 30_000 });
    const [download] = await Promise.all([
      page.waitForEvent("download", { timeout: 120_000 }),
      downloadLink.click(),
    ]);
    const dlFail = await download.failure();
    if (dlFail) throw new Error(`Download failed: ${dlFail}`);

    const tmpDownloadPath = `${opts.out}.download.tmp`;
    await download.saveAs(tmpDownloadPath);

    // Check container magic bytes (ftyp = MP4, 0x1a45dfa3 = WebM)
    const fd = fs.openSync(tmpDownloadPath, "r");
    const header = Buffer.alloc(12);
    fs.readSync(fd, header, 0, 12, 0);
    fs.closeSync(fd);

    const isMp4 = header.subarray(4, 8).toString("latin1") === "ftyp";
    const isWebm = header.readUInt32BE(0) === 0x1a45dfa3;
    const wantMp4 = opts.out.toLowerCase().endsWith(".mp4");

    if (isMp4) {
      fs.renameSync(tmpDownloadPath, opts.out);
      console.log(`[render] Browser exported native MP4 -> ${opts.out}`);
    } else if (isWebm && wantMp4) {
      console.log("[render] Browser exported WebM fallback; transcoding to H.264 MP4 via ffmpeg...");
      execFileSync(
        "ffmpeg",
        ["-y", "-i", tmpDownloadPath, "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-movflags", "+faststart", opts.out],
        { stdio: "inherit" },
      );
      fs.unlinkSync(tmpDownloadPath);
      console.log(`[render] Transcoded to H.264 MP4 -> ${opts.out}`);
    } else {
      fs.renameSync(tmpDownloadPath, opts.out);
      console.log(`[render] Saved exported video (${isWebm ? "WebM" : "unknown format"}) -> ${opts.out}`);
    }

    try {
      const probe = execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=codec_name,width,height,r_frame_rate:format=duration", "-of", "default=nw=1", opts.out]).toString().trim().replace(/\n/g, ", ");
      console.log(`[render] ffprobe: ${probe}`);
    } catch {}
    const sizeBytes = fs.statSync(opts.out).size;
    const elapsedSec = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log(`[render] Done in ${elapsedSec}s (${(sizeBytes / (1024 * 1024)).toFixed(2)} MB)`);
    if (pageErrors.length > 0) {
      console.warn(`[render] Warning: ${pageErrors.length} page error(s) occurred during render.`);
    }
    enforceAuditGate(liveAudit, {
      photosProvided: opts.photos.length,
      allowFail: opts.allowAuditFail,
      auditPath: opts.auditOut,
    });
  } finally {
    if (browser) await browser.close().catch(() => {});
    await new Promise((r) => server.close(r));
  }
}

main().catch((err) => {
  console.error(`[render] ERROR: ${err?.stack || err}`);
  process.exit(1);
});

---
name: "Garmin Route Animator"
description: "Use this when the user wants to turn one or more Garmin / GPS activity tracks (uploaded .fit/.gpx/.tcx/.zip files or fetched directly from Garmin Connect via the garmin MCP) into a polished 3D animated route flyover MP4 video. Photos are optional: when provided, the video uses unified Polaroid map-pin photo cards, 3D terrain-locked leader lines, and 4-quadrant collision-free placement. Background music is loudness-normalized to 48 kHz."
---
# Garmin Route Animator

Create a polished 3D animated route flyover MP4 video from one or more Garmin / GPS activity tracks (uploaded files or fetched from Garmin Connect). Photos are optional. When the user supplies trip photos, overlay non-pausing Polaroid map-pin photo cards with 3D terrain-locked leader lines and 4-quadrant collision-free placement. When no photos are provided, skip the cards and still render the complete flyover with HUD, daily stats, outro, and loudness-normalized 48 kHz background music.

The pipeline is a single engine: the bundled `web-app/` plus `scripts/render.mjs`. Always render with that local `web-app/` build, which projects photo pins with 3D relative terrain elevation. Do **not** use the unpatched online Activity Visualizer site (`activity-visualizer` or any hosted copy): that build projects with plain `map.project()` onto sea level and will detach Polaroid leader lines from the 3D route.

---

## Required Tools, MCPs & Optional Companion Skills

### 1. Required Local Tools (Must Be Available)
- **Node.js** (`node >= 18`, `npm`)
- **Headless Browser**: Google Chrome or Chromium + `playwright-core` (renders 3D WebGL frames via GPU or CPU SwiftShader)
- **FFmpeg suite**: `ffmpeg` and `ffprobe` (video inspection, frame extraction, 48 kHz AAC audio muxing with `loudnorm`)
- **CJK System Font** (required if using Chinese/Japanese/Korean titles): e.g. `Noto Sans CJK TC` / `Noto Sans CJK`
- **Activity Visualizer Static Build & Playwright Runner**:
  - Web app source: local static build in `web-app/` (required; never substitute the online Activity Visualizer)
  - Headless Playwright export script: `scripts/render.mjs`
  - Rendered-pixel alignment checker: `scripts/verify-alignment.mjs`
- **Optional Python 3** (`python3`, `fitparse` or `garmin-fit-sdk`) if extracting exact `.fit` timer/moving stats or patching GPS gaps into `.gpx`

### 2. Optional MCP Connectors
- **Garmin Connect MCP** (`garmin-personal-mcp`, run via `uvx garmin-personal-mcp` with `GARMIN_PERSONAL_API_KEY`):
  - Needed **only** when pulling activities directly from Garmin Connect (`garminListActivities`, `garminDownloadActivity`).
  - Not required if the user supplies local `.fit`, `.gpx`, `.tcx`, `.gz`, or `.zip` track files.

### 3. Optional Companion Skills / Agents (Not Mandatory)
- **Photo Curation / Selection Skill or Agent**: Helpful before Step 2 if the user has a large dump of trip photos and wants to shortlist 1–2 best highlights per day first.
- **Video Critic / Quality Review Skill or Agent**: Helpful after Step 5 if the user wants automated head/mid/tail frame-by-frame & audio scoring and structured revision feedback.
- **Core pipeline is standalone**: No other skill is required to produce and verify the final MP4.

---

## Step 0: Preflight Check (Run Before Starting)

Before doing any trip work, verify that every required tool works in the current environment:

```bash
# 1. Core binaries
node -v
ffmpeg -version | head -n 1
ffprobe -version | head -n 1
which google-chrome chromium chromium-browser || true

# 2. Playwright & Activity Visualizer assets (adjust base dir if ported elsewhere)
BASE_DIR="/workspace/garmin-route-animator"
node -e "import('node:module').then(m => { const r = m.createRequire('$BASE_DIR/runner/package.json'); console.log('playwright-core:', r.resolve('playwright-core')); })"
ls -d "$BASE_DIR/web-app" "$BASE_DIR/scripts/render.mjs" "$BASE_DIR/scripts/verify-alignment.mjs" 2>/dev/null || true

# 3. CJK font check (needed for Chinese titles)
fc-list : family | grep -iE "Noto Sans CJK|PingFang|Source Han" | head -n 5 || true
```

Also check:
- **Garmin MCP availability**: Check whether the `garmin` MCP connector is connected and authorized. If the user wants to pull from Garmin Connect and it is missing or unauthenticated, tell them clearly (or offer to accept exported `.fit`/`.gpx` files instead).
- **Missing local tools**: If `node`, `ffmpeg`/`ffprobe`, Chromium, `playwright-core`, or CJK fonts are missing, install them (or inform the user what is missing) **before** starting the workflow. Do not begin rendering until all required checks pass.

---

## Step 1: Gather Garmin / GPS Tracks

Create a dedicated per-trip working directory (never overwrite the stock `web-app/` or earlier trips), e.g. `$BASE_DIR/<trip-slug>/`:

- **Option A — Local / Uploaded Files**:
  - Accept `.fit`, `.gpx`, `.tcx`, `.gz`, or `.zip` files and store them in `<trip-slug>/tracks/` in chronological order (`Day 1`, `Day 2`, ...).
- **Option B — Garmin Connect via `garmin` MCP**:
  1. Call `garminListActivities` to list matching activities and confirm with the user which activities/days to include.
  2. Call `garminDownloadActivity` for each selected activity and copy the original `.fit` / `.zip` files into `<trip-slug>/tracks/`.
- **Extract Official Garmin Metrics**:
  - Read each activity's official distance (`km`), elevation gain (`↑`), elevation loss (`↓`), timer time (`total_timer_time`), moving time (`moving_time`), date range, and local IANA timezone (`timezoneId`).
- **Check Track Continuity**:
  - Scan for internal GPS gaps (>300 m straight-line jumps) or inter-day endpoint gaps. If any exist, generate patched `.gpx` files in `<trip-slug>/tracks-patched/` (keeping original `.fit` files untouched) so the 3D route renders as one unbroken line.

---

## Step 2: Ask the User About Photos & Video Preferences

Before building or rendering, ask the user:
1. **Add photos?** Ask whether they want to place trip photos along the route.
   - If **yes**, collect image files (`.jpg`, `.jpeg`, `.png`, `.webp`) into `<trip-slug>/photos/`.
   - Check EXIF GPS coordinates (matched within ~300 m of the route; falls back to EXIF capture timestamp) and upright orientation. Exclude any preview grids, contact sheets, or `.json` metadata files.
   - Default photo style: **unified compact Polaroid map-pin cards** for **all** photos (including the final day's photo — no sudden fullscreen takeover that breaks route continuity).
   - If **no**, or if the user does not provide photos, skip photo collection. Do **not** invent placeholder images. Render the flyover with HUD, daily stats, outro, and audio only.
   - `--photos` / `--photos-dir` omitted, a missing directory, an empty directory, or a directory with zero valid image files all count as no-photo mode.
2. **Title & Background Music**:
   - Confirm the trip title (supports bilingual, e.g. `Tour du Mont Blanc · 白朗峰環線`).
   - Ask whether to include free CC BY 4.0 ambient cinematic music (default: Uniq *Art Of Silence V2*, or a user-provided audio file, or silent).
3. **Format & Pacing Defaults** (confirm only if the user wants changes):
   - Vertical `9:16` (`720×1280`, `30 fps`, H.264), `Satellite` 3D map, `globe` opening, `metric` units, `--no-credit`.
   - Route duration: `--duration 30`–`45` for single-day / short trips (~45–65 s total); `--duration 60`–`65` for multi-day treks (~95–105 s total).

---

## Step 3: Prepare Per-Trip Web App (Polaroid Map-Pin Preset)

Copy `web-app/` into `<trip-slug>/web-app/` and use `scripts/render.mjs` as the renderer. Set `AV_WEB_APP_DIR` to the trip's `web-app` folder when rendering a customized copy. Customize for the current trip's metadata:

1. **Continuous Route & Clean Day Junctions**:
   - Set `privacyRadius = 0` to eliminate the default 200 m start/finish blank gap.
   - Remove the ±200 m bridge slow-glide crawl so the route travels at normal speed right into each day boundary with a brief ~0.6 s day-end pause.
2. **Visual Polish & Mobile Safe Zones**:
   - **Opening**: Crisp `2.0 s` globe dive with the main title appearing within `1.0 s`, plus subtitle (`DATE RANGE · N DAYS · TOTAL km · ↑GAIN m`).
   - **Top safe zone**: Offset top daily card to ~`108 px` (`8.4%` of 1280 px) so phone status bars and Reels/Shorts UI do not obscure it.
   - **Card opacity (`97%`)**: Set opening card, top daily card, bottom HUD, and outro card backgrounds to `rgba(10,14,20,0.97)` to prevent map place-name bleed-through.
   - **Clean HUD & Labels**: Hide debug/clutter badges (`TIME ×... · TERRAIN ×1.1`, `HC CLIMB`, `FINAL KICK`, stray low-elevation or out-of-region labels). Use clear bottom labels (`TODAY TIME` / `TODAY DIST` for multi-day, or `TIME` / `DIST` for single-day).
   - **Accurate Totals**: Show official per-day Garmin stats in the top card, align final-day live timer to Garmin timer time, and display cumulative multi-day `FINISH` / `OUTRO` total timer time + total moving time.
3. **Unified Compact Polaroid Map-Pin Cards (All Photos, If Enabled)**:
   - Skip this entire subsection when no photos are provided. The flyover, HUD, daily stats, `FINISH`, and full-loop outro still render.
   - **Polaroid Styling**:
     - Compact width: **`38–42%`** of frame width (`~275–302 px` on `720×1280`; compact fallback `34–36%` when a hairpin turn is tight), uncropped natural aspect ratio, warm off-white paper `#F8F6F1`, `11–12 px` top/side borders, `36–40 px` bottom chin, `4–5 px` corner radius, soft drop shadow, gentle `±2.5°` tilt (leaning away from the route).
     - Dark charcoal `#22252A` single-line chin caption: `Day X · XX.X km · HH:MM AM/PM` (in the trip's local timezone).
     - Keep top daily card and bottom HUD normally visible throughout — even on the final day's photo — flowing smoothly into `FINISH` and the top-down full-loop outro.
   - **Strict Forward-Only Trigger Timing (`triggerIndex >= photoIndex`)**:
     - Disable photo clustering (every photo is its own individual single-photo card).
     - **NEVER pull a card earlier than its photo's GPS point** (`baseStart >= e.timeAtIndex(photo.index)`). The leading white dot MUST have already reached or passed point A before the card appears.
     - Keep `startDay === endDay === photoDay` (never let a card spill across a day boundary) by using smooth slow cruise (`~0.18×`–`0.40×`) during floating Polaroids and adaptively adjusting duration/cruise speed if a photo sits near a day boundary, while maintaining clean breathing gaps (`≥ 1.3–2.0 s`) between adjacent cards.
   - **Permanent Fixed-Point 3D Terrain Map Pin (`anchorIndex === photoIndex`, `0 px` Drift)**:
     - **NEVER clamp the leader-line endpoint to the leading white dot** (`Math.min(photoIndex, liveIdx)` is forbidden). Every frame of the card projects **only** the photo's fixed GPS sample `samples[photoIndex]`, so the pin stays locked like a thumbtack on point A while the leading white dot and orange trail continue advancing ahead.
     - **3D Terrain Projection Fix (MapLibre GL JS v5 Globe + Terrain)**: Plain `map.project()` projects onto sea level and omits `transform.elevation`, causing 50–130 px alpine parallax drift. Project `samples[photoIndex]` using **relative terrain elevation (`queryTerrainElevation - transform.elevation`)** so the `2 px` orange-white leader line + glowing orange pin lands dead-center (`0 px`) on the 3D terrain-draped orange trail.
   - **Full 3.4s Future-Path 4-Quadrant Collision Prediction (`0` Overlap Frames)**:
     - Before displaying each card, step the real 3D MapLibre camera across the card's entire `~3.4 s` window (~35 timestamps), project point A, the advancing orange trail, and the leading white dot (with a `16–20 px` safety buffer), and evaluate candidate slots strictly inside the HUD-safe region (`y ∈ [218, 812]`, `x ∈ [22, 698]`: Top-Left, Top-Right, Bottom-Left, Bottom-Right, plus compact fallbacks).
     - Lock the **`overlapFrames === 0`** candidate with maximum clearance for the entire card duration (`0.35 s` elastic fade-in `0.92→1.0`, `~2.7 s` hold, `0.35 s` fade-out) so cards never jump mid-display and never obscure the advancing route or point A.

---

## Step 4: Pre-Audit, Render Video & Mux 48 kHz Audio

1. **Run Fast Pre-Audit First (`--audit-only`)** — mandatory before every full render when photos are enabled:
   - Point the renderer at the bundled `web-app/` (or a trip copy of that same patched build). Never audit or render against the unpatched online Activity Visualizer.
   - Before committing 25–35 minutes to full CPU rendering, run the hard-gated `--audit-only` pass. `scripts/render.mjs` validates `window.__AUDIT__` automatically and **exits non-zero** if any invariant fails:
     1. **100% of photos** placed/shown (`schedule.length` equals the provided photo count) and `triggerIndex >= photoIndex`
     2. `clampedFrames === 0` (`anchorIndex === photoIndex` on every frame)
     3. `overlapFrames === 0` (zero occlusion of leading white dot, advancing trail, or point A)
     4. `hudOverlapFrames === 0` (strictly inside `y ∈ [218, 812]`)
     5. `dayMismatchFrames === 0` (`startDay === endDay === photoDay`)
     6. Leader-line pin on the 3D route: per-card `anchor_to_route_px <= 8` and `anchor_to_route_mean_px <= 2` (the renderer snaps within 4 px; the max bound leaves a small margin for one-frame antialias spikes while still catching 15–40 px detachment)
   - `--allow-audit-fail` exists only for debugging a broken audit; never use it for a deliverable.
   - When no photos are provided, skip the photo-card invariants. `--audit-only` still succeeds (exit 0) and writes `audit.json` with `photosEnabled: false` and `photoAuditSkipped: true`.
   - `--audit-only` prints progress every 15 s. Cap the wait with `--audit-timeout <sec>` or `AV_AUDIT_TIMEOUT_S` (default 3300). On timeout the renderer reports the setup stage, recent console/page errors, and failed DEM tile URLs.
   - Optional `--tile-cache-dir <dir>` or `AV_TILE_CACHE_DIR` stores proxied map-tile 200 responses so repeated audits/renders do not re-fetch the same tiles.
   - If Mapterhorn has no high-zoom DEM for the region, the bundled `web-app/` synthesizes those tiles from AWS Terrarium or a lower-zoom ancestor (nearest-neighbor / height-space resampling) so 3D terrain stays available and map setup does not hang. If map load still cannot finish, setup fails with a timeout that names the Mapterhorn DEM source.

```bash
node scripts/render.mjs \
  --tracks <trip-slug>/tracks-patched/*.gpx \
  --photos <trip-slug>/photos \
  --out <trip-slug>/route-raw.mp4 \
  --audit-only \
  --aspect 9:16 --res 720p --fps 30 --duration 65 \
  --detail lite --opening globe --theme satellite --units metric --no-credit
```

2. **Full Render** (only after `--audit-only` exits 0):
   Run rendering in a background job/subagent and inform the user of the expected render time up front (on CPU SwiftShader WebGL at `720p / 30fps / lite`, expect ~`0.7–1.4 s` per frame: ~15–20 min for 45 s, ~25–35 min for 95–105 s).

   **With photos:**

```bash
node scripts/render.mjs \
  --tracks <trip-slug>/tracks-patched/*.gpx \
  --photos <trip-slug>/photos \
  --out <trip-slug>/route-raw.mp4 \
  --aspect 9:16 \
  --res 720p \
  --fps 30 \
  --duration 65 \
  --detail lite \
  --opening globe \
  --theme satellite \
  --units metric \
  --no-credit \
  --timeout 3600
```

   `--photos-dir <trip-slug>/photos` is equivalent to `--photos <trip-slug>/photos`.

   **Without photos** (omit `--photos` / `--photos-dir`):

```bash
node scripts/render.mjs \
  --tracks <trip-slug>/tracks-patched/*.gpx \
  --out <trip-slug>/route-raw.mp4 \
  --aspect 9:16 \
  --res 720p \
  --fps 30 \
  --duration 65 \
  --detail lite \
  --opening globe \
  --theme satellite \
  --units metric \
  --no-credit \
  --timeout 3600
```

   If you copied the renderer next to a trip web app, point it at that build with `AV_WEB_APP_DIR=<trip-slug>/web-app`.

3. **Audio Muxing (when music is enabled)**:
   - Check music duration with `ffprobe` (trim cleanly if longer than the video, or crossfade-loop seamlessly if shorter so music covers 100% of the video).
   - Export at social-standard **48000 Hz** AAC LC stereo 192k with loudness normalization and fades:

```bash
ffmpeg -y -i <trip-slug>/route-raw.mp4 -i <audio-file> \
  -filter_complex "[1:a]atrim=0:<VID_DUR>,asetpts=PTS-STARTPTS,loudnorm=I=-17:TP=-1.5:LRA=11,afade=t=in:st=0:d=1.5,afade=t=out:st=<VID_DUR_MINUS_2_5>:d=2.5[a]" \
  -map 0:v:0 -map "[a]" -c:v copy -c:a aac -ar 48000 -ac 2 -b:a 192k -movflags +faststart \
  <trip-slug>/route-final.mp4
```

---

## Step 5: Verify & Deliver

1. **Technical & Programmatic Verification**:
   - Run `ffprobe` to verify H.264 `720×1280` `30 fps`, target duration, and AAC `48000 Hz` stereo audio.
   - Run `ffmpeg -i <trip-slug>/route-final.mp4 -af volumedetect -f null -` to confirm non-silent, properly normalized audio.
   - If photos were used, confirm the full render also exited 0 and that `audit.json` passed the same hard gate on 100% of photos.
   - If no photos were used, confirm the render completed without Polaroid cards and that photo-specific audit checks were skipped (`photoAuditSkipped: true`).
2. **Rendered-pixel pin alignment (mandatory when photos were used)**:
   - After the MP4 exists, run the automated checker against the **actual exported frames** (internal `audit.json` coordinates alone are not enough):

```bash
node scripts/verify-alignment.mjs \
  --video <trip-slug>/route-raw.mp4 \
  --audit <trip-slug>/audit.json \
  --out-dir <trip-slug>/verify
```

   - The script extracts head/mid/tail frames for every Polaroid card, measures the rendered pin-to-orange-route pixel distance, and writes `<trip-slug>/verify/pin-closeups.png`.
   - Delivery is blocked unless this command exits 0.
   - Then **visually inspect `pin-closeups.png`**. Full-frame thumbnails hide 15–40 px drift; the ~200×200 pin crops make even 5–10 px misalignment obvious. Confirm every crop shows the orange pin sitting on the orange trail.
   - No-photo mode: `verify-alignment.mjs` exits 0 and skips pin checks when `audit.json` has `photosEnabled: false`.
3. **Visual Head & Tail Frame Verification**:
   - Extract **head & tail frames** of `opening`, `FINISH`, and `outro`. If photos were used, also inspect representative Polaroid cards:
     - **Opening (~1.2 s)**: legible title, 97% opaque card, zero map-text bleed.
     - **Head vs. Tail of Polaroid cards** (photo mode only): confirm the orange leader-line pin stays rock-solid on fixed point A on the orange trail while the leading white dot & `TODAY DIST` visibly advance forward, with zero route or HUD overlap and matching `DAY X OF N`.
     - **`FINISH` & `Outro`**: accurate multi-day totals and clean closed-loop overview.
     - **No-photo mode**: confirm the route flyover, daily HUD, `FINISH`, and outro play through with no empty photo frames or missing-image errors.
4. **Optional Quality Review**: If a Video Critic companion skill/agent is available and the user wants a score/audit, send `<trip-slug>/route-final.mp4` for head/mid/tail review.
5. **Cleanup & Delivery**: Delete temporary `route-raw.mp4`, then deliver `<trip-slug>/route-final.mp4` as an attachment along with a concise summary of tracks, photos (or that none were used), audit metrics, resolution, duration, and audio specs. Do not deliver a photo video unless `--audit-only`, the full-render audit gate, `scripts/verify-alignment.mjs`, and visual inspection of `pin-closeups.png` all passed.

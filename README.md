# Garmin Route Animator — Portable Skill Bundle

## Contents
- `SKILL.md` — Full portable skill recipe (Step 0 preflight check, required tools, Garmin MCP, optional companion skills, Polaroid map-pin cards, 3D terrain projection, 4-quadrant collision-free placement, hard-gated audit, and rendered-pixel pin verification). Photos are optional.
- `web-app/` — Activity Visualizer static build with unified compact Polaroid map-pin cards, strict `triggerIndex >= photoIndex`, permanent fixed-point 3D relative-elevation terrain pin, 4-quadrant collision prediction, 97% card opacity, continuous route, and clean HUD. When no photos are supplied, the same build renders the 3D route flyover with HUD, daily stats, outro, and audio. Always use this bundled `web-app/`. Do not render with the unpatched online Activity Visualizer site.
- `scripts/render.mjs` — Headless Playwright renderer with hard-gated `--audit-only` pre-check and `audit.json` output. Defaults to `web-app/`; set `AV_WEB_APP_DIR` to point at a trip-specific copy of that same patched build.
- `scripts/audit-invariants.mjs` — Shared photo-card invariant checks used by `render.mjs`.
- `scripts/verify-alignment.mjs` — Measures leader-line pin alignment on the exported MP4 and writes `pin-closeups.png`.
- `runner/package.json` — Playwright dependency (`playwright-core`).
- `assets/audio/art-of-silence-v2.ogg` — Default CC BY 4.0 ambient soundtrack (Uniq — *Art Of Silence V2*, 253 s).

## Quick Setup on Another Machine
1. Ensure **Node.js ≥ 18**, **FFmpeg / FFprobe**, **Google Chrome or Chromium**, and a **CJK font** (e.g., `Noto Sans CJK TC` or macOS `PingFang TC`) are installed.
2. Install Playwright runner dependency:
   ```bash
   cd runner && npm install
   ```
3. Optional (only if pulling directly from Garmin Connect): install & configure `garmin-personal-mcp` (`uvx garmin-personal-mcp`) with `GARMIN_PERSONAL_API_KEY`.
4. Copy `SKILL.md` into your agent's skills folder (e.g. `.cursor/skills/garmin-route-animator/SKILL.md` or `~/.claude/skills/garmin-route-animator/SKILL.md`) and update `BASE_DIR` in Step 0 to where you unzipped this folder.

## Required verification order
1. Render only with the bundled `web-app/` (3D relative terrain elevation projection). The unpatched online Activity Visualizer is forbidden.
2. When photos are enabled, run hard-gated `--audit-only` and confirm exit code 0 before the full render.
3. Full render also re-validates `audit.json` and exits non-zero on any invariant violation.
4. When photos were used, run `scripts/verify-alignment.mjs` on the exported MP4 and visually inspect `pin-closeups.png` before delivery.

`--allow-audit-fail` lets `render.mjs` continue after a failed audit. Use it only while debugging; never for a deliverable.

## Pre-audit (photos)
```bash
node scripts/render.mjs \
  --tracks path/to/day1.gpx path/to/day2.gpx \
  --photos path/to/photos \
  --out path/to/route-raw.mp4 \
  --audit-only \
  --aspect 9:16 --res 720p --fps 30 --duration 65 \
  --detail lite --opening globe --theme satellite --units metric --no-credit
```

The audit gate requires 100% of photos placed, `triggerIndex >= photoIndex`, `clampedFrames === 0`, `overlapFrames === 0`, `hudOverlapFrames === 0`, `dayMismatchFrames === 0`, `anchor_to_route_px <= 8`, and `anchor_to_route_mean_px <= 2`. No-photo mode skips those checks and exits 0.

`--audit-only` logs progress every 15 s and fails with tile/console diagnostics if the wait exceeds `--audit-timeout <sec>` (or `AV_AUDIT_TIMEOUT_S`, default 3300). Optional `--tile-cache-dir <dir>` / `AV_TILE_CACHE_DIR` caches proxied map-tile 200 responses across runs. Regions without high-zoom Mapterhorn DEM (for example Taiwan) synthesize missing tiles from AWS Terrarium or a lower-zoom ancestor so 3D terrain stays intact.

Validate an existing audit file without rendering:

```bash
node scripts/render.mjs --check-audit path/to/audit.json --photos-provided 3
```

## Render with photos
```bash
node scripts/render.mjs \
  --tracks path/to/day1.gpx path/to/day2.gpx \
  --photos path/to/photos \
  --out path/to/route-raw.mp4 \
  --aspect 9:16 --res 720p --fps 30 --duration 65 \
  --detail lite --opening globe --theme satellite --units metric --no-credit
```

`--photos` accepts image files or a directory. `--photos-dir path/to/photos` is equivalent to passing that directory.

## Render without photos
Omit `--photos` / `--photos-dir`, or point them at a missing or empty directory. The renderer skips Polaroid cards and photo-specific audit checks, and still writes the complete 3D route flyover with HUD, daily stats, outro, and audio.

```bash
node scripts/render.mjs \
  --tracks path/to/day1.gpx path/to/day2.gpx \
  --out path/to/route-raw.mp4 \
  --aspect 9:16 --res 720p --fps 30 --duration 65 \
  --detail lite --opening globe --theme satellite --units metric --no-credit
```

## Verify rendered pin alignment
After a photo render, measure the actual MP4 frames and generate zoomed pin closeups:

```bash
node scripts/verify-alignment.mjs \
  --video path/to/route-raw.mp4 \
  --audit path/to/audit.json \
  --out-dir path/to/verify
```

The checker extracts head/mid/tail frames for every card, measures pin-to-orange-route pixel distance, writes `path/to/verify/pin-closeups.png`, and exits non-zero if any card fails. Inspect `pin-closeups.png` before delivery: full-frame thumbnails hide 15–40 px drift. If `audit.json` has `photosEnabled: false`, the script skips photo checks and exits 0.

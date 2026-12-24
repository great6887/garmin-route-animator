# Garmin Route Animator — Portable Skill Bundle

## Contents
- `SKILL.md` — Full portable skill recipe (Step 0 preflight check, required tools, Garmin MCP, optional companion skills, Polaroid map-pin cards, 3D terrain projection, 4-quadrant collision-free placement, and 6-invariant programmatic audit workflow). Photos are optional.
- `web-app/` — Activity Visualizer static build with unified compact Polaroid map-pin cards, strict `triggerIndex >= photoIndex`, permanent fixed-point 3D relative-elevation terrain pin, 4-quadrant collision prediction, 97% card opacity, continuous route, and clean HUD. When no photos are supplied, the same build renders the 3D route flyover with HUD, daily stats, outro, and audio.
- `scripts/render.mjs` — Headless Playwright renderer with `--audit-only` fast pre-check and `audit.json` output. Defaults to `web-app/`; set `AV_WEB_APP_DIR` to point at a trip-specific `web-app` folder.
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

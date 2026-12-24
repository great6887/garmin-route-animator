# Garmin Route Animator — Portable Skill Bundle (v17)

## Contents
- `SKILL.md` — Full portable skill recipe (Step 0 preflight check, required tools, Garmin MCP, optional companion skills, v17 Polaroid map-pin + 3D terrain projection + 4-quadrant collision-free + 6-invariant programmatic audit workflow).
- `web-app/` — Clean stock Activity Visualizer static build.
- `web-app-v17/` — Reference v17 build (unified compact Polaroid map-pin cards, strict `triggerIndex >= photoIndex`, permanent fixed-point 3D relative-elevation terrain pin, 4-quadrant collision prediction, 97% card opacity, continuous route, clean HUD).
- `scripts/render-v17.mjs` — Headless Playwright renderer with `--audit-only` fast pre-check and `audit.json` output (set `AV_WEB_APP_DIR` to point at your trip's `web-app` folder).
- `scripts/render-stock.mjs` — Stock renderer.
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

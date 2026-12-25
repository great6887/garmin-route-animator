/**
 * Shared DEM tile helpers for tests and diagnostics.
 * Browser synthesis lives in web-app/dem-fallback.js.
 */

export const MAPTERNORN_RE =
  /^https:\/\/tiles\.mapterhorn\.com\/(\d+)\/(\d+)\/(\d+)\.webp(?:\?.*)?$/i;
export const TERRARIUM_RE =
  /^https:\/\/s3\.amazonaws\.com\/elevation-tiles-prod\/terrarium\/(\d+)\/(\d+)\/(\d+)\.png(?:\?.*)?$/i;
export const TERRARIUM_MAXZOOM = 15;
export const DEM_OUT_SIZE = 512;

export function parseTileUrl(url, re = MAPTERNORN_RE) {
  const m = re.exec(String(url || ""));
  if (!m) return null;
  return { z: Number(m[1]), x: Number(m[2]), y: Number(m[3]), url };
}

export function mapterhornUrl(z, x, y) {
  return `https://tiles.mapterhorn.com/${z}/${x}/${y}.webp`;
}

export function terrariumUrl(z, x, y) {
  return `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`;
}

export function decodeTerrarium(r, g, b) {
  return r * 256 + g + b / 256 - 32768;
}

export function encodeTerrarium(height) {
  let v = Number(height) + 32768;
  if (!Number.isFinite(v)) v = 32768;
  v = Math.max(0, Math.min(65535.99609375, v));
  let r = Math.floor(v / 256);
  let g = Math.floor(v) % 256;
  let b = Math.round((v - Math.floor(v)) * 256);
  if (b === 256) {
    b = 0;
    g += 1;
    if (g === 256) {
      g = 0;
      r += 1;
    }
  }
  return [r, g, b];
}

export function ancestorOf(z, x, y, ancZ) {
  const dz = z - ancZ;
  if (dz < 0) throw new Error(`ancestor zoom ${ancZ} is deeper than ${z}`);
  return { z: ancZ, x: x >> dz, y: y >> dz, dz };
}

export function cropRect(srcW, srcH, z, x, y, ancZ, ancX, ancY) {
  const dz = z - ancZ;
  const scale = 1 << dz;
  const relX = x - (ancX << dz);
  const relY = y - (ancY << dz);
  const w = srcW / scale;
  const h = srcH / scale;
  return { x: relX * w, y: relY * h, w, h };
}

export function resampleNearest(srcHeights, srcW, srcH, crop, outSize) {
  const out = new Float32Array(outSize * outSize);
  for (let y = 0; y < outSize; y++) {
    const sy = Math.min(
      srcH - 1,
      Math.max(0, Math.floor(crop.y + ((y + 0.5) * crop.h) / outSize)),
    );
    for (let x = 0; x < outSize; x++) {
      const sx = Math.min(
        srcW - 1,
        Math.max(0, Math.floor(crop.x + ((x + 0.5) * crop.w) / outSize)),
      );
      out[y * outSize + x] = srcHeights[sy * srcW + sx];
    }
  }
  return out;
}

/** Existing web-app Kt() only synthesizes z13–z14 via Terrarium children. */
export function legacyFallbackAcceptsZoom(z) {
  return !(z < 13 || z + 1 > 15);
}

export function fallbackPlan(z) {
  const steps = [];
  if (z < TERRARIUM_MAXZOOM) steps.push("stitch-terrarium-children");
  if (z <= TERRARIUM_MAXZOOM) steps.push("terrarium-same-zoom");
  steps.push("ancestor-terrarium-or-mapterhorn");
  steps.push("flat-zero");
  return steps;
}

export function formatSetupTimeoutError({ timeoutMs, stage, failedTiles = [], source = "Mapterhorn DEM (tiles.mapterhorn.com)" }) {
  const secs = Math.round(Number(timeoutMs) / 1000);
  const recent = failedTiles.slice(-8);
  const tileBit = recent.length ? `; recent tiles: ${recent.join(", ")}` : "";
  const stageBit = stage ? ` Stage: ${stage}.` : "";
  return `Map setup timed out after ${secs}s waiting for map load. Failing tile source: ${source}.${stageBit}${tileBit}`;
}

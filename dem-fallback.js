/**
 * DEM 404 fallback for regions where Mapterhorn does not serve high-zoom tiles.
 *
 * Mapterhorn raster-dem tiles are 512×512 Terrarium-encoded WebP, maxzoom 16.
 * In Taiwan and much of Asia, z13+ Mapterhorn tiles 404. AWS Terrarium often
 * still has z13–z15 (256×256). This script:
 *   1. Intercepts fetch() for Mapterhorn DEM 404s
 *   2. Synthesizes a 512×512 Terrarium PNG from the best available source
 *   3. Uses nearest-neighbor / height-space resampling so R/G/B elevation
 *      bytes are never bilinear-blurred
 *   4. Falls back to a flat 0 m tile only if every ancestor also fails
 *
 * Loaded from index.html before the app bundle so Export and Flyover both
 * get complete tiles and MapLibre `load` / `idle` can finish.
 */
(function () {
  // Local adaptation: also match the render.mjs /proxy/ rewritten form
  // (http://127.0.0.1:<port>/proxy/tiles.mapterhorn.com/...) used on this VM.
  const MAPTERNORN_RE =
    /^(?:https?:\/\/[^/]+\/proxy\/|https:\/\/)?tiles\.mapterhorn\.com\/(\d+)\/(\d+)\/(\d+)\.webp(?:\?.*)?$/i;
  const TERRARIUM_RE =
    /^(?:https?:\/\/[^/]+\/proxy\/|https:\/\/)?s3\.amazonaws\.com\/elevation-tiles-prod\/terrarium\/(\d+)\/(\d+)\/(\d+)\.png(?:\?.*)?$/i;
  const OUT_SIZE = 512;
  const TERRARIUM_MAXZOOM = 15;
  const origFetch = window.fetch.bind(window);

  const failures = [];
  const synthCache = new Map();
  const sourceCache = new Map();

  window.__DEM_TILE_FAILURES__ = failures;
  window.__MAP_SETUP__ = window.__MAP_SETUP__ || { stage: "boot" };

  function noteFailure(url, detail) {
    const entry = detail ? `${url} (${detail})` : url;
    failures.push(entry);
    if (failures.length > 40) failures.shift();
  }

  function parseTileUrl(url, re) {
    const m = re.exec(url);
    if (!m) return null;
    return { z: Number(m[1]), x: Number(m[2]), y: Number(m[3]), url };
  }

  function mapterhornUrl(z, x, y) {
    return `https://tiles.mapterhorn.com/${z}/${x}/${y}.webp`;
  }

  function terrariumUrl(z, x, y) {
    return `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`;
  }

  function decodeTerrarium(r, g, b) {
    return r * 256 + g + b / 256 - 32768;
  }

  function encodeTerrarium(height) {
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

  function ancestorOf(z, x, y, ancZ) {
    const dz = z - ancZ;
    return { z: ancZ, x: x >> dz, y: y >> dz, dz };
  }

  function cropRect(srcW, srcH, z, x, y, ancZ, ancX, ancY) {
    const dz = z - ancZ;
    const scale = 1 << dz;
    const relX = x - (ancX << dz);
    const relY = y - (ancY << dz);
    const w = srcW / scale;
    const h = srcH / scale;
    return { x: relX * w, y: relY * h, w, h };
  }

  function makeCanvas(w, h) {
    if (typeof OffscreenCanvas !== "undefined") return new OffscreenCanvas(w, h);
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }

  async function canvasToPngBuffer(canvas) {
    if (canvas.convertToBlob) {
      const blob = await canvas.convertToBlob({ type: "image/png" });
      return blob.arrayBuffer();
    }
    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("PNG encode failed"))), "image/png");
    });
    return blob.arrayBuffer();
  }

  function readHeights(bitmap) {
    const canvas = makeCanvas(bitmap.width, bitmap.height);
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(bitmap, 0, 0);
    const img = ctx.getImageData(0, 0, bitmap.width, bitmap.height);
    const heights = new Float32Array(bitmap.width * bitmap.height);
    for (let i = 0, p = 0; i < heights.length; i++, p += 4) {
      heights[i] = decodeTerrarium(img.data[p], img.data[p + 1], img.data[p + 2]);
    }
    return { heights, width: bitmap.width, height: bitmap.height };
  }

  function resampleNearest(src, crop, outSize) {
    const out = new Float32Array(outSize * outSize);
    for (let y = 0; y < outSize; y++) {
      const sy = Math.min(
        src.height - 1,
        Math.max(0, Math.floor(crop.y + ((y + 0.5) * crop.h) / outSize)),
      );
      for (let x = 0; x < outSize; x++) {
        const sx = Math.min(
          src.width - 1,
          Math.max(0, Math.floor(crop.x + ((x + 0.5) * crop.w) / outSize)),
        );
        out[y * outSize + x] = src.heights[sy * src.width + sx];
      }
    }
    return out;
  }

  async function heightsToPng(heights, size) {
    const canvas = makeCanvas(size, size);
    const ctx = canvas.getContext("2d");
    const img = ctx.createImageData(size, size);
    for (let i = 0, p = 0; i < heights.length; i++, p += 4) {
      const [r, g, b] = encodeTerrarium(heights[i]);
      img.data[p] = r;
      img.data[p + 1] = g;
      img.data[p + 2] = b;
      img.data[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return canvasToPngBuffer(canvas);
  }

  async function fetchBitmap(url, signal) {
    const res = await origFetch(url, signal ? { signal } : undefined);
    if (!res.ok) return null;
    const blob = await res.blob();
    try {
      return await createImageBitmap(blob, {
        premultiplyAlpha: "none",
        colorSpaceConversion: "none",
      });
    } catch {
      return createImageBitmap(blob);
    }
  }

  function loadSource(url, signal) {
    const cached = sourceCache.get(url);
    if (cached) return cached;
    const pending = (async () => {
      const bmp = await fetchBitmap(url, signal);
      if (!bmp) return null;
      try {
        return readHeights(bmp);
      } finally {
        bmp.close?.();
      }
    })().catch(() => null);
    sourceCache.set(url, pending);
    if (sourceCache.size > 96) {
      const first = sourceCache.keys().next().value;
      sourceCache.delete(first);
    }
    return pending;
  }

  async function stitchTerrariumChildren(z, x, y, signal) {
    const childZ = z + 1;
    if (childZ > TERRARIUM_MAXZOOM) return null;
    const children = await Promise.all(
      [0, 1].flatMap((dy) =>
        [0, 1].map(async (dx) => {
          const src = await loadSource(terrariumUrl(childZ, 2 * x + dx, 2 * y + dy), signal);
          return src ? { dx, dy, src } : null;
        }),
      ),
    );
    if (children.some((c) => !c)) return null;
    const heights = new Float32Array(OUT_SIZE * OUT_SIZE);
    for (const child of children) {
      const crop = { x: 0, y: 0, w: child.src.width, h: child.src.height };
      const quad = resampleNearest(child.src, crop, OUT_SIZE / 2);
      for (let row = 0; row < OUT_SIZE / 2; row++) {
        const destY = child.dy * (OUT_SIZE / 2) + row;
        for (let col = 0; col < OUT_SIZE / 2; col++) {
          const destX = child.dx * (OUT_SIZE / 2) + col;
          heights[destY * OUT_SIZE + destX] = quad[row * (OUT_SIZE / 2) + col];
        }
      }
    }
    return heightsToPng(heights, OUT_SIZE);
  }

  async function synthesizeFromSourceTile(src, z, x, y, srcZ, srcX, srcY) {
    const crop =
      srcZ === z
        ? { x: 0, y: 0, w: src.width, h: src.height }
        : cropRect(src.width, src.height, z, x, y, srcZ, srcX, srcY);
    const heights = resampleNearest(src, crop, OUT_SIZE);
    return heightsToPng(heights, OUT_SIZE);
  }

  async function flatZeroTile() {
    const heights = new Float32Array(OUT_SIZE * OUT_SIZE);
    return heightsToPng(heights, OUT_SIZE);
  }

  async function synthesizeMapterhorn(url, signal) {
    const tile = parseTileUrl(url, MAPTERNORN_RE);
    if (!tile) return null;
    const { z, x, y } = tile;

    if (z < TERRARIUM_MAXZOOM) {
      const stitched = await stitchTerrariumChildren(z, x, y, signal);
      if (stitched) return stitched;
    }

    if (z <= TERRARIUM_MAXZOOM) {
      const same = await loadSource(terrariumUrl(z, x, y), signal);
      if (same) return synthesizeFromSourceTile(same, z, x, y, z, x, y);
    }

    for (let ancZ = z - 1; ancZ >= 0; ancZ--) {
      const anc = ancestorOf(z, x, y, ancZ);
      if (ancZ <= TERRARIUM_MAXZOOM) {
        const terr = await loadSource(terrariumUrl(anc.z, anc.x, anc.y), signal);
        if (terr) return synthesizeFromSourceTile(terr, z, x, y, anc.z, anc.x, anc.y);
      }
      const mh = await loadSource(mapterhornUrl(anc.z, anc.x, anc.y), signal);
      if (mh) return synthesizeFromSourceTile(mh, z, x, y, anc.z, anc.x, anc.y);
    }

    noteFailure(url, "all DEM ancestors failed; using flat 0 m tile");
    return flatZeroTile();
  }

  function cachedSynthesize(url, signal) {
    const hit = synthCache.get(url);
    if (hit) return hit;
    const pending = synthesizeMapterhorn(url, signal).catch((err) => {
      synthCache.delete(url);
      noteFailure(url, err?.message || String(err));
      return null;
    });
    synthCache.set(url, pending);
    return pending;
  }

  window.fetch = async function patchedFetch(input, init) {
    const url =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.href
          : input?.url;
    const res = await origFetch(input, init);
    if (!url || !MAPTERNORN_RE.test(url) || res.ok || res.status !== 404) return res;
    noteFailure(url, "404");
    const png = await cachedSynthesize(url, init?.signal);
    if (!png) return res;
    return new Response(png, {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Access-Control-Allow-Origin": "*",
        "X-DEM-Fallback": "synthesized",
      },
    });
  };

  window.__DEM_FALLBACK__ = {
    synthesizeMapterhorn: cachedSynthesize,
    parseTileUrl: (url) => parseTileUrl(url, MAPTERNORN_RE),
    decodeTerrarium,
    encodeTerrarium,
    ancestorOf,
    cropRect,
    failures,
  };
})();

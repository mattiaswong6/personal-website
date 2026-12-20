#!/usr/bin/env node
/**
 * Dev-only generator for the hero's topographic contour texture.
 *
 *   node scripts/generate-hero-contours.mjs
 *
 * Writes `src/components/hero-contours-data.ts`. Deterministic: fixed seed, no
 * dependencies beyond Node built-ins. Re-run after changing the field below.
 *
 * The height field is an invented elevation survey registered to the photo:
 * a main massif right-of-centre (echoing the ridge at image x 0.60–0.88), a
 * quiet valley behind the H1 (x 0.15–0.45), and a secondary rise at the far
 * left edge. Marching squares at a 4-unit grid, then RDP simplification and
 * Catmull-Rom smoothing, produce organic closed contours.
 *
 * The ridge mask boundary is derived from the real skyline of
 * public/headshot.jpg (2000×1333), measured once with Python/PIL:
 *
 *   non-sky = mean(RGB) < 247, requiring 3 of 5 consecutive rows; per column
 *   take the topmost such row, then min over ±4 px. Sample every 10 px, min
 *   over ±30 px for the mask so treetop spikes are always covered.
 *
 * The baked table below is that measurement (pixel rows, top = 0). Keeping it
 * inline makes the generator deterministic and dependency-free.
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const IMG_W = 2000;
const IMG_H = 1333;
const SEED = 0x5eedc0de;

/** Topmost non-sky pixel per column, x = 0, 10, …, 2000 (201 samples). */
const SKYLINE = [
  293, 303, 303, 329, 356, 358, 366, 372, 383, 488, 563, 566, 550, 537, 534,
  536, 564, 566, 561, 589, 599, 603, 608, 613, 612, 612, 613, 613, 614, 614,
  615, 612, 608, 605, 602, 600, 600, 599, 599, 599, 602, 607, 614, 619, 622,
  623, 623, 623, 625, 626, 621, 616, 611, 602, 599, 592, 587, 583, 582, 579,
  579, 575, 572, 568, 564, 559, 555, 547, 538, 535, 533, 534, 536, 537, 540,
  538, 538, 537, 536, 531, 530, 526, 528, 526, 520, 519, 515, 509, 500, 493,
  488, 451, 442, 436, 434, 427, 420, 418, 416, 419, 416, 416, 414, 417, 416,
  420, 426, 425, 427, 431, 425, 420, 419, 424, 425, 417, 416, 411, 404, 401,
  400, 396, 390, 388, 387, 385, 384, 383, 382, 381, 382, 382, 378, 375, 372,
  371, 371, 372, 375, 378, 382, 387, 390, 395, 397, 400, 402, 404, 404, 403,
  403, 400, 397, 397, 397, 400, 404, 410, 414, 414, 412, 414, 412, 411, 410,
  409, 409, 410, 411, 413, 415, 420, 425, 428, 415, 350, 349, 353, 354, 359,
  280, 267, 231, 214, 217, 225, 227, 239, 266, 273, 284, 271, 225, 215, 172,
  170, 145, 126, 123, 139, 157,
];

/* ------------------------------------------------------------------ noise */

const fract = (v) => v - Math.floor(v);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const smooth = (t) => t * t * (3 - 2 * t);
const smoothstep = (a, b, v) => smooth(clamp((v - a) / (b - a), 0, 1));

/** Integer hash → [0, 1). */
function hash2(ix, iy) {
  let h = Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263) ^ SEED;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Smooth value noise on a square lattice of `scale` (normalized units). */
function valueNoise(x, y, scale) {
  const gx = x / scale;
  const gy = y / scale;
  const ix = Math.floor(gx);
  const iy = Math.floor(gy);
  const fx = smooth(fract(gx));
  const fy = smooth(fract(gy));
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  const top = a + (b - a) * fx;
  const bottom = c + (d - c) * fx;
  return top + (bottom - top) * fy;
}

/* ------------------------------------------------------------------ field */

/**
 * Anisotropic Gaussian peaks. `rot` is in radians, clockwise in image space
 * (y grows downward), so negative values tilt a ridge up to the right.
 */
const PEAKS = [
  // Main massif: an upper summit and a lower-right peak echoing the ridge.
  { x: 0.798, y: 0.200, amp: 1060, sx: 0.056, sy: 0.042, rot: -0.26 },
  { x: 0.842, y: 0.230, amp: 1220, sx: 0.050, sy: 0.040, rot: 0.16 },
  { x: 0.735, y: 0.238, amp: 780, sx: 0.056, sy: 0.044, rot: -0.34 },
  { x: 0.662, y: 0.266, amp: 520, sx: 0.050, sy: 0.036, rot: -0.4 },
  { x: 0.806, y: 0.258, amp: 420, sx: 0.034, sy: 0.026, rot: 0.2 },
  // Broad pedestal: wide sweeping base contours.
  { x: 0.770, y: 0.252, amp: 390, sx: 0.160, sy: 0.072, rot: 0 },
  // Secondary rise at the far-left edge, echoing the tall edge trees.
  { x: 0.046, y: 0.196, amp: 900, sx: 0.046, sy: 0.055, rot: -0.2 },
  { x: 0.098, y: 0.238, amp: 360, sx: 0.040, sy: 0.040, rot: 0.25 },
  // Quiet valley behind the H1: low humps, two or three wide contours only.
  { x: 0.300, y: 0.356, amp: 250, sx: 0.155, sy: 0.062, rot: 0 },
  { x: 0.470, y: 0.330, amp: 330, sx: 0.082, sy: 0.058, rot: 0.1 },
  { x: 0.180, y: 0.336, amp: 170, sx: 0.070, sy: 0.055, rot: 0 },
];

function elevation(x, y) {
  let e = 0;
  for (const p of PEAKS) {
    const dx = x - p.x;
    const dy = y - p.y;
    const cos = Math.cos(p.rot);
    const sin = Math.sin(p.rot);
    const rx = dx * cos + dy * sin;
    const ry = -dx * sin + dy * cos;
    e += p.amp * Math.exp(-0.5 * ((rx / p.sx) ** 2 + (ry / p.sy) ** 2));
  }

  // Low-amplitude noise so no contour is a clean ellipse or repeated wave.
  e += (valueNoise(x, y, 0.080) - 0.5) * 2 * 150;
  e += (valueNoise(x + 7.3, y + 3.1, 0.038) - 0.5) * 2 * 82;
  e += (valueNoise(x + 1.7, y + 5.9, 0.018) - 0.5) * 2 * 22;

  // Fade the field to zero at the artwork bounds so every contour closes.
  const wx = smoothstep(0.0, 0.025, x) * (1 - smoothstep(0.975, 1.0, x));
  const wy = smoothstep(0.025, 0.075, y) * (1 - smoothstep(0.37, 0.455, y));
  return e * wx * wy;
}

/* -------------------------------------------------------- marching squares */

const STEP = 4;
const NX = Math.round(IMG_W / STEP);
const NY = Math.round(IMG_H / STEP);

const grid = new Float32Array((NX + 1) * (NY + 1));
for (let j = 0; j <= NY; j++) {
  for (let i = 0; i <= NX; i++) {
    grid[j * (NX + 1) + i] = elevation((i * STEP) / IMG_W, (j * STEP) / IMG_H);
  }
}

const g = (i, j) => grid[j * (NX + 1) + i];

function lerpX(i, j, level) {
  const v0 = g(i, j);
  const v1 = g(i + 1, j);
  return i + (level - v0) / (v1 - v0);
}
function lerpY(i, j, level) {
  const v0 = g(i, j);
  const v1 = g(i, j + 1);
  return j + (level - v0) / (v1 - v0);
}

/** Segments as [[x0,y0,x1,y1], …] in grid coords. */
function segmentsForLevel(level) {
  const segs = [];
  for (let j = 0; j < NY; j++) {
    for (let i = 0; i < NX; i++) {
      const v0 = g(i, j);
      const v1 = g(i + 1, j);
      const v2 = g(i + 1, j + 1);
      const v3 = g(i, j + 1);
      let mask = 0;
      if (v0 >= level) mask |= 1;
      if (v1 >= level) mask |= 2;
      if (v2 >= level) mask |= 4;
      if (v3 >= level) mask |= 8;
      if (mask === 0 || mask === 15) continue;

      // Edge crossing points: top, right, bottom, left.
      const top = [lerpX(i, j, level), j];
      const right = [i + 1, lerpY(i + 1, j, level)];
      const bottom = [lerpX(i, j + 1, level), j + 1];
      const left = [i, lerpY(i, j, level)];

      const push = (a, b) => segs.push([a[0], a[1], b[0], b[1]]);
      switch (mask) {
        case 1:
        case 14:
          push(left, top);
          break;
        case 2:
        case 13:
          push(top, right);
          break;
        case 3:
        case 12:
          push(left, right);
          break;
        case 4:
        case 11:
          push(right, bottom);
          break;
        case 6:
        case 9:
          push(top, bottom);
          break;
        case 7:
        case 8:
          push(left, bottom);
          break;
        case 5:
        case 10: {
          // Saddle: connect through the cell centre if it is above the level.
          const centre = (v0 + v1 + v2 + v3) / 4;
          if (mask === 5) {
            if (centre >= level) {
              push(top, right);
              push(bottom, left);
            } else {
              push(left, top);
              push(right, bottom);
            }
          } else if (centre >= level) {
            push(left, top);
            push(right, bottom);
          } else {
            push(top, right);
            push(bottom, left);
          }
          break;
        }
      }
    }
  }
  return segs;
}

/* ---------------------------------------------------- chain + simplify */

const key = (x, y) => `${Math.round(x * 1000)},${Math.round(y * 1000)}`;

function chain(segs) {
  const points = new Map();
  const adjacency = new Map();
  const addPoint = (x, y) => {
    const k = key(x, y);
    if (!points.has(k)) points.set(k, [x, y]);
    return k;
  };
  for (const [x0, y0, x1, y1] of segs) {
    const a = addPoint(x0, y0);
    const b = addPoint(x1, y1);
    if (a === b) continue;
    if (!adjacency.has(a)) adjacency.set(a, []);
    if (!adjacency.has(b)) adjacency.set(b, []);
    adjacency.get(a).push(b);
    adjacency.get(b).push(a);
  }

  const used = new Set();
  const paths = [];
  const edgeKey = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);

  const walk = (start) => {
    const path = [points.get(start)];
    let prev = null;
    let current = start;
    while (true) {
      const here = current;
      const nexts = (adjacency.get(here) ?? []).filter(
        (n) => n !== prev && !used.has(edgeKey(here, n)),
      );
      if (nexts.length === 0) break;
      const next = nexts[0];
      used.add(edgeKey(here, next));
      current = next;
      path.push(points.get(current));
      prev = here;
      if (current === start) break;
    }
    return path;
  };

  // Open ends first (rare; the field window closes nearly everything).
  for (const [k, neighbours] of adjacency) {
    if (neighbours.length !== 2) {
      for (const n of neighbours) {
        if (!used.has(edgeKey(k, n))) paths.push(walk(k));
      }
    }
  }
  for (const [k, neighbours] of adjacency) {
    for (const n of neighbours) {
      if (!used.has(edgeKey(k, n))) paths.push(walk(k));
    }
  }
  return paths;
}

function perpendicularDistance(p, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  if (len === 0) return Math.hypot(p[0] - a[0], p[1] - a[1]);
  return Math.abs(dy * p[0] - dx * p[1] + b[0] * a[1] - b[1] * a[0]) / len;
}

function rdp(points, tolerance) {
  if (points.length < 3) return points;
  let maxDist = 0;
  let index = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const d = perpendicularDistance(points[i], points[0], points[points.length - 1]);
    if (d > maxDist) {
      maxDist = d;
      index = i;
    }
  }
  if (maxDist <= tolerance) return [points[0], points[points.length - 1]];
  const left = rdp(points.slice(0, index + 1), tolerance);
  const right = rdp(points.slice(index), tolerance);
  return left.slice(0, -1).concat(right);
}

function pathArea(points) {
  let area = 0;
  for (let i = 0; i < points.length; i++) {
    const [x0, y0] = points[i];
    const [x1, y1] = points[(i + 1) % points.length];
    area += x0 * y1 - x1 * y0;
  }
  return Math.abs(area / 2);
}

const toImage = ([x, y]) => [x * STEP, y * STEP];
const fmt = (v) => Math.round(v);

/** Catmull-Rom through points → cubic Bézier path string. */
function toPathString(points, closed) {
  const n = points.length;
  if (n < 2) return "";
  const at = (i) => points[closed ? (i + n) % n : clamp(i, 0, n - 1)];
  const parts = [`M${fmt(points[0][0])} ${fmt(points[0][1])}`];
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    parts.push(
      `C${fmt(c1x)} ${fmt(c1y)} ${fmt(c2x)} ${fmt(c2y)} ${fmt(p2[0])} ${fmt(p2[1])}`,
    );
  }
  if (closed) parts.push("Z");
  return parts.join("");
}

/* ------------------------------------------------------------ contours */

const LEVELS = [];
for (let level = 200; level <= 2400; level += 200) LEVELS.push(level);

const contourPaths = [];
for (const level of LEVELS) {
  const paths = chain(segmentsForLevel(level));
  for (const raw of paths) {
    if (raw.length < 5) continue;
    const pts = raw.map(toImage);
    const closed =
      key(pts[0][0] / STEP, pts[0][1] / STEP) ===
      key(pts[pts.length - 1][0] / STEP, pts[pts.length - 1][1] / STEP);
    const unique = closed ? pts.slice(0, -1) : pts;
    if (unique.length < 4) continue;
    const simplified = rdp(unique, 2.0);
    if (simplified.length < 4) continue;
    if (closed && pathArea(simplified) < 1200) continue;
    const d = toPathString(simplified, closed);
    if (!d) continue;
    const xs = simplified.map((p) => p[0]);
    const ys = simplified.map((p) => p[1]);
    contourPaths.push({
      level,
      d,
      closed,
      area: closed ? pathArea(simplified) : 0,
      bbox: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
      pts: simplified,
    });
  }
}

// Index every fifth line (1000, 2000); the 1000 m line is the cobalt accent.
const isIndex = (level) => level % 1000 === 0;
const cobalt = contourPaths
  .filter((p) => p.level === 1000 && p.bbox[0] + p.bbox[2] > 2400)
  .sort((a, b) => b.area - a.area)[0];
const minor = contourPaths.filter(
  (p) => !isIndex(p.level) && p !== cobalt,
);
const index = contourPaths.filter(
  (p) => isIndex(p.level) && p !== cobalt,
);

/* --------------------------------------------------------------- labels */

// Tiny Geist Mono elevation labels sit ON an index contour; the component
// paints a background halo around the text so it reads as a gap in the line.
// Targets are image-pixel hints; the generator snaps each to its contour.
const LABEL_SPECS = [
  { text: "2000", target: [1700, 284], level: 2000, on: "index" },
];

function snapLabel(path, spec) {
  const pts = path.pts;
  const n = pts.length;
  let best = 0;
  let bestDist = Infinity;
  for (let i = 0; i < n; i++) {
    const dx = pts[i][0] - spec.target[0];
    const dy = pts[i][1] - spec.target[1];
    const dist = dx * dx + dy * dy;
    if (dist < bestDist) {
      bestDist = dist;
      best = i;
    }
  }
  const at = (i) => pts[((i % n) + n) % n];
  const a = at(best - 2);
  const b = at(best + 2);
  let rotate = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  if (rotate > 90) rotate -= 180;
  if (rotate < -90) rotate += 180;
  return {
    x: Math.round(at(best)[0]),
    y: Math.round(at(best)[1]),
    text: spec.text,
    rotate: Math.round(rotate),
  };
}

const labels = LABEL_SPECS.map((spec) => {
  const path =
    spec.on === "cobalt"
      ? cobalt
      : index
          .filter((p) => p.level === spec.level)
          .sort((a, b) => b.area - a.area)[0];
  if (!path) throw new Error(`No contour path for label ${spec.text}`);
  return snapLabel(path, spec);
});

/* --------------------------------------------------------------- ridge */

const skylineAt = (x) => {
  const t = clamp(x / 10, 0, SKYLINE.length - 1);
  const i = Math.floor(t);
  const f = t - i;
  const a = SKYLINE[i];
  const b = SKYLINE[Math.min(i + 1, SKYLINE.length - 1)];
  return a + (b - a) * f;
};

const RIDGE_MARGIN = 64;
const RIDGE_LOOKAHEAD = 30;
const RIDGE_SAMPLES = [];
for (let x = 0; x <= IMG_W; x += 20) {
  let top = IMG_H;
  for (let dx = -RIDGE_LOOKAHEAD; dx <= RIDGE_LOOKAHEAD; dx += 5) {
    top = Math.min(top, skylineAt(clamp(x + dx, 0, IMG_W)));
  }
  RIDGE_SAMPLES.push([x, top - RIDGE_MARGIN]);
}

// Safety check: the boundary must stay well above every measured skyline pixel.
for (let x = 0; x <= IMG_W; x += 5) {
  let i = Math.min(Math.floor(x / 20), RIDGE_SAMPLES.length - 2);
  const f = (x - RIDGE_SAMPLES[i][0]) / 20;
  const y =
    RIDGE_SAMPLES[i][1] +
    (RIDGE_SAMPLES[i + 1][1] - RIDGE_SAMPLES[i][1]) * f;
  const clearance = skylineAt(x) - y;
  if (clearance < 50) {
    throw new Error(
      `Ridge boundary too close to skyline at x=${x}: clearance ${clearance.toFixed(1)}px`,
    );
  }
}

const ridge = [
  `M0 ${fmt(RIDGE_SAMPLES[0][1])}`,
  ...RIDGE_SAMPLES.slice(1).map(([x, y]) => `L${x} ${fmt(y)}`),
  `L${IMG_W} ${IMG_H}L0 ${IMG_H}Z`,
].join("");

// Hard safety cutoff: an unblurred black shape 12px above the measured
// skyline. The blurred feather is what the eye sees; this guarantees the
// Gaussian's tail can never leave even a trace of ink on rock, snow or trees.
const RIDGE_CUT = 12;
const cutSamples = [];
for (let i = 0; i < SKYLINE.length; i++) {
  const x = i * 10;
  let top = SKYLINE[i];
  if (i > 0) top = Math.min(top, SKYLINE[i - 1]);
  if (i < SKYLINE.length - 1) top = Math.min(top, SKYLINE[i + 1]);
  cutSamples.push([x, Math.max(0, top - RIDGE_CUT)]);
}
const ridgeCut = [
  `M0 ${fmt(cutSamples[0][1])}`,
  ...cutSamples.slice(1).map(([x, y]) => `L${x} ${fmt(y)}`),
  `L${IMG_W} ${IMG_H}L0 ${IMG_H}Z`,
].join("");

/* ---------------------------------------------------------------- output */

const output = `/**
 * Generated by scripts/generate-hero-contours.mjs — do not edit by hand.
 *
 * Invented elevation survey registered to public/headshot.jpg (2000×1333).
 * Coordinates are image pixels. The ridge path is the opaque-to-clear mask
 * boundary: it runs ${RIDGE_MARGIN}px above the measured skyline, feathered in
 * hero-contours.tsx. Regenerate with:
 *
 *   node scripts/generate-hero-contours.mjs
 */

export type HeroContourLabel = {
  x: number;
  y: number;
  text: string;
  rotate: number;
};

export const heroContourData = {
  /** Minor contours: 200 m interval, 1px ink @ 8%. */
  minor: [
${minor.map((p) => `    ${JSON.stringify(p.d)}`).join(",\n")},
  ],
  /** Index contours (1000 m / 2000 m), 1.25px ink @ 15%. */
  index: [
${index.map((p) => `    ${JSON.stringify(p.d)}`).join(",\n")},
  ],
  /** The single cobalt index contour (1000 m), 1.25px @ 24%. */
  cobalt: ${JSON.stringify(cobalt?.d ?? "")},
  /** Mask shape: black below this boundary, feathered in the component. */
  ridge: ${JSON.stringify(ridge)},
  /** Hard cutoff 12px above the measured skyline so no ink touches the photo. */
  ridgeCut: ${JSON.stringify(ridgeCut)},
  /** Optional spot labels on the massif, rendered in Geist Mono. */
  labels: [
${labels
  .map(
    (l) =>
      `    { x: ${l.x}, y: ${l.y}, text: ${JSON.stringify(l.text)}, rotate: ${l.rotate} },`,
  )
  .join("\n")}
  ] as HeroContourLabel[],
} as const;
`;

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outFile = resolve(root, "src/components/hero-contours-data.ts");
mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, output);

const bytes = Buffer.byteLength(output);
const total = contourPaths.length;
console.log(
  `hero-contours: ${total} paths (${minor.length} minor, ${index.length} index, ${
    cobalt ? 1 : 0
  } cobalt), ridge ${RIDGE_SAMPLES.length} pts, ${(bytes / 1024).toFixed(1)} KB`,
);
console.log(`wrote ${outFile}`);
let minElevation = Infinity;
let maxElevation = -Infinity;
for (const v of grid) {
  if (v < minElevation) minElevation = v;
  if (v > maxElevation) maxElevation = v;
}
console.log(
  `field range: ${minElevation.toFixed(0)} … ${maxElevation.toFixed(0)}`,
);

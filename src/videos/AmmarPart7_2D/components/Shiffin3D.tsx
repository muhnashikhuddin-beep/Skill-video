import React from "react";
import { useCurrentFrame } from "remotion";

/**
 * Mesin mesh 3D CPU depth-buffered deterministik untuk Part 7 (Medan Shiffin),
 * diadaptasi langsung dari engine 3D Part 6 R10 (Scene06Bilal.tsx).
 *
 * Fitur lengkap multi-aktor:
 * - `stand`   : Ammar berdiri tegak memegang tombak 3D & panji berkibar
 * - `elder`   : Ammar lansia dengan getaran tangan realistis pada tombak 3D lentur
 * - `receive` : 2 karakter 3D berhadapan — Sahabat membawa mangkuk susu 3D lalu
 *               menyerahkannya langsung ke tangan Ammar (tanpa mangkuk melayang!)
 * - `charge3d`: Pertempuran Shiffin 3D penuh — Ammar (+ 1 pengiring kanan) menerjang
 *               menghadapi barisan pasukan lawan (tombak, pedang & perisai) dengan
 *               kamera dinamis low-angle -> overhead & kilatan benturan tanpa gore.
 */

type V = [number, number, number];
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];
const sub = (a: V, b: V): V => add(a, mul(b, -1));
const mix = (a: V, b: V, t: number): V => add(a, mul(sub(b, a), t));
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (a: V): V => mul(a, 1 / Math.max(0.00001, Math.hypot(...a)));
const { sin, cos, PI, sqrt, min, max } = Math;
const up: V = [0, 1, 0];
const side: V = [0, 0, 1];

function joint(a: V, b: V, bend: V, len: number): V {
  const d = sub(b, a);
  const axis = unit(d);
  const pole = unit(sub(bend, mul(axis, dot(axis, bend))));
  return add(mix(a, b, 0.5), mul(pole, sqrt(max(0, len * len - dot(d, d) * 0.25))));
}

export type Shiffin3DMode = "stand" | "elder" | "receive" | "charge3d";

interface ActorPalette {
  skin: number;
  cloth: number;
  scarf: number;
  wrap: number;
  gold: number;
  beard: number;
  trim: number;
  heightScale?: number;
  widthScale?: number;
  headgear?: "turban" | "helmet" | "keffiyeh";
  beardStyle?: "full" | "short" | "grey" | "long";
  hasLongTail?: boolean;
}

const PALETTES: Record<
  "ammar" | "companion" | "enemy1" | "enemy2" | "enemy3" | "enemy4" | "ally",
  ActorPalette
> = {
  // Ammar bin Yasir — identik dengan Part 6 R10 (jubah krem cerah, selendang tosca, sorban putih)
  ammar: {
    skin: 0xb87950,
    cloth: 0xffedcd,
    scarf: 0x126363,
    wrap: 0xfff4d9,
    gold: 0xd9a650,
    beard: 0x3a2f2a,
    trim: 0x126363,
    heightScale: 1.0,
    widthScale: 1.0,
    headgear: "turban",
    beardStyle: "full",
    hasLongTail: true,
  },
  // Sahabat pembawa susu — lebih muda, lebih pendek, kulit sawo matang lebih gelap,
  // jubah terakota-cokelat hangat, sorban/keffiyeh biru tua-indigo, janggut pendek rapi (sangat berbeda!)
  companion: {
    skin: 0x804f35,
    cloth: 0x995233,
    scarf: 0x5c301c,
    wrap: 0x2c3c4a,
    gold: 0xc9a45f,
    beard: 0x221713,
    trim: 0xc9a45f,
    heightScale: 0.9,
    widthScale: 0.96,
    headgear: "keffiyeh",
    beardStyle: "short",
    hasLongTail: false,
  },
  // Pengiring Ammar (kanan belakang) — tinggi tegap, jubah hijau zaitun, sorban cokelat pasir, janggut beruban
  ally: {
    skin: 0x9c6443,
    cloth: 0x3d5c48,
    scarf: 0x62432e,
    wrap: 0xcbb086,
    gold: 0xc79e54,
    beard: 0x625a52,
    trim: 0xc79e54,
    heightScale: 1.07,
    widthScale: 1.04,
    headgear: "turban",
    beardStyle: "grey",
    hasLongTail: true,
  },
  // Lawan 1 (depan bertombak) — gempal, helm besi runcing + ikat merah marun, tunik ungu-besi gelap
  enemy1: {
    skin: 0x9b6446,
    cloth: 0x4e3b42,
    scarf: 0x7c2d2d,
    wrap: 0x697078,
    gold: 0xc99c53,
    beard: 0x2b1d19,
    trim: 0x7c2d2d,
    heightScale: 0.97,
    widthScale: 1.1,
    headgear: "helmet",
    beardStyle: "short",
    hasLongTail: false,
  },
  // Lawan 2 (pedang & perisai) — tinggi, tunik arang gelap, sorban merah hati tua, janggut panjang gelap
  enemy2: {
    skin: 0x7d4c34,
    cloth: 0x383436,
    scarf: 0x662229,
    wrap: 0x5c2028,
    gold: 0xb8904f,
    beard: 0x1e1614,
    trim: 0x963a3e,
    heightScale: 1.05,
    widthScale: 1.02,
    headgear: "turban",
    beardStyle: "long",
    hasLongTail: true,
  },
  // Lawan 3 (pembawa panji marun) — sedang, helm perunggu-besi gelap, tunik cokelat abu
  enemy3: {
    skin: 0xa6704f,
    cloth: 0x5c4b3c,
    scarf: 0x6a282c,
    wrap: 0x5a5f66,
    gold: 0xc29e5e,
    beard: 0x3b2f28,
    trim: 0x6a282c,
    heightScale: 0.95,
    widthScale: 1.0,
    headgear: "helmet",
    beardStyle: "full",
    hasLongTail: false,
  },
  // Lawan 4 (tombak kiri depan) — jangkung ramping, keffiyeh cokelat tua, tunik merah bata kusam
  enemy4: {
    skin: 0x8d593d,
    cloth: 0x6e3a38,
    scarf: 0x3f2626,
    wrap: 0x45352c,
    gold: 0xbd9556,
    beard: 0x261b18,
    trim: 0xb38a4d,
    heightScale: 1.04,
    widthScale: 0.94,
    headgear: "keffiyeh",
    beardStyle: "short",
    hasLongTail: false,
  },
};

function paintShiffin(
  pixels: Uint8ClampedArray,
  w: number,
  h: number,
  f: number,
  mode: Shiffin3DMode,
  facing: 1 | -1
) {
  const smooth = (a: number, b: number, t = f) => {
    const x = max(0, min(1, (t - a) / (b - a)));
    return x * x * (3 - 2 * x);
  };

  const isWorld = mode === "charge3d";
  const isStand = mode === "stand";
  const isElder = mode === "elder";
  const isReceive = mode === "receive";

  // Untuk `receive` (2 aktor), sedikit zoom-out agar kedua tokoh + mangkuk susu pas lega
  const scale = isReceive ? h / 2.26 : h / 2.16;

  // Kamera 3D dinamis untuk charge3d (Shot 1 low-angle tracking -> Shot 2 overhead benturan)
  const overheadShot = isWorld && f >= 46;
  const yaw = isWorld
    ? overheadShot
      ? -0.2 + 0.42 * smooth(46, 92)
      : -0.28 + 0.24 * smooth(0, 46)
    : 0;
  const pitch = isWorld
    ? overheadShot
      ? 0.88 + 0.24 * smooth(46, 92)
      : 0.13 + 0.08 * smooth(0, 46)
    : 0;

  const target: V = isWorld
    ? [overheadShot ? -0.18 : -0.15, overheadShot ? 0.56 : 0.92, -0.12]
    : [0, 0, 0];

  const z: V = [sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch)];
  const x: V = [cos(yaw), 0, -sin(yaw)];
  const y = cross(z, x);
  const dist = 6.9;
  const viewWidth = isWorld
    ? overheadShot
      ? 4.95 - 0.55 * smooth(46, 90)
      : 5.45 - 0.65 * smooth(0, 46)
    : 3.6;
  const focal = (w * dist) / viewWidth;

  function project(point: V): V {
    if (!isWorld) {
      return [
        w * 0.5 + scale * (point[0] - 0.17 * point[2]),
        h * 0.942 - scale * (point[1] - 0.11 * point[2]),
        0.5 + 0.1 * point[2] + 0.019 * point[0] + 0.013 * point[1],
      ];
    }
    const d = sub(point, target);
    const inv = 1 / (dist - dot(d, z));
    return [
      w * 0.5 + dot(d, x) * focal * inv,
      h * 0.5 - dot(d, y) * focal * inv,
      inv,
    ];
  }

  const depth = new Float32Array(w * h);
  const rgba = new Uint32Array(pixels.buffer, pixels.byteOffset, w * h);
  function color(rgb: number, k = 1) {
    return (
      (255 << 24) |
      (min(255, (rgb & 255) * k) << 16) |
      (min(255, ((rgb >> 8) & 255) * k) << 8) |
      min(255, (rgb >> 16) * k)
    );
  }

  const horizon = h * 0.5 - focal * Math.tan(pitch);

  // Latar 3D dunia senja Shiffin untuk charge3d
  if (isWorld) {
    for (let i = 0; i < h; i++) {
      const a = smooth(0, max(1, horizon), i);
      const b = smooth(horizon, h, i);
      const rCol = Math.round(28 + 190 * a);
      const gCol = Math.round(40 + 114 * a);
      const bCol = Math.round(56 + 56 * a);
      const sky = (rCol << 16) | (gCol << 8) | bCol;
      if (i < horizon) {
        for (let u = 0; u < w; u += 2) {
          const q = u / w + yaw * 0.8 + f * 0.0005;
          const band = (horizon - i) / w;
          const cloud = sin(q * 8 + band * 24) + 0.5 * cos(q * 26 - band * 30);
          const v = (band % 0.22) + 0.012 * sin(q * 7);
          if (i > h * 0.16 && v > 0.065 && v < 0.08 + 0.02 * cloud) {
            rgba[i * w + u] = rgba[i * w + u + 1] = color(0xffd7a3, 0.92);
          } else {
            rgba[i * w + u] = rgba[i * w + u + 1] = color(sky);
          }
        }
        continue;
      }
      rgba.fill(color(0xd8a16b, 0.98 - 0.24 * b), i * w, (i + 1) * w);
    }
    // Bukit batu pasir berlapis
    for (let i = 0; i < w; i++) {
      const q = i / w + yaw * 1.3;
      for (let j = 0; j < 3; j++) {
        const top =
          horizon +
          w *
            (-0.085 +
              0.025 * j +
              0.048 * sin(q * 7 + j) +
              0.02 * cos(q * 24 + j));
        for (
          let r = max(0, Math.floor(top));
          r < min(h, horizon + w * (0.008 + 0.014 * j));
          r++
        ) {
          rgba[r * w + i] = color([0x7f584d, 0x5c3e3a, 0x99694c][j]);
        }
      }
    }
  }

  function triangle(a: V, b: V, c: V, ink: number) {
    const bx = b[0] - a[0];
    const by = b[1] - a[1];
    const cx = c[0] - a[0];
    const cy = c[1] - a[1];
    const det = bx * cy - by * cx;
    if (Math.abs(det) < 0.001) return;
    const left = max(0, Math.ceil(min(a[0], b[0], c[0])));
    const right = min(w - 1, Math.floor(max(a[0], b[0], c[0])));
    const bottom = min(h - 1, Math.floor(max(a[1], b[1], c[1])));
    for (let r = max(0, Math.ceil(min(a[1], b[1], c[1]))); r <= bottom; r++) {
      const dy = r - a[1];
      for (let i = left; i <= right; i++) {
        const dx = i - a[0];
        const u = (dx * cy - dy * cx) / det;
        const v = (dy * bx - dx * by) / det;
        if (u < -0.00001 || v < -0.00001 || u + v > 1.00001) continue;
        const d = a[2] + (b[2] - a[2]) * u + (c[2] - a[2]) * v;
        const idx = r * w + i;
        if (d > depth[idx]) {
          depth[idx] = d;
          rgba[idx] = ink;
        }
      }
    }
  }

  const light = unit([-0.55, 0.88, 0.45]);
  let cast = isWorld;
  function face(a: V, b: V, c: V, base: number) {
    const normal = unit(cross(sub(b, a), sub(c, a)));
    const sun = dot(normal, light);
    const shade =
      0.78 + 0.34 * sun + 0.1 * normal[1] + 0.08 * (1 - Math.abs(dot(normal, z)));
    triangle(project(a), project(b), project(c), color(base, shade));
    if (cast) {
      const ground = (p: V) =>
        project([p[0] + p[1] * 0.48, 0.002, p[2] - p[1] * 0.32]);
      triangle(ground(a), ground(b), ground(c), color(0x8a5f42));
    }
  }

  function shape(
    a: V,
    b: V,
    rings: number[][],
    base: number,
    ratio = 1,
    n = 12,
    fold = 0,
    ref: V = side
  ) {
    const axis = unit(sub(b, a));
    const u = unit(cross(axis, Math.abs(dot(axis, ref)) > 0.995 ? up : ref));
    const v = cross(axis, u);
    let prev: V[] = [];
    for (const [t, r] of rings) {
      const mid = mix(a, b, t);
      const pts: V[] = [];
      for (let i = 0; i < n; i++) {
        const theta = (2 * PI * i) / n;
        const rad = r * (1 + (i % 2) * fold);
        pts.push(
          add(
            mid,
            add(mul(u, rad * cos(theta)), mul(v, ratio * rad * sin(theta)))
          )
        );
      }
      if (prev.length) {
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n;
          face(prev[i], prev[j], pts[j], base);
          face(prev[i], pts[j], pts[i], base);
        }
      }
      prev = pts;
    }
  }

  const tube = (
    a: V,
    b: V,
    r: number,
    s: number,
    c: number,
    k = 1,
    n = 12,
    fold = 0
  ) => shape(a, b, [[0, 0], [0, r], [1, s], [1, 0]], c, k, n, fold);

  const oval = (
    p: V,
    r: number,
    ry: number,
    rz: number,
    c: number,
    axis: V = up,
    n = 12
  ) =>
    shape(
      add(p, mul(axis, -ry)),
      add(p, mul(axis, ry)),
      [
        [0, 0],
        [0.12, r * 0.65],
        [0.31, r * 0.93],
        [0.54, r],
        [0.79, r * 0.83],
        [0.94, r * 0.5],
        [1, 0],
      ],
      c,
      rz / r,
      n
    );

  // Mangkuk kayu 3D berisi susu putih hangat (dipegang di tangan, bukan melayang!)
  function drawMilkBowl3D(center: V) {
    const prevCast = cast;
    cast = false;
    // Badan mangkuk kayu melengkung
    shape(
      add(center, [0, -0.095, 0]),
      add(center, [0, 0.055, 0]),
      [
        [0, 0],
        [0.15, 0.095],
        [0.45, 0.142],
        [0.82, 0.168],
        [1, 0.172],
      ],
      0x9b5a34,
      1,
      18
    );
    // Garis sabuk hias mangkuk
    tube(
      add(center, [0, -0.015, 0]),
      add(center, [0, 0.008, 0]),
      0.16,
      0.166,
      0x6b3b22,
      1,
      18
    );
    // Bibir atas mangkuk
    tube(
      add(center, [0, 0.048, 0]),
      add(center, [0, 0.064, 0]),
      0.174,
      0.174,
      0x58301b,
      1,
      18
    );
    // Permukaan susu putih krem berkilau di bagian dalam mangkuk
    shape(
      add(center, [0, 0.046, 0]),
      add(center, [0, 0.066, 0]),
      [
        [0, 0],
        [0.5, 0.15],
        [1, 0.148],
        [1, 0],
      ],
      0xfffdf2,
      1,
      18
    );
    // Riak susu kecil di tengah
    tube(
      add(center, [0, 0.067, 0]),
      add(center, [0, 0.069, 0]),
      0.062 + 0.008 * sin(f * 0.2),
      0.042,
      0xf5ecd6,
      1,
      14
    );
    cast = prevCast;
  }

  // Kerikil & tenda perkemahan Shiffin pada mode dunia 3D
  if (isWorld) {
    cast = false;
    for (let i = 1; i < 210; i++) {
      const px = sin(i * i * 71.394) * 4.4;
      const pz = cos(i * i * 23.762) * 3.3 - 0.5;
      const r = 0.008 + 0.02 * (0.5 + 0.5 * sin(i * 12));
      const pos: V = [px, 0.001, pz];
      if (project(pos)[1] < horizon + 0.08 * w) continue;
      triangle(
        project(add(pos, [-2 * r, 0, 0])),
        project(add(pos, [r, 0, -r])),
        project(add(pos, [r, 0, r])),
        color(i % 2 ? 0xaa7c54 : 0xdfb987)
      );
    }
    for (let i = -5; i <= 5; i++) {
      const px = i * 2.55 + 0.35 * sin(i * 31);
      const pz = -6.8 - 0.5 * cos(i * 7);
      const pt = (u: number, v: number, d = 0): V => [px + u, v, pz + d];
      const a = pt(-0.95, 0);
      const b = pt(-0.5, 0.82);
      const c = pt(0.1, 0);
      const d = pt(0.45, 0.82, -0.4);
      const e = pt(1.0, 0, -0.4);
      face(a, b, c, 0x80513d);
      face(b, c, d, 0x62423b);
      face(c, d, e, 0x62423b);
      face(pt(-0.74, 0, 0.02), pt(-0.5, 0.7, 0.02), pt(-0.22, 0, 0.02), 0x3b2a2a);
      tube(pt(-0.5, 0, 0.04), pt(-0.5, 0.92, 0.04), 0.017, 0.013, 0x4b3428);
    }
    cast = true;
  }

  function shadeGround(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    alpha: number,
    skew = 0
  ) {
    if (isWorld) return;
    for (let row = max(0, Math.floor(cy - ry)); row <= min(h - 1, cy + ry); row++) {
      const dy = (row - cy) / ry;
      for (let col = max(0, Math.floor(cx - rx)); col <= min(w - 1, cx + rx); col++) {
        const dx = (col - cx) / rx - dy * skew;
        const a = max(0, 1 - dx * dx - dy * dy);
        if (a <= 0) continue;
        const idx = row * w + col;
        if (depth[idx] > 0) continue;
        const prev = rgba[idx] >>> 24;
        const opacity = prev + (255 - prev) * a * a * alpha;
        rgba[idx] = (Math.round(opacity) << 24) | 0x162238;
      }
    }
  }

  interface ActorOptions {
    palette: ActorPalette;
    posX: number;
    posZ?: number;
    dir: 1 | -1;
    walkSteps?: number;
    walkPeriod?: number;
    walkStride?: number;
    walkStartF?: number;
    weapon?: "none" | "spear" | "spearThrust" | "sword" | "shieldSword" | "banner";
    tremorAmp?: number;
    leanBias?: number;
    nodAmount?: number;
    armLeftTarget?: V | null;
    armRightTarget?: V | null;
    waveStrength?: number;
    phaseOffset?: number;
    strikeAmount?: number;
  }

  function drawActor(opts: ActorOptions) {
    const {
      palette,
      posX,
      posZ = 0,
      dir,
      walkSteps = 0,
      walkPeriod = 15,
      walkStride = 0.3,
      walkStartF = 0,
      weapon = "none",
      tremorAmp = 0,
      leanBias = 0.05,
      nodAmount = 0,
      armLeftTarget = null,
      armRightTarget = null,
      waveStrength = 0.055,
      phaseOffset = 0,
      strikeAmount = 0,
    } = opts;

    const phase =
      walkSteps > 0 ? max(0, min(walkSteps, (f - walkStartF) / walkPeriod)) : 0;

    const foot = (k: number): V => {
      if (walkSteps === 0) {
        return [posX + dir * (-0.075 + k * 0.095), 0.085, posZ + k * 0.125];
      }
      let px = posX - dir * k * 0.085;
      let lift = 0;
      for (let i = k === 1 ? 0 : 1; i < walkSteps; i += 2) {
        const p = smooth(0.05, 0.95, phase - i);
        const targetX = posX + dir * (i + 1) * walkStride;
        px += (targetX - px) * p;
        lift += 0.135 * sin(PI * p);
      }
      return [px, 0.085 + lift, posZ + k * 0.125];
    };

    const front = foot(1);
    const rear = foot(-1);
    const pelvis = mix(front, rear, 0.5);
    const span = Math.abs(front[0] - rear[0]) * 0.5;
    const breathe = 0.008 * sin(f * 0.09 + phaseOffset);
    pelvis[1] =
      0.085 +
      sqrt(max(0.32, 0.866 * 0.866 - span * span)) -
      0.015 +
      breathe +
      (walkSteps > 0 ? 0.036 * sin(PI * phase) ** 2 : 0) -
      0.05 * strikeAmount;

    if (!isWorld) {
      const p = project([pelvis[0], 0, pelvis[2]]);
      shadeGround(
        p[0] + scale * 0.08,
        p[1],
        scale * 0.54,
        scale * 0.054,
        0.34,
        0.12
      );
      shadeGround(p[0], p[1], scale * 0.36, scale * 0.038, 0.28);
    }

    const hs = palette.heightScale ?? 1;
    const ws = palette.widthScale ?? 1;

    const lean =
      leanBias + 0.012 * sin(f * 0.09 + phaseOffset) + 0.16 * strikeAmount;
    const spine: V = [dir * sin(lean), cos(lean), 0];
    const ahead: V = [dir * cos(lean), -sin(lean), 0];
    const at = (dy: number, dx = 0, dz = 0): V =>
      add(pelvis, add(mul(spine, dy * hs), add(mul(ahead, dx * ws), mul(side, dz * ws))));

    // Kaki & sandal kulit beveled (menapak Y=0)
    for (const k of [-1, 1]) {
      const ankle = k === 1 ? front : rear;
      const hip = add(pelvis, [0, 0, k * 0.095 * ws]);
      const knee = joint(hip, ankle, [dir, 0, k * 0.11], 0.435);
      tube(hip, knee, 0.102 * ws, 0.082 * ws, palette.cloth);
      oval(knee, 0.084 * ws, 0.09, 0.084 * ws, palette.cloth);
      tube(knee, ankle, 0.076, 0.046, 0x976441);
      tube(knee, mix(knee, ankle, 0.64), 0.085 * ws, 0.064 * ws, palette.cloth);
      tube(mix(knee, ankle, 0.59), mix(knee, ankle, 0.66), 0.068 * ws, 0.069 * ws, palette.trim);

      const lift = max(0, ankle[1] - 0.085);
      const yawOffset = k * 0.065;
      const solePoint = (dx: number, dy: number, dz: number): V =>
        add(ankle, [
          dir * (dx * cos(yawOffset) - dz * sin(yawOffset)),
          dy,
          dx * sin(yawOffset) + dz * cos(yawOffset),
        ]);
      const outline = [
        [-0.078, -0.036],
        [-0.062, -0.058],
        [0.034, -0.054],
        [0.113, -0.065],
        [0.16, -0.049],
        [0.181, -0.021],
        [0.181, 0.027],
        [0.153, 0.057],
        [0.102, 0.065],
        [0.018, 0.052],
        [-0.06, 0.056],
        [-0.078, 0.035],
      ];
      const lower = outline.map(([x0, z0]) => solePoint(x0, -0.085, z0));
      const upper = outline.map(([x0, z0]) => solePoint(x0, -0.058, z0));
      const floor = project([ankle[0], 0, ankle[2]]);
      shadeGround(
        floor[0],
        floor[1],
        scale * (0.24 + lift),
        scale * 0.034,
        0.56 * Math.exp(-lift * 12)
      );
      for (let n = 0; n < outline.length; n++) {
        const m = (n + 1) % outline.length;
        face(lower[n], upper[n], upper[m], 0x48291e);
        face(lower[n], upper[m], lower[m], 0x48291e);
        face(upper[n], solePoint(0.04, -0.058, 0), upper[m], 0x875133);
        face(lower[n], lower[m], solePoint(0.04, -0.085, 0), 0x41281b);
      }
      tube(solePoint(-0.025, -0.017, 0), solePoint(0.132, -0.028, 0), 0.045, 0.026, palette.skin, 1.35, 12);
      tube(solePoint(0.036, -0.018, 0), solePoint(0.077, -0.024, 0), 0.047, 0.041, 0x623721, 1.36, 14);
      tube(solePoint(0, 0.002, 0), solePoint(0, 0.029, 0), 0.054, 0.052, 0x59321e);
      tube(mix(hip, knee, 0.99), hip, 0.137 * ws, 0.141 * ws, palette.cloth, 1.02, 16, 0.055);
    }

    // Jubah, sabuk emas & leher
    shape(
      at(-0.23),
      at(0.55),
      [
        [0, 0],
        [0, 0.194 * ws],
        [0.28, 0.166 * ws],
        [0.48, 0.144 * ws],
        [0.85, 0.18 * ws],
        [0.96, 0.14 * ws],
        [1, 0],
      ],
      palette.cloth,
      1.33,
      24,
      0.05
    );
    tube(at(0.06), at(0.135), 0.173 * ws, 0.164 * ws, 0x523125, 1.34);
    tube(at(0.087), at(0.105), 0.175 * ws, 0.172 * ws, palette.gold, 1.35);
    tube(at(0.42), at(0.63), 0.095, 0.092, palette.skin);

    // Selendang bahu (ekor panjang berkibar hanya untuk tokoh tertentu agar siluet berbeda)
    tube(at(0.426), at(0.533), 0.196 * ws, 0.147 * ws, palette.scarf, 1.37);
    if (palette.hasLongTail !== false) {
      const wave = waveStrength + 0.042 * sin(0.2 * f + phaseOffset);
      let tail = at(0.5, -0.13, -0.065);
      for (let j = 1; j <= 6; j++) {
        const next = at(
          0.5 - 0.113 * j,
          -0.192 - (0.03 + wave * 0.4) * j + 0.025 * sin(0.22 * f - j * 0.8 + phaseOffset),
          -0.065
        );
        next[1] = max(0.03, next[1]);
        tube(tail, next, 0.039, 0.042, palette.scarf, 3.3, 8);
        tail = next;
      }
      tube(at(0.47, 0.084, 0.18), at(0.3, 0.193, 0.055), 0.055, 0.054, palette.scarf, 1.34);
      tube(at(0.3, 0.193, 0.055), at(0.135, 0.154, -0.094), 0.054, 0.046, palette.scarf, 1.34);
    } else {
      // Selempang dada pendek / rompi bahu untuk tokoh yang berbeda siluet
      tube(at(0.46, 0.08, 0.16), at(0.26, 0.16, -0.04), 0.042, 0.038, palette.trim, 1.3);
    }

    // Kepala, janggut khas, mata berkedip & penutup kepala berbeda
    const neck = at(0.56);
    const look = -0.02 - 0.08 * sin(PI * nodAmount);
    const headAt = (dy: number, dx = 0, dz = 0): V =>
      add(
        neck,
        add(
          mul(spine, (dy - 0.56) * cos(look) + dx * sin(look)),
          add(mul(ahead, dx * cos(look) - (dy - 0.56) * sin(look)), mul(side, dz))
        )
      );
    oval(headAt(0.689, 0.022), 0.147, 0.184, 0.139, palette.skin, spine);
    // Bentuk janggut berbeda-beda per tokoh
    if (palette.beardStyle === "short") {
      oval(headAt(0.59, 0.095), 0.085, 0.078, 0.105, palette.beard, spine);
    } else if (palette.beardStyle === "long") {
      oval(headAt(0.565, 0.08), 0.125, 0.17, 0.122, palette.beard, spine);
    } else if (palette.beardStyle === "grey") {
      oval(headAt(0.6, 0.078), 0.118, 0.115, 0.124, palette.beard, spine);
      oval(headAt(0.57, 0.11), 0.082, 0.072, 0.088, 0x9b9288, spine);
    } else {
      oval(headAt(0.61, 0.075), 0.123, 0.127, 0.129, palette.beard, spine);
    }
    oval(headAt(0.681, 0.164), 0.029, 0.043, 0.026, palette.skin, spine);

    const blink =
      sin(PI * smooth(88 + phaseOffset * 12, 95 + phaseOffset * 12)) +
      sin(PI * smooth(212 + phaseOffset * 10, 219 + phaseOffset * 10));
    for (const k of [-1, 1]) {
      oval(headAt(0.693, 0.01, k * 0.135), 0.026, 0.038, 0.022, palette.skin, spine);
      oval(
        headAt(0.716, 0.157, k * 0.053),
        0.012,
        max(0.002, 0.012 - 0.01 * blink),
        0.014,
        0x291c19,
        spine
      );
      tube(headAt(0.745, 0.144, k * 0.079), headAt(0.742, 0.16, k * 0.035), 0.008, 0.007, 0x39241c);
    }

    // 3 model penutup kepala berbeda: sorban, helm besi, & keffiyeh berikat tali (igal)
    const headgear = palette.headgear ?? "turban";
    if (headgear === "helmet") {
      // Helm besi runcing perang dengan pelilit merah/emas di dahi
      shape(
        headAt(0.75),
        headAt(0.98),
        [
          [0, 0.175],
          [0.25, 0.168],
          [0.58, 0.13],
          [0.86, 0.055],
          [1, 0.012],
        ],
        palette.wrap,
        0.95,
        16
      );
      tube(headAt(0.76), headAt(0.805), 0.179, 0.176, palette.trim, 0.96, 18);
      tube(headAt(0.96), headAt(1.03), 0.016, 0.003, palette.gold, 1, 10);
    } else if (headgear === "keffiyeh") {
      // Kain kepala menjuntai rapi di belakang leher + tali kepala (igal) gelap/emas
      oval(headAt(0.805), 0.168, 0.088, 0.158, palette.wrap, spine, 16);
      tube(headAt(0.785), headAt(0.822), 0.172, 0.17, palette.trim, 0.96, 18);
      // Kain belakang keffiyeh yang menutup tengkuk
      shape(
        headAt(0.77, -0.07),
        headAt(0.49, -0.14),
        [
          [0, 0.125],
          [0.45, 0.142],
          [0.9, 0.158],
          [1, 0],
        ],
        palette.wrap,
        0.48,
        12
      );
    } else {
      // Sorban berlapis klasik (Ammar, Ally, Enemy 2)
      oval(headAt(0.826), 0.194, 0.115, 0.182, palette.wrap, spine, 18);
      for (let j = 0; j < 3; j++) {
        const tilt = unit(add(spine, mul(ahead, j === 1 ? 0.17 : -0.12)));
        oval(
          headAt(0.779 + 0.036 * j),
          0.19 - 0.008 * j,
          0.048,
          0.183 - 0.007 * j,
          j === 1 && palette !== PALETTES.ammar ? palette.scarf : palette.wrap,
          tilt,
          20
        );
      }
      tube(headAt(0.795), headAt(0.812), 0.191, 0.191, palette === PALETTES.ammar ? palette.scarf : palette.gold, 0.99, 20);
    }

    const tremorX = tremorAmp > 0 ? 0.018 * tremorAmp * sin(f * 0.95) : 0;
    const tremorY = tremorAmp > 0 ? 0.012 * tremorAmp * cos(f * 1.15) : 0;

    // Lengan, tangan & senjata
    for (const k of [-1, 1]) {
      const shoulder = at(0.429, 0, k * 0.202);
      const armSwing = walkSteps > 0 ? (front[1] - rear[1]) * 1.3 : 0;
      let hand: V = at(-0.08, 0.18, k * 0.235);

      if (k === 1 && armRightTarget) {
        hand = armRightTarget;
      } else if (k === -1 && armLeftTarget) {
        hand = armLeftTarget;
      } else if (weapon === "spear") {
        hand =
          k === 1
            ? at(0.2 + tremorY, 0.3 + tremorX, 0.22)
            : isElder
              ? at(0.06 - tremorY * 0.5, 0.25 + tremorX * 0.7, -0.18)
              : at(-0.08, 0.13, -0.23);
      } else if (weapon === "spearThrust") {
        hand =
          k === 1
            ? at(0.22 + 0.14 * strikeAmount, 0.38 + armSwing * 0.2, 0.14)
            : at(0.1 - armSwing * 0.3, 0.26, -0.22);
      } else if (weapon === "sword" || weapon === "shieldSword") {
        hand =
          k === 1
            ? at(0.22 + 0.18 * strikeAmount, 0.36 + 0.06 * strikeAmount + armSwing * 0.25, 0.16)
            : weapon === "shieldSword"
              ? at(0.16, 0.34, -0.22)
              : at(0.02 - armSwing * 0.35, 0.22 - armSwing, -0.25);
      } else if (weapon === "banner") {
        hand = k === 1 ? at(0.22, 0.32, 0.18) : at(-0.08, 0.16, -0.22);
      }

      const elbow = joint(shoulder, hand, [-dir, -1, k * 0.34], 0.302);
      elbow[1] = max(0.095, elbow[1]);

      oval(shoulder, 0.105, 0.118, 0.105, palette.cloth);
      tube(shoulder, elbow, 0.111, 0.09, palette.cloth);
      oval(elbow, 0.088, 0.092, 0.09, palette.cloth);
      tube(elbow, hand, 0.073, 0.047, palette.skin);
      tube(elbow, mix(elbow, hand, 0.65), 0.095, 0.077, palette.cloth);
      tube(mix(elbow, hand, 0.59), mix(elbow, hand, 0.69), 0.081, 0.078, palette.scarf);
      oval(hand, 0.061, 0.071, 0.059, palette.skin);

      // Tombak tegak/bergetar
      if (weapon === "spear" && k === 1) {
        const tiltX =
          dir *
          (0.09 + (tremorAmp > 0 ? 0.035 * tremorAmp * sin(f * 0.95) : 0.015 * sin(f * 0.14)));
        const spearDir = unit([tiltX, 1, 0.02]);
        const basePt = add(hand, mul(spearDir, -0.92));
        const midPt = add(hand, mul(spearDir, 0.14));
        const tipBase = add(hand, mul(spearDir, 0.7));
        const tipTop = add(hand, mul(spearDir, 0.92));
        const flexMid = add(midPt, [dir * 0.022 * sin(f * (tremorAmp > 0 ? 0.95 : 0.18)), 0, 0]);
        tube(basePt, flexMid, 0.018, 0.016, 0x5c3e29);
        tube(flexMid, tipBase, 0.016, 0.014, 0x6f4a31);
        const flagTip: V = add(tipBase, [dir * -0.18, -0.1 + 0.03 * sin(f * 0.28), 0]);
        face(add(tipBase, [0, -0.02, 0]), add(tipBase, [0, -0.17, 0]), flagTip, palette.scarf);
        tube(tipBase, tipTop, 0.044, 0.002, 0xd8e3e2);
      }

      // Tombak perang mengarah ke depan (pasukan lawan)
      if (weapon === "spearThrust" && k === 1) {
        const spearDir = unit([dir * 0.96, 0.14 + 0.04 * sin(f * 0.25 + phaseOffset), 0]);
        const basePt = add(hand, mul(spearDir, -0.58));
        const tipBase = add(hand, mul(spearDir, 0.86));
        const tipTop = add(hand, mul(spearDir, 1.08));
        tube(basePt, tipBase, 0.019, 0.016, 0x4f3524);
        tube(tipBase, tipTop, 0.042, 0.002, 0xd9e1e0);
      }

      // Panji tinggi pasukan pengiring
      if (weapon === "banner" && k === 1) {
        const spearDir = unit([dir * 0.04, 1, 0]);
        const basePt = add(hand, mul(spearDir, -0.9));
        const tipBase = add(hand, mul(spearDir, 0.92));
        const tipTop = add(hand, mul(spearDir, 1.12));
        tube(basePt, tipBase, 0.02, 0.017, 0x563925);
        const flap = 0.05 * sin(f * 0.22 + phaseOffset);
        const f1 = add(tipBase, [0, -0.03, 0]);
        const f2 = add(tipBase, [0, -0.34, 0]);
        const f3 = add(tipBase, [dir * -0.42, -0.22 + flap, 0.06]);
        face(f1, f2, f3, palette.scarf);
        tube(tipBase, tipTop, 0.038, 0.002, 0xe2c788);
      }

      // Pedang Arab 3D
      if ((weapon === "sword" || weapon === "shieldSword") && k === 1) {
        const angle = 0.82 - 0.68 * strikeAmount + 0.1 * sin(f * 0.22 + phaseOffset);
        const sDir: V = [dir * cos(angle), sin(angle), -0.04];
        const guard: V = [-dir * sin(angle), cos(angle), 0];
        const tip = (d: number): V => add(hand, mul(sDir, d));
        tube(tip(-0.135), tip(0.096), 0.022, 0.02, 0x513124);
        oval(tip(-0.13), 0.031, 0.032, 0.03, palette.gold);
        tube(
          add(tip(0.095), mul(guard, -0.095)),
          add(tip(0.095), mul(guard, 0.095)),
          0.019,
          0.019,
          palette.gold
        );
        shape(
          tip(0.11),
          tip(0.68),
          [[0, 0], [0, 0.034], [0.82, 0.025], [1, 0]],
          0xdbe7e5,
          0.3,
          4,
          0,
          side
        );
      }

      // Perisai bundar kayu/perunggu di tangan kiri pasukan lawan
      if (weapon === "shieldSword" && k === -1) {
        oval(add(hand, [dir * 0.06, 0, -0.04]), 0.24, 0.26, 0.045, 0x51392d, [dir, 0, 0.25], 16);
        oval(add(hand, [dir * 0.085, 0, -0.04]), 0.08, 0.08, 0.03, palette.gold, [dir, 0, 0.25], 12);
      }
    }
  }

  // ── Mode 1: Stand (Scene 01 Hook) ──
  if (isStand) {
    drawActor({
      palette: PALETTES.ammar,
      posX: 0,
      dir: facing,
      weapon: "spear",
      leanBias: 0.045,
      waveStrength: 0.06,
    });
    return;
  }

  // ── Mode 2: Elder (Scene 02 Usia >90 Tahun — tangan gemetar memegang tombak) ──
  if (isElder) {
    const tremorAmp = smooth(175, 225);
    drawActor({
      palette: PALETTES.ammar,
      posX: 0,
      dir: facing,
      weapon: "spear",
      tremorAmp,
      leanBias: 0.075,
      nodAmount: smooth(270, 315),
      waveStrength: 0.085,
    });
    return;
  }

  // ── Mode 3: Receive (Scene 03 Senja — Sahabat datang membawa mangkuk susu 3D & menyerahkannya ke Ammar!) ──
  if (isReceive) {
    // Sahabat berjalan masuk dari kiri (0..120f) membawa mangkuk susu 3D, berhenti di depan Ammar, lalu menyerahkannya!
    const offerT = smooth(122, 178);
    const handoffT = smooth(178, 206); // Mangkuk berpindah halus dari tangan sahabat ke tangan Ammar
    const settleT = smooth(212, 265); // Sahabat menurunkan tangan perlahan setelah menyerahkan susu

    const companionStartX = -1.72;
    const compWalkSteps = 4;
    const compStride = 0.27;
    // Sahabat berakhir di sekitar x ≈ -0.64, Ammar berdiri di x = +0.58 -> jarak sempurna ~1.22m!
    const ammarX = 0.58;
    const compPhase = max(0, min(compWalkSteps, f / 24));
    const compBodyX = companionStartX + compPhase * compStride;

    // Posisi mangkuk susu 3D: dari tangan sahabat -> tengah serah terima -> dekat dada Ammar
    const carryBowl: V = [compBodyX + 0.34, 1.01 + 0.02 * sin(compPhase * PI), 0.03];
    const offeredBowl: V = [-0.04, 1.09, 0.02];
    const ammarBowl: V = [ammarX - 0.35, 1.11 + 0.015 * sin(f * 0.08), 0.02];
    const bowlPos =
      f < 178 ? mix(carryBowl, offeredBowl, offerT) : mix(offeredBowl, ammarBowl, handoffT);

    // Tangan sahabat memegang mangkuk saat berjalan & menyerahkan, lalu turun tenang
    const compHoldL: V = add(bowlPos, [-0.06, -0.055, -0.145]);
    const compHoldR: V = add(bowlPos, [-0.06, -0.055, 0.145]);
    const compRestL: V = [compBodyX - 0.04, 0.9, -0.22];
    const compRestR: V = [compBodyX - 0.04, 0.9, 0.22];
    const compArmL = mix(compHoldL, compRestL, settleT);
    const compArmR = mix(compHoldR, compRestR, settleT);

    // Tangan Ammar terangkat menerima mangkuk tepat saat offerT dimulai
    const ammarReach = smooth(135, 178);
    const ammarRestL: V = [ammarX + 0.04, 0.96, -0.22];
    const ammarRestR: V = [ammarX + 0.04, 0.96, 0.22];
    const ammarHoldL: V = add(bowlPos, [0.07, -0.055, -0.145]);
    const ammarHoldR: V = add(bowlPos, [0.07, -0.055, 0.145]);
    const ammarArmL = mix(ammarRestL, ammarHoldL, ammarReach);
    const ammarArmR = mix(ammarRestR, ammarHoldR, ammarReach);

    // 1. Sahabat pembawa susu (kiri, menghadap kanan)
    drawActor({
      palette: PALETTES.companion,
      posX: companionStartX,
      dir: 1,
      walkSteps: compWalkSteps,
      walkPeriod: 24,
      walkStride: compStride,
      leanBias: 0.05 + 0.08 * offerT * (1 - settleT),
      nodAmount: smooth(195, 240),
      armLeftTarget: compArmL,
      armRightTarget: compArmR,
      waveStrength: 0.05,
      phaseOffset: 1.7,
    });

    // 2. Ammar bin Yasir (kanan, menghadap kiri menyambut susu sambil tersenyum/mengangguk)
    drawActor({
      palette: PALETTES.ammar,
      posX: ammarX,
      dir: -1,
      leanBias: 0.045 + 0.09 * ammarReach,
      nodAmount: smooth(212, 268),
      armLeftTarget: ammarArmL,
      armRightTarget: ammarArmR,
      waveStrength: 0.055,
      phaseOffset: 0,
    });

    // 3. Mangkuk kayu 3D berisi susu tepat di antara genggaman kedua tokoh!
    drawMilkBowl3D(bowlPos);
    return;
  }

  // ── Mode 4: Charge3D (Scene 06 Perang Shiffin — Ammar vs barisan pasukan lawan!) ──
  const strike = smooth(44, 68) - smooth(72, 90);

  // Pasukan lawan di sisi kiri — tiap prajurit berbeda tinggi, janggut, penutup kepala & pakaian
  drawActor({
    palette: PALETTES.enemy1,
    posX: -1.78,
    posZ: 0.08,
    dir: 1,
    walkSteps: 3,
    walkPeriod: 18,
    walkStride: 0.22,
    weapon: "spearThrust",
    leanBias: 0.08,
    strikeAmount: smooth(46, 68),
    waveStrength: 0.09,
    phaseOffset: 2.1,
  });

  drawActor({
    palette: PALETTES.enemy2,
    posX: -1.78,
    posZ: -0.68,
    dir: 1,
    walkSteps: 3,
    walkPeriod: 20,
    walkStride: 0.25,
    weapon: "shieldSword",
    leanBias: 0.1,
    strikeAmount: smooth(48, 70),
    waveStrength: 0.08,
    phaseOffset: 0.8,
  });

  // Barisan belakang pasukan lawan (helm besi & keffiyeh berbeda)
  drawActor({
    palette: PALETTES.enemy3,
    posX: -2.42,
    posZ: -1.25,
    dir: 1,
    weapon: "banner",
    leanBias: 0.04,
    waveStrength: 0.12,
    phaseOffset: 3.1,
  });
  drawActor({
    palette: PALETTES.enemy4,
    posX: -2.25,
    posZ: 0.96,
    dir: 1,
    weapon: "spearThrust",
    leanBias: 0.06,
    waveStrength: 0.09,
    phaseOffset: 4.0,
  });

  // Pengiring / barisan pendukung Ammar di belakang kanan
  drawActor({
    palette: PALETTES.ally,
    posX: 1.78,
    posZ: -0.82,
    dir: -1,
    walkSteps: 2,
    walkPeriod: 22,
    walkStride: 0.22,
    weapon: "banner",
    leanBias: 0.05,
    waveStrength: 0.12,
    phaseOffset: 1.2,
  });

  // Ammar bin Yasir (kanan, menghadap kiri, maju gagah dengan pedang 3D!)
  drawActor({
    palette: PALETTES.ammar,
    posX: 1.28,
    posZ: 0.02,
    dir: -1,
    walkSteps: 4,
    walkPeriod: 15,
    walkStride: 0.3,
    weapon: "sword",
    leanBias: 0.16,
    strikeAmount: strike,
    waveStrength: 0.13,
    phaseOffset: 0,
  });
}

export interface Shiffin3DProps {
  mode: Shiffin3DMode;
  width?: number;
  height?: number;
  top?: number;
  left?: number;
  facing?: 1 | -1;
}

export const Shiffin3D: React.FC<Shiffin3DProps> = ({
  mode,
  width = 1080,
  height = 1920,
  top = 0,
  left = 0,
  facing = -1,
}) => {
  const frame = useCurrentFrame();
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useLayoutEffect(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) throw new Error("Shiffin3D canvas unavailable");
    const image = ctx.createImageData(width, height);
    paintShiffin(image.data, width, height, frame, mode, facing);
    ctx.putImageData(image, 0, 0);
  }, [frame, mode, width, height, facing]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{
        position: "absolute",
        top,
        left,
        width,
        height,
        pointerEvents: "none",
      }}
    />
  );
};

import React from "react";
import { useCurrentFrame } from "remotion";

/**
 * Mesin mesh 3D CPU depth-buffered deterministik untuk Part 7 (Medan Shiffin),
 * diadaptasi langsung dari engine 3D Ammar di Part 6 R10 (Scene06Bilal.tsx)
 * agar identitas visual, proporsi, warna, sandal kulit, ikat pinggang emas,
 * sorban krem, selendang hijau-tosca, dan bayangan kontak tanah IDENTIK di seluruh seri.
 *
 * Mematuhi PRD-Animasi-Karakter-SVG.md:
 * - Deterministik murni berbasis frame (tanpa Math.random)
 * - Hierarki sendi IK: panggul -> lutut -> pergelangan kaki menapak Y=0;
 *   bahu -> siku -> pergelangan tangan
 * - Kain/selendang mengikuti gerak dengan jeda fase (wave lag)
 * - Kedip mata & anggukan lembut kepala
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

  const scale = h / 2.16;

  // Kamera 3D dinamis untuk charge3d (Shot 1 low-angle tracking -> Shot 2 overhead zoom)
  const overheadShot = isWorld && f >= 46;
  const yaw = isWorld
    ? overheadShot
      ? -0.22 + 0.44 * smooth(46, 92)
      : -0.36 + 0.28 * smooth(0, 46)
    : 0;
  const pitch = isWorld
    ? overheadShot
      ? 0.92 + 0.28 * smooth(46, 92)
      : 0.12 + 0.08 * smooth(0, 46)
    : 0;
  const chargeTravel = isWorld ? 1.85 * smooth(0, 88) : 0;
  const target: V = isWorld
    ? [facing * (-0.55 + chargeTravel * 0.65), overheadShot ? 0.62 : 0.94, 0]
    : [0, 0, 0];

  const z: V = [sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch)];
  const x: V = [cos(yaw), 0, -sin(yaw)];
  const y = cross(z, x);
  const dist = 6.4;
  const viewWidth = isWorld
    ? overheadShot
      ? 4.45 - 0.85 * smooth(46, 90)
      : 4.85 - 0.72 * smooth(0, 46)
    : 3.6;
  const focal = (w * dist) / viewWidth;

  function project(point: V): V {
    if (!isWorld) {
      return [
        w * 0.5 + scale * (point[0] - 0.18 * point[2]),
        h * 0.942 - scale * (point[1] - 0.115 * point[2]),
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
      const rCol = Math.round(30 + 188 * a);
      const gCol = Math.round(42 + 114 * a);
      const bCol = Math.round(58 + 56 * a);
      const sky = (rCol << 16) | (gCol << 8) | bCol;
      if (i < horizon) {
        for (let u = 0; u < w; u += 2) {
          const q = u / w + yaw * 0.8 + f * 0.0005;
          const band = (horizon - i) / w;
          const cloud =
            sin(q * 8 + band * 24) + 0.5 * cos(q * 26 - band * 30);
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
    // Bukit batu pasir berlapis di kejauhan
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
    const shade = 0.78 + 0.34 * sun + 0.1 * normal[1] + 0.08 * (1 - Math.abs(dot(normal, z)));
    triangle(project(a), project(b), project(c), color(base, shade));
    if (cast) {
      const ground = (p: V) => project([p[0] + p[1] * 0.48, 0.002, p[2] - p[1] * 0.32]);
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
          add(mid, add(mul(u, rad * cos(theta)), mul(v, ratio * rad * sin(theta))))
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

  const tube = (a: V, b: V, r: number, s: number, c: number, k = 1, n = 12, fold = 0) =>
    shape(a, b, [[0, 0], [0, r], [1, s], [1, 0]], c, k, n, fold);
  const oval = (p: V, r: number, ry: number, rz: number, c: number, axis: V = up, n = 12) =>
    shape(
      add(p, mul(axis, -ry)),
      add(p, mul(axis, ry)),
      [[0, 0], [0.12, r * 0.65], [0.31, r * 0.93], [0.54, r], [0.79, r * 0.83], [0.94, r * 0.5], [1, 0]],
      c,
      rz / r,
      n
    );

  // Kerikil & tenda perkemahan Shiffin pada mode dunia 3D
  if (isWorld) {
    cast = false;
    for (let i = 1; i < 210; i++) {
      const px = sin(i * i * 71.394) * 4.2;
      const pz = cos(i * i * 23.762) * 3.2 - 0.5;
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

  function shadeGround(cx: number, cy: number, rx: number, ry: number, alpha: number, skew = 0) {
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

  // Palet IDENTIK Ammar bin Yasir dari Part 6 R10 (Scene06Bilal.tsx)
  const skin = 0xb87950;
  const cloth = 0xffedcd;
  const scarf = 0x126363;
  const wrap = 0xfff4d9;
  const gold = 0xd9a650;

  // Langkah tertanam (planted footsteps) untuk charge3d
  const steps = isWorld ? 6 : 0;
  const period = 15;
  const stride = 0.34;
  const startX = isWorld ? facing * -0.95 : 0;
  const phase = isWorld ? max(0, min(steps, f / period)) : 0;

  const foot = (k: number): V => {
    if (!isWorld) {
      return [facing * (-0.095 + k * 0.085), 0.085, k * 0.125];
    }
    let px = startX - facing * k * 0.09;
    let lift = 0;
    for (let i = k === 1 ? 0 : 1; i < steps; i += 2) {
      const p = smooth(0.05, 0.95, phase - i);
      const targetX = startX + facing * (i + 1) * stride;
      px += (targetX - px) * p;
      lift += 0.145 * sin(PI * p);
    }
    return [px, 0.085 + lift, k * 0.13];
  };

  const front = foot(1);
  const rear = foot(-1);
  const pelvis = mix(front, rear, 0.5);
  const span = Math.abs(front[0] - rear[0]) * 0.5;
  const breathe = 0.008 * sin(f * 0.09);
  pelvis[1] =
    0.085 +
    sqrt(max(0.32, 0.866 * 0.866 - span * span)) -
    0.015 +
    breathe +
    (isWorld ? 0.04 * sin(PI * phase) ** 2 : 0);

  if (!isWorld) {
    const p = project([pelvis[0], 0, pelvis[2]]);
    shadeGround(p[0] + scale * 0.08, p[1], scale * 0.56, scale * 0.056, 0.34, 0.12);
    shadeGround(p[0], p[1], scale * 0.38, scale * 0.04, 0.28);
  }

  // Getaran lembut lansia di mode elder (mulai menguat saat "tangannya gemetar...")
  const tremorAmp = isElder ? smooth(175, 225) : 0;
  const tremorX = isElder ? 0.018 * tremorAmp * sin(f * 0.95) : 0;
  const tremorY = isElder ? 0.012 * tremorAmp * cos(f * 1.15) : 0;

  // Kemiringan badan
  const reachOffer = isReceive ? smooth(135, 215) : 0;
  const nod = isReceive ? smooth(210, 260) : isElder ? smooth(270, 315) : 0;
  const lean = isWorld
    ? 0.22 + 0.03 * sin(f * 0.25)
    : isReceive
      ? 0.05 + 0.11 * reachOffer + 0.03 * sin(PI * nod)
      : isElder
        ? 0.075 + 0.012 * sin(f * 0.09)
        : 0.045 + 0.01 * sin(f * 0.08);

  const spine: V = [facing * sin(lean), cos(lean), 0];
  const ahead: V = [facing * cos(lean), -sin(lean), 0];
  const at = (dy: number, dx = 0, dz = 0): V =>
    add(pelvis, add(mul(spine, dy), add(mul(ahead, dx), mul(side, dz))));

  // Kaki & sandal kulit beveled (menapak Y=0)
  for (const k of [-1, 1]) {
    const ankle = k === 1 ? front : rear;
    const hip = add(pelvis, [0, 0, k * 0.095]);
    const knee = joint(hip, ankle, [facing, 0, k * 0.11], 0.435);
    tube(hip, knee, 0.102, 0.082, cloth);
    oval(knee, 0.084, 0.09, 0.084, cloth);
    tube(knee, ankle, 0.076, 0.046, 0x976441);
    tube(knee, mix(knee, ankle, 0.64), 0.085, 0.064, cloth);
    tube(mix(knee, ankle, 0.59), mix(knee, ankle, 0.66), 0.068, 0.069, scarf);

    const lift = max(0, ankle[1] - 0.085);
    const yawOffset = k * 0.065;
    const solePoint = (dx: number, dy: number, dz: number): V =>
      add(ankle, [
        facing * (dx * cos(yawOffset) - dz * sin(yawOffset)),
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
    shadeGround(floor[0], floor[1], scale * (0.24 + lift), scale * 0.035, 0.58 * Math.exp(-lift * 12));
    for (let n = 0; n < outline.length; n++) {
      const m = (n + 1) % outline.length;
      face(lower[n], upper[n], upper[m], 0x48291e);
      face(lower[n], upper[m], lower[m], 0x48291e);
      face(upper[n], solePoint(0.04, -0.058, 0), upper[m], 0x875133);
      face(lower[n], lower[m], solePoint(0.04, -0.085, 0), 0x41281b);
    }
    tube(solePoint(-0.025, -0.017, 0), solePoint(0.132, -0.028, 0), 0.045, 0.026, skin, 1.35, 12);
    tube(solePoint(0.036, -0.018, 0), solePoint(0.077, -0.024, 0), 0.047, 0.041, 0x623721, 1.36, 14);
    tube(solePoint(0, 0.002, 0), solePoint(0, 0.029, 0), 0.054, 0.052, 0x59321e);
    tube(mix(hip, knee, 0.99), hip, 0.137, 0.141, cloth, 1.02, 16, 0.055);
  }

  // Jubah, sabuk emas & leher
  shape(
    at(-0.23),
    at(0.55),
    [[0, 0], [0, 0.194], [0.28, 0.166], [0.48, 0.144], [0.85, 0.18], [0.96, 0.14], [1, 0]],
    cloth,
    1.33,
    24,
    0.05
  );
  tube(at(0.06), at(0.135), 0.173, 0.164, 0x523125, 1.34);
  tube(at(0.087), at(0.105), 0.175, 0.172, gold, 1.35);
  tube(at(0.42), at(0.63), 0.095, 0.092, skin);

  // Selendang bahu & ekor kain berkibar (phase lag mengikuti angin gurun)
  tube(at(0.426), at(0.533), 0.196, 0.147, scarf, 1.37);
  const wave = (isWorld ? 0.11 : 0.055) + 0.045 * sin(0.2 * f) + (isElder ? 0.03 : 0);
  let tail = at(0.5, -0.13, -0.065);
  for (let j = 1; j <= 6; j++) {
    const next = at(
      0.5 - 0.113 * j,
      -0.192 - (0.03 + wave * 0.4) * j + 0.026 * sin(0.22 * f - j * 0.8),
      -0.065
    );
    next[1] = max(0.03, next[1]);
    tube(tail, next, 0.039, 0.042, scarf, 3.3, 8);
    tail = next;
  }
  tube(at(0.47, 0.084, 0.18), at(0.3, 0.193, 0.055), 0.055, 0.054, scarf, 1.34);
  tube(at(0.3, 0.193, 0.055), at(0.135, 0.154, -0.094), 0.054, 0.046, scarf, 1.34);

  // Kepala, janggut, mata berkedip & sorban berlapis
  const neck = at(0.56);
  const look = isReceive
    ? -0.08 - 0.09 * sin(PI * nod)
    : isElder
      ? -0.03 - 0.05 * sin(PI * nod)
      : isWorld
        ? 0.06
        : -0.02;
  const headAt = (dy: number, dx = 0, dz = 0): V =>
    add(
      neck,
      add(
        mul(spine, (dy - 0.56) * cos(look) + dx * sin(look)),
        add(mul(ahead, dx * cos(look) - (dy - 0.56) * sin(look)), mul(side, dz))
      )
    );
  oval(headAt(0.689, 0.022), 0.147, 0.184, 0.139, skin, spine);
  oval(headAt(0.61, 0.075), 0.123, 0.127, 0.129, 0x33221f, spine);
  oval(headAt(0.681, 0.164), 0.029, 0.043, 0.026, skin, spine);

  // Kedip mata deterministik (sesuai PRD-Animasi-Karakter-SVG.md)
  const blink = sin(PI * smooth(88, 95)) + sin(PI * smooth(212, 219));
  for (const k of [-1, 1]) {
    oval(headAt(0.693, 0.01, k * 0.135), 0.026, 0.038, 0.022, skin, spine);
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
  // Sorban krem dengan lilitan & ikatan tosca
  oval(headAt(0.826), 0.194, 0.115, 0.182, wrap, spine, 18);
  for (let j = 0; j < 3; j++) {
    const tilt = unit(add(spine, mul(ahead, j === 1 ? 0.17 : -0.12)));
    oval(headAt(0.779 + 0.036 * j), 0.19 - 0.008 * j, 0.048, 0.183 - 0.007 * j, wrap, tilt, 20);
  }
  tube(headAt(0.795), headAt(0.812), 0.191, 0.191, scarf, 0.99, 20);

  // Lengan, tangan & senjata (tombak fleksibel / pedang 3D)
  for (const k of [-1, 1]) {
    const shoulder = at(0.429, 0, k * 0.202);
    let hand = at(-0.08, 0.18, k * 0.235);

    if (isStand) {
      hand = k === 1 ? at(0.18, 0.28 + tremorX, 0.21) : at(-0.08, 0.13, -0.23);
    } else if (isElder) {
      hand =
        k === 1
          ? at(0.2 + tremorY, 0.3 + tremorX, 0.22)
          : at(0.06 - tremorY * 0.5, 0.25 + tremorX * 0.7, -0.18);
    } else if (isReceive) {
      const relaxed = at(-0.08, 0.14, k * 0.23);
      const offered = at(0.16, 0.4 + 0.02 * sin(f * 0.08), k * 0.11);
      hand = mix(relaxed, offered, reachOffer);
    } else if (isWorld) {
      const armSwing = (front[1] - rear[1]) * 1.4;
      hand =
        k === 1
          ? at(0.24 + 0.14 * smooth(0, 45), 0.36 + armSwing * 0.3, 0.17)
          : at(0.02 - armSwing * 0.4, 0.22 - armSwing, -0.25);
    }

    const elbow = joint(shoulder, hand, [-facing, -1, k * 0.34], 0.302);
    elbow[1] = max(0.095, elbow[1]);

    oval(shoulder, 0.105, 0.118, 0.105, cloth);
    tube(shoulder, elbow, 0.111, 0.09, cloth);
    oval(elbow, 0.088, 0.092, 0.09, cloth);
    tube(elbow, hand, 0.073, 0.047, skin);
    tube(elbow, mix(elbow, hand, 0.65), 0.095, 0.077, cloth);
    tube(mix(elbow, hand, 0.59), mix(elbow, hand, 0.69), 0.081, 0.078, scarf);
    oval(hand, 0.061, 0.071, 0.059, skin);

    // Tombak 3D di tangan kanan untuk stand & elder (bergetar lentur di mode elder!)
    if ((isStand || isElder) && k === 1) {
      const tiltX = facing * (0.09 + (isElder ? 0.035 * tremorAmp * sin(f * 0.95) : 0.015 * sin(f * 0.14)));
      const spearDir = unit([tiltX, 1, 0.02]);
      const basePt = add(hand, mul(spearDir, -0.92));
      const midPt = add(hand, mul(spearDir, 0.14));
      const tipBase = add(hand, mul(spearDir, 0.7));
      const tipTop = add(hand, mul(spearDir, 0.92));
      // Batang tombak sedikit melentur saat bergetar/tertiup angin
      const flexMid = add(midPt, [facing * 0.022 * sin(f * (isElder ? 0.95 : 0.18)), 0, 0]);
      tube(basePt, flexMid, 0.018, 0.016, 0x5c3e29);
      tube(flexMid, tipBase, 0.016, 0.014, 0x6f4a31);
      // Panji kecil hijau-tosca dekat ujung tombak
      const flagTip: V = add(tipBase, [facing * -0.18, -0.1 + 0.03 * sin(f * 0.28), 0]);
      face(add(tipBase, [0, -0.02, 0]), add(tipBase, [0, -0.17, 0]), flagTip, scarf);
      // Mata tombak baja
      tube(tipBase, tipTop, 0.044, 0.002, 0xd8e3e2);
    }

    // Pedang Arab 3D di tangan kanan untuk charge3d
    if (isWorld && k === 1) {
      const angle = 0.78 + 0.16 * sin(f * 0.22);
      const dir: V = [facing * cos(angle), sin(angle), -0.05];
      const guard: V = [-facing * sin(angle), cos(angle), 0];
      const tip = (d: number): V => add(hand, mul(dir, d));
      tube(tip(-0.135), tip(0.096), 0.022, 0.02, 0x513124);
      oval(tip(-0.13), 0.031, 0.032, 0.03, gold);
      tube(
        add(tip(0.095), mul(guard, -0.095)),
        add(tip(0.095), mul(guard, 0.095)),
        0.019,
        0.019,
        gold
      );
      shape(tip(0.11), tip(0.68), [[0, 0], [0, 0.034], [0.82, 0.025], [1, 0]], 0xdbe7e5, 0.3, 4, 0, side);
    }
  }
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

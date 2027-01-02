import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  CHARACTER_PRESETS,
  CharacterConfig,
  CharacterProp,
} from "./characterPresets";

/**
 * CharacterRig.tsx — Sistem Rigging & Animasi Universal Karakter (Pose dunia dan kamera independen)
 * sesuai standar RIG_SPEC.md (Opsi A: Smooth CPU Depth-Buffered 3D + Phong Normal Smoothing).
 *
 * Fitur utama:
 * - Mendukung semua profil karakter dari `characterPresets.ts` (pria muda, pria sepuh,
 *   perempuan berkhimar/abaya, prajurit berhelm & zirah).
 * - Orientasi kanonik menghadap kamera (`+Z` = depan wajah/dada, `+X` = kiri karakter,
 *   `-X` = kanan karakter, `+Y` = atas) dengan default `facing: 'front_three_quarter'`
 *   (±16° serong ke kamera) atau `'front'` (0°).
 * - Fitur wajah stylized jelas: mata berkedip (sclera + iris + catchlight + kelopak),
 *   alis tebal berkarakter, hidung tegas, garis senyum/wibawa, & jenggot penuh.
 * - Kostum Perang Shiffin (`armor_chainmail`): jubah krem/pasir, pelindung dada & bahu
 *   kulit cokelat dengan tekstur zirah gelap prosedural, serta selendang merah bata 6 segmen.
 * - Tangan menggenggam gagang tombak/pedang dengan jari & ibu jari melingkari gagang,
 *   hierarki sendi bersarang penuh, walk/weight-shift cycle, phase delay kain 5 frame,
 *   dan micro-tremor tangan lansia (`Math.sin(frame * 0.9) * 1.4°`).
 */

export type CharacterRigMode =
  | "idle_spear"
  | "walk"
  | "receive_bowl"
  | "battle_topdown";
export type CharacterRigFacing =
  | "front"
  | "front_three_quarter"
  | "side"
  | "top";

export interface CharacterRigProps {
  preset?: CharacterConfig;
  mode: CharacterRigMode;
  walkPhase?: number;
  handTremor?: boolean;
  windStrength?: number;
  facing?: CharacterRigFacing;
  /** 1 = serong menghadap kanan layar, -1 = serong menghadap kiri layar */
  yawSign?: 1 | -1;
  headingDeg?: number;
  camera?: { azimuth: number; elevation: number };
  width?: number;
  height?: number;
  top?: number;
  left?: number;
  frameOverride?: number;
  scaleMul?: number;
  propOverride?: CharacterProp;
  showProp?: boolean;
  hasShield?: boolean;
  poseRole?: "ammar_receive" | "companion_offer";
}

type V = [number, number, number];
const { sin, cos, PI, min, max, abs, exp } = Math;

const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];
const mix = (a: V, b: V, t: number): V => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const len = (a: V) => Math.hypot(a[0], a[1], a[2]);
const unit = (a: V): V => {
  const l = len(a);
  return l > 1e-6 ? [a[0] / l, a[1] / l, a[2] / l] : [0, 1, 0];
};
const deg = (d: number) => (d * PI) / 180;

function hexToNum(hex: string | undefined, fallback: number): number {
  if (!hex) return fallback;
  const clean = hex.replace("#", "");
  const parsed = parseInt(clean, 16);
  return Number.isNaN(parsed) ? fallback : parsed;
}

function shadeHex(rgb: number, mulK: number): number {
  const r = min(255, max(0, Math.round(((rgb >> 16) & 255) * mulK)));
  const g = min(255, max(0, Math.round(((rgb >> 8) & 255) * mulK)));
  const b = min(255, max(0, Math.round((rgb & 255) * mulK)));
  return (r << 16) | (g << 8) | b;
}

type M3 = [
  number, number, number,
  number, number, number,
  number, number, number,
];

const m3Identity = (): M3 => [1, 0, 0, 0, 1, 0, 0, 0, 1];
const m3Mul = (a: M3, b: M3): M3 => [
  a[0] * b[0] + a[1] * b[3] + a[2] * b[6],
  a[0] * b[1] + a[1] * b[4] + a[2] * b[7],
  a[0] * b[2] + a[1] * b[5] + a[2] * b[8],
  a[3] * b[0] + a[4] * b[3] + a[5] * b[6],
  a[3] * b[1] + a[4] * b[4] + a[5] * b[7],
  a[3] * b[2] + a[4] * b[5] + a[5] * b[8],
  a[6] * b[0] + a[7] * b[3] + a[8] * b[6],
  a[6] * b[1] + a[7] * b[4] + a[8] * b[7],
  a[6] * b[2] + a[7] * b[5] + a[8] * b[8],
];
const m3Vec = (m: M3, v: V): V => [
  m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
  m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
  m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
];
const rotX = (a: number): M3 => {
  const c = cos(a), s = sin(a);
  return [1, 0, 0, 0, c, -s, 0, s, c];
};
const rotY = (a: number): M3 => {
  const c = cos(a), s = sin(a);
  return [c, 0, s, 0, 1, 0, -s, 0, c];
};
const rotZ = (a: number): M3 => {
  const c = cos(a), s = sin(a);
  return [c, -s, 0, s, c, 0, 0, 0, 1];
};
const rotXYZ = (rx: number, ry: number, rz: number): M3 =>
  m3Mul(rotY(ry), m3Mul(rotZ(rz), rotX(rx)));

interface Bone {
  o: V;
  m: M3;
}
const childBone = (parent: Bone, localPos: V, rx = 0, ry = 0, rz = 0): Bone => ({
  o: add(parent.o, m3Vec(parent.m, localPos)),
  m: m3Mul(parent.m, rotXYZ(rx, ry, rz)),
});
const bonePt = (b: Bone, local: V): V => add(b.o, m3Vec(b.m, local));

function sampleCatmullRom(pts: V[], samplesPerSeg: number): V[] {
  const out: V[] = [];
  const n = pts.length;
  if (n < 2) return pts;
  const get = (i: number) => pts[max(0, min(n - 1, i))];
  for (let i = 0; i < n - 1; i++) {
    const p0 = get(i - 1);
    const p1 = get(i);
    const p2 = get(i + 1);
    const p3 = get(i + 2);
    const count = i === n - 2 ? samplesPerSeg + 1 : samplesPerSeg;
    for (let s = 0; s < count; s++) {
      const t = s / samplesPerSeg;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push([
        0.5 *
          (2 * p1[0] +
            (-p0[0] + p2[0]) * t +
            (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
            (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 *
          (2 * p1[1] +
            (-p0[1] + p2[1]) * t +
            (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
            (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
        0.5 *
          (2 * p1[2] +
            (-p0[2] + p2[2]) * t +
            (2 * p0[2] - 5 * p1[2] + 4 * p2[2] - p3[2]) * t2 +
            (-p0[2] + 3 * p1[2] - 3 * p2[2] + p3[2]) * t3),
      ]);
    }
  }
  return out;
}

interface MaterialOpts {
  shininess?: number;
  specStrength?: number;
  rimStrength?: number;
  ambientLift?: number;
  pattern?: "none" | "chainmail" | "leather";
}

function renderCharacterRig(
  pixels: Uint8ClampedArray,
  w: number,
  h: number,
  frame: number,
  fps: number,
  opts: {
    headroom?: number;
    cast?: CanvasRenderingContext2D;
    preset: CharacterConfig;
    mode: CharacterRigMode;
    walkPhase?: number;
    handTremor: boolean;
    windStrength: number;
    facing: CharacterRigFacing;
    yawSign: 1 | -1;
    headingDeg?: number;
    camera?: CharacterRigProps["camera"];
    scaleMul: number;
    propOverride?: CharacterProp;
    showProp: boolean;
    hasShield: boolean;
    poseRole?: "ammar_receive" | "companion_offer";
  }
) {
  const {
    preset,
    mode,
    handTremor,
    windStrength,
    facing,
    yawSign,
    headingDeg, camera,
    scaleMul,
    propOverride,
    showProp,
    hasShield,
    poseRole,
  } = opts;

  const rgba = new Uint32Array(pixels.buffer, pixels.byteOffset, w * h);
  rgba.fill(0);
  const depth = new Float32Array(w * h);
  depth.fill(-1e9);

  // ── Palet dari CharacterConfig ──
  const skinCol = hexToNum(preset.skinTone, 0xbd845c);
  const skinWarm = shadeHex(skinCol, 0.87);
  const skinShadow = shadeHex(skinCol, 0.72);
  const robeCol = hexToNum(preset.robeColor, 0xe5d2b0);
  const robeInner = shadeHex(robeCol, 0.88);
  const hwCol = hexToNum(preset.headwearColor, 0xf2e6cf);
  const hwShade = shadeHex(hwCol, 0.88);
  const hwAccent = hexToNum(preset.headwearAccentColor, 0xa33d2c);
  const shawlCol = hexToNum(preset.shawlColor, 0xa33d2c);
  const shawlDark = shadeHex(shawlCol, 0.78);
  const armorCol = hexToNum(preset.armorColor, 0x3b4047);
  const leatherCol = hexToNum(preset.leatherColor, 0x6b4228);
  const leatherDark = shadeHex(leatherCol, 0.78);
  const goldCol = 0xd6a44e;
  const woodCol = 0x5c3a23;
  const steelCol = 0xdbe5e6;
  const steelDark = 0x9aa8aa;

  const isElderly = preset.ageGroup === "elderly";
  const beardCol =
    preset.beardStyle === "long_white" || preset.beardStyle === "full_white"
      ? 0xe2e0da
      : 0x261c18;
  const beardShade =
    preset.beardStyle === "long_white" || preset.beardStyle === "full_white"
      ? 0xc8c6bf
      : 0x1b1411;
  const browCol = isElderly ? 0xd2d0c9 : 0x241a16;

  // ── Proyeksi kamera (+Z menghadap kamera) ──
  const pad = opts.headroom ?? 0;
  const charScale = ((h - pad) / 2.28) * scaleMul * preset.scale;
  const legacyYaw =
    facing === "front"
      ? 0
      : facing === "front_three_quarter"
        ? yawSign * deg(16)
        : facing === "side"
          ? yawSign * deg(72)
          : 0;
  const bodyYaw = (headingDeg === undefined ? legacyYaw : deg(headingDeg)) - deg(camera?.azimuth ?? 0);
  const viewPitch = camera ? deg(camera.elevation) : facing === "top" ? 1.12 : deg(6.5);

  const cosY = cos(bodyYaw);
  const sinY = sin(bodyYaw);
  const cosP = cos(viewPitch);
  const sinP = sin(viewPitch);

  const keyLight = unit([-0.45, 0.75, 0.65]);
  const fillLight = unit([0.58, 0.22, 0.52]);
  const viewDir: V = [0, 0.08, 1];

  const centerX = w * 0.5;
  const groundY = pad + (h - pad) * (facing === "top" ? 0.52 : viewPitch > deg(45) ? 0.67 : 0.89);

  function toView(p: V): V {
    const py = p[1] - (facing === "top" ? 0.9 : 0);
    // Rotate character around Y so +Z points toward camera / front_three_quarter
    const x1 = p[0] * cosY + p[2] * sinY;
    const z1 = -p[0] * sinY + p[2] * cosY;
    const y2 = py * cosP - z1 * sinP;
    const z2 = py * sinP + z1 * cosP;
    return [x1, y2, z2];
  }

  function project(p: V): V {
    const v = toView(p);
    const persp = 1 / (1 - v[2] * 0.095);
    return [centerX + v[0] * charScale * persp, groundY - v[1] * charScale * persp, v[2]];
  }

  function transformNormal(n: V): V {
    const x1 = n[0] * cosY + n[2] * sinY;
    const z1 = -n[0] * sinY + n[2] * cosY;
    const y2 = n[1] * cosP - z1 * sinP;
    const z2 = n[1] * sinP + z1 * cosP;
    return unit([x1, y2, z2]);
  }

  function drawTriSmooth(
    a: V, na: V,
    b: V, nb: V,
    c: V, nc: V,
    baseRgb: number,
    mat: MaterialOpts = {}
  ) {
    const pa = project(a);
    const pb = project(b);
    const pc = project(c);

    const bx = pb[0] - pa[0];
    const by = pb[1] - pa[1];
    const cx = pc[0] - pa[0];
    const cy = pc[1] - pa[1];
    const det = bx * cy - by * cx;
    if (abs(det) < 0.002) return;

    const invDet = 1 / det;
    const minX = max(0, Math.ceil(min(pa[0], pb[0], pc[0])));
    const maxX = min(w - 1, Math.floor(max(pa[0], pb[0], pc[0])));
    const minY = max(0, Math.ceil(min(pa[1], pb[1], pc[1])));
    const maxY = min(h - 1, Math.floor(max(pa[1], pb[1], pc[1])));
    if (minX > maxX || minY > maxY) return;

    const tna = transformNormal(na);
    const tnb = transformNormal(nb);
    const tnc = transformNormal(nc);

    const br = (baseRgb >> 16) & 255;
    const bg = (baseRgb >> 8) & 255;
    const bb = baseRgb & 255;

    const amb = mat.ambientLift ?? 0.44;
    const specPow = mat.shininess ?? 18;
    const specStr = mat.specStrength ?? 0.06;
    const rimStr = mat.rimStrength ?? 0.14;
    const pattern = mat.pattern ?? "none";

    const za = pa[2];
    const dzb = pb[2] - za;
    const dzc = pc[2] - za;

    for (let y = minY; y <= maxY; y++) {
      const dy = y - pa[1];
      const rowOff = y * w;
      for (let x = minX; x <= maxX; x++) {
        const dx = x - pa[0];
        const u = (dx * cy - dy * cx) * invDet;
        const v = (dy * bx - dx * by) * invDet;
        if (u < -0.005 || v < -0.005 || u + v > 1.005) continue;

        const z = za + dzb * u + dzc * v;
        const idx = rowOff + x;
        if (z <= depth[idx]) continue;
        depth[idx] = z;

        const w0 = 1 - u - v;
        let nx = tna[0] * w0 + tnb[0] * u + tnc[0] * v;
        let ny = tna[1] * w0 + tnb[1] * u + tnc[1] * v;
        let nz = tna[2] * w0 + tnb[2] * u + tnc[2] * v;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl;
        ny /= nl;
        nz /= nl;

        let texMod = 1.0;
        if (pattern === "chainmail") {
          const wx = a[0] * w0 + b[0] * u + c[0] * v;
          const wy = a[1] * w0 + b[1] * u + c[1] * v;
          const wz = a[2] * w0 + b[2] * u + c[2] * v;
          const ring =
            sin((wx + wz) * 145) * sin(wy * 165) +
            0.4 * cos((wx - wz) * 210);
          texMod = 0.86 + 0.16 * ring;
        } else if (pattern === "leather") {
          const wx = a[0] * w0 + b[0] * u + c[0] * v;
          const wy = a[1] * w0 + b[1] * u + c[1] * v;
          texMod = 0.94 + 0.06 * sin(wx * 90 + wy * 70);
        }

        const hemi = 0.5 + 0.5 * ny;
        const diffKey = max(0, nx * keyLight[0] + ny * keyLight[1] + nz * keyLight[2]);
        const diffFill = max(0, nx * fillLight[0] + ny * fillLight[1] + nz * fillLight[2]);
        const ndv = max(0, min(1, nx * viewDir[0] + ny * viewDir[1] + nz * viewDir[2]));
        const rim = Math.pow(max(0, 1 - ndv), 2.4) * rimStr;

        let spec = 0;
        if (specStr > 0.001) {
          const hx = keyLight[0] + viewDir[0];
          const hy = keyLight[1] + viewDir[1];
          const hz = keyLight[2] + viewDir[2];
          const hl = Math.hypot(hx, hy, hz) || 1;
          const ndh = max(0, min(1, (nx * hx + ny * hy + nz * hz) / hl));
          spec = Math.pow(ndh, specPow) * specStr;
        }

        const warmBounce = (1 - hemi) * 0.05;
        const lum = (amb + hemi * 0.14 + diffKey * 0.48 + diffFill * 0.12 + rim + spec) * texMod;

        const rCol = min(255, max(0, Math.round(br * (lum + warmBounce))));
        const gCol = min(255, max(0, Math.round(bg * (lum + warmBounce * 0.5))));
        const bCol = min(255, max(0, Math.round(bb * (lum + rim * 0.35))));

        rgba[idx] = (255 << 24) | (bCol << 16) | (gCol << 8) | rCol;
      }
    }
  }

  function drawGroundShadow(cx: number, cy: number, rx: number, ry: number, alpha: number) {
    if (facing === "top") return;
    const minY = max(0, Math.floor(cy - ry));
    const maxY = min(h - 1, Math.ceil(cy + ry));
    const minX = max(0, Math.floor(cx - rx));
    const maxX = min(w - 1, Math.ceil(cx + rx));
    for (let y = minY; y <= maxY; y++) {
      const dy = (y - cy) / ry;
      const rowOff = y * w;
      for (let x = minX; x <= maxX; x++) {
        const dx = (x - cx) / rx;
        const d2 = dx * dx + dy * dy;
        if (d2 >= 1) continue;
        const idx = rowOff + x;
        if (depth[idx] > -1e8) continue;
        const falloff = (1 - d2) * (1 - d2);
        const a = Math.round(255 * falloff * alpha);
        const prevA = rgba[idx] >>> 24;
        if (a <= prevA) continue;
        rgba[idx] = (a << 24) | (0x1c << 16) | (0x24 << 8) | 0x35;
      }
    }
  }

  function smoothEllipsoid(
    center: V,
    rx: number,
    ry: number,
    rz: number,
    color: number,
    basis: M3 = m3Identity(),
    nSeg = 24,
    nRing = 12,
    mat: MaterialOpts = {}
  ) {
    const verts: V[][] = [];
    const norms: V[][] = [];
    for (let r = 0; r <= nRing; r++) {
      const phi = (PI * r) / nRing - PI * 0.5;
      const cp = cos(phi);
      const sp = sin(phi);
      const rowV: V[] = [];
      const rowN: V[] = [];
      for (let i = 0; i <= nSeg; i++) {
        const th = (2 * PI * i) / nSeg;
        const ct = cos(th);
        const st = sin(th);
        const localP: V = [rx * cp * ct, ry * sp, rz * cp * st];
        const localN = unit([(cp * ct) / rx, sp / ry, (cp * st) / rz]);
        rowV.push(add(center, m3Vec(basis, localP)));
        rowN.push(unit(m3Vec(basis, localN)));
      }
      verts.push(rowV);
      norms.push(rowN);
    }
    for (let r = 0; r < nRing; r++) {
      for (let i = 0; i < nSeg; i++) {
        drawTriSmooth(
          verts[r][i], norms[r][i],
          verts[r][i + 1], norms[r][i + 1],
          verts[r + 1][i + 1], norms[r + 1][i + 1],
          color, mat
        );
        drawTriSmooth(
          verts[r][i], norms[r][i],
          verts[r + 1][i + 1], norms[r + 1][i + 1],
          verts[r + 1][i], norms[r + 1][i],
          color, mat
        );
      }
    }
  }

  function smoothCapsule(
    a: V,
    b: V,
    rA: number,
    rB: number,
    color: number,
    nSeg = 24,
    aspectZ = 1,
    mat: MaterialOpts = {},
    caps = true
  ) {
    const axisRaw = sub(b, a);
    const L = len(axisRaw);
    if (L < 1e-5) {
      smoothEllipsoid(a, rA, rA, rA * aspectZ, color, m3Identity(), 18, 10, mat);
      return;
    }
    const axis = mul(axisRaw, 1 / L);
    const ref: V = abs(dot(axis, [0, 0, 1])) > 0.96 ? [1, 0, 0] : [0, 0, 1];
    const u = unit(cross(axis, ref));
    const v = cross(axis, u);

    const ringCount = 5;
    const ringsV: V[][] = [];
    const ringsN: V[][] = [];
    for (let k = 0; k <= ringCount; k++) {
      const t = k / ringCount;
      const rad = rA + (rB - rA) * t;
      const mid = mix(a, b, t);
      const rowV: V[] = [];
      const rowN: V[] = [];
      for (let i = 0; i <= nSeg; i++) {
        const th = (2 * PI * i) / nSeg;
        const ct = cos(th);
        const st = sin(th);
        rowV.push(add(mid, add(mul(u, rad * ct), mul(v, rad * aspectZ * st))));
        const slope = (rA - rB) / L;
        rowN.push(unit(add(add(mul(u, ct), mul(v, st / aspectZ)), mul(axis, slope))));
      }
      ringsV.push(rowV);
      ringsN.push(rowN);
    }
    for (let k = 0; k < ringCount; k++) {
      for (let i = 0; i < nSeg; i++) {
        drawTriSmooth(
          ringsV[k][i], ringsN[k][i],
          ringsV[k][i + 1], ringsN[k][i + 1],
          ringsV[k + 1][i + 1], ringsN[k + 1][i + 1],
          color, mat
        );
        drawTriSmooth(
          ringsV[k][i], ringsN[k][i],
          ringsV[k + 1][i + 1], ringsN[k + 1][i + 1],
          ringsV[k + 1][i], ringsN[k + 1][i],
          color, mat
        );
      }
    }

    if (caps) {
      const capBasis: M3 = [
        u[0], axis[0], v[0],
        u[1], axis[1], v[1],
        u[2], axis[2], v[2],
      ];
      smoothEllipsoid(a, rA, rA * 0.92, rA * aspectZ, color, capBasis, 16, 8, mat);
      smoothEllipsoid(b, rB, rB * 0.92, rB * aspectZ, color, capBasis, 16, 8, mat);
    }
  }

  function smoothLathe(
    origin: V,
    basis: M3,
    profile: Array<{ y: number; r: number; zRatio?: number }>,
    color: number,
    nSeg = 28,
    pleatAmp = 0,
    pleatFreq = 7,
    mat: MaterialOpts = {},
    warpFn?: (localP: V, t: number, th: number) => V
  ) {
    const m = profile.length;
    const gridV: V[][] = [];
    for (let j = 0; j < m; j++) {
      const { y, r, zRatio = 1.0 } = profile[j];
      const t = j / max(1, m - 1);
      const row: V[] = [];
      for (let i = 0; i <= nSeg; i++) {
        const th = (2 * PI * i) / nSeg;
        const pleat = 1 + pleatAmp * sin(th * pleatFreq + t * 0.8);
        const rad = r * pleat;
        // X is lateral width (wider shoulders), Z is front-back depth
        let lp: V = [rad * cos(th), y, rad * zRatio * sin(th)];
        if (warpFn) lp = warpFn(lp, t, th);
        row.push(add(origin, m3Vec(basis, lp)));
      }
      gridV.push(row);
    }

    const gridN: V[][] = [];
    for (let j = 0; j < m; j++) {
      const rowN: V[] = [];
      const jPrev = max(0, j - 1);
      const jNext = min(m - 1, j + 1);
      for (let i = 0; i <= nSeg; i++) {
        const iPrev = (i - 1 + nSeg) % nSeg;
        const iNext = (i + 1) % nSeg;
        const tangU = sub(gridV[j][iNext], gridV[j][iPrev]);
        const tangV = sub(gridV[jNext][i], gridV[jPrev][i]);
        let n = cross(tangV, tangU);
        if (len(n) < 1e-6) n = [0, 1, 0];
        rowN.push(unit(n));
      }
      gridN.push(rowN);
    }

    for (let j = 0; j < m - 1; j++) {
      for (let i = 0; i < nSeg; i++) {
        drawTriSmooth(
          gridV[j][i], gridN[j][i],
          gridV[j][i + 1], gridN[j][i + 1],
          gridV[j + 1][i + 1], gridN[j + 1][i + 1],
          color, mat
        );
        drawTriSmooth(
          gridV[j][i], gridN[j][i],
          gridV[j + 1][i + 1], gridN[j + 1][i + 1],
          gridV[j + 1][i], gridN[j + 1][i],
          color, mat
        );
      }
    }
  }

  function smoothRibbon(
    controlPts: V[],
    widths: number[],
    thickness: number,
    color: number,
    sideAxis: V = [1, 0, 0],
    mat: MaterialOpts = {}
  ) {
    const samples = sampleCatmullRom(controlPts, 4);
    const nS = samples.length;
    const nCross = 10;
    const ringsV: V[][] = [];
    const ringsN: V[][] = [];

    for (let s = 0; s < nS; s++) {
      const t = s / max(1, nS - 1);
      const p = samples[s];
      const prev = samples[max(0, s - 1)];
      const next = samples[min(nS - 1, s + 1)];
      const tang = unit(sub(next, prev));
      const wIdx = t * (widths.length - 1);
      const wi = Math.floor(wIdx);
      const wf = wIdx - wi;
      const w0 = widths[min(widths.length - 1, wi)];
      const w1 = widths[min(widths.length - 1, wi + 1)];
      const halfW = (w0 + (w1 - w0) * wf) * 0.5;
      const halfT = thickness * 0.5;

      const sRef = abs(dot(tang, sideAxis)) > 0.94 ? ([0, 0, 1] as V) : sideAxis;
      const across = unit(cross(tang, sRef));
      const normal = unit(cross(across, tang));

      const rowV: V[] = [];
      const rowN: V[] = [];
      for (let i = 0; i <= nCross; i++) {
        const th = (2 * PI * i) / nCross;
        const ct = cos(th);
        const st = sin(th);
        rowV.push(add(p, add(mul(across, halfW * ct), mul(normal, halfT * st))));
        rowN.push(unit(add(mul(across, ct / halfW), mul(normal, st / halfT))));
      }
      ringsV.push(rowV);
      ringsN.push(rowN);
    }

    for (let s = 0; s < nS - 1; s++) {
      for (let i = 0; i < nCross; i++) {
        drawTriSmooth(
          ringsV[s][i], ringsN[s][i],
          ringsV[s][i + 1], ringsN[s][i + 1],
          ringsV[s + 1][i + 1], ringsN[s + 1][i + 1],
          color, mat
        );
        drawTriSmooth(
          ringsV[s][i], ringsN[s][i],
          ringsV[s + 1][i + 1], ringsN[s + 1][i + 1],
          ringsV[s + 1][i], ringsN[s + 1][i],
          color, mat
        );
      }
    }
  }

  // ── Animasi Berbasis Frame Remotion (Langkah, Lutut, Tumit, Kain & Tremor) ──
  const isWalk = mode === "walk";
  const isReceive = mode === "receive_bowl";
  const isBattle = mode === "battle_topdown";
  const isIdleSpear = mode === "idle_spear";

  const elder = preset.id === "ammar_elderly";
  const planted = isReceive || isIdleSpear;
  const step = isBattle ? min(frame / 32, 1) : frame / (elder ? 30 : 23);
  const wPhase = opts.walkPhase ?? (planted ? 0 : step * PI);
  const breath = sin(frame * 0.075);
  const windAmp = (0.95 + 0.45 * sin(frame * 0.055)) * windStrength;
  // Foot targets in local metres. During stance the sole moves back at root speed.
  const reach = isBattle ? 0.085 : elder ? 0.105 : 0.136;
  const pelvisBob = planted ? 0 : -0.012 * cos(2 * wPhase);
  const pelvisYaw = sin(wPhase) * deg(2);
  const spineForwardRad = deg(preset.spinePitch + (isBattle ? (elder ? 2 : 8) : 0));
  const breathPitch = breath * deg(1.8);
  const nodT = isIdleSpear
    ? interpolate(frame, [235, 290, 345], [0, 1, 0.3], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;
  const headNod = deg(isReceive ? 14 : 3) + nodT * deg(7) + sin(frame * 0.04) * deg(2.0);
  const headTurn = sin(frame * 0.032) * deg(4.5);

  // Micro-tremor khusus usia >90 thn di Wrist & Forearm
  const tremorFade =
    handTremor && isIdleSpear
      ? spring({
          frame: max(0, frame - 150),
          fps,
          config: { damping: 16, stiffness: 85 },
        })
      : handTremor
        ? 1
        : 0;
  const tremorDeg = tremorFade * sin(frame * 0.9) * 1.4;
  const tremorRad = deg(tremorDeg);
  const tremorShift = tremorFade * sin(frame * 0.9) * 0.011;

  // ── 1. Hierarki Sendi Wajib Bersarang (Parent -> Child, +Z = depan) ──
  const Pelvis: Bone = {
    o: [0, (elder ? 0.878 : 0.884) + pelvisBob, 0],
    m: rotXYZ(0, pelvisYaw, 0),
  };

  const Spine_Lower = childBone(Pelvis, [0, 0.14, 0], spineForwardRad * 0.48, 0, 0);
  const Spine_Upper = childBone(
    Spine_Lower,
    [0, 0.25, 0],
    spineForwardRad * 0.52 + breathPitch,
    sin(wPhase) * deg(2.5),
    0
  );
  const Neck = childBone(Spine_Upper, [0, 0.20, 0.01], -spineForwardRad * 0.52, 0, 0);
  const Head = childBone(Neck, [0, 0.145, 0], headNod, headTurn, 0);

  // Solve the knee from the planted ankle and hip (two rigid links).
  const PelvisG = Pelvis, SpineLoG = Spine_Lower, SpineUpG = Spine_Upper;
  const NeckG = Neck, HeadG = Head;
  const legAt = (side: number) => {
    const phase = ((wPhase / PI + (side < 0 ? 1 : 0)) % 2 + 2) % 2;
    const u = max(0, phase - 1);
    const lift = planted ? 0 : (elder ? 0.047 : 0.066) * sin(PI * u) ** 2;
    const z = planted ? side * 0.045 : reach * (phase <= 1 ? 1 - 2 * phase : -cos(PI * u));
    const hip = childBone(Pelvis, [side * 0.115, -0.02, 0]);
    const ankle: Bone = { o: [side * 0.115, 0.098 + lift, z], m: m3Identity() };
    const delta = sub(ankle.o, hip.o);
    const dist = Math.hypot(...delta);
    const along = (0.40 ** 2 - 0.39 ** 2 + dist ** 2) / (2 * dist);
    const bend = Math.sqrt(max(0, 0.40 ** 2 - along ** 2));
    const forward = unit(cross([ -1, 0, 0 ], delta));
    const knee: Bone = { o: add(add(hip.o, mul(delta, along / dist)), mul(forward, bend)), m: m3Identity() };
    const toe = childBone(ankle, [0, -0.062, 0.10]);
    return { hip, knee, ankle, toe, lift };
  };
  const legLG = legAt(1), legRG = legAt(-1);
  const pShadow = project([0, 0, 0]);
  drawGroundShadow(pShadow[0], pShadow[1], charScale * 0.48, charScale * (0.09 + abs(sinP) * 0.23), 0.27);
  for (const leg of [legLG, legRG]) {
    for (let i = 0; i <= 8; i++) {
      const q = project([leg.ankle.o[0], 0, leg.ankle.o[2] - 0.08 + i * 0.032]);
      drawGroundShadow(q[0], q[1], charScale * 0.105, charScale * (0.036 + abs(sinP) * 0.075), 0.78 * exp(-leg.lift * 23));
    }
  }

  // ── 2. Kaki & Sandal Kulit ──
  const drawLegMesh = (leg: typeof legLG) => {
    smoothCapsule(leg.hip.o, leg.knee.o, 0.102, 0.080, robeCol, 24, 1.0);
    smoothEllipsoid(leg.knee.o, 0.082, 0.084, 0.082, robeCol, m3Identity(), 20, 10);
    const cuffPt = mix(leg.knee.o, leg.ankle.o, 0.68);
    smoothCapsule(leg.knee.o, cuffPt, 0.084, 0.064, robeCol, 24, 1.0);
    smoothCapsule(
      mix(leg.knee.o, leg.ankle.o, 0.64),
      mix(leg.knee.o, leg.ankle.o, 0.72),
      0.068,
      0.068,
      shawlCol,
      24,
      1.0
    );
    smoothCapsule(cuffPt, leg.ankle.o, 0.054, 0.042, skinWarm, 20, 1.0);
    smoothEllipsoid(leg.ankle.o, 0.046, 0.044, 0.046, skinCol, m3Identity(), 18, 9);

    // Sandal menghadap +Z (depan)
    // Two overlapping leather soles tangent to the same floor plane.
    for (const z of [0.008, 0.090]) {
      smoothEllipsoid(bonePt(leg.ankle, [0, -0.075, z]), 0.062, 0.023, 0.113, 0x3e2518, m3Identity(), 24, 12);
    }
    smoothEllipsoid(bonePt(leg.ankle,[0,-0.044,0.052]),0.054,0.037,0.128,skinCol,m3Identity(),22,10);
    smoothCapsule(
      bonePt(leg.ankle, [0, -0.022, -0.02]),
      bonePt(leg.toe, [0, 0.026, 0.03]),
      0.042,
      0.032,
      skinCol,
      20,
      1.2
    );
    smoothCapsule(
      bonePt(leg.ankle, [-0.05, -0.014, 0.035]),
      bonePt(leg.ankle, [0.05, -0.014, 0.035]),
      0.015,
      0.015,
      0x5a3420,
      14
    );
  };
  drawLegMesh(legRG);
  drawLegMesh(legLG);

  // ── 3. Jubah Krem/Pasir + Robe_Hem Dinamis Mengikuti Posisi Paha ──
  const shScale = preset.shoulderScale;
  const lFwdZ = legLG.ankle.o[2] * 2;
  const rFwdZ = legRG.ankle.o[2] * 2;
  smoothLathe(
    PelvisG.o,
    SpineLoG.m,
    [
      { y: -0.34, r: 0.258, zRatio: 0.84 },
      { y: -0.24, r: 0.236, zRatio: 0.82 },
      { y: -0.14, r: 0.210, zRatio: 0.80 },
      { y: -0.02, r: 0.192, zRatio: 0.78 },
      { y: 0.10, r: 0.184, zRatio: 0.78 },
      { y: 0.24, r: 0.205 * shScale, zRatio: 0.76 },
      { y: 0.40, r: 0.232 * shScale, zRatio: 0.75 },
      { y: 0.50, r: 0.186 * shScale, zRatio: 0.78 },
      { y: 0.56, r: 0.118, zRatio: 0.92 },
    ],
    robeCol,
    30,
    0.04,
    8,
    { rimStrength: 0.16, ambientLift: 0.46 },
    (lp, t) => {
      const hemInfluence = max(0, 1 - t * 2.1);
      const thighPush = lp[0] > 0 ? lFwdZ : rFwdZ;
      const swayX = windAmp * 0.024 * sin(frame * 0.11 - t * 3.0);
      return [
        lp[0] * (1 + hemInfluence * 0.07) + hemInfluence * swayX,
        lp[1],
        lp[2] + hemInfluence * (thighPush * 0.115 + (elder ? 0.17 : 0.06)),
      ];
    }
  );

  // ── 4. Kostum Perang Shiffin: Zirah Gelap + Pelindung Dada & Bahu Kulit Cokelat ──
  if (preset.outfit === "armor_chainmail" || preset.outfit === "soldier_light") {
    // Lapisan zirah chainmail gelap bertekstur di dada & perut (tanpa tembus jubah)
    smoothLathe(
      bonePt(SpineLoG,[0,0,elder ? 0.022 : 0]),
      rotXYZ(spineForwardRad * 0.57, pelvisYaw, 0),
      [
        { y: -0.02, r: 0.212, zRatio: 0.85 },
        { y: 0.09, r: 0.208, zRatio: 0.86 },
        { y: 0.21, r: 0.228 * shScale, zRatio: 0.84 },
        { y: 0.34, r: 0.236 * shScale, zRatio: 0.83 },
        { y: 0.43, r: 0.188 * shScale, zRatio: 0.86 },
      ],
      armorCol,
      28,
      0,
      1,
      { shininess: 34, specStrength: 0.26, rimStrength: 0.18, pattern: "chainmail" }
    );

    // Pelindung dada kulit cokelat (cuirass) menonjol bersih di depan zirah
    smoothEllipsoid(
      bonePt(SpineUpG, [0, 0.03, 0.125]),
      0.162 * shScale,
      0.155,
      0.088,
      leatherCol,
      SpineUpG.m,
      26,
      12,
      { shininess: 24, specStrength: 0.16, pattern: "leather" }
    );
    // Tali bahu & harness kulit cokelat L/R + paku kuningan
    for (const s of [-1, 1]) {
      smoothCapsule(
        bonePt(SpineUpG, [s * 0.115 * shScale, 0.165, 0.075]),
        bonePt(SpineUpG, [s * 0.088 * shScale, -0.08, 0.175]),
        0.028,
        0.026,
        leatherDark,
        16,
        0.65,
        { shininess: 20, specStrength: 0.12, pattern: "leather" }
      );
      smoothEllipsoid(
        bonePt(SpineUpG, [s * 0.098 * shScale, 0.085, 0.195]),
        0.019,
        0.019,
        0.012,
        goldCol,
        SpineUpG.m,
        12,
        6,
        { shininess: 52, specStrength: 0.48 }
      );
    }
  }

  // Sabuk kulit cokelat + gesper kuningan tengah
  smoothLathe(
    SpineLoG.o,
    SpineLoG.m,
    [
      { y: -0.052, r: 0.194, zRatio: 0.80 },
      { y: -0.025, r: 0.200, zRatio: 0.80 },
      { y: 0.01, r: 0.199, zRatio: 0.80 },
      { y: 0.035, r: 0.194, zRatio: 0.80 },
    ],
    leatherCol,
    28,
    0,
    1,
    { shininess: 22, specStrength: 0.12, pattern: "leather" }
  );
  // Gesper kuningan depan (+Z)
  smoothEllipsoid(
    bonePt(SpineLoG, [0, -0.01, 0.162]),
    0.042,
    0.038,
    0.018,
    goldCol,
    SpineLoG.m,
    16,
    8,
    { shininess: 48, specStrength: 0.44 }
  );

  // Leher kulit
  smoothCapsule(
    bonePt(NeckG, [0, -0.05, 0]),
    bonePt(HeadG, [0, -0.045, 0]),
    0.088,
    0.082,
    skinCol,
    24,
    1.0
  );

  // ── 5. Selendang Merah Bata 6 Segmen (Shawl_1..6 dengan Phase Delay 5 Frame) ──
  if (preset.shawlColor) {
    // Kerah selendang di bahu
    smoothLathe(
      SpineUpG.o,
      SpineUpG.m,
      [
        { y: 0.06, r: 0.236 * shScale, zRatio: 0.78 },
        { y: 0.12, r: 0.224 * shScale, zRatio: 0.78 },
        { y: 0.17, r: 0.178 * shScale, zRatio: 0.82 },
        { y: 0.195, r: 0.134, zRatio: 0.90 },
      ],
      shawlCol,
      28,
      0.025,
      6,
      { rimStrength: 0.18, ambientLift: 0.42 }
    );

    // Selendang menyilang dada depan (+Z) dari bahu kiri ke pinggul kanan
    smoothRibbon(
      [
        bonePt(SpineUpG, [0.175 * shScale, 0.145, 0.095]),
        bonePt(SpineUpG, [0.075 * shScale, 0.045, 0.218]),
        bonePt(SpineUpG, [-0.065 * shScale, -0.085, 0.222]),
        bonePt(SpineLoG, [-0.175 * shScale, -0.015, 0.135]),
      ],
      [0.095, 0.105, 0.095, 0.08],
      0.032,
      shawlCol,
      [0, 0, 1],
      { rimStrength: 0.18 }
    );

    // Juntai selendang berkibar di sisi bahu kiri (+X) dengan 6 segmen berantai (phase delay 5 frame!)
    const shawlPts: V[] = [];
    shawlPts.push(bonePt(SpineUpG, [0.195 * shScale, 0.135, -0.04]));
    for (let s = 1; s <= 6; s++) {
      const delayedF = frame - s * 5;
      const waveX =
        windAmp * (0.042 + s * 0.022) * (0.55 + 0.45 * sin(delayedF * 0.125)) +
        windAmp * 0.022 * cos(delayedF * 0.08 + s);
      const waveZ = windAmp * 0.036 * sin(delayedF * 0.10 + s * 0.7);
      const pt = bonePt(SpineUpG, [
        0.215 * shScale + s * 0.048 + waveX,
        0.12 - s * 0.108,
        -0.06 - s * 0.038 + waveZ,
      ]);
      pt[1] = max(0.06, pt[1]);
      shawlPts.push(pt);
    }
    smoothRibbon(
      shawlPts,
      [0.125, 0.128, 0.122, 0.112, 0.102, 0.09, 0.072],
      0.026,
      shawlCol,
      [0, 0, 1],
      { rimStrength: 0.2 }
    );
  }

  // ── 6. Kepala, Wajah Stylized Jelas & Jenggot Putih Penuh ──
  // Kepala dasar
  smoothEllipsoid(
    bonePt(HeadG, [0, 0.045, 0.01]),
    0.132,
    0.172,
    0.136,
    skinCol,
    HeadG.m,
    28,
    14,
    { shininess: 14, specStrength: 0.06 }
  );

  // Hidung tegas (batang hidung + ujung hidung membulat di +Z)
  smoothCapsule(
    bonePt(HeadG, [0, 0.074, 0.132]),
    bonePt(HeadG, [0, 0.024, 0.158]),
    0.013,
    0.018,
    skinWarm,
    16,
    0.95
  );
  smoothEllipsoid(
    bonePt(HeadG, [0, 0.020, 0.156]),
    0.021,
    0.017,
    0.019,
    skinCol,
    HeadG.m,
    16,
    8
  );

  // Garis senyum / wibawa & bibir tenang
  for (const s of [-1, 1]) {
    smoothCapsule(
      bonePt(HeadG, [s * 0.026, 0.018, 0.138]),
      bonePt(HeadG, [s * 0.048, -0.012, 0.126]),
      0.0055,
      0.0045,
      skinShadow,
      10
    );
  }
  smoothCapsule(
    bonePt(HeadG, [-0.024, -0.016, 0.136]),
    bonePt(HeadG, [0.024, -0.016, 0.136]),
    0.008,
    0.008,
    0x8d523d,
    12
  );

  // Mata stylized berkedip + alis tebal + pelipis & telinga
  const blinkPhase = frame % 150;
  const blink = sin(
    PI *
      interpolate(blinkPhase, [126, 133, 140], [0, 1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
  );
  for (const s of [-1, 1]) {
    // Telinga
    smoothEllipsoid(
      bonePt(HeadG, [s * 0.130, 0.042, -0.005]),
      0.020,
      0.038,
      0.024,
      skinWarm,
      HeadG.m,
      14,
      8
    );
    // Rambut pelipis halus
    if (isElderly) {
      smoothEllipsoid(
        bonePt(HeadG, [s * 0.114, 0.070, 0.018]),
        0.022,
        0.044,
        0.036,
        0xcbc9c2,
        HeadG.m,
        14,
        8
      );
    }

    // Sclera putih mata
    const eyeH = max(0.003, 0.016 * (1 - blink * 0.88));
    smoothEllipsoid(
      bonePt(HeadG, [s * 0.048, 0.062, 0.122]),
      0.023,
      eyeH,
      0.012,
      0xfaf5eb,
      HeadG.m,
      16,
      8,
      { ambientLift: 0.72 }
    );
    if (blink < 0.75) {
      // Iris gelap hangat
      smoothEllipsoid(
        bonePt(HeadG, [s * 0.047, 0.061, 0.130]),
        0.013,
        max(0.003, 0.0135 * (1 - blink * 0.85)),
        0.011,
        0x261a15,
        HeadG.m,
        14,
        7,
        { shininess: 40, specStrength: 0.35 }
      );
      // Catchlight kilau mata
      smoothEllipsoid(
        bonePt(HeadG, [s * 0.042, 0.066, 0.139]),
        0.0045,
        0.0045,
        0.004,
        0xffffff,
        HeadG.m,
        8,
        4,
        { ambientLift: 0.95 }
      );
    }
    // Kelopak atas tipis (memberi garis mata tegas saat terbuka & menutup saat kedip)
    smoothCapsule(
      bonePt(HeadG, [s * 0.026, 0.075 - blink * 0.012, 0.130]),
      bonePt(HeadG, [s * 0.069, 0.071 - blink * 0.012, 0.122]),
      0.0055,
      0.0045,
      skinShadow,
      10
    );

    // Alis tebal putih/abu berwibawa
    smoothCapsule(
      bonePt(HeadG, [s * 0.021, 0.092, 0.130]),
      bonePt(HeadG, [s * 0.076, 0.096, 0.114]),
      0.013,
      0.010,
      browCol,
      14,
      0.9,
      { ambientLift: 0.54 }
    );
  }

  // Jenggot penuh membingkai dagu & rahang (+ kumis)
  if (preset.beardStyle !== "none") {
    const isLong = preset.beardStyle === "long_white" || preset.beardStyle === "full_black";
    // Bingkai pipi/rahang L & R
    for (const s of [-1, 1]) {
      smoothCapsule(
        bonePt(HeadG, [s * 0.112, 0.048, 0.042]),
        bonePt(HeadG, [s * 0.078, -0.052, 0.095]),
        0.030,
        0.042,
        beardShade,
        16
      );
    }
    // Jenggot utama membingkai dagu
    smoothEllipsoid(
      bonePt(HeadG, [0, -0.058, 0.078]),
      0.106,
      0.112,
      0.092,
      beardCol,
      HeadG.m,
      24,
      12,
      { ambientLift: 0.55, rimStrength: 0.18 }
    );
    if (isLong) {
      // Ujung jenggot panjang penuh ke bawah dada
      smoothEllipsoid(
        bonePt(HeadG, [0, -0.145, 0.082]),
        0.074,
        0.086,
        0.072,
        beardCol,
        HeadG.m,
        22,
        10,
        { ambientLift: 0.54, rimStrength: 0.16 }
      );
    }
    // Kumis putih membingkai bibir atas
    for (const s of [-1, 1]) {
      smoothCapsule(
        bonePt(HeadG, [s * 0.008, 0.003, 0.142]),
        bonePt(HeadG, [s * 0.056, -0.014, 0.125]),
        0.015,
        0.011,
        beardCol,
        14
      );
    }
  }

  // Headwear (Sorban berlapis + ekor 4 segmen / Khimar / Helm)
  if (preset.headwear === "turban" || preset.headwear === "turban_tail") {
    smoothEllipsoid(
      bonePt(HeadG, [0, 0.182, 0]),
      0.174,
      0.108,
      0.178,
      hwCol,
      HeadG.m,
      28,
      12,
      { ambientLift: 0.52, rimStrength: 0.16 }
    );
    for (let j = 0; j < 3; j++) {
      const tilt = m3Mul(HeadG.m, rotZ(j === 1 ? deg(6) : deg(-5)));
      smoothLathe(
        bonePt(HeadG, [0, 0.122 + j * 0.036, 0]),
        tilt,
        [
          { y: -0.030, r: 0.162 - j * 0.006, zRatio: 1.04 },
          { y: 0.0, r: 0.188 - j * 0.007, zRatio: 1.04 },
          { y: 0.030, r: 0.166 - j * 0.006, zRatio: 1.04 },
        ],
        j === 1 ? hwShade : hwCol,
        28,
        0.015,
        5,
        { ambientLift: 0.52, rimStrength: 0.14 }
      );
    }
    // Pita aksen merah bata pada sorban
    smoothLathe(
      bonePt(HeadG, [0, 0.152, 0]),
      m3Mul(HeadG.m, rotZ(deg(-4))),
      [
        { y: -0.010, r: 0.191, zRatio: 1.04 },
        { y: 0.0, r: 0.194, zRatio: 1.04 },
        { y: 0.010, r: 0.191, zRatio: 1.04 },
      ],
      hwAccent,
      28,
      0,
      1
    );

    if (preset.headwear === "turban_tail") {
      // Turban_Tail_1..4 dengan phase delay 5 frame per segmen
      const tailPts: V[] = [];
      tailPts.push(bonePt(HeadG, [0.145, 0.135, -0.065]));
      for (let s = 1; s <= 4; s++) {
        const delayedF = frame - s * 5;
        const flutter = windAmp * (0.022 + s * 0.012) * sin(delayedF * 0.14);
        tailPts.push(
          bonePt(HeadG, [
            0.165 + s * 0.044 + flutter,
            0.125 - s * 0.072,
            -0.075 + windAmp * 0.018 * cos(delayedF * 0.11 + s),
          ])
        );
      }
      smoothRibbon(
        tailPts,
        [0.072, 0.066, 0.056, 0.044, 0.030],
        0.019,
        hwCol,
        [0, 0, 1],
        { ambientLift: 0.52, rimStrength: 0.18 }
      );
    }
  } else if (preset.headwear === "khimar_long" || preset.headwear === "khimar_layered") {
    smoothEllipsoid(
      bonePt(HeadG, [0, 0.115, -0.02]),
      0.165,
      0.175,
      0.165,
      hwCol,
      HeadG.m,
      26,
      12,
      { ambientLift: 0.48 }
    );
    smoothLathe(
      NeckG.o,
      SpineUpG.m,
      [
        { y: -0.35, r: 0.24, zRatio: 0.92 },
        { y: -0.10, r: 0.20, zRatio: 0.92 },
        { y: 0.10, r: 0.15, zRatio: 0.95 },
      ],
      hwCol,
      24,
      0.03,
      6
    );
  } else if (preset.headwear === "helmet") {
    smoothEllipsoid(
      bonePt(HeadG, [0, 0.15, 0]),
      0.162,
      0.135,
      0.168,
      hwCol,
      HeadG.m,
      26,
      12,
      { shininess: 48, specStrength: 0.42 }
    );
    smoothCapsule(
      bonePt(HeadG, [0, 0.27, 0]),
      bonePt(HeadG, [0, 0.35, 0]),
      0.025,
      0.004,
      goldCol,
      14
    );
  }

  // ── 7. Lengan L/R Bersarang (Pelindung Bahu Kulit Cokelat + Zirah + Jari Menggenggam) ──
  const receiveOfferT = interpolate(frame, [95, 130], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const receiveSettleT = interpolate(frame, [145, 195], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const battleStrike = isBattle
    ? sin(frame * 0.14) * deg(28)
    : 0;

  const buildAndDrawArm = (sideSign: -1 | 1) => {
    const isSpearHand = sideSign === -1; // Tangan kanan (-X) memegang senjata
    const oppPhase = wPhase + (sideSign === 1 ? PI : 0);

    const shoulderLift = sin(oppPhase) * deg(isWalk ? 6 : 3.5);
    let upperPitchX = isIdleSpear
      ? isSpearHand
        ? -deg(36) - tremorRad * 0.45
        : deg(12)
      : isReceive
        ? poseRole === "companion_offer"
          ? interpolate(receiveSettleT, [0, 1], [-deg(36) - receiveOfferT * deg(4), -deg(12)])
          : interpolate(receiveOfferT, [0, 1], [-deg(14), -deg(38)])
        : isWalk && (propOverride ?? preset.defaultProp) === "bowl" && showProp
          ? -deg(36)
          : isBattle
            ? isSpearHand
              ? -deg(54) - battleStrike
              : -deg(28)
            : -sin(oppPhase) * deg(20);

    const upperSplayZ =
      isReceive || (isWalk && (propOverride ?? preset.defaultProp) === "bowl" && showProp)
        ? -sideSign * deg(5)
        : isSpearHand
          ? -deg(12)
          : deg(10);

    let elbowBendX = isIdleSpear
      ? isSpearHand
        ? -deg(58) - tremorRad * 0.85
        : -deg(26)
      : isReceive
        ? poseRole === "companion_offer"
          ? interpolate(receiveSettleT, [0, 1], [-deg(52), -deg(18)])
          : interpolate(receiveOfferT, [0, 1], [-deg(22), -deg(56)])
        : isWalk && (propOverride ?? preset.defaultProp) === "bowl" && showProp
          ? -deg(48)
          : isBattle
            ? isSpearHand
              ? -deg(42) - battleStrike * 0.4
              : -deg(52)
            : -deg(22) - max(0, sin(oppPhase)) * deg(26);

    const shoulder = childBone(
      SpineUpG,
      [sideSign * 0.228 * shScale, 0.11, 0.01],
      upperPitchX - (elder ? deg(19) : 0),
      isReceive || (isWalk && propOverride === "bowl") ? -sideSign * deg(13) : 0,
      upperSplayZ + sideSign * shoulderLift
    );
    const elbow = childBone(shoulder, [0, -0.285, 0], elbowBendX, 0, 0);
    const wrist = childBone(
      elbow,
      [0, -0.255, 0],
      isSpearHand ? -tremorRad * 1.1 : 0,
      0,
      0
    );
    const hand = childBone(
      wrist,
      [0, -0.055, 0],
      isSpearHand ? -tremorRad * 0.7 : 0,
      0,
      0
    );

    if (preset.sleeveStyle === "armored") {
      smoothEllipsoid(
        add(shoulder.o, [sideSign * 0.012, 0.02, 0]),
        0.106,
        0.095,
        0.104,
        leatherCol,
        shoulder.m,
        22,
        11,
        { shininess: 24, specStrength: 0.16, pattern: "leather" }
      );
      smoothEllipsoid(
        bonePt(shoulder, [sideSign * 0.01, -0.05, 0]),
        0.096,
        0.062,
        0.094,
        leatherDark,
        shoulder.m,
        20,
        9,
        { shininess: 22, specStrength: 0.14, pattern: "leather" }
      );
      smoothCapsule(shoulder.o, elbow.o, 0.088, 0.074, armorCol, 24, 1.0, {
        shininess: 30,
        specStrength: 0.22,
        pattern: "chainmail",
      });
    } else {
      smoothEllipsoid(shoulder.o, 0.098, 0.102, 0.096, robeCol, m3Identity(), 20, 10);
      smoothCapsule(shoulder.o, elbow.o, 0.094, 0.078, robeCol, 24, 1.0);
    }

    smoothEllipsoid(elbow.o, 0.076, 0.078, 0.076, robeInner, m3Identity(), 18, 9);

    const cuffEnd = mix(elbow.o, wrist.o, 0.78);
    if (preset.sleeveStyle === "armored") {
      smoothCapsule(elbow.o, cuffEnd, 0.078, 0.066, leatherCol, 22, 1.0, {
        shininess: 22,
        specStrength: 0.14,
        pattern: "leather",
      });
      smoothCapsule(
        mix(elbow.o, wrist.o, 0.72),
        mix(elbow.o, wrist.o, 0.80),
        0.068,
        0.066,
        goldCol,
        20,
        1.0,
        { shininess: 46, specStrength: 0.42 }
      );
    } else {
      smoothCapsule(elbow.o, cuffEnd, 0.082, 0.070, robeCol, 22, 1.0);
    }

    smoothCapsule(cuffEnd, wrist.o, 0.052, 0.042, skinCol, 18, 1.0);
    smoothEllipsoid(wrist.o, 0.040, 0.040, 0.038, skinCol, m3Identity(), 16, 8);

    const handCenter = add(hand.o, [isSpearHand ? tremorShift : 0, 0, 0]);
    // Palm and finger pads use separate volumes so the gaps survive close shots.
    const bowlPose = (isReceive && (poseRole !== "companion_offer" || frame < 169)) ||
      (isWalk && propOverride === "bowl");
    const armed = isSpearHand && showProp && ["sword", "spear"].includes(propOverride ?? preset.defaultProp ?? "spear");
    if (bowlPose) {
      smoothEllipsoid(handCenter, 0.039, 0.043, 0.057, skinCol, m3Identity(), 20, 10);
      for (let i=0; i<4; i++) {
        const y = 0.041 - i * 0.025;
        const span = [0.087,0.096,0.088,0.07][i];
        const side = sideSign * (0.039 - 0.006*i);
        const a = add(handCenter,[side*0.60,y*0.76,-0.008]);
        const b = add(handCenter,[side,y,span*0.48]);
        const c = add(handCenter,[side*0.76,y+0.003,span*0.84]);
        const d = add(handCenter,[side*0.35,y+0.009,span]);
        smoothCapsule(a,b,0.014,0.012,skinWarm,12);
        smoothCapsule(b,c,0.012,0.0105,skinCol,12);
        smoothCapsule(c,d,0.0105,0.0095,skinCol,12);
        smoothEllipsoid(d,0.009,0.01,0.01,skinCol,m3Identity(),10,6);
      }
      const thumb = add(handCenter,[sideSign*0.035,0.065,0.005]);
      smoothCapsule(handCenter,thumb,0.023,0.016,skinCol,14);
      smoothCapsule(thumb,add(thumb,[-sideSign*0.026,0.009,0.034]),0.016,0.013,skinWarm,14);
    } else if (!armed) {
      smoothEllipsoid(handCenter,0.03,0.057,0.049,skinCol,hand.m,18,9);
      for (let i=0; i<4; i++) {
        const z = 0.036 - i*0.024;
        const length = [0.099,0.108,0.10,0.084][i];
        const a = bonePt(hand,[0,-0.029,z]);
        const curl = sideSign * (0.023 + i * 0.003);
        const b = bonePt(hand,[-curl*0.16,-length*0.63,z*1.10]);
        const c = bonePt(hand,[-curl*0.53,-length*0.87,z*1.15]);
        const tip = bonePt(hand,[-curl,-length,z*1.17]);
        smoothCapsule(a,b,0.012,0.011,skinCol,12);
        smoothCapsule(b,c,0.011,0.010,skinWarm,12);
        smoothCapsule(c,tip,0.010,0.009,skinCol,12);
        smoothEllipsoid(tip,0.009,0.009,0.009,skinCol,m3Identity(),10,6);
      }
      const t = bonePt(hand,[-sideSign*0.027,-0.008,0.055]);
      smoothCapsule(handCenter,t,0.021,0.016,skinCol,12);
      smoothCapsule(t,bonePt(hand,[-sideSign*0.041,-0.045,0.074]),0.016,0.012,skinWarm,12);
    } else {
      smoothEllipsoid(handCenter,0.043,0.05,0.034,skinCol,hand.m,18,9);
    }

    return { shoulder, elbow, wrist, hand, handCenter };
  };

  const armR = buildAndDrawArm(-1); // Kanan karakter (-X)
  const armL = buildAndDrawArm(1);  // Kiri karakter (+X)

  // ── 8. PropSocket — Tombak / Pedang / Perisai / Mangkuk Susu ──
  const prop = propOverride ?? preset.defaultProp ?? "spear";

  // Project joint positions on the ground in world space, then use the shot camera.
  const cast = opts.cast;
  const sun = deg(camera?.azimuth ?? 0);
  const shadowLine = (a: V,b: V,radius:number) => {
    if (!cast) return;
    const contact = (p:V) => {
      const v = toView(p);
      const x = v[0] + p[1]*(0.67*cos(sun)+0.32*sin(sun));
      const z = -v[1]*sinP+v[2]*cosP + p[1]*(0.67*sin(sun)-0.32*cos(sun));
      const k = charScale / (1 - 0.095*z*cosP);
      return [centerX+x*k, groundY+z*k*max(0.15,sinP)];
    };
    const u=contact(a), v=contact(b);
    cast.strokeStyle="#36202a";
    cast.lineCap="round";
    cast.lineWidth=2*charScale*radius;
    cast.beginPath();
    cast.moveTo(u[0],u[1]); cast.lineTo(v[0],v[1]); cast.stroke();
  };
  for (const leg of [legLG,legRG]) {
    shadowLine(leg.ankle.o,leg.knee.o,0.057);
    shadowLine(leg.knee.o,PelvisG.o,0.095);
  }
  shadowLine(PelvisG.o,SpineUpG.o,0.185);
  shadowLine(SpineUpG.o,HeadG.o,0.115);
  shadowLine(HeadG.o,bonePt(HeadG,[0,0.09,0]),0.145);
  for (const arm of [armL,armR]) {
    shadowLine(arm.shoulder.o,arm.elbow.o,0.072);
    shadowLine(arm.elbow.o,arm.handCenter,0.052);
  }
  const drawFingersWrap = (gripPt: V, axisDir: V) => {
    const fFwd = unit(cross([1, 0, 0], axisDir));
    const fLat = unit(cross(axisDir, fFwd));
    for (let fIdx = 0; fIdx < 4; fIdx++) {
      const yOff = (fIdx - 1.5) * 0.025;
      const base = add(gripPt, mul(axisDir, yOff));
      const knuckle = add(base, add(mul(fLat, 0.038), mul(fFwd, 0.004)));
      const mid = add(base, add(mul(fLat, 0.004), mul(fFwd, 0.04)));
      const tip = add(base, add(mul(fLat, -0.032), mul(fFwd, 0.016)));
      smoothCapsule(add(base,mul(fFwd,-0.012)),knuckle,0.015,0.013,skinWarm,12);
      smoothEllipsoid(knuckle,0.013,0.012,0.013,skinCol,m3Identity(),12,6);
      smoothCapsule(knuckle, mid, 0.013, 0.011, skinCol, 12);
      smoothCapsule(mid, tip, 0.010, 0.0085, skinWarm, 12);
    }
    const thumbBase = add(gripPt, add(mul(axisDir, 0.040), mul(fLat, -0.024)));
    const thumbTip = add(gripPt, add(mul(axisDir, 0.016), add(mul(fLat, 0.012), mul(fFwd, 0.026))));
    smoothCapsule(thumbBase, thumbTip, 0.0125, 0.010, skinCol, 12);
  };

  if (showProp && (isIdleSpear || isWalk || isBattle) && prop === "spear") {
    const grip = add(armR.handCenter, [-0.004, 0, 0.024]);
    const spearTiltX = (isBattle ? deg(42) : deg(8)) + tremorRad * 0.85;
    const spearTiltZ = deg(-5) + tremorRad * 0.4;
    const sDir = unit([sin(spearTiltZ), cos(spearTiltX), sin(spearTiltX)]);

    const buttDist = isBattle ? -0.82 : -(grip[1] - 0.015) / max(0.3, sDir[1]);
    const buttPos = add(grip, mul(sDir, buttDist));
    const neckPos = add(grip, mul(sDir, 0.72));
    const tipPos = add(grip, mul(sDir, 1.01));

    shadowLine(buttPos,tipPos,0.016);
    const bs = project([buttPos[0], 0, buttPos[2]]);
    drawGroundShadow(bs[0], bs[1], charScale * 0.085, charScale * 0.022, 0.42);

    smoothCapsule(buttPos, neckPos, 0.018, 0.016, woodCol, 18, 1.0, {
      shininess: 18,
      specStrength: 0.09,
    });

    drawFingersWrap(grip, sDir);

    smoothCapsule(
      add(grip, mul(sDir, 0.675)),
      add(grip, mul(sDir, 0.73)),
      0.025,
      0.023,
      goldCol,
      18,
      1.0,
      { shininess: 48, specStrength: 0.45 }
    );

    const bladeSide = unit(cross(sDir, [0, 0, 1]));
    const bladeFwd = unit(cross(bladeSide, sDir));
    const bWidest = add(grip, mul(sDir, 0.80));
    const bL = add(bWidest, mul(bladeSide, -0.052));
    const bR = add(bWidest, mul(bladeSide, 0.052));
    const bF = add(bWidest, mul(bladeFwd, 0.020));
    const bB = add(bWidest, mul(bladeFwd, -0.020));
    const steelMat: MaterialOpts = {
      shininess: 64,
      specStrength: 0.6,
      rimStrength: 0.3,
      ambientLift: 0.56,
    };
    const nFL = unit(add(bladeFwd, mul(bladeSide, -0.45)));
    const nFR = unit(add(bladeFwd, mul(bladeSide, 0.45)));
    const nBL = unit(add(mul(bladeFwd, -1), mul(bladeSide, -0.45)));
    const nBR = unit(add(mul(bladeFwd, -1), mul(bladeSide, 0.45)));
    drawTriSmooth(neckPos, nFL, bL, nFL, bF, nFL, steelCol, steelMat);
    drawTriSmooth(neckPos, nFR, bF, nFR, bR, nFR, steelDark, steelMat);
    drawTriSmooth(bF, nFL, bL, nFL, tipPos, nFL, steelCol, steelMat);
    drawTriSmooth(bF, nFR, tipPos, nFR, bR, nFR, steelDark, steelMat);
    drawTriSmooth(neckPos, nBL, bB, nBL, bL, nBL, steelDark, steelMat);
    drawTriSmooth(neckPos, nBR, bR, nBR, bB, nBR, steelCol, steelMat);
    drawTriSmooth(bB, nBL, tipPos, nBL, bL, nBL, steelDark, steelMat);
    drawTriSmooth(bB, nBR, bR, nBR, tipPos, nBR, steelCol, steelMat);

    const pBaseTop = add(grip, mul(sDir, 0.67));
    const pBaseBot = add(grip, mul(sDir, 0.51));
    const pMid = add(mix(pBaseTop, pBaseBot, 0.5), [
      -0.16 * windAmp - 0.028 * sin((frame - 4) * 0.16),
      -0.01 + 0.018 * cos((frame - 4) * 0.12),
      0.022 * sin(frame * 0.13),
    ]);
    const pTip = add(mix(pBaseTop, pBaseBot, 0.56), [
      -0.30 * windAmp - 0.044 * sin((frame - 9) * 0.16),
      -0.02 + 0.025 * cos((frame - 9) * 0.12),
      0.036 * sin(frame * 0.13 + 0.8),
    ]);
    const penN = unit([0.1, 0.25, 1]);
    drawTriSmooth(pBaseTop, penN, pMid, penN, pBaseBot, penN, shawlCol);
    drawTriSmooth(pMid, penN, pTip, penN, pBaseBot, penN, shawlDark);
  } else if (showProp && (isIdleSpear || isWalk || isBattle) && prop === "sword") {
    const grip = add(armR.handCenter, [0, 0, 0.022]);
    const swDir = unit([
      sin(deg(18) + battleStrike * 0.35),
      cos(deg(46) - battleStrike * 0.4),
      sin(deg(46) - battleStrike * 0.4),
    ]);
    const swSide = unit(cross(swDir, [0, 0, 1]));
    const pommel = add(grip, mul(swDir, -0.10));
    const guardPos = add(grip, mul(swDir, 0.095));
    const bladeMid = add(grip, mul(swDir, 0.40));
    const bladeTip = add(grip, mul(swDir, 0.68));

    smoothCapsule(pommel, guardPos, 0.018, 0.017, leatherCol, 14);
    smoothEllipsoid(pommel, 0.028, 0.028, 0.028, goldCol, m3Identity(), 12, 6);
    smoothCapsule(
      add(guardPos, mul(swSide, -0.095)),
      add(guardPos, mul(swSide, 0.095)),
      0.016,
      0.016,
      goldCol,
      14,
      1.0,
      { shininess: 48, specStrength: 0.44 }
    );
    shadowLine(pommel,bladeTip,0.024);
    drawFingersWrap(grip, swDir);

    smoothCapsule(guardPos, bladeMid, 0.030, 0.026, steelCol, 14, 0.35, {
      shininess: 60,
      specStrength: 0.56,
      rimStrength: 0.28,
    });
    smoothCapsule(bladeMid, bladeTip, 0.026, 0.004, steelCol, 14, 0.32, {
      shininess: 60,
      specStrength: 0.56,
      rimStrength: 0.28,
    });
  } else if (showProp && (isReceive || isWalk) && prop === "bowl") {
    const bowlCenter = add(mix(armL.handCenter, armR.handCenter, 0.5), [0, 0.064, 0.03]);
    shadowLine(bowlCenter,add(bowlCenter,[0,0.035,0]),0.10);
    smoothLathe(
      bowlCenter,
      m3Identity(),
      [
        { y: -0.055, r: 0.052 },
        { y: -0.03, r: 0.095 },
        { y: 0.015, r: 0.132 },
        { y: 0.05, r: 0.14 },
        { y: 0.05, r: 0.128 },
      ],
      0xb56b38,
      32,
      0,
      1,
      { shininess: 22, specStrength: 0.14 }
    );
    smoothLathe(bowlCenter,m3Identity(),[{y:0.036,r:0.14},{y:0.047,r:0.144},{y:0.052,r:0.13}],0xd89c58,32);
    smoothEllipsoid(
      add(bowlCenter, [0, 0.042, 0]),
      0.126,
      0.012,
      0.126,
      0xfffaf0,
      m3Identity(),
      24,
      6,
      { ambientLift: 0.72, specStrength: 0.22 }
    );
  }

  // Perisai bundar di tangan kiri bila hasShield aktif
  if (hasShield || prop === "shield") {
    const shPos = add(armL.handCenter, [0.04, 0.02, 0.065]);
    smoothEllipsoid(shPos, 0.22, 0.24, 0.042, 0x52392c, SpineUpG.m, 22, 10, {
      shininess: 22,
      specStrength: 0.14,
      pattern: "leather",
    });
    smoothEllipsoid(
      add(shPos, [0, 0, 0.035]),
      0.072,
      0.072,
      0.026,
      goldCol,
      SpineUpG.m,
      16,
      8,
      { shininess: 48, specStrength: 0.45 }
    );
  }
}

export const CharacterRig: React.FC<CharacterRigProps> = ({
  preset = CHARACTER_PRESETS.ammar_elderly,
  mode,
  walkPhase,
  handTremor = false,
  windStrength = 1,
  facing = "front_three_quarter",
  yawSign = -1,
  headingDeg, camera,
  width = 1080,
  height = 740,
  top = 580,
  left = 0,
  frameOverride,
  scaleMul = 1.0,
  propOverride,
  showProp = true,
  hasShield = false,
  poseRole,
}) => {
  const currentFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const frame = frameOverride ?? currentFrame;
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  const shadowRef = React.useRef<HTMLCanvasElement>(null);
  const rw = Math.round(width * 1.15);
  const headroom = 184;
  const rh = Math.round(height * 1.15) + headroom;

  React.useLayoutEffect(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const cast = shadowRef.current?.getContext("2d") ?? undefined;
    if (cast) {
      cast.setTransform(1,0,0,1,0,0);
      cast.clearRect(0,0,cast.canvas.width,cast.canvas.height);
      cast.setTransform(0.5,0,0,0.5,310,-rh*0.22);
    }
    const img = ctx.createImageData(rw, rh);
    renderCharacterRig(img.data, rw, rh, frame, fps, {
      headroom, cast,
      preset,
      mode,
      walkPhase,
      handTremor,
      windStrength,
      facing,
      yawSign,
      headingDeg, camera,
      scaleMul,
      propOverride,
      showProp,
      hasShield,
      poseRole,
    });
    ctx.putImageData(img, 0, 0);
  }, [
    rw,
    rh,
    frame,
    fps,
    preset,
    mode,
    walkPhase,
    handTremor,
    windStrength,
    facing,
    yawSign,
    headingDeg, camera,
    scaleMul,
    propOverride,
    showProp,
    hasShield,
    poseRole,
  ]);

  return (
    <>
    <canvas ref={shadowRef} width={Math.ceil(rw/2)+620} height={Math.ceil(rh*0.78)}
      style={{position:"absolute",pointerEvents:"none",left:left-620/1.15,
        top:top-160+rh*0.44/1.15,width:(Math.ceil(rw/2)+620)*2/1.15,
        height:Math.ceil(rh*0.78)*2/1.15,opacity:0.31,filter:"blur(5px)"}} />
    <canvas
      ref={canvasRef}
      width={rw}
      height={rh}
      style={{
        position: "absolute",
        top: top - headroom / 1.15,
        left,
        width,
        height: height + headroom / 1.15,
        pointerEvents: "none",
      }}
    />
    </>
  );
};

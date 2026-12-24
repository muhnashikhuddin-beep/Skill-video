import React from "react";
import { COLORS, FONTS, FONT_SIZES, FONT_WEIGHTS } from "../config/theme";
import { AngleArc } from "./AngleArc";
import { ArrowIndicator } from "./ArrowIndicator";
import { SunRayIndicator } from "./SunRayIndicator";

export interface ShadowDiagramProps {
  /** Lebar SVG */
  width?: number;
  /** Tinggi SVG */
  height?: number;
  /** Sudut elevasi matahari di atas horizon (derajat, rentang aman 20..78) */
  sunElevationDeg: number;
  /** Progres animasi muncul elemen 0..1 */
  revealProgress?: number;
  /** Rotasi lembut berkas sinar matahari */
  sunRotationDeg?: number;
  /** Label matahari (font selalu >= 36px) */
  sunLabel?: string;
  /** Label bayangan (font selalu >= 36px) */
  shadowLabel?: string;
}

/**
 * Diagram sebab-akibat astronomi/falak murni SVG:
 * posisi & sudut matahari menentukan panjang dan arah bayangan gnomon.
 */
export const ShadowDiagram: React.FC<ShadowDiagramProps> = ({
  width = 880,
  height = 760,
  sunElevationDeg,
  revealProgress = 1,
  sunRotationDeg = 0,
  sunLabel = "Matahari",
  shadowLabel = "Bayangan",
}) => {
  const vbW = 880;
  const vbH = 760;

  const clampedReveal = Math.max(0, Math.min(1, revealProgress));
  const elevDeg = Math.max(28, Math.min(72, sunElevationDeg));
  const elevRad = (elevDeg * Math.PI) / 180;

  // Dasar tiang gnomon berada sedikit di kiri tengah agar bayangan memanjang ke kanan
  const groundY = 580;
  const poleX = 370;
  const poleHeight = 190;
  const poleTopY = groundY - poleHeight;

  // Panjang bayangan geometris tepat: h / tan(α)
  const shadowLength = poleHeight / Math.tan(elevRad);
  const shadowEndX = poleX + shadowLength;

  // Posisi matahari segaris dengan puncak tiang dan ujung bayangan
  const sunDistanceFromTip = 220;
  const sunX = poleX - sunDistanceFromTip * Math.cos(elevRad);
  const sunY = poleTopY - sunDistanceFromTip * Math.sin(elevRad);

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${vbW} ${vbH}`}
      style={{ overflow: "visible", display: "block" }}
    >
      {/* Busur lintasan matahari berpusat pada puncak tiang */}
      <path
        d={`M ${poleX - sunDistanceFromTip} ${poleTopY} A ${sunDistanceFromTip} ${sunDistanceFromTip} 0 0 1 ${poleX} ${poleTopY - sunDistanceFromTip}`}
        fill="none"
        stroke={COLORS.lineSubtle}
        strokeWidth={4}
        strokeDasharray="12 12"
        opacity={clampedReveal}
      />

      {/* Garis horizon / permukaan tanah */}
      <line
        x1={56}
        y1={groundY}
        x2={vbW - 56}
        y2={groundY}
        stroke={COLORS.textPrimary}
        strokeWidth={6}
        strokeLinecap="round"
        opacity={clampedReveal}
      />

      {/* Sinar matahari dari cakram menuju puncak tiang hingga ujung bayangan */}
      <line
        x1={sunX}
        y1={sunY}
        x2={shadowEndX}
        y2={groundY}
        stroke={COLORS.sun}
        strokeWidth={5}
        strokeDasharray="14 10"
        opacity={0.9 * clampedReveal}
      />

      {/* Matahari */}
      <SunRayIndicator
        cx={sunX}
        cy={sunY}
        radius={34}
        rayCount={8}
        rayLength={22}
        progress={clampedReveal}
        rotationDeg={sunRotationDeg}
      />

      {/* Label Matahari (>= 36px) */}
      <text
        x={Math.max(130, sunX)}
        y={sunY - 82}
        fill={COLORS.sun}
        fontFamily={FONTS.sans}
        fontSize={FONT_SIZES.label}
        fontWeight={FONT_WEIGHTS.semibold}
        textAnchor="middle"
        opacity={clampedReveal}
      >
        {sunLabel}
      </text>

      {/* Sudut elevasi matahari pada ujung bayangan */}
      <AngleArc
        cx={shadowEndX}
        cy={groundY}
        radius={Math.min(86, Math.max(48, shadowLength * 0.68))}
        startAngleDeg={180 - elevDeg}
        endAngleDeg={180}
        progress={clampedReveal}
        color={COLORS.accent}
        label={`${Math.round(elevDeg)}°`}
        labelOffset={54}
      />

      {/* Tiang gnomon */}
      <line
        x1={poleX}
        y1={groundY}
        x2={poleX}
        y2={poleTopY}
        stroke={COLORS.textPrimary}
        strokeWidth={12}
        strokeLinecap="round"
        opacity={clampedReveal}
      />
      <circle
        cx={poleX}
        cy={poleTopY}
        r={9}
        fill={COLORS.textPrimary}
        opacity={clampedReveal}
      />

      {/* Penanda sudut siku-siku pada kaki tiang */}
      <path
        d={`M ${poleX + 24} ${groundY} L ${poleX + 24} ${groundY - 24} L ${poleX} ${groundY - 24}`}
        fill="none"
        stroke={COLORS.textSecondary}
        strokeWidth={3}
        opacity={clampedReveal}
      />

      {/* Bayangan di atas permukaan tanah */}
      <line
        x1={poleX}
        y1={groundY}
        x2={shadowEndX}
        y2={groundY}
        stroke={COLORS.accent}
        strokeWidth={14}
        strokeLinecap="round"
        opacity={clampedReveal}
      />

      {/* Panah arah & panjang bayangan di bawah garis horizon */}
      <ArrowIndicator
        x1={poleX}
        y1={groundY + 52}
        x2={shadowEndX}
        y2={groundY + 52}
        progress={clampedReveal}
        color={COLORS.accent}
        strokeWidth={5}
      />

      {/* Label Bayangan (>= 36px) */}
      <text
        x={(poleX + shadowEndX) / 2}
        y={groundY + 116}
        fill={COLORS.textPrimary}
        fontFamily={FONTS.sans}
        fontSize={FONT_SIZES.label}
        fontWeight={FONT_WEIGHTS.medium}
        textAnchor="middle"
        opacity={clampedReveal}
      >
        {shadowLabel}
      </text>
    </svg>
  );
};

import React, { useId } from "react";

/**
 * Latar belakang tekstur kertas krem hangat sedikit kusut ("kertas lucek")
 * yang mengikuti gaya klasik sebelumnya di repositori (IltifatVideo):
 * - Base perkamen hangat #EAE0CC
 * - Lipatan/crumple dalam via feTurbulence + feDiffuseLighting
 * - Serat & bintik halus kertas (grain noise)
 * - Noda aging lembut + garis lipatan diagonal halus + vignette sepia
 */
export const WarmCreamPaperBackground: React.FC = () => {
  const rawId = useId().replace(/:/g, "");
  const crumpleId = `bilal-crumple-${rawId}`;
  const grainId = `bilal-grain-${rawId}`;
  const vignetteId = `bilal-vignette-${rawId}`;
  const stainAId = `bilal-stain-a-${rawId}`;
  const stainBId = `bilal-stain-b-${rawId}`;
  const stainCId = `bilal-stain-c-${rawId}`;

  return (
    <svg
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      preserveAspectRatio="none"
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
      }}
    >
      <defs>
        {/* Crumpled paper folds */}
        <filter
          id={crumpleId}
          x="0%"
          y="0%"
          width="100%"
          height="100%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.0065 0.0085"
            numOctaves={5}
            seed={19}
            result="folds"
          />
          <feDiffuseLighting
            in="folds"
            lightingColor="#FFF8EA"
            surfaceScale={4.5}
            result="lit"
          >
            <feDistantLight azimuth={42} elevation={54} />
          </feDiffuseLighting>
        </filter>

        {/* Fine aged paper fiber grain */}
        <filter
          id={grainId}
          x="0%"
          y="0%"
          width="100%"
          height="100%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.72"
            numOctaves={3}
            seed={7}
            stitchTiles="stitch"
            result="grain"
          />
          <feColorMatrix type="saturate" values="0" in="grain" />
        </filter>

        {/* Organic tea-stain / aged patches */}
        <radialGradient id={stainAId} cx="18%" cy="14%" r="36%">
          <stop offset="0%" stopColor="rgba(138, 102, 58, 0.14)" />
          <stop offset="100%" stopColor="rgba(138, 102, 58, 0)" />
        </radialGradient>
        <radialGradient id={stainBId} cx="84%" cy="62%" r="42%">
          <stop offset="0%" stopColor="rgba(125, 92, 52, 0.13)" />
          <stop offset="100%" stopColor="rgba(125, 92, 52, 0)" />
        </radialGradient>
        <radialGradient id={stainCId} cx="28%" cy="88%" r="34%">
          <stop offset="0%" stopColor="rgba(148, 114, 68, 0.12)" />
          <stop offset="100%" stopColor="rgba(148, 114, 68, 0)" />
        </radialGradient>

        {/* Rich sepia edge vignette */}
        <radialGradient id={vignetteId} cx="50%" cy="48%" r="70%">
          <stop offset="0%" stopColor="rgba(90, 66, 38, 0)" />
          <stop offset="58%" stopColor="rgba(90, 66, 38, 0.04)" />
          <stop offset="100%" stopColor="rgba(82, 58, 32, 0.28)" />
        </radialGradient>
      </defs>

      {/* Base parchment */}
      <rect x={0} y={0} width={1080} height={1920} fill="#EAE0CC" />

      {/* Organic aging blotches */}
      <rect x={0} y={0} width={1080} height={1920} fill={`url(#${stainAId})`} />
      <rect x={0} y={0} width={1080} height={1920} fill={`url(#${stainBId})`} />
      <rect x={0} y={0} width={1080} height={1920} fill={`url(#${stainCId})`} />

      {/* Crumpled relief overlay */}
      <rect
        x={0}
        y={0}
        width={1080}
        height={1920}
        filter={`url(#${crumpleId})`}
        opacity={0.44}
        style={{ mixBlendMode: "multiply" }}
      />

      {/* Subtle diagonal fold creases (highlight + shadow pair) */}
      <g opacity={0.18}>
        <path
          d="M -40 420 L 1120 680"
          stroke="#6E563A"
          strokeWidth="2.5"
          fill="none"
        />
        <path
          d="M -40 424 L 1120 684"
          stroke="#FFF7E6"
          strokeWidth="2"
          fill="none"
        />
        <path
          d="M 1120 1120 L -40 1440"
          stroke="#6E563A"
          strokeWidth="2.2"
          fill="none"
        />
        <path
          d="M 1120 1124 L -40 1444"
          stroke="#FFF7E6"
          strokeWidth="1.8"
          fill="none"
        />
        <path
          d="M 280 -40 L 610 1960"
          stroke="#755C40"
          strokeWidth="1.8"
          opacity={0.55}
          fill="none"
        />
        <path
          d="M 284 -40 L 614 1960"
          stroke="#FFF7E6"
          strokeWidth="1.4"
          opacity={0.55}
          fill="none"
        />
      </g>

      {/* Fine fiber speckles / grain */}
      <rect
        x={0}
        y={0}
        width={1080}
        height={1920}
        filter={`url(#${grainId})`}
        opacity={0.085}
        style={{ mixBlendMode: "multiply" }}
      />

      {/* Warm edge vignette */}
      <rect
        x={0}
        y={0}
        width={1080}
        height={1920}
        fill={`url(#${vignetteId})`}
      />
    </svg>
  );
};

import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";

/**
 * Latar belakang tekstur kertas krem hangat sedikit kusut ("kertas lucek")
 * yang telah di-bake menjadi PNG statis 1080×1920 agar visual 100% identik
 * namun render di CPU/GitHub Actions jauh lebih cepat (tanpa kalkulasi ulang
 * filter SVG feTurbulence di setiap frame).
 */
export const WarmCreamPaperBackground: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#EAE0CC", overflow: "hidden" }}>
      <Img
        src={staticFile("images/bilal/cream-paper-lucek.png")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
      />
    </AbsoluteFill>
  );
};

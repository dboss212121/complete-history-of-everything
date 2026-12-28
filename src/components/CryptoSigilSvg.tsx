import React, { useMemo } from 'react';

/**
 * ╔══════════════════════════════════════════════════════════════════════════╗
 * ║  PROCEDURAL CRYPTO-HIEROGLYPH GENERATOR: src/components/CryptoSigilSvg   ║
 * ║  Deterministic SVG geometric sigils for UV-only card-back ink and pure   ║
 * ║  textless Splinter branch plates. Zero surviving key. Stop sketching it. ║
 * ╚══════════════════════════════════════════════════════════════════════════╝
 */

interface CryptoSigilSvgProps {
  seed: number;
  variant?: 'margin-scatter' | 'full-plate';
  className?: string;
}

function mulberry32(seed: number): () => number {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const UNKNOWN_MARKS = ['⌬', '⍉', '⟁', '꩜', '⏣', '🜏', '⌘̸', '⍓', '◬', '⧻', '⍰', '⌭'];

export const CryptoSigilSvg: React.FC<CryptoSigilSvgProps> = ({
  seed,
  variant = 'margin-scatter',
  className = '',
}) => {
  const shapes = useMemo(() => {
    const rand = mulberry32(seed * 2654435761);
    const ringCount = variant === 'full-plate' ? 4 : 2;
    const rings = Array.from({ length: ringCount }, (_, i) => ({
      cx: 100 + (rand() - 0.5) * (variant === 'full-plate' ? 14 : 22),
      cy: 100 + (rand() - 0.5) * (variant === 'full-plate' ? 14 : 22),
      r: (variant === 'full-plate' ? 22 : 16) + i * (variant === 'full-plate' ? 17 : 18) + rand() * 8,
      dash: rand() > 0.45 ? `${4 + Math.round(rand() * 14)} ${3 + Math.round(rand() * 8)}` : undefined,
      rot: Math.round(rand() * 360),
    }));

    const lineCount = variant === 'full-plate' ? 11 : 6;
    const lines = Array.from({ length: lineCount }, () => {
      const angle = rand() * Math.PI * 2;
      const r1 = 10 + rand() * 24;
      const r2 = 55 + rand() * 36;
      return {
        x1: 100 + Math.cos(angle) * r1,
        y1: 100 + Math.sin(angle) * r1,
        x2: 100 + Math.cos(angle) * r2,
        y2: 100 + Math.sin(angle) * r2,
        cross: rand() > 0.55,
      };
    });

    const nodeDots = Array.from({ length: variant === 'full-plate' ? 9 : 4 }, () => {
      const angle = rand() * Math.PI * 2;
      const dist = 26 + rand() * 58;
      return {
        cx: 100 + Math.cos(angle) * dist,
        cy: 100 + Math.sin(angle) * dist,
        r: 1.8 + rand() * 2.8,
        hollow: rand() > 0.45,
      };
    });

    const triAngle = rand() * 360;
    const polyPts =
      variant === 'full-plate'
        ? [0, 120, 240]
            .map((deg) => {
              const rad = ((deg + triAngle) * Math.PI) / 180;
              return `${(100 + Math.cos(rad) * 58).toFixed(1)},${(100 + Math.sin(rad) * 58).toFixed(1)}`;
            })
            .join(' ')
        : '';

    const eyeWidth = 18 + rand() * 14;
    const glyphs = Array.from({ length: variant === 'full-plate' ? 5 : 3 }, () =>
      UNKNOWN_MARKS[Math.floor(rand() * UNKNOWN_MARKS.length)]
    );

    return { rings, lines, nodeDots, polyPts, eyeWidth, glyphs, showEye: rand() > 0.25 };
  }, [seed, variant]);

  return (
    <svg
      className={`crypto-sigil-svg ${variant} ${className}`}
      viewBox="0 0 200 200"
      aria-hidden="true"
    >
      {shapes.rings.map((ring, i) => (
        <circle
          key={`r-${i}`}
          cx={ring.cx}
          cy={ring.cy}
          r={ring.r}
          fill="none"
          stroke="currentColor"
          strokeWidth={i === 0 ? 1.4 : 0.9}
          strokeDasharray={ring.dash}
          opacity={variant === 'full-plate' ? 0.85 : 0.72}
        />
      ))}

      {shapes.polyPts && (
        <polygon
          points={shapes.polyPts}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.1}
          opacity={0.78}
        />
      )}

      {shapes.lines.map((l, i) => (
        <g key={`l-${i}`} opacity={0.72}>
          <line
            x1={l.x1}
            y1={l.y1}
            x2={l.x2}
            y2={l.y2}
            stroke="currentColor"
            strokeWidth={0.85}
          />
          {l.cross && (
            <circle cx={l.x2} cy={l.y2} r={2.2} fill="none" stroke="currentColor" strokeWidth={0.8} />
          )}
        </g>
      ))}

      {shapes.showEye && (
        <g opacity={0.88}>
          <path
            d={`M ${100 - shapes.eyeWidth} 100 Q 100 ${100 - shapes.eyeWidth * 0.65} ${100 + shapes.eyeWidth} 100 Q 100 ${100 + shapes.eyeWidth * 0.65} ${100 - shapes.eyeWidth} 100 Z`}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.2}
          />
          <circle cx={100} cy={100} r={4} fill="currentColor" />
        </g>
      )}

      {shapes.nodeDots.map((d, i) => (
        <circle
          key={`d-${i}`}
          cx={d.cx}
          cy={d.cy}
          r={d.r}
          fill={d.hollow ? 'none' : 'currentColor'}
          stroke="currentColor"
          strokeWidth={0.9}
        />
      ))}

      <text
        x="100"
        y={variant === 'full-plate' ? '190' : '182'}
        textAnchor="middle"
        fill="currentColor"
        fontSize={variant === 'full-plate' ? '13' : '11'}
        letterSpacing="6"
        opacity="0.82"
      >
        {shapes.glyphs.join(' ')}
      </text>
    </svg>
  );
};

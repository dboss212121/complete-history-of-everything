import React, { useMemo } from 'react';

/**
 * ╔══════════════════════════════════════════════════════════════════════════╗
 * ║  PROCEDURAL CRYPTO-HIEROGLYPH GENERATOR v4: src/components/CryptoSigilSvg║
 * ║  6 distinct visual families sharing ONE recurring central motif — the    ║
 * ║  tri-notched split aperture — so unrelated marks whisper a shared origin.║
 * ║  Zero surviving key. Stop sketching them onto breakroom whiteboards.     ║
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

const UNKNOWN_MARKS = [
  '⌬', '⍉', '⟁', '꩜', '⏣', '🜏', '⌘̸', '⍓', '◬', '⧻', '⍰', '⌭',
  '⧖', '⟐', '⟠', '⦻', '⦼', '⧇', '⧗', '⨂', '⫯', '⌆', '⌖', '⏀',
];

function arcPath(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  const s = ((startDeg - 90) * Math.PI) / 180;
  const e = ((endDeg - 90) * Math.PI) / 180;
  const x1 = cx + r * Math.cos(s);
  const y1 = cy + r * Math.sin(s);
  const x2 = cx + r * Math.cos(e);
  const y2 = cy + r * Math.sin(e);
  const largeArc = endDeg - startDeg <= 180 ? '0' : '1';
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r.toFixed(1)} ${r.toFixed(1)} 0 ${largeArc} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

/** Shared recurring sub-glyph embedded cleanly across ALL 6 families. */
const SharedSplitAperture: React.FC<{ cx?: number; cy?: number; scale?: number }> = ({
  cx = 100,
  cy = 96,
  scale = 1,
}) => (
  <g transform={`translate(${cx} ${cy}) scale(${scale})`} opacity={0.94}>
    <line x1="0" y1="-16" x2="0" y2="16" stroke="currentColor" strokeWidth="1.25" />
    <path d="M -11 -7 Q -3 0 -11 7" fill="none" stroke="currentColor" strokeWidth="1.25" />
    <path d="M 11 -7 Q 3 0 11 7" fill="none" stroke="currentColor" strokeWidth="1.25" />
    <circle cx="0" cy="-19" r="1.8" fill="currentColor" />
    <circle cx="-14" cy="0" r="1.5" fill="currentColor" />
    <circle cx="14" cy="0" r="1.5" fill="currentColor" />
  </g>
);

export const CryptoSigilSvg: React.FC<CryptoSigilSvgProps> = ({
  seed,
  variant = 'margin-scatter',
  className = '',
}) => {
  const family = Math.abs(seed) % 6;

  const spec = useMemo(() => {
    const rand = mulberry32((seed + 13) * 2654435761);
    const glyphCount = variant === 'full-plate' ? 6 : 3;
    const glyphs = Array.from({ length: glyphCount }, () =>
      UNKNOWN_MARKS[Math.floor(rand() * UNKNOWN_MARKS.length)]
    );

    const rot = Math.round(rand() * 360);
    const arcSpecs = Array.from({ length: 4 }, (_, idx) => {
      const start = Math.round(rand() * 240);
      return {
        r: 30 + idx * 16 + Math.round(rand() * 6),
        start,
        end: start + 65 + Math.round(rand() * 115),
        dash: rand() > 0.5 ? '5 4' : undefined,
      };
    });

    const notches = Array.from({ length: 6 }, (_, idx) => ({
      y: 34 + idx * 21,
      left: 10 + Math.round(rand() * 32),
      right: 10 + Math.round(rand() * 32),
      dotLeft: rand() > 0.45,
    }));

    const wedges = Array.from({ length: 7 }, (_, idx) => {
      const row = Math.floor(idx / 3);
      const col = idx % 3;
      const x = 58 + col * 34 + Math.round((rand() - 0.5) * 14);
      const y = 44 + row * 36 + Math.round((rand() - 0.5) * 10);
      const sz = 10 + Math.round(rand() * 7);
      const dir = rand() > 0.5 ? 1 : -1;
      return `${x},${y} ${x + sz * dir},${y - sz * 0.55} ${x + sz * 0.25 * dir},${y + sz * 0.85}`;
    });

    const wavePtsA = Array.from({ length: 9 }, (_, i) => {
      const x = 28 + i * 18;
      const y = 96 - (18 + Math.round(rand() * 40)) * (i % 2 === 0 ? 1 : 0.45);
      return `${x},${y}`;
    }).join(' ');
    const wavePtsB = Array.from({ length: 9 }, (_, i) => {
      const x = 28 + i * 18;
      const y = 96 + (16 + Math.round(rand() * 36)) * (i % 2 === 0 ? 0.5 : 1);
      return `${x},${y}`;
    }).join(' ');

    const chevronOffset = Math.round(rand() * 16);

    return { glyphs, rot, arcSpecs, notches, wedges, wavePtsA, wavePtsB, chevronOffset };
  }, [seed, variant]);

  const apertureScale = variant === 'full-plate' ? 1.08 : 0.92;

  return (
    <svg
      className={`crypto-sigil-svg fam-${family} ${variant} ${className}`}
      viewBox="0 0 200 200"
      aria-hidden="true"
    >
      {/* Family 0: Broken Astrolabe Arcs */}
      {family === 0 && (
        <g opacity={0.85}>
          {spec.arcSpecs.map((a, i) => (
            <path
              key={i}
              d={arcPath(100, 96, a.r, a.start, a.end)}
              fill="none"
              stroke="currentColor"
              strokeWidth={i === 1 ? 1.4 : 0.95}
              strokeDasharray={a.dash}
            />
          ))}
          <line x1="22" y1="96" x2="64" y2="96" stroke="currentColor" strokeWidth="0.9" />
          <line x1="136" y1="96" x2="178" y2="96" stroke="currentColor" strokeWidth="0.9" />
          <circle cx="100" cy="24" r="3" fill="none" stroke="currentColor" strokeWidth="1" />
          <SharedSplitAperture scale={apertureScale} />
        </g>
      )}

      {/* Family 1: Vertical Alchemical Staff */}
      {family === 1 && (
        <g opacity={0.88}>
          <line x1="100" y1="20" x2="100" y2="162" stroke="currentColor" strokeWidth="1.4" />
          <path d="M 78 36 L 100 18 L 122 36" fill="none" stroke="currentColor" strokeWidth="1.2" />
          {spec.notches.map((n, i) => (
            <g key={i}>
              <line
                x1={100 - n.left}
                y1={n.y}
                x2={100 + n.right}
                y2={n.y}
                stroke="currentColor"
                strokeWidth={i % 2 === 0 ? 1.1 : 0.8}
              />
              {n.dotLeft ? (
                <circle cx={100 - n.left - 5} cy={n.y} r="2" fill="currentColor" />
              ) : (
                <polygon
                  points={`${100 + n.right + 5},${n.y - 3} ${100 + n.right + 9},${n.y} ${100 + n.right + 5},${n.y + 3} ${100 + n.right + 1},${n.y}`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.9"
                />
              )}
            </g>
          ))}
          <SharedSplitAperture cy={96} scale={apertureScale} />
        </g>
      )}

      {/* Family 2: Fractured Hexagonal Lattice */}
      {family === 2 && (
        <g opacity={0.86}>
          <polygon
            points="100,22 162,58 162,132 100,168 38,132 38,58"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <polygon
            points="100,44 140,68 140,122 100,146 60,122 60,68"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.85"
            strokeDasharray="6 4"
          />
          <line x1="38" y1="58" x2="100" y2="96" stroke="currentColor" strokeWidth="0.85" />
          <line x1="162" y1="58" x2="100" y2="96" stroke="currentColor" strokeWidth="0.85" />
          <line x1="100" y1="168" x2="100" y2="122" stroke="currentColor" strokeWidth="0.85" />
          <path d="M 28 42 L 42 42 M 158 152 L 172 152" stroke="currentColor" strokeWidth="1.1" />
          <SharedSplitAperture scale={apertureScale} />
        </g>
      )}

      {/* Family 3: Cuneiform Wedge Cluster */}
      {family === 3 && (
        <g opacity={0.88}>
          <line x1="28" y1="30" x2="172" y2="30" stroke="currentColor" strokeWidth="1.1" />
          <line x1="28" y1="160" x2="172" y2="160" stroke="currentColor" strokeWidth="1.1" strokeDasharray="3 5" />
          {spec.wedges.map((pts, i) => (
            <polygon
              key={i}
              points={pts}
              fill={i % 3 === 0 ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeWidth="0.95"
              opacity={0.78}
            />
          ))}
          <SharedSplitAperture cy={96} scale={apertureScale} />
        </g>
      )}

      {/* Family 4: Split Resonance Waveform */}
      {family === 4 && (
        <g opacity={0.86}>
          <line x1="22" y1="96" x2="178" y2="96" stroke="currentColor" strokeWidth="0.8" strokeDasharray="4 4" />
          <polyline points={spec.wavePtsA} fill="none" stroke="currentColor" strokeWidth="1.2" />
          <polyline points={spec.wavePtsB} fill="none" stroke="currentColor" strokeWidth="1.05" opacity={0.78} />
          <line x1="46" y1="32" x2="46" y2="156" stroke="currentColor" strokeWidth="0.7" opacity={0.55} />
          <line x1="154" y1="32" x2="154" y2="156" stroke="currentColor" strokeWidth="0.7" opacity={0.55} />
          <SharedSplitAperture scale={apertureScale} />
        </g>
      )}

      {/* Family 5: Stacked Compass Chevrons */}
      {family === 5 && (
        <g opacity={0.88}>
          <polygon
            points={`100,${24 + spec.chevronOffset * 0.4} 166,144 34,144`}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.15"
          />
          <polyline
            points="44,54 100,154 156,54"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.95"
            strokeDasharray="7 4"
          />
          <polyline points="68,42 100,66 132,42" fill="none" stroke="currentColor" strokeWidth="1.1" />
          <circle cx="34" cy="144" r="2.6" fill="currentColor" />
          <circle cx="166" cy="144" r="2.6" fill="currentColor" />
          <SharedSplitAperture cy={104} scale={apertureScale} />
        </g>
      )}

      <text
        x="100"
        y={variant === 'full-plate' ? '188' : '184'}
        textAnchor="middle"
        fill="currentColor"
        fontSize={variant === 'full-plate' ? '13' : '10.5'}
        letterSpacing="5"
        opacity="0.82"
      >
        {spec.glyphs.join(' ')}
      </text>
    </svg>
  );
};

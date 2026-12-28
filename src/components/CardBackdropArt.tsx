import React from 'react';
import type { CardVisualMotif } from '../types/timeline';
import bigBangPlate from '../assets/plates/plate_big_bang.webp';
import milkyWayPlate from '../assets/plates/plate_milky_way.webp';
import abyssalOceanPlate from '../assets/plates/plate_abyssal_ocean.webp';
import dinosaursPlate from '../assets/plates/plate_dinosaurs_strata.webp';
import gizaPlate from '../assets/plates/plate_giza_monoliths.webp';
import voynichPlate from '../assets/plates/plate_voynich_botanical.webp';
import wardenclyffePlate from '../assets/plates/plate_wardenclyffe_coil.webp';
import cernPlate from '../assets/plates/plate_cern_collider.webp';
import lunarHorizonPlate from '../assets/plates/plate_lunar_horizon.webp';

/**
 * Understated museum-plate backdrop artwork reserved strictly for 21 unique landmark
 * milestones (9 bespoke WebP plates + 12 archival SVG engravings) so showcase cards
 * stand apart from matte archival stock with zero motif reuse.
 */
interface CardBackdropArtProps {
  motif: CardVisualMotif;
}

type WebpPlateKey =
  | 'big-bang'
  | 'milky-way'
  | 'abyssal-ocean'
  | 'dinosaurs'
  | 'pyramids'
  | 'voynich-folio'
  | 'wardenclyffe'
  | 'cern-collider'
  | 'lunar-monolith';

const WEBP_PLATES: Record<WebpPlateKey, { src: string; tone: 'dark' | 'paper' }> = {
  'big-bang': { src: bigBangPlate, tone: 'dark' },
  'milky-way': { src: milkyWayPlate, tone: 'dark' },
  'abyssal-ocean': { src: abyssalOceanPlate, tone: 'dark' },
  dinosaurs: { src: dinosaursPlate, tone: 'dark' },
  pyramids: { src: gizaPlate, tone: 'paper' },
  'voynich-folio': { src: voynichPlate, tone: 'paper' },
  wardenclyffe: { src: wardenclyffePlate, tone: 'paper' },
  'cern-collider': { src: cernPlate, tone: 'dark' },
  'lunar-monolith': { src: lunarHorizonPlate, tone: 'dark' },
};

function isWebpPlate(motif: CardVisualMotif): motif is WebpPlateKey {
  return motif in WEBP_PLATES;
}

export const CardBackdropArt: React.FC<CardBackdropArtProps> = ({ motif }) => {
  if (isWebpPlate(motif)) {
    const plate = WEBP_PLATES[motif];
    return (
      <div
        className={`card-backdrop-art is-webp-plate tone-${plate.tone} motif-${motif}`}
        aria-hidden="true"
      >
        <img src={plate.src} alt="" className="backdrop-plate-img" loading="eager" />
      </div>
    );
  }

  return (
    <div className={`card-backdrop-art motif-${motif}`} aria-hidden="true">
      {motif === 'carbon-lattice' && (
        <svg viewBox="0 0 600 220" preserveAspectRatio="xMaxYMid slice">
          <g fill="none" stroke="currentColor" strokeWidth="1.2">
            <polygon points="430,40 468,62 468,106 430,128 392,106 392,62" />
            <polygon points="506,84 544,106 544,150 506,172 468,150 468,106" />
            <polygon points="354,84 392,106 392,150 354,172 316,150 316,106" opacity="0.72" />
            <polygon points="430,128 468,150 468,194 430,216 392,194 392,150" opacity="0.6" />
          </g>
          <g fill="currentColor">
            <circle cx="430" cy="40" r="3" />
            <circle cx="468" cy="62" r="3" />
            <circle cx="468" cy="106" r="3" />
            <circle cx="392" cy="106" r="3" />
            <circle cx="506" cy="84" r="3" />
            <circle cx="544" cy="150" r="3" />
          </g>
        </svg>
      )}

      {motif === 'impact-crater' && (
        <svg viewBox="0 0 600 220" preserveAspectRatio="xMaxYMid slice">
          {[22, 44, 68, 96, 128].map((r, i) => (
            <ellipse
              key={r}
              cx="492"
              cy="148"
              rx={r}
              ry={r * 0.44}
              fill="none"
              stroke="currentColor"
              strokeWidth={i % 2 === 0 ? 1.25 : 0.75}
              strokeDasharray={i === 2 ? '8 5' : undefined}
              opacity={0.85 - i * 0.12}
            />
          ))}
          <path d="M 326 8 L 492 148" fill="none" stroke="currentColor" strokeWidth="1.4" strokeDasharray="10 4 2 4" />
          <path d="M 366 8 L 492 148" fill="none" stroke="currentColor" strokeWidth="0.6" opacity="0.55" />
          <circle cx="492" cy="148" r="5" fill="currentColor" opacity="0.68" />
        </svg>
      )}

      {motif === 'submerged-contours' && (
        <svg viewBox="0 0 600 220" preserveAspectRatio="xMaxYMid slice">
          {[28, 48, 70, 96, 126, 160].map((r, i) => (
            <circle
              key={r}
              cx="490"
              cy="122"
              r={r}
              fill="none"
              stroke="currentColor"
              strokeWidth={i % 2 === 0 ? 1.2 : 0.7}
              strokeDasharray={i === 3 ? '8 5' : undefined}
              opacity={0.85 - i * 0.1}
            />
          ))}
          <line x1="330" y1="122" x2="596" y2="122" stroke="currentColor" strokeWidth="0.6" opacity="0.55" />
          <line x1="490" y1="6" x2="490" y2="216" stroke="currentColor" strokeWidth="0.6" opacity="0.55" />
        </svg>
      )}

      {motif === 'megalith-ring' && (
        <svg viewBox="0 0 600 220" preserveAspectRatio="xMaxYMid slice">
          <circle cx="494" cy="112" r="88" fill="none" stroke="currentColor" strokeWidth="0.7" strokeDasharray="4 6" opacity="0.5" />
          <circle cx="494" cy="112" r="68" fill="none" stroke="currentColor" strokeWidth="1.1" strokeDasharray="16 8" />
          {/* Inner trilithon horseshoe arc */}
          <path d="M 452 142 A 50 50 0 1 1 536 142" fill="none" stroke="currentColor" strokeWidth="2.4" strokeDasharray="14 7" opacity="0.75" />
          {/* Outer megalith block plan ticks */}
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const x = 494 + Math.cos(rad) * 68;
            const y = 112 + Math.sin(rad) * 68;
            return (
              <rect
                key={deg}
                x={x - 5}
                y={y - 2.5}
                width="10"
                height="5"
                fill="currentColor"
                opacity="0.68"
                transform={`rotate(${deg + 90} ${x} ${y})`}
              />
            );
          })}
          {/* Summer solstice avenue axis */}
          <line x1="398" y1="208" x2="582" y2="24" stroke="currentColor" strokeWidth="0.85" strokeDasharray="5 5" opacity="0.62" />
          <circle cx="494" cy="112" r="4" fill="none" stroke="currentColor" strokeWidth="1" />
        </svg>
      )}

      {motif === 'bronze-gears' && (
        <svg viewBox="0 0 600 220" preserveAspectRatio="xMaxYMid slice">
          {/* Primary astronomical dial ring */}
          <circle cx="492" cy="116" r="76" fill="none" stroke="currentColor" strokeWidth="1.25" />
          <circle cx="492" cy="116" r="64" fill="none" stroke="currentColor" strokeWidth="0.7" strokeDasharray="3 4" opacity="0.65" />
          {[0, 20, 40, 60, 80, 100, 120, 140, 160, 180, 200, 220, 240, 260, 280, 300, 320, 340].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={492 + Math.cos(rad) * 76}
                y1={116 + Math.sin(rad) * 76}
                x2={492 + Math.cos(rad) * 84}
                y2={116 + Math.sin(rad) * 84}
                stroke="currentColor"
                strokeWidth="1.4"
                opacity="0.78"
              />
            );
          })}
          {/* Four-spoke main gear cross */}
          <line x1="416" y1="116" x2="568" y2="116" stroke="currentColor" strokeWidth="0.9" opacity="0.65" />
          <line x1="492" y1="40" x2="492" y2="192" stroke="currentColor" strokeWidth="0.9" opacity="0.65" />
          {/* Secondary meshing epicyclic gear */}
          <circle cx="408" cy="154" r="34" fill="none" stroke="currentColor" strokeWidth="1.1" strokeDasharray="6 3" />
          <circle cx="408" cy="154" r="10" fill="none" stroke="currentColor" strokeWidth="0.9" />
          {/* Tertiary vernier wheel */}
          <circle cx="430" cy="64" r="20" fill="none" stroke="currentColor" strokeWidth="0.9" strokeDasharray="4 3" opacity="0.72" />
          <circle cx="492" cy="116" r="14" fill="none" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      )}

      {motif === 'broken-dial' && (
        <svg viewBox="0 0 600 220" preserveAspectRatio="xMaxYMid slice">
          <circle cx="495" cy="112" r="88" fill="none" stroke="currentColor" strokeWidth="1.2" strokeDasharray="16 8 4 6" />
          <circle cx="495" cy="112" r="64" fill="none" stroke="currentColor" strokeWidth="0.85" strokeDasharray="6 4" />
          <line x1="415" y1="112" x2="575" y2="112" stroke="currentColor" strokeWidth="0.9" />
          <line x1="495" y1="24" x2="495" y2="200" stroke="currentColor" strokeWidth="0.9" />
          <path d="M 432 54 L 558 172" stroke="currentColor" strokeWidth="1.2" strokeDasharray="5 5" opacity="0.7" />
        </svg>
      )}

      {motif === 'alchemical-spark' && (
        <svg viewBox="0 0 600 220" preserveAspectRatio="xMaxYMid slice">
          <polygon points="480,32 546,146 414,146" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="480" cy="108" r="56" fill="none" stroke="currentColor" strokeWidth="0.85" strokeDasharray="4 5" />
          {[0, 30, 60, 120, 150, 210, 240, 300, 330].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={480 + Math.cos(rad) * 16}
                y1={108 + Math.sin(rad) * 16}
                x2={480 + Math.cos(rad) * 86}
                y2={108 + Math.sin(rad) * 86}
                stroke="currentColor"
                strokeWidth="0.7"
                opacity="0.55"
              />
            );
          })}
        </svg>
      )}

      {motif === 'lodge-seal' && (
        <svg viewBox="0 0 600 220" preserveAspectRatio="xMaxYMid slice">
          <polygon points="488,28 564,164 412,164" fill="none" stroke="currentColor" strokeWidth="1.3" />
          <line x1="436" y1="74" x2="540" y2="74" stroke="currentColor" strokeWidth="0.9" strokeDasharray="6 4" />
          <path d="M 454 114 Q 488 84 522 114 Q 488 144 454 114 Z" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="488" cy="114" r="7" fill="currentColor" opacity="0.7" />
        </svg>
      )}

      {motif === 'radial-blast' && (
        <svg viewBox="0 0 600 220" preserveAspectRatio="xMaxYMid slice">
          {[18, 42, 72, 108].map((r, i) => (
            <circle
              key={r}
              cx="496"
              cy="112"
              r={r}
              fill="none"
              stroke="currentColor"
              strokeWidth={i === 1 ? 1.1 : 0.65}
              strokeDasharray={i === 2 ? '5 6' : undefined}
              opacity={0.72 - i * 0.12}
            />
          ))}
          {Array.from({ length: 24 }, (_, idx) => {
            const deg = idx * 15;
            const rad = (deg * Math.PI) / 180;
            const inner = idx % 2 === 0 ? 16 : 26;
            const outer = idx % 3 === 0 ? 116 : idx % 2 === 0 ? 92 : 68;
            return (
              <line
                key={deg}
                x1={496 + Math.cos(rad) * inner}
                y1={112 + Math.sin(rad) * inner}
                x2={496 + Math.cos(rad) * outer}
                y2={112 + Math.sin(rad) * outer}
                stroke="currentColor"
                strokeWidth={idx % 3 === 0 ? 1.05 : 0.65}
                opacity="0.72"
              />
            );
          })}
          <circle cx="496" cy="112" r="4" fill="currentColor" opacity="0.75" />
        </svg>
      )}

      {motif === 'polar-radar' && (
        <svg viewBox="0 0 600 220" preserveAspectRatio="xMaxYMid slice">
          {[28, 54, 80, 106].map((r) => (
            <circle key={r} cx="496" cy="112" r={r} fill="none" stroke="currentColor" strokeWidth="0.85" opacity="0.72" />
          ))}
          <line x1="382" y1="112" x2="600" y2="112" stroke="currentColor" strokeWidth="0.7" />
          <line x1="496" y1="6" x2="496" y2="218" stroke="currentColor" strokeWidth="0.7" />
          <path d="M 496 112 L 566 36 A 106 106 0 0 1 598 92 Z" fill="currentColor" opacity="0.18" />
        </svg>
      )}

      {motif === 'lunar-trajectory' && (
        <svg viewBox="0 0 600 220" preserveAspectRatio="xMaxYMid slice">
          <circle cx="526" cy="84" r="32" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="328" cy="158" r="18" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.65" />
          <path d="M 328 140 C 374 44, 466 18, 526 52" fill="none" stroke="currentColor" strokeWidth="1.1" strokeDasharray="6 5" />
          <path d="M 526 116 C 482 184, 392 192, 344 166" fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.6" />
        </svg>
      )}

      {motif === 'orbital-flyby' && (
        <svg viewBox="0 0 600 220" preserveAspectRatio="xMaxYMid slice">
          <circle cx="480" cy="126" r="24" fill="none" stroke="currentColor" strokeWidth="1.3" />
          <circle cx="480" cy="126" r="56" fill="none" stroke="currentColor" strokeWidth="0.75" strokeDasharray="4 4" opacity="0.6" />
          <path d="M 280 212 Q 456 54 598 20" fill="none" stroke="currentColor" strokeWidth="1.3" />
          <circle cx="456" cy="82" r="4" fill="currentColor" />
        </svg>
      )}
    </div>
  );
};

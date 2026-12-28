import React from 'react';
import type { CardVisualMotif } from '../types/timeline';
import milkyWayPlate from '../assets/plates/plate_milky_way.webp';

/**
 * Understated museum-plate backdrop engravings reserved strictly for 13 landmark
 * milestones so showcase cards pop dramatically against duller matte neighbors.
 */
interface CardBackdropArtProps {
  motif: CardVisualMotif;
}

export const CardBackdropArt: React.FC<CardBackdropArtProps> = ({ motif }) => {
  if (motif === 'milky-way') {
    return (
      <div className="card-backdrop-art motif-milky-way" aria-hidden="true">
        <img src={milkyWayPlate} alt="" className="backdrop-milky-img" loading="eager" />
      </div>
    );
  }

  return (
    <div className={`card-backdrop-art motif-${motif}`} aria-hidden="true">
      {motif === 'dinosaurs' && (
        <svg viewBox="0 0 600 220" preserveAspectRatio="xMaxYMax slice">
          {/* Towering sauropod neck & back contour */}
          <path
            d="M 270 214 L 298 188 L 315 162 C 330 140 356 126 392 124 C 420 123 442 130 456 118 C 472 104 494 64 514 38 C 520 30 532 28 544 31 L 552 36 C 544 41 533 41 524 44 C 504 72 486 116 472 146 L 468 214 M 446 214 L 444 166 C 426 172 396 172 374 166 L 370 214 M 346 214 L 344 172"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          {/* Theropod outline */}
          <path
            d="M 140 206 L 178 190 C 194 182 212 162 222 144 C 228 134 240 130 250 132 L 266 130 L 268 139 L 250 144 L 244 156 L 236 178 L 244 214 M 224 214 L 218 186 L 204 198"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            opacity="0.72"
          />
          {/* Soaring pterosaur wings */}
          <path
            d="M 380 42 L 420 56 L 442 46 L 456 62 L 418 64 L 390 76 L 410 58 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.1"
            opacity="0.7"
          />
          {/* Geological strata linework */}
          <line x1="120" y1="214" x2="590" y2="214" stroke="currentColor" strokeWidth="0.9" strokeDasharray="6 6" opacity="0.65" />
          <line x1="210" y1="202" x2="590" y2="202" stroke="currentColor" strokeWidth="0.6" opacity="0.4" />
        </svg>
      )}

      {motif === 'pyramids' && (
        <svg viewBox="0 0 600 220" preserveAspectRatio="xMaxYMax slice">
          {/* Three Giza elevation silhouettes + solstice azimuth lines */}
          <polygon points="290,210 405,72 520,210" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <line x1="405" y1="72" x2="438" y2="210" stroke="currentColor" strokeWidth="0.9" opacity="0.7" />
          <polygon points="445,210 520,118 595,210" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.78" />
          <polygon points="222,210 278,144 334,210" fill="none" stroke="currentColor" strokeWidth="1.1" opacity="0.68" />
          <line x1="405" y1="12" x2="405" y2="210" stroke="currentColor" strokeWidth="0.7" strokeDasharray="4 6" opacity="0.55" />
          <circle cx="405" cy="72" r="26" fill="none" stroke="currentColor" strokeWidth="0.6" strokeDasharray="3 5" opacity="0.5" />
          <line x1="180" y1="210" x2="598" y2="210" stroke="currentColor" strokeWidth="0.9" />
        </svg>
      )}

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

      {motif === 'wardenclyffe' && (
        <svg viewBox="0 0 600 220" preserveAspectRatio="xMaxYMax slice">
          <polygon points="488,68 536,214 440,214" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <line x1="464" y1="142" x2="512" y2="142" stroke="currentColor" strokeWidth="0.9" />
          <line x1="452" y1="178" x2="524" y2="178" stroke="currentColor" strokeWidth="0.9" />
          <ellipse cx="488" cy="54" rx="28" ry="18" fill="none" stroke="currentColor" strokeWidth="1.2" />
          {[42, 62, 82].map((r) => (
            <path
              key={r}
              d={`M ${488 - r} 54 A ${r} ${r} 0 0 1 ${488 + r} 54`}
              fill="none"
              stroke="currentColor"
              strokeWidth="0.75"
              strokeDasharray="5 5"
              opacity="0.6"
            />
          ))}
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

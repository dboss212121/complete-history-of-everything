import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { SplinterBranch, SplinterImageKey } from '../types/timeline';
import { CryptoSigilSvg } from './CryptoSigilSvg';
import eyeWheelImg from '../assets/splinters/splinter_eye_wheel.webp';
import submergedRingsImg from '../assets/splinters/splinter_submerged_rings.webp';
import specimenPlateImg from '../assets/splinters/splinter_specimen_plate.webp';

const SPLINTER_IMAGES: Record<SplinterImageKey, string> = {
  'eye-wheel': eyeWheelImg,
  'submerged-rings': submergedRingsImg,
  'specimen-plate': specimenPlateImg,
};

interface SplinterTrackProps {
  branch: SplinterBranch;
  onClose: () => void;
}

/**
 * Horizontal alternate-timeline rail opened strictly from UV-only splinter arrows.
 * Drifts left-to-right from eerie divergence memos into textless unknown symbols
 * and unannotated monochrome artifact plates.
 */
export const SplinterTrack: React.FC<SplinterTrackProps> = ({ branch, onClose }) => {
  const railRef = useRef<HTMLDivElement | null>(null);

  const scrollByDir = (dir: -1 | 1) => {
    if (!railRef.current) return;
    railRef.current.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  return (
    <div
      className="splinter-track"
      id={`splinter-track-${branch.id}`}
      role="region"
      aria-label={`Alternate timeline splinter branch ${branch.code}`}
    >
      <div className="splinter-header">
        <div className="splinter-title-row">
          <span className="splinter-code-pill">⟿ NON-CANONICAL BRANCH {branch.code}</span>
          <span className="splinter-hint">scroll horizontally →</span>
        </div>

        <div className="splinter-controls">
          <button
            type="button"
            className="splinter-ctrl-btn"
            onClick={() => scrollByDir(-1)}
            aria-label="Scroll splinter left"
          >
            <ChevronLeft size={14} />
          </button>
          <button
            type="button"
            className="splinter-ctrl-btn"
            onClick={() => scrollByDir(1)}
            aria-label="Scroll splinter right"
          >
            <ChevronRight size={14} />
          </button>
          <button
            type="button"
            className="splinter-ctrl-btn"
            onClick={onClose}
            aria-label="Close splinter branch"
          >
            <X size={14} /> Close
          </button>
        </div>
      </div>

      <div className="splinter-rail" ref={railRef}>
        {branch.cards.map((card, idx) => (
          <div
            key={card.id}
            className={`splinter-card kind-${card.kind}`}
            data-splinter-card={card.id}
          >
            <div className="splinter-card-top">
              <span>{card.code}</span>
              <span>{idx < branch.cards.length - 1 ? '──▸' : '⊘'}</span>
            </div>

            {card.kind === 'pure-symbol' && (
              <div className="splinter-symbol-stage" aria-label="Unannotated symbolic plate">
                <CryptoSigilSvg seed={card.sigilSeed} variant="full-plate" />
                {card.glyphString && (
                  <div className="splinter-glyph-bar">{card.glyphString}</div>
                )}
              </div>
            )}

            {card.kind === 'artifact-image' && card.imageKey && (
              <div className="splinter-image-stage">
                <img
                  src={SPLINTER_IMAGES[card.imageKey]}
                  alt=""
                  className="splinter-artifact-img"
                  loading="eager"
                />
              </div>
            )}

            {(card.kind === 'dossier' || card.kind === 'corrupted') && (
              <div className="splinter-text-stage">
                {card.heading && <h5>{card.heading}</h5>}
                {card.body && <p>{card.body}</p>}
                {card.glyphString && (
                  <div className="splinter-glyph-inline">{card.glyphString}</div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

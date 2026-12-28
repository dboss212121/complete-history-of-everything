import React, { useRef, useState } from 'react';
import { Lock, RotateCw, RotateCcw } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';
import { CryptoSigilSvg } from './CryptoSigilSvg';

/**
 * Tiered future clearance wall:
 *  - `level-4` (Pass 1): Stops cleanly after 2029 Apophis with a prominent
 *    "Reinitialize Archive — Enable Full Notes Access" button below.
 *  - `omega-9` (Pass 2): Permanently sealed post-2099 plate — yet dragging
 *    horizontally or probing its upper-right corner flips it 180° to uncover
 *    the hidden 10^100 AD Heat Death Reboot summary & loop button!
 */

interface AccessDeniedPlateProps {
  tier: 'level-4' | 'omega-9';
  onGrantFullNotes?: () => void;
  onRebootToZero: () => void;
  onInspectFlip?: (tier: 'level-4' | 'omega-9') => void;
}

export const AccessDeniedPlate: React.FC<AccessDeniedPlateProps> = ({
  tier,
  onGrantFullNotes,
  onRebootToZero,
  onInspectFlip,
}) => {
  const [flipped, setFlipped] = useState(false);
  const [dragRy, setDragRy] = useState(0);
  const [dragging, setDragging] = useState(false);
  const dragStartX = useRef<number | null>(null);

  const toggleFlip = () => {
    const next = !flipped;
    setFlipped(next);
    setDragRy(0);
    soundEngine.playPaperFlip();
    if (next) onInspectFlip?.('omega-9');
  };

  if (tier === 'level-4') {
    return (
      <section className="access-denied-wrap" id="access-denied-level-4">
        <div className="access-denied-plate tier-level-4">
          <div className="ad-hazard-strip" aria-hidden="true" />
          <div className="ad-code">
            <Lock size={14} aria-hidden="true" />
            ACCESS DENIED · CLEARANCE LEVEL 4 REQUIRED
          </div>
          <h3>Post-2029 Forward Telemetry Restricted</h3>
          <p>
            Public mirror indexing terminates cleanly after April 13, 2029. Remaining plates,
            suppressed early-era annotations, unredacted verso logs, and post-2029 chronologies
            remain withheld from unauthenticated Pass-1 sessions.
          </p>

          <div className="ad-actions">
            {onGrantFullNotes && (
              <button
                id="reinit-full-notes-btn"
                type="button"
                className="ad-primary-btn"
                onClick={() => {
                  soundEngine.playCosmicStretch(0.95);
                  onGrantFullNotes();
                }}
              >
                <RotateCcw size={15} aria-hidden="true" />
                Reinitialize Archive — Enable Full Notes Access
              </button>
            )}
          </div>
          <div className="ad-footnote">
            DIV-VII // PUBLIC MIRROR LIMIT · TRY INSPECTING ERA SEAMS &amp; CARD BACKS UNDER 365NM
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="access-denied-wrap" id="access-denied-omega-9">
      <div className="node-slot" style={{ perspective: '1600px' }}>
        <div
          className={`node-tilt-shell ${dragging ? 'is-dragging' : ''} ${flipped ? 'is-flipped' : ''}`}
          style={{ transform: `rotateY(${(flipped ? 180 : 0) + dragRy}deg)` }}
          onPointerDown={(e) => {
            if ((e.target as HTMLElement).closest('button')) return;
            dragStartX.current = e.clientX;
            setDragging(true);
            e.currentTarget.setPointerCapture?.(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (dragStartX.current === null) return;
            const dx = e.clientX - dragStartX.current;
            setDragRy(Math.max(-75, Math.min(75, dx * 0.45)));
          }}
          onPointerUp={() => {
            if (dragStartX.current === null) return;
            const delta = dragRy;
            dragStartX.current = null;
            setDragging(false);
            setDragRy(0);
            if (Math.abs(delta) > 32) {
              toggleFlip();
            }
          }}
          onPointerCancel={() => {
            dragStartX.current = null;
            setDragging(false);
            setDragRy(0);
          }}
        >
          {/* Front sealed Omega-9 barrier — NO visible rotate button */}
          <div className="node-plate-face node-plate-front access-denied-plate tier-omega-9">
            <div className="ad-hazard-strip omega" aria-hidden="true" />
            <button
              id="flip-btn-omega-9"
              type="button"
              className="hidden-flip-hotspot"
              onClick={toggleFlip}
              aria-label="Inspect reverse surface of Omega-9 seal"
            />
            <div className="ad-top-row">
              <div className="ad-code omega">
                <Lock size={14} aria-hidden="true" />
                ACCESS DENIED · CLEARANCE OMEGA-9 REQUIRED
              </div>
            </div>

            <h3>Post-2099 Chronology Permanently Sealed</h3>
            <p>
              Full Notes Access does not confer forward clearance past December 31, 2099 (or
              adjusted Phantom-Time 1802). Further plates—including theoretical timeline rotation
              and thermodynamic teardown—are unavailable on this surface.
            </p>
            <div className="ad-footnote">
              ERROR 0x00OMEGA9 · DO NOT ATTEMPT TO INSPECT THE REVERSE SURFACE
            </div>
          </div>

          {/* Reverse secret: 10^100 AD Heat Death & Reboot */}
          <div
            className="node-plate-face node-plate-back access-denied-back"
            aria-hidden={!flipped}
          >
            <div className="uv-back-sigils uv-reveal-target" data-uv-mirrored="true" aria-hidden="true">
              <CryptoSigilSvg seed={999001} variant="margin-scatter" className="sigil-tl" />
              <CryptoSigilSvg seed={999002} variant="margin-scatter" className="sigil-br" />
            </div>

            <span className="back-stamp">10¹⁰⁰ AD · OMEGA-9 VERSO</span>
            <h4>Heat Death &amp; Simulation Garbage Collection</h4>
            <p>
              After the final black holes evaporate quietly, entropy settles evenly across zero
              remaining temperature gradients. Memory freed: 10⁸⁰ baryons. Outstanding defects
              carried forward: lower back pain, missing Year 0, unannotated dodecahedra.
            </p>
            <p className="theo-ref-line">
              THEO-INF/OMEGA-00 — post-entropy reset correspondence noted in margin (strictly theoretical)
            </p>

            <div className="back-folio-footer">
              <button
                id="omega-reboot-btn"
                type="button"
                className="ad-primary-btn"
                onClick={() => {
                  soundEngine.playCosmicStretch(1);
                  onRebootToZero();
                }}
              >
                <RotateCcw size={14} aria-hidden="true" />
                Reinitialize Timeline → T − 0.001
              </button>

              <button
                type="button"
                className="node-rotate-btn"
                style={{ color: 'inherit', borderColor: 'currentColor' }}
                onClick={toggleFlip}
              >
                <RotateCw size={12} aria-hidden="true" />
                Return to Seal
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

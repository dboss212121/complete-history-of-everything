import React, { useMemo, useRef, useState } from 'react';
import { RotateCw, ArrowUpRight, Lock, Unlock } from 'lucide-react';
import type { AltFact, SymbolType, TimelineNode } from '../types/timeline';
import { getMysteryGlyphEntry, getSymbolMeta } from '../data/symbols';
import { RedactedText } from './RedactedText';
import { soundEngine } from '../utils/soundEngine';

/**
 * ╔══════════════════════════════════════════════════════════════════════════╗
 * ║  TIMELINE NODE PLATE: src/components/TimelineNodeCard.tsx                ║
 * ║  Handles:                                                                ║
 * ║   - Interactive 3D horizontal drag-tilt & 180° reverse-side flip         ║
 * ║   - Dedicated "Rotate Plate" button (never fights text selection)        ║
 * ║   - Core 8 symbols + Annex 9-Q mystery glyphs with unhelpful tooltips    ║
 * ║   - Consensus-Only mode with "stubborn anomalies" refusing to hide       ║
 * ║   - Inline `[REDACTED:...]` 3-click censorship bars                      ║
 * ║   - UV Blacklight margin ink note                                        ║
 * ╚══════════════════════════════════════════════════════════════════════════╝
 */

interface TimelineNodeCardProps {
  node: TimelineNode;
  symbolFilter: SymbolType | 'all';
  consensusOnly: boolean;
  inspect3dMode: boolean;
  isThreadTarget: boolean;
  nodeTitleMap: Record<string, string>;
  onWatchlistBump: (delta: number, reason: string, customToast?: string) => void;
  onJumpToNode: (targetId: string) => void;
  onUserInteraction: () => void;
}

export const TimelineNodeCard: React.FC<TimelineNodeCardProps> = ({
  node,
  symbolFilter,
  consensusOnly,
  inspect3dMode,
  isThreadTarget,
  nodeTitleMap,
  onWatchlistBump,
  onJumpToNode,
  onUserInteraction,
}) => {
  const [openFactIds, setOpenFactIds] = useState<string[]>([]);
  const [flipped, setFlipped] = useState(false);
  const [secretRevealed, setSecretRevealed] = useState(false);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const [dragging, setDragging] = useState(false);

  const dragStart = useRef<{ x: number; y: number; baseRy: number } | null>(null);
  const flippedOnce = useRef(false);

  const visibleFacts = useMemo(() => {
    return node.altFacts.filter((fact) => {
      if (consensusOnly && !fact.isStubbornAnomaly) return false;
      if (symbolFilter !== 'all' && fact.symbol !== symbolFilter) return false;
      return true;
    });
  }, [node.altFacts, consensusOnly, symbolFilter]);

  const toggleFact = (fact: AltFact) => {
    onUserInteraction();
    const isOpening = !openFactIds.includes(fact.id);
    setOpenFactIds((prev) =>
      isOpening ? [...prev, fact.id] : prev.filter((id) => id !== fact.id)
    );

    if (isOpening) {
      if (fact.symbol === 'watchlist') {
        soundEngine.playGeigerClick();
        onWatchlistBump(
          fact.watchlistDelta ?? 1,
          `Inspected warning on "${node.title}"`,
          fact.watchlistToast
        );
      } else if (fact.symbol === 'mystery-glyph') {
        soundEngine.playMysteryChime();
        if (fact.watchlistDelta) {
          onWatchlistBump(
            fact.watchlistDelta,
            `Probed Annex 9-Q glyph on "${node.title}"`,
            fact.watchlistToast
          );
        }
      } else if (node.isGlitchZone) {
        soundEngine.playGlitchStatic();
      } else {
        soundEngine.playPaperFlip();
        if (fact.watchlistDelta) {
          onWatchlistBump(
            fact.watchlistDelta,
            `Opened "${fact.title}"`,
            fact.watchlistToast
          );
        }
      }
    }
  };

  const handleToggleFlip = () => {
    onUserInteraction();
    const nextFlipped = !flipped;
    setFlipped(nextFlipped);
    setTilt({ rx: 0, ry: 0 });
    soundEngine.playPaperFlip();
    if (nextFlipped && node.reverseSecret && !flippedOnce.current) {
      flippedOnce.current = true;
      if (node.reverseSecret.watchlistDelta) {
        onWatchlistBump(
          node.reverseSecret.watchlistDelta,
          `Rotated plate "${node.title}" to reverse side`,
          `Reverse plate inspected: ${node.reverseSecret.stamp}.`
        );
      }
    }
  };

  const startDrag = (e: React.PointerEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('button, a, input, textarea')) return;
    if (!inspect3dMode && !(e.currentTarget as HTMLElement).classList.contains('node-drag-bar')) {
      return;
    }
    dragStart.current = {
      x: e.clientX,
      y: e.clientY,
      baseRy: flipped ? 180 : 0,
    };
    setDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const moveDrag = (e: React.PointerEvent<HTMLElement>) => {
    if (!dragStart.current) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    const ry = Math.max(-75, Math.min(75, dx * 0.45));
    const rx = Math.max(-14, Math.min(14, -dy * 0.14));
    setTilt({ rx, ry });
  };

  const endDrag = () => {
    if (!dragStart.current) return;
    const dragRy = tilt.ry;
    dragStart.current = null;
    setDragging(false);
    setTilt({ rx: 0, ry: 0 });
    // Snap flip cleanly when dragged past ~32° horizontally
    if (Math.abs(dragRy) > 32) {
      handleToggleFlip();
    }
  };

  const allOpen =
    visibleFacts.length > 0 && visibleFacts.every((f) => openFactIds.includes(f.id));

  const transformString = `rotateX(${tilt.rx}deg) rotateY(${(flipped ? 180 : 0) + tilt.ry}deg)`;

  return (
    <article
      id={`node-${node.id}`}
      data-node-id={node.id}
      className={[
        'node-slot',
        node.isHotspot ? 'is-hotspot' : '',
        node.isGlitchZone ? 'is-glitch-zone' : '',
        isThreadTarget ? 'is-thread-target' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span className="node-spine-marker" aria-hidden="true" />

      <div
        className={`node-tilt-shell ${dragging ? 'is-dragging' : ''} ${
          inspect3dMode ? 'is-inspect-mode' : ''
        } ${flipped ? 'is-flipped' : ''}`}
        style={{ transform: transformString }}
        onPointerDown={inspect3dMode ? startDrag : undefined}
        onPointerMove={inspect3dMode ? moveDrag : undefined}
        onPointerUp={inspect3dMode ? endDrag : undefined}
        onPointerCancel={inspect3dMode ? endDrag : undefined}
      >
        {/* ─── FRONT PLATE ─────────────────────────────────────────────────── */}
        <div className="node-plate-face node-plate-front">
          {node.reverseSecret && (
            <span
              className="node-dogear-hint"
              title="Reverse-side inscription detected — drag header or click Rotate Plate"
              aria-hidden="true"
            />
          )}

          <div
            className="node-drag-bar"
            onPointerDown={!inspect3dMode ? startDrag : undefined}
            onPointerMove={!inspect3dMode ? moveDrag : undefined}
            onPointerUp={!inspect3dMode ? endDrag : undefined}
            onPointerCancel={!inspect3dMode ? endDrag : undefined}
            title="Drag horizontally to tilt or flip plate in 3D"
          >
            <div className="node-date-row">
              <span>{node.displayDate}</span>
              {node.locationOrDomain && (
                <span className="node-domain">· {node.locationOrDomain}</span>
              )}
              {node.isHotspot && <span className="node-hotspot-tag">Deep Dossier</span>}
              {node.userCreated && <span className="node-hotspot-tag">Friend Entry</span>}
            </div>

            <div className="node-actions-row">
              <button
                type="button"
                id={`flip-btn-${node.id}`}
                className={`node-rotate-btn ${node.reverseSecret ? 'has-secret' : ''}`}
                onClick={handleToggleFlip}
                aria-label={`Rotate plate for ${node.title}`}
              >
                <RotateCw size={12} aria-hidden="true" />
                {node.reverseSecret ? 'Rotate Plate ⊘' : 'Rotate'}
              </button>
            </div>
          </div>

          {node.isGlitchZone && (
            <div className="glitch-banner-strip">
              Signal Notice: Calendar index transition corrupted — rendered fuzzy to minimize
              scholarly &amp; theological disputes.
            </div>
          )}

          <h3 className="node-title" data-text={node.title}>
            {node.title}
          </h3>
          <p className="node-summary">{node.officialSummary}</p>

          {visibleFacts.length > 0 && (
            <>
              <div className="altfacts-controls-row">
                <span className="altfacts-heading">
                  {consensusOnly
                    ? `${visibleFacts.length} Stubborn Anomal${
                        visibleFacts.length === 1 ? 'y' : 'ies'
                      } (Refused Suppression)`
                    : `${visibleFacts.length} Attached Note${visibleFacts.length === 1 ? '' : 's'}`}
                </span>
                {visibleFacts.length > 1 && (
                  <button
                    type="button"
                    className="altfacts-expand-all"
                    onClick={() => {
                      onUserInteraction();
                      if (allOpen) {
                        setOpenFactIds([]);
                      } else {
                        setOpenFactIds(visibleFacts.map((f) => f.id));
                        soundEngine.playPaperFlip();
                      }
                    }}
                  >
                    {allOpen ? 'Collapse Notes' : 'Expand All'}
                  </button>
                )}
              </div>

              <div className="altfacts-chip-strip">
                {visibleFacts.map((fact) => {
                  const meta = getSymbolMeta(fact.symbol);
                  const mystery =
                    fact.symbol === 'mystery-glyph'
                      ? getMysteryGlyphEntry(fact.mysteryGlyph)
                      : null;
                  const glyph = mystery ? mystery.glyph : meta.glyph;
                  const tooltip = mystery
                    ? fact.mysteryTooltip ?? mystery.unhelpfulTooltip
                    : `${meta.name}: ${meta.interactionHint}`;
                  const isOpen = openFactIds.includes(fact.id);

                  return (
                    <button
                      key={fact.id}
                      id={`fact-chip-${fact.id}`}
                      type="button"
                      className={[
                        'altfact-chip',
                        isOpen ? 'is-open' : '',
                        fact.isStubbornAnomaly ? 'is-stubborn' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      style={{ '--chip-accent': meta.accentHex } as React.CSSProperties}
                      title={tooltip}
                      aria-expanded={isOpen}
                      onClick={() => toggleFact(fact)}
                    >
                      <span className="altfact-chip-glyph" aria-hidden="true">
                        {glyph}
                      </span>
                      <span>{fact.label}</span>
                    </button>
                  );
                })}
              </div>

              {openFactIds.some((id) => visibleFacts.some((f) => f.id === id)) && (
                <div className="altfacts-open-stack">
                  {visibleFacts
                    .filter((fact) => openFactIds.includes(fact.id))
                    .map((fact) => {
                      const meta = getSymbolMeta(fact.symbol);
                      const mystery =
                        fact.symbol === 'mystery-glyph'
                          ? getMysteryGlyphEntry(fact.mysteryGlyph)
                          : null;
                      return (
                        <div
                          key={fact.id}
                          className="altfact-drawer"
                          style={{ '--chip-accent': meta.accentHex } as React.CSSProperties}
                        >
                          <div className="altfact-drawer-head">
                            <span className="altfact-drawer-title">
                              {mystery ? mystery.glyph : meta.glyph} {fact.title}
                            </span>
                            <span className="altfact-drawer-meta">
                              {meta.deptCode}
                              {fact.isStubbornAnomaly ? ' · STUBBORN ANOMALY' : ''}
                            </span>
                          </div>

                          <p className="altfact-drawer-body">
                            <RedactedText
                              text={fact.body}
                              onUnredact={(excerpt) =>
                                onWatchlistBump(
                                  1,
                                  `Unredacted phrase on "${node.title}"`,
                                  `Redaction peeled ("${excerpt}…"). Logged softly.`
                                )
                              }
                            />
                          </p>

                          {mystery && (
                            <div className="altfact-mystery-note">
                              [{mystery.codeName}] — {fact.mysteryTooltip ?? mystery.unhelpfulTooltip}
                            </div>
                          )}

                          {fact.linkedNodeIds && fact.linkedNodeIds.length > 0 && (
                            <div className="altfact-thread-links">
                              {fact.linkedNodeIds.map((targetId) => (
                                <button
                                  key={targetId}
                                  type="button"
                                  className="thread-jump-btn"
                                  onClick={() => onJumpToNode(targetId)}
                                >
                                  ☍ Follow Thread: {nodeTitleMap[targetId] ?? targetId}
                                  <ArrowUpRight size={11} aria-hidden="true" />
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>
              )}
            </>
          )}

          {node.uvMarginNote && (
            <div className="uv-ink-note" aria-label="Invisible ink margin note">
              [UV INK] {node.uvMarginNote}
            </div>
          )}
        </div>

        {/* ─── REVERSE SIDE PLATE (3D FLIP) ────────────────────────────────── */}
        <div
          className="node-plate-face node-plate-back"
          aria-hidden={!flipped}
        >
          <div>
            <span className="back-stamp">
              {node.reverseSecret ? node.reverseSecret.stamp : 'BLANK REVERSE PLATE'}
            </span>
            <h4>
              {node.reverseSecret
                ? node.reverseSecret.heading
                : 'Nothing to See on the Back of This Plate'}
            </h4>
            <p>
              <RedactedText
                text={
                  node.reverseSecret
                    ? node.reverseSecret.body
                    : 'Seriously, this entry is just cardstock on the reverse. Please stop rotating every single historical milestone hoping to catch the committee slipping—wait, actually keep checking, we definitely hid some.'
                }
                onUnredact={(excerpt) =>
                  onWatchlistBump(
                    1,
                    `Unredacted reverse side of "${node.title}"`,
                    `Back-face redaction lifted ("${excerpt}…").`
                  )
                }
              />
            </p>

            {node.reverseSecret?.secretButtonLabel && (
              <div>
                <button
                  type="button"
                  id={`secret-btn-${node.id}`}
                  className="secret-reveal-btn"
                  onClick={() => {
                    const next = !secretRevealed;
                    setSecretRevealed(next);
                    if (next) {
                      soundEngine.playGeigerClick();
                      onWatchlistBump(
                        2,
                        `Pressed classified reverse button on "${node.title}"`,
                        `Classified memo opened: ${node.reverseSecret?.secretButtonLabel}.`
                      );
                    }
                  }}
                >
                  {secretRevealed ? (
                    <Unlock size={13} aria-hidden="true" />
                  ) : (
                    <Lock size={13} aria-hidden="true" />
                  )}
                  {node.reverseSecret.secretButtonLabel}
                </button>

                {secretRevealed && node.reverseSecret.secretButtonReveal && (
                  <div className="secret-reveal-box" id={`secret-reveal-${node.id}`}>
                    {node.reverseSecret.secretButtonReveal}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="back-folio-footer">
            <span>FOLIO REV · {node.id.toUpperCase()}</span>
            <button
              type="button"
              className="node-rotate-btn"
              style={{ color: 'inherit', borderColor: 'currentColor' }}
              onClick={handleToggleFlip}
            >
              <RotateCw size={12} aria-hidden="true" />
              Return to Front
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

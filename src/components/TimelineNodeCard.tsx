import React, { useMemo, useRef, useState } from 'react';
import { RotateCw, ArrowUpRight, Lock, Unlock } from 'lucide-react';
import type { AltFact, SplinterBranch, SymbolType, TimelineNode } from '../types/timeline';
import { getMysteryGlyphEntry, getSymbolMeta } from '../data/symbols';
import { RedactedText } from './RedactedText';
import { CryptoSigilSvg } from './CryptoSigilSvg';
import { SplinterTrack } from './SplinterTrack';
import { CardBackdropArt } from './CardBackdropArt';
import { soundEngine } from '../utils/soundEngine';

/**
 * ╔══════════════════════════════════════════════════════════════════════════╗
 * ║  TIMELINE NODE PLATE v2: src/components/TimelineNodeCard.tsx             ║
 * ║  Upgrades:                                                               ║
 * ║   - Subtler dry blank cardstock backs ("Nothing here. Just cardstock.")  ║
 * ║   - UV-only scattered crypto-hieroglyphics on ALL card backs             ║
 * ║   - Standalone Field specimen logs & strictly theoretical DIV-REFs         ║
 * ║   - Pass 1 vs. Pass 2 ("Full Notes Access") progressive disclosure       ║
 * ║   - UV-only Splinter arrow opening inline horizontal alternate timelines ║
 * ╚══════════════════════════════════════════════════════════════════════════╝
 */

interface TimelineNodeCardProps {
  node: TimelineNode;
  symbolFilter: SymbolType | 'all';
  consensusOnly: boolean;
  fullNotesAccess: boolean;
  inspect3dMode: boolean;
  isThreadTarget: boolean;
  splinterBranch?: SplinterBranch;
  nodeTitleMap: Record<string, string>;
  onWatchlistBump: (delta: number, reason: string, customToast?: string) => void;
  onJumpToNode: (targetId: string) => void;
  onUserInteraction: (logMessage?: string) => void;
}

const SUBTLE_BLANK_VERSO = [
  'Nothing here. Just cardstock.',
  'Blank reverse stock.',
  'Unprinted folio verso.',
  'Cardstock. Nothing indexed.',
  'Reverse surface left intentionally blank.',
];

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export const TimelineNodeCard: React.FC<TimelineNodeCardProps> = ({
  node,
  symbolFilter,
  consensusOnly,
  fullNotesAccess,
  inspect3dMode,
  isThreadTarget,
  splinterBranch,
  nodeTitleMap,
  onWatchlistBump,
  onJumpToNode,
  onUserInteraction,
}) => {
  const [openFactIds, setOpenFactIds] = useState<string[]>([]);
  const [flipped, setFlipped] = useState(false);
  const [secretRevealed, setSecretRevealed] = useState(false);
  const [splinterOpen, setSplinterOpen] = useState(false);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const [dragging, setDragging] = useState(false);

  const dragStart = useRef<{ x: number; y: number; baseRy: number } | null>(null);
  const flippedOnce = useRef(false);

  const nodeHash = useMemo(() => hashString(node.id), [node.id]);
  const blankVersoLine = SUBTLE_BLANK_VERSO[nodeHash % SUBTLE_BLANK_VERSO.length];

  const visibleFacts = useMemo(() => {
    const filtered = node.altFacts.filter((fact) => {
      if (consensusOnly && !fact.isStubbornAnomaly) return false;
      if (symbolFilter !== 'all' && fact.symbol !== symbolFilter) return false;
      if (!fullNotesAccess) {
        if (fact.requiresFullNotes) return false;
        if (
          (node.era === 'cosmic-dawn' || node.era === 'prehistory' || node.era === 'ancient') &&
          fact.symbol !== 'footnote' &&
          !fact.pass1Visible
        ) {
          return false;
        }
      }
      return true;
    });

    if (!fullNotesAccess && !consensusOnly && symbolFilter === 'all') {
      if (node.era === 'cosmic-dawn' || node.era === 'prehistory' || node.era === 'ancient') {
        return filtered.slice(0, 2);
      }
      if (node.era === 'glitch-medieval') {
        return filtered.slice(0, 3);
      }
    }

    return filtered;
  }, [node.altFacts, node.era, consensusOnly, symbolFilter, fullNotesAccess]);

  const hiddenCount = node.altFacts.length - visibleFacts.length;

  const toggleFact = (fact: AltFact) => {
    const isOpening = !openFactIds.includes(fact.id);
    onUserInteraction(
      isOpening ? `opened note: ${fact.label.toLowerCase()} (${node.id})` : undefined
    );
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
    const nextFlipped = !flipped;
    onUserInteraction(
      nextFlipped ? `rotated plate: ${node.id}` : `returned plate: ${node.id}`
    );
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
    if (Math.abs(dragRy) > 32) {
      handleToggleFlip();
    }
  };

  const allOpen =
    visibleFacts.length > 0 && visibleFacts.every((f) => openFactIds.includes(f.id));

  const transformString = `rotateX(${tilt.rx}deg) rotateY(${(flipped ? 180 : 0) + tilt.ry}deg)`;

  // Subtle corner sigil angles derived deterministically from node ID
  const sigilRotA = ((nodeHash % 29) - 14);
  const sigilRotB = (((nodeHash >> 4) % 35) - 17);

  return (
    <article
      id={`node-${node.id}`}
      data-node-id={node.id}
      className={[
        'node-slot',
        node.isHotspot && fullNotesAccess ? 'is-hotspot' : '',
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
        <div
          className={`node-plate-face node-plate-front ${
            node.visualMotif ? `has-motif motif-surface-${node.visualMotif}` : 'is-matte-plate'
          }`}
        >
          {node.visualMotif && <CardBackdropArt motif={node.visualMotif} />}

          {/* Completely invisible corner flip target — no visual indicator or cursor giveaway */}
          <button
            type="button"
            id={`flip-btn-${node.id}`}
            className="hidden-flip-hotspot"
            onClick={handleToggleFlip}
            aria-label={`Inspect reverse surface for ${node.title}`}
          />

          <div
            className="node-drag-bar"
            onPointerDown={!inspect3dMode ? startDrag : undefined}
            onPointerMove={!inspect3dMode ? moveDrag : undefined}
            onPointerUp={!inspect3dMode ? endDrag : undefined}
            onPointerCancel={!inspect3dMode ? endDrag : undefined}
          >
            <div className="node-date-row">
              <span>{node.displayDate}</span>
              {node.locationOrDomain && (
                <span className="node-domain">· {node.locationOrDomain}</span>
              )}
              {node.isHotspot && fullNotesAccess && (
                <span className="node-hotspot-tag">Deep Dossier</span>
              )}
              {node.userCreated && <span className="node-hotspot-tag">Friend Entry</span>}
            </div>

            <div className="node-actions-row">
              {splinterBranch && (
                <button
                  type="button"
                  id={`splinter-btn-${node.id}`}
                  className={`uv-splinter-trigger uv-reveal-target ${splinterOpen ? 'is-open' : ''}`}
                  onClick={() => {
                    const next = !splinterOpen;
                    setSplinterOpen(next);
                    soundEngine.playMysteryChime();
                    onUserInteraction(
                      next
                        ? `entered splinter ${splinterBranch.code} (${node.id})`
                        : `closed splinter ${splinterBranch.code}`
                    );
                  }}
                >
                  {splinterBranch.uvArrowLabel}
                </button>
              )}
            </div>
          </div>

          {node.isGlitchZone && (
            <div
              className="glitch-banner-strip"
              data-text="TEMPORAL SEAM CORRUPTED // INDEX 0x0000 UNRECOVERABLE — STRUCTURAL ECHO LOGGED"
            >
              TEMPORAL SEAM CORRUPTED // INDEX 0x0000 UNRECOVERABLE — STRUCTURAL ECHO LOGGED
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
                    : `${visibleFacts.length} Attached Note${visibleFacts.length === 1 ? '' : 's'}${
                        !fullNotesAccess && hiddenCount > 0 ? ` · ${hiddenCount} withheld` : ''
                      }`}
                </span>
                {visibleFacts.length > 1 && (
                  <button
                    type="button"
                    className="altfacts-expand-all"
                    onClick={() => {
                      onUserInteraction(`expanded all notes (${node.id})`);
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
                              onUnredact={(excerpt) => {
                                onUserInteraction(`unredacted clause (${node.id})`);
                                onWatchlistBump(
                                  1,
                                  `Unredacted phrase on "${node.title}"`,
                                  `Redaction peeled ("${excerpt}…"). Logged softly.`
                                );
                              }}
                            />
                          </p>

                          {fact.specimenLog && <div className="specimen-stamp-line">{fact.specimenLog}</div>}
                          {fact.theologyRef && (
                            <div className="theo-ref-line">{fact.theologyRef}</div>
                          )}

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
            <div className="uv-ink-note uv-reveal-target" aria-label="Invisible margin annotation">
              {node.uvMarginNote}
            </div>
          )}
        </div>

        {/* ─── REVERSE SIDE PLATE (3D FLIP) ────────────────────────────────── */}
        {(() => {
          const isErasedBlank = !node.reverseSecret && nodeHash % 5 < 2;
          const sigilLayout = `layout-${nodeHash % 4}`;
          return (
            <div
              className={`node-plate-face node-plate-back ${isErasedBlank ? 'is-erased-blank' : ''}`}
              aria-hidden={!flipped}
            >
              {/* Varied UV-only crypto-hieroglyphics across 6 connected sigil families */}
              <div
                className={`uv-back-sigils uv-reveal-target ${sigilLayout}`}
                data-uv-mirrored="true"
                aria-hidden="true"
              >
                <div className="uv-sigil-slot slot-a" style={{ transform: `rotate(${sigilRotA}deg)` }}>
                  <CryptoSigilSvg seed={nodeHash} variant="margin-scatter" />
                </div>
                <div className="uv-sigil-slot slot-b" style={{ transform: `rotate(${sigilRotB}deg)` }}>
                  <CryptoSigilSvg seed={nodeHash + 3} variant="margin-scatter" />
                </div>
              </div>

              {isErasedBlank ? (
                <>
                  {/* Literally erased — zero words, zero stamps, zero folio labels */}
                  <button
                    type="button"
                    className="erased-return-hotspot"
                    onClick={handleToggleFlip}
                    aria-label={`Return ${node.title} to front`}
                  />
                  <button
                    type="button"
                    className="erased-ghost-return"
                    onClick={handleToggleFlip}
                    aria-label="Return to front"
                  >
                    ↺
                  </button>
                </>
              ) : (
                <>
                  <div style={{ position: 'relative', zIndex: 2 }}>
                    <span className={`back-stamp ${node.reverseSecret ? '' : 'is-plain'}`}>
                      {node.reverseSecret ? node.reverseSecret.stamp : 'VERSO · UNPRINTED'}
                    </span>

                    {node.reverseSecret ? (
                      <>
                        <h4>{node.reverseSecret.heading}</h4>
                        <p>
                          <RedactedText
                            text={node.reverseSecret.body}
                            onUnredact={(excerpt) => {
                              onUserInteraction(`unredacted verso (${node.id})`);
                              onWatchlistBump(
                                1,
                                `Unredacted reverse side of "${node.title}"`,
                                `Back-face redaction lifted ("${excerpt}…").`
                              );
                            }}
                          />
                        </p>

                        {node.reverseSecret.specimenLog && (
                          <div className="specimen-stamp-line">{node.reverseSecret.specimenLog}</div>
                        )}

                        {node.reverseSecret.theologyRef && (
                          <div className="theo-ref-line">{node.reverseSecret.theologyRef}</div>
                        )}

                        {node.reverseSecret.secretButtonLabel && (
                          <div style={{ marginTop: '0.75rem' }}>
                            <button
                              type="button"
                              id={`secret-btn-${node.id}`}
                              className="secret-reveal-btn"
                              onClick={() => {
                                const next = !secretRevealed;
                                setSecretRevealed(next);
                                if (next) {
                                  soundEngine.playGeigerClick();
                                  onUserInteraction(`pressed secret button (${node.id})`);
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
                      </>
                    ) : (
                      <p className="blank-verso-line">{blankVersoLine}</p>
                    )}
                  </div>

                  <div className="back-folio-footer" style={{ position: 'relative', zIndex: 2 }}>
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
                </>
              )}
            </div>
          );
        })()}
      </div>

      {/* Inline horizontal alternate-timeline Splinter track */}
      {splinterOpen && splinterBranch && (
        <SplinterTrack
          branch={splinterBranch}
          onClose={() => {
            setSplinterOpen(false);
            onUserInteraction(`closed splinter ${splinterBranch.code}`);
          }}
        />
      )}
    </article>
  );
};

/**
 * ╔══════════════════════════════════════════════════════════════════════════╗
 * ║  SCHEMA: src/types/timeline.ts                                           ║
 * ║  "Everything that ever happened fits neatly into four TypeScript types." ║
 * ║  — Lead Chronological Architect, right before going on permanent leave.  ║
 * ║                                                                          ║
 * ║  Notice that `era` is a closed union of 7 eras. There is deliberately    ║
 * ║  no `'pre-big-bang'` variant. If your compiler suggests one, restart     ║
 * ║  your machine and forget what you saw.                                   ║
 * ╚══════════════════════════════════════════════════════════════════════════╝
 */

export type EraId =
  | 'cosmic-dawn'
  | 'prehistory'
  | 'ancient'
  | 'glitch-medieval'
  | 'enlightenment'
  | 'modern-dossier'
  | 'future-reboot';

export type SymbolType =
  | 'footnote'           // ? Academic / dubious footnote
  | 'watchlist'          // ⚠ Triggers agency attention
  | 'redacted'           // 👁 Contains suppressed/redacted text
  | 'outside-knowledge'  // ✦ Suspiciously early or external intel
  | 'chronology-anomaly' // ⧖ Missing, forged, or warped time
  | 'cover-up'           // ❖ Secret society / coordinated hush
  | 'thread'             // ☍ Cross-era red-string connection
  | 'reverse-only'       // ⊘ Best paired with 3D plate flip
  | 'mystery-glyph';     // ⌬ ⍉ ⟁ ... Unexplainable Annex 9-Q stamps

export interface AltFact {
  /** Unique slug inside the global index. Duplicate IDs trigger Drawer C. */
  id: string;
  symbol: SymbolType;
  /** Optional unexplainable glyph rendered when symbol === 'mystery-glyph' (or as an extra quirk). */
  mysteryGlyph?: string;
  /** Deliberately unhelpful tooltip for mystery glyphs. */
  mysteryTooltip?: string;
  /** Short deadpan badge label, e.g. "Peer-Reviewed Doubt" or "Compliance Warning". */
  label: string;
  /** Concise punchy title for the note. */
  title: string;
  /**
   * Note body. Supports inline `[REDACTED:secret text]` markers that turn into
   * interactive 3-click censorship bars in the UI.
   *
   * Reminder: do NOT write real classified secrets here. We already got one email.
   */
  body: string;
  /** Optional attention increment added to the Agency Watchlist Meter when opened. */
  watchlistDelta?: number;
  /** Optional dry analyst toast emitted when the user opens this note. */
  watchlistToast?: string;
  /** IDs of other TimelineNode entries connected via the Red-String Conspiracy Web. */
  linkedNodeIds?: string[];
  /** Optional descriptor shown on the red-string legend for threads leaving this note. */
  threadLabel?: string;
  /**
   * When true, this note refuses to hide when the user activates "Consensus Only" mode.
   * Filed as a "known CSS defect" since 1998. Do not fix.
   */
  isStubbornAnomaly?: boolean;
  /** When true, hidden on Pass 1 and unlocked after "Reinitialize with Full Notes Access". */
  requiresFullNotes?: boolean;
  /** Explicit override keeping a note visible on Pass 1 even in early eras. */
  pass1Visible?: boolean;
  /** Optional standalone fragmented fragmented specimen designation. */
  specimenLog?: string;
  /** Optional strictly theoretical divine/theology reference code (e.g. DIV-REF: BIB-PSM121). */
  theologyRef?: string;
}

export interface ReverseSideSecret {
  /** Rubber-stamp heading on the back of the 3D-rotated card plate. */
  stamp: string;
  /** Back-face dossier title. */
  heading: string;
  /** Main classified reverse-side copy. Supports inline `[REDACTED:...]` too. */
  body: string;
  /** Optional secret button label (e.g. "THEY DON'T WANT YOU TO KNOW THIS"). */
  secretButtonLabel?: string;
  /** Hidden memo revealed only after clicking the secret button on the back face. */
  secretButtonReveal?: string;
  /** Optional watchlist bump when flipping to or clicking the back secret. */
  watchlistDelta?: number;
  /** Standalone fragmented fragmented field encounter printed on the verso plate. */
  specimenLog?: string;
  /** Strictly theoretical theological archive reference (e.g. DIV-REF: BIB-PSM121). */
  theologyRef?: string;
}

export type CardVisualMotif =
  // 9 unique WebP museum plates
  | 'big-bang'
  | 'milky-way'
  | 'abyssal-ocean'
  | 'dinosaurs'
  | 'pyramids'
  | 'voynich-folio'
  | 'wardenclyffe'
  | 'cern-collider'
  | 'lunar-monolith'
  // 12 unique SVG archival engravings
  | 'carbon-lattice'
  | 'impact-crater'
  | 'submerged-contours'
  | 'megalith-ring'
  | 'bronze-gears'
  | 'broken-dial'
  | 'alchemical-spark'
  | 'lodge-seal'
  | 'radial-blast'
  | 'polar-radar'
  | 'lunar-trajectory'
  | 'orbital-flyby';

export interface TimelineNode {
  /** Canonical node ID (used for anchor jumps, URL hashes, and red-string threads). */
  id: string;
  era: EraId;
  /** Display timestamp shown on the spine plate (may be intentionally weird or glitchy). */
  displayDate: string;
  /** Official-sounding headline. */
  title: string;
  /** Straight-faced textbook summary that makes the timeline feel eerily legit at first. */
  officialSummary: string;
  /** Short archival location, epoch tag, or jurisdiction. */
  locationOrDomain?: string;
  /** Marks mega-hotspots (Dinosaurs, Meltwater/Atlantis, Egypt, Illuminati, WWII) with 10–12+ notes. */
  isHotspot?: boolean;
  /** Activates chromatic aberration & jittering chronology errors (used for BC -> AD). */
  isGlitchZone?: boolean;
  /** Optional clearance wall gating future plates on Pass 1 vs. Pass 2. */
  futureGate?: 'level-4' | 'omega-9';
  /** Optional understated museum-plate backdrop illustration for showcase milestones. */
  visualMotif?: CardVisualMotif;
  /** Alternative facts & conspiracy notes attached to this milestone. */
  altFacts: AltFact[];
  /** Invisible fluorescent ink margin note revealed under the UV Blacklight beam. */
  uvMarginNote?: string;
  /** Secret archival plate printed on the reverse side (visible via 3D drag/flip). */
  reverseSecret?: ReverseSideSecret;
  /** True when authored by the user or their friends inside the Archivist Workbench. */
  userCreated?: boolean;
}

export type SplinterImageKey = 'eye-wheel' | 'submerged-rings' | 'specimen-plate';

export interface SplinterCard {
  id: string;
  code: string;
  kind: 'dossier' | 'corrupted' | 'pure-symbol' | 'artifact-image';
  heading?: string;
  body?: string;
  imageKey?: SplinterImageKey;
  sigilSeed: number;
  glyphString?: string;
}

export interface SplinterBranch {
  id: string;
  anchorNodeId: string;
  code: string;
  uvArrowLabel: string;
  cards: SplinterCard[];
}

export interface EraMeta {
  id: EraId;
  roman: string;
  title: string;
  shortTitle: string;
  dateSpan: string;
  epigraph: string;
  anchorId: string;
  /** Subtle bureaucratic subtitle stamped into the era divider plate. */
  divisionCode: string;
}

/**
 * Payload format for Archivist Workbench JSON export/import and localStorage persistence.
 * If you share one of these files with a friend, deny sending it.
 */
export interface UserArchiveAdditions {
  version: 1;
  customNodes: TimelineNode[];
  /** Map from existing TimelineNode.id -> array of friend-authored AltFacts. */
  addedAltFacts: Record<string, AltFact[]>;
  /** Optional override or addition of UV notes on existing nodes. */
  addedUvNotes?: Record<string, string>;
}

/**
 * Hidden ambient metadata interface attached to `window.__ARCHIVIST__`.
 * Nothing to see here. Literally nothing. Stop reading.
 */
export interface ArchivistWindowBridge {
  status: () => string;
  revealPreBigBang: () => string;
  verifyBirds: () => string;
  unlockAllTools: () => string;
  grantFullNotes: () => string;
  help: () => string;
}

declare global {
  interface Window {
    __ARCHIVIST__?: ArchivistWindowBridge;
    /** Kept strictly undefined. If this evaluates to `true`, unplug the router. */
    __TIMELINE_IS_REAL__?: boolean;
  }
}

import type { SymbolType } from '../types/timeline';

/**
 * ╔══════════════════════════════════════════════════════════════════════════╗
 * ║  REGISTRY: src/data/symbols.ts                                           ║
 * ║  Core Symbology & Annex 9-Q Mystery Glyph Catalog                        ║
 * ║                                                                          ║
 * ║  Note: 8 of these symbols were approved by the Editorial Standards       ║
 * ║  Board. The remaining 12 appeared in the font file on a Tuesday in 1993  ║
 * ║  after a contractor left a thermos on the typesetter.                    ║
 * ╚══════════════════════════════════════════════════════════════════════════╝
 */

export interface SymbolDefinition {
  type: SymbolType;
  glyph: string;
  name: string;
  deptCode: string;
  shortDesc: string;
  interactionHint: string;
  accentHex: string;
}

export const CORE_SYMBOLS: Record<Exclude<SymbolType, 'mystery-glyph'>, SymbolDefinition> = {
  footnote: {
    type: 'footnote',
    glyph: '?',
    name: 'Academic Footnote',
    deptCode: 'REF-01',
    shortDesc: 'Polite, dubious, or overly literal commentary from minor editors.',
    interactionHint: 'Safe to open. Usually does not generate paperwork.',
    accentHex: '#4f7a9e',
  },
  watchlist: {
    type: 'watchlist',
    glyph: '⚠',
    name: 'Watchlist Hazard',
    deptCode: 'ADV-04',
    shortDesc: 'Opening or quoting this entry modestly increases analyst curiosity.',
    interactionHint: 'Raises the Agency Attention Meter. Proceed calmly.',
    accentHex: '#b84624',
  },
  redacted: {
    type: 'redacted',
    glyph: '👁',
    name: 'Suppressed / Redacted',
    deptCode: 'SUP-07',
    shortDesc: 'Contains blacked-out clauses removed under vague clearance policies.',
    interactionHint: 'Click black bars repeatedly (3x) to peel them back. Logged.',
    accentHex: '#8d3048',
  },
  'outside-knowledge': {
    type: 'outside-knowledge',
    glyph: '✦',
    name: 'Outside Knowledge',
    deptCode: 'EXO-02',
    shortDesc: 'Inventions, math, or recipes that arrived slightly ahead of schedule.',
    interactionHint: 'Check the reverse side of the plate for supplementary memos.',
    accentHex: '#b3861b',
  },
  'chronology-anomaly': {
    type: 'chronology-anomaly',
    glyph: '⧖',
    name: 'Chronology Anomaly',
    deptCode: 'TMP-09',
    shortDesc: 'Dates that disagree, vanish, repeat, or refuse to answer subpoenas.',
    interactionHint: 'Do not attempt to reconcile with a standard wall calendar.',
    accentHex: '#2f7a73',
  },
  'cover-up': {
    type: 'cover-up',
    glyph: '❖',
    name: 'Secret Society / Cover-Up',
    deptCode: 'LOD-12',
    shortDesc: 'Coordinated hush-ups, committee mergers, and suspicious zoning votes.',
    interactionHint: 'Often paired with triangles, owls, or municipal budgets.',
    accentHex: '#634d8a',
  },
  thread: {
    type: 'thread',
    glyph: '☍',
    name: 'Cross-Era Thread',
    deptCode: 'LNK-05',
    shortDesc: 'Connects two distant events that have no business knowing each other.',
    interactionHint: 'Toggle the Red-String Web or click "Follow Thread" to jump.',
    accentHex: '#a82727',
  },
  'reverse-only': {
    type: 'reverse-only',
    glyph: '⊘',
    name: 'Reverse-Side Restricted',
    deptCode: 'BAK-00',
    shortDesc: 'Important material was printed upside-down on the rear of the plate.',
    interactionHint: 'Drag horizontally in 3D—or probe the upper-right corner of a plate—to inspect the reverse surface.',
    accentHex: '#4f5d66',
  },
};

export const MYSTERY_SYMBOL_META: SymbolDefinition = {
  type: 'mystery-glyph',
  glyph: '⌬',
  name: 'Unclassified Annex 9-Q Glyphs',
  deptCode: 'ERR-9Q',
  shortDesc: 'Symbols whose official key was dampened beyond legibility in 1974.',
  interactionHint: 'Click anyway. Nobody knows what they signify, including us.',
  accentHex: '#5c6b57',
};

export interface MysteryGlyphEntry {
  glyph: string;
  codeName: string;
  unhelpfulTooltip: string;
}

/**
 * NOTE: Do NOT attempt to draw `🜏` on a whiteboard during an all-hands meeting.
 * Legal said it makes HR fill out the weird beige PDF.
 */
export const MYSTERY_GLYPHS: MysteryGlyphEntry[] = [
  {
    glyph: '⌬',
    codeName: 'Benzene-Adjacent Stamp',
    unhelpfulTooltip: 'Annex 9-Q: Definition destroyed in the 1974 sprinkler malfunction.',
  },
  {
    glyph: '⍉',
    codeName: 'Prohibited Circle of Inquiry',
    unhelpfulTooltip: 'If you recognize this symbol, please cease recognizing it immediately.',
  },
  {
    glyph: '⟁',
    codeName: 'Folded Aperture Mark',
    unhelpfulTooltip: 'See adjacent glyph for explanation. (Adjacent glyph is blank.)',
  },
  {
    glyph: '꩜',
    codeName: 'Recursive Filing Spiral',
    unhelpfulTooltip: 'Indicates this footnote is cited exclusively by itself.',
  },
  {
    glyph: '⏣',
    codeName: 'Hexagonal Compliance Seal',
    unhelpfulTooltip: 'Approved by a subcommittee that meets on February 30.',
  },
  {
    glyph: '🜏',
    codeName: 'Sub-Basement Notary Mark',
    unhelpfulTooltip: 'Translation withheld pending completion of Form 9-Q (out of stock).',
  },
  {
    glyph: '⌘̸',
    codeName: 'Revoked Command Key',
    unhelpfulTooltip: 'Do not press. Pressing does nothing, which concerns the engineers.',
  },
  {
    glyph: '⍓',
    codeName: 'Inverted Margin Bracket',
    unhelpfulTooltip: 'This glyph means "read the room" in an extinct bureaucratic dialect.',
  },
  {
    glyph: '◬',
    codeName: 'Half-Lit Prism',
    unhelpfulTooltip: 'No official meaning. Added solely to make photocopies look expensive.',
  },
  {
    glyph: '⧻',
    codeName: 'Triple Hourglass Error',
    unhelpfulTooltip: 'Denotes an event that occurred slightly earlier than its own cause.',
  },
  {
    glyph: '⍰',
    codeName: 'Boxed Uncertainty',
    unhelpfulTooltip: 'We asked the senior archivist what this meant. He retired that afternoon.',
  },
  {
    glyph: '⌭',
    codeName: 'Cylindrical Datum',
    unhelpfulTooltip: 'Corresponds to tape reel #0004 (currently labeled "Tuna Salad Recipes").',
  },
];

export interface WatchlistLevel {
  level: number;
  minScore: number;
  title: string;
  agencyNote: string;
}

export const WATCHLIST_LEVELS: WatchlistLevel[] = [
  {
    level: 0,
    minScore: 0,
    title: 'Unremarkable Citizen',
    agencyNote: 'Zero open queries. Enjoying a normal, uncurated afternoon.',
  },
  {
    level: 1,
    minScore: 2,
    title: 'Mildly Curious',
    agencyNote: 'One eyebrow raised in Sub-Basement 3. No coffee spilled yet.',
  },
  {
    level: 2,
    minScore: 5,
    title: 'Noted in Pencil',
    agencyNote: 'Your cursor velocity was briefly logged for training purposes.',
  },
  {
    level: 3,
    minScore: 9,
    title: 'Moved to Drawer B',
    agencyNote: 'Drawer B is mostly snacks and unreturned FOIA envelopes.',
  },
  {
    level: 4,
    minScore: 14,
    title: 'Analyst Assigned (Tired)',
    agencyNote: 'A mid-level specialist named Gary has been asked to squint at you.',
  },
  {
    level: 5,
    minScore: 20,
    title: 'Classified — Escalated to Delta Team',
    agencyNote: 'Session transcript transferred out of Drawer B. Delta Team duty officer notified; please remain seated.',
  },
];

export const AMBIENT_WATCHLIST_TOASTS: string[] = [
  'A mid-level analyst just sighed softly.',
  'File status updated: "Probably Fine, Watch Anyway."',
  'Moved from Drawer A to Drawer B (better lighting).',
  'Someone printed a screenshot of that click and put it in a binder.',
  'Automated pigeon rerouted 14 meters west of your window.',
  'Note added: "User exhibits healthy distrust of official calendars."',
  'Compliance kettle placed on simmer in Room 404-B.',
  'Cross-referenced with your 2016 late library book.',
  'Two interns are arguing about whether to give you a code name.',
  'Advisory: Please blink naturally while reading redacted text.',
  'Gary just wrote "lol okay" in the margin of your transcript.',
  'Logged under "Recreational Epistemology — Low Priority."',
];

export function getWatchlistLevel(score: number): WatchlistLevel {
  let current = WATCHLIST_LEVELS[0];
  for (const lvl of WATCHLIST_LEVELS) {
    if (score >= lvl.minScore) {
      current = lvl;
    }
  }
  return current;
}

export function getSymbolMeta(type: SymbolType) {
  return type === 'mystery-glyph' ? MYSTERY_SYMBOL_META : CORE_SYMBOLS[type];
}

export function getMysteryGlyphEntry(glyph?: string): MysteryGlyphEntry {
  if (!glyph) return MYSTERY_GLYPHS[0];
  return MYSTERY_GLYPHS.find((entry) => entry.glyph === glyph) ?? MYSTERY_GLYPHS[0];
}

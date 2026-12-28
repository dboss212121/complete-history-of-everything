import React, { useState } from 'react';
import {
  SlidersHorizontal,
  Flashlight,
  Share2,
  Box,
  Shuffle,
  Volume2,
  VolumeX,
  BookOpen,
  Plus,
  Search,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  KeyRound,
  LightbulbOff,
} from 'lucide-react';
import type { SymbolType } from '../types/timeline';
import { CORE_SYMBOLS, getWatchlistLevel } from '../data/symbols';

interface ArchivalDeckProps {
  awakened: boolean;
  onWake: () => void;
  watchlistScore: number;
  watchlistLogCount: number;
  onOpenWatchlistLog: () => void;
  fullNotesAccess: boolean;
  onToggleFullNotes: () => void;
  uvActive: boolean;
  onToggleUv: () => void;
  threadsActive: boolean;
  onToggleThreads: () => void;
  inspect3dMode: boolean;
  onToggleInspect3d: () => void;
  consensusOnly: boolean;
  onToggleConsensus: () => void;
  stubbornCount: number;
  audioEnabled: boolean;
  onToggleAudio: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  symbolFilter: SymbolType | 'all';
  onSymbolFilterChange: (sym: SymbolType | 'all') => void;
  onRandomRabbitHole: () => void;
  onOpenLegend: () => void;
  onOpenWorkbench: () => void;
  onToggleLightsOut: () => void;
  matchCount: number;
}

export const ArchivalDeck: React.FC<ArchivalDeckProps> = ({
  awakened,
  onWake,
  watchlistScore,
  watchlistLogCount,
  onOpenWatchlistLog,
  fullNotesAccess,
  onToggleFullNotes,
  uvActive,
  onToggleUv,
  threadsActive,
  onToggleThreads,
  inspect3dMode,
  onToggleInspect3d,
  consensusOnly,
  onToggleConsensus,
  stubbornCount,
  audioEnabled,
  onToggleAudio,
  searchQuery,
  onSearchChange,
  symbolFilter,
  onSymbolFilterChange,
  onRandomRabbitHole,
  onOpenLegend,
  onOpenWorkbench,
  onToggleLightsOut,
  matchCount,
}) => {
  const [searchExpanded, setSearchExpanded] = useState(false);
  const level = getWatchlistLevel(watchlistScore);

  if (!awakened) {
    return (
      <button
        id="archival-deck-tucked-btn"
        type="button"
        className="archival-deck-tucked"
        onClick={onWake}
        title="Open archival tools, 365nm UV lamp, Red-String Web, and filters"
      >
        <SlidersHorizontal size={14} aria-hidden="true" />
        Archivist Tools
      </button>
    );
  }

  return (
    <aside className="archival-deck" id="archival-deck" aria-label="Archivist tools and filters">
      <div className="deck-primary-row">
        <div className="deck-group">
          <button
            type="button"
            id="watchlist-meter-btn"
            className="watchlist-pill"
            onClick={onOpenWatchlistLog}
            title={level.agencyNote}
          >
            <ShieldAlert size={13} aria-hidden="true" />
            <span>
              LVL {level.level} ({watchlistScore})
            </span>
            {watchlistLogCount > 0 && <span style={{ opacity: 0.7 }}>· Log</span>}
          </button>

          <button
            type="button"
            id="toggle-full-notes-btn"
            className={`deck-btn ${fullNotesAccess ? 'is-active' : ''}`}
            onClick={onToggleFullNotes}
            aria-pressed={fullNotesAccess}
            title="Toggle Pass 2 Full Notes Access (also unlocked by reinitializing at Level 4 wall)"
          >
            <KeyRound size={12} aria-hidden="true" />
            {fullNotesAccess ? 'Full Notes' : 'Pass 1'}
          </button>

          <button
            type="button"
            id="toggle-uv-btn"
            className={`deck-btn is-uv ${uvActive ? 'is-active' : ''}`}
            onClick={onToggleUv}
            aria-pressed={uvActive}
          >
            <Flashlight size={13} aria-hidden="true" />
            UV Ink
          </button>

          <button
            type="button"
            id="toggle-threads-btn"
            className={`deck-btn is-danger ${threadsActive ? 'is-active' : ''}`}
            onClick={onToggleThreads}
            aria-pressed={threadsActive}
          >
            <Share2 size={13} aria-hidden="true" />
            Threads
          </button>

          <button
            type="button"
            id="toggle-3d-btn"
            className={`deck-btn ${inspect3dMode ? 'is-active' : ''}`}
            onClick={onToggleInspect3d}
            aria-pressed={inspect3dMode}
          >
            <Box size={13} aria-hidden="true" />
            3D
          </button>

          <button
            type="button"
            id="toggle-consensus-btn"
            className={`deck-btn ${consensusOnly ? 'is-active' : ''}`}
            onClick={onToggleConsensus}
            aria-pressed={consensusOnly}
            title="Attempt to hide all dubious alternative notes"
          >
            Consensus
          </button>
          {consensusOnly && (
            <span className="consensus-stubborn-badge">
              {stubbornCount} refused
            </span>
          )}
        </div>

        <div className="deck-group">
          <button
            type="button"
            id="toggle-search-row-btn"
            className={`deck-btn ${searchExpanded || searchQuery || symbolFilter !== 'all' ? 'is-active' : ''}`}
            onClick={() => setSearchExpanded((v) => !v)}
          >
            <Search size={12} aria-hidden="true" />
            Filter
            {searchExpanded ? <ChevronDown size={11} /> : <ChevronUp size={11} />}
          </button>

          <button
            type="button"
            id="random-rabbit-hole-btn"
            className="deck-btn"
            onClick={onRandomRabbitHole}
          >
            <Shuffle size={12} aria-hidden="true" />
            Jump
          </button>

          <button
            type="button"
            id="open-legend-btn"
            className="deck-btn"
            onClick={onOpenLegend}
          >
            <BookOpen size={12} aria-hidden="true" />
            Symbols
          </button>

          <button
            type="button"
            id="open-workbench-btn"
            className="deck-btn"
            onClick={onOpenWorkbench}
          >
            <Plus size={12} aria-hidden="true" />
            Workbench
          </button>

          <button
            type="button"
            id="toggle-lights-out-btn"
            className="deck-btn"
            onClick={onToggleLightsOut}
            title="Turn off the lights"
          >
            <LightbulbOff size={12} aria-hidden="true" />
            Lights
          </button>

          <button
            type="button"
            id="toggle-audio-btn"
            className={`deck-btn ${audioEnabled ? 'is-active' : ''}`}
            onClick={onToggleAudio}
            aria-pressed={audioEnabled}
            title="Toggle optional synthesized sound effects"
          >
            {audioEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />}
          </button>
        </div>
      </div>

      <div className="deck-subtle-hint">
        inspect era transitions, card backs &amp; splinter marks under 365nm
      </div>

      {searchExpanded && (
        <div className="deck-search-row">
          <input
            id="archive-search-input"
            type="search"
            className="deck-search-input"
            placeholder="Search events, Meltwater, pigeons, Year 0, HT188…"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search timeline events and notes"
          />
          <select
            id="symbol-filter-select"
            className="deck-filter-select"
            value={symbolFilter}
            onChange={(e) => onSymbolFilterChange(e.target.value as SymbolType | 'all')}
            aria-label="Filter by symbol type"
          >
            <option value="all">All Symbols</option>
            {Object.values(CORE_SYMBOLS).map((sym) => (
              <option key={sym.type} value={sym.type}>
                {sym.glyph} {sym.name}
              </option>
            ))}
            <option value="mystery-glyph">⌬ Mystery Glyphs (Annex 9-Q)</option>
          </select>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.67rem',
              color: '#a9b8b4',
            }}
          >
            {matchCount} plate{matchCount === 1 ? '' : 's'} shown
          </span>
        </div>
      )}
    </aside>
  );
};

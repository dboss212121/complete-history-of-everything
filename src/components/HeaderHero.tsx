import React from 'react';
import { SlidersHorizontal } from 'lucide-react';

/**
 * Masthead designed to pass as an utterly dry university-press chronology
 * until a reader pulls upward past T = 0 or accidentally rotates a card.
 */

interface HeaderHeroProps {
  totalNodes: number;
  totalFacts: number;
  deckAwakened: boolean;
  onWakeDeck: () => void;
}

export const HeaderHero: React.FC<HeaderHeroProps> = ({
  totalNodes,
  totalFacts,
  deckAwakened,
  onWakeDeck,
}) => {
  return (
    <header className="masthead" id="top-masthead">
      <div className="masthead-top-row">
        <span>Department of Chronological Continuity · Public Edition · Cat. DCC-000-∞</span>
        <button
          id="hero-archivist-tools-btn"
          type="button"
          className="masthead-wake-btn"
          onClick={onWakeDeck}
          aria-expanded={deckAwakened}
        >
          <SlidersHorizontal size={13} aria-hidden="true" />
          {deckAwakened ? 'Tools Active' : 'Archivist Tools'}
        </button>
      </div>

      <h1>The Complete &amp; Verified History of Everything (Unabridged)</h1>
      <p className="masthead-subtitle">
        Official Consensus Chronology · Minor Footnotes Attached
      </p>
      <p className="masthead-lead">
        A continuous, peer-reviewed reference spine spanning from the opening fraction of a second
        through the scheduled shutdown of thermodynamics. All primary plates reflect standard
        textbook consensus. Any irregular margin annotations, rubber stamps, reversed ink, or
        warning triangles should be treated strictly as clerical enthusiasm.
      </p>

      <div className="masthead-meta-strip">
        <span>
          <strong>{totalNodes}</strong> Indexed Plates
        </span>
        <span>
          <strong>{totalFacts}</strong> Minor Footnotes
        </span>
        <span>
          <strong>7</strong> Archival Mediums
        </span>
        <span>
          Status: <strong>Completely Normal (Mostly)</strong>
        </span>
      </div>
    </header>
  );
};

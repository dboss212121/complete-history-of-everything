import React from 'react';

interface AgencyNoticeModalProps {
  open: boolean;
  onClose: () => void;
  score: number;
}

/**
 * Fires exactly once when a reader cheerfully trips Watchlist Level 5.
 * Completely fake, completely harmless, mildly judgmental.
 */
export const AgencyNoticeModal: React.FC<AgencyNoticeModalProps> = ({ open, onClose, score }) => {
  if (!open) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="notice-title">
      <div className="modal-panel">
        <div className="modal-header">
          <div>
            <div className="altfact-drawer-meta" style={{ color: '#e08163', marginBottom: '0.25rem' }}>
              DEPARTMENT OF CHRONOLOGICAL CONTINUITY · FORM CC-05
            </div>
            <h3 id="notice-title">Courtesy Notice — Level 5 Curiosity</h3>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose}>
            Dismiss
          </button>
        </div>

        <p style={{ lineHeight: 1.65 }}>
          Good afternoon. You have accumulated <strong>{score} curiosity points</strong> in a single
          browsing session—surpassing our soft threshold for “Casual Scroll Through Human History.”
        </p>
        <p style={{ lineHeight: 1.65 }}>
          Analyst Gary (Drawer B, third desk past the broken ficus) has formally asked us to remind
          you that the gunpowder recipe is definitely normal, no pigeons are listening to your
          laptop fan, and Year 0 was simply omitted to save ink.
        </p>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: '#c4b89f' }}>
          Recommended remedy: Drink some water, stretch your shoulders, and maybe do NOT flip the
          2140 CE card next.
        </p>

        <div style={{ marginTop: '1.25rem', display: 'flex', justifyContent: 'flex-end' }}>
          <button type="button" className="wb-submit-btn" style={{ width: 'auto' }} onClick={onClose}>
            I Promise to Read Normally
          </button>
        </div>
      </div>
    </div>
  );
};

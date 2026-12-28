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
              DEPARTMENT OF CHRONOLOGICAL CONTINUITY · FORM DT-05
            </div>
            <h3 id="notice-title">Classified — Escalated to Delta Team</h3>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose}>
            Dismiss
          </button>
        </div>

        <p style={{ lineHeight: 1.65 }}>
          Good afternoon. You have accumulated <strong>{score} curiosity points</strong> in a single
          session. Your transcript has exited Drawer B and been marked{' '}
          <strong>Classified — Escalated to Delta Team</strong>.
        </p>
        <p style={{ lineHeight: 1.65 }}>
          The Delta Team duty officer (third corridor past the humming vending machine) would like
          to reiterate that the gunpowder recipe is definitely normal, no pigeons are listening to
          your laptop fan, and Year 0 was simply omitted to save ink.
        </p>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: '#c4b89f' }}>
          Recommended remedy: Remain seated, drink water, and please stop probing the upper-right
          corners of sealed cards.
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

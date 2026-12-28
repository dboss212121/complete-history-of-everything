import React from 'react';
import { CORE_SYMBOLS, MYSTERY_GLYPHS } from '../data/symbols';

interface SymbolLegendModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Provides clear definitions for the 8 core symbols—followed immediately by
 * Annex 9-Q, which explains absolutely nothing in impeccable bureaucratic prose.
 */
export const SymbolLegendModal: React.FC<SymbolLegendModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="symbol-legend-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel">
        <div className="modal-header">
          <div>
            <div className="altfact-drawer-meta" style={{ color: '#d7b26d', marginBottom: '0.25rem' }}>
              STANDARD REFERENCE KEY · REV. 1974-b
            </div>
            <h3 id="symbol-legend-title">Archival Symbol Taxonomy</h3>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="legend-grid">
          {Object.values(CORE_SYMBOLS).map((sym) => (
            <div key={sym.type} className="legend-card">
              <div className="legend-card-top">
                <span style={{ color: sym.accentHex, fontSize: '1.05rem', fontWeight: 700 }}>
                  {sym.glyph}
                </span>
                <strong>{sym.name}</strong>
                <span style={{ marginLeft: 'auto', opacity: 0.6, fontSize: '0.62rem' }}>
                  {sym.deptCode}
                </span>
              </div>
              <p>{sym.shortDesc}</p>
              <p style={{ marginTop: '0.35rem', fontSize: '0.73rem', color: '#9fb0ad' }}>
                {sym.interactionHint}
              </p>
            </div>
          ))}
        </div>

        <div className="annex-9q-box">
          <div className="altfact-drawer-meta" style={{ color: '#d9c68d' }}>
            ANNEX 9-Q — UNCLASSIFIED GLYPHS (POST-1974 SPRINKLER MALFUNCTION)
          </div>
          <p style={{ margin: '0.4rem 0 0', fontSize: '0.84rem', color: '#cdd6c8' }}>
            The official translation matrix for the following stamps suffered catastrophic water
            damage when Facility Maintenance tested the ceiling nozzles above Cabinet 9. They
            remain printed in the timeline solely because removing them broke the margins.
          </p>

          <div className="annex-glyph-grid">
            {MYSTERY_GLYPHS.map((g) => (
              <div key={g.glyph} className="annex-glyph-item">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.2rem' }}>
                  <span style={{ fontSize: '1.1rem', color: '#e6c978' }}>{g.glyph}</span>
                  <strong>{g.codeName}</strong>
                </div>
                <div style={{ opacity: 0.8 }}>{g.unhelpfulTooltip}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

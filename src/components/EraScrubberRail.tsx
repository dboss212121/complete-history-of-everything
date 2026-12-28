import React from 'react';
import type { EraId } from '../types/timeline';
import { ERAS } from '../data/eras/meta';

interface EraScrubberRailProps {
  activeEra: EraId;
  scrollProgress: number;
  onJumpEra: (eraId: EraId) => void;
  onJumpNode: (nodeId: string) => void;
}

const HOTSPOT_BEACONS: Array<{ id: string; label: string }> = [
  { id: 'dinosaurs', label: 'Dinos' },
  { id: 'meltwater-pulse-1b', label: '9,600 BCE' },
  { id: 'ancient-egypt-pyramids', label: 'Giza' },
  { id: 'bc-ad-glitch', label: '0? ERR' },
  { id: 'gunpowder-outside-knowledge', label: 'Powder' },
  { id: 'bavarian-illuminati', label: 'Illum.' },
  { id: 'wwii-occult-tech', label: 'WWII' },
];

export const EraScrubberRail: React.FC<EraScrubberRailProps> = ({
  activeEra,
  scrollProgress,
  onJumpEra,
  onJumpNode,
}) => {
  return (
    <nav className="era-rail" aria-label="Era and hotspot navigation">
      <div className="rail-progress-bar" aria-hidden="true">
        <div
          className="rail-progress-fill"
          style={{ width: `${Math.max(2, Math.min(100, scrollProgress))}%` }}
        />
      </div>

      {ERAS.map((era) => (
        <button
          key={era.id}
          type="button"
          className={`rail-era-btn ${activeEra === era.id ? 'is-active' : ''}`}
          onClick={() => onJumpEra(era.id)}
          title={`${era.roman}. ${era.title} (${era.dateSpan})`}
        >
          <strong>{era.roman}</strong>
          <span>{era.dateSpan.split(' ')[0]}</span>
        </button>
      ))}

      <div className="rail-divider" aria-hidden="true" />

      {HOTSPOT_BEACONS.map((beacon) => (
        <button
          key={beacon.id}
          type="button"
          className="rail-hotspot-btn"
          onClick={() => onJumpNode(beacon.id)}
          title={`Jump straight to ${beacon.label}`}
        >
          ● {beacon.label}
        </button>
      ))}
    </nav>
  );
};

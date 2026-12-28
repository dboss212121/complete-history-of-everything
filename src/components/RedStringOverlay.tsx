import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { CrossEraThread } from '../data/eras';

/**
 * Draws sweeping crimson Bezier threads & pushpins connecting linked nodes
 * directly inside the scrolling timeline stage—plus a floating index card so
 * friends can hop effortlessly along threads spanning billions of years.
 */

interface RedStringOverlayProps {
  active: boolean;
  stageRef: React.RefObject<HTMLDivElement | null>;
  threads: CrossEraThread[];
  nodeTitleMap: Record<string, string>;
  highlightedNodeId: string | null;
  onJumpToNode: (nodeId: string) => void;
  onClose: () => void;
}

interface ComputedCurve {
  id: string;
  d: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  highlighted: boolean;
}

export const RedStringOverlay: React.FC<RedStringOverlayProps> = ({
  active,
  stageRef,
  threads,
  nodeTitleMap,
  highlightedNodeId,
  onJumpToNode,
  onClose,
}) => {
  const [curves, setCurves] = useState<ComputedCurve[]>([]);
  const [stageSize, setStageSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [selectedLabel, setSelectedLabel] = useState<string>('all');

  useEffect(() => {
    if (!active) {
      setCurves([]);
      return;
    }

    const compute = () => {
      const stage = stageRef.current;
      if (!stage) return;
      const stageRect = stage.getBoundingClientRect();
      setStageSize({ w: stage.scrollWidth, h: stage.scrollHeight });

      const nextCurves: ComputedCurve[] = [];
      for (const thread of threads) {
        if (selectedLabel !== 'all' && thread.label !== selectedLabel) continue;
        const fromEl = stage.querySelector<HTMLElement>(`[data-node-id="${thread.fromId}"]`);
        const toEl = stage.querySelector<HTMLElement>(`[data-node-id="${thread.toId}"]`);
        if (!fromEl || !toEl) continue;

        const r1 = fromEl.getBoundingClientRect();
        const r2 = toEl.getBoundingClientRect();
        const x1 = r1.left - stageRect.left + Math.min(r1.width * 0.06, 40);
        const y1 = r1.top - stageRect.top + 38;
        const x2 = r2.left - stageRect.left + Math.min(r2.width * 0.94, r2.width - 28);
        const y2 = r2.top - stageRect.top + 38;

        const dist = Math.abs(y2 - y1);
        const arcOffset = Math.min(180, Math.max(42, dist * 0.09));
        const side = thread.fromId.length % 2 === 0 ? 1 : -1;
        const cx1 = x1 + (side > 0 ? arcOffset : 35);
        const cx2 = x2 + (side > 0 ? 45 : -arcOffset * 0.45);
        const cy1 = y1 + (y2 > y1 ? arcOffset * 0.55 : -arcOffset * 0.55);
        const cy2 = y2 - (y2 > y1 ? arcOffset * 0.55 : -arcOffset * 0.55);

        const highlighted =
          selectedLabel !== 'all' ||
          (highlightedNodeId !== null &&
            (thread.fromId === highlightedNodeId || thread.toId === highlightedNodeId));

        nextCurves.push({
          id: thread.id,
          d: `M ${x1} ${y1} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${x2} ${y2}`,
          x1,
          y1,
          x2,
          y2,
          highlighted,
        });
      }
      setCurves(nextCurves);
    };

    const raf = window.requestAnimationFrame(compute);
    window.addEventListener('resize', compute);
    const resizeObs = new ResizeObserver(compute);
    if (stageRef.current) resizeObs.observe(stageRef.current);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', compute);
      resizeObs.disconnect();
    };
  }, [active, stageRef, threads, highlightedNodeId, selectedLabel]);

  if (!active) return null;

  const uniqueLabels = Array.from(new Set(threads.map((t) => t.label))).sort();

  const displayedThreads =
    selectedLabel === 'all' ? threads.slice(0, 14) : threads.filter((t) => t.label === selectedLabel);

  return (
    <>
      {stageSize.h > 0 && (
        <svg
          className="red-string-svg"
          width={stageSize.w}
          height={stageSize.h}
          viewBox={`0 0 ${stageSize.w} ${stageSize.h}`}
          aria-hidden="true"
        >
          {curves.map((curve) => (
            <g key={curve.id}>
              <path
                d={curve.d}
                className={`red-string-path ${curve.highlighted ? 'is-highlighted' : ''}`}
              />
              <circle cx={curve.x1} cy={curve.y1} r={4.5} className="red-string-pin" />
              <circle cx={curve.x2} cy={curve.y2} r={4.5} className="red-string-pin" />
            </g>
          ))}
        </svg>
      )}

      <aside className="thread-legend-panel" id="red-string-legend" aria-label="Conspiracy web index">
        <div className="thread-legend-head">
          <span>☍ Conspiracy Web ({threads.length} links)</span>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: '#e87265', cursor: 'pointer' }}
            aria-label="Close red string web"
          >
            <X size={14} />
          </button>
        </div>

        <select
          className="deck-filter-select"
          style={{ width: '100%', marginBottom: '0.6rem' }}
          value={selectedLabel}
          onChange={(e) => setSelectedLabel(e.target.value)}
          aria-label="Filter conspiracy thread cluster"
        >
          <option value="all">All Thread Clusters ({uniqueLabels.length})</option>
          {uniqueLabels.map((lbl) => (
            <option key={lbl} value={lbl}>
              {lbl}
            </option>
          ))}
        </select>

        <div className="thread-legend-list">
          {displayedThreads.map((t) => (
            <button
              key={t.id}
              type="button"
              className="thread-legend-item"
              onClick={() => onJumpToNode(t.toId)}
            >
              <div style={{ color: '#f08a7c', marginBottom: '0.12rem' }}>{t.label}</div>
              <div>
                {nodeTitleMap[t.fromId] ?? t.fromId} → {nodeTitleMap[t.toId] ?? t.toId}
              </div>
            </button>
          ))}
        </div>
      </aside>
    </>
  );
};

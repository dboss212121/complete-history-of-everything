import React, { useRef, useState } from 'react';

export interface WatcherEntry {
  id: number;
  time: string;
  text: string;
}

interface WatcherLogProps {
  visible: boolean;
  entries: WatcherEntry[];
  onSelfEvent: (text: string) => void;
}

/**
 * Cold clinical bottom-right scratchpad. Appears silently after 5–6 user
 * clicks with ZERO title banner or explanation. Closing it merely logs the
 * attempt and shrinks it into a quiet pulsing dot.
 */
export const WatcherLog: React.FC<WatcherLogProps> = ({ visible, entries, onSelfEvent }) => {
  const [minimized, setMinimized] = useState(false);
  const hoverStartRef = useRef<number | null>(null);
  const hoverLoggedRef = useRef(0);

  if (!visible) return null;

  if (minimized) {
    return (
      <button
        id="watcher-minimized-dot"
        type="button"
        className="watcher-minimized-dot"
        title="·"
        aria-label="Restore log"
        onClick={() => {
          setMinimized(false);
          onSelfEvent('pane reopened by subject');
        }}
      />
    );
  }

  return (
    <div
      id="watcher-pane"
      className="watcher-pane"
      aria-live="off"
      onPointerEnter={() => {
        hoverStartRef.current = Date.now();
      }}
      onPointerLeave={() => {
        if (hoverStartRef.current === null) return;
        const elapsed = ((Date.now() - hoverStartRef.current) / 1000).toFixed(1);
        hoverStartRef.current = null;
        const now = Date.now();
        if (Number(elapsed) >= 0.8 && now - hoverLoggedRef.current > 6000) {
          hoverLoggedRef.current = now;
          onSelfEvent(`hovered pane ${elapsed}s — subject aware`);
        }
      }}
    >
      <div className="watcher-top">
        <span className="watcher-dot" aria-hidden="true" />
        <span className="watcher-spacer" />
        <button
          id="watcher-close-btn"
          type="button"
          className="watcher-close"
          aria-label="Close"
          onClick={() => {
            onSelfEvent('dismissal attempted — minimized');
            setMinimized(true);
          }}
        >
          ×
        </button>
      </div>

      <div className="watcher-lines">
        {entries.slice(0, 6).map((e) => (
          <div key={e.id} className="watcher-line">
            <span className="watcher-ts">{e.time}</span>
            <span className="watcher-msg">{e.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

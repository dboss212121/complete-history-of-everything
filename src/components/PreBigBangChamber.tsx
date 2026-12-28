import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

/**
 * ╔══════════════════════════════════════════════════════════════════════════╗
 * ║  PRE-BIG BANG ELASTIC CHAMBER                                            ║
 * ║  Pulling UP past T = 0 fights back with rubber-band resistance.          ║
 * ║  Works via:                                                              ║
 * ║    1. Upward mouse-wheel ticks while scrolled to the top (`scrollY <= 4`)║
 * ║    2. Touch/mouse drag downward on the chamber                           ║
 * ║    3. Holdable "Pull Above T = 0" button for keyboards & trackpads       ║
 * ╚══════════════════════════════════════════════════════════════════════════╝
 */

interface PreBigBangChamberProps {
  unlocked: boolean;
  onUnlock: () => void;
}

const WHISPERS = [
  'There is nothing scheduled prior to T = 0.000s.',
  'Stop scrolling upward. This boundary is load-bearing.',
  'Some cosmologists quietly theorize the universe simply is.',
  'Negative timestamps are unallocated. Proceeding may confuse the ledger.',
  'Wait—why is there a faint humming behind the front cover?',
];

export const PreBigBangChamber: React.FC<PreBigBangChamberProps> = ({ unlocked, onUnlock }) => {
  const [stretch, setStretch] = useState(0); // 0 -> 100
  const decayTimer = useRef<number | null>(null);
  const holdTimer = useRef<number | null>(null);
  const dragStartY = useRef<number | null>(null);
  const lastSoundRef = useRef(0);

  const nudgeStretch = (delta: number) => {
    setStretch((prev) => {
      const next = Math.max(0, Math.min(100, prev + delta));
      const now = Date.now();
      if (now - lastSoundRef.current > 180 && next > prev) {
        soundEngine.playCosmicStretch(next / 100);
        lastSoundRef.current = now;
      }
      if (next >= 85 && !unlocked) {
        onUnlock();
        soundEngine.playMysteryChime();
      }
      return next;
    });

    if (decayTimer.current) window.clearTimeout(decayTimer.current);
    decayTimer.current = window.setTimeout(() => {
      const step = () => {
        setStretch((prev) => {
          if (prev <= 1) return 0;
          window.requestAnimationFrame(step);
          return Math.max(0, prev - 1.5);
        });
      };
      window.requestAnimationFrame(step);
    }, 950);
  };

  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (window.scrollY <= 4 && e.deltaY < -8) {
        nudgeStretch(Math.min(16, Math.abs(e.deltaY) * 0.22));
      }
    };
    window.addEventListener('wheel', onWheel, { passive: true });
    return () => {
      window.removeEventListener('wheel', onWheel);
      if (decayTimer.current) window.clearTimeout(decayTimer.current);
      if (holdTimer.current) window.clearInterval(holdTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unlocked]);

  const startHold = () => {
    if (holdTimer.current) window.clearInterval(holdTimer.current);
    nudgeStretch(12);
    holdTimer.current = window.setInterval(() => {
      nudgeStretch(10);
    }, 95);
  };

  const stopHold = () => {
    if (holdTimer.current) {
      window.clearInterval(holdTimer.current);
      holdTimer.current = null;
    }
  };

  const whisperIndex = Math.min(WHISPERS.length - 1, Math.floor((stretch / 100) * WHISPERS.length));
  const negativeStamp =
    stretch > 4
      ? `T − ${(stretch * 0.000142).toFixed(6)}s [ERR: UNALLOCATED]`
      : 'T = 0.000000s [UPPER BOUNDARY]';

  const padExtra = Math.round(stretch * 0.65);

  return (
    <section
      id="pre-big-bang-chamber"
      className={`prebang-chamber ${stretch > 4 ? 'is-stretching' : ''}`}
      aria-label="Upper boundary before the Big Bang"
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest('button')) return;
        dragStartY.current = e.clientY;
      }}
      onPointerMove={(e) => {
        if (dragStartY.current === null) return;
        const delta = e.clientY - dragStartY.current;
        if (delta > 6) {
          nudgeStretch(Math.min(18, delta * 0.25));
          dragStartY.current = e.clientY;
        }
      }}
      onPointerUp={() => {
        dragStartY.current = null;
      }}
      onPointerCancel={() => {
        dragStartY.current = null;
      }}
    >
      <div
        className="prebang-inner"
        style={{
          paddingTop: `${16 + padExtra}px`,
          paddingBottom: `${16 + Math.round(padExtra * 0.4)}px`,
        }}
      >
        <div className="prebang-ticks">
          <span>{negativeStamp}</span>
          <span>RESISTANCE: {Math.round(stretch)}%</span>
        </div>

        <div className="prebang-meter-track" aria-hidden="true">
          <div className="prebang-meter-fill" style={{ width: `${stretch}%` }} />
        </div>

        <p className="prebang-whisper">{WHISPERS[whisperIndex]}</p>

        <button
          id="prebang-pull-button"
          type="button"
          className="prebang-pull-btn"
          onPointerDown={startHold}
          onPointerUp={stopHold}
          onPointerLeave={stopHold}
          onClick={() => nudgeStretch(28)}
        >
          <ArrowUp size={13} aria-hidden="true" />
          Pull Above T = 0
        </button>

        {unlocked && (
          <div className="prebang-unlocked-card" id="prebang-preceding-instance">
            <div className="altfact-drawer-meta">
              UNINDEXED ANOMALY · PRE-INIT BUFFER RECOVERED · DO NOT CITE
            </div>
            <h3>Preceding Instance Stub — “The Universe Simply Is”</h3>
            <p>
              You stretched past the upper rubber-band stop. Congratulations, nothing changed
              except your file got moved slightly closer to the coffee machine. Current consensus
              officially insists nothing existed before T = 0.000s—yet a minority of stubborn
              theorists shrug and note the whole apparatus may simply have no start button, only
              previous revisions swept neatly beneath this header.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

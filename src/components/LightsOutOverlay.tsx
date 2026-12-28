import React, { useEffect, useRef } from 'react';

interface LightsOutOverlayProps {
  active: boolean;
  onExit: (elapsedSeconds: number) => void;
}

/**
 * Turns the entire screen pitch black with one very faint, pale edge-light
 * that slides smoothly around the viewport perimeter away from your cursor.
 * Does literally nothing else.
 */
export const LightsOutOverlay: React.FC<LightsOutOverlayProps> = ({ active, onExit }) => {
  const glowRef = useRef<HTMLDivElement | null>(null);
  const startTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    if (!active) return;
    startTimeRef.current = Date.now();

    let p = 0.14; // normalized perimeter position in [0, 1)
    let vel = 0.00018;
    let pointerX = -9999;
    let pointerY = -9999;
    let rafId = 0;

    const perimeterToXY = (param: number, w: number, h: number): [number, number] => {
      const wrapped = ((param % 1) + 1) % 1;
      const perim = 2 * (w + h);
      let d = wrapped * perim;
      if (d < w) return [d, 0];
      d -= w;
      if (d < h) return [w, d];
      d -= h;
      if (d < w) return [w - d, h];
      d -= w;
      return [0, h - d];
    };

    const tick = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const [gx, gy] = perimeterToXY(p, w, h);
      const dist = Math.hypot(gx - pointerX, gy - pointerY);

      if (dist < 340) {
        const [xPlus, yPlus] = perimeterToXY(p + 0.012, w, h);
        const [xMinus, yMinus] = perimeterToXY(p - 0.012, w, h);
        const dPlus = Math.hypot(xPlus - pointerX, yPlus - pointerY);
        const dMinus = Math.hypot(xMinus - pointerX, yMinus - pointerY);
        const dir = dPlus >= dMinus ? 1 : -1;
        const urgency = (340 - dist) / 340;
        vel += dir * (0.0022 + urgency * 0.0046);
      } else {
        // Gentle idle drift along the edge
        vel *= 0.94;
        if (Math.abs(vel) < 0.00012) {
          vel += (vel >= 0 ? 1 : -1) * 0.000015;
        }
      }

      // Cap velocity so it glides fluidly around corners instead of teleporting
      vel = Math.max(-0.018, Math.min(0.018, vel));
      p = (((p + vel) % 1) + 1) % 1;

      const [nx, ny] = perimeterToXY(p, w, h);
      if (glowRef.current) {
        glowRef.current.style.setProperty('--edge-x', `${nx}px`);
        glowRef.current.style.setProperty('--edge-y', `${ny}px`);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        const elapsed = (Date.now() - startTimeRef.current) / 1000;
        onExit(elapsed);
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [active, onExit]);

  if (!active) return null;

  return (
    <div id="lights-out-overlay" className="lights-out-overlay" role="dialog" aria-modal="true" aria-label="Lights off">
      <div id="lights-out-elusive-glow" ref={glowRef} className="lights-out-elusive-glow" aria-hidden="true" />
      <button
        id="lights-on-btn"
        type="button"
        className="lights-on-btn"
        onClick={() => {
          const elapsed = (Date.now() - startTimeRef.current) / 1000;
          onExit(elapsed);
        }}
      >
        Turn Lights On
      </button>
    </div>
  );
};

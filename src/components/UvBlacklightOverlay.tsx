import React, { useEffect, useRef } from 'react';
import { SunMedium } from 'lucide-react';

/**
 * Zero-re-render pointer tracker for the UV Blacklight flashlight.
 * Uses `requestAnimationFrame` + IntersectionObserver so glowing invisible-ink
 * notes stay silky fast across 118+ cards and readable on both light and dark eras.
 */

interface UvBlacklightOverlayProps {
  active: boolean;
  floodMode: boolean;
  onToggleFlood: () => void;
}

export const UvBlacklightOverlay: React.FC<UvBlacklightOverlayProps> = ({
  active,
  floodMode,
  onToggleFlood,
}) => {
  const vignetteRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!active) return;

    const visibleNotes = new Set<HTMLElement>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting) {
            visibleNotes.add(el);
          } else {
            visibleNotes.delete(el);
          }
        }
      },
      { rootMargin: '120px 0px' }
    );

    const allNotes = Array.from(document.querySelectorAll<HTMLElement>('.uv-ink-note'));
    allNotes.forEach((n) => observer.observe(n));

    let pointerX = window.innerWidth * 0.5;
    let pointerY = window.innerHeight * 0.42;
    let rafId = 0;

    const flush = () => {
      rafId = 0;
      if (vignetteRef.current) {
        vignetteRef.current.style.setProperty('--uv-x', `${pointerX}px`);
        vignetteRef.current.style.setProperty('--uv-y', `${pointerY}px`);
      }
      visibleNotes.forEach((el) => {
        const rect = el.getBoundingClientRect();
        el.style.setProperty('--card-uv-x', `${pointerX - rect.left}px`);
        el.style.setProperty('--card-uv-y', `${pointerY - rect.top}px`);
      });
    };

    const schedule = (x: number, y: number) => {
      pointerX = x;
      pointerY = y;
      if (!rafId) rafId = window.requestAnimationFrame(flush);
    };

    const onMove = (e: PointerEvent) => schedule(e.clientX, e.clientY);
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(flush);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    flush();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
      observer.disconnect();
    };
  }, [active]);

  if (!active) return null;

  return (
    <>
      {!floodMode && <div ref={vignetteRef} className="uv-room-vignette" aria-hidden="true" />}
      <button
        type="button"
        id="uv-flood-toggle-btn"
        className="uv-touch-banner"
        onClick={onToggleFlood}
      >
        <SunMedium size={14} aria-hidden="true" />
        {floodMode
          ? 'UV Room Flood ON — Click for Spotlight Beam'
          : 'UV Active — Move Cursor or Click to Illuminate All Ink'}
      </button>
    </>
  );
};

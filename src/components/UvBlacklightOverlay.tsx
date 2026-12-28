import React, { useEffect, useRef } from 'react';

/**
 * Handheld 365nm UV Blacklight spotlight only — zero "keep totally on" floodlight.
 * Sweep the cursor across era seams, margins, card backs, and Splinter edges
 * to illuminate invisible markings. Uses `requestAnimationFrame` + IntersectionObserver
 * for zero-re-render tracking and handles mirrored X on 3D-rotated back faces.
 */

interface UvBlacklightOverlayProps {
  active: boolean;
  refreshKey: string;
}

export const UvBlacklightOverlay: React.FC<UvBlacklightOverlayProps> = ({
  active,
  refreshKey,
}) => {
  const vignetteRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!active) return;

    const visibleTargets = new Set<HTMLElement>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting) {
            visibleTargets.add(el);
          } else {
            visibleTargets.delete(el);
          }
        }
      },
      { rootMargin: '160px 0px' }
    );

    const targets = Array.from(document.querySelectorAll<HTMLElement>('.uv-reveal-target'));
    targets.forEach((n) => observer.observe(n));

    let pointerX = window.innerWidth * 0.5;
    let pointerY = window.innerHeight * 0.42;
    let rafId = 0;

    const flush = () => {
      rafId = 0;
      if (vignetteRef.current) {
        vignetteRef.current.style.setProperty('--uv-x', `${pointerX}px`);
        vignetteRef.current.style.setProperty('--uv-y', `${pointerY}px`);
      }
      visibleTargets.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const isMirrored = el.getAttribute('data-uv-mirrored') === 'true';
        const localX = isMirrored ? rect.right - pointerX : pointerX - rect.left;
        const localY = pointerY - rect.top;
        el.style.setProperty('--card-uv-x', `${localX}px`);
        el.style.setProperty('--card-uv-y', `${localY}px`);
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
  }, [active, refreshKey]);

  if (!active) return null;

  return <div ref={vignetteRef} className="uv-room-vignette" aria-hidden="true" />;
};

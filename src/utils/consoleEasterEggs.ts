/**
 * ╔══════════════════════════════════════════════════════════════════════════╗
 * ║  CONSOLE EASTER EGGS: src/utils/consoleEasterEggs.ts                     ║
 * ║  For the friend who immediately hits F12 before clicking anything.       ║
 * ║                                                                          ║
 * ║  WARNING: Typing `window.__TIMELINE_IS_REAL__ = true` is caught by       ║
 * ║  nobody, yet it makes Gary in Sub-Basement 3 briefly uncomfortable.      ║
 * ╚══════════════════════════════════════════════════════════════════════════╝
 */

interface ConsoleCallbacks {
  onUnlockAllTools: () => void;
  onRevealPreBigBang: () => void;
  onGrantFullNotes: () => void;
  getStatus: () => {
    nodeCount: number;
    altFactCount: number;
    watchlistScore: number;
    watchlistTitle: string;
    uvActive: boolean;
    threadsActive: boolean;
  };
}

export function initConsoleEasterEggs(callbacks: ConsoleCallbacks): () => void {
  const bannerStyle = [
    'color: #d7b26d',
    'background: #10141c',
    'font-family: "IBM Plex Mono", monospace',
    'font-size: 12px',
    'padding: 8px 14px',
    'border: 1px solid #d7b26d',
  ].join(';');

  const bodyStyle = [
    'color: #9bb1bd',
    'font-family: "IBM Plex Mono", monospace',
    'font-size: 11px',
    'line-height: 1.55',
  ].join(';');

  // Subtle one-time archival DevTools greeting.
  console.log('%c⧖ DEPARTMENT OF CHRONOLOGICAL CONTINUITY — CONSOLE MIRROR', bannerStyle);
  console.log(
    '%cOh, hello. You opened DevTools.\n' +
      'Notice there are zero real tracking beacons here—only mild bureaucratic disapproval.\n' +
      'Available commands on window.__ARCHIVIST__:\n' +
      '  • __ARCHIVIST__.help()\n' +
      '  • __ARCHIVIST__.status()\n' +
      '  • __ARCHIVIST__.unlockAllTools()\n' +
      '  • __ARCHIVIST__.grantFullNotes()\n' +
      '  • __ARCHIVIST__.revealPreBigBang()\n' +
      '  • __ARCHIVIST__.verifyBirds()\n\n' +
      'P.S. Look closely at `src/data/splinters.ts` and `docs/ANNEX_9Q.md` in the repo.',
    bodyStyle
  );

  window.__ARCHIVIST__ = {
    help() {
      return [
        'ARCHIVIST CONSOLE INDEX (UNOFFICIAL)',
        '  status()           — Current archive telemetry & drawer assignment',
        '  unlockAllTools()   — Bypass the slow-burn masquerade immediately',
        '  grantFullNotes()   — Jump directly to Pass 2 (Full Notes Access)',
        '  revealPreBigBang() — Force-open the elastic T < 0 chamber stub',
        '  verifyBirds()      — Runs diagnostic ping on local rooftop pigeons',
        'Tip: Sweep 365nm UV over era seams, blank backs, and splinter marks.',
      ].join('\n');
    },
    status() {
      const s = callbacks.getStatus();
      return (
        `CATALOG STATUS: ${s.nodeCount} events | ${s.altFactCount} minor footnotes | ` +
        `Watchlist: ${s.watchlistScore} (${s.watchlistTitle}) | ` +
        `UV: ${s.uvActive ? 'ON' : 'OFF'} | Red-String: ${s.threadsActive ? 'ON' : 'OFF'}`
      );
    },
    unlockAllTools() {
      callbacks.onUnlockAllTools();
      return 'Archival Deck forced open. Gary heard the drawer scrape.';
    },
    grantFullNotes() {
      callbacks.onGrantFullNotes();
      return 'Pass 2 elevated: Full Notes Access enabled. Omega-9 remains sealed.';
    },
    revealPreBigBang() {
      callbacks.onRevealPreBigBang();
      return 'Pre-Big Bang chamber unlocked above T = 0.000s. Scroll upward carefully.';
    },
    verifyBirds() {
      const responses = [
        'PING rooftop-pigeon-04: 200 OK (charging on 12kV distribution line, battery 88%).',
        'WARNING: Three crows just synchronized blink cycles. Disconnecting politely.',
        'ALL BIRDS CONFIRMED TOTALLY ORGANIC (signed: DEFINITELY_NOT_A_DRONE.pdf).',
      ];
      return responses[Math.floor(Math.random() * responses.length)];
    },
  };

  return () => {
    delete window.__ARCHIVIST__;
  };
}

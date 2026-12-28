import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { AltFact, EraId, SymbolType, TimelineNode, UserArchiveAdditions } from './types/timeline';
import { ALL_TIMELINE_NODES, buildConspiracyThreads } from './data/eras/index';
import { ERAS } from './data/eras/meta';
import { SPLINTER_BY_ANCHOR } from './data/splinters';
import { AMBIENT_WATCHLIST_TOASTS, getWatchlistLevel } from './data/symbols';
import { HeaderHero } from './components/HeaderHero';
import { PreBigBangChamber } from './components/PreBigBangChamber';
import { TimelineNodeCard } from './components/TimelineNodeCard';
import { ArchivalDeck } from './components/ArchivalDeck';
import { EraScrubberRail } from './components/EraScrubberRail';
import { RedStringOverlay } from './components/RedStringOverlay';
import { UvBlacklightOverlay } from './components/UvBlacklightOverlay';
import { WatchlistToastStack, type ToastItem } from './components/WatchlistToastStack';
import { AgencyNoticeModal } from './components/AgencyNoticeModal';
import { SymbolLegendModal } from './components/SymbolLegendModal';
import { ArchivistWorkbench } from './components/ArchivistWorkbench';
import { WatcherLog, type WatcherEntry } from './components/WatcherLog';
import { AccessDeniedPlate } from './components/AccessDeniedPlate';
import { LightsOutOverlay } from './components/LightsOutOverlay';
import {
  clearUserAdditions,
  loadUserAdditions,
  mergeTimelineNodes,
  saveUserAdditions,
} from './utils/storage';
import { initConsoleEasterEggs } from './utils/consoleEasterEggs';
import { soundEngine } from './utils/soundEngine';

/**
 * ╔══════════════════════════════════════════════════════════════════════════╗
 * ║  ROOT ORCHESTRATOR v3: src/App.tsx                                       ║
 * ║  The Complete & Verified History of Everything (Unabridged)              ║
 * ║                                                                          ║
 * ║  Pass 1 opens deceptively restrained and stops after 2029 Apophis at     ║
 * ║  ACCESS DENIED (Level 4). Reinitializing with Full Notes Access unlocks  ║
 * ║  suppressed early notes, standalone field/DIV-REF cards, and 2031–2099   ║
 * ║  up to the permanently sealed Omega-9 plate (probe its edge).            ║
 * ╚══════════════════════════════════════════════════════════════════════════╝
 */

interface WatchlistEntry {
  id: number;
  time: string;
  delta: number;
  reason: string;
}

const CRYPTIC_WATCHER_ASIDES = [
  'cf. HT188-05 — hold active',
  'ref: BIB-PSM121 (unverified)',
  'pulse rate: nominal',
  'specimen checksum pending',
];

function nowStamp(): string {
  return new Date().toLocaleTimeString([], {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function App() {
  const [additions, setAdditions] = useState<UserArchiveAdditions>(() => loadUserAdditions());
  const [activeEra, setActiveEra] = useState<EraId>('cosmic-dawn');
  const [scrollProgress, setScrollProgress] = useState(0);

  // Slow-burn masquerade + Two-Pass escalation
  const [deckAwakened, setDeckAwakened] = useState(false);
  const [fullNotesAccess, setFullNotesAccess] = useState(false);

  // Interactive conspiracy tools
  const [uvActive, setUvActive] = useState(false);
  const [uvFlood, setUvFlood] = useState(false);
  const [threadsActive, setThreadsActive] = useState(false);
  const [inspect3dMode, setInspect3dMode] = useState(false);
  const [consensusOnly, setConsensusOnly] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [preBigBangUnlocked, setPreBigBangUnlocked] = useState(false);
  const [lightsOut, setLightsOut] = useState(false);
  const [tearY, setTearY] = useState<number | null>(null);
  const tearTimerRef = useRef<number | null>(null);

  // Unexplained bottom-right Watcher scratchpad (materializes after 5 interactions)
  const [interactionCount, setInteractionCount] = useState(0);
  const [watcherEntries, setWatcherEntries] = useState<WatcherEntry[]>([]);
  const watcherCounterRef = useRef(1);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [symbolFilter, setSymbolFilter] = useState<SymbolType | 'all'>('all');

  // Watchlist attention tracking
  const [watchlistScore, setWatchlistScore] = useState(0);
  const [watchlistLog, setWatchlistLog] = useState<WatchlistEntry[]>([]);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [noticeModalOpen, setNoticeModalOpen] = useState(false);
  const noticeShownRef = useRef(false);

  // Modals / Drawers
  const [legendOpen, setLegendOpen] = useState(false);
  const [workbenchOpen, setWorkbenchOpen] = useState(false);
  const [watchlistLogOpen, setWatchlistLogOpen] = useState(false);

  // Highlighted red-string target
  const [highlightedNodeId, setHighlightedNodeId] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const toastCounterRef = useRef(1);
  const logCounterRef = useRef(1);

  const appendWatcher = useCallback((text: string) => {
    const id = watcherCounterRef.current;
    watcherCounterRef.current += 1;
    setWatcherEntries((prev) => [{ id, time: nowStamp(), text }, ...prev.slice(0, 17)]);
  }, []);

  const recordInteraction = useCallback(
    (logMessage?: string) => {
      setDeckAwakened(true);
      setInteractionCount((prev) => {
        const next = prev + 1;
        if (logMessage) {
          appendWatcher(logMessage);
          // Drop an occasional unexplained standalone aside without interrupting flow.
          if (next === 8 || next === 14 || next === 22) {
            const aside = CRYPTIC_WATCHER_ASIDES[next % CRYPTIC_WATCHER_ASIDES.length];
            window.setTimeout(() => appendWatcher(aside), 900);
          }
        }
        return next;
      });
    },
    [appendWatcher]
  );

  const allNodes = useMemo(() => mergeTimelineNodes(ALL_TIMELINE_NODES, additions), [additions]);

  // Enforce tiered future clearance gates (Pass 1 stops after 2029; Pass 2 stops at Omega-9 after 2099).
  const accessibleNodes = useMemo(() => {
    return allNodes.filter((node) => {
      if (node.futureGate === 'omega-9') return false;
      if (node.futureGate === 'level-4' && !fullNotesAccess) return false;
      return true;
    });
  }, [allNodes, fullNotesAccess]);

  const totalFacts = useMemo(
    () => allNodes.reduce((sum, node) => sum + node.altFacts.length, 0),
    [allNodes]
  );

  const stubbornCount = useMemo(
    () =>
      accessibleNodes.reduce(
        (sum, node) => sum + node.altFacts.filter((f) => f.isStubbornAnomaly).length,
        0
      ),
    [accessibleNodes]
  );

  const nodeTitleMap = useMemo(
    () => Object.fromEntries(accessibleNodes.map((n) => [n.id, n.title])),
    [accessibleNodes]
  );

  const threads = useMemo(() => buildConspiracyThreads(accessibleNodes), [accessibleNodes]);

  const filteredNodes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return accessibleNodes.filter((node) => {
      if (symbolFilter !== 'all' && !node.altFacts.some((f) => f.symbol === symbolFilter)) {
        return false;
      }
      if (!q) return true;
      if (node.title.toLowerCase().includes(q)) return true;
      if (node.displayDate.toLowerCase().includes(q)) return true;
      if (node.officialSummary.toLowerCase().includes(q)) return true;
      if (node.locationOrDomain?.toLowerCase().includes(q)) return true;
      if (node.uvMarginNote?.toLowerCase().includes(q)) return true;
      if (node.reverseSecret?.heading.toLowerCase().includes(q)) return true;
      if (node.reverseSecret?.body.toLowerCase().includes(q)) return true;
      if (node.reverseSecret?.specimenLog?.toLowerCase().includes(q)) return true;
      if (node.reverseSecret?.theologyRef?.toLowerCase().includes(q)) return true;
      return node.altFacts.some(
        (f) => f.title.toLowerCase().includes(q) || f.body.toLowerCase().includes(q)
      );
    });
  }, [accessibleNodes, searchQuery, symbolFilter]);

  const groupedByEra = useMemo(() => {
    return ERAS.map((era) => ({
      era,
      nodes: filteredNodes.filter((n) => n.era === era.id),
    })).filter((group) => group.nodes.length > 0);
  }, [filteredNodes]);

  // Synchronize <html data-era="..."> for smooth evolving palette transitions.
  useEffect(() => {
    document.documentElement.setAttribute('data-era', activeEra);
  }, [activeEra]);

  // Track active era + scroll progress + slow-burn deck awakening once past Era I.
  useEffect(() => {
    const sectionEls = ERAS.map((e) => document.getElementById(e.anchorId)).filter(
      (el): el is HTMLElement => Boolean(el)
    );

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => Math.abs(a.boundingClientRect.top) - Math.abs(b.boundingClientRect.top));
        if (visible[0]) {
          const eraId = visible[0].target.getAttribute('data-era') as EraId | null;
          if (eraId) {
            setActiveEra((prev) => {
              if (prev !== eraId && interactionCount > 0) {
                appendWatcher(`entered sector: ${eraId}`);
              }
              return eraId;
            });
            if (eraId !== 'cosmic-dawn') {
              setDeckAwakened(true);
            }
          }
        }
      },
      { rootMargin: '-18% 0px -65% 0px', threshold: 0.01 }
    );

    sectionEls.forEach((el) => observer.observe(el));

    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
      setScrollProgress(pct);
      if (window.scrollY > 1400) {
        setDeckAwakened(true);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [groupedByEra.length, interactionCount, appendWatcher]);

  // UV audio hum toggle
  useEffect(() => {
    soundEngine.playUvHum(uvActive && audioEnabled);
  }, [uvActive, audioEnabled]);

  const pushToast = useCallback((levelLabel: string, message: string) => {
    const id = toastCounterRef.current;
    toastCounterRef.current += 1;
    setToasts((prev) => [...prev.slice(-2), { id, levelLabel, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4600);
  }, []);

  const handleWatchlistBump = useCallback(
    (delta: number, reason: string, customToast?: string) => {
      setDeckAwakened(true);
      setWatchlistScore((prev) => {
        const next = prev + delta;
        const lvl = getWatchlistLevel(next);
        const msg =
          customToast ??
          AMBIENT_WATCHLIST_TOASTS[Math.floor(Math.random() * AMBIENT_WATCHLIST_TOASTS.length)];
        pushToast(`LVL ${lvl.level} · ${lvl.title}`, msg);

        if (lvl.level >= 5 && !noticeShownRef.current) {
          noticeShownRef.current = true;
          window.setTimeout(() => setNoticeModalOpen(true), 450);
        }
        return next;
      });

      const entryId = logCounterRef.current;
      logCounterRef.current += 1;
      setWatchlistLog((prev) => [
        {
          id: entryId,
          time: nowStamp(),
          delta,
          reason,
        },
        ...prev.slice(0, 39),
      ]);
    },
    [pushToast]
  );

  const handleGrantFullNotes = useCallback(() => {
    setFullNotesAccess(true);
    setDeckAwakened(true);
    setPreBigBangUnlocked(true);
    recordInteraction('clearance elevated: full notes access');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    pushToast('CLEARANCE ELEVATED', 'Full Notes Access active. Scroll down again from T = 0.');
  }, [pushToast, recordInteraction]);

  // Mount DevTools console easter eggs.
  const stateRef = useRef({
    nodeCount: accessibleNodes.length,
    altFactCount: totalFacts,
    watchlistScore,
    uvActive,
    threadsActive,
  });
  stateRef.current = {
    nodeCount: accessibleNodes.length,
    altFactCount: totalFacts,
    watchlistScore,
    uvActive,
    threadsActive,
  };

  useEffect(() => {
    return initConsoleEasterEggs({
      onUnlockAllTools: () => setDeckAwakened(true),
      onGrantFullNotes: () => handleGrantFullNotes(),
      onRevealPreBigBang: () => {
        setPreBigBangUnlocked(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      getStatus: () => ({
        ...stateRef.current,
        watchlistTitle: getWatchlistLevel(stateRef.current.watchlistScore).title,
      }),
    });
  }, [handleGrantFullNotes]);

  const handleJumpToNode = useCallback((nodeId: string) => {
    setSearchQuery('');
    setSymbolFilter('all');
    setHighlightedNodeId(nodeId);
    window.setTimeout(() => {
      const el = document.getElementById(`node-${nodeId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      window.setTimeout(() => setHighlightedNodeId(null), 2600);
    }, 60);
  }, []);

  const handleJumpEra = useCallback((eraId: EraId) => {
    const meta = ERAS.find((e) => e.id === eraId);
    if (!meta) return;
    const el = document.getElementById(meta.anchorId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleRandomRabbitHole = useCallback(() => {
    const interesting = accessibleNodes.filter(
      (n) => n.isHotspot || n.reverseSecret || n.isGlitchZone
    );
    const pool = interesting.length > 0 ? interesting : accessibleNodes;
    const target = pool[Math.floor(Math.random() * pool.length)];
    if (!target) return;
    soundEngine.playMysteryChime();
    recordInteraction(`jumped random -> ${target.id}`);
    handleJumpToNode(target.id);
    pushToast('RABBIT HOLE', `Jumped to ${target.displayDate} — ${target.title}`);
  }, [accessibleNodes, handleJumpToNode, pushToast, recordInteraction]);

  const handleAddAltFact = (nodeId: string, fact: AltFact, uvNote?: string) => {
    setAdditions((prev) => {
      const next: UserArchiveAdditions = {
        ...prev,
        addedAltFacts: {
          ...prev.addedAltFacts,
          [nodeId]: [...(prev.addedAltFacts[nodeId] ?? []), fact],
        },
        addedUvNotes: uvNote
          ? { ...(prev.addedUvNotes ?? {}), [nodeId]: uvNote }
          : prev.addedUvNotes,
      };
      saveUserAdditions(next);
      return next;
    });
    pushToast('WORKBENCH', `Added "${fact.title}" locally.`);
  };

  const handleAddNode = (node: TimelineNode) => {
    setAdditions((prev) => {
      const next: UserArchiveAdditions = {
        ...prev,
        customNodes: [...prev.customNodes, node],
      };
      saveUserAdditions(next);
      return next;
    });
    pushToast('WORKBENCH', `New plate "${node.title}" added.`);
  };

  const handleImportAdditions = (next: UserArchiveAdditions) => {
    saveUserAdditions(next);
    setAdditions(next);
  };

  const handleResetAdditions = () => {
    const clean = clearUserAdditions();
    setAdditions(clean);
  };

  const handleButtonMicroGlitch = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const btn = (e.target as HTMLElement | null)?.closest('button');
    if (!btn) return;
    if (btn.id === 'toggle-lights-out-btn' || btn.id === 'lights-on-btn') return;
    if (Math.random() > 0.28) return;

    btn.classList.remove('is-btn-glitch');
    // Force reflow so rapid repeat clicks replay the twitch smoothly.
    void btn.offsetWidth;
    btn.classList.add('is-btn-glitch');
    window.setTimeout(() => btn.classList.remove('is-btn-glitch'), 200);

    if (Math.random() < 0.48) {
      setTearY(12 + Math.random() * 74);
      soundEngine.playGlitchStatic();
      if (tearTimerRef.current) window.clearTimeout(tearTimerRef.current);
      tearTimerRef.current = window.setTimeout(() => setTearY(null), 175);
    }
  }, []);

  return (
    <div
      className={[
        'archive-shell',
        uvActive ? 'is-uv-active' : '',
        uvActive && uvFlood ? 'is-uv-flood' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      onClickCapture={handleButtonMicroGlitch}
    >
      <HeaderHero
        totalNodes={allNodes.length}
        totalFacts={totalFacts}
        deckAwakened={deckAwakened}
        onWakeDeck={() => {
          recordInteraction('opened archival tools');
        }}
      />

      <PreBigBangChamber
        unlocked={preBigBangUnlocked}
        onUnlock={() => {
          setPreBigBangUnlocked(true);
          recordInteraction('breached T < 0 buffer');
          handleWatchlistBump(
            2,
            'Stretched elastic boundary above T = 0',
            'Pre-Big Bang buffer accessed. Do not tell the cosmology desk.'
          );
        }}
      />

      <main className="timeline-stage" ref={stageRef} id="timeline-main-stage">
        <RedStringOverlay
          active={threadsActive}
          stageRef={stageRef}
          threads={threads}
          nodeTitleMap={nodeTitleMap}
          highlightedNodeId={highlightedNodeId}
          onJumpToNode={handleJumpToNode}
          onClose={() => setThreadsActive(false)}
        />

        {groupedByEra.length === 0 ? (
          <div className="empty-filter-state">
            <h2 style={{ fontFamily: 'var(--font-display)', marginTop: 0 }}>
              No Plates Match That Query
            </h2>
            <p style={{ color: 'var(--ink-secondary)' }}>
              Either nothing suspicious happened under that keyword—or maintenance swept it into
              another folder.
            </p>
            <button
              type="button"
              className="reboot-btn"
              onClick={() => {
                setSearchQuery('');
                setSymbolFilter('all');
                setConsensusOnly(false);
              }}
            >
              Restore Full Archive
            </button>
          </div>
        ) : (
          groupedByEra.map(({ era, nodes }) => (
            <section
              key={era.id}
              id={era.anchorId}
              data-era={era.id}
              className="era-section"
              aria-label={`Era ${era.roman}: ${era.title}`}
            >
              <div className="era-inner">
                {/* Seamless era transition — rubber stamp revealed strictly under 365nm UV */}
                <div className="era-seam">
                  <div className="uv-era-stamp uv-reveal-target" aria-hidden={!uvActive}>
                    <div className="uv-stamp-code">
                      {era.divisionCode} · {era.dateSpan}
                    </div>
                    <div className="uv-stamp-title">
                      ERA {era.roman} — {era.title}
                    </div>
                    <div className="uv-stamp-epigraph">{era.epigraph}</div>
                  </div>
                </div>

                <div className="spine-list">
                  {nodes.map((node) => (
                    <TimelineNodeCard
                      key={node.id}
                      node={node}
                      symbolFilter={symbolFilter}
                      consensusOnly={consensusOnly}
                      fullNotesAccess={fullNotesAccess}
                      inspect3dMode={inspect3dMode}
                      isThreadTarget={highlightedNodeId === node.id}
                      splinterBranch={SPLINTER_BY_ANCHOR[node.id]}
                      nodeTitleMap={nodeTitleMap}
                      onWatchlistBump={handleWatchlistBump}
                      onJumpToNode={handleJumpToNode}
                      onUserInteraction={recordInteraction}
                    />
                  ))}
                </div>
              </div>
            </section>
          ))
        )}

        {/* Tiered Future Clearance Wall */}
        {!fullNotesAccess ? (
          <AccessDeniedPlate
            tier="level-4"
            onGrantFullNotes={handleGrantFullNotes}
            onRebootToZero={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          />
        ) : (
          <AccessDeniedPlate
            tier="omega-9"
            onInspectFlip={(tier) => recordInteraction(`rotated sealed wall: ${tier}`)}
            onRebootToZero={() => {
              setPreBigBangUnlocked(true);
              recordInteraction('reinitialized timeline -> T - 0.001');
              window.scrollTo({ top: 0, behavior: 'smooth' });
              pushToast('REBOOT LOOP', 'Timeline reinitialized → T − 0.001s.');
            }}
          />
        )}

        <footer className="reboot-footer">
          <p>
            DEPARTMENT OF CHRONOLOGICAL CONTINUITY ·{' '}
            {fullNotesAccess ? 'PASS 2 (FULL NOTES ACCESS)' : 'PASS 1 (PUBLIC MIRROR)'}
            <br />
            All anomalies, specimen designations, and theoretical DIV-REFs exist solely for
            recreational absurdism &amp; friend-group storytelling.
          </p>
        </footer>
      </main>

      <EraScrubberRail
        activeEra={activeEra}
        scrollProgress={scrollProgress}
        onJumpEra={handleJumpEra}
        onJumpNode={handleJumpToNode}
      />

      <ArchivalDeck
        awakened={deckAwakened}
        onWake={() => recordInteraction('opened archival deck')}
        watchlistScore={watchlistScore}
        watchlistLogCount={watchlistLog.length}
        onOpenWatchlistLog={() => {
          recordInteraction('inspected watchlist log');
          setWatchlistLogOpen(true);
        }}
        fullNotesAccess={fullNotesAccess}
        onToggleFullNotes={() => {
          setFullNotesAccess((prev) => {
            const next = !prev;
            recordInteraction(next ? 'manual toggle: full notes ON' : 'manual toggle: pass 1');
            pushToast(
              next ? 'FULL NOTES ACTIVE' : 'PASS 1 RESTORED',
              next
                ? 'All early notes, field fragments & 2031–2099 unlocked.'
                : 'Timeline returned to restrained Public Mirror view.'
            );
            return next;
          });
        }}
        uvActive={uvActive}
        onToggleUv={() => {
          setUvActive((v) => {
            const next = !v;
            recordInteraction(next ? `365nm UV active (${activeEra})` : '365nm UV extinguished');
            return next;
          });
          setUvFlood(false);
        }}
        threadsActive={threadsActive}
        onToggleThreads={() => {
          setThreadsActive((v) => {
            const next = !v;
            recordInteraction(next ? 'conspiracy web overlay ON' : 'conspiracy web overlay OFF');
            return next;
          });
          soundEngine.playPaperFlip();
        }}
        inspect3dMode={inspect3dMode}
        onToggleInspect3d={() => {
          setInspect3dMode((v) => {
            recordInteraction(!v ? '3D inspect enabled' : '3D inspect disabled');
            return !v;
          });
        }}
        consensusOnly={consensusOnly}
        onToggleConsensus={() => {
          setConsensusOnly((v) => {
            const next = !v;
            recordInteraction(next ? 'consensus filter attempted' : 'consensus filter cleared');
            if (next) {
              pushToast(
                'CONSENSUS FILTER',
                `Suppression engaged. ${stubbornCount} stubborn anomalies refused to vanish.`
              );
            }
            return next;
          });
        }}
        stubbornCount={stubbornCount}
        audioEnabled={audioEnabled}
        onToggleAudio={() => {
          setAudioEnabled((prev) => {
            const next = !prev;
            soundEngine.setEnabled(next);
            recordInteraction(next ? 'audio telemetry ON' : 'audio telemetry muted');
            return next;
          });
        }}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        symbolFilter={symbolFilter}
        onSymbolFilterChange={setSymbolFilter}
        onRandomRabbitHole={handleRandomRabbitHole}
        onOpenLegend={() => {
          recordInteraction('viewed symbol key');
          setLegendOpen(true);
        }}
        onOpenWorkbench={() => {
          recordInteraction('opened workbench drawer');
          setWorkbenchOpen(true);
        }}
        onToggleLightsOut={() => {
          setLightsOut(true);
          recordInteraction('lights turned off');
        }}
        matchCount={filteredNodes.length}
      />

      {tearY !== null && (
        <div
          className="viewport-glitch-tear"
          style={{ top: `${tearY}%` }}
          aria-hidden="true"
        />
      )}

      <LightsOutOverlay
        active={lightsOut}
        onExit={(elapsedSeconds) => {
          setLightsOut(false);
          recordInteraction(`lights off ${elapsedSeconds.toFixed(1)}s — inconclusive`);
        }}
      />

      <UvBlacklightOverlay
        active={uvActive}
        floodMode={uvFlood}
        refreshKey={`${fullNotesAccess}-${filteredNodes.length}-${uvFlood}`}
        onToggleFlood={() => {
          setUvFlood((v) => {
            recordInteraction(!v ? 'UV room floodlight engaged' : 'UV spotlight restored');
            return !v;
          });
        }}
      />

      <WatcherLog
        visible={interactionCount >= 5}
        entries={watcherEntries}
        onSelfEvent={appendWatcher}
      />

      <WatchlistToastStack
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />

      <AgencyNoticeModal
        open={noticeModalOpen}
        onClose={() => setNoticeModalOpen(false)}
        score={watchlistScore}
      />

      <SymbolLegendModal open={legendOpen} onClose={() => setLegendOpen(false)} />

      <ArchivistWorkbench
        open={workbenchOpen}
        onClose={() => setWorkbenchOpen(false)}
        allNodes={allNodes}
        additions={additions}
        onAddAltFact={handleAddAltFact}
        onAddNode={handleAddNode}
        onImportAdditions={handleImportAdditions}
        onResetAdditions={handleResetAdditions}
      />

      {watchlistLogOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="watchlist-log-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setWatchlistLogOpen(false);
          }}
        >
          <div className="modal-panel">
            <div className="modal-header">
              <div>
                <div className="altfact-drawer-meta" style={{ color: '#e08163' }}>
                  DRAWER B · INTERNAL SESSION TRANSCRIPT
                </div>
                <h3 id="watchlist-log-title">
                  Watchlist Level {getWatchlistLevel(watchlistScore).level}:{' '}
                  {getWatchlistLevel(watchlistScore).title}
                </h3>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setWatchlistLogOpen(false)}
              >
                Close
              </button>
            </div>
            <p style={{ color: '#c8cfcc', marginTop: 0 }}>
              {getWatchlistLevel(watchlistScore).agencyNote}
            </p>
            <div className="log-list">
              {watchlistLog.length === 0 ? (
                <div className="log-item">
                  Zero logged anomalies so far. Keep clicking warning triangles to disappoint Gary.
                </div>
              ) : (
                watchlistLog.map((entry) => (
                  <div key={entry.id} className="log-item">
                    <strong>
                      [{entry.time}] +{entry.delta}
                    </strong>{' '}
                    — {entry.reason}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { AltFact, EraId, SymbolType, TimelineNode, UserArchiveAdditions } from './types/timeline';
import { ALL_TIMELINE_NODES, buildConspiracyThreads } from './data/eras/index';
import { ERAS } from './data/eras/meta';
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
 * ║  ROOT ORCHESTRATOR: src/App.tsx                                          ║
 * ║  The Complete & Verified History of Everything (Unabridged)              ║
 * ║                                                                          ║
 * ║  Note: If you scroll all the way past 10^100 AD and hit Reinitialize,    ║
 * ║  everything resets smoothly to T − 0.001. Your Watchlist score, however, ║
 * ║  does not reset. Gary keeps notes on sticky tabs.                        ║
 * ╚══════════════════════════════════════════════════════════════════════════╝
 */

interface WatchlistEntry {
  id: number;
  time: string;
  delta: number;
  reason: string;
}

export function App() {
  const [additions, setAdditions] = useState<UserArchiveAdditions>(() => loadUserAdditions());
  const [activeEra, setActiveEra] = useState<EraId>('cosmic-dawn');
  const [scrollProgress, setScrollProgress] = useState(0);

  // Slow-burn masquerade: quiet at T = 0, wakes up on scroll past Era I, interaction, or button.
  const [deckAwakened, setDeckAwakened] = useState(false);

  // Interactive conspiracy tools
  const [uvActive, setUvActive] = useState(false);
  const [uvFlood, setUvFlood] = useState(false);
  const [threadsActive, setThreadsActive] = useState(false);
  const [inspect3dMode, setInspect3dMode] = useState(false);
  const [consensusOnly, setConsensusOnly] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [preBigBangUnlocked, setPreBigBangUnlocked] = useState(false);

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

  const allNodes = useMemo(() => mergeTimelineNodes(ALL_TIMELINE_NODES, additions), [additions]);

  const totalFacts = useMemo(
    () => allNodes.reduce((sum, node) => sum + node.altFacts.length, 0),
    [allNodes]
  );

  const stubbornCount = useMemo(
    () =>
      allNodes.reduce(
        (sum, node) => sum + node.altFacts.filter((f) => f.isStubbornAnomaly).length,
        0
      ),
    [allNodes]
  );

  const nodeTitleMap = useMemo(
    () => Object.fromEntries(allNodes.map((n) => [n.id, n.title])),
    [allNodes]
  );

  const threads = useMemo(() => buildConspiracyThreads(allNodes), [allNodes]);

  const filteredNodes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allNodes.filter((node) => {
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
      return node.altFacts.some(
        (f) => f.title.toLowerCase().includes(q) || f.body.toLowerCase().includes(q)
      );
    });
  }, [allNodes, searchQuery, symbolFilter]);

  const groupedByEra = useMemo(() => {
    return ERAS.map((era) => ({
      era,
      nodes: filteredNodes.filter((n) => n.era === era.id),
    })).filter((group) => group.nodes.length > 0);
  }, [filteredNodes]);

  // Keep <html data-era="..."> synchronized for smooth page-chrome evolution.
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
            setActiveEra(eraId);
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
  }, [groupedByEra.length]);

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
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          delta,
          reason,
        },
        ...prev.slice(0, 39),
      ]);
    },
    [pushToast]
  );

  // Mount DevTools console easter eggs.
  const stateRef = useRef({
    nodeCount: allNodes.length,
    altFactCount: totalFacts,
    watchlistScore,
    uvActive,
    threadsActive,
  });
  stateRef.current = {
    nodeCount: allNodes.length,
    altFactCount: totalFacts,
    watchlistScore,
    uvActive,
    threadsActive,
  };

  useEffect(() => {
    return initConsoleEasterEggs({
      onUnlockAllTools: () => setDeckAwakened(true),
      onRevealPreBigBang: () => {
        setPreBigBangUnlocked(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      getStatus: () => ({
        ...stateRef.current,
        watchlistTitle: getWatchlistLevel(stateRef.current.watchlistScore).title,
      }),
    });
  }, []);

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
    const interesting = allNodes.filter((n) => n.isHotspot || n.reverseSecret || n.isGlitchZone);
    const pool = interesting.length > 0 ? interesting : allNodes;
    const target = pool[Math.floor(Math.random() * pool.length)];
    if (!target) return;
    soundEngine.playMysteryChime();
    handleJumpToNode(target.id);
    pushToast('RABBIT HOLE', `Jumped to ${target.displayDate} — ${target.title}`);
  }, [allNodes, handleJumpToNode, pushToast]);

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

  return (
    <div
      className={[
        'archive-shell',
        uvActive ? 'is-uv-active' : '',
        uvActive && uvFlood ? 'is-uv-flood' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <HeaderHero
        totalNodes={allNodes.length}
        totalFacts={totalFacts}
        deckAwakened={deckAwakened}
        onWakeDeck={() => setDeckAwakened(true)}
      />

      <PreBigBangChamber
        unlocked={preBigBangUnlocked}
        onUnlock={() => {
          setPreBigBangUnlocked(true);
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
              aria-labelledby={`heading-${era.id}`}
            >
              <div className="era-inner">
                <div className="era-banner">
                  <div className="era-banner-meta">
                    <span>
                      ERA {era.roman} · {era.dateSpan}
                    </span>
                    <span>{era.divisionCode}</span>
                  </div>
                  <h2 id={`heading-${era.id}`}>{era.title}</h2>
                  <p>{era.epigraph}</p>
                </div>

                <div className="spine-list">
                  {nodes.map((node) => (
                    <TimelineNodeCard
                      key={node.id}
                      node={node}
                      symbolFilter={symbolFilter}
                      consensusOnly={consensusOnly}
                      inspect3dMode={inspect3dMode}
                      isThreadTarget={highlightedNodeId === node.id}
                      nodeTitleMap={nodeTitleMap}
                      onWatchlistBump={handleWatchlistBump}
                      onJumpToNode={handleJumpToNode}
                      onUserInteraction={() => setDeckAwakened(true)}
                    />
                  ))}
                </div>
              </div>
            </section>
          ))
        )}

        <footer className="reboot-footer">
          <p>
            END OF RECORDED TELEMETRY · 10¹⁰⁰ AD · BUFFER INTEGRITY: QUESTIONABLE
            <br />
            All anomalies, mystery glyphs, and questionable claims authored purely for recreational
            absurdism &amp; friend-group brainstorming.
          </p>
          <button
            id="reboot-timeline-btn"
            type="button"
            className="reboot-btn"
            onClick={() => {
              soundEngine.playCosmicStretch(0.9);
              setPreBigBangUnlocked(true);
              window.scrollTo({ top: 0, behavior: 'smooth' });
              pushToast('REBOOT LOOP', 'Timeline reinitialized → T − 0.001s.');
            }}
          >
            <RotateCcw size={15} aria-hidden="true" />
            Reinitialize Timeline → T − 0.001
          </button>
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
        onWake={() => setDeckAwakened(true)}
        watchlistScore={watchlistScore}
        watchlistLogCount={watchlistLog.length}
        onOpenWatchlistLog={() => setWatchlistLogOpen(true)}
        uvActive={uvActive}
        onToggleUv={() => {
          setUvActive((v) => !v);
          setUvFlood(false);
        }}
        threadsActive={threadsActive}
        onToggleThreads={() => {
          setThreadsActive((v) => !v);
          soundEngine.playPaperFlip();
        }}
        inspect3dMode={inspect3dMode}
        onToggleInspect3d={() => setInspect3dMode((v) => !v)}
        consensusOnly={consensusOnly}
        onToggleConsensus={() => {
          setConsensusOnly((v) => {
            const next = !v;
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
            return next;
          });
        }}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        symbolFilter={symbolFilter}
        onSymbolFilterChange={setSymbolFilter}
        onRandomRabbitHole={handleRandomRabbitHole}
        onOpenLegend={() => setLegendOpen(true)}
        onOpenWorkbench={() => setWorkbenchOpen(true)}
        matchCount={filteredNodes.length}
      />

      <UvBlacklightOverlay
        active={uvActive}
        floodMode={uvFlood}
        onToggleFlood={() => setUvFlood((v) => !v)}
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

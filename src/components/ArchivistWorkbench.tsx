import React, { useState } from 'react';
import { Download, Copy, RotateCcw, Upload } from 'lucide-react';
import type {
  AltFact,
  EraId,
  SymbolType,
  TimelineNode,
  UserArchiveAdditions,
} from '../types/timeline';
import { ERAS } from '../data/eras/meta';
import { CORE_SYMBOLS, MYSTERY_GLYPHS } from '../data/symbols';
import {
  downloadTextFile,
  exportAsJson,
  exportAsTypeScriptSnippet,
  importDossierJson,
} from '../utils/storage';

/**
 * Friend-Hangout Archivist Workbench.
 * Lets you invent new conspiracy points or slap bonus notes onto Dinosaurs,
 * Carbon Atoms, or WWII right on the couch—stored cleanly in localStorage with
 * one-click JSON/TypeScript export for committing straight into the repo.
 */

interface ArchivistWorkbenchProps {
  open: boolean;
  onClose: () => void;
  allNodes: TimelineNode[];
  additions: UserArchiveAdditions;
  onAddAltFact: (nodeId: string, fact: AltFact, uvNote?: string) => void;
  onAddNode: (node: TimelineNode) => void;
  onImportAdditions: (next: UserArchiveAdditions) => void;
  onResetAdditions: () => void;
}

type WorkbenchTab = 'note' | 'node' | 'export';

export const ArchivistWorkbench: React.FC<ArchivistWorkbenchProps> = ({
  open,
  onClose,
  allNodes,
  additions,
  onAddAltFact,
  onAddNode,
  onImportAdditions,
  onResetAdditions,
}) => {
  const [tab, setTab] = useState<WorkbenchTab>('note');
  const [statusMsg, setStatusMsg] = useState<string>('');

  // Add note state
  const [targetNodeId, setTargetNodeId] = useState<string>(allNodes[0]?.id ?? 'dinosaurs');
  const [factSymbol, setFactSymbol] = useState<SymbolType>('outside-knowledge');
  const [factLabel, setFactLabel] = useState<string>('Friend Addition');
  const [factTitle, setFactTitle] = useState<string>('');
  const [factBody, setFactBody] = useState<string>('');
  const [factUv, setFactUv] = useState<string>('');
  const [mysteryGlyph, setMysteryGlyph] = useState<string>(MYSTERY_GLYPHS[0].glyph);

  // Add new timeline node state
  const [nodeEra, setNodeEra] = useState<EraId>('modern-dossier');
  const [nodeDate, setNodeDate] = useState<string>('2026 CE');
  const [nodeTitle, setNodeTitle] = useState<string>('');
  const [nodeSummary, setNodeSummary] = useState<string>('');
  const [nodeFirstTitle, setNodeFirstTitle] = useState<string>('');
  const [nodeFirstBody, setNodeFirstBody] = useState<string>('');
  const [nodeReverseHeading, setNodeReverseHeading] = useState<string>('');
  const [nodeReverseBody, setNodeReverseBody] = useState<string>('');

  // Import JSON state
  const [importText, setImportText] = useState<string>('');

  if (!open) return null;

  const customNodeCount = additions.customNodes.length;
  const customFactCount = Object.values(additions.addedAltFacts).reduce(
    (acc, list) => acc + list.length,
    0
  );

  const handleCreateFact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!factTitle.trim() || !factBody.trim()) {
      setStatusMsg('Please provide both a note title and body text.');
      return;
    }
    const id = `friend-fact-${Date.now()}`;
    const newFact: AltFact = {
      id,
      symbol: factSymbol,
      mysteryGlyph: factSymbol === 'mystery-glyph' ? mysteryGlyph : undefined,
      mysteryTooltip:
        factSymbol === 'mystery-glyph'
          ? 'Added during a suspiciously lively hangout session.'
          : undefined,
      label: factLabel.trim() || 'Unofficial Addendum',
      title: factTitle.trim(),
      body: factBody.trim(),
      watchlistDelta: factSymbol === 'watchlist' ? 1 : undefined,
    };
    onAddAltFact(targetNodeId, newFact, factUv.trim() || undefined);
    setFactTitle('');
    setFactBody('');
    setFactUv('');
    setStatusMsg(`Attached "${newFact.title}" to ${targetNodeId} (saved locally).`);
  };

  const handleCreateNode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nodeTitle.trim() || !nodeSummary.trim()) {
      setStatusMsg('Please provide both an event title and official summary.');
      return;
    }
    const slug = nodeTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 36);
    const id = `custom-${slug || 'event'}-${Date.now().toString(36)}`;
    const newNode: TimelineNode = {
      id,
      era: nodeEra,
      displayDate: nodeDate.trim() || 'Unverified Date',
      title: nodeTitle.trim(),
      officialSummary: nodeSummary.trim(),
      locationOrDomain: 'Friend Annex',
      userCreated: true,
      altFacts: [
        {
          id: `${id}-note-1`,
          symbol: 'footnote',
          label: 'Primary Theory',
          title: nodeFirstTitle.trim() || 'Unverified Field Report',
          body:
            nodeFirstBody.trim() ||
            'Submitted directly via the Archivist Workbench during peer review.',
        },
      ],
      reverseSecret:
        nodeReverseHeading.trim() && nodeReverseBody.trim()
          ? {
              stamp: 'FRIEND-FILED REVERSE PLATE',
              heading: nodeReverseHeading.trim(),
              body: nodeReverseBody.trim(),
              watchlistDelta: 1,
            }
          : undefined,
    };
    onAddNode(newNode);
    setNodeTitle('');
    setNodeSummary('');
    setNodeFirstTitle('');
    setNodeFirstBody('');
    setNodeReverseHeading('');
    setNodeReverseBody('');
    setStatusMsg(`Added new plate "${newNode.title}" into Era ${nodeEra}.`);
  };

  const handleCopyTs = async () => {
    try {
      await navigator.clipboard.writeText(exportAsTypeScriptSnippet(additions));
      setStatusMsg('Copied TypeScript snippet to clipboard! Paste into src/data/eras/*.ts.');
    } catch {
      setStatusMsg('Clipboard blocked — download JSON instead.');
    }
  };

  const handleImport = () => {
    const res = importDossierJson(importText);
    if (!res.ok) {
      setStatusMsg(`Import failed: ${res.error}`);
      return;
    }
    onImportAdditions(res.data);
    setImportText('');
    setStatusMsg(res.summary);
  };

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="workbench-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="drawer-panel">
        <div className="modal-header">
          <div>
            <div className="altfact-drawer-meta" style={{ color: '#d7b26d', marginBottom: '0.2rem' }}>
              LOCAL BROWSER STORAGE · {customNodeCount} EVENTS / {customFactCount} NOTES
            </div>
            <h3 id="workbench-title">Archivist Workbench</h3>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="wb-tabs" role="tablist">
          <button
            type="button"
            className={`wb-tab ${tab === 'note' ? 'is-active' : ''}`}
            onClick={() => setTab('note')}
          >
            + Add Note
          </button>
          <button
            type="button"
            className={`wb-tab ${tab === 'node' ? 'is-active' : ''}`}
            onClick={() => setTab('node')}
          >
            + New Plate
          </button>
          <button
            type="button"
            className={`wb-tab ${tab === 'export' ? 'is-active' : ''}`}
            onClick={() => setTab('export')}
          >
            Export / Import
          </button>
        </div>

        {tab === 'note' && (
          <form onSubmit={handleCreateFact}>
            <div className="wb-field">
              <label htmlFor="wb-target-node">Attach to Existing Timeline Plate</label>
              <select
                id="wb-target-node"
                value={targetNodeId}
                onChange={(e) => setTargetNodeId(e.target.value)}
              >
                {allNodes.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.displayDate} — {n.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="wb-field">
              <label htmlFor="wb-fact-symbol">Symbol Classification</label>
              <select
                id="wb-fact-symbol"
                value={factSymbol}
                onChange={(e) => setFactSymbol(e.target.value as SymbolType)}
              >
                {Object.values(CORE_SYMBOLS).map((sym) => (
                  <option key={sym.type} value={sym.type}>
                    {sym.glyph} {sym.name}
                  </option>
                ))}
                <option value="mystery-glyph">⌬ Mystery Glyph (Annex 9-Q)</option>
              </select>
            </div>

            {factSymbol === 'mystery-glyph' && (
              <div className="wb-field">
                <label htmlFor="wb-glyph">Choose Annex 9-Q Glyph</label>
                <select
                  id="wb-glyph"
                  value={mysteryGlyph}
                  onChange={(e) => setMysteryGlyph(e.target.value)}
                >
                  {MYSTERY_GLYPHS.map((g) => (
                    <option key={g.glyph} value={g.glyph}>
                      {g.glyph} {g.codeName}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="wb-field">
              <label htmlFor="wb-fact-label">Short Chip Label</label>
              <input
                id="wb-fact-label"
                type="text"
                value={factLabel}
                onChange={(e) => setFactLabel(e.target.value)}
                placeholder="e.g. Basement Rumor"
              />
            </div>

            <div className="wb-field">
              <label htmlFor="wb-fact-title">Note Title</label>
              <input
                id="wb-fact-title"
                type="text"
                value={factTitle}
                onChange={(e) => setFactTitle(e.target.value)}
                placeholder="e.g. Carbon Atoms Actually Hold Weekly Meetings"
                required
              />
            </div>

            <div className="wb-field">
              <label htmlFor="wb-fact-body">Body (supports [REDACTED:hidden text])</label>
              <textarea
                id="wb-fact-body"
                value={factBody}
                onChange={(e) => setFactBody(e.target.value)}
                placeholder="Write deadpan pseudo-science here. Try wrapping secrets in [REDACTED:like this]."
                required
              />
            </div>

            <div className="wb-field">
              <label htmlFor="wb-fact-uv">Optional UV Invisible-Ink Note</label>
              <input
                id="wb-fact-uv"
                type="text"
                value={factUv}
                onChange={(e) => setFactUv(e.target.value)}
                placeholder="Only readable under the UV blacklight…"
              />
            </div>

            <button type="submit" className="wb-submit-btn">
              Attach Footnote Locally
            </button>
          </form>
        )}

        {tab === 'node' && (
          <form onSubmit={handleCreateNode}>
            <div className="wb-field">
              <label htmlFor="wb-node-era">Era</label>
              <select
                id="wb-node-era"
                value={nodeEra}
                onChange={(e) => setNodeEra(e.target.value as EraId)}
              >
                {ERAS.map((era) => (
                  <option key={era.id} value={era.id}>
                    {era.roman}. {era.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="wb-field">
              <label htmlFor="wb-node-date">Display Date</label>
              <input
                id="wb-node-date"
                type="text"
                value={nodeDate}
                onChange={(e) => setNodeDate(e.target.value)}
                placeholder="e.g. 1998 CE (Unverified)"
              />
            </div>

            <div className="wb-field">
              <label htmlFor="wb-node-title">Headline</label>
              <input
                id="wb-node-title"
                type="text"
                value={nodeTitle}
                onChange={(e) => setNodeTitle(e.target.value)}
                placeholder="e.g. The Great Mall Escalator Conspiracy"
                required
              />
            </div>

            <div className="wb-field">
              <label htmlFor="wb-node-summary">Official-Sounding Summary</label>
              <textarea
                id="wb-node-summary"
                value={nodeSummary}
                onChange={(e) => setNodeSummary(e.target.value)}
                placeholder="Straight-faced textbook description…"
                required
              />
            </div>

            <div className="wb-field">
              <label htmlFor="wb-node-first-title">First Alternative Fact Title</label>
              <input
                id="wb-node-first-title"
                type="text"
                value={nodeFirstTitle}
                onChange={(e) => setNodeFirstTitle(e.target.value)}
              />
            </div>

            <div className="wb-field">
              <label htmlFor="wb-node-first-body">First Alternative Fact Body</label>
              <textarea
                id="wb-node-first-body"
                value={nodeFirstBody}
                onChange={(e) => setNodeFirstBody(e.target.value)}
              />
            </div>

            <div className="wb-field">
              <label htmlFor="wb-node-rev-head">Optional Reverse-Side Heading</label>
              <input
                id="wb-node-rev-head"
                type="text"
                value={nodeReverseHeading}
                onChange={(e) => setNodeReverseHeading(e.target.value)}
              />
            </div>

            <div className="wb-field">
              <label htmlFor="wb-node-rev-body">Optional Reverse-Side Body</label>
              <textarea
                id="wb-node-rev-body"
                value={nodeReverseBody}
                onChange={(e) => setNodeReverseBody(e.target.value)}
              />
            </div>

            <button type="submit" className="wb-submit-btn">
              Add New Timeline Plate
            </button>
          </form>
        )}

        {tab === 'export' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            <p style={{ margin: 0, fontSize: '0.86rem', color: '#c5cfcc' }}>
              Share friend-brainstormed dossiers as JSON, or copy a TypeScript snippet straight into{' '}
              <code>src/data/eras/*.ts</code> before running <code>npm run validate</code>.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              <button
                type="button"
                className="deck-btn is-active"
                onClick={() => {
                  downloadTextFile('dcc-dossier-additions.json', exportAsJson(additions));
                  setStatusMsg('Downloaded dcc-dossier-additions.json.');
                }}
              >
                <Download size={13} /> Export JSON
              </button>
              <button type="button" className="deck-btn" onClick={handleCopyTs}>
                <Copy size={13} /> Copy TS Snippet
              </button>
              <button
                type="button"
                className="deck-btn"
                onClick={() => {
                  onResetAdditions();
                  setStatusMsg('Cleared local Workbench additions.');
                }}
              >
                <RotateCcw size={13} /> Reset Local
              </button>
            </div>

            <div className="wb-field" style={{ marginTop: '0.5rem' }}>
              <label htmlFor="wb-import-json">Import Friend Dossier JSON</label>
              <textarea
                id="wb-import-json"
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder='Paste exported JSON dossier here…'
              />
            </div>
            <button type="button" className="wb-submit-btn" onClick={handleImport}>
              <Upload size={13} style={{ verticalAlign: 'middle', marginRight: '0.4rem' }} />
              Import Dossier JSON
            </button>
          </div>
        )}

        {statusMsg && <div className="wb-status-msg">{statusMsg}</div>}
      </div>
    </div>
  );
};

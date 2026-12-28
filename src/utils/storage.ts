import type { AltFact, TimelineNode, UserArchiveAdditions } from '../types/timeline';

/**
 * ╔══════════════════════════════════════════════════════════════════════════╗
 * ║  LOCAL ARCHIVE STORAGE: src/utils/storage.ts                             ║
 * ║  Saves friend-brainstormed conspiracy theories directly in localStorage  ║
 * ║  so zero backend databases get subpoenaed.                               ║
 * ║                                                                          ║
 * ║  Use `exportAsJson` to swap packs with friends, or `exportAsTypeScript`  ║
 * ║  to paste straight into `src/data/eras/*.ts` and push via Git.           ║
 * ╚══════════════════════════════════════════════════════════════════════════╝
 */

const STORAGE_KEY = 'dcc_complete_history_additions_v1';

export function emptyAdditions(): UserArchiveAdditions {
  return {
    version: 1,
    customNodes: [],
    addedAltFacts: {},
    addedUvNotes: {},
  };
}

export function loadUserAdditions(): UserArchiveAdditions {
  if (typeof window === 'undefined') return emptyAdditions();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyAdditions();
    const parsed = JSON.parse(raw) as Partial<UserArchiveAdditions>;
    if (!parsed || typeof parsed !== 'object') return emptyAdditions();
    return {
      version: 1,
      customNodes: Array.isArray(parsed.customNodes) ? parsed.customNodes : [],
      addedAltFacts:
        parsed.addedAltFacts && typeof parsed.addedAltFacts === 'object'
          ? parsed.addedAltFacts
          : {},
      addedUvNotes:
        parsed.addedUvNotes && typeof parsed.addedUvNotes === 'object'
          ? parsed.addedUvNotes
          : {},
    };
  } catch {
    return emptyAdditions();
  }
}

export function saveUserAdditions(additions: UserArchiveAdditions): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(additions));
  } catch {
    // Quota reached — tell friends to shorten their 12-page Atlantis thesis.
  }
}

export function clearUserAdditions(): UserArchiveAdditions {
  const clean = emptyAdditions();
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(STORAGE_KEY);
  }
  return clean;
}

export function mergeTimelineNodes(
  baseNodes: TimelineNode[],
  additions: UserArchiveAdditions
): TimelineNode[] {
  const merged = baseNodes.map((node) => {
    const extraFacts = additions.addedAltFacts[node.id] ?? [];
    const extraUv = additions.addedUvNotes?.[node.id];
    if (!extraFacts.length && !extraUv) return node;
    return {
      ...node,
      altFacts: [...node.altFacts, ...extraFacts],
      uvMarginNote: extraUv ?? node.uvMarginNote,
    };
  });

  // Append custom nodes directly inside their chosen era block so era headers stay tidy.
  if (additions.customNodes.length === 0) return merged;

  const result: TimelineNode[] = [...merged];
  for (const custom of additions.customNodes) {
    let lastIndexInEra = -1;
    for (let i = 0; i < result.length; i += 1) {
      if (result[i].era === custom.era) lastIndexInEra = i;
    }
    const extraFacts = additions.addedAltFacts[custom.id] ?? [];
    const hydrated: TimelineNode = {
      ...custom,
      userCreated: true,
      altFacts: [...custom.altFacts, ...extraFacts],
    };
    if (lastIndexInEra >= 0) {
      result.splice(lastIndexInEra + 1, 0, hydrated);
    } else {
      result.push(hydrated);
    }
  }
  return result;
}

export function exportAsJson(additions: UserArchiveAdditions): string {
  return JSON.stringify(additions, null, 2);
}

export function exportAsTypeScriptSnippet(additions: UserArchiveAdditions): string {
  const sections: string[] = [
    '// Exported from The Complete & Verified History of Everything — Archivist Workbench',
    '// Paste entries into the matching `src/data/eras/*.ts` array and run `npm run validate`.',
    '',
  ];

  if (additions.customNodes.length > 0) {
    sections.push('// --- NEW TIMELINE NODES ---');
    sections.push(
      `export const FRIEND_CUSTOM_NODES = ${JSON.stringify(additions.customNodes, null, 2)};`
    );
    sections.push('');
  }

  const factEntries = Object.entries(additions.addedAltFacts).filter(
    ([, facts]) => facts.length > 0
  );
  if (factEntries.length > 0) {
    sections.push('// --- ADDITIONAL ALTERNATIVE FACTS BY NODE ID ---');
    sections.push(
      `export const FRIEND_ALT_FACTS = ${JSON.stringify(
        Object.fromEntries(factEntries),
        null,
        2
      )};`
    );
    sections.push('');
  }

  return sections.join('\n');
}

export function importDossierJson(raw: string): {
  ok: true;
  data: UserArchiveAdditions;
  summary: string;
} | {
  ok: false;
  error: string;
} {
  try {
    const parsed = JSON.parse(raw) as Partial<UserArchiveAdditions>;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Dossier JSON must be an object.' };
    }
    const customNodes: TimelineNode[] = Array.isArray(parsed.customNodes)
      ? parsed.customNodes.filter(
          (n): n is TimelineNode =>
            Boolean(n && typeof n.id === 'string' && typeof n.title === 'string' && typeof n.era === 'string')
        )
      : [];
    const addedAltFacts: Record<string, AltFact[]> = {};
    if (parsed.addedAltFacts && typeof parsed.addedAltFacts === 'object') {
      for (const [nodeId, list] of Object.entries(parsed.addedAltFacts)) {
        if (Array.isArray(list)) {
          addedAltFacts[nodeId] = list.filter(
            (f): f is AltFact =>
              Boolean(f && typeof f.id === 'string' && typeof f.title === 'string' && typeof f.body === 'string')
          );
        }
      }
    }
    const data: UserArchiveAdditions = {
      version: 1,
      customNodes,
      addedAltFacts,
      addedUvNotes:
        parsed.addedUvNotes && typeof parsed.addedUvNotes === 'object'
          ? parsed.addedUvNotes
          : {},
    };
    const totalFacts = Object.values(addedAltFacts).reduce((acc, arr) => acc + arr.length, 0);
    return {
      ok: true,
      data,
      summary: `Imported ${customNodes.length} custom event(s) and ${totalFacts} extra note(s).`,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Invalid JSON dossier syntax.',
    };
  }
}

export function downloadTextFile(filename: string, content: string, mime = 'application/json') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

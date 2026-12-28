import type { TimelineNode, EraId } from '../../types/timeline';
import { COSMIC_DAWN_NODES } from './01-cosmic-dawn';
import { PREHISTORY_NODES } from './02-prehistory';
import { ANCIENT_WORLD_NODES } from './03-ancient-world';
import { GLITCH_MEDIEVAL_NODES } from './04-glitch-medieval';
import { ENLIGHTENMENT_NODES } from './05-enlightenment-industry';
import { MODERN_DOSSIER_NODES } from './06-modern-dossier';
import { FUTURE_REBOOT_NODES } from './07-the-future';

/**
 * ╔══════════════════════════════════════════════════════════════════════════╗
 * ║  MASTER CHRONOLOGY INDEX: src/data/eras/index.ts                         ║
 * ║  Concatenates all seven approved epochs into one continuous spine.       ║
 * ║                                                                          ║
 * ║  Want to add a crazy new theory with friends?                            ║
 * ║  Either use the in-app Archivist Workbench (Export → JSON / TS snippet), ║
 * ║  or append an entry directly to the matching era file above and run:     ║
 * ║      npm run validate                                                    ║
 * ║                                                                          ║
 * ║  If `validate` fails, nobody gets promoted out of Drawer B.              ║
 * ╚══════════════════════════════════════════════════════════════════════════╝
 */

export const ALL_TIMELINE_NODES: TimelineNode[] = [
  ...COSMIC_DAWN_NODES,
  ...PREHISTORY_NODES,
  ...ANCIENT_WORLD_NODES,
  ...GLITCH_MEDIEVAL_NODES,
  ...ENLIGHTENMENT_NODES,
  ...MODERN_DOSSIER_NODES,
  ...FUTURE_REBOOT_NODES,
];

export const NODES_BY_ERA: Record<EraId, TimelineNode[]> = {
  'cosmic-dawn': COSMIC_DAWN_NODES,
  prehistory: PREHISTORY_NODES,
  ancient: ANCIENT_WORLD_NODES,
  'glitch-medieval': GLITCH_MEDIEVAL_NODES,
  enlightenment: ENLIGHTENMENT_NODES,
  'modern-dossier': MODERN_DOSSIER_NODES,
  'future-reboot': FUTURE_REBOOT_NODES,
};

export const NODE_BY_ID: Record<string, TimelineNode> = Object.fromEntries(
  ALL_TIMELINE_NODES.map((node) => [node.id, node])
);

export interface CrossEraThread {
  id: string;
  fromId: string;
  toId: string;
  label: string;
  altFactTitle: string;
}

/**
 * Extracts every unique cross-era / cross-node red-string connection across a list of nodes.
 * Note: The thread between `t-zero-big-bang` and `heat-death-reboot` spans roughly 10^100 years,
 * which makes the SVG curve engine sigh quietly every time it recomputes.
 */
export function buildConspiracyThreads(nodes: TimelineNode[]): CrossEraThread[] {
  const validIds = new Set(nodes.map((n) => n.id));
  const seen = new Set<string>();
  const threads: CrossEraThread[] = [];

  for (const node of nodes) {
    for (const fact of node.altFacts) {
      if (!fact.linkedNodeIds?.length) continue;
      for (const targetId of fact.linkedNodeIds) {
        if (!validIds.has(targetId) || targetId === node.id) continue;
        // Deduplicate undirected pairs so each red thread renders cleanly once.
        const [a, b] = [node.id, targetId].sort();
        const key = `${a}::${b}`;
        if (seen.has(key)) continue;
        seen.add(key);
        threads.push({
          id: key,
          fromId: node.id,
          toId: targetId,
          label: fact.threadLabel ?? 'Unexplained Thread',
          altFactTitle: fact.title,
        });
      }
    }
  }

  return threads;
}

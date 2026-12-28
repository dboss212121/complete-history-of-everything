import { ALL_TIMELINE_NODES, buildConspiracyThreads } from '../src/data/eras/index';
import { ERAS } from '../src/data/eras/meta';

/**
 * ╔══════════════════════════════════════════════════════════════════════════╗
 * ║  ARCHIVE VALIDATOR: scripts/validate-data.ts                             ║
 * ║  Run via `npm run validate` after adding new theories with friends.      ║
 * ║  Checks node IDs, hotspot quotas, thread links, and hidden-layer density.║
 * ╚══════════════════════════════════════════════════════════════════════════╝
 */

const errors: string[] = [];

const nodeIds = new Set<string>();
const factIds = new Set<string>();
const eraCounts = new Map<string, number>();

let totalFacts = 0;
let reverseSecrets = 0;
let uvNotes = 0;
let mysteryGlyphs = 0;
let stubbornAnomalies = 0;

for (const node of ALL_TIMELINE_NODES) {
  if (nodeIds.has(node.id)) {
    errors.push(`Duplicate node ID: ${node.id}`);
  }
  nodeIds.add(node.id);
  eraCounts.set(node.era, (eraCounts.get(node.era) ?? 0) + 1);

  if (node.reverseSecret) reverseSecrets += 1;
  if (node.uvMarginNote) uvNotes += 1;

  if (node.altFacts.length < 3) {
    errors.push(`Node "${node.id}" has only ${node.altFacts.length} altFacts (minimum 3).`);
  }

  for (const fact of node.altFacts) {
    totalFacts += 1;
    if (factIds.has(fact.id)) {
      errors.push(`Duplicate altFact ID: ${fact.id}`);
    }
    factIds.add(fact.id);
    if (fact.symbol === 'mystery-glyph') mysteryGlyphs += 1;
    if (fact.isStubbornAnomaly) stubbornAnomalies += 1;
  }
}

// Verify all 7 eras present
for (const era of ERAS) {
  if (!eraCounts.get(era.id)) {
    errors.push(`Era "${era.id}" has 0 nodes.`);
  }
}

// Verify all 5 mega-hotspots have >= 10 altFacts
const requiredHotspots = [
  'dinosaurs',
  'atlantis',
  'ancient-egypt-pyramids',
  'bavarian-illuminati',
  'wwii-occult-tech',
];

for (const id of requiredHotspots) {
  const node = ALL_TIMELINE_NODES.find((n) => n.id === id);
  if (!node) {
    errors.push(`Missing required mega-hotspot: ${id}`);
  } else if (node.altFacts.length < 10) {
    errors.push(`Hotspot "${id}" has only ${node.altFacts.length} altFacts (minimum 10).`);
  }
}

// Verify every linkedNodeId resolves cleanly
for (const node of ALL_TIMELINE_NODES) {
  for (const fact of node.altFacts) {
    for (const target of fact.linkedNodeIds ?? []) {
      if (!nodeIds.has(target)) {
        errors.push(`Broken thread link: ${node.id}/${fact.id} -> "${target}" (does not exist).`);
      }
    }
  }
}

const threads = buildConspiracyThreads(ALL_TIMELINE_NODES);

// Density checks
if (ALL_TIMELINE_NODES.length < 115) {
  errors.push(`Total nodes ${ALL_TIMELINE_NODES.length} is below target 115.`);
}
if (reverseSecrets < 30) {
  errors.push(`Reverse-side secrets ${reverseSecrets} is below target 30.`);
}
if (uvNotes < 40) {
  errors.push(`UV margin notes ${uvNotes} is below target 40.`);
}
if (mysteryGlyphs < 20) {
  errors.push(`Mystery-glyph notes ${mysteryGlyphs} is below target 20.`);
}
if (stubbornAnomalies < 4) {
  errors.push(`Stubborn anomalies ${stubbornAnomalies} is below target 4.`);
}

console.log('=== DCC ARCHIVE INTEGRITY REPORT ===');
console.log(`Total Timeline Nodes : ${ALL_TIMELINE_NODES.length}`);
console.log(`Total AltFacts       : ${totalFacts}`);
console.log(`Conspiracy Threads   : ${threads.length}`);
console.log(`Reverse-Side Secrets : ${reverseSecrets}`);
console.log(`UV Invisible Notes   : ${uvNotes}`);
console.log(`Mystery-Glyph Notes  : ${mysteryGlyphs}`);
console.log(`Stubborn Anomalies   : ${stubbornAnomalies}`);
console.log('--- Per Era ---');
for (const era of ERAS) {
  console.log(`  ${era.roman.padEnd(3)} ${era.shortTitle.padEnd(18)} ${eraCounts.get(era.id) ?? 0} nodes`);
}

if (errors.length > 0) {
  console.error('\nVALIDATION FAILED:');
  for (const err of errors) {
    console.error(`  ✗ ${err}`);
  }
  process.exit(1);
} else {
  console.log('\n✓ Archive passed all integrity checks. Proceed without alerting Gary.');
}

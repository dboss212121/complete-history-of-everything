import { ALL_TIMELINE_NODES, buildConspiracyThreads } from '../src/data/eras/index';
import { ERAS } from '../src/data/eras/meta';
import { ALL_SPLINTER_BRANCHES } from '../src/data/splinters';

/**
 * ╔══════════════════════════════════════════════════════════════════════════╗
 * ║  ARCHIVE VALIDATOR: scripts/validate-data.ts                             ║
 * ║  Run via `npm run validate` after adding new theories with friends.      ║
 * ║  Checks node IDs, hotspot quotas, thread links, splinters, field logs,     ║
 * ║  theoretical theology citations, and hidden-layer density.               ║
 * ╚══════════════════════════════════════════════════════════════════════════╝
 */

const errors: string[] = [];

const nodeIds = new Set<string>();
const factIds = new Set<string>();
const eraCounts = new Map<string, number>();
const seenMotifs = new Map<string, string>();

let totalFacts = 0;
let reverseSecrets = 0;
let uvNotes = 0;
let mysteryGlyphs = 0;
let stubbornAnomalies = 0;
let specimenLogs = 0;
let theologyRefs = 0;

for (const node of ALL_TIMELINE_NODES) {
  if (nodeIds.has(node.id)) {
    errors.push(`Duplicate node ID: ${node.id}`);
  }
  nodeIds.add(node.id);
  eraCounts.set(node.era, (eraCounts.get(node.era) ?? 0) + 1);

  if (node.visualMotif) {
    const prevNode = seenMotifs.get(node.visualMotif);
    if (prevNode) {
      errors.push(`Duplicate visualMotif "${node.visualMotif}" reused on "${prevNode}" and "${node.id}".`);
    } else {
      seenMotifs.set(node.visualMotif, node.id);
    }
  }

  if (node.reverseSecret) {
    reverseSecrets += 1;
    if (node.reverseSecret.specimenLog) specimenLogs += 1;
    if (node.reverseSecret.theologyRef) theologyRefs += 1;
  }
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
    if (fact.specimenLog) specimenLogs += 1;
    if (fact.theologyRef) theologyRefs += 1;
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
  'meltwater-pulse-1b',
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

// Verify Splinter branches
if (ALL_SPLINTER_BRANCHES.length < 7) {
  errors.push(`Splinter branches ${ALL_SPLINTER_BRANCHES.length} is below target 7.`);
}
for (const branch of ALL_SPLINTER_BRANCHES) {
  if (!nodeIds.has(branch.anchorNodeId)) {
    errors.push(`Splinter "${branch.code}" anchors to missing node "${branch.anchorNodeId}".`);
  }
  if (branch.cards.length < 5) {
    errors.push(`Splinter "${branch.code}" has only ${branch.cards.length} cards (minimum 5).`);
  }
  const textlessCount = branch.cards.filter(
    (c) => c.kind === 'pure-symbol' || c.kind === 'artifact-image'
  ).length;
  if (textlessCount < 2) {
    errors.push(`Splinter "${branch.code}" has only ${textlessCount} textless symbol/image cards (minimum 2).`);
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
if (specimenLogs < 18) {
  errors.push(`Standalone field logs ${specimenLogs} is below target 18.`);
}
if (theologyRefs < 12) {
  errors.push(`Theoretical theology refs ${theologyRefs} is below target 12.`);
}
if (seenMotifs.size < 20) {
  errors.push(`Showcase visual cards ${seenMotifs.size} is below target 20.`);
}

console.log('=== DCC ARCHIVE INTEGRITY REPORT (v2) ===');
console.log(`Total Timeline Nodes : ${ALL_TIMELINE_NODES.length}`);
console.log(`Total AltFacts       : ${totalFacts}`);
console.log(`Conspiracy Threads   : ${threads.length}`);
console.log(`Reverse-Side Secrets : ${reverseSecrets}`);
console.log(`UV Invisible Notes   : ${uvNotes}`);
console.log(`Mystery-Glyph Notes  : ${mysteryGlyphs}`);
console.log(`Stubborn Anomalies   : ${stubbornAnomalies}`);
console.log(`Standalone Field Logs  : ${specimenLogs}`);
console.log(`Theoretical DIV-REFs : ${theologyRefs}`);
console.log(`Splinter Branches    : ${ALL_SPLINTER_BRANCHES.length}`);
console.log(`Showcase Visual Cards: ${seenMotifs.size}`);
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
  console.log('\n✓ Archive passed all v2 integrity checks. Proceed without alerting Gary.');
}

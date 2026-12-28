import type { EraMeta, EraId } from '../../types/timeline';

/**
 * ╔══════════════════════════════════════════════════════════════════════════╗
 * ║  ERA REGISTRY: src/data/eras/meta.ts                                     ║
 * ║  Seven approved epochs covering everything from T = 0 to Reboot.         ║
 * ║                                                                          ║
 * ║  Remember: The aesthetic shifts subtly across eras because every century ║
 * ║  was stored on a different archival medium until funding ran out.        ║
 * ╚══════════════════════════════════════════════════════════════════════════╝
 */

export const ERAS: EraMeta[] = [
  {
    id: 'cosmic-dawn',
    roman: 'I',
    title: 'Before & Cosmic Dawn',
    shortTitle: 'Cosmic Dawn',
    dateSpan: 'T = 0 → 3.8 BYA',
    epigraph:
      'In which nothing agrees to stay nothing, carbon becomes suspiciously accommodating, and early chemistry behaves like a rush job.',
    anchorId: 'era-cosmic-dawn',
    divisionCode: 'DIV-I // OBSERVATORY PLATES',
  },
  {
    id: 'prehistory',
    roman: 'II',
    title: 'Prehistory & Megafauna',
    shortTitle: 'Prehistory',
    dateSpan: '3.8 BYA → 12,000 BCE',
    epigraph:
      'Cells organize without consulting anyone, giant reptiles receive an abrupt end-of-service notice, and mammals inherit the lease.',
    anchorId: 'era-prehistory',
    divisionCode: 'DIV-II // NATURAL HISTORY ANNEX',
  },
  {
    id: 'ancient',
    roman: 'III',
    title: 'The Lost & Ancient World',
    shortTitle: 'Ancient World',
    dateSpan: '12,000 BCE → 1 BCE',
    epigraph:
      'Monumental masonry built with astonishing precision, vanished island suburbs, and brass pocket calculators nobody admits leaving behind.',
    anchorId: 'era-ancient',
    divisionCode: 'DIV-III // ARCHIVAL FOLIO',
  },
  {
    id: 'glitch-medieval',
    roman: 'IV',
    title: 'The Glitch & Classical–Medieval',
    shortTitle: 'Glitch & Medieval',
    dateSpan: '0? [ERR] → 1600 CE',
    epigraph:
      'Opens with a minor calendar formatting dispute, skips nearly three debatable centuries, and quietly misplaces an alchemical recipe for saltpeter.',
    anchorId: 'era-glitch-medieval',
    divisionCode: 'DIV-IV // CORRUPTED VELLUM',
  },
  {
    id: 'enlightenment',
    roman: 'V',
    title: 'Enlightenment, Lodges & Industry',
    shortTitle: 'Enlightenment',
    dateSpan: '1600 CE → 1918 CE',
    epigraph:
      'Science blooms, geometric triangles gain alarming influence over city streets, and northern cartographers invent an entire coastline for tax reasons.',
    anchorId: 'era-enlightenment',
    divisionCode: 'DIV-V // ENGRAVED GAZETTE',
  },
  {
    id: 'modern-dossier',
    roman: 'VI',
    title: '20th Century & Modern Dossiers',
    shortTitle: 'Modern Dossier',
    dateSpan: '1918 CE → 2026 CE',
    epigraph:
      'Photocopies multiply, Antarctica acquires an aggressive zoning policy, local wildlife receives firmware updates, and everyone blames a particle ring.',
    anchorId: 'era-modern-dossier',
    divisionCode: 'DIV-VI // MICROFILM VAULT',
  },
  {
    id: 'future-reboot',
    roman: 'VII',
    title: 'The Future & Scheduled Reboot',
    shortTitle: 'Future & Reboot',
    dateSpan: '2027 CE → 10¹⁰⁰ AD',
    epigraph:
      'Leases expire, calendars settle old debts, humanity discovers the reverse side of this very document, and memory is cleared back to T − 0.001.',
    anchorId: 'era-future-reboot',
    divisionCode: 'DIV-VII // FORWARD TELEMETRY',
  },
];

export const ERA_BY_ID: Record<EraId, EraMeta> = Object.fromEntries(
  ERAS.map((era) => [era.id, era])
) as Record<EraId, EraMeta>;

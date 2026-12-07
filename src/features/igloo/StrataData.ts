import { books, certifications, distros, languageCatalog, lessonCount, roadmapCatalog, tracks } from '@/content'
import { ALGORITHMS } from '@/content/algorithms/catalog'
import { repoData } from '@/content/repos'
import { chips, nets, type ChipDef } from '@/features/board/layout'

export interface StratumSubject {
  chip: ChipDef
  summary: string
  prereqs: string[]
  metricLabel: string
}

export interface AtlasRefLink {
  id: string
  code: string
  title: string
  href: string
  meta: string
}

export interface ProcessorLayer {
  index: number
  code: string
  shortLabel: string
  physicalRole: string
  title: string
  thesis: string
  subjects: StratumSubject[]
  atlasLinks: AtlasRefLink[]
}

export interface EngineeringStratum {
  index: number
  code: string
  coords: string
  title: string
  subtitle: string
  description: string
  subjects: StratumSubject[]
}

const coaMods = import.meta.glob<{ coaMeta?: { lessons: number } }>('../coa/index.ts', { eager: true })
const coaLessons = Object.values(coaMods)[0]?.coaMeta?.lessons ?? 0

const visualMods = import.meta.glob('../../visuals/*.tsx')
export const VISUAL_COUNT = Object.keys(visualMods).filter(
  (p) => !p.endsWith('Gallery.tsx') && !p.endsWith('VisualFrame.tsx'),
).length

const SUBJECT_SUMMARIES: Record<string, string> = {
  coa: 'Transistors, gates, pipelined CPUs, virtual memory & syscalls as one machine.',
  languages: `${languageCatalog.length} programming languages with staged curricula & idioms.`,
  linux: `Shell, permissions, systemd, networking & ${distros.length} distro guides.`,
  hardware: 'Digital electronics, microcontrollers, I2C/SPI/UART buses & PCB design.',
  dsa: `Core data structures, proofs & ${ALGORITHMS.length} animated algorithms in 6 languages.`,
  frontend: 'DOM rendering, CSS architecture, TypeScript, a11y & browser performance.',
  backend: 'HTTP lifecycles, databases, indexing, caching, queues & reliability.',
  git: 'Three trees, commit DAGs, rebasing, bisecting & clean workflows.',
  'embedded-iot': 'Bare-metal firmware, interrupts, RTOS scheduling & edge sensors.',
  'os-internals': 'Kernel syscalls, schedulers, page tables, VFS inodes & IPC.',
  'data-science': 'Statistical inference, linear algebra, pipelines & visualization.',
  cloud: 'VPC networking, IAM, storage, serverless & multi-region resilience.',
  devops: 'Containers, Kubernetes, CI/CD, IaC & production observability.',
  cybersecurity: 'Threat modeling, TLS cryptography, network defense & hardening.',
  'machine-learning': 'Gradient descent, neural nets, attention & production MLOps.',
  roadmaps: `${roadmapCatalog.length} dependency-mapped engineering roadmaps across every track.`,
}

const byChipId = new Map(chips.map((c) => [c.id, c]))

function prereqsFor(id: string): string[] {
  return nets
    .filter(([, to]) => to === id)
    .map(([from]) => (from === 'J1' ? 'J1 Entry' : (byChipId.get(from)?.ref ?? from)))
}

export function computeChipTotals(): Record<string, number> {
  const trackTotal = (id: string) => {
    const t = tracks.find((x) => x.id === id)
    return t ? lessonCount(t.stages) : 0
  }
  const rmTotal = (pred: (id: string) => boolean) =>
    roadmapCatalog.filter((r) => pred(r.id)).reduce((n, r) => n + r.nodeCount, 0)

  const totals: Record<string, number> = {
    coa: coaLessons,
    languages: languageCatalog.reduce((n, l) => n + l.lessonCount, 0),
    linux: trackTotal('linux') + distros.reduce((n, d) => n + lessonCount([d.install, ...d.mastery]), 0),
    hardware: trackTotal('hardware'),
    dsa: trackTotal('dsa'),
    git: trackTotal('git'),
    roadmaps: rmTotal(() => true),
    cybersecurity: rmTotal((id) => id.startsWith('cybersecurity-')),
    'machine-learning': rmTotal((id) => ['machine-learning', 'ai-engineering', 'mlops'].includes(id)),
  }
  for (const c of chips) {
    if (!(c.id in totals)) totals[c.id] = rmTotal((id) => id === c.id)
  }
  return totals
}

function buildSubject(id: string, totals: Record<string, number>): StratumSubject {
  const chip = byChipId.get(id)!
  const count = totals[id] ?? 0
  const metricLabel =
    id === 'dsa'
      ? `${ALGORITHMS.length} algos · ${count} lessons`
      : id === 'languages'
        ? `${languageCatalog.length} langs · ${count} lessons`
        : id === 'roadmaps'
          ? `${roadmapCatalog.length} roadmaps · ${count} nodes`
          : `${count} units`
  return {
    chip,
    summary: SUBJECT_SUMMARIES[id] ?? chip.title,
    prereqs: prereqsFor(id),
    metricLabel,
  }
}

export const REFERENCE_ATLAS_LINKS: AtlasRefLink[] = [
  { id: 'stacks', code: 'REF.01', title: 'Tech Stack Atlas', href: '/stacks', meta: '36 production stacks & decision wizard' },
  { id: 'repos', code: 'REF.02', title: 'Repositories', href: '/repos', meta: `${repoData.repos.length} verified GitHub repos` },
  { id: 'algorithms', code: 'REF.03', title: 'Algorithm Atlas', href: '/dsa/algorithms', meta: `${ALGORITHMS.length} animated tracers · 6 langs` },
  { id: 'dsa-hub', code: 'REF.04', title: 'DSA Practice Hub', href: '/dsa/practice', meta: '60-day plan, Race & Pathfinding labs' },
  { id: 'coa-lab', code: 'REF.05', title: 'Hardware Lab', href: '/coa/lab', meta: 'ALU, Cache, IEEE-754, TLB & Pipeline' },
  { id: 'library', code: 'REF.06', title: 'Library', href: '/library', meta: `${books.length} foundational books` },
  { id: 'certifications', code: 'REF.07', title: 'Certifications', href: '/certifications', meta: `${certifications.length} technical credentials` },
  { id: 'projects', code: 'REF.08', title: 'Projects', href: '/projects', meta: 'Hands-on engineering build briefs' },
  { id: 'visuals', code: 'REF.09', title: 'Visual Lab', href: '/lab/visuals', meta: `${VISUAL_COUNT} interactive CS instruments` },
]

const atlasById = new Map(REFERENCE_ATLAS_LINKS.map((r) => [r.id, r]))

/**
 * Option 03: 5 physical silicon processor layers (L0 Package Substrate -> L4 Tensor Array & IHS).
 * Preserves 100% of all 16 chips (U1..U16) and all 6 Reference Atlas sections (REF.01..REF.06).
 */
export function buildProcessorLayers(): {
  layers: ProcessorLayer[]
  totals: Record<string, number>
  atlasCounts: {
    subjects: number
    algorithms: number
    repos: number
    visuals: number
    languages: number
    roadmaps: number
    books: number
    certifications: number
  }
} {
  const totals = computeChipTotals()

  const layers: ProcessorLayer[] = [
    {
      index: 0,
      code: 'L0 // PACKAGE SUBSTRATE',
      shortLabel: 'Substrate',
      physicalRole: 'BGA Carrier & J1 Power Plane',
      title: 'Silicon & Machine',
      thesis: 'Everything begins at J1 — electrons, logic gates, Linux kernels, and bare-metal hardware.',
      subjects: ['coa', 'hardware', 'linux', 'embedded-iot'].map((id) => buildSubject(id, totals)),
      atlasLinks: [atlasById.get('library')!],
    },
    {
      index: 1,
      code: 'L1 // SILICON INTERPOSER',
      shortLabel: 'Interposer',
      physicalRole: 'Through-Silicon Vias & System Bus',
      title: 'Languages & System Core',
      thesis: 'High-speed copper routing bridges hardware to expressive languages, OS internals, and Git DAGs.',
      subjects: ['languages', 'os-internals', 'git'].map((id) => buildSubject(id, totals)),
      atlasLinks: [atlasById.get('repos')!],
    },
    {
      index: 2,
      code: 'L2 // EXECUTION CORE DIE',
      shortLabel: 'Core Die',
      physicalRole: 'Multi-Core ALU, Cache & Compute',
      title: 'Algorithms & Interfaces',
      thesis: 'Where computation turns visible: 77 animated algorithms, numerical data science, and frontend craft.',
      subjects: ['dsa', 'data-science', 'frontend'].map((id) => buildSubject(id, totals)),
      atlasLinks: [atlasById.get('algorithms')!, atlasById.get('visuals')!],
    },
    {
      index: 3,
      code: 'L3 // I/O FABRIC MESH',
      shortLabel: 'I/O Fabric',
      physicalRole: 'Optical Waveguides & Cloud Bus',
      title: 'Systems, Cloud & Defense',
      thesis: 'Scale single-machine programs into resilient backends, cloud infrastructure, DevOps, and security.',
      subjects: ['backend', 'cloud', 'devops', 'cybersecurity'].map((id) => buildSubject(id, totals)),
      atlasLinks: [atlasById.get('stacks')!, atlasById.get('certifications')!],
    },
    {
      index: 4,
      code: 'L4 // TENSOR ARRAY & IHS',
      shortLabel: 'Tensor & IHS',
      physicalRole: 'Systolic AI Matrix & Cutaway Lid',
      title: 'Intelligence & Full Atlas',
      thesis: 'Top-of-stack neural architectures, production MLOps, and all 27 dependency-mapped roadmaps.',
      subjects: ['machine-learning', 'roadmaps'].map((id) => buildSubject(id, totals)),
      atlasLinks: [atlasById.get('projects')!],
    },
  ]

  return {
    layers,
    totals,
    atlasCounts: {
      subjects: chips.length,
      algorithms: ALGORITHMS.length,
      repos: repoData.repos.length,
      visuals: VISUAL_COUNT,
      languages: languageCatalog.length,
      roadmaps: roadmapCatalog.length,
      books: books.length,
      certifications: certifications.length,
    },
  }
}

export function buildEngineeringStrata() {
  const { layers, totals, atlasCounts } = buildProcessorLayers()
  const strata: EngineeringStratum[] = layers.map((l) => ({
    index: l.index + 1,
    code: l.code,
    coords: l.physicalRole,
    title: l.title,
    subtitle: l.thesis,
    description: l.thesis,
    subjects: l.subjects,
  }))
  return { strata, totals, atlasCounts }
}

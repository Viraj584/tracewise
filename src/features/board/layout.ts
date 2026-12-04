/** Board geometry: chip placement and nets. viewBox is 1280 × 900. */

export type ChipKind = 'qfp' | 'soic'

export interface ChipDef {
  id: string
  ref: string // reference designator, printed in silkscreen
  title: string
  href: string
  x: number
  y: number
  w: number
  h: number
  kind: ChipKind
  /** progress key prefixes counted toward this chip */
  prefixes: string[]
  /** short datasheet description for hover telemetry */
  note: string
}

export const BOARD = { w: 1280, h: 900 }

export const POWER = { x: 24, y: 430 } // J1 barrel jack centre

export const chips: ChipDef[] = [
  // column A: the three foundations
  { id: 'coa', ref: 'U1', title: 'Architecture', href: '/coa', x: 150, y: 96, w: 230, h: 160, kind: 'qfp', prefixes: ['coa:'], note: '10 chapters, 3D machine scenes, hardware labs' },
  { id: 'languages', ref: 'U2', title: 'Languages', href: '/languages', x: 150, y: 350, w: 230, h: 170, kind: 'qfp', prefixes: ['lang:'], note: '56 languages from first program to internals' },
  { id: 'linux', ref: 'U3', title: 'Linux', href: '/linux', x: 150, y: 612, w: 230, h: 160, kind: 'qfp', prefixes: ['track:linux:', 'distro:'], note: 'Linux mastery track + 22 distro guides' },
  // column B
  { id: 'hardware', ref: 'U4', title: 'Hardware', href: '/hardware', x: 500, y: 60, w: 176, h: 118, kind: 'qfp', prefixes: ['track:hardware:'], note: 'Circuits, MCUs, sensors, PCB design & BOMs' },
  { id: 'dsa', ref: 'U5', title: 'Algorithms', href: '/dsa', x: 500, y: 236, w: 176, h: 104, kind: 'qfp', prefixes: ['track:dsa:', 'algo:'], note: 'DSA curriculum + 77 animated algorithm tracers' },
  { id: 'frontend', ref: 'U6', title: 'Frontend', href: '/roadmaps/frontend', x: 500, y: 400, w: 176, h: 76, kind: 'soic', prefixes: ['roadmap:frontend:'], note: 'HTML, CSS, JS, frameworks, performance & a11y' },
  { id: 'backend', ref: 'U7', title: 'Backend', href: '/roadmaps/backend', x: 500, y: 520, w: 176, h: 76, kind: 'soic', prefixes: ['roadmap:backend:'], note: 'APIs, databases, caching, queues & reliability' },
  { id: 'git', ref: 'U8', title: 'Git', href: '/git', x: 500, y: 662, w: 176, h: 108, kind: 'qfp', prefixes: ['track:git:'], note: 'DAG internals, rebasing & team workflows' },
  // column C: roadmaps
  { id: 'embedded-iot', ref: 'U9', title: 'Embedded', href: '/roadmaps/embedded-iot', x: 800, y: 60, w: 176, h: 76, kind: 'soic', prefixes: ['roadmap:embedded-iot:'], note: 'Bare-metal C/Rust, RTOS, SPI/I2C & firmware' },
  { id: 'os-internals', ref: 'U10', title: 'OS internals', href: '/roadmaps/os-internals', x: 800, y: 184, w: 176, h: 76, kind: 'soic', prefixes: ['roadmap:os-internals:'], note: 'Scheduling, virtual memory, filesystems & kernels' },
  { id: 'data-science', ref: 'U11', title: 'Data science', href: '/roadmaps/data-science', x: 800, y: 330, w: 176, h: 76, kind: 'soic', prefixes: ['roadmap:data-science:'], note: 'Statistics, SQL, Python analytics & modelling' },
  { id: 'cloud', ref: 'U12', title: 'Cloud', href: '/roadmaps/cloud', x: 800, y: 458, w: 176, h: 76, kind: 'soic', prefixes: ['roadmap:cloud:'], note: 'IAM, VPCs, compute, serverless & FinOps' },
  { id: 'devops', ref: 'U13', title: 'DevOps', href: '/roadmaps/devops', x: 800, y: 586, w: 176, h: 76, kind: 'soic', prefixes: ['roadmap:devops:'], note: 'Containers, CI/CD, Terraform & Kubernetes' },
  { id: 'cybersecurity', ref: 'U14', title: 'Security', href: '/roadmaps/cybersecurity-defensive', x: 800, y: 706, w: 176, h: 76, kind: 'soic', prefixes: ['roadmap:cybersecurity-'], note: 'Defensive & offensive security engineering' },
  // column D
  { id: 'machine-learning', ref: 'U15', title: 'Machine learning', href: '/roadmaps/machine-learning', x: 1060, y: 300, w: 176, h: 76, kind: 'soic', prefixes: ['roadmap:machine-learning:', 'roadmap:ai-engineering:', 'roadmap:mlops:'], note: 'ML, AI engineering & production MLOps' },
  { id: 'roadmaps', ref: 'U16', title: 'All roadmaps', href: '/roadmaps', x: 1060, y: 470, w: 176, h: 120, kind: 'qfp', prefixes: ['roadmap:'], note: 'All 27 career & specialist skill graphs' },
]

/** Nets: [from, to]. 'J1' is the power jack. Direction = learning order. */
export const nets: [string, string, number?][] = [
  ['J1', 'coa'],
  ['J1', 'languages'],
  ['J1', 'linux'],
  ['coa', 'hardware'],
  ['coa', 'dsa'],
  ['hardware', 'embedded-iot'],
  ['coa', 'os-internals', 207],
  ['languages', 'frontend'],
  ['languages', 'backend'],
  ['languages', 'data-science', 370],
  ['linux', 'git'],
  ['linux', 'devops', 629],
  ['linux', 'cybersecurity', 806],
  ['backend', 'cloud'],
  ['git', 'devops'],
  ['data-science', 'machine-learning'],
  ['cloud', 'roadmaps'],
  ['devops', 'roadmaps'],
]

/** Gold-finger edge connector along the bottom edge (5 PCIe-style edge banks). */
export const fingers = [
  { id: 'library', ref: 'J2', title: 'Library', href: '/library', x: 130, w: 184 },
  { id: 'certifications', ref: 'J3', title: 'Certifications', href: '/certifications', x: 336, w: 184 },
  { id: 'projects', ref: 'J4', title: 'Projects', href: '/projects', x: 542, w: 184 },
  { id: 'repos', ref: 'J5', title: 'Repositories', href: '/repos', x: 748, w: 184 },
  { id: 'visuals', ref: 'J6', title: 'Visual Lab', href: '/lab/visuals', x: 954, w: 184 },
]

type Pt = { x: number; y: number }

/** Route a trace from a (exits right) to b (enters left) using only 0° and 45° segments. */
export function route45(a: Pt, b: Pt, stub = 18): string {
  const x0 = a.x + stub
  const x1 = b.x - stub
  const dy = b.y - a.y
  const ady = Math.abs(dy)
  const sy = Math.sign(dy)
  const run = x1 - x0
  const pts: Pt[] = [a, { x: x0, y: a.y }]
  if (ady === 0) {
    // straight
  } else if (run >= ady) {
    const h = (run - ady) / 2
    pts.push({ x: x0 + h, y: a.y }, { x: x0 + h + ady, y: b.y })
  } else {
    const d = Math.max(run, 0) / 2
    pts.push({ x: x0 + d, y: a.y + sy * d }, { x: x0 + d, y: b.y - sy * d })
  }
  pts.push({ x: x1, y: b.y }, b)
  return pts.map((p, i) => `${i ? 'L' : 'M'}${round(p.x)} ${round(p.y)}`).join(' ')
}

const round = (n: number) => Math.round(n * 10) / 10

export interface Trace {
  from: string
  to: string
  d: string
  depth: number
}

export function computeTraces(): Trace[] {
  const byId = new Map(chips.map((c) => [c.id, c]))
  const outCount = new Map<string, number>()
  const inCount = new Map<string, number>()
  for (const [f, t] of nets) {
    outCount.set(f, (outCount.get(f) ?? 0) + 1)
    inCount.set(t, (inCount.get(t) ?? 0) + 1)
  }
  const inIdx = new Map<string, number>()

  // depth via BFS from J1
  const depth = new Map<string, number>([['J1', 0]])
  const queue = ['J1']
  while (queue.length) {
    const n = queue.shift()!
    for (const [f, t] of nets)
      if (f === n && !depth.has(t)) {
        depth.set(t, depth.get(n)! + 1)
        queue.push(t)
      }
  }

  // assign each source's output pins in order of where the net is heading, so traces never cross at the source
  const targetY = (t: string, channel?: number) => {
    if (channel !== undefined) return channel
    const c = byId.get(t)!
    return c.y + c.h / 2
  }
  const outOrder = new Map<string, number>()
  for (const src of new Set(nets.map((n) => n[0]))) {
    nets
      .filter((n) => n[0] === src)
      .sort((a, b) => targetY(a[1], a[2]) - targetY(b[1], b[2]))
      .forEach((n, i) => outOrder.set(`${n[0]}>${n[1]}`, i))
  }
  return nets.map(([f, t, channel]) => {
    const oi = outOrder.get(`${f}>${t}`) ?? 0
    const ii = inIdx.get(t) ?? 0
    inIdx.set(t, ii + 1)
    const to = byId.get(t)!
    const toPt = { x: to.x, y: to.y + (to.h * (ii + 1)) / ((inCount.get(t) ?? 1) + 1) }
    let fromPt: Pt
    if (f === 'J1') {
      const spread = 18
      fromPt = { x: POWER.x + 34, y: POWER.y + (oi - 1) * spread }
    } else {
      const fc = byId.get(f)!
      fromPt = { x: fc.x + fc.w, y: fc.y + (fc.h * (oi + 1)) / ((outCount.get(f) ?? 1) + 1) }
    }
    let d: string
    if (channel !== undefined) {
      // cross the middle column through the gap at y = channel
      const gx0 = 500 - 34
      const gx1 = 500 + 176 + 34
      d = route45(fromPt, { x: gx0, y: channel }, 18) + ' ' + `L${gx1} ${channel}` + ' ' + route45({ x: gx1, y: channel }, toPt, 18).replace(/^M[^L]+/, '')
    } else d = route45(fromPt, toPt)
    return { from: f, to: t, d, depth: depth.get(f) ?? 0 }
  })
}

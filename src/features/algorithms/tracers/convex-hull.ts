import { recorder, type ArrayLayer, type GraphEdge, type GraphLayer, type Tone, type Tracer } from '../trace'

interface Pt {
  id: string
  mx: number
  my: number
}

const cross = (o: Pt, a: Pt, b: Pt) => (a.mx - o.mx) * (b.my - o.my) - (a.my - o.my) * (b.mx - o.mx)

export const trace: Tracer = () => {
  // Math coordinates (mx right, my up) mapped to SVG (x = mx, y = 100 - my)
  const pts: Pt[] = [
    { id: 'A', mx: 12, my: 46 },
    { id: 'B', mx: 26, my: 20 },
    { id: 'C', mx: 34, my: 78 },
    { id: 'D', mx: 46, my: 44 },
    { id: 'E', mx: 58, my: 16 },
    { id: 'F', mx: 66, my: 62 },
    { id: 'G', mx: 76, my: 84 },
    { id: 'H', mx: 88, my: 42 },
  ]
  const sorted = [...pts].sort((p, q) => p.mx - q.mx || p.my - q.my)
  const nodes = sorted.map((p) => ({ id: p.id, x: p.mx, y: 100 - p.my, label: p.id }))
  const { frames, rec } = recorder()

  const buildGraph = (
    lower: Pt[],
    upper: Pt[],
    opts: {
      nodeTones?: Record<string, Tone>
      extraEdges?: { from: string; to: string; tone: Tone }[]
      lowerTone?: Tone
      upperTone?: Tone
    } = {},
  ): GraphLayer => {
    const edgeMap = new Map<string, GraphEdge>()
    const edgeTones: Record<string, Tone> = {}
    const addEdge = (from: string, to: string, tone: Tone) => {
      const k = `${from}-${to}`
      edgeMap.set(k, { from, to, directed: true })
      edgeTones[k] = tone
    }

    for (let i = 0; i + 1 < lower.length; i++) {
      addEdge(lower[i].id, lower[i + 1].id, opts.lowerTone ?? 'visited')
    }
    for (let i = 0; i + 1 < upper.length; i++) {
      addEdge(upper[i].id, upper[i + 1].id, opts.upperTone ?? 'active')
    }
    for (const e of opts.extraEdges ?? []) {
      addEdge(e.from, e.to, e.tone)
    }

    const baseNodeTones: Record<string, Tone> = {}
    for (const p of lower) baseNodeTones[p.id] = 'visited'
    for (const p of upper) baseNodeTones[p.id] = 'frontier'

    return {
      label: '2D plane (Andrew’s monotone chain)',
      nodes,
      edges: [...edgeMap.values()],
      nodeTones: { ...baseNodeTones, ...opts.nodeTones },
      edgeTones,
    }
  }

  const stackLayer = (label: string, stack: Pt[], tone: Tone = 'frontier'): ArrayLayer => ({
    label,
    values: stack.length ? stack.map((p) => p.id) : ['∅'],
    tones: stack.length ? Object.fromEntries(stack.map((_, i) => [i, tone])) : { 0: 'muted' },
  })

  rec({
    note: `Sort the ${sorted.length} points by x (then y): ${sorted.map((p) => p.id).join(', ')}. We sweep left-to-right for the lower hull, then right-to-left for the upper hull, popping whenever three points make a right turn.`,
    line: 0,
    graph: buildGraph([], []),
    arrays: [{ label: 'sorted', values: sorted.map((p) => p.id), tones: Object.fromEntries(sorted.map((_, i) => [i, 'frontier' as Tone])) }],
    vars: { phase: 'sort', points: sorted.length },
  })

  // Phase 1: Lower hull
  const lower: Pt[] = []
  for (const p of sorted) {
    while (lower.length >= 2) {
      const o = lower[lower.length - 2]
      const a = lower[lower.length - 1]
      const c = cross(o, a, p)
      if (c <= 0) {
        rec({
          note: `Lower hull at ${p.id}: (${o.id} → ${a.id} → ${p.id}) has cross product ${c} ≤ 0 (right turn), so ${a.id} bends inward — pop ${a.id}.`,
          line: 4,
          graph: buildGraph(lower, [], {
            nodeTones: { [o.id]: 'compare', [a.id]: 'swap', [p.id]: 'active' },
            extraEdges: [{ from: a.id, to: p.id, tone: 'swap' }],
            lowerTone: 'frontier',
          }),
          arrays: [stackLayer('lower', lower)],
          vars: { phase: 'lower', at: p.id, popped: a.id, cross: c },
        })
        lower.pop()
      } else {
        break
      }
    }
    const prev = lower.at(-1)
    const prev2 = lower.length >= 2 ? lower[lower.length - 2] : null
    const cVal = prev2 && prev ? cross(prev2, prev, p) : null
    lower.push(p)
    rec({
      note: cVal !== null
        ? `Lower hull at ${p.id}: (${prev2!.id} → ${prev!.id} → ${p.id}) has cross product +${cVal} > 0 (left turn), so push ${p.id}.`
        : `Push ${p.id} onto the lower hull stack.`,
      line: 5,
      graph: buildGraph(lower, [], {
        nodeTones: { [p.id]: 'active' },
        lowerTone: 'frontier',
      }),
      arrays: [stackLayer('lower', lower)],
      vars: { phase: 'lower', pushed: p.id, ...(cVal !== null ? { cross: cVal } : {}) },
    })
  }

  rec({
    note: `Lower hull complete: ${lower.map((p) => p.id).join(' → ')}. Now sweep right-to-left from ${sorted.at(-1)!.id} back to ${sorted[0].id} to build the upper hull.`,
    line: 6,
    graph: buildGraph(lower, [], { lowerTone: 'done' }),
    arrays: [stackLayer('lower', lower, 'done')],
    vars: { phase: 'upper', lower: lower.map((p) => p.id).join('→') },
  })

  // Phase 2: Upper hull
  const upper: Pt[] = []
  for (let i = sorted.length - 1; i >= 0; i--) {
    const p = sorted[i]
    while (upper.length >= 2) {
      const o = upper[upper.length - 2]
      const a = upper[upper.length - 1]
      const c = cross(o, a, p)
      if (c <= 0) {
        rec({
          note: `Upper hull at ${p.id}: (${o.id} → ${a.id} → ${p.id}) has cross product ${c} ≤ 0 (right turn), so ${a.id} lies inside — pop ${a.id}.`,
          line: 9,
          graph: buildGraph(lower, upper, {
            nodeTones: { [o.id]: 'compare', [a.id]: 'swap', [p.id]: 'active' },
            extraEdges: [{ from: a.id, to: p.id, tone: 'swap' }],
            lowerTone: 'done',
            upperTone: 'frontier',
          }),
          arrays: [stackLayer('lower', lower, 'done'), stackLayer('upper', upper)],
          vars: { phase: 'upper', at: p.id, popped: a.id, cross: c },
        })
        upper.pop()
      } else {
        break
      }
    }
    const prev = upper.at(-1)
    const prev2 = upper.length >= 2 ? upper[upper.length - 2] : null
    const cVal = prev2 && prev ? cross(prev2, prev, p) : null
    upper.push(p)
    rec({
      note: cVal !== null
        ? `Upper hull at ${p.id}: (${prev2!.id} → ${prev!.id} → ${p.id}) has cross product +${cVal} > 0 (left turn), so push ${p.id}.`
        : `Push ${p.id} onto the upper hull stack.`,
      line: 10,
      graph: buildGraph(lower, upper, {
        nodeTones: { [p.id]: 'active' },
        lowerTone: 'done',
        upperTone: 'frontier',
      }),
      arrays: [stackLayer('lower', lower, 'done'), stackLayer('upper', upper)],
      vars: { phase: 'upper', pushed: p.id, ...(cVal !== null ? { cross: cVal } : {}) },
    })
  }

  const hull = [...lower.slice(0, -1), ...upper.slice(0, -1)]
  const hullSet = new Set(hull.map((p) => p.id))
  const finalNodeTones: Record<string, Tone> = {}
  for (const p of sorted) finalNodeTones[p.id] = hullSet.has(p.id) ? 'found' : 'muted'

  rec({
    note: `Done: combining lower and upper hulls gives the ${hull.length}-vertex convex hull ${hull.map((p) => p.id).join(' → ')} → ${hull[0].id}, enclosing interior points ${sorted.filter((p) => !hullSet.has(p.id)).map((p) => p.id).join(' and ')}.`,
    line: 11,
    graph: buildGraph(lower, upper, {
      nodeTones: finalNodeTones,
      lowerTone: 'found',
      upperTone: 'found',
    }),
    arrays: [stackLayer('hull', hull, 'found')],
    vars: { hullVertices: hull.length, hull: hull.map((p) => p.id).join('→') },
  })

  return {
    input: `${sorted.length} points in the 2D plane (A through H)`,
    pseudo: [
      'sort points by (x, y)',
      'lower ← []',
      'for p in points left → right:',
      '  while |lower| ≥ 2 and cross(lower[−2], lower[−1], p) ≤ 0:',
      '    lower.pop()',
      '  lower.push(p)',
      'upper ← []',
      'for p in points right → left:',
      '  while |upper| ≥ 2 and cross(upper[−2], upper[−1], p) ≤ 0:',
      '    upper.pop()',
      '  upper.push(p)',
      'return lower[0..−2] + upper[0..−2]',
    ],
    frames,
  }
}

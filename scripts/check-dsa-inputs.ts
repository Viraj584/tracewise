// Run with node --import=tsx scripts/check-dsa-inputs.ts
import assert from 'node:assert/strict'
import { ALGORITHMS } from '../src/content/algorithms/catalog.ts'
import { ALGO_INPUT_CONFIG, sanitizeArray } from '../src/features/algorithms/custom-inputs.ts'
import type { Frame, Trace, Tracer } from '../src/features/algorithms/trace.ts'

// Supplement check-tracers.ts with bounds that affect the spatial layout and user inputs.
function checkFrames(id: string, trace: Trace) {
  assert(trace.frames.length > 0 && trace.frames.length <= 400, id)
  for (const [i, frame] of trace.frames.entries()) {
    const at = `${id} frame ${i}`
    assert(!/\b(?:NaN|undefined|Infinity)\b/.test(frame.note), at)
    assert(frame.line === undefined || trace.pseudo[frame.line]?.trim(), at)
    for (const value of Object.values(frame.vars ?? {})) assert(typeof value !== 'number' || Number.isFinite(value), at)
    for (const a of frame.arrays ?? []) {
      const n = a.values.length
      if (a.ids) assert(a.ids.length === n && new Set(a.ids).size === n, at)
      if (a.indexLabels) assert.equal(a.indexLabels.length, n, at)
      for (const key of Object.keys(a.tones ?? {})) assert(+key >= 0 && +key < n, at)
      for (const [name, p] of Object.entries(a.pointers ?? {})) {
        assert(Number.isInteger(p) && p >= 0 && p <= n, at) // Exclusive bounds may point past the final cell.
        if (id === 'binary-search' || (id === 'kadane' && name === 'i')) assert.equal(frame.vars?.[name], p, at)
      }
      for (const r of a.ranges ?? []) assert(r.from >= 0 && r.from <= r.to && r.to < n, at)
    }
    if (frame.graph) {
      const ids = new Set(frame.graph.nodes.map(node => node.id))
      assert.equal(ids.size, frame.graph.nodes.length, at)
      for (const edge of frame.graph.edges) assert(ids.has(edge.from) && ids.has(edge.to), at)
    }
    const grid = frame.grid
    if (grid) {
      for (const row of grid.cells) assert.equal(row.length, grid.cells[0].length, at)
      for (const arrow of grid.arrows ?? []) {
        for (const [r, c] of [arrow.from, arrow.to]) assert(grid.cells[r]?.[c] !== undefined, at)
      }
    }
  }
}

function checkResult(id: string, last: Frame, a: number[], target: number) {
  const at = `${id} [${a}] target ${target}`
  const vars = last.vars ?? {}
  const row = (label: string) => last.arrays?.find(layer => layer.label === label)?.values
  if (id.endsWith('-sort')) {
    const output = row(id === 'counting-sort' ? 'out' : 'a')
    assert.deepEqual(output?.map(Number), [...a].sort((x, y) => x - y), at)
  } else if (id === 'binary-search') {
    assert.equal(vars.lo, a.filter(x => x < target).length, at)
    assert.equal(vars.found, a.includes(target), at)
  } else if (id === 'linear-search') {
    assert.equal(vars.result, a.indexOf(target), at)
  } else if (id === 'two-pointers') {
    const pair = a.some((x, i) => a.slice(i + 1).includes(target - x))
    assert.equal(vars.found !== false, pair, at)
    if (pair) assert(+vars.l < +vars.r && a[+vars.l] + a[+vars.r] === target, at)
  } else if (id === 'monotonic-stack') {
    assert.deepEqual(row('next'), a.map((x, i) => a.slice(i + 1).find(y => y > x) ?? -1), at)
  } else if (id === 'lis') {
    const lengths: number[] = []
    for (const x of a) lengths.push(1 + Math.max(0, ...lengths.filter((_, j) => a[j] < x)))
    const selected = a.filter((_, j) => last.arrays?.[0].tones?.[j] === 'found')
    assert.equal(vars.answer, Math.max(...lengths), at)
    assert.equal(selected.length, vars.answer, at)
    assert(selected.every((x, i) => !i || x > selected[i - 1]), at)
  } else {
    const sum = (values: number[]) => values.reduce((x, y) => x + y, 0)
    if (id === 'prefix-sums') return assert.deepEqual(row('pref'), [0, ...a.map((_, i) => sum(a.slice(0, i + 1)))], at)
    const windows = a.flatMap((_, i) => a.slice(i).map((_, j) => a.slice(i, i + j + 1)))
    if (id === 'kadane') return assert.equal(vars.best, Math.max(...windows.map(sum)), at)
    assert.equal(id, 'sliding-window', at)
    const lengths = windows.filter(w => sum(w) >= target).map(w => w.length)
    assert.equal(vars.answer, lengths.length ? Math.min(...lengths) : 0, at)
    assert.equal(vars.found, lengths.length > 0, at)
  }
}

let defaults = 0
let custom = 0
for (const { id } of ALGORITHMS) {
  const { trace }: { trace: Tracer } = await import(`../src/features/algorithms/tracers/${id}.ts`)
  const sample = trace()
  checkFrames(id, sample)
  defaults += sample.frames.length
  const config = ALGO_INPUT_CONFIG[id]
  if (!config) continue
  const { defaultArray, defaultTarget, minLen = 3, maxLen = 10, minVal = -99, maxVal = 99 } = config
  assert.deepEqual(trace({ array: defaultArray, target: defaultTarget }), sample, id)
  assert.deepEqual(sanitizeArray([NaN, Infinity], defaultArray, config), defaultArray, id)
  const inputs = config.presets.map(p => p.input)
  // Deterministic cases exercise ties, extremes, zero and unreachable targets.
  for (const target of [-1, 0, minVal, maxVal, maxVal * maxLen + 1]) {
    inputs.push({ array: Array(maxLen).fill(minVal), target })
    inputs.push({ array: Array(minLen).fill(maxVal), target })
    inputs.push({ array: Array.from({ length: maxLen }, (_, i) => i % 2 ? minVal : maxVal), target })
  }
  for (const input of inputs) {
    const array = sanitizeArray(input.array, defaultArray, config)
    const target = input.target ?? defaultTarget ?? 0
    const t = trace({ array, target })
    checkFrames(id, t)
    checkResult(id, t.frames.at(-1)!, array, target)
    custom++
  }
}
console.log(`Passed ${ALGORITHMS.length} tracers, ${defaults} default frames and ${custom} custom cases.`)

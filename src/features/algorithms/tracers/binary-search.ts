import { recorder, type Tone, type Tracer } from '../trace'

export const trace: Tracer = (input) => {
  const a = input?.array?.length ? [...input.array].sort((x, y) => x - y) : [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]
  const target = input?.target ?? 23
  const { frames, rec } = recorder()
  let lo = 0
  let hi = a.length
  let probes = 0

  // hi is the first known candidate, or the gap after the array. Only [lo, hi) still needs testing.
  function layer(mid?: number) {
    const tones: Record<number, Tone> = {}
    for (let i = 0; i < a.length; i++) {
      if (i < lo || i > hi) tones[i] = 'muted'
      else if (i === hi) tones[i] = 'frontier'
      else if (i === mid) tones[i] = 'compare'
    }
    const pointers: Record<string, number> = { lo, hi }
    if (mid !== undefined) pointers.mid = mid
    return { label: 'a', values: a, tones, pointers }
  }

  rec({
    note: `Find the first value at least ${target}. Start at lo = 0 and stop before hi = ${hi}, just past the last item.`,
    line: 0, arrays: [layer()], vars: { lo, hi, target },
  })
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2)
    probes++
    rec({
      note: `Check index ${mid}, halfway through the ${hi - lo} untested positions in [${lo}, ${hi}).`,
      line: 2, arrays: [layer(mid)], vars: { lo, hi, mid, 'a[mid]': a[mid], target },
    })
    if (a[mid] < target) {
      lo = mid + 1
      rec({
        note: `${a[mid]} < ${target}, so every item through index ${mid} is too small. Move lo to ${lo}.`,
        line: 4, arrays: [layer()], vars: { lo, hi, mid, target },
      })
    } else {
      hi = mid
      rec({
        note: `${a[mid]} ≥ ${target}. Keep index ${mid} as a candidate and look for an earlier one.`,
        line: 6, arrays: [layer()], vars: { lo, hi, mid, target },
      })
    }
  }

  const found = lo < a.length && a[lo] === target
  const final = layer()
  if (lo < a.length) final.tones[lo] = found ? 'found' : 'active'
  rec({
    note: found
      ? `Found the first ${target} at index ${lo} after ${probes} midpoint checks.`
      : `No match for ${target}. Its sorted insertion position is ${lo}${lo === a.length ? ', after the last item' : ''}.`,
    line: 8, arrays: [final], vars: { lo, hi, target, found, probes },
  })
  return {
    input: `Sorted array of ${a.length} numbers, target ${target}`,
    pseudo: [
      'lo ← 0, hi ← n',
      'while lo < hi:',
      '  mid ← lo + floor((hi − lo) / 2)',
      '  if a[mid] < target:',
      '    lo ← mid + 1',
      '  else:',
      '    hi ← mid',
      '',
      'return lo  (found if lo < n and a[lo] = target)',
    ],
    frames,
  }
}

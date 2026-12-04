import { recorder, type Tracer } from '../trace'

export const trace: Tracer = (input) => {
  const a = input?.array?.length ? [...input.array].sort((x, y) => x - y) : [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]
  const target = input?.target !== undefined ? input.target : 23
  const { frames, rec } = recorder()
  const muted = (lo: number, hi: number) => Object.fromEntries(a.map((_, i) => [i, 'muted' as const]).filter(([i]) => (i as number) < lo || (i as number) >= hi))
  let lo = 0, hi = a.length
  rec({ note: `The array is sorted, so we can discard half of it with each comparison. We look for ${target}.`, line: 0, arrays: [{ label: 'a', values: a, pointers: { lo, hi: hi - 1 } }], vars: { lo, hi, target } })
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2)
    rec({ note: `The range [${lo}, ${hi}) still holds ${hi - lo} candidates. Check the middle, index ${mid}.`, line: 2, arrays: [{ label: 'a', values: a, tones: { ...muted(lo, hi), [mid]: 'compare' }, pointers: { lo, mid, hi: hi - 1 } }], vars: { lo, hi, mid, 'a[mid]': a[mid] } })
    if (a[mid] < target) {
      rec({ note: `${a[mid]} < ${target}, so everything up to index ${mid} is too small. Move lo to ${mid + 1}.`, line: 4, arrays: [{ label: 'a', values: a, tones: { ...muted(lo, hi), ...Object.fromEntries(Array.from({ length: mid - lo + 1 }, (_, k) => [lo + k, 'muted' as const])) }, pointers: { lo: mid + 1, hi: hi - 1 } }], vars: { lo: mid + 1, hi, mid } })
      lo = mid + 1
    } else {
      rec({ note: `${a[mid]} ≥ ${target}, so the answer is at index ${mid} or to its left. Move hi to ${mid}.`, line: 6, arrays: [{ label: 'a', values: a, tones: { ...muted(lo, mid + 1), [mid]: 'frontier' }, pointers: { lo, hi: mid } }], vars: { lo, hi: mid, mid } })
      hi = mid
    }
  }
  const found = a[lo] === target
  rec({ note: found ? `lo and hi met at index ${lo}, and a[${lo}] = ${target}: found after ${frames.filter((f) => f.line === 2).length} comparisons instead of up to ${a.length}.` : `The range is empty; ${target} would be inserted at index ${lo}.`, line: 8, arrays: [{ label: 'a', values: a, tones: { ...muted(lo, lo + 1), [lo]: found ? 'found' : 'active' }, pointers: { lo } }], vars: { lo, found } })
  return {
    input: `Sorted array of ${a.length} numbers, target ${target}`,
    pseudo: ['lo ← 0, hi ← n', 'while lo < hi:', '  mid ← lo + (hi − lo) / 2', '  if a[mid] < target:', '    lo ← mid + 1', '  else:', '    hi ← mid', '', 'return lo  (found if a[lo] = target)'],
    frames,
  }
}

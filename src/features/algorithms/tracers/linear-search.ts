import { recorder, type Tone, type Tracer } from '../trace'

export const trace: Tracer = (input) => {
  const a = input?.array?.length ? [...input.array] : [14, 7, 29, 3, 19, 42, 8, 11]
  const target = input?.target !== undefined ? input.target : 19
  const { frames, rec } = recorder()
  const tones = (upto: number, extra: Record<number, Tone> = {}): Record<number, Tone> => ({
    ...Object.fromEntries(Array.from({ length: upto }, (_, k) => [k, 'muted' as Tone])),
    ...extra,
  })

  rec({
    note: `The array is unsorted, so we cannot skip any element. Scan left to right looking for ${target}.`,
    line: 0,
    arrays: [{ label: 'a', values: a }],
    vars: { target, n: a.length },
  })

  let foundAt = -1
  for (let i = 0; i < a.length; i++) {
    rec({
      note: `Inspect index ${i}: compare a[${i}] = ${a[i]} with target ${target}.`,
      line: 1,
      arrays: [{ label: 'a', values: a, tones: tones(i, { [i]: 'compare' }), pointers: { i } }],
      vars: { i, 'a[i]': a[i], target },
    })
    if (a[i] === target) {
      foundAt = i
      rec({
        note: `${a[i]} = ${target}: match found at index ${i}, so return ${i} immediately without checking the rest.`,
        line: 2,
        arrays: [{ label: 'a', values: a, tones: tones(i, { [i]: 'found' }), pointers: { i } }],
        vars: { i, 'a[i]': a[i], found: true },
      })
      break
    }
    rec({
      note: `${a[i]} ≠ ${target}, so discard index ${i} and advance to index ${i + 1}.`,
      line: 0,
      arrays: [{ label: 'a', values: a, tones: tones(i + 1), pointers: { i } }],
      vars: { i, 'a[i]': a[i], target },
    })
  }

  if (foundAt === -1) {
    rec({
      note: `Reached the end of the array without seeing ${target}; return −1 (not found).`,
      line: 3,
      arrays: [{ label: 'a', values: a, tones: tones(a.length) }],
      vars: { result: -1, found: false },
    })
  } else {
    rec({
      note: `Linear search finished: found ${target} at index ${foundAt} after ${foundAt + 1} comparisons.`,
      line: 2,
      arrays: [{ label: 'a', values: a, tones: tones(a.length, { [foundAt]: 'found' }), pointers: { i: foundAt } }],
      vars: { result: foundAt, comparisons: foundAt + 1 },
    })
  }

  return {
    input: `Unsorted array of ${a.length} numbers, target ${target}`,
    pseudo: [
      'for i ← 0 to n − 1:',
      '  if a[i] = target:',
      '    return i',
      'return −1',
    ],
    frames,
  }
}

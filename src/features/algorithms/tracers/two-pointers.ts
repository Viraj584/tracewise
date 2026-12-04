import { recorder, type Tone, type Tracer } from '../trace'

export const trace: Tracer = (input) => {
  const a = input?.array?.length ? [...input.array].sort((x, y) => x - y) : [2, 4, 7, 11, 15, 18, 22, 27]
  const target = input?.target !== undefined ? input.target : 25
  const { frames, rec } = recorder()

  const muted = (l: number, r: number, extra: Record<number, Tone> = {}): Record<number, Tone> => {
    const t: Record<number, Tone> = {}
    for (let i = 0; i < a.length; i++) {
      if (i < l || i > r) t[i] = 'muted'
    }
    return { ...t, ...extra }
  }

  let l = 0
  let r = a.length - 1

  rec({
    note: `Find two numbers in the sorted array that sum to ${target}. Start pointers at both ends: l = 0 and r = ${r}.`,
    line: 0,
    arrays: [{ label: 'a', values: a, pointers: { l, r } }],
    vars: { l, r, target },
  })

  let found = false
  while (l < r) {
    const sum = a[l] + a[r]
    rec({
      note: `Check endpoints: a[${l}] + a[${r}] = ${a[l]} + ${a[r]} = ${sum}, compared with target ${target}.`,
      line: 2,
      arrays: [{ label: 'a', values: a, tones: muted(l, r, { [l]: 'compare', [r]: 'compare' }), pointers: { l, r } }],
      vars: { l, r, sum, target },
    })

    if (sum === target) {
      found = true
      rec({
        note: `${sum} = ${target}: found the pair (${a[l]}, ${a[r]}) at indices ${l} and ${r}.`,
        line: 4,
        arrays: [{ label: 'a', values: a, tones: muted(l, r, { [l]: 'found', [r]: 'found' }), pointers: { l, r } }],
        vars: { l, r, sum, found: true },
      })
      break
    } else if (sum < target) {
      rec({
        note: `${sum} < ${target}: even paired with the largest remaining number (${a[r]}), ${a[l]} is too small. Advance l to ${l + 1}.`,
        line: 6,
        arrays: [{ label: 'a', values: a, tones: muted(l + 1, r), pointers: { l: l + 1, r } }],
        vars: { l: l + 1, r, sum, target },
      })
      l++
    } else {
      rec({
        note: `${sum} > ${target}: even paired with the smallest remaining number (${a[l]}), ${a[r]} is too large. Move r left to ${r - 1}.`,
        line: 8,
        arrays: [{ label: 'a', values: a, tones: muted(l, r - 1), pointers: { l, r: r - 1 } }],
        vars: { l, r: r - 1, sum, target },
      })
      r--
    }
  }

  rec({
    note: found
      ? `Done: two pointers found indices (${l}, ${r}) with ${a[l]} + ${a[r]} = ${target} in linear time.`
      : `Pointers met without finding a pair summing to ${target}; return no match.`,
    line: found ? 4 : 9,
    arrays: [{ label: 'a', values: a, tones: found ? muted(0, -1, { [l]: 'found', [r]: 'found' }) : muted(0, -1), pointers: { l, r } }],
    vars: found ? { l, r, answer: `${a[l]} + ${a[r]} = ${target}` } : { found: false },
  })

  return {
    input: `Sorted array of ${a.length} numbers, target sum ${target}`,
    pseudo: [
      'l ← 0, r ← n − 1',
      'while l < r:',
      '  sum ← a[l] + a[r]',
      '  if sum = target:',
      '    return (l, r)',
      '  else if sum < target:',
      '    l ← l + 1',
      '  else:',
      '    r ← r − 1',
      'return none',
    ],
    frames,
  }
}

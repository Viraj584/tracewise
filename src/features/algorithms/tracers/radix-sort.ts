import { recorder, type Tone, type Tracer } from '../trace'

export const trace: Tracer = (input) => {
  const vals = input?.array?.length ? [...input.array] : [42, 17, 32, 5, 27, 12, 45]
  let items = vals.map((v, id) => ({ v, id }))
  const n = items.length
  const { frames, rec } = recorder()

  const fmt = (v: number) => String(v).padStart(2, '0')
  const aLayer = (tones: Record<number, Tone> = {}, pointers: Record<string, number> = {}) => ({
    label: 'a',
    values: items.map((x) => fmt(x.v)),
    ids: items.map((x) => x.id),
    tones,
    pointers,
  })
  const bLayer = (buckets: { v: number; id: number }[][], activeDigit?: number) => ({
    label: 'buckets',
    values: buckets.map((b) => (b.length ? b.map((x) => fmt(x.v)).join(',') : null)),
    tones: activeDigit !== undefined ? { [activeDigit]: 'swap' as Tone } : {},
    indexLabels: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  })

  rec({
    note: 'LSD radix sort sorts numbers digit by digit from ones to tens using stable buckets, never comparing full numbers directly.',
    line: 0,
    arrays: [aLayer()],
    vars: { n, base: 10 },
  })

  const passes = [
    { exp: 1, name: 'ones' },
    { exp: 10, name: 'tens' },
  ]

  for (const { exp, name } of passes) {
    const buckets: { v: number; id: number }[][] = Array.from({ length: 10 }, () => [])
    rec({
      note: `Start ${name}-digit pass (exp = ${exp}): distribute each number into bucket 0..9 by its ${name} digit.`,
      line: 1,
      arrays: [aLayer(), bLayer(buckets)],
      vars: { pass: name, exp },
    })

    for (let i = 0; i < n; i++) {
      const item = items[i]
      const d = Math.floor(item.v / exp) % 10
      buckets[d].push(item)
      const aTones: Record<number, Tone> = {}
      for (let j = 0; j < i; j++) aTones[j] = 'visited'
      aTones[i] = 'active'
      rec({
        note: `${fmt(item.v)} has ${name} digit ${d}, so append it to bucket ${d} (keeping earlier ties ahead of it).`,
        line: 4,
        arrays: [aLayer(aTones, { i }), bLayer(buckets, d)],
        vars: { pass: name, exp, i, value: fmt(item.v), digit: d },
      })
    }

    items = buckets.flat()
    const collectedTones = Object.fromEntries(items.map((_, k) => [k, (exp === 10 ? 'done' : 'visited') as Tone]))
    rec({
      note: `Collect buckets 0..9 in order after the ${name} pass: [${items.map((x) => fmt(x.v)).join(', ')}].`,
      line: 5,
      arrays: [aLayer(collectedTones), bLayer(buckets)],
      vars: { pass: name, exp, collected: items.length },
    })
  }

  rec({
    note: `Radix sort complete: after ones and tens passes, the array is sorted as [${items.map((x) => x.v).join(', ')}].`,
    line: 6,
    arrays: [aLayer(Object.fromEntries(items.map((_, k) => [k, 'done' as Tone])))],
    vars: { sorted: true },
  })

  return {
    input: `Two-digit numbers [${vals.map(fmt).join(', ')}] in base 10`,
    pseudo: [
      'for exp in [1, 10, ...]:',
      '  buckets ← 10 empty lists',
      '  for x in a:',
      '    d ← ⌊x / exp⌋ mod 10',
      '    buckets[d].append(x)',
      '  a ← concat(buckets[0..9])',
      'return a',
    ],
    frames,
  }
}

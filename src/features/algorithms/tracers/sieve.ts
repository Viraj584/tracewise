import { recorder, type ArrayLayer, type GridLayer, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const N = 30
  const COLS = 6
  const ROWS = 5
  const isPrime = Array<boolean>(N + 1).fill(true)
  isPrime[0] = false
  isPrime[1] = false

  const { frames, rec } = recorder()
  const confirmed = new Set<number>()
  const pos = (v: number): [number, number] => [Math.floor((v - 1) / COLS), (v - 1) % COLS]
  const key = (v: number) => {
    const [r, c] = pos(v)
    return `${r},${c}`
  }

  const cells: number[][] = Array.from({ length: ROWS }, (_, r) =>
    Array.from({ length: COLS }, (_, c) => r * COLS + c + 1),
  )

  const makeGrid = (extra: Record<string, Tone> = {}): GridLayer => {
    const tones: Record<string, Tone> = {}
    for (let v = 1; v <= N; v++) {
      if (v === 1) tones[key(v)] = 'muted'
      else if (confirmed.has(v)) tones[key(v)] = 'done'
      else if (!isPrime[v]) tones[key(v)] = 'muted'
      else tones[key(v)] = 'frontier'
    }
    return {
      label: `Numbers 1..${N} (sieve grid)`,
      cells,
      tones: { ...tones, ...extra },
    }
  }

  const primesLayer = (foundFinal = false): ArrayLayer => {
    const list = Array.from({ length: N + 1 }, (_, v) => v).filter((v) =>
      foundFinal ? isPrime[v] : confirmed.has(v),
    )
    return {
      label: 'primes',
      values: list.length ? list : ['—'],
      tones: list.length
        ? Object.fromEntries(list.map((_, i) => [i, (foundFinal ? 'found' : 'done') as Tone]))
        : { 0: 'muted' },
    }
  }

  rec({
    note: `Find all primes up to ${N}. Mark 1 as not prime and treat 2..${N} as prime candidates until crossed out as multiples.`,
    line: 0,
    grid: makeGrid(),
    arrays: [primesLayer()],
    vars: { n: N, limit: Math.floor(Math.sqrt(N)) },
  })

  for (let p = 2; p * p <= N; p++) {
    if (!isPrime[p]) {
      rec({
        note: `Skip p = ${p}: it was already crossed out as a multiple of a smaller prime, so all of its multiples are crossed out too.`,
        line: 2,
        grid: makeGrid({ [key(p)]: 'compare' }),
        arrays: [primesLayer()],
        vars: { p, isPrime: false },
      })
      continue
    }

    confirmed.add(p)
    rec({
      note: `p = ${p} is unmarked, so ${p} is prime! Start crossing out its multiples from p² = ${p * p} (smaller multiples were already crossed out by primes < ${p}).`,
      line: 3,
      grid: makeGrid({ [key(p)]: 'active' }),
      arrays: [primesLayer()],
      vars: { p, 'p*p': p * p, step: p },
    })

    let showedOverlap = false
    for (let m = p * p; m <= N; m += p) {
      if (isPrime[m]) {
        isPrime[m] = false
        rec({
          note: `Cross out ${m} = ${m / p} × ${p} as composite, then step forward by ${p}.`,
          line: 5,
          grid: makeGrid({ [key(p)]: 'active', [key(m)]: 'swap' }),
          arrays: [primesLayer()],
          vars: { p, multiple: m },
        })
      } else if (!showedOverlap) {
        showedOverlap = true
        rec({
          note: `${m} = ${m / p} × ${p} was already crossed out by an earlier prime; leave it marked and continue by +${p}.`,
          line: 5,
          grid: makeGrid({ [key(p)]: 'active', [key(m)]: 'compare' }),
          arrays: [primesLayer()],
          vars: { p, multiple: m, alreadyMarked: true },
        })
      }
    }
  }

  const nextP = Math.floor(Math.sqrt(N)) + 1
  rec({
    note: `Stop at p = ${nextP} because ${nextP}² = ${nextP * nextP} > ${N}. Every remaining unmarked number cannot have a factor ≤ √${N}, so all of them are prime.`,
    line: 6,
    grid: makeGrid(),
    arrays: [primesLayer()],
    vars: { p: nextP, 'p*p': nextP * nextP, n: N },
  })

  const allPrimes: number[] = []
  const finalTones: Record<string, Tone> = {}
  for (let v = 1; v <= N; v++) {
    if (isPrime[v]) {
      allPrimes.push(v)
      finalTones[key(v)] = 'found'
    } else {
      finalTones[key(v)] = 'muted'
    }
  }

  rec({
    note: `Done: found all ${allPrimes.length} primes up to ${N} (${allPrimes.join(', ')}) in O(n log log n) time.`,
    line: 7,
    grid: makeGrid(finalTones),
    arrays: [primesLayer(true)],
    vars: { count: allPrimes.length },
  })

  return {
    input: `Find all prime numbers from 1 to ${N}`,
    pseudo: [
      'isPrime[2..n] ← true; isPrime[1] ← false',
      'for p ← 2 while p·p ≤ n:',
      '  if not isPrime[p]: continue',
      '  // p is prime; cross out multiples from p²',
      '  for m ← p·p to n step p:',
      '    isPrime[m] ← false',
      '// remaining unmarked numbers are prime',
      'return { i | isPrime[i] }',
    ],
    frames,
  }
}

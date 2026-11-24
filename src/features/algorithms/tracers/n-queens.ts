import { recorder, type ArrayLayer, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const N = 4
  const queens: (number | null)[] = Array(N).fill(null)
  const cols = new Set<number>()
  const diag1 = new Set<number>() // r - c
  const diag2 = new Set<number>() // r + c

  const { frames, rec } = recorder()

  const findAttacker = (r: number, c: number): { qr: number; qc: number; reason: string } | null => {
    for (let qr = 0; qr < r; qr++) {
      const qc = queens[qr]
      if (qc === null) continue
      if (qc === c) return { qr, qc, reason: `column ${c}` }
      if (qr - qc === r - c) return { qr, qc, reason: 'main diagonal' }
      if (qr + qc === r + c) return { qr, qc, reason: 'anti-diagonal' }
    }
    return null
  }

  const buildBoard = (
    cur?: { r: number; c: number; tone: Tone; sym?: string },
    attacker?: { r: number; c: number },
    finished = false,
  ) => {
    const cells: (string | null)[][] = Array.from({ length: N }, (_, r) =>
      Array.from({ length: N }, (_, c) => {
        if (queens[r] === c) return 'Q'
        if (cur && cur.r === r && cur.c === c && cur.sym) return cur.sym
        if (!finished && (cols.has(c) || diag1.has(r - c) || diag2.has(r + c))) return '·'
        return null
      }),
    )

    const tones: Record<string, Tone> = {}
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (queens[r] === c) {
          tones[`${r},${c}`] = finished ? 'found' : 'done'
        } else if (!finished && (cols.has(c) || diag1.has(r - c) || diag2.has(r + c))) {
          tones[`${r},${c}`] = 'muted'
        }
      }
    }
    if (attacker) tones[`${attacker.r},${attacker.c}`] = 'compare'
    if (cur) tones[`${cur.r},${cur.c}`] = cur.tone

    return {
      label: `${N}×${N} board (· = attacked)`,
      cells,
      rowLabels: Array.from({ length: N }, (_, r) => `r${r}`),
      colLabels: Array.from({ length: N }, (_, c) => `c${c}`),
      tones,
    }
  }

  const queensArray = (activeRow?: number, finished = false): ArrayLayer => ({
    label: 'queens',
    values: queens.map((c) => (c === null ? '—' : `c${c}`)),
    indexLabels: Array.from({ length: N }, (_, r) => `r${r}`),
    tones: Object.fromEntries(
      queens.map((c, r) => [
        r,
        (finished ? 'found' : r === activeRow ? 'active' : c !== null ? 'done' : 'muted') as Tone,
      ]),
    ),
    pointers: activeRow !== undefined && activeRow < N ? { row: activeRow } : undefined,
  })

  rec({
    note: `Place ${N} queens on a ${N}×${N} board, one per row, so no two share a column or diagonal. Start at row 0.`,
    line: 0,
    grid: buildBoard(),
    arrays: [queensArray(0)],
    vars: { N, row: 0, placed: 0 },
  })

  let solved = false
  let backtracks = 0

  const place = (r: number): boolean => {
    if (r === N) {
      solved = true
      return true
    }

    for (let c = 0; c < N; c++) {
      const hit = findAttacker(r, c)
      if (hit) {
        rec({
          note: `Try (${r}, ${c}): blocked by the queen at (${hit.qr}, ${hit.qc}) on the same ${hit.reason}. Prune this cell.`,
          line: 4,
          grid: buildBoard({ r, c, tone: 'swap', sym: '×' }, { r: hit.qr, c: hit.qc }),
          arrays: [queensArray(r)],
          vars: { row: r, col: c, conflict: hit.reason, backtracks },
        })
        continue
      }

      queens[r] = c
      cols.add(c)
      diag1.add(r - c)
      diag2.add(r + c)
      rec({
        note: `Cell (${r}, ${c}) is safe: place queen #${r + 1} here and advance to row ${r + 1}.`,
        line: 5,
        grid: buildBoard({ r, c, tone: 'active' }),
        arrays: [queensArray(r)],
        vars: { row: r, col: c, placed: r + 1, backtracks },
      })

      if (place(r + 1)) return true

      // Backtrack
      queens[r] = null
      cols.delete(c)
      diag1.delete(r - c)
      diag2.delete(r + c)
      backtracks++
      rec({
        note: `Row ${r + 1} had no safe column. Backtrack: remove queen from (${r}, ${c}) and try the next column in row ${r}.`,
        line: 7,
        grid: buildBoard({ r, c, tone: 'compare' }),
        arrays: [queensArray(r)],
        vars: { row: r, removed: `(${r},${c})`, backtracks },
      })
    }

    return false
  }

  place(0)

  const coords = queens.map((c, r) => `(${r},${c})`).join(', ')
  rec({
    note: solved
      ? `Done: found a valid ${N}-queens solution at ${coords} after ${backtracks} backtracks. No two queens share a row, column, or diagonal.`
      : `Done: no solution exists for N = ${N}.`,
    line: 9,
    grid: buildBoard(undefined, undefined, true),
    arrays: [queensArray(undefined, true)],
    vars: { solution: queens.join(','), backtracks },
  })

  return {
    input: `${N}-queens on a ${N}×${N} chessboard (find first valid placement)`,
    pseudo: [
      'solve(row):',
      '  if row = N: return true  // all queens placed',
      '  for col ← 0 to N − 1:',
      '    if col, row − col, or row + col is attacked:',
      '      continue  // prune',
      '    place queen at (row, col); mark col & diagonals',
      '    if solve(row + 1): return true',
      '    remove queen at (row, col); unmark  // backtrack',
      '  return false',
      'return queens',
    ],
    frames,
  }
}

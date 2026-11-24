import { recorder, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  // 4x4 Sudoku (2x2 boxes, digits 1..4) chosen so the first greedy placement hits a dead end and backtracks.
  const initial: (number | null)[][] = [
    [null, 2, null, 4],
    [4, null, 3, 2],
    [null, 4, 2, 3],
    [2, 3, null, 1],
  ]
  const N = 4
  const BOX = 2
  const board: (number | null)[][] = initial.map((row) => [...row])
  const fixed = new Set<string>()
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      if (initial[r][c] !== null) fixed.add(`${r},${c}`)
    }
  }

  const { frames, rec } = recorder()
  let backtracks = 0
  let placements = 0

  const makeGrid = (extra: Record<string, Tone> = {}) => {
    const tones: Record<string, Tone> = {}
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const k = `${r},${c}`
        if (fixed.has(k)) tones[k] = 'visited'
        else if (board[r][c] !== null) tones[k] = 'frontier'
      }
    }
    return {
      label: '4×4 Sudoku (2×2 boxes)',
      cells: board.map((row) => [...row]),
      tones: { ...tones, ...extra },
      rowLabels: ['r0', 'r1', 'r2', 'r3'],
      colLabels: ['c0', 'c1', 'c2', 'c3'],
    }
  }

  const findConflict = (r: number, c: number, d: number): { r: number; c: number; reason: string } | null => {
    for (let j = 0; j < N; j++) {
      if (board[r][j] === d) return { r, c: j, reason: `row ${r}` }
    }
    for (let i = 0; i < N; i++) {
      if (board[i][c] === d) return { r: i, c, reason: `column ${c}` }
    }
    const br = Math.floor(r / BOX) * BOX
    const bc = Math.floor(c / BOX) * BOX
    for (let i = br; i < br + BOX; i++) {
      for (let j = bc; j < bc + BOX; j++) {
        if (board[i][j] === d) return { r: i, c: j, reason: 'its 2×2 box' }
      }
    }
    return null
  }

  const findEmpty = (): [number, number] | null => {
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (board[r][c] === null) return [r, c]
      }
    }
    return null
  }

  rec({
    note: 'Start with 11 fixed clues on a 4×4 board. We fill empty cells in reading order, backtracking whenever a cell has no legal digit.',
    line: 0,
    grid: makeGrid(),
    vars: { empty: 5, placements, backtracks },
  })

  const solve = (depth: number): boolean => {
    const empty = findEmpty()
    if (!empty) return true
    const [r, c] = empty

    rec({
      note: `Select the next empty cell (${r}, ${c}) and test digits 1 through 4.`,
      line: 1,
      grid: makeGrid({ [`${r},${c}`]: 'active' }),
      vars: { cell: `(${r},${c})`, depth, backtracks },
    })

    for (let d = 1; d <= N; d++) {
      const conflict = findConflict(r, c, d)
      if (conflict) {
        rec({
          note: `Try ${d} at (${r}, ${c}): blocked because ${d} is already at (${conflict.r}, ${conflict.c}) in ${conflict.reason}.`,
          line: 4,
          grid: makeGrid({ [`${r},${c}`]: 'active', [`${conflict.r},${conflict.c}`]: 'compare' }),
          vars: { cell: `(${r},${c})`, try: d, conflict: conflict.reason },
        })
        continue
      }

      board[r][c] = d
      placements++
      rec({
        note: `${d} satisfies row ${r}, column ${c}, and its 2×2 box. Place ${d} at (${r}, ${c}) and recurse deeper.`,
        line: 5,
        grid: makeGrid({ [`${r},${c}`]: 'swap' }),
        vars: { cell: `(${r},${c})`, placed: d, depth, placements },
      })

      if (solve(depth + 1)) return true

      board[r][c] = null
      backtracks++
      rec({
        note: `Backtrack to (${r}, ${c}): placing ${d} led to a dead end, so erase it and try the next digit.`,
        line: 7,
        grid: makeGrid({ [`${r},${c}`]: 'muted' }),
        vars: { cell: `(${r},${c})`, erased: d, backtracks },
      })
    }

    rec({
      note: `No digit from 1 to 4 fits at (${r}, ${c}). Return false so the previous call can undo its guess.`,
      line: 8,
      grid: makeGrid({ [`${r},${c}`]: 'muted' }),
      vars: { cell: `(${r},${c})`, deadEnd: true, backtracks },
    })
    return false
  }

  solve(0)

  const finalTones: Record<string, Tone> = {}
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      finalTones[`${r},${c}`] = fixed.has(`${r},${c}`) ? 'visited' : 'found'
    }
  }
  rec({
    note: `All empty cells are filled with no row, column, or 2×2 box conflicts: the Sudoku is solved after ${placements} placements and ${backtracks} backtrack.`,
    line: 9,
    grid: makeGrid(finalTones),
    vars: { solved: true, placements, backtracks },
  })

  return {
    input: '4×4 mini-Sudoku with 11 clues (5 empty cells)',
    pseudo: [
      'function solve(board):',
      '  cell ← first empty (r, c)',
      '  if none: return true',
      '  for d ← 1 to 4:',
      '    if d conflicts in row, col, or box: continue',
      '    board[r][c] ← d',
      '    if solve(board): return true',
      '    board[r][c] ← empty   // backtrack',
      '  return false',
      'return solved board',
    ],
    frames,
  }
}

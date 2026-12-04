import { ArrowLeft, Compass, Eraser, Play, RotateCcw, Sparkles } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { BoardPanel } from '@/components/ui/board'
import { PageHeader } from '@/components/ui/page'
import { cn } from '@/lib/utils'

const ROWS = 12
const COLS = 22

type AlgoId = 'bfs' | 'dfs' | 'dijkstra' | 'astar'
type PaintTool = 'wall' | 'weight' | 'start' | 'goal' | 'erase'

interface CellPos {
  r: number
  c: number
}

interface SearchResult {
  visitedOrder: string[]
  path: string[]
  cost: number
  found: boolean
}

const keyOf = (r: number, c: number) => `${r},${c}`
const parseKey = (k: string): CellPos => {
  const [r, c] = k.split(',').map(Number)
  return { r, c }
}

function runGridSearch(
  algo: AlgoId,
  start: CellPos,
  goal: CellPos,
  walls: Set<string>,
  weights: Set<string>,
): SearchResult {
  const startK = keyOf(start.r, start.c)
  const goalK = keyOf(goal.r, goal.c)
  const visitedOrder: string[] = []
  const parent = new Map<string, string>()
  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ]

  const neighbors = (r: number, c: number) => {
    const out: { r: number; c: number; k: string; w: number }[] = []
    for (const [dr, dc] of dirs) {
      const nr = r + dr
      const nc = c + dc
      if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue
      const k = keyOf(nr, nc)
      if (walls.has(k)) continue
      out.push({ r: nr, c: nc, k, w: weights.has(k) ? 5 : 1 })
    }
    return out
  }

  let found = false
  const dist = new Map<string, number>([[startK, 0]])

  if (algo === 'bfs' || algo === 'dfs') {
    const seen = new Set<string>([startK])
    const bag: string[] = [startK]
    while (bag.length > 0) {
      const cur = algo === 'bfs' ? bag.shift()! : bag.pop()!
      visitedOrder.push(cur)
      if (cur === goalK) {
        found = true
        break
      }
      const { r, c } = parseKey(cur)
      for (const nb of neighbors(r, c)) {
        if (seen.has(nb.k)) continue
        seen.add(nb.k)
        parent.set(nb.k, cur)
        dist.set(nb.k, (dist.get(cur) ?? 0) + nb.w)
        bag.push(nb.k)
      }
    }
  } else {
    // Dijkstra & A*
    const h = (r: number, c: number) => (algo === 'astar' ? Math.abs(r - goal.r) + Math.abs(c - goal.c) : 0)
    const closed = new Set<string>()
    const pq: { k: string; g: number; f: number }[] = [{ k: startK, g: 0, f: h(start.r, start.c) }]
    while (pq.length > 0) {
      pq.sort((a, b) => a.f - b.f || a.g - b.g)
      const cur = pq.shift()!
      if (closed.has(cur.k)) continue
      closed.add(cur.k)
      visitedOrder.push(cur.k)
      if (cur.k === goalK) {
        found = true
        break
      }
      const { r, c } = parseKey(cur.k)
      for (const nb of neighbors(r, c)) {
        if (closed.has(nb.k)) continue
        const ng = cur.g + nb.w
        if (ng < (dist.get(nb.k) ?? Infinity)) {
          dist.set(nb.k, ng)
          parent.set(nb.k, cur.k)
          pq.push({ k: nb.k, g: ng, f: ng + h(nb.r, nb.c) })
        }
      }
    }
  }

  const path: string[] = []
  if (found) {
    let cur: string | undefined = goalK
    while (cur) {
      path.unshift(cur)
      cur = parent.get(cur)
    }
  }
  return { visitedOrder, path, cost: found ? (dist.get(goalK) ?? 0) : 0, found }
}

const ALGOS: { id: AlgoId; label: string; note: string }[] = [
  { id: 'bfs', label: 'BFS', note: 'Shortest unweighted hops; ignores terrain weights' },
  { id: 'dfs', label: 'DFS', note: 'Explores deep branches first; not guaranteed shortest' },
  { id: 'dijkstra', label: 'Dijkstra', note: 'Optimal weighted shortest path; expands in all directions' },
  { id: 'astar', label: 'A* Search', note: 'Optimal weighted path guided toward Goal by Manhattan heuristic' },
]

export default function PathfindingLabPage() {
  const [algo, setAlgo] = useState<AlgoId>('astar')
  const [tool, setTool] = useState<PaintTool>('wall')
  const [start, setStart] = useState<CellPos>({ r: 5, c: 3 })
  const [goal, setGoal] = useState<CellPos>({ r: 5, c: 18 })
  const [walls, setWalls] = useState<Set<string>>(() => {
    const s = new Set<string>()
    for (let r = 2; r <= 9; r++) s.add(keyOf(r, 10))
    s.delete(keyOf(9, 10))
    return s
  })
  const [weights, setWeights] = useState<Set<string>>(() => {
    const s = new Set<string>()
    for (let r = 4; r <= 7; r++) s.add(keyOf(r, 14))
    return s
  })

  const [visitedSet, setVisitedSet] = useState<Set<string>>(new Set())
  const [pathSet, setPathSet] = useState<Set<string>>(new Set())
  const [stats, setStats] = useState<{ visited: number; cost: number; found: boolean } | null>(null)
  const [benchmarks, setBenchmarks] = useState<{ algo: AlgoId; visited: number; cost: number; found: boolean }[]>([])
  const [running, setRunning] = useState(false)
  const paintingRef = useRef(false)
  const timerRef = useRef<number | null>(null)

  const clearTrace = () => {
    if (timerRef.current) window.clearInterval(timerRef.current)
    setRunning(false)
    setVisitedSet(new Set())
    setPathSet(new Set())
    setStats(null)
  }

  useEffect(() => () => {
    if (timerRef.current) window.clearInterval(timerRef.current)
  }, [])

  const applyTool = (r: number, c: number) => {
    const k = keyOf(r, c)
    const startK = keyOf(start.r, start.c)
    const goalK = keyOf(goal.r, goal.c)
    clearTrace()

    if (tool === 'start') {
      if (k !== goalK) {
        setStart({ r, c })
        setWalls((prev) => {
          const n = new Set(prev)
          n.delete(k)
          return n
        })
      }
      return
    }
    if (tool === 'goal') {
      if (k !== startK) {
        setGoal({ r, c })
        setWalls((prev) => {
          const n = new Set(prev)
          n.delete(k)
          return n
        })
      }
      return
    }
    if (k === startK || k === goalK) return

    if (tool === 'wall') {
      setWalls((prev) => new Set(prev).add(k))
      setWeights((prev) => {
        const n = new Set(prev)
        n.delete(k)
        return n
      })
    } else if (tool === 'weight') {
      setWeights((prev) => new Set(prev).add(k))
      setWalls((prev) => {
        const n = new Set(prev)
        n.delete(k)
        return n
      })
    } else {
      setWalls((prev) => {
        const n = new Set(prev)
        n.delete(k)
        return n
      })
      setWeights((prev) => {
        const n = new Set(prev)
        n.delete(k)
        return n
      })
    }
  }

  const runVisual = (chosenAlgo: AlgoId = algo) => {
    clearTrace()
    const res = runGridSearch(chosenAlgo, start, goal, walls, weights)
    setRunning(true)
    let i = 0
    const vis = new Set<string>()
    timerRef.current = window.setInterval(() => {
      // Reveal 3 cells per tick for crisp animation
      for (let b = 0; b < 3 && i < res.visitedOrder.length; b++, i++) {
        vis.add(res.visitedOrder[i])
      }
      setVisitedSet(new Set(vis))
      if (i >= res.visitedOrder.length) {
        if (timerRef.current) window.clearInterval(timerRef.current)
        setPathSet(new Set(res.path))
        setStats({ visited: res.visitedOrder.length, cost: res.cost, found: res.found })
        setRunning(false)
      }
    }, 24)
  }

  const compareAll = () => {
    const rows = ALGOS.map((a) => {
      const res = runGridSearch(a.id, start, goal, walls, weights)
      return { algo: a.id, visited: res.visitedOrder.length, cost: res.cost, found: res.found }
    })
    setBenchmarks(rows)
    runVisual(algo)
  }

  const generateMaze = () => {
    clearTrace()
    const nextWalls = new Set<string>()
    const nextWeights = new Set<string>()
    const startK = keyOf(start.r, start.c)
    const goalK = keyOf(goal.r, goal.c)
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const k = keyOf(r, c)
        if (k === startK || k === goalK) continue
        const roll = Math.random()
        if (roll < 0.25) nextWalls.add(k)
        else if (roll < 0.35) nextWeights.add(k)
      }
    }
    setWalls(nextWalls)
    setWeights(nextWeights)
    setBenchmarks([])
  }

  return (
    <div
      className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8"
      onMouseUp={() => {
        paintingRef.current = false
      }}
    >
      <nav aria-label="Breadcrumb" className="pt-8 font-mono text-[12.5px] text-silk-dim">
        <Link to="/dsa/algorithms" className="inline-flex items-center gap-1.5 hover:text-copper-bright">
          <ArrowLeft className="size-3.5" aria-hidden /> Algorithm Atlas
        </Link>
        <span className="mx-2">/</span>
        <span className="text-silk">Interactive Pathfinding Grid</span>
      </nav>

      <PageHeader
        title="PCB Pathfinding Sandbox"
        lede="Draw copper walls and high-resistance terrain (cost 5), move Start and Goal pins, and watch BFS, DFS, Dijkstra, and A* route traces across the board."
      />

      <BoardPanel className="p-4 sm:p-5">
        {/* Algorithm & Action Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3.5">
          <div className="flex flex-wrap gap-1.5 font-mono text-[12px]">
            {ALGOS.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => {
                  setAlgo(a.id)
                  clearTrace()
                }}
                className={cn(
                  'rounded-[4px] border px-3 py-1.5 transition-colors',
                  algo === a.id
                    ? 'border-copper bg-copper font-bold text-mask'
                    : 'border-line bg-mask-sunken text-silk-dim hover:border-copper/60 hover:text-silk',
                )}
              >
                {a.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-[12px]">
            <button
              type="button"
              disabled={running}
              onClick={() => runVisual(algo)}
              className="inline-flex h-9 items-center gap-1.5 rounded-[4px] bg-copper px-3.5 font-semibold text-mask hover:bg-copper-bright disabled:opacity-50"
            >
              <Play className="size-3.5" aria-hidden /> Run {ALGOS.find((a) => a.id === algo)?.label}
            </button>
            <button
              type="button"
              disabled={running}
              onClick={compareAll}
              className="inline-flex h-9 items-center gap-1.5 rounded-[4px] border border-copper/55 bg-copper/10 px-3 font-semibold text-copper-bright hover:bg-copper/20 disabled:opacity-50"
            >
              <Compass className="size-3.5" aria-hidden /> Benchmark all 4
            </button>
            <button
              type="button"
              onClick={generateMaze}
              className="inline-flex h-9 items-center gap-1 rounded-[4px] border border-line px-2.5 text-silk-dim hover:border-copper hover:text-silk"
            >
              <Sparkles className="size-3.5" aria-hidden /> Random maze
            </button>
            <button
              type="button"
              onClick={() => {
                clearTrace()
                setWalls(new Set())
                setWeights(new Set())
                setBenchmarks([])
              }}
              className="inline-flex h-9 items-center gap-1 rounded-[4px] border border-line px-2.5 text-silk-dim hover:border-copper hover:text-silk"
            >
              <RotateCcw className="size-3.5" aria-hidden /> Clear
            </button>
          </div>
        </div>

        {/* Paint Tools */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11.5px]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-silk-dim">Brush:</span>
            {(
              [
                ['wall', 'Draw Wall'],
                ['weight', 'High Resistance (5×)'],
                ['start', 'Place Start (S)'],
                ['goal', 'Place Goal (G)'],
                ['erase', 'Eraser'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTool(id)}
                className={cn(
                  'inline-flex items-center gap-1 rounded-[3px] border px-2 py-1 transition-colors',
                  tool === id
                    ? 'border-copper bg-copper/20 font-semibold text-copper-bright'
                    : 'border-line bg-mask-sunken text-silk-dim hover:text-silk',
                )}
              >
                {id === 'erase' && <Eraser className="size-3" aria-hidden />}
                {label}
              </button>
            ))}
          </div>
          <span className="text-silk-dim">{ALGOS.find((a) => a.id === algo)?.note}</span>
        </div>

        {/* Interactive Grid */}
        <div className="mt-4 overflow-x-auto pb-1">
          <div
            className="mx-auto grid w-max gap-1 rounded-[6px] border border-line bg-mask-sunken p-3 select-none"
            style={{ gridTemplateColumns: `repeat(${COLS}, 28px)` }}
          >
            {Array.from({ length: ROWS * COLS }, (_, idx) => {
              const r = Math.floor(idx / COLS)
              const c = idx % COLS
              const k = keyOf(r, c)
              const isStart = r === start.r && c === start.c
              const isGoal = r === goal.r && c === goal.c
              const isWall = walls.has(k)
              const isWeight = weights.has(k)
              const isPath = pathSet.has(k)
              const isVisited = visitedSet.has(k)

              return (
                <button
                  key={k}
                  type="button"
                  aria-label={`Row ${r} Col ${c}${isStart ? ' Start' : isGoal ? ' Goal' : isWall ? ' Wall' : ''}`}
                  onMouseDown={() => {
                    paintingRef.current = true
                    applyTool(r, c)
                  }}
                  onMouseEnter={() => {
                    if (paintingRef.current && (tool === 'wall' || tool === 'weight' || tool === 'erase')) {
                      applyTool(r, c)
                    }
                  }}
                  className={cn(
                    'grid size-7 place-items-center rounded-[3px] border font-mono text-[11px] font-bold transition-colors',
                    isStart
                      ? 'border-ok bg-ok text-mask shadow-[0_0_12px_-2px_rgba(79,208,138,0.8)]'
                      : isGoal
                        ? 'border-led bg-led text-white shadow-[0_0_12px_-2px_rgba(255,74,61,0.8)]'
                        : isWall
                          ? 'border-chip-edge bg-chip text-chip-ink'
                          : isPath
                            ? 'border-copper-bright bg-copper-bright text-mask shadow-[0_0_12px_-2px_var(--copper-glow)]'
                            : isVisited
                              ? isWeight
                                ? 'border-copper bg-copper/45 text-silk'
                                : 'border-copper/45 bg-copper/20 text-copper-bright'
                              : isWeight
                                ? 'border-dashed border-copper/60 bg-mask-raised text-copper'
                                : 'border-line/70 bg-mask hover:border-copper/50',
                  )}
                >
                  {isStart ? 'S' : isGoal ? 'G' : isWeight && !isPath ? '5' : ''}
                </button>
              )
            })}
          </div>
        </div>

        {/* Live Telemetry & Benchmark Comparison */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-3.5 font-mono text-[12px]">
          {stats ? (
            <div className="flex flex-wrap items-center gap-4">
              <span className={stats.found ? 'font-bold text-ok' : 'font-bold text-led'}>
                {stats.found ? 'ROUTE LOCKED' : 'NO ROUTE POSSIBLE'}
              </span>
              <span className="text-silk-dim">
                Cells explored: <strong className="text-silk">{stats.visited}</strong>
              </span>
              {stats.found && (
                <span className="text-silk-dim">
                  Path cost: <strong className="text-copper-bright">{stats.cost}</strong>
                </span>
              )}
            </div>
          ) : (
            <span className="text-silk-dim">Click &ldquo;Run&rdquo; or &ldquo;Benchmark all 4&rdquo; to compare algorithms on your custom PCB obstacles.</span>
          )}
        </div>

        {benchmarks.length > 0 && (
          <div className="mt-4 grid gap-2 sm:grid-cols-4 font-mono text-[12px]">
            {benchmarks.map((b) => (
              <div
                key={b.algo}
                className={cn(
                  'rounded-[5px] border px-3 py-2',
                  b.algo === algo ? 'border-copper bg-copper/10' : 'border-line bg-mask-sunken/70',
                )}
              >
                <div className="font-semibold text-copper-bright">{ALGOS.find((a) => a.id === b.algo)?.label}</div>
                <div className="mt-1 text-silk-dim">
                  Visited: <strong className="text-silk">{b.visited}</strong> · Cost:{' '}
                  <strong className="text-silk">{b.found ? b.cost : '—'}</strong>
                </div>
              </div>
            ))}
          </div>
        )}
      </BoardPanel>
    </div>
  )
}

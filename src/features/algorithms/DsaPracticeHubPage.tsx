import { ArrowLeft, BookOpen, CheckCircle2, Compass, ExternalLink, Minus, Plus, Search, Swords, Target, Trophy } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { BoardPanel, SectionRule } from '@/components/ui/board'
import { PageHeader } from '@/components/ui/page'
import { SolderPad } from '@/components/ui/solder-pad'
import { useProgress } from '@/lib/progress'
import { useStudyStore } from '@/lib/study-store'
import { cn } from '@/lib/utils'

interface PracticeSite {
  name: string
  category: 'interview' | 'contest' | 'mastery'
  badge: string
  url: string
  contestsUrl?: string
  why: string
  bestWhen: string
}

const PRACTICE_SITES: PracticeSite[] = [
  {
    name: 'LeetCode',
    category: 'interview',
    badge: 'Primary · Contests + Interviews',
    url: 'https://leetcode.com/problemset/',
    contestsUrl: 'https://leetcode.com/contest/',
    why: 'Industry standard for technical interviews with 3,000+ problems, company tags, Weekly (Sunday) & Biweekly (Saturday) 90-minute rated contests.',
    bestWhen: 'Daily 2–3 pattern problems + every weekend contest starting Week 4.',
  },
  {
    name: 'NeetCode 150 Roadmap',
    category: 'interview',
    badge: 'Best 2-Month Sheet',
    url: 'https://neetcode.io/roadmap',
    why: '150 highest-signal LeetCode problems arranged as a strict dependency DAG of 18 patterns with clean explanations in Python, C++, Java & JS.',
    bestWhen: 'Your primary checklist for Days 1–50 so you never wonder which problem to solve next.',
  },
  {
    name: 'Codeforces',
    category: 'contest',
    badge: 'Competitive Rating',
    url: 'https://codeforces.com/problemset',
    contestsUrl: 'https://codeforces.com/contests',
    why: 'The global competitive programming arena. Filter Problemset by exact difficulty rating (800 → 1000 → 1200 → 1400) and join Div. 4 / Div. 3 live contests.',
    bestWhen: 'Building raw problem-solving speed, math/greedy thinking, and contest nerves.',
  },
  {
    name: 'AtCoder (ABC + Edu DP)',
    category: 'contest',
    badge: 'Cleanest Contests + DP',
    url: 'https://atcoder.jp/contests/',
    contestsUrl: 'https://atcoder.jp/contests/dp/tasks',
    why: 'Weekly AtCoder Beginner Contests (ABC) have crystal-clear statements without tricky edge-case traps; the Educational DP Contest (26 tasks) is the gold standard for mastering DP.',
    bestWhen: 'Week 6–7 for DP mastery and Saturday virtual/live ABC contests.',
  },
  {
    name: 'CSES Problem Set',
    category: 'mastery',
    badge: '300 Pure Classics',
    url: 'https://cses.fi/problemset/',
    why: 'Zero-fluff collection of 300 classic problems grouped cleanly (Sorting & Searching, DP, Graph Algorithms, Range Queries, Trees, Strings).',
    bestWhen: 'Locking in fundamentals right after studying each topic in Tracewise.',
  },
  {
    name: "Striver's A2Z DSA Sheet",
    category: 'interview',
    badge: 'Zero-to-Hero Progression',
    url: 'https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2',
    why: 'Step-by-step ordered progression starting from basic recursion & arrays all the way to graphs, tries, and DP with structured difficulty ramps.',
    bestWhen: 'When a NeetCode Medium feels too steep and you want 2–3 stepping-stone problems first.',
  },
  {
    name: 'CodeChef Starters',
    category: 'contest',
    badge: 'Beginner Weekly Contests',
    url: 'https://www.codechef.com/contests',
    why: 'Friendly weekly Wednesday Starters contests with Division 4 starting from very accessible implementation & greedy puzzles.',
    bestWhen: 'Getting comfortable with live contest clocks in Weeks 2–5.',
  },
  {
    name: 'USACO Guide',
    category: 'mastery',
    badge: 'Structured Curriculum',
    url: 'https://usaco.guide/',
    why: 'Free Bronze → Silver → Gold modules written by competitive programming medalists with curated graded problems per technique.',
    bestWhen: 'Silver (Prefix Sums, Binary Search, Graphs) & Gold (DP, Shortest Paths, DSU).',
  },
  {
    name: 'CP-Algorithms',
    category: 'mastery',
    badge: 'Templates & Proofs',
    url: 'https://cp-algorithms.com/',
    why: 'Concise mathematical explanations and battle-tested implementations for Graphs, Strings (KMP/Z), Number Theory, and Segment Trees.',
    bestWhen: 'Quick template verification before or right after upsolving a contest problem.',
  },
  {
    name: 'HackerRank Data Structures',
    category: 'interview',
    badge: 'Syntax & Basics',
    url: 'https://www.hackerrank.com/domains/data-structures',
    why: 'Gentle warmups for arrays, linked lists, stacks, queues, and trees with immediate stdin/stdout practice.',
    bestWhen: 'Week 1–2 if you are still warming up your language syntax.',
  },
]

interface StudyWeek {
  week: number
  title: string
  targetProblems: string
  focus: string
  books: string[]
  visualizers: { id: string; label: string }[]
  milestones: string[]
  contestGoal: string
}

const EIGHT_WEEK_PLAN: StudyWeek[] = [
  {
    week: 1,
    title: 'Big-O, Arrays, Hashing, Two Pointers & Sliding Window',
    targetProblems: '22–25 problems (15 Easy, 8–10 Med)',
    focus: 'Stop brute-forcing O(n²) loops. Learn to trade O(n) space (hash map/set) or monotonic pointers (two pointers / sliding window) for O(n) time.',
    books: [
      'Skiena (Algorithm Design Manual): Ch. 1–2 (Intro & Complexity) + Ch. 3 (Data Structures)',
      'Sedgewick (Algorithms 4e): Ch. 1.4 (Analysis of Algorithms) & Ch. 3.4 (Hash Tables)',
      'CLRS 4e (Ref only): Ch. 3 (Asymptotic Notation)',
    ],
    visualizers: [
      { id: 'hash-table', label: 'Hash Table' },
      { id: 'two-pointers', label: 'Two Pointers' },
      { id: 'sliding-window', label: 'Sliding Window' },
      { id: 'prefix-sums', label: 'Prefix Sums' },
      { id: 'kadane', label: "Kadane's Algo" },
    ],
    milestones: [
      'Solve NeetCode Arrays & Hashing (9 problems) without peaking at code',
      'Solve 8 Two Pointers & Sliding Window problems (e.g., 3Sum, Longest Substring Without Repeating Characters)',
      'Write Prefix Sum & HashMap frequency patterns cleanly from memory',
    ],
    contestGoal: 'Warmup: solve 5 Codeforces 800-rated problems timed (15 min each).',
  },
  {
    week: 2,
    title: 'Stacks, Monotonic Stack, Linked Lists & Binary Search',
    targetProblems: '22–25 problems (10 Easy, 12–15 Med)',
    focus: 'Master pointer manipulation without null crashes and realize Binary Search works on ANY monotonic true/false answer space—not just sorted arrays.',
    books: [
      'Sedgewick 4e: Ch. 1.3 (Bags, Queues & Stacks) & Ch. 2.1–2.3 (Sorting)',
      'Karumanchi (DSA Made Easy): Ch. 3 (Linked Lists), Ch. 4 (Stacks), Ch. 5 (Queues)',
      'Skiena: Ch. 4 (Sorting & Searching — especially Binary Search variations)',
    ],
    visualizers: [
      { id: 'stack', label: 'Stack' },
      { id: 'monotonic-stack', label: 'Monotonic Stack' },
      { id: 'linked-list', label: 'Linked List' },
      { id: 'binary-search', label: 'Binary Search' },
      { id: 'binary-search-answer', label: 'Binary Search on Answer' },
    ],
    milestones: [
      'Implement Linked List reversal, cycle detection (Floyd), and merge from scratch',
      'Master Monotonic Stack pattern (Next Greater Element, Daily Temperatures, Largest Rectangle)',
      'Solve 6 Binary Search on Answer problems (Koko Eating Bananas, Capacity to Ship Packages)',
    ],
    contestGoal: 'First Virtual Contest: LeetCode Biweekly (aim to solve Q1 + Q2 in 90 min).',
  },
  {
    week: 3,
    title: 'Recursion, Binary Trees, BST, Tries & Heaps',
    targetProblems: '22–25 problems (8 Easy, 15 Med, 2 Hard)',
    focus: 'Rewire your brain for recursion: trust the recursive call on left/right subtrees and combine results cleanly. Learn when a Priority Queue (Heap) replaces repeated sorting.',
    books: [
      'Karumanchi: Ch. 6 (Trees) & Ch. 7 (Priority Queues & Heaps)',
      'Sedgewick 4e: Ch. 2.4 (Priority Queues), Ch. 3.2 (BSTs), Ch. 5.2 (Tries)',
      'Skiena: Ch. 3.4–3.5 (Trees & Priority Queues)',
    ],
    visualizers: [
      { id: 'tree-traversal', label: 'Tree Traversal' },
      { id: 'bst', label: 'BST' },
      { id: 'binary-heap', label: 'Binary Heap' },
      { id: 'trie', label: 'Trie' },
      { id: 'heap-sort', label: 'Heap Sort' },
    ],
    milestones: [
      'Solve 12 Binary Tree / BST problems (DFS height/diameter, LCA, level-order BFS, validate BST)',
      'Solve 6 Heap problems (Top-K Frequent, Kth Largest, Merge K Sorted Lists, Median Stream)',
      'Implement a Trie (insert, search, startsWith) in under 8 minutes',
    ],
    contestGoal: 'Enter 1 live AtCoder Beginner Contest (ABC) — solve Tasks A, B & C.',
  },
  {
    week: 4,
    title: 'Graphs I — Grids, BFS, DFS, Topo Sort & Union-Find',
    targetProblems: '20–24 problems (4 Easy, 16 Med, 2–4 Hard)',
    focus: 'Recognize that 2D grids, dependency schedules, and connected components are all graphs. Master adjacency lists, visited sets, multi-source BFS, Kahn’s topological sort, and DSU.',
    books: [
      'Sedgewick 4e: Ch. 1.5 (Union-Find) & Ch. 4.1–4.2 (Undirected & Directed Graphs)',
      'Skiena: Ch. 7 (Graph Traversal — BFS, DFS, Topological Sort)',
      'Grokking AI Algorithms 2e: Ch. 2 (Uninformed Search: BFS & DFS — bridges to AI!)',
    ],
    visualizers: [
      { id: 'bfs', label: 'BFS' },
      { id: 'dfs', label: 'DFS' },
      { id: 'topological-sort', label: 'Topological Sort' },
      { id: 'union-find', label: 'Union-Find (DSU)' },
      { id: 'cycle-detection', label: 'Cycle Detection' },
    ],
    milestones: [
      'Solve 8 Grid/Graph BFS & DFS problems (Number of Islands, Rotting Oranges, Pacific Atlantic)',
      'Solve Course Schedule I & II with Kahn’s BFS + 3-color cycle detection',
      'Implement Path-Compressed Union-Find and solve 4 DSU problems (Redundant Connection, Accounts Merge)',
    ],
    contestGoal: 'Join 1 live LeetCode Weekly Contest + upsolve the first problem you couldn’t finish.',
  },
  {
    week: 5,
    title: 'Graphs II (Shortest Paths & MST) + Greedy & Intervals',
    targetProblems: '18–22 problems (14 Med, 4–6 Hard)',
    focus: 'Master Dijkstra (lazy heap), Kruskal/Prim MST, and interval sorting/sweeping. Learn how to prove a Greedy choice instead of guessing.',
    books: [
      'Sedgewick 4e: Ch. 4.3 (Minimum Spanning Trees) & Ch. 4.4 (Shortest Paths)',
      'Skiena: Ch. 8 (Weighted Graph Algorithms)',
      'Grokking AI Algorithms 2e: Ch. 3 (Informed Search: A* & Heuristics — great ML/Robotics crossover)',
      'CLRS 4e (Ref): Ch. 15 (Greedy) & Ch. 22 (Single-Source Shortest Paths)',
    ],
    visualizers: [
      { id: 'dijkstra', label: 'Dijkstra' },
      { id: 'a-star', label: 'A* Search' },
      { id: 'bellman-ford', label: 'Bellman-Ford' },
      { id: 'kruskal', label: 'Kruskal MST' },
      { id: 'interval-scheduling', label: 'Intervals' },
    ],
    milestones: [
      'Write Dijkstra from memory and solve Network Delay Time, Cheapest Flights K Stops, Swim in Rising Water',
      'Solve 6 Interval & Greedy classics (Merge Intervals, Non-Overlapping Intervals, Jump Game, Gas Station)',
      'Try Tracewise PCB Pathfinding Grid to visually contrast BFS, Dijkstra, and A*',
    ],
    contestGoal: 'Join 1 Codeforces Div. 3 or Div. 4 contest + upsolve 2 problems afterward.',
  },
  {
    week: 6,
    title: 'Backtracking & Dynamic Programming I (1D DP & Knapsack)',
    targetProblems: '20–24 problems (16 Med, 4–6 Hard)',
    focus: 'Conquer DP systematically: define state dp[i] in plain English → write recurrence → base case → memoize top-down → convert to bottom-up table.',
    books: [
      'Skiena: Ch. 9 (Combinatorial Search / Backtracking) & Ch. 10 (Dynamic Programming — read this chapter carefully!)',
      'Karumanchi: Ch. 19 (Dynamic Programming patterns)',
      'CLRS 4e (Ref): Ch. 14 (Dynamic Programming — Optimal Substructure)',
    ],
    visualizers: [
      { id: 'subsets-permutations', label: 'Backtracking' },
      { id: 'n-queens', label: 'N-Queens' },
      { id: 'fibonacci-dp', label: '1D DP' },
      { id: 'coin-change', label: 'Coin Change' },
      { id: 'knapsack-01', label: '0/1 Knapsack' },
      { id: 'lis', label: 'LIS' },
    ],
    milestones: [
      'Solve 8 Backtracking problems (Subsets, Permutations, Combination Sum, Word Search, N-Queens)',
      'Solve AtCoder Educational DP Tasks A–F (Frog 1/2, Vacation, Knapsack 1/2, LCS)',
      'Solve 10 LeetCode 1D/Knapsack DP problems (House Robber, Coin Change, Partition Equal Subset Sum, LIS)',
    ],
    contestGoal: '1 live LeetCode Weekly Contest — aim for Q1 + Q2 + solid attempt at Q3.',
  },
  {
    week: 7,
    title: 'Dynamic Programming II (2D/String/Interval) & Advanced Trees/Strings',
    targetProblems: '18–20 problems (12 Med, 6–8 Hard)',
    focus: 'Master 2D string DP (LCS, Edit Distance), Grid paths, Bit manipulation, plus Segment Tree / Fenwick Tree and KMP for competitive edge.',
    books: [
      'Sedgewick 4e: Ch. 5.3 (Substring Search — KMP & Rabin-Karp)',
      'Skiena: Ch. 10.2–10.4 (Edit Distance, Partitioning & Approximate String Matching)',
      'CP-Algorithms: Fenwick Tree, Segment Tree & KMP reference pages',
    ],
    visualizers: [
      { id: 'lcs', label: 'LCS' },
      { id: 'edit-distance', label: 'Edit Distance' },
      { id: 'kmp', label: 'KMP String Match' },
      { id: 'segment-tree', label: 'Segment Tree' },
      { id: 'fenwick-tree', label: 'Fenwick Tree' },
    ],
    milestones: [
      'Solve 8 2D DP problems (Unique Paths, LCS, Edit Distance, Coin Change II, Target Sum, Burst Balloons)',
      'Complete CSES Dynamic Programming section (first 10 problems)',
      'Implement a Fenwick Tree (BIT) or Segment Tree once so range-query contest Q3/Q4s are unlocked',
    ],
    contestGoal: '1 live LeetCode Contest + 1 AtCoder ABC or Codeforces Div. 3.',
  },
  {
    week: 8,
    title: 'Contest Readiness, Pattern Mixing & Weak-Spot Sprints',
    targetProblems: '20–25 mixed blind problems (timed)',
    focus: 'Real contests don’t tell you the topic tag! Practice blind recognition under clock pressure, upsolve every missed Q3, and review your Tracewise Spaced Repetition queue.',
    books: [
      'Skiena: Part II — The Hitchhiker’s Guide to Algorithms (browse catalog to sharpen pattern recognition)',
      'Your own Tracewise Notes Vault & Mistake Log',
    ],
    visualizers: [
      { id: 'quick-sort', label: 'Quicksort' },
      { id: 'merge-sort', label: 'Merge Sort' },
      { id: 'lru-cache', label: 'LRU Cache' },
      { id: 'bitmask-dp', label: 'Bitmask DP' },
    ],
    milestones: [
      'Complete 3 full 90-minute Virtual Contests (LeetCode or Codeforces) with zero hints',
      'Re-solve the 15 hardest problems you previously failed from your Notes / SRS queue',
      'Consistently solve LeetCode Q1 + Q2 in under 25 minutes and Q3 within the contest clock',
    ],
    contestGoal: 'Target milestone: 3/4 on LeetCode Weekly Contest or 1200+ Pupil trajectory on Codeforces!',
  },
]

const PATTERN_TRIGGERS: { clue: string; pattern: string; algoId: string; complexity: string }[] = [
  { clue: 'Sorted array / find boundary / minimize the maximum value', pattern: 'Binary Search / BS on Answer', algoId: 'binary-search-answer', complexity: 'O(n log R)' },
  { clue: 'Longest / shortest contiguous subarray or substring with constraint', pattern: 'Sliding Window', algoId: 'sliding-window', complexity: 'O(n)' },
  { clue: 'Pair sum / palindrome / remove duplicates in-place on sorted array', pattern: 'Two Pointers', algoId: 'two-pointers', complexity: 'O(n)' },
  { clue: 'Multiple range sum queries / subarray sum equals K', pattern: 'Prefix Sums + Hash Map', algoId: 'prefix-sums', complexity: 'O(n)' },
  { clue: 'Next greater/smaller element, histogram area, span of stock prices', pattern: 'Monotonic Stack', algoId: 'monotonic-stack', complexity: 'O(n)' },
  { clue: 'Top K items, Kth largest, merge K sorted lists, streaming median', pattern: 'Binary Heap (Priority Queue)', algoId: 'binary-heap', complexity: 'O(n log k)' },
  { clue: 'Shortest path in an UNWEIGHTED graph or 2D grid', pattern: 'Breadth-First Search (BFS)', algoId: 'bfs', complexity: 'O(V + E)' },
  { clue: 'Shortest path with NON-NEGATIVE edge weights', pattern: "Dijkstra's Algorithm", algoId: 'dijkstra', complexity: 'O((V+E) log V)' },
  { clue: 'Task ordering / course prerequisites / build dependency graph', pattern: 'Topological Sort (Kahn)', algoId: 'topological-sort', complexity: 'O(V + E)' },
  { clue: 'Dynamic connectivity, grouping accounts, detecting undirected cycles', pattern: 'Union-Find (DSU)', algoId: 'union-find', complexity: 'O(α(n))' },
  { clue: 'Prefix lookup, autocomplete, word dictionary search', pattern: 'Trie (Prefix Tree)', algoId: 'trie', complexity: 'O(L)' },
  { clue: 'Generate all subsets, permutations, combinations, or valid boards', pattern: 'Backtracking', algoId: 'subsets-permutations', complexity: 'O(2ⁿ) / O(n!)' },
  { clue: 'Count ways / min cost / max value with overlapping subproblems', pattern: 'Dynamic Programming', algoId: 'knapsack-01', complexity: 'O(states × trans)' },
  { clue: 'Point updates + range sum/min/max queries on an array', pattern: 'Segment Tree / Fenwick Tree', algoId: 'segment-tree', complexity: 'O(log n)' },
]

export default function DsaPracticeHubPage() {
  const done = useProgress((s) => s.done)
  const dsaTracker = useStudyStore((s) => s.dsaTracker) ?? { easy: 0, medium: 0, hard: 0, contests: 0 }
  const bumpDsaCount = useStudyStore((s) => s.bumpDsaCount)

  const [siteFilter, setSiteFilter] = useState<'all' | 'interview' | 'contest' | 'mastery'>('all')
  const [patternQ, setPatternQ] = useState('')

  const totalSolved = dsaTracker.easy + dsaTracker.medium + dsaTracker.hard
  const goalTarget = 180
  const goalPct = Math.min(100, Math.round((totalSolved / goalTarget) * 100))

  const totalMilestones = EIGHT_WEEK_PLAN.reduce((n, w) => n + w.milestones.length, 0)
  const doneMilestones = EIGHT_WEEK_PLAN.reduce(
    (n, w) => n + w.milestones.filter((_, idx) => `dsa-plan:w${w.week}:m${idx}` in done).length,
    0,
  )

  const shownSites = PRACTICE_SITES.filter((s) => siteFilter === 'all' || s.category === siteFilter)
  const shownPatterns = PATTERN_TRIGGERS.filter((p) => {
    const q = patternQ.trim().toLowerCase()
    if (!q) return true
    return p.clue.toLowerCase().includes(q) || p.pattern.toLowerCase().includes(q)
  })

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      <nav aria-label="Breadcrumb" className="pt-8 font-mono text-[12.5px] text-silk-dim">
        <Link to="/dsa/algorithms" className="inline-flex items-center gap-1.5 hover:text-copper-bright">
          <ArrowLeft className="size-3.5" aria-hidden /> Algorithm Atlas
        </Link>
        <span className="mx-2">/</span>
        <span className="text-silk">2-Month DSA Mastery &amp; Competitive Practice Hub</span>
      </nav>

      <PageHeader
        title="DSA Mastery & Practice Hub"
        lede="Direct launchpad to LeetCode, Codeforces, AtCoder, CSES, and NeetCode—paired with an 8-week (60-day) study plan designed to fit alongside Machine Learning, Linux, and DevOps."
      />

      {/* 1. 60-Day Problem & Contest Scoreboard */}
      <BoardPanel className="mb-10 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.09em] text-copper">
              <Target className="size-3.5" aria-hidden /> 2-Month (60-Day) DSA Counter · Saved locally
            </p>
            <h2 className="mt-1 font-display text-2xl font-[740] [font-stretch:84%]">
              {totalSolved} / {goalTarget} problems solved ({goalPct}%)
            </h2>
          </div>
          <span className="font-mono text-[12px] text-silk-dim">
            8-week plan milestones: <strong className="text-copper-bright">{doneMilestones}/{totalMilestones}</strong> · Contests:{' '}
            <strong className="text-ok">{dsaTracker.contests}</strong>
          </span>
        </div>

        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-line">
          <div className="h-full rounded-full bg-gradient-to-r from-copper to-ok transition-[width] duration-300" style={{ width: `${Math.max(goalPct, totalSolved > 0 ? 2 : 0)}%` }} />
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 font-mono">
          {(
            [
              { key: 'easy' as const, label: 'Easy Solved', tone: 'text-ok', target: 'Target ~45' },
              { key: 'medium' as const, label: 'Medium Solved', tone: 'text-copper-bright', target: 'Target ~110' },
              { key: 'hard' as const, label: 'Hard Solved', tone: 'text-led', target: 'Target ~25' },
              { key: 'contests' as const, label: 'Contests / Virtuals', tone: 'text-silk', target: 'Target 8+' },
            ] as const
          ).map((item) => (
            <div key={item.key} className="flex items-center justify-between rounded-[5px] border border-line bg-mask-sunken/70 px-3.5 py-2.5">
              <div>
                <div className="text-[11px] uppercase text-silk-dim">{item.label}</div>
                <div className={cn('text-2xl font-bold tabular-nums', item.tone)}>{dsaTracker[item.key]}</div>
                <div className="text-[10.5px] text-silk-dim/75">{item.target}</div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label={`Decrease ${item.label}`}
                  onClick={() => bumpDsaCount(item.key, -1)}
                  className="grid size-8 place-items-center rounded-[4px] border border-line bg-mask text-silk-dim hover:border-copper hover:text-silk"
                >
                  <Minus className="size-3.5" aria-hidden />
                </button>
                <button
                  type="button"
                  aria-label={`Increase ${item.label}`}
                  onClick={() => bumpDsaCount(item.key, 1)}
                  className="grid size-8 place-items-center rounded-[4px] border border-copper/60 bg-copper/15 text-copper-bright hover:bg-copper/25"
                >
                  <Plus className="size-3.5" aria-hidden />
                </button>
              </div>
            </div>
          ))}
        </div>
      </BoardPanel>

      {/* 2. Competitive & Practice Websites Launchpad */}
      <section aria-labelledby="platforms-heading" className="mb-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionRule
            id="platforms-heading"
            title="Practice & contest platforms"
            note="Jump straight into LeetCode, NeetCode, Codeforces, AtCoder & CSES"
          />
          <div className="mb-5 flex flex-wrap gap-1.5 font-mono text-[12px]">
            {(
              [
                ['all', 'All Platforms'],
                ['interview', 'Interviews & Sheets'],
                ['contest', 'Rated Contests'],
                ['mastery', 'Deep Mastery & Refs'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSiteFilter(id)}
                className={cn(
                  'rounded-[4px] border px-2.5 py-1 transition-colors',
                  siteFilter === id
                    ? 'border-copper bg-copper font-semibold text-mask'
                    : 'border-line bg-mask-sunken text-silk-dim hover:border-copper/60 hover:text-silk',
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <ul className={cn('grid gap-3.5 md:grid-cols-2', shownSites.length % 3 === 0 && 'xl:grid-cols-3')}>
          {shownSites.map((s) => (
            <li key={s.name} className="chip-card flex flex-col rounded-[6px] border border-line bg-mask-raised/60 p-4 hover:border-copper">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-block rounded-[2px] border border-copper/50 bg-copper/10 px-1.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.06em] text-copper-bright">
                    {s.badge}
                  </span>
                  <h3 className="mt-1.5 font-display text-xl font-[740] [font-stretch:84%] text-silk">{s.name}</h3>
                </div>
                <Trophy className="size-4 shrink-0 text-copper/80" aria-hidden />
              </div>
              <p className="mt-2 text-[14px] leading-relaxed text-silk-dim">{s.why}</p>
              <p className="mt-2 rounded-[4px] border border-line/70 bg-mask-sunken/70 px-2.5 py-1.5 text-[12.5px] text-silk">
                <strong className="font-mono text-[10.5px] uppercase text-copper">When to use: </strong>
                {s.bestWhen}
              </p>
              <div className="mt-auto flex flex-wrap gap-2 pt-3.5 font-mono text-[12px]">
                <a
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-[4px] bg-copper px-3 py-1.5 font-semibold text-mask hover:bg-copper-bright"
                >
                  Open {s.name.split(' ')[0]} <ExternalLink className="size-3.5" aria-hidden />
                </a>
                {s.contestsUrl && (
                  <a
                    href={s.contestsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-[4px] border border-line-strong bg-mask-sunken px-3 py-1.5 text-silk hover:border-copper hover:text-copper-bright"
                  >
                    <Swords className="size-3.5 text-copper" aria-hidden /> Contests / DP
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* 3. How to Use Your 5 DSA Books + Daily Split Alongside ML/Linux/DevOps */}
      <section aria-labelledby="daily-split-heading" className="mb-14">
        <SectionRule
          id="daily-split-heading"
          title="Daily split alongside ML, Linux & DevOps"
          note="How to solve 180+ DSA problems in 60 days without burning out or stalling your other skills"
        />
        <div className="grid gap-4 lg:grid-cols-2">
          <BoardPanel className="p-5">
            <p className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.09em] text-copper">
              <Compass className="size-3.5" aria-hidden /> The 90–120 Min Daily DSA Block (2 Months)
            </p>
            <ol className="mt-3 space-y-2.5 text-[14.5px] text-silk-dim">
              <li>
                <strong className="text-silk">1. First 15 min — Review + Visualize:</strong> Watch 1 Tracewise animated algorithm or re-solve 1 problem you struggled with 3 days ago (spaced repetition beats cramming).
              </li>
              <li>
                <strong className="text-silk">2. Next 60–75 min — 2–3 Focused Problems (25-min rule):</strong> Think for 20–25 min on paper first. If stuck, read ONLY the <em>idea/hint</em> (not code!), close it, and code the solution yourself.
              </li>
              <li>
                <strong className="text-silk">3. Final 15 min — Pattern Log:</strong> Write 2 lines in Tracewise Notes: <em>&ldquo;What clue revealed the pattern? What edge case tripped me?&rdquo;</em>
              </li>
              <li>
                <strong className="text-silk">4. Rest of your day — ML / Linux / DevOps:</strong> Do DSA early when mental energy is sharpest, then switch to building Linux/DevOps/ML projects so both tracks reinforce each other.
              </li>
            </ol>
          </BoardPanel>

          <BoardPanel className="p-5">
            <p className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.09em] text-copper">
              <BookOpen className="size-3.5" aria-hidden /> Book Role Strategy (Don&apos;t Read Cover-to-Cover!)
            </p>
            <ul className="mt-3 space-y-2 text-[14px] text-silk-dim">
              <li>
                <strong className="text-copper-bright">The Algorithm Design Manual (Skiena):</strong> Your <em>#1 concept spine</em>. Read Part I chapters for intuition &amp; war stories before coding each week.
              </li>
              <li>
                <strong className="text-copper-bright">Algorithms, 4th Ed. (Sedgewick &amp; Wayne):</strong> Your <em>clean-code &amp; diagram guide</em> for Union-Find, Sorting, Trees, Graphs, and Strings.
              </li>
              <li>
                <strong className="text-copper-bright">DSA Made Easy (Karumanchi):</strong> Your <em>pattern drill lookup</em> when stuck on Linked Lists, Stacks, Trees, or DP variations.
              </li>
              <li>
                <strong className="text-copper-bright">CLRS 4th Ed.:</strong> <em>Reference encyclopedia only</em> — open when you want a formal proof or complexity derivation, never read sequentially in a 2-month sprint.
              </li>
              <li>
                <strong className="text-copper-bright">Grokking AI Algorithms 2e (Hurbans):</strong> Your <em>DSA → ML bridge</em> (BFS/DFS/A* heuristics &amp; search) — read alongside Weeks 4–5!
              </li>
            </ul>
          </BoardPanel>
        </div>
      </section>

      {/* 4. Interactive 8-Week (60-Day) DSA Roadmap */}
      <section aria-labelledby="eight-week-heading" className="mb-14">
        <SectionRule
          id="eight-week-heading"
          title="8-week (60-day) DSA mastery schedule"
          note="Check off milestones as you complete each week — synced with Tracewise progress"
        />
        <div className="space-y-4">
          {EIGHT_WEEK_PLAN.map((w) => {
            const wkDone = w.milestones.filter((_, idx) => `dsa-plan:w${w.week}:m${idx}` in done).length
            const allDone = wkDone === w.milestones.length
            return (
              <BoardPanel key={w.week} className={cn('p-5', allDone && 'border-ok/60')}>
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11.5px]">
                      <span className="rounded-[3px] bg-copper px-2 py-0.5 font-bold uppercase text-mask">Week {w.week}</span>
                      <span className="text-copper-bright">{w.targetProblems}</span>
                      {allDone && (
                        <span className="inline-flex items-center gap-1 text-ok">
                          <CheckCircle2 className="size-3.5" aria-hidden /> Complete
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1.5 font-display text-2xl font-[740] [font-stretch:84%]">{w.title}</h3>
                    <p className="mt-1 max-w-[74ch] text-[14.5px] text-silk-dim">{w.focus}</p>
                  </div>
                  <span className="font-mono text-[12px] text-silk-dim tabular-nums">
                    {wkDone}/{w.milestones.length} soldered
                  </span>
                </div>

                <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
                  {/* Checkable Milestones */}
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-copper">Weekly milestones</p>
                    <ul className="mt-2 space-y-2">
                      {w.milestones.map((m, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-[14.5px]">
                          <SolderPad id={`dsa-plan:w${w.week}:m${idx}`} label={`Week ${w.week}: ${m}`} className="mt-0.5" />
                          <span className={cn(`dsa-plan:w${w.week}:m${idx}` in done ? 'text-silk-dim line-through' : 'text-silk')}>{m}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-3 rounded-[4px] border border-copper/40 bg-copper/10 px-3 py-2 font-mono text-[12px] text-copper-bright">
                      <Swords className="mr-1.5 inline size-3.5" aria-hidden />
                      {w.contestGoal}
                    </p>
                  </div>

                  {/* Book Chapters + Tracewise Visualizers */}
                  <div className="space-y-3">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-copper">Exact chapters in your books</p>
                      <ul className="mt-1.5 space-y-1 text-[13.5px] text-silk-dim">
                        {w.books.map((b) => (
                          <li key={b} className="flex gap-2">
                            <span className="text-copper" aria-hidden>›</span>
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-copper">Animate &amp; practice in Tracewise</p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {w.visualizers.map((v) => (
                          <Link
                            key={v.id}
                            to={`/dsa/algorithms/${v.id}`}
                            className="rounded-[4px] border border-line-strong bg-mask-sunken px-2.5 py-1 font-mono text-[12px] text-silk transition-colors hover:border-copper hover:text-copper-bright"
                          >
                            {v.label} →
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </BoardPanel>
            )
          })}
        </div>
      </section>

      {/* 5. Pattern Recognition Cheat-Sheet */}
      <section aria-labelledby="patterns-heading">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionRule
            id="patterns-heading"
            title="Pattern recognition cheat-sheet"
            note="When you read a problem statement on LeetCode or Codeforces, match the clue to the pattern"
          />
          <label className="relative mb-5 w-full max-w-xs">
            <span className="sr-only">Filter patterns</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-silk-dim" aria-hidden />
            <input
              type="search"
              value={patternQ}
              onChange={(e) => setPatternQ(e.target.value)}
              placeholder="Search clue (e.g. shortest path, Kth)…"
              className="h-9 w-full rounded-[4px] border border-line bg-mask-sunken pl-9 pr-3 text-[13.5px] text-silk outline-none focus:border-copper"
            />
          </label>
        </div>

        <div className="overflow-x-auto rounded-[6px] border border-line bg-mask-raised/45">
          <table className="w-full min-w-[640px] border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-line bg-mask-sunken/70 font-mono text-[11px] uppercase tracking-[0.08em] text-copper">
                <th className="px-4 py-2.5">When the problem mentions…</th>
                <th className="px-4 py-2.5">Reach for pattern</th>
                <th className="px-4 py-2.5">Target time</th>
                <th className="px-4 py-2.5 text-right">Visualizer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {shownPatterns.map((p) => (
                <tr key={p.clue} className="hover:bg-mask-sunken/50">
                  <td className="px-4 py-2.5 text-silk">{p.clue}</td>
                  <td className="px-4 py-2.5 font-semibold text-copper-bright">{p.pattern}</td>
                  <td className="px-4 py-2.5 font-mono text-[12.5px] text-silk-dim">{p.complexity}</td>
                  <td className="px-4 py-2.5 text-right">
                    <Link
                      to={`/dsa/algorithms/${p.algoId}`}
                      className="font-mono text-[12px] text-copper-bright hover:underline"
                    >
                      Animate →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

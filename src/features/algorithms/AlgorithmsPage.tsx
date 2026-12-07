import { Link } from 'react-router'
import { ArrowRight, Clapperboard } from 'lucide-react'
import { PageHeader } from '@/components/ui/page'
import { LevelTag } from '@/components/ui/tag'
import { ALGO_CATEGORIES, ALGORITHMS, START_ROUTE, algoKey } from '@/content/algorithms/catalog'
import { LithoFiducial } from '@/features/igloo/SiliconDecor'
import { useProgress } from '@/lib/progress'
import { cn } from '@/lib/utils'
import { useScrollSpy } from '../pages/use-scroll-spy'
import { DsaFoundationsSection } from './DsaFoundationsSection'
import { hasTracer } from './tracers'

const byId = new Map(ALGORITHMS.map((a) => [a.id, a]))

/** The sites worth knowing, grouped by what you use them for. */
const SITES: { use: string; sites: { name: string; url: string; why: string }[] }[] = [
  {
    use: 'See it move',
    sites: [
      { name: 'VisuAlgo', url: 'https://visualgo.net/en', why: 'Step through sorting, trees, graphs and more on your own input, with e-lecture notes.' },
      { name: 'USFCA visualisations', url: 'https://www.cs.usfca.edu/~galles/visualization/Algorithms.html', why: 'Insert into AVL and red-black trees, heaps and hash tables one key at a time.' },
    ],
  },
  {
    use: 'Learn it properly',
    sites: [
      { name: 'USACO Guide', url: 'https://usaco.guide/', why: 'The best ordered path: Bronze to Platinum, each module with explanations and graded problems.' },
      { name: 'CP-Algorithms', url: 'https://cp-algorithms.com/', why: 'Precise articles with proofs and code for nearly every algorithm on this page.' },
      { name: "Competitive Programmer's Handbook", url: 'https://cses.fi/book/book.pdf', why: 'Short, free book that pairs with the CSES problem set chapter by chapter.' },
      { name: 'MIT 6.006', url: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/', why: 'Full university course: lectures, notes, problem sets and exams.' },
      { name: 'Algorithms, Princeton', url: 'https://algs4.cs.princeton.edu/home/', why: 'Sedgewick and Wayne’s book site with Java code; the Coursera course is free to audit.' },
      { name: 'Jeff Erickson’s Algorithms', url: 'https://jeffe.cs.illinois.edu/teaching/algorithms/', why: 'Free textbook for when you want the theory and the proofs.' },
    ],
  },
  {
    use: 'Watch it explained',
    sites: [
      { name: 'Abdul Bari', url: 'https://www.youtube.com/@abdul_bari', why: 'Patient whiteboard walk-throughs of classic algorithms; good first exposure.' },
      { name: 'William Fiset', url: 'https://www.youtube.com/@WilliamFiset-videos', why: 'Graph theory and data structures with animations and source code.' },
      { name: 'NeetCode', url: 'https://www.youtube.com/@NeetCode', why: 'Interview problems solved pattern by pattern.' },
      { name: 'MIT OpenCourseWare', url: 'https://www.youtube.com/@mitocw', why: 'The 6.006 and 6.046 lectures in full.' },
    ],
  },
  {
    use: 'Practise it',
    sites: [
      { name: 'CSES Problem Set', url: 'https://cses.fi/problemset/', why: '300 classic problems, one idea each. Do them in order.' },
      { name: 'NeetCode roadmap', url: 'https://neetcode.io/roadmap', why: '150 LeetCode problems arranged as a dependency tree of patterns.' },
      { name: 'Striver’s A2Z sheet', url: 'https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2', why: 'A long, ordered sheet with a video for every problem.' },
      { name: 'LeetCode', url: 'https://leetcode.com/', why: 'Interview-style problems; filter by topic tag once you have learned the algorithm.' },
      { name: 'AtCoder', url: 'https://atcoder.jp/', why: 'Clean weekly contests; the Educational DP Contest drills 26 DP patterns.' },
      { name: 'Codeforces', url: 'https://codeforces.com/', why: 'Rated contests several times a week and a huge problem archive by difficulty.' },
    ],
  },
]

const METHOD = [
  'Watch the animation here and say out loud what each step does before reading the caption.',
  'Trace the algorithm by hand on paper with a different small input.',
  'Read one linked article for the proof of why it works and its complexity.',
  'Implement it from the pseudocode in your language without looking at the code tab, then compare.',
  'Test the edge cases: empty input, one element, duplicates, the worst case.',
  'Solve the practice problems in order, then come back a week later and solve the hardest one again.',
]

export default function AlgorithmsPage() {
  const done = useProgress((s) => s.done)
  const isDone = (id: string) => algoKey(id) in done
  const total = ALGORITHMS.filter((a) => isDone(a.id)).length
  const active = useScrollSpy(ALGO_CATEGORIES.map((c) => `cat-${c.id}`))

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      <PageHeader
        title="Algorithm atlas"
        lede={`${ALGORITHMS.length} algorithms and data structures. Each one is animated step by step, explained, and given in Python, C++, Java, JavaScript, Go and Rust, with the best place to learn it and problems to practise on.`}
        aside={
          <p className="font-mono text-[13px] text-silk-dim">
            <span className="font-display text-[34px] font-[720] text-silk [font-stretch:84%]">{total}</span> / {ALGORITHMS.length} learned
          </p>
        }
      />

      {/* Interactive Sandboxes: 2-Month DSA Hub, Algorithm Race & Pathfinding Grid */}
      <div className="mb-12 grid divide-y divide-line border-y border-line lg:grid-cols-3 lg:divide-x lg:divide-y-0">
        <Link
          to="/dsa/practice"
          className="group flex items-center justify-between gap-4 px-0 py-4 lg:px-5 lg:first:pl-0 lg:last:pr-0"
        >
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.09em] text-copper-bright">LeetCode · Codeforces · 60-Day Plan</p>
            <h2 className="mt-0.5 font-display text-xl font-[740] [font-stretch:84%] text-silk group-hover:text-copper-bright">
              DSA Practice &amp; Contest Hub
            </h2>
            <p className="mt-1 text-[13.5px] text-silk-dim">
              Direct links to LeetCode, NeetCode, Codeforces, AtCoder &amp; CSES + 8-week mastery schedule and pattern table.
            </p>
          </div>
          <ArrowRight className="size-5 shrink-0 text-copper-bright transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
        <Link
          to="/dsa/algorithms/race"
          className="group flex items-center justify-between gap-4 px-0 py-4 lg:px-5 lg:first:pl-0 lg:last:pr-0"
        >
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.09em] text-copper">Live comparison sandbox</p>
            <h2 className="mt-0.5 font-display text-xl font-[730] [font-stretch:84%] text-silk group-hover:text-copper-bright">
              Side-by-Side Algorithm Race
            </h2>
            <p className="mt-1 text-[13.5px] text-silk-dim">
              Race Insertion vs Quicksort or Linear vs Binary Search on your own custom array at the same clock tick.
            </p>
          </div>
          <ArrowRight className="size-5 shrink-0 text-copper-bright transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
        <Link
          to="/dsa/algorithms/pathfinding"
          className="group flex items-center justify-between gap-4 px-0 py-4 lg:px-5 lg:first:pl-0 lg:last:pr-0"
        >
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.09em] text-copper">BFS · DFS · Dijkstra · A*</p>
            <h2 className="mt-0.5 font-display text-xl font-[730] [font-stretch:84%] text-silk group-hover:text-copper-bright">
              Interactive Pathfinding Grid
            </h2>
            <p className="mt-1 text-[13.5px] text-silk-dim">
              Paint walls and weighted terrain, move Start/Goal pins, and benchmark all 4 pathfinders live.
            </p>
          </div>
          <ArrowRight className="size-5 shrink-0 text-copper-bright transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
      </div>

      {/* Complete DSA Textbook Foundations */}
      <DsaFoundationsSection />

      {/* where to start */}
      <section aria-labelledby="start" className="grid gap-10 border-y border-line py-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div>
          <h2 id="start" className="text-3xl font-[720] [font-stretch:84%]">Where to start</h2>
          <p className="mt-1 max-w-[60ch] text-silk-dim">If you are new, learn these ten in order. Together they cover most interview and contest problems at the easy and medium level.</p>
          <ol className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-x-6 sm:grid-cols-2">
            {START_ROUTE.map((id, i) => {
              const a = byId.get(id)!
              return (
                <li key={id}>
                  <Link to={`/dsa/algorithms/${id}`} className="group flex items-center gap-3 border-b border-line py-2.5">
                    <span
                      className={cn(
                        'grid size-7 shrink-0 place-items-center rounded-full border-2 font-mono text-[12px]',
                        isDone(id) ? 'border-tin bg-tin text-mask' : 'border-copper text-copper-bright',
                      )}
                    >
                      {i + 1}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-[16px] group-hover:text-copper-bright">{a.name}</span>
                    <ArrowRight aria-hidden className="size-4 text-silk-dim opacity-0 transition-opacity group-hover:opacity-100" />
                  </Link>
                </li>
              )
            })}
          </ol>
        </div>
        <div>
          <h3 className="font-display text-[22px] font-[700] [font-stretch:86%]">How to learn each one</h3>
          <ol className="mt-4 space-y-3">
            {METHOD.map((m, i) => (
              <li key={i} className="flex gap-3 text-[15.5px]">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-copper font-mono text-[11px] text-mask">{i + 1}</span>
                {m}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* sites */}
      <section aria-labelledby="sites" className="py-12">
        <h2 id="sites" className="text-3xl font-[720] [font-stretch:84%]">Which site for what</h2>
        <p className="mt-1 text-silk-dim">Every algorithm page links the exact article, video and problems. These are the sites they come from.</p>
        <div className="mt-6 grid divide-y divide-line border-y border-line md:grid-cols-2 md:divide-x">
          {SITES.map((g) => (
            <div key={g.use} className="px-0 py-5 md:px-6 md:first:pl-0 md:last:pr-0">
              <LithoFiducial code={g.use} className="mb-3" />
              <ul className="space-y-3">
                {g.sites.map((s) => (
                  <li key={s.name} className="border-b border-line pb-3 last:border-0 last:pb-0">
                    <a href={s.url} target="_blank" rel="noreferrer" className="group block">
                      <span className="font-semibold text-silk group-hover:text-copper-bright">{s.name}</span>
                      <span className="block text-[14.5px] text-silk-dim">{s.why}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* catalogue */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[200px_minmax(0,1fr)]">
        <nav aria-label="Categories" className="sticky top-14 z-20 -mx-4 border-b border-line bg-mask px-4 lg:top-24 lg:mx-0 lg:self-start lg:border-0 lg:bg-transparent lg:px-0">
          <ol className="no-scrollbar flex gap-1 overflow-x-auto py-2 lg:flex-col lg:py-0">
            {ALGO_CATEGORIES.map((c) => {
              const list = ALGORITHMS.filter((a) => a.category === c.id)
              const n = list.filter((a) => isDone(a.id)).length
              return (
                <li key={c.id} className="shrink-0">
                  <a
                    href={`#cat-${c.id}`}
                    aria-current={active === `cat-${c.id}` ? 'location' : undefined}
                    className={cn(
                      'flex items-baseline justify-between gap-3 whitespace-nowrap border-b-2 px-3 py-1.5 text-[15px] transition-colors lg:border-b-0 lg:border-l-2 lg:py-1.5 lg:pl-3.5 lg:pr-0',
                      active === `cat-${c.id}` ? 'border-copper text-silk' : 'border-transparent text-silk-dim hover:border-line-strong hover:text-silk',
                    )}
                  >
                    {c.label}
                    <span className="tnum font-mono text-[11.5px] text-silk-dim">
                      {n ? `${n}/` : ''}
                      {list.length}
                    </span>
                  </a>
                </li>
              )
            })}
          </ol>
        </nav>

        <div>
          {ALGO_CATEGORIES.map((c) => {
            const list = ALGORITHMS.filter((a) => a.category === c.id)
            return (
              <section key={c.id} id={`cat-${c.id}`} aria-labelledby={`cat-${c.id}-h`} className="mb-14 scroll-mt-32">
                <header className="mb-2 border-b border-line-strong pb-3">
                  <LithoFiducial code={`DIE-ALGO // ${c.label.toUpperCase()}`} className="mb-2.5" />
                  <h2 id={`cat-${c.id}-h`} className="font-display text-[30px] font-[750] tracking-[-0.01em] [font-stretch:80%]">
                    {c.label}
                  </h2>
                  <p className="text-[15px] text-silk-dim">{c.blurb}</p>
                </header>
                <ul className="grid grid-cols-[minmax(0,1fr)] md:grid-cols-2 md:gap-x-8">
                  {list.map((a) => (
                    <li key={a.id} className="border-b border-line">
                      <Link to={`/dsa/algorithms/${a.id}`} className="signal-row group flex min-h-[52px] items-center gap-3 px-0 py-3">
                        <span
                          aria-label={isDone(a.id) ? 'learned' : undefined}
                          className={cn('size-3 shrink-0 rounded-full border-2', isDone(a.id) ? 'border-tin bg-tin' : 'border-copper/70')}
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-display text-[19px] font-[700] leading-tight [font-stretch:86%] group-hover:text-copper-bright">{a.name}</span>
                          <span className="block truncate text-[13.5px] text-silk-dim">
                            {a.prereqs.length ? `after ${a.prereqs.map((p) => byId.get(p)?.name ?? p).join(', ')}` : 'no prerequisites'}
                          </span>
                        </span>
                        {hasTracer(a.id) && <Clapperboard aria-label="animated" className="size-4 shrink-0 text-silk-dim" />}
                        <LevelTag level={a.level} />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
      </div>
    </div>
  )
}

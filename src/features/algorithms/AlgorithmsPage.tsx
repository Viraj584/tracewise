import { Link } from 'react-router'
import { ArrowRight, ArrowUpRight, Clapperboard } from 'lucide-react'
import { PageHeader } from '@/components/ui/page'
import { LevelTag } from '@/components/ui/tag'
import { ALGO_CATEGORIES, ALGORITHMS, START_ROUTE, algoKey } from '@/content/algorithms/catalog'
import { useProgress } from '@/lib/progress'
import { cn } from '@/lib/utils'
import { useScrollSpy } from '../pages/use-scroll-spy'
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
  const pct = ALGORITHMS.length ? Math.round((total / ALGORITHMS.length) * 100) : 0
  const active = useScrollSpy(ALGO_CATEGORIES.map((c) => `cat-${c.id}`))

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      <PageHeader
        title="Algorithm atlas"
        lede={`${ALGORITHMS.length} algorithms and data structures. Each one is animated step by step, explained, and given in Python, C++, Java, JavaScript, Go and Rust, with the best place to learn it and problems to practise on.`}
        aside={
          <div className="text-right font-mono text-[12.5px] text-silk-dim">
            <p className="tnum">
              <span className={cn('font-display text-[34px] font-[720] leading-none [font-stretch:84%]', total === ALGORITHMS.length ? 'text-ok' : 'text-silk')}>
                {total}
              </span>{' '}
              / {ALGORITHMS.length} learned
            </p>
            <p className="tnum mt-1 text-[11px] uppercase tracking-[0.09em] text-copper">{pct}% atlas progress</p>
          </div>
        }
      />

      {/* where to start + study protocol */}
      <section aria-labelledby="start" className="grid gap-10 border-b border-line pb-12 pt-2 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-10">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.11em] text-copper">01 // START ROUTE</p>
          <h2 id="start" className="mt-1 text-3xl font-[720] tracking-[-0.02em] [font-stretch:84%]">
            Where to start
          </h2>
          <p className="mt-1.5 max-w-[60ch] text-silk-dim">
            If you are new, learn these ten in order. Together they cover most interview and contest problems at the easy and medium level.
          </p>
          <ol className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-x-8 border-t border-line sm:grid-cols-2">
            {START_ROUTE.map((id, i) => {
              const a = byId.get(id)!
              const completed = isDone(id)
              return (
                <li key={id}>
                  <Link
                    to={`/dsa/algorithms/${id}`}
                    className="group flex min-h-[48px] items-center gap-3.5 border-b border-line py-2.5 transition-colors hover:border-copper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper-bright"
                  >
                    <span
                      className={cn(
                        'tnum w-6 shrink-0 font-mono text-[12px] font-medium transition-colors',
                        completed ? 'text-ok' : 'text-copper group-hover:text-copper-bright',
                      )}
                    >
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-[15.5px] font-medium text-silk transition-colors group-hover:text-copper-bright">
                      {a.name}
                    </span>
                    <ArrowRight aria-hidden className="size-4 shrink-0 text-copper opacity-0 transition-opacity group-hover:opacity-100" />
                  </Link>
                </li>
              )
            })}
          </ol>
        </div>

        <div className="border-t border-line pt-8 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          <p className="font-mono text-[11px] uppercase tracking-[0.11em] text-copper">02 // STUDY PROTOCOL</p>
          <h3 className="mt-1 font-display text-[22px] font-[700] tracking-[-0.015em] [font-stretch:86%]">How to learn each one</h3>
          <ol className="mt-5 space-y-3.5">
            {METHOD.map((m, i) => (
              <li key={i} className="flex items-start gap-3.5 text-[15px] leading-relaxed text-silk/95">
                <span className="tnum mt-0.5 w-6 shrink-0 font-mono text-[11.5px] text-copper">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span>{m}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* reference sites */}
      <section aria-labelledby="sites" className="py-12">
        <p className="font-mono text-[11px] uppercase tracking-[0.11em] text-copper">03 // REFERENCE SITES</p>
        <h2 id="sites" className="mt-1 text-3xl font-[720] tracking-[-0.02em] [font-stretch:84%]">
          Which site for what
        </h2>
        <p className="mt-1.5 text-silk-dim">Every algorithm page links the exact article, video and problems. These are the sites they come from.</p>
        <div className="mt-8 grid gap-x-10 gap-y-10 md:grid-cols-2">
          {SITES.map((g, idx) => (
            <div key={g.use} className="border-t border-line pt-4">
              <div className="flex items-center justify-between gap-2 pb-3">
                <h3 className="font-mono text-[11.5px] uppercase tracking-[0.1em] text-copper">
                  {String(idx + 1).padStart(2, '0')} // {g.use}
                </h3>
                <span className="tnum font-mono text-[11px] text-silk-dim">{g.sites.length} links</span>
              </div>
              <ul className="space-y-3.5">
                {g.sites.map((s) => (
                  <li key={s.name}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noreferrer"
                      className="group block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper-bright"
                    >
                      <span className="inline-flex items-center gap-1 font-semibold text-silk transition-colors group-hover:text-copper-bright">
                        {s.name}
                        <ArrowUpRight aria-hidden className="size-3.5 text-silk-dim transition-colors group-hover:text-copper-bright" />
                      </span>
                      <span className="mt-0.5 block text-[14.5px] leading-snug text-silk-dim">{s.why}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* catalogue */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-12">
        <nav aria-label="Categories" className="sticky top-14 z-10 -mx-4 border-b border-line bg-mask/95 px-4 backdrop-blur-md lg:top-20 lg:mx-0 lg:self-start lg:border-0 lg:bg-transparent lg:px-0 lg:backdrop-blur-none">
          <p className="hidden border-b border-line pb-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-copper lg:mb-2 lg:block">
            04 // CATEGORIES
          </p>
          <ol className="flex gap-1 overflow-x-auto py-2.5 lg:flex-col lg:gap-0.5 lg:py-0">
            {ALGO_CATEGORIES.map((c) => {
              const list = ALGORITHMS.filter((a) => a.category === c.id)
              const n = list.filter((a) => isDone(a.id)).length
              const isActive = active === `cat-${c.id}`
              const allDone = n > 0 && n === list.length
              return (
                <li key={c.id} className="shrink-0">
                  <a
                    href={`#cat-${c.id}`}
                    aria-current={isActive ? 'location' : undefined}
                    className={cn(
                      'flex min-h-[36px] items-baseline justify-between gap-3 whitespace-nowrap border-l-2 bg-transparent px-3 py-1.5 text-[14.5px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-copper-bright',
                      isActive
                        ? 'border-copper font-medium text-silk'
                        : 'border-transparent text-silk-dim hover:border-line-strong hover:text-silk',
                    )}
                  >
                    <span>{c.label}</span>
                    <span className={cn('tnum font-mono text-[11px]', allDone ? 'text-ok' : isActive ? 'text-copper' : 'text-silk-dim')}>
                      {n ? `${n}/` : ''}
                      {list.length}
                    </span>
                  </a>
                </li>
              )
            })}
          </ol>
        </nav>

        <div className="min-w-0">
          {ALGO_CATEGORIES.map((c, idx) => {
            const list = ALGORITHMS.filter((a) => a.category === c.id)
            const doneCount = list.filter((a) => isDone(a.id)).length
            return (
              <section key={c.id} id={`cat-${c.id}`} aria-labelledby={`cat-${c.id}-h`} className="mb-14 scroll-mt-32">
                <header className="relative mb-2 border-b border-line pb-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="tnum font-mono text-[11px] uppercase tracking-[0.11em] text-copper">
                      CAT // {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className={cn('tnum font-mono text-[11.5px]', doneCount === list.length && list.length > 0 ? 'text-ok' : 'text-silk-dim')}>
                      {doneCount} / {list.length} complete
                    </span>
                  </div>
                  <h2 id={`cat-${c.id}-h`} className="mt-1 font-display text-[28px] font-[740] tracking-[-0.015em] [font-stretch:82%]">
                    {c.label}
                  </h2>
                  <p className="mt-0.5 text-[15px] text-silk-dim">{c.blurb}</p>
                  <span aria-hidden className="absolute -bottom-px left-0 h-px w-24 bg-copper" />
                  <span aria-hidden className="absolute -bottom-[3.5px] left-24 size-[7px] rotate-45 border border-signal bg-mask" />
                </header>
                <ul className="grid grid-cols-[minmax(0,1fr)] gap-x-8 md:grid-cols-2">
                  {list.map((a) => {
                    const completed = isDone(a.id)
                    return (
                      <li key={a.id}>
                        <Link
                          to={`/dsa/algorithms/${a.id}`}
                          className="group flex min-h-[56px] items-center gap-3.5 border-b border-line py-3 transition-colors hover:border-copper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper-bright"
                        >
                          <span
                            aria-label={completed ? 'learned' : undefined}
                            className={cn(
                              'size-2 shrink-0 rotate-45 transition-colors',
                              completed ? 'bg-ok' : 'bg-copper/55 group-hover:bg-copper-bright',
                            )}
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-display text-[18px] font-[700] leading-tight tracking-[-0.01em] [font-stretch:86%] text-silk transition-colors group-hover:text-copper-bright">
                              {a.name}
                            </span>
                            <span className="mt-0.5 block truncate text-[13px] text-silk-dim">
                              {a.prereqs.length ? `after ${a.prereqs.map((p) => byId.get(p)?.name ?? p).join(', ')}` : 'no prerequisites'}
                            </span>
                          </span>
                          {hasTracer(a.id) && (
                            <Clapperboard
                              aria-label="animated"
                              className="size-4 shrink-0 text-signal transition-colors group-hover:text-copper-bright"
                            />
                          )}
                          <LevelTag level={a.level} />
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </section>
            )
          })}
        </div>
      </div>
    </div>
  )
}

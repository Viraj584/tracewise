import { useEffect, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
import { ArrowRight, ArrowUpRight, Box, ChartNoAxesColumnIncreasing, Check, MapPinned, NotebookPen, Search, Star } from 'lucide-react'
import { LevelTag } from '@/components/ui/tag'
import { ALGO_CATEGORIES, ALGORITHMS, START_ROUTE, algoKey } from '@/content/algorithms/catalog'
import { useStudyStore } from '@/lib/study-store'
import { useProgress } from '@/lib/progress'
import { useScrollSpy } from '../pages/use-scroll-spy'
import { DsaFoundationsSection } from './DsaFoundationsSection'
import { ALGO_INPUT_CONFIG } from './custom-inputs'
import { hasTracer } from './tracers'
import './algorithms-index.css'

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
    use: 'Courses and textbooks',
    sites: [
      { name: 'USACO Guide', url: 'https://usaco.guide/', why: 'Bronze to Platinum, each module with explanations and graded problems.' },
      { name: 'CP-Algorithms', url: 'https://cp-algorithms.com/', why: 'Precise articles with proofs and code for nearly every algorithm on this page.' },
      { name: "Competitive Programmer's Handbook", url: 'https://cses.fi/book/book.pdf', why: 'Short, free book that pairs with the CSES problem set chapter by chapter.' },
      { name: 'MIT 6.006', url: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/', why: 'University lectures, notes, problem sets and exams.' },
      { name: 'Algorithms, Princeton', url: 'https://algs4.cs.princeton.edu/home/', why: 'Sedgewick and Wayne’s textbook companion with examples in Java.' },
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
      { name: 'CSES Problem Set', url: 'https://cses.fi/problemset/', why: 'Practice problems grouped by topic, from introductory exercises to advanced techniques.' },
      { name: 'NeetCode roadmap', url: 'https://neetcode.io/roadmap', why: 'LeetCode problems arranged as a dependency tree of patterns.' },
      { name: 'Striver’s A2Z sheet', url: 'https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2', why: 'A long, ordered sheet with a video for every problem.' },
      { name: 'LeetCode', url: 'https://leetcode.com/', why: 'Filter interview problems by topic after you learn a technique.' },
      { name: 'AtCoder', url: 'https://atcoder.jp/', why: 'Weekly contests and a dedicated set of dynamic programming exercises.' },
      { name: 'Codeforces', url: 'https://codeforces.com/', why: 'Rated contests several times a week and a huge problem archive by difficulty.' },
    ],
  },
]

const METHOD = [
  'Watch the animation here and say out loud what each step does before reading the caption.',
  'Trace the algorithm by hand on paper with a different small input.',
  'Read one linked article for the proof of why it works and its complexity.',
  'Implement it from the pseudocode in your language without looking at the code tab, then compare.',
  'Test empty input, one element, duplicates and the worst case.',
  'Solve the practice problems in order, then come back a week later and solve the hardest one again.',
]

const categories = ALGO_CATEGORIES.map((category) => ({
  ...category,
  blurb: category.id === 'searching'
    ? 'Find a value, narrow a search range or scan a sequence with moving pointers.'
    : category.blurb,
  lessons: ALGORITHMS.filter((lesson) => lesson.category === category.id),
}))
const levels = ['foundation', 'core', 'advanced', 'expert']
const normalize = (text: string) => text.toLowerCase().replace(/[\s'’–-]+/g, '')

/** The same input and target as the first lesson. Labels stay upright above the thin plates. */
function SearchExample() {
  const { defaultArray, defaultTarget } = ALGO_INPUT_CONFIG['linear-search']
  const target = defaultArray.findIndex((value) => value === defaultTarget)
  return (
    <Link to="/dsa/algorithms/linear-search" className="atlas-example hidden md:block" aria-label="Preview linear search">
      <svg role="img" viewBox="0 0 416 144" className="w-full">
        <title>{`Linear search finds ${defaultTarget} at index ${target}`}</title>
        <path d="M8 104H407 M8 109V99 M407 109V99" stroke="var(--line-strong)" />
        {defaultArray.map((value, i) => {
          const active = i === target
          const height = 6 + value * 1.6
          return (
            <g key={i} transform={`translate(${38 + i * 48},104)`}>
              <g className={active ? 'atlas-match' : ''} color={active ? 'var(--copper-bright)' : 'var(--silk-dim)'}>
                <path d={`M-5 0v-${height}l9 -5v${height}z`} fill="currentColor" fillOpacity={active ? 1 : 0.43} />
                <path d={`M4 -5v-${height}l5 2v${height}z`} fill="currentColor" fillOpacity={active ? 0.65 : 0.22} />
                <path d={`M-5 -${height}l9 -5 5 2-9 5z`} fill="currentColor" />
                <text y={-height - 15} textAnchor="middle" fill="currentColor">{value}</text>
              </g>
              {active && (
                <>
                  <path d="M-4 10 0 5 4 10" stroke="var(--copper-bright)" fill="none" />
                  <text y="29" textAnchor="middle" fill="var(--copper-bright)">i = {i}</text>
                </>
              )}
            </g>
          )
        })}
      </svg>
    </Link>
  )
}

export default function AlgorithmsPage() {
  const done = useProgress((s) => s.done)
  const bookmarks = useStudyStore((s) => s.bookmarks)
  const toggleBookmark = useStudyStore((s) => s.toggleBookmark)
  const isDone = (id: string) => algoKey(id) in done
  const isFavorite = (id: string) => algoKey(id) in bookmarks
  const total = ALGORITHMS.filter((a) => isDone(a.id)).length
  const next = START_ROUTE.find((id) => !isDone(id))

  const [params, setParams] = useSearchParams()
  // Keep typing synchronous while React Router updates the shareable filters.
  const [query, setQuery] = useState(params.get('q') ?? '')
  const level = params.get('level') ?? ''
  const favoritesOnly = params.get('favorites') === '1'
  const filter = (name: string, value: string) => {
    const updated = new URLSearchParams(params)
    if (value) updated.set(name, value)
    else updated.delete(name)
    setParams(updated, { replace: true, preventScrollReset: true })
  }
  const search = normalize(query)
  const visible = categories.map((category) => ({
    ...category,
    lessons: category.lessons.filter((lesson) =>
      (!favoritesOnly || isFavorite(lesson.id))
      && (!levels.includes(level) || lesson.level === level)
      && (!search || [lesson.id, lesson.name, category.id, category.label].some((label) => normalize(label).includes(search))),
    ),
  })).filter((group) => group.lessons.length)
  const count = visible.reduce((sum, group) => sum + group.lessons.length, 0)
  const active = useScrollSpy(visible.map((group) => `cat-${group.id}`))
  const { hash } = useLocation()
  useEffect(() => {
    if (!hash) return
    const target = document.getElementById(hash.slice(1))
    const panel = target?.closest('details')
    if (panel) panel.open = true
    target?.scrollIntoView({ block: 'start' })
  }, [hash])

  return (
    <div className="atlas-library mx-auto max-w-[1360px] px-4 pb-24 md:px-8">
      <header className="grid items-center gap-6 pt-7 pb-5 md:grid-cols-[minmax(0,1fr)_36%] md:pt-10">
        <div>
          <h1 className="text-[clamp(2.3rem,5vw,3.75rem)] font-[750] tracking-[-0.03em] [font-stretch:82%]">Algorithm atlas</h1>
          <p className="mt-2 max-w-[48ch] text-base text-silk-dim md:text-lg">
            Step through a 3D example, follow the code and practice in six languages.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-6">
            {next && (
              <Link to={`/dsa/algorithms/${next}`} className="atlas-start">
                {next === START_ROUTE[0] ? 'Start with' : 'Continue with'} {byId.get(next)?.name}
                <ArrowRight aria-hidden className="size-4 shrink-0" />
              </Link>
            )}
            <span className="tnum py-2 text-sm text-silk-dim">{total} of {ALGORITHMS.length} learned</span>
          </div>
        </div>
        <SearchExample />
      </header>

      <nav aria-label="Algorithm labs" className="flex flex-wrap gap-x-6 border-y border-line py-1 text-sm">
        <Link to="/dsa/practice"><NotebookPen aria-hidden />Practice plan</Link>
        <Link to="/dsa/algorithms/race"><ChartNoAxesColumnIncreasing aria-hidden />Algorithm race</Link>
        <Link to="/dsa/algorithms/pathfinding"><MapPinned aria-hidden />Pathfinding</Link>
      </nav>
      <div className="atlas-guides">
        <details name="atlas-guides" id="start">
          <summary>First {START_ROUTE.length} lessons</summary>
          <div className="grid gap-8 pb-8 lg:grid-cols-2">
            <ol className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
              {START_ROUTE.map((id, i) => (
                <li key={id} className="border-b border-line">
                  <Link to={`/dsa/algorithms/${id}`} className="flex min-h-12 items-center gap-3 py-2 hover:text-copper-bright">
                    <span className="tnum min-w-5 text-sm text-silk-dim">{i + 1}</span>
                    {byId.get(id)?.name}
                    {isDone(id) && <Check aria-label="Learned" className="size-4 shrink-0 text-ok" />}
                  </Link>
                </li>
              ))}
            </ol>
            <div>
              <h2 className="mb-4 text-2xl font-semibold">How to study an algorithm</h2>
              <ol className="list-decimal space-y-2 pl-5 text-base marker:text-copper-bright">
                {METHOD.map((step) => <li key={step}>{step}</li>)}
              </ol>
            </div>
          </div>
        </details>
        <details name="atlas-guides">
          <summary>DSA foundations</summary>
          <DsaFoundationsSection />
        </details>
        <details name="atlas-guides" id="sites">
          <summary>Study resources</summary>
          <div className="grid gap-x-10 gap-y-6 pb-8 md:grid-cols-2">
            {SITES.map((group) => (
              <section key={group.use}>
                <h2 className="mb-2 text-2xl font-semibold">{group.use}</h2>
                <ul className="divide-y divide-line">
                  {group.sites.map((site) => (
                    <li key={site.name}>
                      <a href={site.url} target="_blank" rel="noreferrer" className="group block py-3">
                        <span className="font-semibold group-hover:text-copper-bright">{site.name}</span>
                        <ArrowUpRight aria-hidden className="ml-1 inline size-4 text-copper" />
                        <span className="block text-sm text-silk-dim">{site.why}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </details>
      </div>

      <search className="atlas-filters">
        <label className="flex min-h-12 min-w-0 items-center gap-3 border-b border-line-strong focus-within:border-copper-bright">
          <Search className="size-5 shrink-0 text-silk-dim" aria-hidden />
          <input
            type="search"
            aria-label="Search algorithms"
            value={query}
            placeholder="Search algorithms or topics"
            className="min-h-11 w-full min-w-0 text-base placeholder:text-silk-dim"
            onChange={(event) => {
              setQuery(event.target.value)
              filter('q', event.target.value)
            }}
          />
        </label>
        <select
          aria-label="Difficulty"
          value={levels.includes(level) ? level : ''}
          onChange={(event) => filter('level', event.target.value)}
          className="min-h-11 cursor-pointer bg-mask pr-2 text-base"
        >
          <option value="">All levels</option>
          {levels.map((name) => <option key={name} value={name}>{name[0].toUpperCase() + name.slice(1)}</option>)}
        </select>
        <button
          type="button"
          aria-pressed={favoritesOnly}
          onClick={() => filter('favorites', favoritesOnly ? '' : '1')}
          className="atlas-favorites"
        >
          <Star aria-hidden className="size-4" /> Favorites
        </button>
      </search>
      <output className="sr-only">{count} matching lessons</output>

      {!count ? (
        <div className="mt-12 text-center">
          <h2 className="text-2xl font-semibold">{favoritesOnly ? 'No matching favorites' : 'No matching lessons'}</h2>
          <p className="mt-2 text-base text-silk-dim">
            {favoritesOnly ? 'Use the star beside a lesson to save it on this device.' : 'Try another topic or difficulty.'}
          </p>
          <button
            type="button"
            className="atlas-start mt-4"
            onClick={() => {
              setQuery('')
              setParams({}, { replace: true, preventScrollReset: true })
            }}
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-[238px_minmax(0,1fr)] lg:gap-10">
          <nav aria-label="Categories" className="atlas-categories">
            {visible.map((category) => (
              <a key={category.id} href={`#cat-${category.id}`} aria-current={active === `cat-${category.id}` ? 'location' : undefined}>
                {category.label}
                <span className="tnum text-xs text-silk-dim">
                  {category.lessons.filter((a) => isDone(a.id)).length}/{category.lessons.length}
                  <span className="sr-only"> learned</span>
                </span>
              </a>
            ))}
          </nav>
          <div className="min-w-0">
            {visible.map((category) => (
              <section key={category.id} id={`cat-${category.id}`} aria-labelledby={`cat-${category.id}-h`} className="mb-10 scroll-mt-32">
                <h2 id={`cat-${category.id}-h`} className="text-[clamp(1.6rem,3vw,2rem)] font-[680] tracking-tight">{category.label}</h2>
                <p className="mt-2 mb-3 max-w-[62ch] text-[15px] text-silk-dim">{category.blurb}</p>
                <ul className="grid grid-cols-1 gap-x-7 border-t border-line-strong md:grid-cols-2">
                  {category.lessons.map((lesson) => {
                    const key = algoKey(lesson.id)
                    const href = `/dsa/algorithms/${lesson.id}`
                    const favorite = isFavorite(lesson.id)
                    return (
                      <li key={key} className="atlas-lesson">
                        <Link to={href}>
                          {isDone(lesson.id) ? (
                            <Check className="size-4 shrink-0 text-ok" aria-label="Learned" />
                          ) : hasTracer(lesson.id) ? (
                            <Box className="size-4 shrink-0 text-copper" aria-label="3D walkthrough" />
                          ) : null}
                          <span className="min-w-0 flex-1">
                            <span className="block font-display text-lg font-semibold leading-tight">{lesson.name}</span>
                            <span className="mt-1 block text-sm leading-snug text-silk-dim">
                              {lesson.prereqs.length ? `After ${lesson.prereqs.map((p) => byId.get(p)?.name ?? p).join(', ')}` : 'No prerequisites'}
                            </span>
                          </span>
                          <LevelTag level={lesson.level} />
                        </Link>
                        <button
                          type="button"
                          aria-pressed={favorite}
                          aria-label={`Favorite ${lesson.name}`}
                          title={favorite ? 'Remove from favorites' : 'Add to favorites'}
                          onClick={() => toggleBookmark(key, { title: lesson.name, href, kind: 'Algorithm' })}
                        >
                          <Star className="size-[18px]" aria-hidden />
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </section>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

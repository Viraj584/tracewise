import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { ArrowUpRight, Search } from 'lucide-react'
import { PageHeader } from '@/components/ui/page'
import { functionCatalog, functionSearchIndex, languageCatalog, type LanguageMeta } from '@/content'
import type { LanguageFamily } from '@/content/schema'
import { useProgress } from '@/lib/progress'
import { LithoFiducial } from '@/features/igloo/SiliconDecor'
import { DomainPractice } from '@/features/paths/DomainPractice'
import { cn } from '@/lib/utils'
import { PinMeter } from './catalog-ui'
import { useScrollSpy } from './use-scroll-spy'

/** Family order follows how useful each group is to a computer engineering student, not the alphabet. */
const FAMILIES: { id: LanguageFamily; label: string; blurb: string }[] = [
  { id: 'systems', label: 'Systems', blurb: 'Close to the machine: memory layout, compilers, operating systems and performance.' },
  { id: 'web', label: 'Web', blurb: 'The languages that run browsers, servers and everything in between.' },
  { id: 'scripting', label: 'Scripting', blurb: 'Glue, automation and fast iteration.' },
  { id: 'jvm', label: 'JVM', blurb: 'One virtual machine, decades of enterprise and Android software.' },
  { id: 'dotnet', label: '.NET', blurb: 'Microsoft’s runtime for desktop, cloud and games.' },
  { id: 'functional', label: 'Functional', blurb: 'Pure functions, strong types and concurrency without shared state.' },
  { id: 'mobile', label: 'Mobile', blurb: 'Native and cross-platform apps for phones.' },
  { id: 'data', label: 'Data', blurb: 'Statistics, notebooks and numerical work.' },
  { id: 'query', label: 'Query', blurb: 'Asking databases the right questions.' },
  { id: 'scientific', label: 'Scientific', blurb: 'Simulation, linear algebra and high-performance numerics.' },
  { id: 'shell', label: 'Shell', blurb: 'Driving the operating system from the command line.' },
  { id: 'hardware', label: 'Hardware description', blurb: 'Describing circuits for FPGAs and silicon.' },
  { id: 'legacy', label: 'Legacy', blurb: 'Still running banks, airlines and avionics.' },
  { id: 'logic', label: 'Logic', blurb: 'Programs as facts and rules.' },
  { id: 'blockchain', label: 'Smart contracts', blurb: 'Code that holds money on a public ledger.' },
  { id: 'esoteric', label: 'Esoteric', blurb: 'Tiny machines that teach how computation works.' },
]

const START_HERE = [
  { id: 'python', why: 'Fastest route to writing useful programs' },
  { id: 'c', why: 'See what the machine is really doing' },
  { id: 'javascript', why: 'Everything on the web runs it' },
  { id: 'rust', why: 'Systems power with memory safety' },
]

const CODES: Record<string, string> = { 'c-sharp': 'C#', cpp: 'C++', 'f-sharp': 'F#', 'objective-c': 'Oc', 'arm-assembly': 'A64', 'x86-assembly': 'x86', 'visual-basic': 'VB', 'common-lisp': 'CL', javascript: 'JS', typescript: 'TS', webassembly: 'Wa', powershell: 'Ps', systemverilog: 'SV', matlab: 'M', sql: 'SQL', apl: 'APL', vhdl: 'VH', cobol: 'Cb', cuda: 'Cu', ruby: 'Rb', rust: 'Rs', clojure: 'Clj', haskell: 'Hs', kotlin: 'Kt', perl: 'Pl', elixir: 'Ex', erlang: 'Erl', julia: 'Jl', swift: 'Sw', fortran: 'F90', prolog: 'Pro', solidity: 'Sol', verilog: 'V', brainfuck: 'Bf', smalltalk: 'St' }
const code = (l: LanguageMeta) => CODES[l.id] ?? l.name.charAt(0).toUpperCase() + l.name.charAt(1).toLowerCase()

export default function LanguagesPage() {
  const [q, setQ] = useState('')
  const done = useProgress((s) => s.done)
  const byId = useMemo(() => new Map(languageCatalog.map((l) => [l.id, l])), [])

  const progress = (l: LanguageMeta) => {
    const total = l.lessonCount
    const n = Object.keys(done).filter((k) => k.startsWith(`lang:${l.id}:`)).length
    return total ? n / total : 0
  }

  const query = q.trim().toLowerCase()
  const match = (l: LanguageMeta) =>
    !query || [l.name, l.tagline, l.typing, ...l.paradigms, ...l.usedFor].some((s) => s.toLowerCase().includes(query))
  const groups = FAMILIES.map((f) => ({ ...f, items: languageCatalog.filter((l) => l.family === f.id && match(l)).sort((a, b) => a.name.localeCompare(b.name)) })).filter((g) => g.items.length)
  const active = useScrollSpy(groups.map((g) => `fam-${g.id}`))
  const shown = groups.reduce((n, g) => n + g.items.length, 0)

  // keep "/" for the command palette; Escape clears the filter
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setQ('')
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      <PageHeader
        title="Languages"
        code="DIE-LANG"
        lede={`${languageCatalog.length} languages, each taken from a first program to expert-level internals, with projects to build at every stage.`}
        aside={
          <Link
            to="/functions"
            className="group inline-flex min-h-[44px] items-center gap-2 border-b-2 border-copper pb-1 font-mono text-[12.5px] text-copper transition-colors hover:text-copper-bright"
          >
            <span>
              Function Atlas · {functionSearchIndex.length} functions / {functionCatalog.length} langs
            </span>
            <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
          </Link>
        }
      />

      {!query && (
        <section aria-labelledby="start-here" className="mb-14">
          <h2 id="start-here" className="mb-4 text-sm text-silk-dim">
            Not sure where to begin? Start with one of these.
          </h2>
          <ul className="grid grid-cols-1 border-t border-line sm:grid-cols-2 xl:grid-cols-4">
            {START_HERE.map(({ id, why }) => {
              const l = byId.get(id)
              if (!l) return null
              return (
                <li key={id} className="border-b border-line">
                  <Link
                    to={`/languages/${id}`}
                    className="signal-row group flex h-full items-center gap-3 px-1 py-4 sm:gap-4"
                  >
                    <Chip label={code(l)} size="lg" />
                    <span className="min-w-0">
                      <span className="block font-display text-[20px] sm:text-[24px] font-[740] leading-tight [font-stretch:82%] group-hover:text-copper-bright">{l.name}</span>
                      <span className="hidden text-[14px] text-silk-dim sm:block">{why}</span>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
          <DomainPractice domain="languages" />
        </section>
      )}

      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[208px_minmax(0,1fr)]">
        {/* family index: sticky rail on desktop, scrollable strip on mobile */}
        <nav aria-label="Language families" className="min-w-0 lg:sticky lg:top-20 lg:self-start">
          <label className="relative mb-4 block">
            <span className="sr-only">Filter languages</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-silk-dim" aria-hidden />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Filter by name or use"
              className="w-full rounded-none border-x-0 border-t-0 border-b border-line bg-transparent py-2 pl-9 pr-3 text-[15px] placeholder:text-silk-dim/70 focus:border-copper focus:outline-none"
            />
          </label>
          <ol className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 lg:mx-0 lg:block lg:overflow-visible lg:px-0">
            {groups.map((g) => (
              <li key={g.id} className="shrink-0">
                <a
                  href={`#fam-${g.id}`}
                  aria-current={active === `fam-${g.id}` ? 'location' : undefined}
                  className={cn(
                    'flex items-center justify-between gap-3 whitespace-nowrap border-b-2 px-1 py-1.5 text-[15px] transition-colors lg:rounded-none lg:border-b-0 lg:border-l-2 lg:pl-3',
                    active === `fam-${g.id}` ? 'border-copper text-silk lg:border-copper' : 'border-transparent text-silk-dim hover:text-silk lg:border-line',
                  )}
                >
                  {g.label}
                  <span className="tnum font-mono text-[12px] text-silk-dim">{g.items.length}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div>
          {query && (
            <p className="mb-6 text-silk-dim" aria-live="polite">
              {shown ? `${shown} language${shown === 1 ? '' : 's'} match “${q.trim()}”.` : `Nothing matches “${q.trim()}”. Try a use like “games” or “embedded”.`}
            </p>
          )}
          {groups.map((g) => (
            <section key={g.id} id={`fam-${g.id}`} aria-labelledby={`fam-${g.id}-h`} className="mb-14 scroll-mt-24">
              <header className="mb-3 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-b-2 border-copper pb-3">
                <h2 id={`fam-${g.id}-h`} className="font-display text-[30px] font-[750] tracking-[-0.01em] [font-stretch:80%]">
                  {g.label}
                </h2>
                <p className="text-[15px] text-silk-dim">{g.blurb}</p>
                <LithoFiducial code={`FAM-${g.id.slice(0, 3).toUpperCase()}`} className="ml-auto hidden sm:inline-flex" />
              </header>
              <ul className="grid grid-cols-[minmax(0,1fr)] md:grid-cols-2 md:gap-x-8">
                {g.items.map((l) => (
                  <li key={l.id} className="border-b border-line">
                    <Link to={`/languages/${l.id}`} className="signal-row group -mx-2 flex items-center gap-4 px-2 py-3.5">
                      <Chip label={code(l)} />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline gap-2.5">
                          <span className="font-display text-[20px] font-[720] leading-tight [font-stretch:84%] group-hover:text-copper-bright">{l.name}</span>
                          <span className="tnum font-mono text-[12px] text-silk-dim">{l.year}</span>
                        </span>
                        <span className="mt-0.5 block truncate text-[14px] text-silk-dim" title={l.tagline}>
                          {l.tagline}
                        </span>
                      </span>
                      {progress(l) > 0 && <PinMeter ratio={progress(l)} label={`${l.name} progress`} />}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}

/** A tiny IC package carrying the language's short code, like a part marking. */
function Chip({ label, size = 'md' }: { label: string; size?: 'md' | 'lg' }) {
  const lg = size === 'lg'
  return (
    <span aria-hidden className={cn('relative grid shrink-0 place-items-center', lg ? 'size-14' : 'size-11')}>
      <span className="absolute inset-x-1.5 inset-y-0 flex flex-col justify-evenly">
        {[0, 1, 2].map((i) => (
          <span key={i} className="flex justify-between">
            <span className="-ml-1.5 h-[3px] w-1.5 bg-copper/70" />
            <span className="-mr-1.5 h-[3px] w-1.5 bg-copper/70" />
          </span>
        ))}
      </span>
      <span
        className={cn(
          'relative grid place-items-center rounded-[3px] border border-chip-edge bg-chip font-mono font-semibold text-chip-ink transition-colors group-hover:border-copper',
          lg ? 'h-14 w-11 text-[15px]' : 'h-11 w-9 text-[12.5px]',
        )}
      >
        {label}
        <span className="absolute left-1 top-1 size-1 rounded-full bg-mask-sunken" />
      </span>
    </span>
  )
}

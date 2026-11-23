import { Link } from 'react-router'
import { languages, roadmaps } from '@/content'
import { useProgress } from '@/lib/progress'
import { Board } from './Board'
import { chips } from './layout'

export default function HomePage() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      <section className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4 pb-6 pt-8">
        <h1 className="max-w-[24ch] text-[clamp(2.1rem,4.2vw,3.6rem)] font-[780] tracking-[-0.025em] [font-stretch:78%]">
          Everything a computer engineer learns, wired in order.
        </h1>
        <p className="max-w-[46ch] text-silk-dim">
          Start at J1 and follow the copper. Each chip is a subject. Its pins get soldered as you finish lessons, so the
          board fills in as you learn.
        </p>
      </section>

      <div className="hidden md:block">
        <Board />
      </div>
      <Netlist />
      <Recent />
    </div>
  )
}

/** Mobile: the board as a vertical netlist with a trace down the left edge. */
function Netlist() {
  return (
    <ol className="relative ml-3 border-l-[3px] border-copper/80 md:hidden">
      {[...chips, { id: 'library', ref: 'J2', title: 'Library', href: '/library' }, { id: 'certifications', ref: 'J3', title: 'Certifications', href: '/certifications' }, { id: 'projects', ref: 'J4', title: 'Projects', href: '/projects' }].map((c) => (
        <li key={c.id} className="relative py-1.5 pl-6">
          <span aria-hidden className="absolute -left-[9px] top-1/2 size-[15px] -translate-y-1/2 rounded-full border-[3px] border-copper bg-mask" />
          <Link to={c.href} className="flex items-baseline justify-between gap-3 rounded-[3px] bg-chip px-4 py-3 text-chip-ink">
            <span className="font-display text-xl font-[720] [font-stretch:80%]">{c.title}</span>
            <span className="font-mono text-xs opacity-60">{c.ref}</span>
          </Link>
        </li>
      ))}
    </ol>
  )
}

function Recent() {
  const done = useProgress((s) => s.done)
  const recent = Object.entries(done)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
  if (!recent.length)
    return (
      <p className="mt-10 max-w-[60ch] text-silk-dim">
        Nothing soldered yet. A good first circuit: <Link className="text-copper hover:underline" to="/coa">number systems in Architecture</Link>,{' '}
        {languages.some((l) => l.id === 'c') ? <Link className="text-copper hover:underline" to="/languages/c">C foundations</Link> : 'C foundations'}, and{' '}
        {roadmaps.length ? <Link className="text-copper hover:underline" to="/linux">your first week on Linux</Link> : 'your first week on Linux'}.
      </p>
    )
  return (
    <section className="mt-12">
      <h2 className="text-2xl font-[700] [font-stretch:85%]">Recently soldered</h2>
      <ul className="mt-3 divide-y divide-line border-y border-line">
        {recent.map(([k, t]) => (
          <li key={k} className="flex justify-between gap-4 py-2 text-[15px]">
            <span className="truncate">{prettyKey(k)}</span>
            <time className="shrink-0 text-silk-dim" dateTime={new Date(t).toISOString()}>
              {new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            </time>
          </li>
        ))}
      </ul>
    </section>
  )
}

function prettyKey(k: string) {
  const parts = k.split(':')
  const last = parts.at(-1) ?? k
  return `${parts[1] ?? parts[0]}: ${last.replace(/-/g, ' ')}`
}

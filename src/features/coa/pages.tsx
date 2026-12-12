import { Link, useParams, useSearchParams } from 'react-router'
import { PageHeader, Prose } from '@/components/ui/page'
import { SectionRule } from '@/components/ui/board'
import { Tag } from '@/components/ui/tag'
import { Button } from '@/components/ui/button'
import { useProgress } from '@/lib/progress'
import { chapters, numericals, references } from './guide'
import { tables } from './guide/tables'
import { labs } from './lab/catalog'
import { Instrument } from './lab/Instrument'
import type { Chapter } from './guide/types'
import { SceneSlot } from './SceneSlot'
import { MediaShelf } from '@/features/curriculum/MediaShelf'
import { ExpertPath } from '@/features/curriculum/ExpertPath'
import { StageFinish, StageLearn } from '@/features/curriculum/Guide'
import { Instrument as TopicVisual } from '@/features/curriculum/Instrument'
import { visualForCoaSection } from './lesson-visual'
import { useGuide } from '@/content/guides'
import { MachineShowcase } from './MachineShowcase'
import { DomainPractice } from '@/features/paths/DomainPractice'
import './coa.css'

const hasExplorer = Object.keys(import.meta.glob('./scenes/ExplorerPage.tsx')).length > 0
const keyFor = (chapter: string, section: string) => `coa:${chapter}:${section}`

/** The one scene that best explains each chapter, and the sentence that ties it to the reading. */
const CHAPTER_SCENES: Record<string, { id: string; shows: string }> = {
  'machine-map': {
    id: 'motherboard',
    shows: 'the board itself: socket, VRM phases, DIMM channels, M.2, PCIe and the chipset uplink.',
  },
  'machine-electrical': {
    id: 'cmos-logic',
    shows: 'the layer below the board: a CMOS inverter, a NAND gate, an SRAM cell and a clock edge.',
  },
  'machine-cpu': {
    id: 'ooo-core',
    shows: 'one core from fetch to retire: predictor, decoders, rename, ROB, schedulers and ports.',
  },
  'machine-memory': {
    id: 'dram-bank',
    shows: 'a DRAM row activate, the sense amplifiers, the column burst and the refresh cycle.',
  },
  'machine-storage': {
    id: 'ssd-nand',
    shows: 'an NVMe controller, its channels, a 3D NAND stack and the flash translation layer.',
  },
  'machine-io': {
    id: 'pcie-dma',
    shows: 'a PCIe root complex, a device DMA write into RAM and the MSI-X interrupt back to a core.',
  },
  'machine-gpu': {
    id: 'gpu-sm',
    shows: 'one GPU multiprocessor: warp schedulers, register file, shared memory and the memory path.',
  },
  'machine-software': {
    id: 'boot-sequence',
    shows: 'power good, reset, firmware, memory training, the bootloader, the kernel and PID 1.',
  },
  'machine-runtime': {
    id: 'toolchain',
    shows: 'source → compiler → object files → linker → ELF → loader → a mapped process image.',
  },
  'machine-journeys': {
    id: 'keypress-to-pixel',
    shows: 'a key switch, USB, the input stack, the compositor, the GPU and the final scanout.',
  },
}

/** Four acts, so the path reads as a story instead of ten equal chapters. */
const ACTS = [
  {
    id: 'logic',
    title: 'I · Electricity into instructions',
    note: 'A switch becomes a gate, a gate becomes an adder, and a clock turns the result into a committed state.',
    ids: ['machine-map', 'machine-electrical', 'machine-cpu'],
  },
  {
    id: 'memory',
    title: 'II · Memory and storage',
    note: 'Where the bytes live between instructions, from a DRAM capacitor to an NVMe namespace.',
    ids: ['machine-memory', 'machine-storage'],
  },
  {
    id: 'data',
    title: 'III · Moving and drawing data',
    note: 'Buses, DMA, interrupts and a GPU that turns commands into pixels.',
    ids: ['machine-io', 'machine-gpu'],
  },
  {
    id: 'software',
    title: 'IV · Software on the machine',
    note: 'Firmware hands off to the kernel; the runtime loads and isolates processes; six journeys tie it together.',
    ids: ['machine-software', 'machine-runtime', 'machine-journeys'],
  },
] as const

function Crumbs({ chapter }: { chapter?: Chapter }) {
  return <nav aria-label="Breadcrumb" className="coa-crumb">
    <Link to="/coa">Chapter map</Link>
    {chapter && <Link to={`/coa/${chapter.id}`}>{chapter.title}</Link>}
  </nav>
}

function Missing() {
  return <div className="coa">
    <PageHeader title="Page unavailable" lede="Choose a chapter or instrument from the map."/>
    <Link to="/coa">Open chapter map</Link>
  </div>
}

function Tags({ tags }: { tags: string[] }) {
  if (!tags.length) return null
  return <div className="coa-tags">{tags.map(t => <Tag key={t}>{t}</Tag>)}</div>
}

export function MapPage() {
  const { isDone } = useProgress()
  const guide = useGuide('coa')
  const total = chapters.reduce((n, c) => n + c.sections.length, 0)
  const complete = chapters.reduce((n, c) => n + c.sections.filter(s => isDone(keyFor(c.id, s.id))).length, 0)
  const next = chapters.find(c => c.sections.some(s => !isDone(keyFor(c.id, s.id))) ?? false) ?? chapters[0]
  return <div className="coa">
    <PageHeader title="Computer organisation and architecture"
      lede="One modern machine, from a transistor switching to a container starting. Work through the ten chapters in order, or jump to the question you are trying to answer."/>
    <MachineShowcase/>
    <DomainPractice domain="coa" />

    <div className="mt-10 rounded-[6px] border border-line bg-mask-raised px-4 py-3.5">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <div className="min-w-0">
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-copper">The whole machine</p>
          <p className="mt-0.5 text-[15px] text-silk-dim">
            {chapters.length} chapters · {total} lessons · electricity → logic → CPU → memory → storage → I/O → GPU → OS → runtime
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-[12px] text-silk-dim tabular-nums">{complete}/{total}</span>
          <progress className="coa-progress" value={complete} max={total} aria-label={`${complete} of ${total} lessons complete`}/>
          <Link
            to={`/coa/${next.id}`}
            className="inline-flex items-center gap-1.5 rounded-[4px] border border-copper bg-copper/10 px-3 py-1.5 text-[13.5px] font-semibold text-copper-bright transition-colors hover:bg-copper/20"
          >
            {complete === 0 ? 'Start chapter 1' : 'Continue'} <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </div>

    <div className="mt-12"><SectionRule title="Learning path" note="Four acts, ten chapters"/></div>
    <div className="coa-layout">
      <section aria-label="Learning path">
        {ACTS.map((act, ai) => <section key={act.id} className={ai > 0 ? 'mt-10' : 'mt-1'} aria-labelledby={`act-${act.id}`}>
          <div className="border-l-2 border-copper/70 pl-3">
            <h2 id={`act-${act.id}`} className="!mt-0 !text-[clamp(1.2rem,2.1vw,1.55rem)]">{act.title}</h2>
            <p className="!mt-1 !max-w-[62ch] text-[14.5px] leading-snug text-silk-dim">{act.note}</p>
          </div>
          <ol className="coa-rail">{act.ids.map(id => {
            const c = chapters.find(x => x.id === id)
            if (!c) return null
            const i = chapters.indexOf(c)
            const done = c.sections.filter(s => isDone(keyFor(c.id, s.id))).length
            return <li key={c.id} data-done={done === c.sections.length}>
              <Link to={`/coa/${c.id}`}>
                <span className="coa-count">Chapter {i + 1} <span> / </span> {done} of {c.sections.length} complete</span>
                <h3>{c.title}{CHAPTER_SCENES[c.id] && <span className="ml-2 align-middle rounded-[3px] border border-copper/40 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-copper-bright">3D</span>}</h3><p>{c.summary}</p>
              </Link>
            </li>
          })}</ol>
        </section>)}
        {hasExplorer && <p className="mt-8"><Link to="/coa/explore">Open the whole-board 3D explorer →</Link></p>}
      </section>
      <aside className="coa-instruments" id="instruments">
        <h2>Practice instruments</h2>
        <p className="!mt-1">Change an input and check the prediction against the model.</p>
        {labs.map(l => <Link key={l.id} to={`/coa/lab/${l.id}`}>{l.title}</Link>)}
      </aside>
    </div>
    {guide && <section className="mt-16 border-t border-line-strong pt-10" aria-label="How to complete the architecture guide">
      <ExpertPath guide={guide} scope="coa-guide" stages={chapters.map(c => ({
        title: c.title, href: `/coa/${c.id}`,
        progress: c.sections.length ? c.sections.filter(sec => isDone(keyFor(c.id, sec.id))).length / c.sections.length : 0,
      }))}/>
    </section>}
    <div className="mt-16"><MediaShelf mediaKey="coa"/></div>
  </div>
}

export function ChapterPage() {
  const { chapterId } = useParams()
  const chapter = chapters.find(c => c.id === chapterId)
  const { isDone } = useProgress()
  const guide = useGuide('coa')
  if (!chapter) return <Missing/>
  const ci = chapters.indexOf(chapter)
  const g = guide?.stages[ci]
  const scene = CHAPTER_SCENES[chapter.id]
  return <div className="coa">
    <Crumbs/><PageHeader title={chapter.title} lede={chapter.summary}/>
    {scene && <section aria-label="3D walkthrough" className="mb-8">
      <SectionRule title="3D walkthrough" note="Step the model, then read the sections below"/>
      <p className="mb-3 max-w-[68ch] text-[15px] leading-relaxed text-silk-dim">This model {scene.shows}</p>
      <SceneSlot id={scene.id} compact/>
    </section>}
    <h2>Lessons in this chapter</h2>
    <p className="mb-4 max-w-[64ch] text-[14.5px] text-silk-dim">
      Read them in order, or open the one you need. Each lesson is a single idea plus a check you can run on your own machine.
    </p>
    <ol className="coa-rail">{chapter.sections.map((s, i) => {
      const done = isDone(keyFor(chapter.id, s.id))
      return <li key={s.id} data-done={done}>
        <Link to={`/coa/${chapter.id}/${s.id}`}>
          <span className="coa-count">Lesson {i + 1}{done && ' / Complete'}</span>
          <h3>{s.title}</h3>
        </Link>
        <div className="mt-1 flex flex-wrap items-center gap-1.5">
          <Tags tags={s.tags}/>
          {s.scene && <Tag>3D scene</Tag>}
        </div>
      </li>
    })}</ol>
    {g && <StageLearn g={g}/>}
    {g && <StageFinish g={g} scope="coa-guide" stage={ci} pitfalls={guide?.pitfalls}/>}
    <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4">
      <Link
        to={ci > 0 ? `/coa/${chapters[ci - 1].id}` : '/coa'}
        className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-silk hover:text-copper-bright"
      >
        <span aria-hidden>←</span> {ci > 0 ? `Previous: ${chapters[ci - 1].title}` : 'Chapter map'}
      </Link>
      {chapters[ci + 1] && (
        <Link
          to={`/coa/${chapters[ci + 1].id}`}
          className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-silk hover:text-copper-bright"
        >
          Next: {chapters[ci + 1].title} <span aria-hidden>→</span>
        </Link>
      )}
    </div>
    <div className="mt-16"><MediaShelf mediaKey={`coa:${chapter.id}`}/></div>
  </div>
}

function ReferenceTable({ sectionId }: { sectionId: string }) {
  const table = tables[sectionId]
  if (!table) return null
  return <div className="coa-reference"><table>
    <caption>{table.title}</caption>
    <thead><tr>{table.headings.map(h => <th key={h}>{h}</th>)}</tr></thead>
    <tbody>{table.rows.map(([first, ...rest]) => <tr key={first}>
      <th scope="row">{first}</th>{rest.map((v, i) => <td key={i}>{v}</td>)}
    </tr>)}</tbody>
  </table></div>
}

export function LessonPage() {
  const { chapterId, sectionId } = useParams()
  const chapter = chapters.find(c => c.id === chapterId)
  const section = chapter?.sections.find(s => s.id === sectionId)
  const { isDone, toggle } = useProgress()
  if (!chapter || !section) return <Missing/>
  const key = keyFor(chapter.id, section.id)
  const done = isDone(key)
  const next = chapter.sections[chapter.sections.indexOf(section) + 1]
  const nextChapter = chapters[chapters.indexOf(chapter) + 1]
  const lab = labs.find(l => l.id === section.lab)
  const preset = section.id === 'non-restoring' ? '?algorithm=non-restoring' : ''
  const practice = [...(numericals[section.id] ?? []), ...section.practice]
  return <div className="coa" key={key}>
    <Crumbs chapter={chapter}/><PageHeader title={section.title}/><Tags tags={section.tags}/>
    <div className="coa-layout coa-reading">
      <article>
        <div className="mb-6">
          {section.scene ? (
            <SceneSlot id={section.scene}/>
          ) : (
            <TopicVisual
              visual={visualForCoaSection(chapter.id, section.title, section.tags)}
              title={`Live model · ${section.title}`}
              compact
            />
          )}
        </div>
        <Prose>{section.paragraphs.map(p => <p key={p}>{p}</p>)}</Prose>
        <h2>At a glance</h2>
        <ul className="coa-rules">{section.rules.map(r => <li key={r}>{r}</li>)}</ul>
        <ReferenceTable sectionId={section.id}/>
        <h2>Worked example</h2><p>{section.example}</p>
        <h2>Practice</h2>
        {practice.map(([question, answer], i) => <div className="coa-question" key={question}>
          <p>{i + 1}. {question}</p>
          <details><summary>Check answer</summary><p>{answer}</p></details>
        </div>)}
        {references[section.id]?.map(([label, url]) => <p key={url}><a href={url} target="_blank" rel="noreferrer">{label}</a></p>)}
        <div className="coa-controls">
          <Button aria-pressed={done} variant={done ? 'outline' : 'copper'} onClick={() => toggle(key)}>
            {done ? 'Mark incomplete' : 'Mark complete'}
          </Button>
          {next ? <Link to={`/coa/${chapter.id}/${next.id}`}>Next: {next.title}</Link>
            : nextChapter ? <Link to={`/coa/${nextChapter.id}`}>Next chapter: {nextChapter.title}</Link>
            : <Link to="/coa">Return to chapter map</Link>}
        </div>
      </article>
      <aside className="coa-instruments">
        {lab && <><h2>Instrument</h2><Link to={`/coa/lab/${lab.id}${preset}`}>{lab.title}</Link></>}
        <details className="coa-chapter-links" open>
          <summary>In this chapter</summary>
          {chapter.sections.map(s => <Link key={s.id} aria-current={s === section ? 'page' : undefined}
            to={`/coa/${chapter.id}/${s.id}`}>{s.title}</Link>)}
        </details>
      </aside>
    </div>
  </div>
}

export function LabPage() {
  const { simId } = useParams()
  const [params] = useSearchParams()
  const lab = labs.find(l => l.id === simId)
  if (!lab) return <Missing/>
  const nonRestoring = simId === 'division' && params.get('algorithm') === 'non-restoring'
  return <div className="coa">
    <Crumbs/><PageHeader title={lab.title} lede={lab.description}/>
    <Instrument key={lab.id + nonRestoring} lab={lab} preset={nonRestoring ? { method: 'Non-restoring' } : undefined}/>
    <h2>Related lessons</h2>
    <div className="coa-related">{chapters.flatMap(c => c.sections.filter(s => s.lab === lab.id).map(s =>
      <Link key={c.id + s.id} to={`/coa/${c.id}/${s.id}`}>{s.title}</Link>))}</div>
  </div>
}

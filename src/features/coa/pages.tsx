import { Link, useParams, useSearchParams } from 'react-router'
import { PageHeader, Prose } from '@/components/ui/page'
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
import { useGuide } from '@/content/guides'
import './coa.css'

const hasExplorer = Object.keys(import.meta.glob('./scenes/ExplorerPage.tsx')).length > 0
const keyFor = (chapter: string, section: string) => `coa:${chapter}:${section}`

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
  return <div className="coa">
    <PageHeader title="Computer organisation and architecture"
      lede="Trace a computation from its first bit to its last memory write. Work through the chapters in order or open an instrument to test a prediction."/>
    <div className="coa-layout">
      <section>
        {([['syllabus', 'Part 1: Your syllabus', 'The COA course, exam markers and all: number systems to parallel processors.'],
          ['machine', 'Part 2: The working machine', 'How a real computer works end to end: the CPU, RAM, SSD and GPU, the buses between them, and where software meets hardware.']] as const).map(([part, title, blurb]) => {
          const list = chapters.filter(c => (c.part ?? 'syllabus') === part)
          if (!list.length) return null
          return <div key={part} className="coa-part">
            <h2>{title}</h2><p>{blurb}</p>
            {part === 'machine' && hasExplorer && <p><Link to="/coa/explore">Open the 3D machine explorer</Link></p>}
            <ol className="coa-rail">{list.map(c => {
              const i = chapters.indexOf(c)
              const done = c.sections.filter(s => isDone(keyFor(c.id, s.id))).length
              return <li key={c.id} data-done={done === c.sections.length}>
                <Link to={`/coa/${c.id}`}>
                  <span className="coa-count">Chapter {i + 1} <span> / </span> {done} of {c.sections.length} complete</span>
                  <h3>{c.title}</h3><p>{c.summary}</p>
                </Link>
              </li>
            })}</ol>
          </div>
        })}
      </section>
      <aside className="coa-instruments" id="instruments">
        <h2>Instruments</h2>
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
  return <div className="coa">
    <Crumbs/><PageHeader title={chapter.title} lede={chapter.summary}/>
    {g && <StageLearn g={g}/>}
    <h2>Sections</h2>
    <ol className="coa-rail">{chapter.sections.map((s, i) => {
      const done = isDone(keyFor(chapter.id, s.id))
      return <li key={s.id} data-done={done}>
        <Link to={`/coa/${chapter.id}/${s.id}`}>
          <span className="coa-count">Lesson {i + 1}{done && ' / Complete'}</span>
          <h3>{s.title}</h3>
        </Link>
        <Tags tags={s.tags}/>
      </li>
    })}</ol>
    {g && <StageFinish g={g} scope="coa-guide" stage={ci}/>}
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
        {section.scene && <div className="mb-6"><SceneSlot id={section.scene}/></div>}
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
        {references[section.id]?.map(([label, url]) => <p key={url}><a href={url}>{label}</a></p>)}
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

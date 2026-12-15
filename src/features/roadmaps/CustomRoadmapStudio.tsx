import { ArrowUpRight, Copy, Download, Plus, Trash2, Upload } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { loadRoadmap } from '@/content'
import { DatumRule, LithoFiducial } from '@/features/igloo/SiliconDecor'
import {
  serializeCustomRoadmap,
  useCustomRoadmaps,
  type CustomRoadmap,
} from '@/lib/custom-roadmaps'
import { useProgress } from '@/lib/progress'

export function CustomRoadmapStudio() {
  const navigate = useNavigate()
  const roadmaps = useCustomRoadmaps((s) => s.roadmaps)
  const createRoadmap = useCustomRoadmaps((s) => s.createRoadmap)
  const duplicateFromTemplate = useCustomRoadmaps((s) => s.duplicateFromTemplate)
  const deleteRoadmap = useCustomRoadmaps((s) => s.deleteRoadmap)
  const importRoadmapJson = useCustomRoadmaps((s) => s.importRoadmapJson)
  const done = useProgress((s) => s.done)

  const [openCreator, setOpenCreator] = useState(false)
  const [title, setTitle] = useState('')
  const [summary, setSummary] = useState('')
  const [outcome, setOutcome] = useState('')
  const [importText, setImportText] = useState('')
  const [showImport, setShowImport] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) {
      setError('Give your custom roadmap a title first.')
      return
    }
    setError(null)
    const created = createRoadmap({
      title,
      summary: summary.trim() || 'Personal learning circuit built in Tracewise.',
      outcome: outcome.trim() || 'Personal engineering mastery goal',
      nodes: [
        {
          id: 'start-foundations',
          title: 'Core setup & foundations',
          level: 'foundation',
          summary: 'Set up local tooling, debugger, and first minimal working exercise.',
          topics: ['Toolchain setup', 'First runnable program', 'Version control'],
          dependsOn: [],
        },
      ],
    })
    setTitle('')
    setSummary('')
    setOutcome('')
    setOpenCreator(false)
    void navigate(`/roadmaps/custom/${created.id}`)
  }

  async function handleCloneTemplate(roadmapId: string, copyTitle: string) {
    setError(null)
    const source = await loadRoadmap(roadmapId)
    if (!source) {
      setError(`Could not load the ${roadmapId} blueprint.`)
      return
    }
    const copy = duplicateFromTemplate(source, copyTitle)
    setFeedback(`Created editable copy "${copy.title}".`)
    void navigate(`/roadmaps/custom/${copy.id}`)
  }

  function handleImport(e: React.FormEvent) {
    e.preventDefault()
    const res = importRoadmapJson(importText)
    if (!res.ok) {
      setError(res.error)
      return
    }
    setError(null)
    setImportText('')
    setShowImport(false)
    setFeedback(`Imported "${res.roadmap.title}".`)
  }

  function handleExport(rm: CustomRoadmap) {
    const json = serializeCustomRoadmap(rm)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${rm.id}.roadmap.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section id="custom-studio" aria-label="Custom roadmap studio" className="scroll-mt-20 border-t border-line-strong pt-7">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <LithoFiducial code="CUSTOM // PERSONAL ROUTES" className="mb-1.5" />
          <h2 className="text-3xl font-[720] tracking-tight">Personal &amp; custom roadmaps</h2>
          <p className="mt-1 max-w-[56ch] text-[15px] text-silk-dim">
            Start with your 12-week GenAI &amp; LangChain track or 16-week C++, DSA &amp; Rust track, clone either into an editable copy, or author new DAG circuits stored locally.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setOpenCreator((v) => !v)
              setShowImport(false)
              setError(null)
            }}
            className="inline-flex min-h-11 items-center gap-2 bg-copper-bright px-4 py-2 text-sm font-semibold text-mask transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper"
          >
            <Plus className="size-4" aria-hidden />
            New custom roadmap
          </button>
          <button
            type="button"
            onClick={() => void handleCloneTemplate('genai-langchain-mastery', 'My GenAI & LangChain sprint (editable copy)')}
            className="inline-flex min-h-11 items-center gap-2 border border-line-strong px-3.5 py-2 text-sm text-silk transition-colors hover:border-copper hover:text-copper-bright"
          >
            <Copy className="size-4 text-copper" aria-hidden />
            Clone GenAI &amp; LangChain
          </button>
          <button
            type="button"
            onClick={() => void handleCloneTemplate('cpp-dsa-rust-games', 'My C++, DSA & Rust sprint (editable copy)')}
            className="inline-flex min-h-11 items-center gap-2 border border-line-strong px-3.5 py-2 text-sm text-silk transition-colors hover:border-copper hover:text-copper-bright"
          >
            <Copy className="size-4 text-copper" aria-hidden />
            Clone C++ / DSA / Rust
          </button>
          <button
            type="button"
            onClick={() => {
              setShowImport((v) => !v)
              setOpenCreator(false)
              setError(null)
            }}
            className="inline-flex min-h-11 items-center gap-2 border border-line px-3.5 py-2 text-sm text-silk-dim transition-colors hover:border-copper hover:text-silk"
          >
            <Upload className="size-4 text-copper" aria-hidden />
            Import JSON
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="mb-4 border-l-2 border-led pl-3 text-sm text-led">
          {error}
        </p>
      )}
      {feedback && (
        <p aria-live="polite" className="mb-4 border-l-2 border-copper pl-3 text-sm text-copper-bright">
          {feedback}
        </p>
      )}

      {openCreator && (
        <form onSubmit={handleCreate} className="mb-8 border-y border-line py-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-copper">
            NEW CIRCUIT // ROADMAP SPEC
          </p>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="block">
              <span className="text-sm text-silk-dim">Roadmap title</span>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Graphics & shaders in Rust"
                className="mt-1 min-h-11 w-full border-b border-line-strong bg-transparent text-base text-silk focus:border-copper focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-sm text-silk-dim">Target outcome</span>
              <input
                type="text"
                value={outcome}
                onChange={(e) => setOutcome(e.target.value)}
                placeholder="e.g. Build a custom WebGPU renderer"
                className="mt-1 min-h-11 w-full border-b border-line-strong bg-transparent text-base text-silk focus:border-copper focus:outline-none"
              />
            </label>
          </div>
          <label className="mt-4 block">
            <span className="text-sm text-silk-dim">Summary</span>
            <textarea
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Two concise sentences explaining the focus, schedule, and flagship projects."
              className="mt-1 w-full border-b border-line-strong bg-transparent py-2 text-base text-silk focus:border-copper focus:outline-none"
            />
          </label>
          <div className="mt-4 flex items-center gap-4">
            <button
              type="submit"
              className="inline-flex min-h-11 items-center bg-copper-bright px-4 py-2 text-sm font-semibold text-mask"
            >
              Create &amp; open board
            </button>
            <button
              type="button"
              onClick={() => setOpenCreator(false)}
              className="inline-flex min-h-11 items-center text-sm text-silk-dim hover:text-silk"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {showImport && (
        <form onSubmit={handleImport} className="mb-8 border-y border-line py-5">
          <label className="block">
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-copper">
              IMPORT // PASTE ROADMAP JSON
            </span>
            <textarea
              rows={5}
              required
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder='{"id":"my-path","title":"My path","summary":"...","outcome":"...","visual":"game-loop","nodes":[]}'
              className="mt-2 w-full border border-line bg-mask-sunken p-3 font-mono text-xs text-silk focus:border-copper focus:outline-none"
            />
          </label>
          <div className="mt-3 flex items-center gap-4">
            <button
              type="submit"
              className="inline-flex min-h-11 items-center bg-copper-bright px-4 py-2 text-sm font-semibold text-mask"
            >
              Validate &amp; import
            </button>
            <button
              type="button"
              onClick={() => setShowImport(false)}
              className="inline-flex min-h-11 items-center text-sm text-silk-dim hover:text-silk"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {roadmaps.length > 0 ? (
        <div className="mb-8">
          <DatumRule accentWidth="18%" className="mb-4" />
          <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.12em] text-silk-dim">
            SAVED LOCAL CIRCUITS ({roadmaps.length})
          </p>
          <ul className="divide-y divide-line border-y border-line">
            {roadmaps.map((rm) => {
              const count = rm.nodes.filter((n) => `roadmap:custom-${rm.id}:${n.id}` in done).length
              return (
                <li key={rm.id} className="flex flex-wrap items-center gap-3 py-2">
                  <Link
                    to={`/roadmaps/custom/${rm.id}`}
                    className="group flex min-h-12 min-w-0 flex-1 items-center justify-between gap-4"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-display text-xl font-[640] text-silk group-hover:text-copper-bright">
                        {rm.title}
                      </span>
                      {rm.summary && (
                        <span className="block truncate text-sm text-silk-dim">{rm.summary}</span>
                      )}
                    </span>
                    <span className="tnum shrink-0 text-sm text-silk-dim">
                      {count}/{rm.nodes.length} skills
                    </span>
                  </Link>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleExport(rm)}
                      aria-label={`Export ${rm.title} JSON`}
                      className="inline-flex min-h-11 min-w-11 items-center justify-center text-silk-dim hover:text-copper-bright"
                    >
                      <Download className="size-4" aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteRoadmap(rm.id)}
                      aria-label={`Delete ${rm.title}`}
                      className="inline-flex min-h-11 min-w-11 items-center justify-center text-silk-dim hover:text-led"
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </button>
                    <Link
                      to={`/roadmaps/custom/${rm.id}`}
                      aria-label={`Open ${rm.title}`}
                      className="inline-flex min-h-11 min-w-11 items-center justify-center text-copper hover:text-copper-bright"
                    >
                      <ArrowUpRight className="size-4" aria-hidden />
                    </Link>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      ) : (
        <div className="mb-8 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-silk-dim">
          <span>No local custom circuits yet. Start with</span>
          <Link
            className="inline-flex min-h-11 items-center text-copper-bright underline underline-offset-4 hover:text-copper"
            to="/roadmaps/genai-langchain-mastery"
          >
            GenAI, LangChain &amp; LangGraph mastery
          </Link>
          <Link
            className="inline-flex min-h-11 items-center text-copper-bright underline underline-offset-4 hover:text-copper"
            to="/roadmaps/cpp-dsa-rust-games"
          >
            C++, DSA &amp; Rust via games
          </Link>
          <span>or create a new circuit above.</span>
        </div>
      )}
    </section>
  )
}

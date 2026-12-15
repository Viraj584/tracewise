import { ArrowDown, ArrowLeft, ArrowUp, Check, Download, ExternalLink, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router'
import { LevelTag } from '@/components/ui/tag'
import type { Level } from '@/content/schema'
import { DatumRule, LithoFiducial } from '@/features/igloo/SiliconDecor'
import NotFound from '@/features/pages/NotFound'
import { layoutRoadmap, NH, NW } from '@/features/pages/roadmap-layout'
import {
  serializeCustomRoadmap,
  toRoadmapSchema,
  useCustomRoadmaps,
} from '@/lib/custom-roadmaps'
import { useProgress } from '@/lib/progress'
import { cn } from '@/lib/utils'

const LEVELS: readonly Level[] = ['foundation', 'core', 'advanced', 'expert']

export default function CustomRoadmapPage() {
  const { id } = useParams()
  const custom = useCustomRoadmaps((s) => s.roadmaps.find((r) => r.id === id))
  const addNode = useCustomRoadmaps((s) => s.addNode)
  const removeNode = useCustomRoadmaps((s) => s.removeNode)
  const moveNode = useCustomRoadmaps((s) => s.moveNode)
  const done = useProgress((s) => s.done)
  const toggle = useProgress((s) => s.toggle)

  const [hover, setHover] = useState<string | null>(null)
  const [nodeTitle, setNodeTitle] = useState('')
  const [nodeLevel, setNodeLevel] = useState<Level>('foundation')
  const [nodeSummary, setNodeSummary] = useState('')
  const [nodeTopics, setNodeTopics] = useState('')
  const [nodeDep, setNodeDep] = useState('')
  const [nodeUrl, setNodeUrl] = useState('')
  const [formError, setFormError] = useState<string | null>(null)

  const schemaRoadmap = useMemo(() => (custom ? toRoadmapSchema(custom) : null), [custom])
  const graph = useMemo(() => (schemaRoadmap && schemaRoadmap.nodes.length > 0 ? layoutRoadmap(schemaRoadmap) : null), [schemaRoadmap])

  if (!custom || !schemaRoadmap) {
    return <NotFound what="custom roadmap" />
  }

  const progressPrefix = `roadmap:custom-${custom.id}`
  const doneCount = custom.nodes.filter((n) => `${progressPrefix}:${n.id}` in done).length

  function handleAddNode(e: React.FormEvent) {
    e.preventDefault()
    if (!custom) return
    if (!nodeTitle.trim()) {
      setFormError('Enter a skill title.')
      return
    }
    const res = addNode(custom.id, {
      title: nodeTitle.trim(),
      level: nodeLevel,
      summary: nodeSummary.trim() || 'Custom study milestone.',
      topics: nodeTopics
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      dependsOn: nodeDep ? [nodeDep] : [],
      resourceUrl: nodeUrl.trim() || undefined,
    })
    if (!res.ok) {
      setFormError(res.error)
      return
    }
    setFormError(null)
    setNodeTitle('')
    setNodeSummary('')
    setNodeTopics('')
    setNodeDep('')
    setNodeUrl('')
  }

  function handleExport() {
    if (!custom) return
    const blob = new Blob([serializeCustomRoadmap(custom)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${custom.id}.roadmap.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      <header className="pb-6 pt-5">
        <div className="mb-2 flex flex-wrap items-center gap-2.5">
          <LithoFiducial code={`CUSTOM // ${custom.id.toUpperCase()}`} />
          <span aria-hidden className="font-mono text-[11px] text-line-strong">/</span>
          <Link to="/roadmaps#custom-studio" className="inline-flex min-h-11 items-center gap-1.5 text-sm text-silk-dim hover:text-copper-bright">
            <ArrowLeft className="size-3.5" aria-hidden />
            All roadmaps
          </Link>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="mt-1 text-balance text-[clamp(2rem,5vw,3.75rem)] font-[740] leading-[1.04] tracking-[-0.03em] [font-stretch:78%]">
              {custom.title}
            </h1>
            {custom.summary && (
              <p className="mt-3 max-w-[62ch] text-[17px] leading-relaxed text-silk-dim">{custom.summary}</p>
            )}
            <p className="tnum mt-3 font-mono text-sm text-copper-bright">
              {doneCount} of {custom.nodes.length} pads soldered
            </p>
          </div>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex min-h-11 items-center gap-2 border border-line-strong px-4 py-2 text-sm text-silk hover:border-copper hover:text-copper-bright"
          >
            <Download className="size-4 text-copper" aria-hidden />
            Export JSON
          </button>
        </div>
      </header>

      <DatumRule accentWidth="24%" className="mb-6" />

      {/* Routed PCB DAG view */}
      {graph && (
        <section aria-label="Custom roadmap circuit graph" className="mb-10">
          <p className="mb-2 text-sm text-silk-dim">
            Select any skill chip on the board to solder or unsolder its pad.
          </p>
          <div
            className="relative overflow-x-auto border-y border-line py-6"
            style={{
              backgroundImage:
                'linear-gradient(to right, var(--etch) 1px, transparent 1px), linear-gradient(to bottom, var(--etch) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          >
            <div className="relative mx-auto" style={{ width: graph.width, height: graph.height }}>
              <svg width={graph.width} height={graph.height} className="pointer-events-none absolute inset-0" aria-hidden>
                {graph.edges.map((e) => {
                  const hot = hover !== null && (e.from === hover || e.to === hover)
                  const lit = `${progressPrefix}:${e.from}` in done
                  return (
                    <path
                      key={`${e.from}-${e.to}`}
                      d={e.d}
                      fill="none"
                      stroke={hot ? 'var(--copper-bright)' : 'var(--copper)'}
                      strokeWidth={hot ? 3 : 2}
                      strokeDasharray={e.optional ? '6 6' : undefined}
                      opacity={hover ? (hot ? 1 : 0.2) : lit ? 0.95 : 0.55}
                      strokeLinejoin="round"
                    />
                  )
                })}
              </svg>

              {schemaRoadmap.nodes.map((n) => {
                const p = graph.pos.get(n.id)
                if (!p) return null
                const isDone = `${progressPrefix}:${n.id}` in done
                return (
                  <button
                    key={n.id}
                    type="button"
                    aria-pressed={isDone}
                    onClick={() => toggle(`${progressPrefix}:${n.id}`)}
                    onMouseEnter={() => setHover(n.id)}
                    onMouseLeave={() => setHover(null)}
                    onFocus={() => setHover(n.id)}
                    onBlur={() => setHover(null)}
                    style={{ left: p.x, top: p.y, width: NW, height: NH }}
                    className={cn(
                      'group absolute flex items-center gap-2.5 border px-3 text-left text-[13.5px] leading-snug transition-colors hover:z-10 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-copper',
                      'bg-chip text-chip-ink hover:border-copper-bright',
                      isDone ? 'border-l-2 border-l-tin border-tin/55' : 'border-chip-edge',
                      n.optional && 'border-dashed',
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        'size-3.5 shrink-0 rounded-full border-2',
                        isDone ? 'border-tin bg-tin' : 'border-copper',
                      )}
                    />
                    <span className="line-clamp-2 flex-1">{n.title}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* Skill ledger + Add skill editor */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.35fr_0.9fr]">
        <section aria-label="Roadmap skills">
          <h2 className="text-2xl font-[720] tracking-tight">Skills ledger</h2>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {custom.nodes.map((node, idx) => {
              const isDone = `${progressPrefix}:${node.id}` in done
              return (
                <li key={node.id} className="flex items-start justify-between gap-4 py-3.5">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        aria-pressed={isDone}
                        aria-label={`Mark ${node.title} ${isDone ? 'incomplete' : 'complete'}`}
                        onClick={() => toggle(`${progressPrefix}:${node.id}`)}
                        className="-ml-2.5 inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center focus-visible:outline-2 focus-visible:outline-copper"
                      >
                        <span
                          aria-hidden
                          className={cn(
                            'flex size-5 items-center justify-center rounded-full border-2 transition-colors',
                            isDone ? 'border-tin bg-tin text-mask' : 'border-copper',
                          )}
                        >
                          {isDone && <Check className="size-3 stroke-[3]" />}
                        </span>
                      </button>
                      <span className={cn('font-display text-lg font-[660]', isDone && 'text-silk-dim line-through')}>
                        {node.title}
                      </span>
                      <LevelTag level={node.level} />
                    </div>
                    {node.summary && <p className="mt-1.5 pl-7 text-sm text-silk-dim">{node.summary}</p>}
                    {node.topics.length > 0 && (
                      <p className="mt-1 pl-7 text-xs text-silk-dim">
                        Topics: {node.topics.join(', ')}
                      </p>
                    )}
                    {node.resourceUrl && (
                      <a
                        href={node.resourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-flex min-h-11 items-center gap-1 pl-7 text-xs text-copper-bright hover:underline"
                      >
                        {node.resourceTitle || node.resourceUrl}
                        <ExternalLink className="size-3" aria-hidden />
                      </a>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveNode(custom.id, node.id, 'up')}
                      aria-label={`Move ${node.title} up`}
                      className="inline-flex min-h-11 min-w-11 items-center justify-center text-silk-dim hover:text-silk disabled:opacity-30"
                    >
                      <ArrowUp className="size-4" aria-hidden />
                    </button>
                    <button
                      type="button"
                      disabled={idx === custom.nodes.length - 1}
                      onClick={() => moveNode(custom.id, node.id, 'down')}
                      aria-label={`Move ${node.title} down`}
                      className="inline-flex min-h-11 min-w-11 items-center justify-center text-silk-dim hover:text-silk disabled:opacity-30"
                    >
                      <ArrowDown className="size-4" aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeNode(custom.id, node.id)}
                      aria-label={`Remove ${node.title}`}
                      className="inline-flex min-h-11 min-w-11 items-center justify-center text-silk-dim hover:text-led"
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        </section>

        <form onSubmit={handleAddNode} className="border-t border-line pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-copper">
            ADD NODE // WIRE NEW SKILL
          </p>
          {formError && (
            <p role="alert" className="mt-2 border-l-2 border-led pl-3 text-sm text-led">
              {formError}
            </p>
          )}
          <div className="mt-4 space-y-4">
            <label className="block">
              <span className="text-sm text-silk-dim">Skill title</span>
              <input
                type="text"
                required
                value={nodeTitle}
                onChange={(e) => setNodeTitle(e.target.value)}
                placeholder="e.g. Custom arena allocators"
                className="mt-1 min-h-11 w-full border-b border-line-strong bg-transparent text-base text-silk focus:border-copper focus:outline-none"
              />
            </label>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm text-silk-dim">Level</span>
                <select
                  value={nodeLevel}
                  onChange={(e) => setNodeLevel(e.target.value as Level)}
                  className="mt-1 min-h-11 w-full border-b border-line-strong bg-mask text-base text-silk focus:border-copper focus:outline-none"
                >
                  {LEVELS.map((lv) => (
                    <option key={lv} value={lv}>
                      {lv}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-sm text-silk-dim">Depends on</span>
                <select
                  value={nodeDep}
                  onChange={(e) => setNodeDep(e.target.value)}
                  className="mt-1 min-h-11 w-full border-b border-line-strong bg-mask text-base text-silk focus:border-copper focus:outline-none"
                >
                  <option value="">None (root skill)</option>
                  {custom.nodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.title}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label className="block">
              <span className="text-sm text-silk-dim">Summary</span>
              <textarea
                rows={2}
                value={nodeSummary}
                onChange={(e) => setNodeSummary(e.target.value)}
                placeholder="What this skill unlocks and why it matters."
                className="mt-1 w-full border-b border-line-strong bg-transparent py-1.5 text-sm text-silk focus:border-copper focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-sm text-silk-dim">Topics (comma separated)</span>
              <input
                type="text"
                value={nodeTopics}
                onChange={(e) => setNodeTopics(e.target.value)}
                placeholder="RAII, bump allocator, cache locality"
                className="mt-1 min-h-11 w-full border-b border-line-strong bg-transparent text-sm text-silk focus:border-copper focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-sm text-silk-dim">Resource URL (optional)</span>
              <input
                type="url"
                value={nodeUrl}
                onChange={(e) => setNodeUrl(e.target.value)}
                placeholder="https://www.learncpp.com/"
                className="mt-1 min-h-11 w-full border-b border-line-strong bg-transparent text-sm text-silk focus:border-copper focus:outline-none"
              />
            </label>
            <button
              type="submit"
              className="inline-flex min-h-11 items-center gap-2 bg-copper-bright px-4 py-2 text-sm font-semibold text-mask"
            >
              <Plus className="size-4" aria-hidden />
              Add skill to circuit
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

import { Check, Copy, ExternalLink, FolderTree, GitCompareArrows, Terminal, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { StackBlueprint, StackCategoryMeta } from '@/content/stacks.types'
import { cn } from '@/lib/utils'
import { StackSignalDiagram } from './StackSignalDiagram'

interface StackDetailDrawerProps {
  stack: StackBlueprint | null
  categoryMeta?: StackCategoryMeta
  studied: boolean
  compared: boolean
  compareLimitReached: boolean
  onClose: () => void
  onToggleStudied: (id: string) => void
  onToggleCompare: (id: string) => void
}

const SCORE_ROWS: { key: keyof StackBlueprint['scores']; label: string }[] = [
  { key: 'dx', label: 'Developer ergonomics' },
  { key: 'performance', label: 'Runtime performance' },
  { key: 'scalability', label: 'Scaling headroom' },
  { key: 'opsSimplicity', label: 'Ops simplicity' },
  { key: 'ecosystem', label: 'Ecosystem maturity' },
]

const COST_LABELS: Record<StackBlueprint['cost'], string> = {
  'free-tier': 'Free tier friendly',
  'low-vps': 'Low fixed VPS cost',
  'managed-usage': 'Managed usage-based',
  'enterprise-cloud': 'Enterprise cloud tier',
}

const OFFLINE_LABELS: Record<StackBlueprint['offline'], string> = {
  full: 'Full offline support',
  partial: 'Partial / cached offline',
  'online-only': 'Online-first',
}

export function StackDetailDrawer({
  stack,
  categoryMeta,
  studied,
  compared,
  compareLimitReached,
  onClose,
  onToggleStudied,
  onToggleCompare,
}: StackDetailDrawerProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!stack) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeBtnRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [stack, onClose])

  if (!stack) return null

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(key)
      window.setTimeout(() => setCopiedKey((cur) => (cur === key ? null : cur)), 1600)
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  }

  return (
    <dialog
      open
      aria-modal="true"
      aria-labelledby="stack-drawer-title"
      className="fixed inset-0 z-[60] m-0 flex h-full max-h-none w-full max-w-none justify-end border-0 bg-transparent p-0 text-silk"
    >
      <button
        type="button"
        aria-label="Close stack inspector backdrop"
        onClick={onClose}
        className="fixed inset-0 cursor-default bg-mask-deep/80"
      />
      <div className="relative z-10 flex h-full w-full max-w-[780px] flex-col overflow-hidden border-l border-line-strong bg-mask text-silk">
        {/* Top bar */}
        <div className="flex items-start justify-between gap-4 border-b border-line bg-mask-raised px-5 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-[3px] border border-copper/50 bg-copper-soft px-2 py-0.5 font-mono text-[11.5px] font-semibold text-copper-bright">
                {stack.refCode}
              </span>
              {categoryMeta && (
                <span className="rounded-[3px] border border-line bg-mask-sunken px-2 py-0.5 text-[12px] text-silk-dim">
                  {categoryMeta.label}
                </span>
              )}
              <span className="rounded-[3px] border border-line bg-mask-sunken px-2 py-0.5 text-[12px] capitalize text-silk-dim">
                {stack.difficulty}
              </span>
              <span className="rounded-[3px] border border-line bg-mask-sunken px-2 py-0.5 text-[12px] text-silk-dim">
                {OFFLINE_LABELS[stack.offline]}
              </span>
              <span className="rounded-[3px] border border-line bg-mask-sunken px-2 py-0.5 text-[12px] text-silk-dim">
                {COST_LABELS[stack.cost]}
              </span>
            </div>
            <h2 id="stack-drawer-title" className="mt-2 text-[22px] font-[740] tracking-[-0.02em] [font-stretch:84%]">
              {stack.name}
            </h2>
            <p className="mt-1 text-[14.5px] text-silk-dim">{stack.tagline}</p>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close stack blueprint inspector"
            className="shrink-0 rounded-[4px] border border-line bg-mask-sunken p-2 text-silk-dim transition-colors hover:border-copper hover:text-silk focus-visible:outline-2 focus-visible:outline-copper"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>

        {/* Action bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-mask-sunken/70 px-5 py-3">
          <p className="font-mono text-[12px] text-copper-bright">{stack.pipeline}</p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleCompare(stack.id)}
              disabled={!compared && compareLimitReached}
              aria-pressed={compared}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-[4px] border px-3 py-1.5 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-copper disabled:cursor-not-allowed disabled:opacity-45',
                compared
                  ? 'border-copper bg-copper-soft text-copper-bright'
                  : 'border-line-strong bg-mask-raised text-silk hover:border-copper',
              )}
            >
              <GitCompareArrows className="size-3.5" aria-hidden />
              {compared ? 'Pinned in Compare' : 'Pin to Compare'}
            </button>

            <button
              type="button"
              onClick={() => onToggleStudied(stack.id)}
              aria-pressed={studied}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-[4px] border px-3 py-1.5 text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-copper',
                studied
                  ? 'border-ok/60 bg-ok/15 text-ok'
                  : 'border-copper bg-copper text-mask hover:bg-copper-bright',
              )}
            >
              <span
                aria-hidden
                className={cn('size-2 rounded-full', studied ? 'bg-ok' : 'border border-mask bg-transparent')}
              />
              {studied ? 'Soldered (Studied)' : 'Mark Studied'}
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {/* Summary */}
          <p className="max-w-[70ch] text-[15.5px] leading-[1.6] text-silk">{stack.summary}</p>

          {/* Local runnable lab callout */}
          {stack.localLabPath && (
            <div className="rounded-[6px] border border-copper/45 bg-copper-soft px-4 py-3">
              <p className="font-mono text-[11.5px] uppercase tracking-[0.07em] text-copper-bright">
                Runnable repo lab included
              </p>
              <p className="mt-1 text-[14px] text-silk">
                Practice this architecture hands-on in{' '}
                <code className="rounded-[3px] border border-line bg-mask-sunken px-1.5 py-0.5 font-mono text-[12.5px] text-copper-bright">
                  {stack.localLabPath}
                </code>{' '}
                inside the Tracewise GitHub repository — includes runnable code, README exercises, and automated tests.
              </p>
            </div>
          )}

          {/* PCB Signal Flow Schematic */}
          <section aria-labelledby="schematic-heading">
            <h3 id="schematic-heading" className="mb-2.5 text-[15px] font-semibold text-silk">
              Architecture signal flow
            </h3>
            <StackSignalDiagram refCode={stack.refCode} name={stack.name} layers={stack.layers} />
          </section>

          {/* Layers detail table */}
          <section aria-labelledby="layers-heading">
            <h3 id="layers-heading" className="mb-2.5 text-[15px] font-semibold text-silk">
              Layer-by-layer breakdown
            </h3>
            <div className="divide-y divide-line rounded-[6px] border border-line bg-mask-raised/70">
              {stack.layers.map((layer, idx) => (
                <div key={`${layer.role}-${idx}`} className="grid gap-2 px-4 py-3 sm:grid-cols-[150px_190px_minmax(0,1fr)] sm:items-baseline">
                  <span className="font-mono text-[11.5px] uppercase tracking-[0.05em] text-copper-bright">
                    L{idx + 1} · {layer.role}
                  </span>
                  <span className="text-[14px] font-semibold text-silk">{layer.tech}</span>
                  <span className="text-[13.5px] leading-[1.5] text-silk-dim">{layer.why}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Follow one write / request trace */}
          <section aria-labelledby="trace-heading">
            <h3 id="trace-heading" className="mb-2.5 text-[15px] font-semibold text-silk">
              Follow one write (request lifecycle)
            </h3>
            <ol className="space-y-2 rounded-[6px] border border-line bg-mask-sunken p-4">
              {stack.requestTrace.map((step, idx) => (
                <li key={idx} className="flex items-start gap-3 text-[14px] leading-[1.55] text-silk">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-copper/60 bg-mask-raised font-mono text-[11px] text-copper-bright [font-variant-numeric:tabular-nums]">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </section>

          {/* Decision tradeoffs */}
          <section aria-labelledby="tradeoffs-heading" className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-[6px] border border-ok/35 bg-mask-raised/75 p-3.5">
              <p className="font-mono text-[11px] uppercase tracking-[0.07em] text-ok">Choose because</p>
              <p className="mt-1.5 text-[13.5px] leading-[1.55] text-silk">{stack.chooseBecause}</p>
            </div>
            <div className="rounded-[6px] border border-copper/40 bg-mask-raised/75 p-3.5">
              <p className="font-mono text-[11px] uppercase tracking-[0.07em] text-copper-bright">Switch when</p>
              <p className="mt-1.5 text-[13.5px] leading-[1.55] text-silk">{stack.switchWhen}</p>
            </div>
            <div className="rounded-[6px] border border-led/40 bg-mask-raised/75 p-3.5">
              <p className="font-mono text-[11px] uppercase tracking-[0.07em] text-led">Avoid if</p>
              <p className="mt-1.5 text-[13.5px] leading-[1.55] text-silk">{stack.avoidIf}</p>
            </div>
          </section>

          {/* Best for & Scores */}
          <div className="grid gap-4 sm:grid-cols-2">
            <section className="rounded-[6px] border border-line bg-mask-raised/70 p-4">
              <h3 className="text-[14.5px] font-semibold text-silk">Best suited for</h3>
              <ul className="mt-2.5 space-y-1.5">
                {stack.bestFor.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[13.5px] text-silk-dim">
                    <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-copper" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-3.5 flex flex-wrap gap-1.5">
                {stack.primaryLanguages.map((lang) => (
                  <span key={lang} className="rounded-[3px] border border-line bg-mask-sunken px-2 py-0.5 font-mono text-[11.5px] text-silk">
                    {lang}
                  </span>
                ))}
              </div>
            </section>

            <section className="rounded-[6px] border border-line bg-mask-raised/70 p-4">
              <h3 className="text-[14.5px] font-semibold text-silk">Engineering profile</h3>
              <div className="mt-2.5 space-y-2.5">
                {SCORE_ROWS.map(({ key, label }) => {
                  const val = stack.scores[key]
                  return (
                    <div key={key} className="space-y-1">
                      <div className="flex items-center justify-between text-[12.5px]">
                        <span className="text-silk-dim">{label}</span>
                        <span className="font-mono text-silk [font-variant-numeric:tabular-nums]">{val}/5</span>
                      </div>
                      <div className="grid grid-cols-5 gap-1" aria-hidden>
                        {Array.from({ length: 5 }, (_, i) => (
                          <span
                            key={i}
                            className={cn(
                              'h-1.5 rounded-[1px]',
                              i < val ? 'bg-copper' : 'border border-line bg-mask-sunken',
                            )}
                          />
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          </div>

          {/* Starter commands */}
          <section aria-labelledby="starter-heading">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h3 id="starter-heading" className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-silk">
                <Terminal className="size-4 text-copper" aria-hidden />
                Bootstrap commands
              </h3>
              <button
                type="button"
                onClick={() => handleCopy(stack.starterCommands.join('\n'), 'all-cmds')}
                className="inline-flex items-center gap-1 rounded-[4px] border border-line bg-mask-raised px-2.5 py-1 font-mono text-[11.5px] text-silk-dim transition-colors hover:border-copper hover:text-silk focus-visible:outline-2 focus-visible:outline-copper"
              >
                {copiedKey === 'all-cmds' ? <Check className="size-3.5 text-ok" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
                {copiedKey === 'all-cmds' ? 'Copied' : 'Copy all'}
              </button>
            </div>
            <pre className="overflow-x-auto rounded-[6px] border border-line bg-mask-sunken p-3.5 font-mono text-[12.5px] leading-[1.6] text-silk">
              <code>{stack.starterCommands.join('\n')}</code>
            </pre>
          </section>

          {/* Folder structure */}
          <section aria-labelledby="folder-heading">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h3 id="folder-heading" className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-silk">
                <FolderTree className="size-4 text-copper" aria-hidden />
                Starter folder blueprint
              </h3>
              <button
                type="button"
                onClick={() => handleCopy(stack.folderTree, 'tree')}
                className="inline-flex items-center gap-1 rounded-[4px] border border-line bg-mask-raised px-2.5 py-1 font-mono text-[11.5px] text-silk-dim transition-colors hover:border-copper hover:text-silk focus-visible:outline-2 focus-visible:outline-copper"
              >
                {copiedKey === 'tree' ? <Check className="size-3.5 text-ok" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
                {copiedKey === 'tree' ? 'Copied' : 'Copy tree'}
              </button>
            </div>
            <pre className="overflow-x-auto rounded-[6px] border border-line bg-mask-sunken p-3.5 font-mono text-[12.5px] leading-[1.55] text-silk-dim">
              <code>{stack.folderTree}</code>
            </pre>
          </section>

          {/* Official Docs */}
          <section aria-labelledby="docs-heading">
            <h3 id="docs-heading" className="mb-2.5 text-[15px] font-semibold text-silk">
              Primary official documentation
            </h3>
            <div className="flex flex-wrap gap-2">
              {stack.docs.map((doc) => (
                <a
                  key={doc.url}
                  href={doc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-[4px] border border-line-strong bg-mask-raised px-3 py-1.5 text-[13.5px] text-silk transition-colors hover:border-copper hover:text-copper-bright focus-visible:outline-2 focus-visible:outline-copper"
                >
                  {doc.label}
                  <ExternalLink className="size-3.5 text-copper" aria-hidden />
                </a>
              ))}
            </div>
          </section>
        </div>
      </div>
    </dialog>
  )
}

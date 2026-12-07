import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import type { Snippet } from '@/content/schema'

let highlighterPromise: Promise<typeof import('shiki')> | null = null
const loadShiki = () => (highlighterPromise ??= import('shiki'))

/** Syntax-highlighted code. Lazy-loads shiki; renders plain text first. */
export function CodeBlock({ snippet, className }: { snippet: Snippet; className?: string }) {
  const [html, setHtml] = useState<string | null>(null)
  useEffect(() => {
    let alive = true
    loadShiki()
      .then((shiki) =>
        shiki.codeToHtml(snippet.code, {
          lang: snippet.lang,
          themes: { dark: 'vitesse-dark', light: 'vitesse-light' },
          defaultColor: false,
        }),
      )
      .then((h) => alive && setHtml(h))
      .catch(() => alive && setHtml(null))
    return () => {
      alive = false
    }
  }, [snippet.code, snippet.lang])

  return (
    <figure className={cn('relative my-4 border-y border-line bg-mask-sunken', className)}>
      <span aria-hidden className="copper-bus pointer-events-none absolute inset-x-0 top-0 h-px opacity-60" />
      <div className="flex items-center justify-between gap-3 border-b border-line px-3 py-1.5">
        <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-silk-dim">
          <svg aria-hidden width="9" height="9" viewBox="0 0 9 9" className="shrink-0 text-copper">
            <rect x="2.5" y="2.5" width="4" height="4" transform="rotate(45 4.5 4.5)" fill="none" stroke="currentColor" strokeWidth="1" />
          </svg>
          {snippet.lang}
        </span>
        <button
          type="button"
          className="font-mono text-[11px] uppercase tracking-[0.12em] text-silk-dim transition-colors hover:text-copper-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper-bright"
          onClick={() => navigator.clipboard?.writeText(snippet.code)}
        >
          Copy
        </button>
      </div>
      {html ? (
        <div className="shiki-wrap overflow-x-auto p-4 text-[14px] leading-6" dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <pre className="overflow-x-auto p-4 text-[14px] leading-6">
          <code>{snippet.code}</code>
        </pre>
      )}
      {snippet.caption && <figcaption className="border-t border-line px-3 py-2 text-sm text-silk-dim">{snippet.caption}</figcaption>}
    </figure>
  )
}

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
    <figure className={cn('my-4 overflow-hidden rounded-[6px] border border-line bg-mask-sunken', className)}>
      <div className="flex items-center justify-between border-b border-line px-3 py-1.5 font-mono text-[12px] text-silk-dim">
        <span>{snippet.lang}</span>
        <button
          type="button"
          className="hover:text-copper-bright"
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

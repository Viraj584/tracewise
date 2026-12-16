import { Check, Copy, Play, Terminal } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { HighlighterCore, LanguageRegistration } from 'shiki/core'
import { getRunnerMode, TryItRunner } from '@/features/study/TryItRunner'
import { cn } from '@/lib/utils'

type LangLoader = () => Promise<{ default: LanguageRegistration[] }>

const LANG_LOADERS: Record<string, LangLoader> = {
  ada: () => import('shiki/langs/ada.mjs'),
  apl: () => import('shiki/langs/apl.mjs'),
  asm: () => import('shiki/langs/asm.mjs'),
  bash: () => import('shiki/langs/bash.mjs'),
  sh: () => import('shiki/langs/bash.mjs'),
  c: () => import('shiki/langs/c.mjs'),
  clojure: () => import('shiki/langs/clojure.mjs'),
  cobol: () => import('shiki/langs/cobol.mjs'),
  'common-lisp': () => import('shiki/langs/common-lisp.mjs'),
  cpp: () => import('shiki/langs/cpp.mjs'),
  crystal: () => import('shiki/langs/crystal.mjs'),
  csharp: () => import('shiki/langs/csharp.mjs'),
  dart: () => import('shiki/langs/dart.mjs'),
  elixir: () => import('shiki/langs/elixir.mjs'),
  elm: () => import('shiki/langs/elm.mjs'),
  erlang: () => import('shiki/langs/erlang.mjs'),
  'fortran-free-form': () => import('shiki/langs/fortran-free-form.mjs'),
  fsharp: () => import('shiki/langs/fsharp.mjs'),
  gleam: () => import('shiki/langs/gleam.mjs'),
  go: () => import('shiki/langs/go.mjs'),
  groovy: () => import('shiki/langs/groovy.mjs'),
  haskell: () => import('shiki/langs/haskell.mjs'),
  java: () => import('shiki/langs/java.mjs'),
  javascript: () => import('shiki/langs/javascript.mjs'),
  js: () => import('shiki/langs/javascript.mjs'),
  json: () => import('shiki/langs/json.mjs'),
  julia: () => import('shiki/langs/julia.mjs'),
  kotlin: () => import('shiki/langs/kotlin.mjs'),
  lua: () => import('shiki/langs/lua.mjs'),
  matlab: () => import('shiki/langs/matlab.mjs'),
  mojo: () => import('shiki/langs/mojo.mjs'),
  nim: () => import('shiki/langs/nim.mjs'),
  'objective-c': () => import('shiki/langs/objective-c.mjs'),
  ocaml: () => import('shiki/langs/ocaml.mjs'),
  pascal: () => import('shiki/langs/pascal.mjs'),
  perl: () => import('shiki/langs/perl.mjs'),
  php: () => import('shiki/langs/php.mjs'),
  powershell: () => import('shiki/langs/powershell.mjs'),
  prolog: () => import('shiki/langs/prolog.mjs'),
  python: () => import('shiki/langs/python.mjs'),
  py: () => import('shiki/langs/python.mjs'),
  r: () => import('shiki/langs/r.mjs'),
  racket: () => import('shiki/langs/racket.mjs'),
  ruby: () => import('shiki/langs/ruby.mjs'),
  rust: () => import('shiki/langs/rust.mjs'),
  scala: () => import('shiki/langs/scala.mjs'),
  smalltalk: () => import('shiki/langs/smalltalk.mjs'),
  solidity: () => import('shiki/langs/solidity.mjs'),
  sql: () => import('shiki/langs/sql.mjs'),
  swift: () => import('shiki/langs/swift.mjs'),
  'system-verilog': () => import('shiki/langs/system-verilog.mjs'),
  typescript: () => import('shiki/langs/typescript.mjs'),
  ts: () => import('shiki/langs/typescript.mjs'),
  vb: () => import('shiki/langs/vb.mjs'),
  verilog: () => import('shiki/langs/verilog.mjs'),
  vhdl: () => import('shiki/langs/vhdl.mjs'),
  wasm: () => import('shiki/langs/wasm.mjs'),
  zig: () => import('shiki/langs/zig.mjs'),
}

let hlPromise: Promise<HighlighterCore> | null = null
const loaded = new Set<string>()
const inflight = new Map<string, Promise<void>>()

function getHighlighter() {
  return (hlPromise ??= Promise.all([
    import('shiki/core'),
    import('shiki/engine/javascript'),
    import('shiki/themes/vitesse-dark.mjs'),
    import('shiki/themes/vitesse-light.mjs'),
  ]).then(([{ createHighlighterCore }, { createJavaScriptRegexEngine }, dark, light]) =>
    createHighlighterCore({
      themes: [dark.default, light.default],
      langs: [],
      engine: createJavaScriptRegexEngine(),
    }),
  ))
}

async function highlightWithLines(code: string, rawLang: string): Promise<string> {
  const hl = await getHighlighter()
  const key = rawLang.toLowerCase()
  const loader = LANG_LOADERS[key]
  let lang = 'text'
  if (loader) {
    if (!loaded.has(key)) {
      let req = inflight.get(key)
      if (!req) {
        req = loader()
          .then((mod) => hl.loadLanguage(mod.default))
          .then(() => {
            loaded.add(key)
          })
          .finally(() => inflight.delete(key))
        inflight.set(key, req)
      }
      await req
    }
    lang = key === 'sh' ? 'bash' : key === 'js' ? 'javascript' : key === 'ts' ? 'typescript' : key === 'py' ? 'python' : key
  }
  return hl.codeToHtml(code, {
    lang,
    themes: { dark: 'vitesse-dark', light: 'vitesse-light' },
    defaultColor: false,
  })
}

/**
 * Screenshot-style line-numbered annotated code example with expected output strip
 * and optional interactive TryItRunner for supported languages (Python, JS/TS, Bash).
 */
export function AnnotatedCodeExample({
  lang,
  code,
  output,
  caption,
  className,
}: {
  lang: string
  code: string
  output: string
  caption?: string
  className?: string
}) {
  const [html, setHtml] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [showRunner, setShowRunner] = useState(false)
  const [visible, setVisible] = useState(() => typeof IntersectionObserver === 'undefined')
  const figureRef = useRef<HTMLElement>(null)
  const runnerMode = getRunnerMode(lang)
  const lines = useMemo(() => code.replace(/\r\n/g, '\n').split('\n'), [code])

  useEffect(() => {
    if (visible || typeof IntersectionObserver === 'undefined') return
    const node = figureRef.current
    if (!node) return
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true)
          io.disconnect()
        }
      },
      { rootMargin: '320px 0px' },
    )
    io.observe(node)
    return () => io.disconnect()
  }, [visible])

  useEffect(() => {
    if (!visible) return
    let alive = true
    highlightWithLines(code, lang)
      .then((h) => {
        if (alive) setHtml(h)
      })
      .catch(() => {
        if (alive) setHtml(null)
      })
    return () => {
      alive = false
    }
  }, [code, lang, visible])

  const copy = () => {
    navigator.clipboard?.writeText(code)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1500)
  }

  return (
    <figure ref={figureRef} className={cn('relative overflow-hidden border-y border-line bg-mask-sunken', className)}>
      <span aria-hidden className="copper-bus pointer-events-none absolute inset-x-0 top-0 z-10 h-px opacity-85" />

      {/* Top datum bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-3 py-1.5 font-mono text-[11.5px] text-silk-dim">
        <span className="inline-flex items-center gap-2">
          <svg
            role="img"
            aria-label="Annotated example fiducial"
            viewBox="0 0 14 14"
            className="size-3.5 shrink-0 text-copper"
          >
            <title>Annotated example fiducial</title>
            <path d="M7 0v3M7 11v3M0 7h3M11 7h3" stroke="currentColor" strokeWidth="1" />
            <rect
              x="4.5"
              y="4.5"
              width="5"
              height="5"
              transform="rotate(45 7 7)"
              fill="none"
              stroke="var(--signal)"
              strokeWidth="1"
            />
          </svg>
          <span className="uppercase tracking-[0.08em]">{lang}</span>
          <span aria-hidden className="text-line-strong">·</span>
          <span className="tnum text-silk-dim/80">{lines.length} lines</span>
        </span>
        <div className="flex items-center gap-3">
          {runnerMode && (
            <button
              type="button"
              onClick={() => setShowRunner((v) => !v)}
              aria-expanded={showRunner}
              className={cn(
                'inline-flex min-h-[28px] items-center gap-1.5 px-1.5 py-0.5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-copper',
                showRunner ? 'text-copper-bright' : 'text-silk-dim hover:text-copper-bright',
              )}
            >
              <Play className="size-3" aria-hidden />
              <span>{showRunner ? 'Hide runner' : 'Try it'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={copy}
            className="inline-flex min-h-[28px] items-center gap-1.5 px-1.5 py-0.5 text-silk-dim transition-colors hover:text-copper-bright focus-visible:outline focus-visible:outline-2 focus-visible:outline-copper"
          >
            {copied ? <Check className="size-3.5 text-ok" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>

      {/* Line-numbered code surface (CS50 textbook style) */}
      <div className="grid grid-cols-[auto_minmax(0,1fr)] overflow-x-auto text-[14px] leading-6">
        <div
          aria-hidden
          className="tnum select-none border-r border-line/60 bg-mask-deep/40 px-3 py-3.5 text-right font-mono text-[12px] leading-6 text-silk-dim/55"
        >
          {lines.map((_, idx) => (
            <div key={idx}>{idx + 1}</div>
          ))}
        </div>
        {html ? (
          <div
            className="shiki-wrap min-w-0 overflow-x-auto px-4 py-3.5 font-mono text-[13.5px] leading-6"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        ) : (
          <pre className="min-w-0 overflow-x-auto px-4 py-3.5 font-mono text-[13.5px] leading-6 text-silk">
            <code>{code}</code>
          </pre>
        )}
      </div>

      {/* Expected output datum strip */}
      <div className="border-t border-line bg-mask-deep/55 px-3.5 py-2.5">
        <div className="mb-1 flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-tin-hi">
          <Terminal className="size-3 shrink-0" aria-hidden />
          <span>Output</span>
        </div>
        <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-[13px] leading-5 text-silk">{output}</pre>
      </div>

      {caption && (
        <figcaption className="border-t border-line px-3.5 py-2 text-[13.5px] text-silk-dim">{caption}</figcaption>
      )}

      {showRunner && runnerMode && (
        <div className="border-t border-line bg-mask px-3 py-3">
          <TryItRunner lang={lang} code={code} />
        </div>
      )}
    </figure>
  )
}

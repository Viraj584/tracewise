import { Check, Copy } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { HighlighterCore, LanguageRegistration } from 'shiki/core'
import { cn } from '@/lib/utils'
import type { Snippet } from '@/content/schema'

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
  ini: () => import('shiki/langs/ini.mjs'),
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

let highlighterPromise: Promise<HighlighterCore> | null = null
const loadedLangs = new Set<string>()
const inflightLangs = new Map<string, Promise<void>>()

function getHighlighter() {
  return (highlighterPromise ??= Promise.all([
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

async function highlightCode(code: string, rawLang: string): Promise<string> {
  const hl = await getHighlighter()
  const key = rawLang.toLowerCase()
  const loader = LANG_LOADERS[key]
  let lang = 'text'
  if (loader) {
    if (!loadedLangs.has(key)) {
      let pending = inflightLangs.get(key)
      if (!pending) {
        pending = loader()
          .then((mod) => hl.loadLanguage(mod.default))
          .then(() => {
            loadedLangs.add(key)
          })
          .finally(() => inflightLangs.delete(key))
        inflightLangs.set(key, pending)
      }
      await pending
    }
    lang = key === 'sh' ? 'bash' : key === 'js' ? 'javascript' : key === 'ts' ? 'typescript' : key === 'py' ? 'python' : key
  }
  return hl.codeToHtml(code, {
    lang,
    themes: { dark: 'vitesse-dark', light: 'vitesse-light' },
    defaultColor: false,
  })
}

/** Syntax-highlighted code. Lazy-loads only the needed Shiki grammar; renders plain text first. */
export function CodeBlock({ snippet, className }: { snippet: Snippet; className?: string }) {
  const [html, setHtml] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let alive = true
    highlightCode(snippet.code, snippet.lang)
      .then((h) => {
        if (alive) setHtml(h)
      })
      .catch(() => {
        if (alive) setHtml(null)
      })
    return () => {
      alive = false
    }
  }, [snippet.code, snippet.lang])

  const copy = () => {
    navigator.clipboard?.writeText(snippet.code)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1500)
  }

  return (
    <figure className={cn('relative my-4 overflow-hidden border-y border-line bg-mask-sunken', className)}>
      <span aria-hidden className="copper-bus pointer-events-none absolute inset-x-0 top-0 z-10 h-px opacity-90" />
      <div className="flex items-center justify-between border-b border-line bg-transparent px-3 py-1.5 font-mono text-[12px] text-silk-dim">
        <span className="inline-flex items-center gap-2">
          <svg
            role="img"
            aria-label="Code sample fiducial"
            viewBox="0 0 14 14"
            className="size-3.5 shrink-0 text-copper"
          >
            <title>Code sample fiducial</title>
            <path d="M7 0v3M7 11v3M0 7h3M11 7h3" stroke="currentColor" strokeWidth="1" />
            <rect x="4.5" y="4.5" width="5" height="5" transform="rotate(45 7 7)" fill="none" stroke="var(--signal)" strokeWidth="1" />
          </svg>
          <span>{snippet.lang}</span>
        </span>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 px-1.5 py-0.5 transition-colors hover:text-copper-bright"
          onClick={copy}
        >
          {copied ? <Check className="size-3.5 text-ok" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      {html ? (
        <div className="shiki-wrap overflow-x-auto p-4 text-[14px] leading-6" dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <pre className="overflow-x-auto p-4 text-[14px] leading-6 text-silk">
          <code>{snippet.code}</code>
        </pre>
      )}
      {snippet.caption && <figcaption className="border-t border-line px-3 py-2 text-sm text-silk-dim">{snippet.caption}</figcaption>}
    </figure>
  )
}

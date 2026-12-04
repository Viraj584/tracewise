import { Play, RotateCcw, Terminal, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { cn } from '@/lib/utils'

type RunnerMode = 'js' | 'shell' | 'python'

export function getRunnerMode(lang?: string): RunnerMode | null {
  const l = (lang ?? '').toLowerCase().trim()
  if (l === 'js' || l === 'javascript' || l === 'ts' || l === 'typescript' || l === 'jsx' || l === 'tsx') return 'js'
  if (l === 'bash' || l === 'sh' || l === 'shell' || l === 'zsh' || l === 'console' || l === 'git') return 'shell'
  if (l === 'py' || l === 'python') return 'python'
  return null
}

/** Run JS/TS-like code in a sandboxed Blob Worker with 2s timeout guard. */
function runJsInWorker(source: string): Promise<{ logs: string[]; error?: string; ms: number }> {
  return new Promise((resolve) => {
    const start = performance.now()
    const workerSrc = `
      self.onmessage = async (e) => {
        const logs = [];
        const fmt = (v) => {
          if (typeof v === 'string') return v;
          try { return JSON.stringify(v); } catch { return String(v); }
        };
        const console = {
          log: (...a) => logs.push(a.map(fmt).join(' ')),
          info: (...a) => logs.push(a.map(fmt).join(' ')),
          warn: (...a) => logs.push('WARN: ' + a.map(fmt).join(' ')),
          error: (...a) => logs.push('ERR: ' + a.map(fmt).join(' ')),
        };
        try {
          const fn = new Function('console', e.data);
          const result = await fn(console);
          if (result !== undefined && logs.length === 0) logs.push(fmt(result));
          self.postMessage({ logs });
        } catch (err) {
          self.postMessage({ logs, error: err && err.message ? err.message : String(err) });
        }
      };
    `
    const blob = new Blob([workerSrc], { type: 'application/javascript' })
    const url = URL.createObjectURL(blob)
    const worker = new Worker(url)
    const timer = setTimeout(() => {
      worker.terminate()
      URL.revokeObjectURL(url)
      resolve({ logs: [], error: 'Timed out after 2000ms (check for an infinite loop).', ms: 2000 })
    }, 2000)

    worker.onmessage = (ev) => {
      clearTimeout(timer)
      worker.terminate()
      URL.revokeObjectURL(url)
      const data = ev.data as { logs: string[]; error?: string }
      resolve({ logs: data.logs ?? [], error: data.error, ms: Math.round(performance.now() - start) })
    }
    worker.onerror = (ev) => {
      clearTimeout(timer)
      worker.terminate()
      URL.revokeObjectURL(url)
      resolve({ logs: [], error: ev.message || 'Runtime error', ms: Math.round(performance.now() - start) })
    }
    worker.postMessage(source)
  })
}

/* ───────────── Offline In-Memory Linux & Git Mini-Terminal ───────────── */

interface GitCommit {
  hash: string
  branch: string
  message: string
  files: Record<string, string>
}

interface ShellState {
  cwd: string
  env: Record<string, string>
  files: Record<string, string>
  dirs: Set<string>
  gitInit: boolean
  branch: string
  branches: Set<string>
  staged: Set<string>
  commits: GitCommit[]
}

function createShellState(): ShellState {
  return {
    cwd: '/home/dev/project',
    env: {
      USER: 'dev',
      HOME: '/home/dev',
      SHELL: '/bin/bash',
      PATH: '/usr/local/bin:/usr/bin:/bin',
    },
    dirs: new Set(['/', '/bin', '/etc', '/home', '/home/dev', '/home/dev/project', '/home/dev/project/src']),
    files: {
      '/etc/hosts': '127.0.0.1 localhost\n::1 localhost\n',
      '/home/dev/project/README.md': '# Tracewise Lab\nPractice Linux and Git commands safely offline.\n',
      '/home/dev/project/src/app.sh': '#!/usr/bin/env bash\necho "Hello from Tracewise"\n',
      '/home/dev/project/notes.txt': 'alpha\nbeta\ngamma\ntracewise\n',
    },
    gitInit: true,
    branch: 'main',
    branches: new Set(['main']),
    staged: new Set(),
    commits: [
      {
        hash: 'a1b2c3d',
        branch: 'main',
        message: 'Initial commit',
        files: {
          'README.md': '# Tracewise Lab\nPractice Linux and Git commands safely offline.\n',
          'src/app.sh': '#!/usr/bin/env bash\necho "Hello from Tracewise"\n',
          'notes.txt': 'alpha\nbeta\ngamma\ntracewise\n',
        },
      },
    ],
  }
}

function normPath(cwd: string, p: string): string {
  const raw = p.startsWith('/') ? p : `${cwd}/${p}`
  const parts: string[] = []
  for (const seg of raw.split('/')) {
    if (!seg || seg === '.') continue
    if (seg === '..') parts.pop()
    else parts.push(seg)
  }
  return '/' + parts.join('/')
}

function tokenize(line: string): string[] {
  const out: string[] = []
  let cur = ''
  let quote: '"' | "'" | null = null
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (quote) {
      if (ch === quote) quote = null
      else cur += ch
    } else if (ch === '"' || ch === "'") {
      quote = ch
    } else if (/\s/.test(ch)) {
      if (cur) {
        out.push(cur)
        cur = ''
      }
    } else {
      cur += ch
    }
  }
  if (cur) out.push(cur)
  return out
}

const BUILTINS = new Set(['cd', 'echo', 'export', 'printf', 'pwd', 'type', 'help', 'clear'])
const BINARIES: Record<string, string> = {
  ls: '/usr/bin/ls',
  cat: '/usr/bin/cat',
  grep: '/usr/bin/grep',
  printf: '/usr/bin/printf',
  git: '/usr/bin/git',
  mkdir: '/usr/bin/mkdir',
  touch: '/usr/bin/touch',
  rm: '/usr/bin/rm',
  ps: '/usr/bin/ps',
  uname: '/usr/bin/uname',
  whoami: '/usr/bin/whoami',
  wc: '/usr/bin/wc',
}

function execShellCommand(rawLine: string, st: ShellState): string {
  const trimmed = rawLine.trim()
  if (!trimmed || trimmed.startsWith('#')) return ''
  // Simple variable expansion
  const expanded = trimmed.replace(/\$([A-Za-z_][A-Za-z0-9_]*)/g, (_, k: string) => st.env[k] ?? '')
  const tokens = tokenize(expanded)
  const cmd = tokens[0]
  const args = tokens.slice(1)

  if (cmd === 'help') {
    return 'Built-in offline commands: pwd, ls, cd, cat, echo, printf, mkdir, touch, rm, grep, wc, type, which, env, ps, uname, whoami, git (init/status/add/commit/log/branch/checkout/diff), clear'
  }
  if (cmd === 'pwd') return st.cwd
  if (cmd === 'whoami') return st.env.USER
  if (cmd === 'uname') return args.includes('-a') ? 'Linux tracewise-lab 6.8.0-offline x86_64 GNU/Linux' : 'Linux'
  if (cmd === 'env') return Object.entries(st.env).map(([k, v]) => `${k}=${v}`).join('\n')
  if (cmd === 'ps') return '  PID TTY          TIME CMD\n    1 pts/0    00:00:00 init\n   42 pts/0    00:00:00 bash\n   77 pts/0    00:00:00 ps'
  if (cmd === 'echo') return args.join(' ')
  if (cmd === 'printf') return args.slice(1).join(' ').replace(/\\n/g, '\n') || (args[0] ?? '').replace(/\\n/g, '\n')
  if (cmd === 'export') {
    for (const a of args) {
      const idx = a.indexOf('=')
      if (idx > 0) st.env[a.slice(0, idx)] = a.slice(idx + 1)
    }
    return ''
  }
  if (cmd === 'type') {
    const all = args.includes('-a')
    const names = args.filter((a) => !a.startsWith('-'))
    return names
      .map((n) => {
        const lines: string[] = []
        if (BUILTINS.has(n)) lines.push(`${n} is a shell builtin`)
        if ((all || lines.length === 0) && BINARIES[n]) lines.push(`${n} is ${BINARIES[n]}`)
        return lines.length ? lines.join('\n') : `bash: type: ${n}: not found`
      })
      .join('\n')
  }
  if (cmd === 'which') {
    return args.map((n) => BINARIES[n] ?? `${n} not found`).join('\n')
  }
  if (cmd === 'cd') {
    const dest = args[0] ? normPath(st.cwd, args[0].replace(/^~/, st.env.HOME)) : st.env.HOME
    if (!st.dirs.has(dest)) return `cd: no such directory: ${args[0]}`
    st.cwd = dest
    return ''
  }
  if (cmd === 'ls') {
    const flags = args.filter((a) => a.startsWith('-')).join('')
    const targetArg = args.find((a) => !a.startsWith('-'))
    const dir = targetArg ? normPath(st.cwd, targetArg) : st.cwd
    if (!st.dirs.has(dir)) {
      if (dir in st.files) return targetArg ?? dir
      return `ls: cannot access '${targetArg}': No such file or directory`
    }
    const prefix = dir === '/' ? '/' : `${dir}/`
    const children = new Set<string>()
    for (const d of st.dirs) {
      if (d !== dir && d.startsWith(prefix)) {
        const rest = d.slice(prefix.length).split('/')[0]
        if (rest) children.add(`${rest}/`)
      }
    }
    for (const f of Object.keys(st.files)) {
      if (f.startsWith(prefix)) {
        const rest = f.slice(prefix.length)
        if (!rest.includes('/')) children.add(rest)
      }
    }
    const list = [...children].sort()
    if (flags.includes('l')) {
      return list.map((name) => `${name.endsWith('/') ? 'drwxr-xr-x' : '-rw-r--r--'} 1 dev dev  4096 ${name}`).join('\n')
    }
    return list.join('  ')
  }
  if (cmd === 'mkdir') {
    for (const a of args.filter((x) => !x.startsWith('-'))) {
      st.dirs.add(normPath(st.cwd, a))
    }
    return ''
  }
  if (cmd === 'touch') {
    for (const a of args.filter((x) => !x.startsWith('-'))) {
      const p = normPath(st.cwd, a)
      if (!(p in st.files)) st.files[p] = ''
    }
    return ''
  }
  if (cmd === 'rm') {
    for (const a of args.filter((x) => !x.startsWith('-'))) {
      const p = normPath(st.cwd, a)
      delete st.files[p]
    }
    return ''
  }
  if (cmd === 'cat') {
    return args
      .map((a) => {
        const p = normPath(st.cwd, a)
        return p in st.files ? st.files[p].replace(/\n$/, '') : `cat: ${a}: No such file or directory`
      })
      .join('\n')
  }
  if (cmd === 'grep') {
    const [pat, fileArg] = args.filter((a) => !a.startsWith('-'))
    if (!pat || !fileArg) return 'usage: grep <pattern> <file>'
    const p = normPath(st.cwd, fileArg)
    if (!(p in st.files)) return `grep: ${fileArg}: No such file`
    const re = new RegExp(pat, args.includes('-i') ? 'i' : '')
    return st.files[p]
      .split('\n')
      .filter((l) => l && re.test(l))
      .join('\n')
  }
  if (cmd === 'wc') {
    const fileArg = args.find((a) => !a.startsWith('-'))
    if (!fileArg) return 'usage: wc <file>'
    const p = normPath(st.cwd, fileArg)
    if (!(p in st.files)) return `wc: ${fileArg}: No such file`
    const txt = st.files[p]
    const lines = txt.split('\n').filter(Boolean).length
    const words = txt.trim() ? txt.trim().split(/\s+/).length : 0
    return `  ${lines}   ${words}  ${txt.length} ${fileArg}`
  }
  if (cmd === 'git') {
    const sub = args[0]
    const projPrefix = '/home/dev/project/'
    const workFiles = (): Record<string, string> => {
      const out: Record<string, string> = {}
      for (const [k, v] of Object.entries(st.files)) {
        if (k.startsWith(projPrefix)) out[k.slice(projPrefix.length)] = v
      }
      return out
    }
    if (sub === 'init') {
      st.gitInit = true
      return 'Initialized empty Git repository in /home/dev/project/.git/'
    }
    if (!st.gitInit) return 'fatal: not a git repository (run "git init")'
    const head = st.commits[0]?.files ?? {}
    if (sub === 'status') {
      const cur = workFiles()
      const untracked = Object.keys(cur).filter((f) => !(f in head) && !st.staged.has(f))
      const modified = Object.keys(cur).filter((f) => f in head && head[f] !== cur[f] && !st.staged.has(f))
      const lines = [`On branch ${st.branch}`]
      if (st.staged.size) lines.push(`Changes to be committed:\n  ${[...st.staged].map((f) => `staged: ${f}`).join('\n  ')}`)
      if (modified.length) lines.push(`Changes not staged:\n  ${modified.map((f) => `modified: ${f}`).join('\n  ')}`)
      if (untracked.length) lines.push(`Untracked files:\n  ${untracked.join('\n  ')}`)
      if (!st.staged.size && !modified.length && !untracked.length) lines.push('nothing to commit, working tree clean')
      return lines.join('\n')
    }
    if (sub === 'add') {
      const target = args[1]
      const cur = workFiles()
      if (!target) return 'Nothing specified, nothing added.'
      if (target === '.' || target === '-A') Object.keys(cur).forEach((f) => st.staged.add(f))
      else if (target in cur) st.staged.add(target)
      else return `fatal: pathspec '${target}' did not match any files`
      return `Staged ${st.staged.size} file(s).`
    }
    if (sub === 'commit') {
      const mIdx = args.indexOf('-m')
      const msg = mIdx !== -1 ? args[mIdx + 1] : ''
      if (!msg) return 'error: provide a commit message with git commit -m "message"'
      const hash = Math.random().toString(16).slice(2, 9)
      const snap = { ...head }
      const cur = workFiles()
      for (const f of st.staged) snap[f] = cur[f] ?? ''
      st.commits.unshift({ hash, branch: st.branch, message: msg, files: snap })
      st.staged.clear()
      return `[${st.branch} ${hash}] ${msg}`
    }
    if (sub === 'log') {
      return st.commits.map((c) => `${c.hash} (${c.branch}) ${c.message}`).join('\n')
    }
    if (sub === 'branch') {
      if (args[1]) {
        st.branches.add(args[1])
        return `Created branch '${args[1]}'`
      }
      return [...st.branches].map((b) => (b === st.branch ? `* ${b}` : `  ${b}`)).join('\n')
    }
    if (sub === 'checkout' || sub === 'switch') {
      const createFlag = args[1] === '-b' || args[1] === '-c'
      const name = createFlag ? args[2] : args[1]
      if (!name) return `usage: git ${sub} [-b] <branch>`
      if (createFlag) st.branches.add(name)
      if (!st.branches.has(name)) return `error: branch '${name}' not found`
      st.branch = name
      return `Switched to branch '${name}'`
    }
    if (sub === 'diff') {
      const cur = workFiles()
      const diffs = Object.keys(cur).filter((f) => f in head && head[f] !== cur[f])
      return diffs.length ? diffs.map((f) => `diff --git a/${f} b/${f}\n- ${head[f].trim()}\n+ ${cur[f].trim()}`).join('\n') : '(no unstaged diff)'
    }
    return `git: '${sub ?? ''}' is not supported in this offline mini-terminal. Try status, add, commit, log, branch, switch, diff.`
  }

  return `tracewise-sh: '${cmd}' is not simulated offline. Type 'help' to see available commands.`
}

/* ───────────── Lazy Pyodide Loader (only if user clicks Run Python) ───────────── */

interface PyodideInstance {
  runPythonAsync: (code: string) => Promise<unknown>
}

let pyodidePromise: Promise<PyodideInstance> | null = null

async function loadPyodideRuntime(): Promise<PyodideInstance> {
  if (pyodidePromise) return pyodidePromise
  pyodidePromise = new Promise<PyodideInstance>((resolve, reject) => {
    const win = window as unknown as { loadPyodide?: () => Promise<PyodideInstance> }
    const init = () => {
      if (!win.loadPyodide) {
        reject(new Error('Pyodide failed to initialize.'))
        return
      }
      win.loadPyodide().then(resolve).catch(reject)
    }
    if (win.loadPyodide) {
      init()
      return
    }
    const script = document.createElement('script')
    script.src = 'https://cdn.jsdelivr.net/pyodide/v0.27.4/full/pyodide.js'
    script.async = true
    script.onload = init
    script.onerror = () => {
      pyodidePromise = null
      reject(new Error('Python WASM runtime requires an internet connection on first load.'))
    }
    document.head.appendChild(script)
  })
  return pyodidePromise
}

/* ───────────── Public Component ───────────── */

export function TryItRunner({ code, lang, prompt }: { code: string; lang?: string; prompt?: string }) {
  const mode = getRunnerMode(lang)
  const [open, setOpen] = useState(false)
  const [editorCode, setEditorCode] = useState(code)
  const [output, setOutput] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const [running, setRunning] = useState(false)
  const [runtimeMs, setRuntimeMs] = useState<number | null>(null)

  // Shell state
  const shellRef = useRef<ShellState>(createShellState())
  const [shellInput, setShellInput] = useState('')
  const [shellHistory, setShellHistory] = useState<{ cmd: string; out: string }[]>([])

  if (!mode) return null

  const label = mode === 'shell' ? 'Open Linux/Git Mini-Terminal' : mode === 'python' ? 'Run Python in Browser' : 'Try JS Live'

  const runCode = async () => {
    setRunning(true)
    setError(null)
    if (mode === 'js') {
      const res = await runJsInWorker(editorCode)
      setOutput(res.logs.length ? res.logs : res.error ? [] : ['(no console output)'])
      setError(res.error ?? null)
      setRuntimeMs(res.ms)
      setRunning(false)
      return
    }
    if (mode === 'python') {
      const t0 = performance.now()
      try {
        const py = await loadPyodideRuntime()
        const wrapped = `
import io, sys
_buf = io.StringIO()
_old = sys.stdout
sys.stdout = _buf
try:
${editorCode
  .split('\n')
  .map((l) => `    ${l}`)
  .join('\n')}
finally:
    sys.stdout = _old
_buf.getvalue()
`
        const res = await py.runPythonAsync(wrapped)
        const text = String(res ?? '').trimEnd()
        setOutput(text ? text.split('\n') : ['(no stdout output)'])
        setRuntimeMs(Math.round(performance.now() - t0))
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err))
      } finally {
        setRunning(false)
      }
    }
  }

  const runShellLine = (line: string) => {
    const trimmed = line.trim()
    if (!trimmed) return
    if (trimmed === 'clear') {
      setShellHistory([])
      setShellInput('')
      return
    }
    const out = execShellCommand(trimmed, shellRef.current)
    setShellHistory((prev) => [...prev, { cmd: `${shellRef.current.cwd}$ ${trimmed}`, out }])
    setShellInput('')
  }

  const runLessonSnippet = () => {
    const lines = code
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('#'))
    for (const l of lines) runShellLine(l)
  }

  return (
    <div className="mt-3">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          'inline-flex items-center gap-1.5 rounded-[4px] border px-2.5 py-1 font-mono text-[12px] transition-colors',
          open
            ? 'border-copper bg-copper/15 font-semibold text-copper-bright'
            : 'border-line bg-mask-sunken/70 text-silk-dim hover:border-copper/60 hover:text-silk',
        )}
      >
        {mode === 'shell' ? <Terminal className="size-3.5 text-copper" aria-hidden /> : <Play className="size-3.5 text-copper" aria-hidden />}
        {open ? 'Hide interactive runner' : label}
      </button>

      {open && (
        <div className="mt-2.5 overflow-hidden rounded-[6px] border border-copper/40 bg-mask-sunken shadow-[inset_0_1px_0_var(--bevel-hi)]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-mask-raised/70 px-3.5 py-2 font-mono text-[11px]">
            <span className="flex items-center gap-2 uppercase tracking-[0.08em] text-copper">
              <span className="size-1.5 rounded-full bg-ok" aria-hidden />
              {mode === 'shell'
                ? 'Offline POSIX & Git Mini-Terminal'
                : mode === 'python'
                  ? 'Python WASM Sandbox (Pyodide)'
                  : 'Sandboxed JS Worker (Offline)'}
            </span>
            {mode === 'shell' ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={runLessonSnippet}
                  className="inline-flex items-center gap-1 rounded-[3px] bg-copper px-2 py-0.5 font-semibold text-mask hover:bg-copper-bright"
                >
                  <Play className="size-3" aria-hidden /> Run lesson commands
                </button>
                <button
                  type="button"
                  onClick={() => {
                    shellRef.current = createShellState()
                    setShellHistory([])
                  }}
                  className="inline-flex items-center gap-1 rounded-[3px] border border-line px-2 py-0.5 text-silk-dim hover:text-silk"
                >
                  <RotateCcw className="size-3" aria-hidden /> Reset FS
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={running}
                  onClick={() => void runCode()}
                  className="inline-flex items-center gap-1 rounded-[3px] bg-copper px-2.5 py-0.5 font-semibold text-mask hover:bg-copper-bright disabled:opacity-50"
                >
                  <Play className="size-3" aria-hidden /> {running ? 'Running…' : 'Run'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditorCode(code)
                    setOutput([])
                    setError(null)
                    setRuntimeMs(null)
                  }}
                  className="inline-flex items-center gap-1 rounded-[3px] border border-line px-2 py-0.5 text-silk-dim hover:text-silk"
                >
                  <RotateCcw className="size-3" aria-hidden /> Reset
                </button>
              </div>
            )}
          </div>

          {prompt && (
            <p className="border-b border-line/70 bg-mask/50 px-3.5 py-2 text-[13px] text-silk-dim">
              <span className="font-mono text-[11px] uppercase text-copper">Exercise · </span>
              {prompt}
            </p>
          )}

          {mode === 'shell' ? (
            <div className="p-3 font-mono text-[12.5px]">
              <div className="max-h-52 space-y-2 overflow-y-auto pb-2">
                {shellHistory.length === 0 && (
                  <p className="text-silk-dim/80">
                    Click &ldquo;Run lesson commands&rdquo; above or type a command below (try <code className="text-copper-bright">ls -l</code>,{' '}
                    <code className="text-copper-bright">git status</code>, or <code className="text-copper-bright">help</code>).
                  </p>
                )}
                {shellHistory.map((h, idx) => (
                  <div key={idx}>
                    <div className="text-copper-bright">{h.cmd}</div>
                    {h.out && <pre className="mt-0.5 whitespace-pre-wrap text-silk">{h.out}</pre>}
                  </div>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  runShellLine(shellInput)
                }}
                className="mt-1 flex items-center gap-2 border-t border-line/70 pt-2"
              >
                <span className="shrink-0 text-copper">{shellRef.current.cwd}$</span>
                <input
                  type="text"
                  value={shellInput}
                  onChange={(e) => setShellInput(e.target.value)}
                  placeholder="Type a Linux or Git command…"
                  aria-label="Shell command input"
                  className="min-w-0 flex-1 bg-transparent text-silk outline-none placeholder:text-silk-dim/55"
                />
                {shellHistory.length > 0 && (
                  <button
                    type="button"
                    aria-label="Clear terminal"
                    onClick={() => setShellHistory([])}
                    className="text-silk-dim hover:text-silk"
                  >
                    <Trash2 className="size-3.5" aria-hidden />
                  </button>
                )}
              </form>
            </div>
          ) : (
            <div className="grid divide-y divide-line md:grid-cols-2 md:divide-x md:divide-y-0">
              <textarea
                value={editorCode}
                onChange={(e) => setEditorCode(e.target.value)}
                rows={Math.max(5, Math.min(14, editorCode.split('\n').length + 1))}
                spellCheck={false}
                aria-label="Editable code sandbox"
                className="w-full resize-y bg-mask-sunken p-3 font-mono text-[13px] leading-relaxed text-silk outline-none"
              />
              <div className="flex flex-col bg-mask/60 p-3 font-mono text-[12.5px]">
                <div className="mb-1.5 flex items-center justify-between text-[10.5px] uppercase tracking-[0.08em] text-silk-dim">
                  <span>Output console</span>
                  {runtimeMs !== null && <span className="text-copper">{runtimeMs} ms</span>}
                </div>
                {error ? (
                  <pre className="whitespace-pre-wrap text-led">{error}</pre>
                ) : output.length > 0 ? (
                  <pre className="whitespace-pre-wrap text-ok">{output.join('\n')}</pre>
                ) : (
                  <span className="text-silk-dim/65">Press Run to execute code safely in the browser.</span>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

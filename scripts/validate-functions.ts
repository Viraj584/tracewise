// Run with: npx tsx scripts/validate-functions.ts
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { FUNCTION_CATEGORIES } from '../src/content/functions-types.ts'
import type { FunctionLevel } from '../src/content/functions-types.ts'

const content = join(import.meta.dirname, '../src/content')
const functionsDir = join(content, 'functions')
const largeReferences = new Set('python javascript typescript c cpp java go rust c-sharp php ruby swift kotlin dart sql bash'.split(' '))
const categories = FUNCTION_CATEGORIES.map(category => category.id)
const levels: FunctionLevel[] = ['beginner', 'intermediate', 'advanced']
const issues: string[] = []

type Fields = Record<string, unknown>
const isText = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0

function object(value: unknown, path: string): value is Fields {
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) return true
  issues.push(`${path}: expected an object`)
  return false
}

function textFields(row: Fields, path: string, required: string[], optional: string[] = []) {
  for (const field of [...required, ...optional.filter(key => key in row)]) {
    if (!isText(row[field])) issues.push(`${path}.${field}: expected non-empty text`)
  }
}

function strings(value: unknown, path: string): string[] {
  if (Array.isArray(value) && value.every(isText)) return value
  issues.push(`${path}: expected an array of non-empty strings`)
  return []
}

function httpsUrl(value: unknown, path: string) {
  if (isText(value) && /^https:\/\/[^/\s]/.test(value) && !/\s/.test(value) && URL.canParse(value)) return
  issues.push(`${path}: expected an absolute https:// URL`)
}

// Some languages use tokens that are ordinary operators or quotes in others.
// Mask quoted literals so marker text inside a printed message doesn't qualify.
function hasExplanation(line: string, langId: string) {
  if (/^\s*(?:Explanation|Step \d+|Note):\s+\S/i.test(line)) return true
  // Brainfuck ignores annotation text between its eight instruction characters.
  if (langId === 'brainfuck') return /[a-z]{2,}\s+[a-z]{2,}/i.test(line)
  if (langId === 'smalltalk') return /"[^"]*\p{L}/u.test(line.replace(/'(?:''|[^'])*'/g, ''))
  if (langId === 'visual-basic') return /'|(?:^|:)\s*REM\s/i.test(line.replace(/"(?:""|[^"])*"/g, ''))

  const code = line.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`/g, ' ')
  switch (langId) {
    case 'apl': return code.includes('⍝')
    case 'cobol': return /\*>|^.{6}\*|^\s*\*\s/.test(code)
    case 'fortran': return /!|^[cC*]\s/.test(code)
    case 'matlab': case 'erlang': return code.includes('%')
    case 'prolog': return /%|\/\*/.test(code)
    case 'racket': case 'common-lisp': case 'clojure': return /;|#\|/.test(code)
    case 'webassembly': return /;;|\(;/.test(code)
    case 'arm-assembly': case 'x86-assembly': return /;|\/\/|\/\*|@|(?:^|\s)#\s+\p{L}/u.test(code)
    case 'ocaml': return code.includes('(*')
    case 'f-sharp': return /\(\*|\/\//.test(code)
    case 'pascal': return /\(\*|\{|\/\//.test(code)
    case 'sql': case 'vhdl': return /--|\/\*/.test(code)
    case 'lua': case 'ada': return code.includes('--')
    case 'elm': case 'haskell': return /--|\{-/.test(code)
    case 'php': return /#|\/\/|\/\*/.test(code)
    case 'python': case 'bash': case 'ruby': case 'r': case 'julia': case 'elixir':
    case 'powershell': case 'perl': case 'nim': case 'mojo': case 'crystal':
      return /#(?![!])/.test(code)
    default: return /\/\/|\/\*/.test(code)
  }
}

function checkExample(value: unknown, path: string, langId: string) {
  if (!object(value, path)) return
  textFields(value, path, ['lang', 'code', 'output'], ['caption'])
  if (!isText(value.code)) return
  const lines = value.code.split(/\r?\n/).filter(line => line.trim())
  if (lines.length < 2 || !lines.some(line => hasExplanation(line, langId))) {
    issues.push(`${path}.code: include at least two non-blank lines and a comment explaining the example`)
  }
}

function checkParams(value: unknown, path: string) {
  if (!Array.isArray(value)) {
    issues.push(`${path}: expected an array of parameters`)
    return
  }
  value.forEach((param: unknown, i) => {
    const where = `${path}[${i}]`
    if (!object(param, where)) return
    textFields(param, where, ['name', 'description'], ['type', 'default'])
    if ('optional' in param && typeof param.optional !== 'boolean') issues.push(`${where}.optional: expected a boolean`)
  })
}

function checkIds(value: unknown, path: string, ids: Set<string>) {
  for (const id of strings(value, path)) {
    if (!ids.has(id)) issues.push(`${path}: unknown function id "${id}"`)
  }
}

function checkReference(value: unknown, langId: string, file: string) {
  if (!object(value, file)) return
  textFields(value, file, ['langName', 'shikiLang', 'officialDocsName', 'beginnerNote'])
  httpsUrl(value.officialDocsUrl, `${file}.officialDocsUrl`)
  if (value.langId !== langId) issues.push(`${file}.langId: expected "${langId}" to match the filename`)
  if (!Array.isArray(value.functions)) {
    issues.push(`${file}.functions: expected an array`)
    return
  }
  const minimum = largeReferences.has(langId) ? 18 : 14
  if (value.functions.length < minimum) issues.push(`${file}: found ${value.functions.length} functions, need at least ${minimum}`)

  const ids = new Set<string>()
  const links: { value: unknown; path: string }[] = []
  value.functions.forEach((fn: unknown, i) => {
    const path = `${file}.functions[${i}]`
    if (!object(fn, path)) return
    textFields(fn, path, ['id', 'name', 'signature', 'returns'], ['module', 'gotcha'])
    if (isText(fn.id)) {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(fn.id)) issues.push(`${path}.id: expected a kebab-case id`)
      if (ids.has(fn.id)) issues.push(`${path}.id: duplicate id "${fn.id}"`)
      ids.add(fn.id)
    }
    if (!categories.some(id => id === fn.category)) issues.push(`${path}.category: expected one of ${categories.join(', ')}`)
    if (!levels.some(level => level === fn.level)) issues.push(`${path}.level: expected one of ${levels.join(', ')}`)
    if (!isText(fn.summary) || fn.summary.trim().length < 35 || !/[a-z].*\s.*[a-z]/is.test(fn.summary)) {
      issues.push(`${path}.summary: describe the function in plain English using at least 35 characters`)
    }
    httpsUrl(fn.docUrl, `${path}.docUrl`)
    if ('params' in fn) checkParams(fn.params, `${path}.params`)
    checkExample(fn.example, `${path}.example`, langId)
    if ('keywords' in fn) strings(fn.keywords, `${path}.keywords`)
    if ('related' in fn) links.push({ value: fn.related, path: `${path}.related` })
  })

  for (const link of links) checkIds(link.value, link.path, ids)
  if ('walkthrough' in value && object(value.walkthrough, `${file}.walkthrough`)) {
    textFields(value.walkthrough, `${file}.walkthrough`, ['title', 'subtitle', 'code', 'output'])
    checkIds(value.walkthrough.fnIds, `${file}.walkthrough.fnIds`, ids)
  }
}

const languageIds = new Set(readdirSync(join(content, 'languages')).filter(file => file.endsWith('.ts')).sort().map(file => file.slice(0, -3)))
const files = new Set(existsSync(functionsDir) ? readdirSync(functionsDir).filter(file => file.endsWith('.json')).sort() : [])
for (const id of languageIds) {
  if (!files.has(`${id}.json`)) issues.push(`${id}.json: missing function reference`)
}
for (const file of files) {
  const langId = file.slice(0, -5)
  if (!languageIds.has(langId)) issues.push(`${file}: no matching language definition`)
  try {
    checkReference(JSON.parse(readFileSync(join(functionsDir, file), 'utf8')), langId, file)
  } catch (error) {
    issues.push(`${file}: ${error instanceof Error ? error.message : String(error)}`)
  }
}

if (issues.length) {
  console.error(issues.join('\n'))
  console.error(`Function Atlas validation failed with ${issues.length} issues.`)
  process.exitCode = 1
} else {
  console.log(`Validated Function Atlas references for all ${languageIds.size} languages.`)
}

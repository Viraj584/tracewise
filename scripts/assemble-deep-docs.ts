// Run with: npx tsx scripts/assemble-deep-docs.ts [python c cpp rust]
// Merges shard arrays from src/content/functions/shards/<langId>/*.json into src/content/functions/<langId>.json
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { LanguageFunction, LanguageFunctionReference } from '../src/content/functions-types.ts'

const functionsDir = join(import.meta.dirname, '../src/content/functions')
const shardsRoot = join(functionsDir, 'shards')

const requested = process.argv.slice(2)
const langs = requested.length
  ? requested
  : existsSync(shardsRoot)
    ? readdirSync(shardsRoot, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()
    : []

if (!langs.length) {
  console.log('No shard directories found under src/content/functions/shards/.')
  process.exit(0)
}

for (const langId of langs) {
  const shardDir = join(shardsRoot, langId)
  const targetPath = join(functionsDir, `${langId}.json`)
  if (!existsSync(shardDir) || !existsSync(targetPath)) {
    console.warn(`Skipping ${langId}: missing shard directory or base ${langId}.json`)
    continue
  }
  const base = JSON.parse(readFileSync(targetPath, 'utf8')) as LanguageFunctionReference
  const shardFiles = readdirSync(shardDir).filter((f) => f.endsWith('.json')).sort()
  if (!shardFiles.length) {
    console.warn(`Skipping ${langId}: no shard JSON files found`)
    continue
  }

  const toKebab = (raw: string) =>
    raw
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')

  const byId = new Map<string, LanguageFunction>()
  let walkthrough = base.walkthrough

  for (const file of shardFiles) {
    const raw = JSON.parse(readFileSync(join(shardDir, file), 'utf8')) as
      | LanguageFunction[]
      | { functions: LanguageFunction[]; walkthrough?: LanguageFunctionReference['walkthrough']; beginnerNote?: string }
    const list = Array.isArray(raw) ? raw : raw.functions
    if (!Array.isArray(list)) {
      throw new Error(`${langId}/${file}: expected an array or { functions: [...] }`)
    }
    if (!Array.isArray(raw) && raw.walkthrough) walkthrough = raw.walkthrough
    for (const fn of list) {
      if (!fn?.id) throw new Error(`${langId}/${file}: function entry missing id`)
      const normId = toKebab(fn.id)
      // Newer shard entry wins if same id appears twice
      byId.set(normId, { ...fn, id: normId })
    }
  }

  // Keep any walkthrough fnIds if missing by checking base.functions as fallback
  if (walkthrough) {
    for (const wId of walkthrough.fnIds) {
      const normW = toKebab(wId)
      if (!byId.has(normW)) {
        const fallback = base.functions.find((f) => toKebab(f.id) === normW)
        if (fallback) byId.set(normW, { ...fallback, id: normW })
      }
    }
  }

  const validIds = new Set(byId.keys())
  const mergedFunctions = Array.from(byId.values()).map((fn) => ({
    ...fn,
    related: fn.related
      ? Array.from(new Set(fn.related.map(toKebab).filter((id) => validIds.has(id) && id !== fn.id)))
      : undefined,
  }))

  const assembled: LanguageFunctionReference = {
    ...base,
    walkthrough: walkthrough
      ? { ...walkthrough, fnIds: walkthrough.fnIds.map(toKebab).filter((id) => validIds.has(id)) }
      : undefined,
    functions: mergedFunctions,
  }

  writeFileSync(targetPath, JSON.stringify(assembled, null, 2) + '\n')
  console.log(`Assembled ${langId}.json from ${shardFiles.length} shards -> ${mergedFunctions.length} functions`)
}

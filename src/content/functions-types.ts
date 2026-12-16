export type FunctionCategory = 'io' | 'strings' | 'collections' | 'numbers' | 'control' | 'files' | 'async' | 'core'

export const FUNCTION_CATEGORIES: {
  id: FunctionCategory
  label: string
  shortLabel: string
  blurb: string
}[] = [
  { id: 'io', label: 'Input and output', shortLabel: 'I/O', blurb: 'Read input and display results.' },
  { id: 'strings', label: 'Strings and text', shortLabel: 'Strings', blurb: 'Find, split, and change pieces of text.' },
  { id: 'collections', label: 'Collections', shortLabel: 'Collections', blurb: 'Group values and work with their items.' },
  { id: 'numbers', label: 'Numbers and math', shortLabel: 'Numbers', blurb: 'Calculate, round, and compare numbers.' },
  { id: 'control', label: 'Control flow', shortLabel: 'Control', blurb: 'Choose what runs next or repeat a step.' },
  { id: 'files', label: 'Files and paths', shortLabel: 'Files', blurb: 'Locate files and read or write their contents.' },
  { id: 'async', label: 'Asynchronous work', shortLabel: 'Async', blurb: 'Start tasks and handle results as they become available.' },
  { id: 'core', label: 'Language basics', shortLabel: 'Core', blurb: 'Create values, inspect their types, and convert between them.' },
]

export type FunctionLevel = 'beginner' | 'intermediate' | 'advanced'

export interface FunctionParam {
  name: string
  type?: string
  optional?: boolean
  default?: string
  description: string
}

export interface LanguageFunction {
  id: string
  name: string
  signature: string
  module?: string
  category: FunctionCategory
  level: FunctionLevel
  summary: string
  params?: FunctionParam[]
  returns: string
  example: { lang: string; code: string; output: string; caption?: string }
  gotcha?: string
  related?: string[]
  keywords?: string[]
  docUrl: string
}

export interface LanguageFunctionReference {
  langId: string
  langName: string
  shikiLang: string
  officialDocsName: string
  officialDocsUrl: string
  beginnerNote: string
  walkthrough?: { title: string; subtitle: string; code: string; output: string; fnIds: string[] }
  functions: LanguageFunction[]
}

export interface FunctionCatalogEntry {
  langId: string
  langName: string
  shikiLang: string
  officialDocsName: string
  officialDocsUrl: string
  functionCount: number
  categories: FunctionCategory[]
}

export interface FunctionSearchEntry {
  langId: string
  langName: string
  id: string
  name: string
  signature: string
  category: FunctionCategory
  level: FunctionLevel
  summary: string
  keywords: string[]
}

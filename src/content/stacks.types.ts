/**
 * Shared type contract for the Tracewise Tech Stack Atlas.
 * Covers websites, full-stack web apps, Android/mobile, backend servers,
 * databases/data layers, DevOps/infrastructure, realtime/AI, and desktop/IoT.
 */

export type StackCategoryId =
  | 'website'
  | 'webapp'
  | 'mobile'
  | 'backend'
  | 'database'
  | 'devops'
  | 'realtime-ai'
  | 'desktop-iot'

export type StackScale = 'solo' | 'startup' | 'enterprise'
export type StackDifficulty = 'beginner' | 'intermediate' | 'advanced'
export type OfflineSupport = 'full' | 'partial' | 'online-only'
export type CostProfile = 'free-tier' | 'low-vps' | 'managed-usage' | 'enterprise-cloud'

export interface StackLayer {
  role: 'Client / UI' | 'Routing / Edge' | 'Server / API' | 'Auth / Security' | 'ORM / Driver' | 'Database / Storage' | 'Cache / Queue' | 'Runtime / Hosting' | 'Observability'
  tech: string
  why: string
}

export interface StackRef {
  label: string
  url: string
}

export interface StackBlueprint {
  id: string
  /** PCB-style silkscreen reference designator, e.g. 'S01', 'M04', 'D02' */
  refCode: string
  name: string
  tagline: string
  category: StackCategoryId
  scale: StackScale[]
  difficulty: StackDifficulty
  offline: OfflineSupport
  cost: CostProfile
  primaryLanguages: string[]
  /** Concise one-line pipeline, e.g. "Next.js App Router -> Route Handlers -> Drizzle -> PostgreSQL -> Vercel/Fly" */
  pipeline: string
  summary: string
  bestFor: string[]
  chooseBecause: string
  switchWhen: string
  avoidIf: string
  layers: StackLayer[]
  /** Step-by-step lifecycle of a single user write or request */
  requestTrace: string[]
  /** Copyable shell commands to bootstrap a real starter */
  starterCommands: string[]
  /** Compact directory tree showing how the project is organized */
  folderTree: string
  /** Optional relative path to a runnable lab in stack-atlas/ */
  localLabPath?: string
  /** Official documentation links only (real, verified URLs) */
  docs: StackRef[]
  /** Tag keywords for search & wizard matching */
  tags: string[]
  /** Scores (1-5) for side-by-side comparison */
  scores: {
    dx: number
    performance: number
    scalability: number
    opsSimplicity: number
    ecosystem: number
  }
}

export interface CompatibilityRule {
  id: string
  verdict: 'golden' | 'caution' | 'anti-pattern'
  combination: string
  title: string
  explanation: string
  betterAlternative: string
}

export interface LayerConcept {
  id: string
  layer: string
  question: string
  options: string[]
  ruleOfThumb: string
}

export interface StackLearningStage {
  id: string
  step: number
  title: string
  goal: string
  recommendedStackIds: string[]
  localLabPath?: string
  milestone: string
}

export interface StackCategoryMeta {
  id: StackCategoryId
  refCode: string
  label: string
  shortLabel: string
  description: string
  mentalModel: string
}

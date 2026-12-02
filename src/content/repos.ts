import type { RepoEntry } from './schema'

export interface RepoSection { id: string; label: string; blurb: string; group: 'learn' | 'design' | 'ai' }
export interface RepoData { sections: RepoSection[]; repos: RepoEntry[] }

/** Merged and verified by scripts/verify-repos.mts from the agents' drafts. */
const mod = Object.values(import.meta.glob<{ default: RepoData }>('./repos.json', { eager: true }))[0]
export const repoData: RepoData = mod?.default ?? { sections: [], repos: [] }

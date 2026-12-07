import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { resolveProgressKey, useProgress } from './progress'
import { getThemeMeta, type ThemeId } from './theme'

export const SRS_INTERVAL_DAYS = [1, 3, 7, 21, 60] as const
const DAY_MS = 24 * 60 * 60 * 1000

export interface StudyGoal {
  roadmapId: string | null
  hoursPerWeek: number
  paceUnit: 'day' | 'week'
  paceAmount: number
}

export interface ProofEntry {
  repoUrl: string
  liveUrl?: string
  summary?: string
  checks: Record<string, boolean>
  updatedAt: number
}

export interface ReviewEntry {
  /** 0..4 index into SRS_INTERVAL_DAYS */
  level: number
  nextDue: number
  lastReviewed: number
}

export interface GistConfig {
  token: string
  gistId: string
  lastSynced?: number
}

export interface BookmarkEntry {
  title: string
  href: string
  kind: string
  savedAt: number
}

export interface DrillRecord {
  id: string
  track: string
  score: number
  total: number
  durationSec: number
  date: number
}

export function dateKeyOf(d = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export interface DsaTracker {
  easy: number
  medium: number
  hard: number
  contests: number
}

interface StudySnapshot {
  goal: StudyGoal
  notes: Record<string, string>
  proofs: Record<string, ProofEntry>
  reviews: Record<string, ReviewEntry>
  /** YYYY-MM-DD -> total focused minutes logged */
  activity: Record<string, number>
  bookmarks: Record<string, BookmarkEntry>
  drillHistory: DrillRecord[]
  dsaTracker: DsaTracker
}

interface StudyState extends StudySnapshot {
  gist: GistConfig
  setGoal: (patch: Partial<StudyGoal>) => void
  setNote: (key: string, text: string) => void
  setProof: (key: string, patch: Partial<Omit<ProofEntry, 'updatedAt'>>) => void
  toggleProofCheck: (key: string, checkId: string) => void
  recordReview: (key: string, outcome: 'again' | 'good' | 'easy') => void
  snoozeReview: (key: string, days?: number) => void
  logStudyMinutes: (minutes: number, dayKey?: string) => void
  toggleBookmark: (key: string, entry: Omit<BookmarkEntry, 'savedAt'>) => void
  recordDrill: (entry: Omit<DrillRecord, 'id' | 'date'>) => void
  bumpDsaCount: (kind: keyof DsaTracker, delta: number) => void
  setGistConfig: (patch: Partial<GistConfig>) => void
  exportFullJSON: () => string
  importFullJSON: (json: string, mode?: 'replace' | 'merge') => { doneCount: number; notesCount: number; proofsCount: number }
  resetStudy: () => void
}

const FORBIDDEN = new Set(['__proto__', 'constructor', 'prototype'])

function cleanRecord<T>(raw: unknown, keep: (v: unknown) => T | null): Record<string, T> {
  const out: Record<string, T> = {}
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (FORBIDDEN.has(k) || !k.trim()) continue
    const parsed = keep(v)
    if (parsed !== null) out[k] = parsed
  }
  return out
}

const DEFAULT_GOAL: StudyGoal = { roadmapId: null, hoursPerWeek: 14, paceUnit: 'day', paceAmount: 2 }

export const useStudyStore = create<StudyState>()(
  persist(
    (set, get) => ({
      goal: DEFAULT_GOAL,
      notes: {},
      proofs: {},
      reviews: {},
      activity: {},
      bookmarks: {},
      drillHistory: [],
      dsaTracker: { easy: 0, medium: 0, hard: 0, contests: 0 },
      gist: { token: '', gistId: '' },

      setGoal: (patch) =>
        set((s) => {
          const unit = patch.paceUnit ?? s.goal.paceUnit ?? 'week'
          const maxForUnit = unit === 'day' ? 16 : 112
          const minForUnit = unit === 'day' ? 0.5 : 1
          let amount = s.goal.paceAmount ?? (unit === 'day' ? +(s.goal.hoursPerWeek / 7).toFixed(1) : s.goal.hoursPerWeek)
          if (patch.paceAmount !== undefined && Number.isFinite(patch.paceAmount)) {
            amount = Math.max(minForUnit, Math.min(maxForUnit, Math.round(patch.paceAmount * 2) / 2))
          } else if (patch.hoursPerWeek !== undefined && Number.isFinite(patch.hoursPerWeek)) {
            const clampedWk = Math.max(1, Math.min(112, Math.round(patch.hoursPerWeek * 2) / 2))
            amount = unit === 'day' ? Math.max(0.5, Math.min(16, Math.round((clampedWk / 7) * 2) / 2)) : clampedWk
          } else if (patch.paceUnit && patch.paceUnit !== s.goal.paceUnit) {
            // Convert seamlessly when switching between per-day and per-week
            amount =
              patch.paceUnit === 'day'
                ? Math.max(0.5, Math.min(16, Math.round((s.goal.hoursPerWeek / 7) * 2) / 2))
                : Math.max(1, Math.min(112, Math.round(s.goal.hoursPerWeek)))
          }
          const hoursPerWeek = unit === 'day' ? Math.round(amount * 7 * 10) / 10 : amount
          return {
            goal: {
              roadmapId: patch.roadmapId !== undefined ? patch.roadmapId : s.goal.roadmapId,
              paceUnit: unit,
              paceAmount: amount,
              hoursPerWeek,
            },
          }
        }),

      setNote: (key, text) =>
        set((s) => {
          const notes = { ...s.notes }
          if (text.trim().length === 0) delete notes[key]
          else notes[key] = text
          return { notes }
        }),

      setProof: (key, patch) =>
        set((s) => {
          const prev = s.proofs[key] ?? { repoUrl: '', checks: {}, updatedAt: 0 }
          const next: ProofEntry = {
            repoUrl: patch.repoUrl !== undefined ? patch.repoUrl : prev.repoUrl,
            liveUrl: patch.liveUrl !== undefined ? patch.liveUrl : prev.liveUrl,
            summary: patch.summary !== undefined ? patch.summary : prev.summary,
            checks: patch.checks !== undefined ? patch.checks : prev.checks,
            updatedAt: Date.now(),
          }
          return { proofs: { ...s.proofs, [key]: next } }
        }),

      toggleProofCheck: (key, checkId) =>
        set((s) => {
          const prev = s.proofs[key] ?? { repoUrl: '', checks: {}, updatedAt: 0 }
          const checks = { ...prev.checks, [checkId]: !prev.checks[checkId] }
          return { proofs: { ...s.proofs, [key]: { ...prev, checks, updatedAt: Date.now() } } }
        }),

      recordReview: (key, outcome) =>
        set((s) => {
          const now = Date.now()
          const prev = s.reviews[key]
          const curLevel = prev?.level ?? 1
          const nextLevel =
            outcome === 'again'
              ? 0
              : outcome === 'easy'
                ? Math.min(SRS_INTERVAL_DAYS.length - 1, curLevel + 2)
                : Math.min(SRS_INTERVAL_DAYS.length - 1, curLevel + 1)
          const days = SRS_INTERVAL_DAYS[nextLevel]
          return {
            reviews: {
              ...s.reviews,
              [key]: { level: nextLevel, lastReviewed: now, nextDue: now + days * DAY_MS },
            },
          }
        }),

      snoozeReview: (key, days = 2) =>
        set((s) => {
          const now = Date.now()
          const prev = s.reviews[key]
          return {
            reviews: {
              ...s.reviews,
              [key]: {
                level: prev?.level ?? 1,
                lastReviewed: prev?.lastReviewed ?? now,
                nextDue: now + days * DAY_MS,
              },
            },
          }
        }),

      logStudyMinutes: (minutes, dayKey = dateKeyOf()) =>
        set((s) => {
          const add = Math.max(1, Math.min(960, Math.round(minutes)))
          return {
            activity: {
              ...s.activity,
              [dayKey]: Math.min(960, (s.activity[dayKey] ?? 0) + add),
            },
          }
        }),

      toggleBookmark: (key, entry) =>
        set((s) => {
          const bookmarks = { ...s.bookmarks }
          if (key in bookmarks) delete bookmarks[key]
          else bookmarks[key] = { ...entry, savedAt: Date.now() }
          return { bookmarks }
        }),

      recordDrill: (entry) =>
        set((s) => ({
          drillHistory: [
            { ...entry, id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, date: Date.now() },
            ...s.drillHistory,
          ].slice(0, 40),
        })),

      bumpDsaCount: (kind, delta) =>
        set((s) => {
          const cur = s.dsaTracker ?? { easy: 0, medium: 0, hard: 0, contests: 0 }
          return {
            dsaTracker: {
              ...cur,
              [kind]: Math.max(0, (cur[kind] ?? 0) + delta),
            },
          }
        }),

      setGistConfig: (patch) => set((s) => ({ gist: { ...s.gist, ...patch } })),

      exportFullJSON: () => {
        const { goal, notes, proofs, reviews, activity, bookmarks, drillHistory, dsaTracker } = get()
        return JSON.stringify(
          {
            app: 'tracewise',
            version: 3,
            exportedAt: new Date().toISOString(),
            done: useProgress.getState().done,
            study: { goal, notes, proofs, reviews, activity, bookmarks, drillHistory, dsaTracker },
          },
          null,
          2,
        )
      },

      importFullJSON: (json, mode = 'merge') => {
        const doneCount = useProgress.getState().importJSON(json, mode)
        let notesCount = 0
        let proofsCount = 0
        try {
          const parsed = JSON.parse(json) as Record<string, unknown>
          const study = parsed?.study as Record<string, unknown> | undefined
          if (study && typeof study === 'object') {
            const incomingNotes = cleanRecord(study.notes, (v) => (typeof v === 'string' && v.trim() ? v : null))
            const incomingProofs = cleanRecord(study.proofs, (v) => {
              if (!v || typeof v !== 'object' || Array.isArray(v)) return null
              const o = v as Record<string, unknown>
              return {
                repoUrl: typeof o.repoUrl === 'string' ? o.repoUrl : '',
                liveUrl: typeof o.liveUrl === 'string' ? o.liveUrl : undefined,
                summary: typeof o.summary === 'string' ? o.summary : undefined,
                checks: cleanRecord(o.checks, (b) => (typeof b === 'boolean' ? b : null)),
                updatedAt: typeof o.updatedAt === 'number' ? o.updatedAt : Date.now(),
              }
            })
            const incomingReviews = cleanRecord(study.reviews, (v) => {
              if (!v || typeof v !== 'object' || Array.isArray(v)) return null
              const o = v as Record<string, unknown>
              if (typeof o.nextDue !== 'number') return null
              return {
                level: typeof o.level === 'number' ? Math.max(0, Math.min(4, o.level)) : 1,
                nextDue: o.nextDue,
                lastReviewed: typeof o.lastReviewed === 'number' ? o.lastReviewed : Date.now(),
              }
            })
            const rawGoal = study.goal as Record<string, unknown> | undefined
            const incomingGoal: StudyGoal | null =
              rawGoal && typeof rawGoal === 'object'
                ? {
                    roadmapId: typeof rawGoal.roadmapId === 'string' ? rawGoal.roadmapId : null,
                    hoursPerWeek: typeof rawGoal.hoursPerWeek === 'number' ? rawGoal.hoursPerWeek : 14,
                    paceUnit: rawGoal.paceUnit === 'day' || rawGoal.paceUnit === 'week' ? rawGoal.paceUnit : 'week',
                    paceAmount:
                      typeof rawGoal.paceAmount === 'number'
                        ? rawGoal.paceAmount
                        : typeof rawGoal.hoursPerWeek === 'number'
                          ? rawGoal.hoursPerWeek
                          : 14,
                  }
                : null

            const incomingActivity = cleanRecord(study.activity, (v) =>
              typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.min(960, Math.round(v)) : null,
            )
            const incomingBookmarks = cleanRecord(study.bookmarks, (v) => {
              if (!v || typeof v !== 'object' || Array.isArray(v)) return null
              const o = v as Record<string, unknown>
              if (typeof o.title !== 'string' || typeof o.href !== 'string') return null
              return {
                title: o.title,
                href: o.href,
                kind: typeof o.kind === 'string' ? o.kind : 'Link',
                savedAt: typeof o.savedAt === 'number' ? o.savedAt : Date.now(),
              }
            })
            const incomingDrills = Array.isArray(study.drillHistory)
              ? (study.drillHistory as DrillRecord[]).filter((d) => d && typeof d.track === 'string' && typeof d.score === 'number').slice(0, 40)
              : []

            const rawDsa = study.dsaTracker as Record<string, unknown> | undefined
            const incomingDsa: DsaTracker = {
              easy: typeof rawDsa?.easy === 'number' && Number.isFinite(rawDsa.easy) ? Math.max(0, Math.round(rawDsa.easy)) : 0,
              medium: typeof rawDsa?.medium === 'number' && Number.isFinite(rawDsa.medium) ? Math.max(0, Math.round(rawDsa.medium)) : 0,
              hard: typeof rawDsa?.hard === 'number' && Number.isFinite(rawDsa.hard) ? Math.max(0, Math.round(rawDsa.hard)) : 0,
              contests: typeof rawDsa?.contests === 'number' && Number.isFinite(rawDsa.contests) ? Math.max(0, Math.round(rawDsa.contests)) : 0,
            }

            notesCount = Object.keys(incomingNotes).length
            proofsCount = Object.keys(incomingProofs).length

            set((s) => {
              if (mode === 'replace') {
                return {
                  goal: incomingGoal ?? DEFAULT_GOAL,
                  notes: incomingNotes,
                  proofs: incomingProofs,
                  reviews: incomingReviews,
                  activity: incomingActivity,
                  bookmarks: incomingBookmarks,
                  drillHistory: incomingDrills,
                  dsaTracker: incomingDsa,
                }
              }
              const mergedActivity = { ...s.activity }
              for (const [dKey, mins] of Object.entries(incomingActivity)) {
                mergedActivity[dKey] = Math.max(mergedActivity[dKey] ?? 0, mins)
              }
              return {
                goal: incomingGoal?.roadmapId ? incomingGoal : s.goal,
                notes: { ...s.notes, ...incomingNotes },
                proofs: { ...s.proofs, ...incomingProofs },
                reviews: { ...s.reviews, ...incomingReviews },
                activity: mergedActivity,
                bookmarks: { ...s.bookmarks, ...incomingBookmarks },
                drillHistory: [...incomingDrills, ...s.drillHistory].slice(0, 40),
                dsaTracker: {
                  easy: Math.max(s.dsaTracker?.easy ?? 0, incomingDsa.easy),
                  medium: Math.max(s.dsaTracker?.medium ?? 0, incomingDsa.medium),
                  hard: Math.max(s.dsaTracker?.hard ?? 0, incomingDsa.hard),
                  contests: Math.max(s.dsaTracker?.contests ?? 0, incomingDsa.contests),
                },
              }
            })
          }
        } catch {
          /* v1 progress-only backup is already handled */
        }
        return { doneCount, notesCount, proofsCount }
      },

      resetStudy: () => set({ goal: DEFAULT_GOAL, notes: {}, proofs: {}, reviews: {}, activity: {}, bookmarks: {}, drillHistory: [], dsaTracker: { easy: 0, medium: 0, hard: 0, contests: 0 } }),
    }),
    { name: 'tracewise-study', version: 1 },
  ),
)

export interface DueReviewItem {
  key: string
  label: string
  category: string
  href: string
  level: number
  overdueDays: number
  completedAt: number
}

/**
 * Computes items due for spaced repetition review.
 * Any completed pad at least 3 days old (or with an explicit review nextDue <= now) appears here.
 */
export function getDueReviews(
  done: Record<string, number>,
  reviews: Record<string, ReviewEntry>,
  now = Date.now(),
): DueReviewItem[] {
  const out: DueReviewItem[] = []
  for (const [key, completedAt] of Object.entries(done)) {
    // Only review meaningful study units (skip individual guide checkboxes & cert plans)
    if (key.startsWith('guide:') || key.startsWith('cert:plan:')) continue
    const rev = reviews[key]
    const dueAt = rev ? rev.nextDue : completedAt + 3 * DAY_MS
    if (dueAt <= now) {
      const info = resolveProgressKey(key)
      out.push({
        key,
        label: info.label,
        category: info.category,
        href: info.href,
        level: rev?.level ?? 1,
        overdueDays: Math.max(0, Math.floor((now - dueAt) / DAY_MS)),
        completedAt,
      })
    }
  }
  return out.sort((a, b) => b.overdueDays - a.overdueDays || a.completedAt - b.completedAt)
}

/** Push unified JSON backup to a private GitHub Gist. */
export async function pushBackupToGist(token: string, existingGistId?: string): Promise<{ gistId: string; htmlUrl: string }> {
  const trimmedToken = token.trim()
  if (!trimmedToken) throw new Error('Enter a GitHub Personal Access Token (gist scope).')
  const content = useStudyStore.getState().exportFullJSON()
  const url = existingGistId?.trim()
    ? `https://api.github.com/gists/${encodeURIComponent(existingGistId.trim())}`
    : 'https://api.github.com/gists'
  const method = existingGistId?.trim() ? 'PATCH' : 'POST'
  const res = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${trimmedToken}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      description: 'Tracewise Study Progress & Notes Backup',
      public: false,
      files: {
        'tracewise-backup.json': { content },
      },
    }),
  })
  if (!res.ok) {
    const errText = await res.text().catch(() => res.statusText)
    throw new Error(`GitHub API ${res.status}: ${errText.slice(0, 140)}`)
  }
  const data = (await res.json()) as { id: string; html_url: string }
  useStudyStore.getState().setGistConfig({ token: trimmedToken, gistId: data.id, lastSynced: Date.now() })
  return { gistId: data.id, htmlUrl: data.html_url }
}

/** Pull and merge backup JSON from an existing GitHub Gist. */
export async function pullBackupFromGist(
  token: string,
  gistId: string,
  mode: 'merge' | 'replace' = 'merge',
): Promise<{ doneCount: number; notesCount: number; proofsCount: number }> {
  const id = gistId.trim()
  if (!id) throw new Error('Enter your Gist ID to pull from.')
  const headers: Record<string, string> = { Accept: 'application/vnd.github+json' }
  if (token.trim()) headers.Authorization = `Bearer ${token.trim()}`
  const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(id)}`, { headers })
  if (!res.ok) throw new Error(`Could not fetch Gist (${res.status}). Check the Gist ID and token.`)
  const data = (await res.json()) as { files?: Record<string, { content?: string }> }
  const file = data.files?.['tracewise-backup.json'] ?? Object.values(data.files ?? {})[0]
  if (!file?.content) throw new Error('Gist does not contain a tracewise-backup.json file.')
  const counts = useStudyStore.getState().importFullJSON(file.content, mode)
  useStudyStore.getState().setGistConfig({ token: token.trim(), gistId: id, lastSynced: Date.now() })
  return counts
}

/** Generate a shareable PCB Progress Card SVG styled with the user's active Tracewise theme. */
export function buildProgressCardSvg(opts: {
  themeId: ThemeId
  done: Record<string, number>
  notesCount: number
  proofsCount: number
  goalTitle?: string | null
  goalPct?: number | null
}): string {
  const meta = getThemeMeta(opts.themeId)
  const keys = Object.keys(opts.done)
  const total = keys.length
  const cats = [
    { label: 'LANGUAGES', n: keys.filter((k) => k.startsWith('lang:')).length },
    { label: 'ROADMAPS', n: keys.filter((k) => k.startsWith('roadmap:')).length },
    { label: 'ARCHITECTURE', n: keys.filter((k) => k.startsWith('coa:')).length },
    { label: 'ALGORITHMS', n: keys.filter((k) => k.startsWith('algo:') || k.startsWith('track:dsa:')).length },
    { label: 'SYSTEMS/HW', n: keys.filter((k) => k.startsWith('track:linux:') || k.startsWith('track:git:') || k.startsWith('track:hardware:') || k.startsWith('distro:')).length },
    { label: 'PROJECTS/NOTES', n: opts.proofsCount + opts.notesCount + keys.filter((k) => k.startsWith('project:') || k.startsWith('cert:')).length },
  ]

  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  const { mask, raised, copper, silk } = meta.swatch
  const dim = meta.scheme === 'dark' ? '#95abc8' : '#58677a'
  const dateStr = new Date().toISOString().slice(0, 10)
  const goalLine = opts.goalTitle ? `ACTIVE TRACK: ${opts.goalTitle.toUpperCase()} (${opts.goalPct ?? 0}%)` : `BOARD THEME: ${meta.code} · ${meta.name.toUpperCase()}`

  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="420" viewBox="0 0 880 420" role="img" aria-label="Tracewise Progress Card">
  <defs>
    <pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse">
      <circle cx="12" cy="12" r="1" fill="${copper}" opacity="0.18"/>
    </pattern>
  </defs>
  <rect width="880" height="420" rx="14" fill="${mask}"/>
  <rect x="10" y="10" width="860" height="400" rx="10" fill="url(#dots)" stroke="${copper}" stroke-opacity="0.45" stroke-width="1.5"/>
  <!-- Corner mounting holes -->
  <circle cx="30" cy="30" r="6" fill="none" stroke="${copper}" stroke-width="2"/>
  <circle cx="850" cy="30" r="6" fill="none" stroke="${copper}" stroke-width="2"/>
  <circle cx="30" cy="390" r="6" fill="none" stroke="${copper}" stroke-width="2"/>
  <circle cx="850" cy="390" r="6" fill="none" stroke="${copper}" stroke-width="2"/>
  <!-- Copper bus trace -->
  <path d="M 48 110 H 540 L 568 138 H 832" fill="none" stroke="${copper}" stroke-width="2.5" opacity="0.65"/>
  <circle cx="832" cy="138" r="5" fill="${copper}"/>
  <!-- Header -->
  <text x="52" y="64" fill="${copper}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="13" letter-spacing="2">TRACEWISE · SILICON STUDY ATLAS · ${dateStr}</text>
  <text x="52" y="96" fill="${silk}" font-family="system-ui, -apple-system, sans-serif" font-size="30" font-weight="800">Computer Engineering Board Status</text>
  <!-- Total badge -->
  <rect x="650" y="42" width="182" height="72" rx="8" fill="${raised}" stroke="${copper}" stroke-width="1.5"/>
  <text x="741" y="70" text-anchor="middle" fill="${copper}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="11" letter-spacing="1.4">PADS SOLDERED</text>
  <text x="741" y="102" text-anchor="middle" fill="${silk}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="32" font-weight="800">${total}</text>
  <!-- Goal bar -->
  <text x="52" y="144" fill="${dim}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="12" letter-spacing="1.2">${esc(goalLine)}</text>
  <!-- 6 IC Stat Tiles -->
  ${cats
    .map((c, idx) => {
      const col = idx % 3
      const row = Math.floor(idx / 3)
      const x = 52 + col * 266
      const y = 172 + row * 94
      return `<g transform="translate(${x}, ${y})">
    <rect width="246" height="76" rx="7" fill="${raised}" stroke="${copper}" stroke-opacity="0.35" stroke-width="1.2"/>
    <circle cx="18" cy="20" r="3.5" fill="${c.n > 0 ? copper : dim}" opacity="${c.n > 0 ? '1' : '0.45'}"/>
    <text x="30" y="24" fill="${dim}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="11" letter-spacing="1.1">${c.label}</text>
    <text x="18" y="60" fill="${silk}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="28" font-weight="700">${c.n}</text>
  </g>`
    })
    .join('\n  ')}
  <text x="52" y="388" fill="${dim}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="11.5">github.com/Viraj584/tracewise · offline-first engineering roadmap &amp; 3D hardware atlas</text>
</svg>`
}

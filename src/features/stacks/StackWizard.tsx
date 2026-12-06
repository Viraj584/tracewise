import { GitCompareArrows, RotateCcw, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { CostProfile, OfflineSupport, StackBlueprint, StackCategoryId, StackScale } from '@/content/stacks.types'
import { cn } from '@/lib/utils'

interface StackWizardProps {
  stacks: StackBlueprint[]
  compareIds: string[]
  onSelectStack: (stack: StackBlueprint) => void
  onPinForCompare: (ids: string[]) => void
}

type LangPref = 'any' | 'ts' | 'python' | 'mobile-native' | 'systems' | 'classic-web'

interface WizardAnswers {
  target: StackCategoryId | 'any'
  offline: OfflineSupport | 'any'
  scale: StackScale
  language: LangPref
  cost: CostProfile | 'any'
}

const DEFAULT_ANSWERS: WizardAnswers = {
  target: 'webapp',
  offline: 'any',
  scale: 'solo',
  language: 'any',
  cost: 'any',
}

const TARGET_OPTIONS: { value: WizardAnswers['target']; label: string; hint: string }[] = [
  { value: 'website', label: 'Website / Docs / 3D', hint: 'Portfolio, landing page, blog, interactive showcase' },
  { value: 'webapp', label: 'Full-Stack Web App', hint: 'Accounts, forms, dashboards, SaaS workflows' },
  { value: 'mobile', label: 'Android / Mobile App', hint: 'Native Kotlin, offline phone app, or iOS + Android' },
  { value: 'backend', label: 'Backend Server / API', hint: 'REST/gRPC service consumed by web or mobile clients' },
  { value: 'database', label: 'Database / Data Layer', hint: 'OLTP store, cache, analytics, search, or time-series' },
  { value: 'devops', label: 'Server / Hosting / Infra', hint: 'VPS, Docker, Kubernetes, CDN edge, or managed PaaS' },
  { value: 'realtime-ai', label: 'Realtime / Queues / AI', hint: 'Chat, sockets, background jobs, or RAG pipelines' },
  { value: 'desktop-iot', label: 'Desktop / Hardware IoT', hint: 'Local desktop utility or ESP32/MQTT sensor stack' },
]

const OFFLINE_OPTIONS: { value: WizardAnswers['offline']; label: string }[] = [
  { value: 'any', label: 'Any connectivity' },
  { value: 'full', label: 'Must work fully offline' },
  { value: 'partial', label: 'Offline-tolerant / cached' },
  { value: 'online-only', label: 'Always-connected server' },
]

const SCALE_OPTIONS: { value: StackScale; label: string }[] = [
  { value: 'solo', label: 'Solo / Learning / Indie' },
  { value: 'startup', label: 'Startup Product Team' },
  { value: 'enterprise', label: 'Enterprise / High Scale' },
]

const LANG_OPTIONS: { value: LangPref; label: string }[] = [
  { value: 'any', label: 'Best tool for the job' },
  { value: 'ts', label: 'TypeScript / JavaScript' },
  { value: 'python', label: 'Python' },
  { value: 'mobile-native', label: 'Kotlin / Java / Dart' },
  { value: 'systems', label: 'Go / Rust / C++' },
  { value: 'classic-web', label: 'PHP / Elixir / C#' },
]

const COST_OPTIONS: { value: WizardAnswers['cost']; label: string }[] = [
  { value: 'any', label: 'Any budget' },
  { value: 'free-tier', label: 'Free tier / Zero server bill' },
  { value: 'low-vps', label: 'Predictable low-cost VPS' },
  { value: 'managed-usage', label: 'Managed usage-based cloud' },
  { value: 'enterprise-cloud', label: 'Enterprise cloud infrastructure' },
]

function matchesLanguage(stack: StackBlueprint, pref: LangPref): boolean {
  if (pref === 'any') return true
  const joined = `${stack.primaryLanguages.join(' ')} ${stack.tags.join(' ')}`.toLowerCase()
  if (pref === 'ts') return /typescript|javascript|node|bun|react|next|astro|svelte/.test(joined)
  if (pref === 'python') return /python|django|fastapi/.test(joined)
  if (pref === 'mobile-native') return /kotlin|java|dart|flutter|android/.test(joined)
  if (pref === 'systems') return /\bgo\b|golang|rust|c\+\+|esp32|tauri/.test(joined)
  if (pref === 'classic-web') return /php|laravel|elixir|phoenix|c#|dotnet|asp\.net/.test(joined)
  return true
}

export function StackWizard({ stacks, compareIds, onSelectStack, onPinForCompare }: StackWizardProps) {
  const [answers, setAnswers] = useState<WizardAnswers>(DEFAULT_ANSWERS)

  const ranked = useMemo(() => {
    return stacks
      .map((stack) => {
        let score = 0
        const reasons: string[] = []

        if (answers.target === 'any') {
          score += 35
        } else if (stack.category === answers.target) {
          score += 44
          reasons.push('Matches target domain')
        } else if (
          (answers.target === 'webapp' && (stack.category === 'backend' || stack.category === 'database')) ||
          (answers.target === 'mobile' && stack.category === 'backend')
        ) {
          score += 14
        }

        if (answers.offline === 'any') {
          score += 14
        } else if (stack.offline === answers.offline) {
          score += 20
          reasons.push(`Offline mode: ${stack.offline}`)
        } else if (answers.offline === 'partial' && stack.offline === 'full') {
          score += 14
          reasons.push('Exceeds offline requirement')
        }

        if (stack.scale.includes(answers.scale)) {
          score += 16
          reasons.push(`Proven at ${answers.scale} scale`)
        }

        if (answers.language !== 'any' && matchesLanguage(stack, answers.language)) {
          score += 12
          reasons.push(`Fits ${stack.primaryLanguages.slice(0, 2).join(' / ')}`)
        } else if (answers.language === 'any') {
          score += 8
        }

        if (answers.cost === 'any') {
          score += 8
        } else if (stack.cost === answers.cost) {
          score += 12
          reasons.push(`Budget fit: ${stack.cost}`)
        }

        // Tie-break slightly on ops simplicity for solo, scalability for enterprise
        const tieBonus =
          answers.scale === 'solo'
            ? stack.scores.opsSimplicity
            : answers.scale === 'enterprise'
              ? stack.scores.scalability
              : stack.scores.dx
        const pct = Math.min(99, Math.round(((score + tieBonus) / 109) * 100))

        return { stack, score: score + tieBonus, pct, reasons }
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
  }, [stacks, answers])

  const topThreeIds = ranked.slice(0, 3).map((r) => r.stack.id)

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)]">
      {/* Questions panel */}
      <div className="space-y-5 rounded-[6px] border border-line bg-mask-raised p-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-copper-bright">Decision wizard</p>
            <h3 className="mt-0.5 text-[18px] font-[720] [font-stretch:88%]">What must work first?</h3>
          </div>
          <button
            type="button"
            onClick={() => setAnswers(DEFAULT_ANSWERS)}
            className="inline-flex items-center gap-1 rounded-[4px] border border-line bg-mask-sunken px-2.5 py-1 text-[12.5px] text-silk-dim transition-colors hover:border-copper hover:text-silk focus-visible:outline-2 focus-visible:outline-copper"
          >
            <RotateCcw className="size-3.5" aria-hidden />
            Reset
          </button>
        </div>

        {/* Q1 Target */}
        <fieldset className="space-y-2">
          <legend className="text-[13.5px] font-semibold text-silk">1. What are you shipping?</legend>
          <div className="grid gap-1.5 sm:grid-cols-2">
            {TARGET_OPTIONS.map((opt) => {
              const active = answers.target === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setAnswers((a) => ({ ...a, target: opt.value }))}
                  aria-pressed={active}
                  className={cn(
                    'rounded-[4px] border px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-copper',
                    active
                      ? 'border-copper bg-copper-soft text-silk'
                      : 'border-line bg-mask-sunken/80 text-silk-dim hover:border-line-strong hover:text-silk',
                  )}
                >
                  <span className="block text-[13px] font-semibold">{opt.label}</span>
                  <span className="mt-0.5 block text-[11.5px] text-silk-dim">{opt.hint}</span>
                </button>
              )
            })}
          </div>
        </fieldset>

        {/* Q2 Offline */}
        <fieldset className="space-y-2">
          <legend className="text-[13.5px] font-semibold text-silk">2. Offline & local-data requirement</legend>
          <div className="flex flex-wrap gap-1.5">
            {OFFLINE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setAnswers((a) => ({ ...a, offline: opt.value }))}
                aria-pressed={answers.offline === opt.value}
                className={cn(
                  'rounded-[4px] border px-2.5 py-1.5 text-[12.5px] transition-colors focus-visible:outline-2 focus-visible:outline-copper',
                  answers.offline === opt.value
                    ? 'border-copper bg-copper-soft font-medium text-copper-bright'
                    : 'border-line bg-mask-sunken text-silk-dim hover:text-silk',
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </fieldset>

        {/* Q3 Scale */}
        <fieldset className="space-y-2">
          <legend className="text-[13.5px] font-semibold text-silk">3. Team & scale profile</legend>
          <div className="flex flex-wrap gap-1.5">
            {SCALE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setAnswers((a) => ({ ...a, scale: opt.value }))}
                aria-pressed={answers.scale === opt.value}
                className={cn(
                  'rounded-[4px] border px-2.5 py-1.5 text-[12.5px] transition-colors focus-visible:outline-2 focus-visible:outline-copper',
                  answers.scale === opt.value
                    ? 'border-copper bg-copper-soft font-medium text-copper-bright'
                    : 'border-line bg-mask-sunken text-silk-dim hover:text-silk',
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </fieldset>

        {/* Q4 Language */}
        <fieldset className="space-y-2">
          <legend className="text-[13.5px] font-semibold text-silk">4. Preferred language ecosystem</legend>
          <div className="flex flex-wrap gap-1.5">
            {LANG_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setAnswers((a) => ({ ...a, language: opt.value }))}
                aria-pressed={answers.language === opt.value}
                className={cn(
                  'rounded-[4px] border px-2.5 py-1.5 text-[12.5px] transition-colors focus-visible:outline-2 focus-visible:outline-copper',
                  answers.language === opt.value
                    ? 'border-copper bg-copper-soft font-medium text-copper-bright'
                    : 'border-line bg-mask-sunken text-silk-dim hover:text-silk',
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </fieldset>

        {/* Q5 Budget */}
        <fieldset className="space-y-2">
          <legend className="text-[13.5px] font-semibold text-silk">5. Hosting & cost preference</legend>
          <div className="flex flex-wrap gap-1.5">
            {COST_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setAnswers((a) => ({ ...a, cost: opt.value }))}
                aria-pressed={answers.cost === opt.value}
                className={cn(
                  'rounded-[4px] border px-2.5 py-1.5 text-[12.5px] transition-colors focus-visible:outline-2 focus-visible:outline-copper',
                  answers.cost === opt.value
                    ? 'border-copper bg-copper-soft font-medium text-copper-bright'
                    : 'border-line bg-mask-sunken text-silk-dim hover:text-silk',
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      {/* Live ranked results */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-line bg-mask-raised px-4 py-3">
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-copper" aria-hidden />
            <span className="text-[14.5px] font-semibold text-silk">
              Top matched stack blueprints
            </span>
          </div>
          <button
            type="button"
            onClick={() => onPinForCompare(topThreeIds)}
            className="inline-flex items-center gap-1.5 rounded-[4px] border border-copper bg-copper-soft px-3 py-1.5 text-[12.5px] font-semibold text-copper-bright transition-colors hover:bg-copper hover:text-mask focus-visible:outline-2 focus-visible:outline-copper"
          >
            <GitCompareArrows className="size-3.5" aria-hidden />
            Compare top 3 side-by-side
          </button>
        </div>

        <div className="space-y-3">
          {ranked.map(({ stack, pct, reasons }, index) => (
            <article
              key={stack.id}
              className={cn(
                'rounded-[6px] border bg-mask-raised p-4 transition-colors',
                index === 0 ? 'border-copper/75' : 'border-line hover:border-line-strong',
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-[3px] border border-copper/50 bg-copper-soft px-1.5 py-0.5 font-mono text-[11px] font-semibold text-copper-bright">
                      #{index + 1} · {stack.refCode}
                    </span>
                    <h4 className="text-[16.5px] font-[720] text-silk">{stack.name}</h4>
                  </div>
                  <p className="mt-1 font-mono text-[12px] text-copper-bright">{stack.pipeline}</p>
                </div>
                <div className="text-right">
                  <span className="block font-mono text-[18px] font-bold text-copper-bright [font-variant-numeric:tabular-nums]">
                    {pct}%
                  </span>
                  <span className="block font-mono text-[10.5px] uppercase tracking-[0.06em] text-silk-dim">
                    match
                  </span>
                </div>
              </div>

              <p className="mt-2.5 text-[14px] leading-[1.55] text-silk-dim">{stack.chooseBecause}</p>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {reasons.map((r) => (
                    <span key={r} className="rounded-[3px] border border-ok/35 bg-ok/10 px-2 py-0.5 text-[11.5px] text-ok">
                      {r}
                    </span>
                  ))}
                  {stack.localLabPath && (
                    <span className="rounded-[3px] border border-copper/45 bg-mask-sunken px-2 py-0.5 font-mono text-[11px] text-copper-bright">
                      Lab: {stack.localLabPath}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onSelectStack(stack)}
                  className="rounded-[4px] border border-line-strong bg-mask-sunken px-3 py-1.5 text-[13px] font-semibold text-silk transition-colors hover:border-copper hover:text-copper-bright focus-visible:outline-2 focus-visible:outline-copper"
                >
                  Inspect blueprint
                </button>
              </div>
              {compareIds.includes(stack.id) && (
                <p className="mt-2 font-mono text-[11px] text-copper">Pinned in comparator</p>
              )}
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}

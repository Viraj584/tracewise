import { Award, Bookmark, Check, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { LegendRow, SectionRule } from '@/components/ui/board'
import { PageHeader } from '@/components/ui/page'
import { LevelTag, Tag } from '@/components/ui/tag'
import { certifications, roadmapCatalog } from '@/content'
import type { Certification, Level } from '@/content/schema'
import { certEarnedKey, certPlanKey, useProgress } from '@/lib/progress'
import { cn } from '@/lib/utils'

const groups: { value: Certification['value']; title: string; note: string }[] = [
  { value: 'essential', title: 'Essential', note: 'Widely asked for in job listings for the roles they cover. Worth the money if you are aiming at that role.' },
  { value: 'valuable', title: 'Valuable', note: 'Respected and useful, but the skills matter more than the paper. Take them when they line up with what you are learning anyway.' },
  { value: 'niche', title: 'Niche', note: 'Specialist or vendor-specific. Only worth it for a specific job or employer.' },
]

function parseApproxUsd(cost?: string): number | null {
  if (!cost) return null
  if (/free/i.test(cost)) return 0
  const m = cost.replace(/,/g, '').match(/\$(\d+)/)
  return m ? Number(m[1]) : null
}

export default function CertificationsPage() {
  const done = useProgress((s) => s.done)
  const toggle = useProgress((s) => s.toggle)
  const setKey = useProgress((s) => s.set)
  const [q, setQ] = useState('')
  const [domain, setDomain] = useState<string>('all')
  const [level, setLevel] = useState<Level | 'all'>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | 'planned' | 'earned'>('all')

  const domains = useMemo(() => {
    const s = new Set<string>()
    certifications.forEach((c) => c.domains.forEach((d) => s.add(d)))
    return [...s].sort((a, b) => (roadmapCatalog.find((r) => r.id === a)?.title ?? a).localeCompare(roadmapCatalog.find((r) => r.id === b)?.title ?? b))
  }, [])

  const isPlanned = (id: string) => certPlanKey(id) in done
  const isEarned = (id: string) => certEarnedKey(id) in done

  const plannedList = certifications.filter((c) => isPlanned(c.id) && !isEarned(c.id))
  const earnedList = certifications.filter((c) => isEarned(c.id))
  const plannedCost = plannedList.reduce((sum, c) => sum + (parseApproxUsd(c.costUSD) ?? 0), 0)

  const dq = q.trim().toLowerCase()
  const visible = certifications.filter((c) => {
    if (domain !== 'all' && !c.domains.includes(domain)) return false
    if (level !== 'all' && c.level !== level) return false
    if (statusFilter === 'planned' && !(isPlanned(c.id) && !isEarned(c.id))) return false
    if (statusFilter === 'earned' && !isEarned(c.id)) return false
    if (dq && ![c.name, c.issuer, c.why, ...c.domains].join(' ').toLowerCase().includes(dq)) return false
    return true
  })

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      <PageHeader
        title="Certifications"
        code="DIE-CERT"
        lede="Which certificates are worth your time and money, and which are just badges. Costs are approximate and change often; check the issuer's page before you book."
        aside={
          <div className="min-w-[210px]">
            <LegendRow label="tracked" value={certifications.length} />
            <LegendRow label="planned" value={plannedList.length} />
            <LegendRow label="earned" value={earnedList.length} />
            <LegendRow label="est. remaining" value={`≈ $${plannedCost.toLocaleString()}`} />
          </div>
        }
      />

      <div className="flex flex-wrap items-end gap-x-6 gap-y-3 border-b border-line pb-4">
        <label className="relative min-w-[230px] flex-1 max-w-sm">
          <span className="sr-only">Filter certifications</span>
          <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-silk-dim" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filter by name, issuer, or domain"
            className="w-full rounded-none border-x-0 border-t-0 border-b border-line bg-transparent py-2 pl-9 pr-8 text-[15px] placeholder:text-silk-dim/70 focus:border-copper focus:outline-none"
          />
          {q && (
            <button type="button" aria-label="Clear search" onClick={() => setQ('')} className="absolute right-2 top-1/2 grid size-6 -translate-y-1/2 place-items-center text-silk-dim hover:text-silk">
              <X className="size-3.5" aria-hidden />
            </button>
          )}
        </label>

        <label className="flex items-center gap-2 text-sm text-silk-dim">
          <span className="sr-only">Domain</span>
          <select
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            className="rounded-none border-x-0 border-t-0 border-b border-line bg-transparent px-1 py-2 text-sm text-silk focus:border-copper focus:outline-none"
          >
            <option value="all">All domains</option>
            {domains.map((d) => (
              <option key={d} value={d}>
                {roadmapCatalog.find((r) => r.id === d)?.title ?? d}
              </option>
            ))}
          </select>
        </label>

        <div role="group" aria-label="Level" className="flex flex-wrap gap-4">
          {(['all', 'foundation', 'core', 'advanced', 'expert'] as const).map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={level === l}
              onClick={() => setLevel(l)}
              className={cn(
                'border-b-2 px-0.5 pb-1 pt-0.5 text-sm capitalize transition-colors',
                level === l ? 'border-copper text-copper-bright' : 'border-transparent text-silk-dim hover:border-line-strong hover:text-silk',
              )}
            >
              {l === 'all' ? 'Any level' : l}
            </button>
          ))}
        </div>

        <div role="group" aria-label="Tracking status" className="flex flex-wrap gap-4">
          {(['all', 'planned', 'earned'] as const).map((st) => (
            <button
              key={st}
              type="button"
              aria-pressed={statusFilter === st}
              onClick={() => setStatusFilter(st)}
              className={cn(
                'border-b-2 px-0.5 pb-1 pt-0.5 text-sm capitalize transition-colors',
                statusFilter === st ? 'border-copper text-copper-bright' : 'border-transparent text-silk-dim hover:border-line-strong hover:text-silk',
              )}
            >
              {st === 'all' ? 'All status' : st}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 && <p className="mt-10 text-silk-dim">No certifications match those filters.</p>}

      {groups.map((g) => {
        const list = visible.filter((c) => c.value === g.value)
        if (!list.length) return null
        return (
          <section key={g.value} className="mt-10">
            <SectionRule title={g.title} note={`${list.length} · ${g.note}`} titleClassName="text-3xl font-[730] [font-stretch:84%]" />
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[900px] border-collapse text-[15px]">
                <thead>
                  <tr className="border-y border-line text-left text-silk-dim">
                    <th className="py-2.5 pl-4 pr-4 font-semibold">Certification</th>
                    <th className="py-2.5 pr-4 font-semibold">Level</th>
                    <th className="py-2.5 pr-4 font-semibold">Cost</th>
                    <th className="py-2.5 pr-4 font-semibold">For</th>
                    <th className="py-2.5 pr-4 font-semibold">Why</th>
                    <th className="py-2.5 pr-4 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((c) => {
                    const planned = isPlanned(c.id)
                    const earned = isEarned(c.id)
                    return (
                      <tr key={c.id} id={c.id} className="scroll-mt-24 border-b border-line align-top transition-colors target:bg-mask-raised hover:bg-mask-raised/40">
                        <td className="py-3 pl-4 pr-4">
                          {c.url ? <a href={c.url} target="_blank" rel="noreferrer" className="font-semibold hover:text-copper-bright">{c.name}</a> : <span className="font-semibold">{c.name}</span>}
                          <span className="block text-silk-dim">{c.issuer}</span>
                        </td>
                        <td className="py-3 pr-4"><LevelTag level={c.level} /></td>
                        <td className="tnum whitespace-nowrap py-3 pr-4 font-mono text-[13.5px]">
                          {c.costUSD ?? 'varies'}
                          {c.validity && <span className="block font-body text-[13px] text-silk-dim">{c.validity}</span>}
                        </td>
                        <td className="py-3 pr-4">
                          <span className="flex flex-wrap gap-1">
                            {c.domains.map((d) => <Tag key={d}>{roadmapCatalog.find((r) => r.id === d)?.title ?? d}</Tag>)}
                          </span>
                        </td>
                        <td className="max-w-[44ch] py-3 pr-4">
                          {c.why}
                          {c.prerequisites && <span className="mt-1 block text-silk-dim">Before: {c.prerequisites}</span>}
                        </td>
                        <td className="whitespace-nowrap py-3 pr-4">
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              aria-pressed={planned}
                              onClick={() => toggle(certPlanKey(c.id))}
                              className={cn(
                                'inline-flex items-center gap-1 border-b-2 px-0.5 pb-0.5 text-xs font-mono transition-colors',
                                planned ? 'border-copper text-copper-bright' : 'border-transparent text-silk-dim hover:border-line-strong hover:text-silk',
                              )}
                            >
                              <Bookmark className="size-3" aria-hidden />
                              Plan
                            </button>
                            <button
                              type="button"
                              aria-pressed={earned}
                              onClick={() => {
                                const next = !earned
                                setKey(certEarnedKey(c.id), next)
                                if (next && planned) setKey(certPlanKey(c.id), false)
                              }}
                              className={cn(
                                'inline-flex items-center gap-1 border-b-2 px-0.5 pb-0.5 text-xs font-mono transition-colors',
                                earned ? 'border-ok text-ok' : 'border-transparent text-silk-dim hover:border-line-strong hover:text-silk',
                              )}
                            >
                              {earned ? <Check className="size-3" aria-hidden /> : <Award className="size-3" aria-hidden />}
                              Earned
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )
      })}
    </div>
  )
}

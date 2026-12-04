import { Award, Check, Copy, ExternalLink, FolderGit2, Printer } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { BoardPanel, SectionRule } from '@/components/ui/board'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/ui/page'
import { certifications, roadmapCatalog } from '@/content'
import { certEarnedKey, resolveProgressKey, useProgress } from '@/lib/progress'
import { useStudyStore } from '@/lib/study-store'

export default function PortfolioPage() {
  const done = useProgress((s) => s.done)
  const proofs = useStudyStore((s) => s.proofs)
  const activity = useStudyStore((s) => s.activity)
  const goal = useStudyStore((s) => s.goal)
  const drillHistory = useStudyStore((s) => s.drillHistory)
  const [copied, setCopied] = useState(false)

  const totalPads = Object.keys(done).length
  const loggedHours = (
    (Object.values(activity).reduce((a, b) => a + b, 0) + totalPads * 15) /
    60
  ).toFixed(1)

  const shippedProofs = useMemo(
    () =>
      Object.entries(proofs)
        .filter(([, p]) => p.repoUrl?.trim() || p.summary?.trim() || Object.values(p.checks).some(Boolean))
        .map(([key, proof]) => ({
          key,
          proof,
          info: resolveProgressKey(key),
          checksDone: Object.values(proof.checks).filter(Boolean).length,
        }))
        .sort((a, b) => b.proof.updatedAt - a.proof.updatedAt),
    [proofs],
  )

  const activeRoadmaps = useMemo(() => {
    return roadmapCatalog
      .map((r) => {
        const count = r.nodesLite.filter((n) => `roadmap:${r.id}:${n.id}` in done).length
        const pct = r.nodeCount ? Math.round((count / r.nodeCount) * 100) : 0
        return { ...r, count, pct, pinned: goal.roadmapId === r.id }
      })
      .filter((r) => r.count > 0 || r.pinned)
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.pct - a.pct)
  }, [done, goal.roadmapId])

  const earnedCerts = useMemo(
    () => certifications.filter((c) => certEarnedKey(c.id) in done),
    [done],
  )

  const copyReadmeMarkdown = async () => {
    const lines = [
      `## Engineering Skills & Proof-of-Work (via Tracewise)`,
      ``,
      `- **Skills & Lessons Completed:** ${totalPads}`,
      `- **Logged Study Time:** ~${loggedHours} hours`,
      `- **Proof-of-Work Repos:** ${shippedProofs.length}`,
      ``,
    ]
    if (activeRoadmaps.length > 0) {
      lines.push(`### Career Roadmaps in Progress`)
      for (const r of activeRoadmaps) lines.push(`- **${r.title}**: ${r.count}/${r.nodeCount} skills (${r.pct}%)`)
      lines.push(``)
    }
    if (shippedProofs.length > 0) {
      lines.push(`### Proof-of-Work Repositories`)
      for (const p of shippedProofs) {
        lines.push(`- **${p.info.label}** (${p.info.category})${p.proof.repoUrl ? ` — ${p.proof.repoUrl}` : ''}${p.proof.summary ? `: ${p.proof.summary}` : ''}`)
      }
      lines.push(``)
    }
    if (earnedCerts.length > 0) {
      lines.push(`### Certifications Earned`)
      for (const c of earnedCerts) lines.push(`- **${c.name}** (${c.issuer})`)
    }
    await navigator.clipboard.writeText(lines.join('\n'))
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      <PageHeader
        title="Proof-of-Work Portfolio"
        lede="Automatically assembled from your soldered roadmaps, logged GitHub repositories, earned certifications, and mock drill scores—ready to print as PDF or copy into your GitHub README."
        aside={
          <div className="flex flex-wrap gap-2 print:hidden">
            <Button variant="copper" size="sm" onClick={() => void copyReadmeMarkdown()}>
              {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
              {copied ? 'Copied README Markdown!' : 'Copy GitHub README'}
            </Button>
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Printer className="size-4" aria-hidden /> Print / Save PDF
            </Button>
          </div>
        }
      />

      {/* Telemetry Banner */}
      <dl className="mb-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Skills Soldered', val: totalPads },
          { label: 'Study Hours Logged', val: `${loggedHours}h` },
          { label: 'Shipped Proof Repos', val: shippedProofs.length },
          { label: 'Mock Drills Passed', val: drillHistory.length },
        ].map((s) => (
          <div key={s.label} className="rounded-[6px] border border-line bg-mask-raised/60 p-4">
            <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-copper">{s.label}</dt>
            <dd className="mt-1 font-display text-3xl font-[760] text-silk tabular-nums">{s.val}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        {/* Shipped Proof-of-Work Projects */}
        <section>
          <SectionRule title="Shipped proof-of-work projects" note="Logged on roadmap study pages" />
          {shippedProofs.length === 0 ? (
            <BoardPanel className="p-5 text-[14.5px] text-silk-dim">
              <p>
                No proof-of-work repos attached yet. Open any skill on a{' '}
                <Link to="/roadmaps" className="text-copper-bright hover:underline">
                  career roadmap
                </Link>{' '}
                and paste your GitHub repo URL in the <strong className="text-silk">Proof-of-Work Portfolio Log</strong>.
              </p>
            </BoardPanel>
          ) : (
            <ul className="space-y-3">
              {shippedProofs.map((p) => (
                <li key={p.key} className="rounded-[6px] border border-line bg-mask-raised/55 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono text-[10.5px] uppercase tracking-[0.07em] text-copper">{p.info.category}</span>
                      <h3 className="font-display text-xl font-[720] [font-stretch:84%]">
                        <Link to={p.info.href} className="hover:text-copper-bright">
                          {p.info.label}
                        </Link>
                      </h3>
                    </div>
                    <span className="rounded-[3px] border border-ok/40 bg-ok/10 px-2 py-0.5 font-mono text-[11px] text-ok">
                      {p.checksDone}/4 deliverables
                    </span>
                  </div>
                  {p.proof.summary && <p className="mt-2 text-[14px] text-silk-dim">{p.proof.summary}</p>}
                  <div className="mt-3 flex flex-wrap gap-3 font-mono text-[12px]">
                    {p.proof.repoUrl && (
                      <a href={p.proof.repoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-copper-bright hover:underline">
                        <FolderGit2 className="size-3.5" aria-hidden /> GitHub Repo <ExternalLink className="size-3" aria-hidden />
                      </a>
                    )}
                    {p.proof.liveUrl && (
                      <a href={p.proof.liveUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-ok hover:underline">
                        Live Demo <ExternalLink className="size-3" aria-hidden />
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Active Roadmaps & Certifications */}
        <div className="space-y-8">
          <section>
            <SectionRule title="Career track progress" note="Roadmaps pinned or started" />
            {activeRoadmaps.length === 0 ? (
              <p className="text-[14.5px] text-silk-dim">
                Pin a roadmap on the{' '}
                <Link to="/" className="text-copper-bright hover:underline">
                  Home board
                </Link>{' '}
                to track your career path here.
              </p>
            ) : (
              <ul className="space-y-3">
                {activeRoadmaps.map((r) => (
                  <li key={r.id} className="rounded-[6px] border border-line bg-mask-raised/55 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <Link to={`/roadmaps/${r.id}`} className="font-semibold text-silk hover:text-copper-bright">
                        {r.title}
                      </Link>
                      <span className="font-mono text-[12px] text-copper-bright tabular-nums">
                        {r.count}/{r.nodeCount} ({r.pct}%)
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-line">
                      <div className="h-full bg-copper" style={{ width: `${Math.max(r.pct, r.count > 0 ? 4 : 0)}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <SectionRule title="Certifications earned" note="Marked earned on Certifications page" />
            {earnedCerts.length === 0 ? (
              <p className="text-[14px] text-silk-dim">
                No certifications marked earned yet. Track planned or earned exams on the{' '}
                <Link to="/certifications" className="text-copper-bright hover:underline">
                  Certifications
                </Link>{' '}
                page.
              </p>
            ) : (
              <ul className="space-y-2">
                {earnedCerts.map((c) => (
                  <li key={c.id} className="flex items-center gap-2.5 rounded-[5px] border border-ok/40 bg-ok/10 px-3.5 py-2.5 text-sm">
                    <Award className="size-4 shrink-0 text-ok" aria-hidden />
                    <span className="font-semibold text-silk">{c.name}</span>
                    <span className="ml-auto font-mono text-[11px] text-silk-dim">{c.issuer}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}

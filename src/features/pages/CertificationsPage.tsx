import { SectionRule } from '@/components/ui/board'
import { PageHeader } from '@/components/ui/page'
import { LevelTag, Tag } from '@/components/ui/tag'
import { certifications, roadmaps } from '@/content'
import type { Certification } from '@/content/schema'
import { LithoFiducial } from '@/features/igloo/SiliconDecor'

const groups: { value: Certification['value']; code: string; title: string; note: string }[] = [
  { value: 'essential', code: 'TIER 01 // ESSENTIAL', title: 'Essential', note: 'Widely asked for in job listings for the roles they cover. Worth the money if you are aiming at that role.' },
  { value: 'valuable', code: 'TIER 02 // VALUABLE', title: 'Valuable', note: 'Respected and useful, but the skills matter more than the paper. Take them when they line up with what you are learning anyway.' },
  { value: 'niche', code: 'TIER 03 // NICHE', title: 'Niche', note: 'Specialist or vendor-specific. Only worth it for a specific job or employer.' },
]

export default function CertificationsPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      <PageHeader
        code="DIE // CREDENTIAL SPEC"
        title="Certifications"
        lede="Which certificates are worth your time and money, and which are just badges. Costs are approximate and change often; check the issuer's page before you book."
      />
      {groups.map((g) => {
        const list = certifications.filter((c) => c.value === g.value)
        if (!list.length) return null
        return (
          <section key={g.value} className="mt-12 first-of-type:mt-8">
            <div className="mb-2 flex items-center justify-between gap-4">
              <LithoFiducial code={g.code} />
              <span className="tnum font-mono text-[11px] uppercase tracking-[0.12em] text-silk-dim">
                {list.length} {list.length === 1 ? 'credential' : 'credentials'}
              </span>
            </div>
            <SectionRule title={g.title} note={g.note} titleClassName="text-3xl font-[730] [font-stretch:84%]" />
            <div className="mt-4 overflow-x-auto border-y border-line">
              <table className="w-full min-w-[820px] border-collapse text-[15px]">
                <thead>
                  <tr className="border-b border-line-strong text-left font-mono text-[11.5px] uppercase tracking-[0.1em] text-silk-dim">
                    <th className="py-3 pr-4 font-medium">Certification</th>
                    <th className="py-3 pr-4 font-medium">Level</th>
                    <th className="py-3 pr-4 font-medium">Cost / Validity</th>
                    <th className="py-3 pr-4 font-medium">For</th>
                    <th className="py-3 font-medium">Why</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((c) => (
                    <tr
                      key={c.id}
                      id={c.id}
                      className="scroll-mt-24 border-b border-line align-top transition-colors last:border-b-0 hover:bg-mask-raised/40 target:bg-mask-raised/60"
                    >
                      <td className="py-3.5 pr-4">
                        {c.url ? (
                          <a href={c.url} target="_blank" rel="noreferrer" className="font-semibold transition-colors hover:text-copper-bright">
                            {c.name}
                          </a>
                        ) : (
                          <span className="font-semibold">{c.name}</span>
                        )}
                        <span className="mt-0.5 block text-[13.5px] text-silk-dim">{c.issuer}</span>
                      </td>
                      <td className="py-3.5 pr-4">
                        <LevelTag level={c.level} />
                      </td>
                      <td className="tnum whitespace-nowrap py-3.5 pr-4 font-mono text-[13.5px]">
                        <span className="text-silk">{c.costUSD ?? 'varies'}</span>
                        {c.validity && <span className="mt-0.5 block text-[12px] text-silk-dim">{c.validity}</span>}
                      </td>
                      <td className="py-3.5 pr-4">
                        <span className="flex flex-wrap gap-1">
                          {c.domains.map((d) => (
                            <Tag key={d}>{roadmaps.find((r) => r.id === d)?.title ?? d}</Tag>
                          ))}
                        </span>
                      </td>
                      <td className="max-w-[46ch] py-3.5">
                        {c.why}
                        {c.prerequisites && <span className="mt-1 block text-[13.5px] text-silk-dim">Before: {c.prerequisites}</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )
      })}
    </div>
  )
}

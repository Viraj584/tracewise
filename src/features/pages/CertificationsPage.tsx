import { SectionRule } from '@/components/ui/board'
import { PageHeader } from '@/components/ui/page'
import { LevelTag, Tag } from '@/components/ui/tag'
import { certifications, roadmaps } from '@/content'
import type { Certification } from '@/content/schema'

const groups: { value: Certification['value']; title: string; note: string }[] = [
  { value: 'essential', title: 'Essential', note: 'Widely asked for in job listings for the roles they cover. Worth the money if you are aiming at that role.' },
  { value: 'valuable', title: 'Valuable', note: 'Respected and useful, but the skills matter more than the paper. Take them when they line up with what you are learning anyway.' },
  { value: 'niche', title: 'Niche', note: 'Specialist or vendor-specific. Only worth it for a specific job or employer.' },
]

export default function CertificationsPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      <PageHeader
        title="Certifications"
        lede="Which certificates are worth your time and money, and which are just badges. Costs are approximate and change often; check the issuer's page before you book."
      />
      {groups.map((g) => {
        const list = certifications.filter((c) => c.value === g.value)
        if (!list.length) return null
        return (
          <section key={g.value} className="mt-10">
            <SectionRule title={g.title} note={g.note} titleClassName="text-3xl font-[730] [font-stretch:84%]" />
            <div className="mt-4 overflow-x-auto rounded-[4px] border border-line/70 bg-mask-sunken/30">
              <table className="w-full min-w-[820px] border-collapse text-[15px]">
                <thead>
                  <tr className="border-b border-line-strong text-left text-silk-dim">
                    <th className="py-2 pr-4 font-semibold">Certification</th>
                    <th className="py-2 pr-4 font-semibold">Level</th>
                    <th className="py-2 pr-4 font-semibold">Cost</th>
                    <th className="py-2 pr-4 font-semibold">For</th>
                    <th className="py-2 font-semibold">Why</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((c) => (
                    <tr key={c.id} id={c.id} className="scroll-mt-24 border-b border-line align-top target:bg-mask-raised transition-colors hover:bg-mask-raised/40">
                      <td className="py-3 pr-4">
                        {c.url ? <a href={c.url} target="_blank" rel="noreferrer" className="font-semibold hover:text-copper-bright">{c.name}</a> : <span className="font-semibold">{c.name}</span>}
                        <span className="block text-silk-dim">{c.issuer}</span>
                      </td>
                      <td className="py-3 pr-4"><LevelTag level={c.level} /></td>
                      <td className="whitespace-nowrap py-3 pr-4">{c.costUSD ?? 'varies'}{c.validity && <span className="block text-silk-dim">{c.validity}</span>}</td>
                      <td className="py-3 pr-4">
                        <span className="flex flex-wrap gap-1">
                          {c.domains.map((d) => <Tag key={d}>{roadmaps.find((r) => r.id === d)?.title ?? d}</Tag>)}
                        </span>
                      </td>
                      <td className="max-w-[46ch] py-3">
                        {c.why}
                        {c.prerequisites && <span className="mt-1 block text-silk-dim">Before: {c.prerequisites}</span>}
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

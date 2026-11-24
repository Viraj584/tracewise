import { Link } from 'react-router'
import { distros } from '@/content'
import type { Distro } from '@/content/schema'
import { LevelTag, Tag } from '@/components/ui/tag'
import { useProgress } from '@/lib/progress'
import { DistroLogo } from './distro-logo'

const FAMILIES: { id: Distro['family']; label: string; blurb: string; tool: string }[] = [
  { id: 'debian', label: 'Debian family', blurb: 'The most common base on desktops and servers. Learn APT once and it works across all of them.', tool: 'APT · .deb' },
  { id: 'redhat', label: 'Red Hat family', blurb: 'Fedora leads, CentOS Stream previews and RHEL ships. This is the enterprise standard.', tool: 'DNF · RPM' },
  { id: 'arch', label: 'Arch family', blurb: 'Rolling releases, the AUR and the ArchWiki. The derivatives trade some control for a faster setup.', tool: 'pacman' },
  { id: 'suse', label: 'SUSE family', blurb: 'YaST, zypper and Btrfs snapshots you can roll back from the boot menu.', tool: 'zypper · RPM' },
  { id: 'immutable', label: 'Immutable', blurb: 'The base system is a read-only image that updates atomically; apps live in containers.', tool: 'rpm-ostree' },
  { id: 'independent', label: 'Independent', blurb: 'Their own lineage, their own package managers and init choices.', tool: 'various' },
  { id: 'security', label: 'Security', blurb: 'Debian-based toolkits for penetration testing and forensics. Use them in a VM, not as a daily driver.', tool: 'APT · .deb' },
  { id: 'bsd', label: 'BSD', blurb: 'Not Linux: a complete Unix operating system developed as one source tree.', tool: 'pkg · ports' },
]

/** What each distro is built from. Shown as a lineage line under its name. */
const LINEAGE: Record<string, string> = {
  ubuntu: 'Built on Debian',
  'linux-mint': 'Built on Ubuntu LTS',
  'pop-os': 'Built on Ubuntu',
  kali: 'Built on Debian testing',
  parrot: 'Built on Debian',
  endeavouros: 'Built on Arch',
  cachyos: 'Built on Arch',
  manjaro: 'Built on Arch, held back for testing',
  'fedora-silverblue': 'Atomic edition of Fedora',
  'centos-stream': 'Upstream of RHEL',
  'enterprise-linux': 'RHEL and its rebuilds',
  'opensuse-leap': 'Shares sources with SUSE Linux Enterprise',
}

const GOALS: { goal: string; picks: string[] }[] = [
  { goal: 'Switching from Windows', picks: ['linux-mint', 'ubuntu'] },
  { goal: 'Learning how Linux really works', picks: ['arch', 'gentoo'] },
  { goal: 'Servers and a sysadmin career', picks: ['debian', 'enterprise-linux'] },
  { goal: 'New software that stays stable', picks: ['fedora', 'opensuse-tumbleweed'] },
  { goal: 'Security and pentesting', picks: ['kali', 'parrot'] },
  { goal: 'Reproducible, declarative systems', picks: ['nixos', 'fedora-silverblue'] },
]

const LEVEL_ORDER = { foundation: 0, core: 1, advanced: 2, expert: 3 }
const short = (name: string) => name.replace(' Workstation', '').replace('RHEL, Rocky Linux and AlmaLinux', 'RHEL · Rocky · Alma')

export function DistroCatalog() {
  const done = useProgress((s) => s.done)
  const byId = new Map(distros.map((d) => [d.id, d]))
  const started = (d: Distro) => Object.keys(done).some((k) => k.startsWith(`distro:${d.id}:`))

  return (
    <div className="space-y-16">
      <section aria-labelledby="distro-goals">
        <h2 id="distro-goals" className="text-3xl font-[720] [font-stretch:84%]">
          Pick by what you want to do
        </h2>
        <p className="mt-1 text-silk-dim">Every distro below can do most things. These are the ones that fit each goal best.</p>
        <ul className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {GOALS.map(({ goal, picks }) => (
            <li key={goal} className="rounded-[6px] border border-line bg-mask-raised/60 p-4">
              <p className="text-[15px] font-semibold text-silk">{goal}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {picks.map((id) => {
                  const d = byId.get(id)
                  if (!d) return null
                  return (
                    <Link key={id} to={`/linux/${id}`} className="group flex items-center gap-2 rounded-[6px] border border-line bg-mask py-1.5 pl-1.5 pr-3 transition-colors hover:border-copper">
                      <DistroLogo id={id} size="sm" />
                      <span className="text-[15px] group-hover:text-copper-bright">{short(d.name)}</span>
                    </Link>
                  )
                })}
              </div>
            </li>
          ))}
        </ul>
      </section>

      {FAMILIES.map((f) => {
        const list = distros.filter((d) => d.family === f.id).sort((a, b) => LEVEL_ORDER[a.difficulty] - LEVEL_ORDER[b.difficulty] || a.name.localeCompare(b.name))
        if (!list.length) return null
        return (
          <section key={f.id} aria-labelledby={`fam-${f.id}`}>
            <header className="mb-2 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-b border-line-strong pb-3">
              <h2 id={`fam-${f.id}`} className="font-display text-[30px] font-[750] tracking-[-0.01em] [font-stretch:80%]">
                {f.label}
              </h2>
              <span className="font-mono text-[12.5px] text-copper">{f.tool}</span>
              <p className="basis-full text-[15px] text-silk-dim">{f.blurb}</p>
            </header>
            <ul className="grid grid-cols-[minmax(0,1fr)] md:grid-cols-2 md:gap-x-8">
              {list.map((d) => (
                <li key={d.id} className="border-b border-line">
                  <Link to={`/linux/${d.id}`} className="group -mx-2 flex items-center gap-4 rounded-[4px] px-2 py-4 transition-colors hover:bg-mask-raised">
                    <DistroLogo id={d.id} />
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-baseline gap-x-2.5">
                        <span className="font-display text-[21px] font-[720] leading-tight [font-stretch:84%] group-hover:text-copper-bright">{short(d.name)}</span>
                        {started(d) && <span className="text-[12.5px] text-tin">in progress</span>}
                      </span>
                      <span className="mt-0.5 block truncate text-[14px] text-silk-dim" title={d.summary}>
                        {LINEAGE[d.id] ? `${LINEAGE[d.id]} · ` : ''}
                        {d.bestFor.join(', ')}
                      </span>
                    </span>
                    <span className="hidden shrink-0 items-center gap-1.5 sm:flex">
                      <LevelTag level={d.difficulty} />
                      <Tag>{d.releaseModel}</Tag>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}

import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { ArrowUpRight, ChevronDown } from 'lucide-react'
import { domainResources, type DomainResource } from '@/content/domain-resources'
import type { Level } from '@/content/schema'

function Exercise({ resource }: { resource: DomainResource }) {
  return (
    <a
      id={`practice-${resource.level}`}
      href={resource.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group/exercise scroll-mt-28 flex min-h-11 items-center justify-between gap-4 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper"
    >
      <span className="max-w-[65ch]">
        <span className="block text-[15px] leading-relaxed text-silk">
          <strong>{resource.level === 'expert' ? 'Expert challenge.' : 'First exercise.'}</strong>{' '}
          {resource.activity}
        </span>
        <span className="mt-1 block text-sm text-silk-dim underline decoration-copper underline-offset-4 group-hover/exercise:text-copper-bright">
          {resource.title}
          <span className="sr-only"> (opens in a new tab)</span>
        </span>
      </span>
      <ArrowUpRight aria-hidden className="size-4 shrink-0 text-copper" />
    </a>
  )
}

export function DomainPractice({ domain, level }: { domain: string; level?: Level }) {
  const { hash, key } = useLocation()
  useEffect(() => {
    if (!hash.startsWith('#practice-')) return
    const exercise = document.getElementById(hash.slice(1))
    const details = exercise?.closest('details')
    if (details) details.open = true
    exercise?.focus({ preventScroll: true })
    exercise?.scrollIntoView({ block: 'center' })
  }, [key, hash])
  const resources = domainResources.filter((item) => item.domain === domain)
  if (!resources.length) return null

  const challenge = level === 'advanced' || level === 'expert'
  const featured = level && resources.find((item) => item.level === (challenge ? 'expert' : 'foundation'))
  const remaining = resources.filter((item) => item !== featured)

  return (
    <section aria-label="Practice exercises" className="text-[15px]">
      {featured && <Exercise resource={featured} />}
      {remaining.length > 0 && (
        <details key={`${domain}-${level}`} className="group/practice">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 font-medium text-silk hover:text-copper-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper [&::-webkit-details-marker]:hidden">
            <ChevronDown aria-hidden className="size-4 shrink-0 text-copper group-open/practice:rotate-180 motion-safe:transition-transform" />
            {!featured ? 'Beginner and expert exercises' : challenge ? 'Review the basics' : 'Try the expert challenge'}
          </summary>
          {remaining.map((resource) => <Exercise key={resource.url} resource={resource} />)}
        </details>
      )}
    </section>
  )
}

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { ProjectIdea, Resource, Stage, VisualId } from '@/content/schema'
import { Instrument } from './Instrument'
import { StageList, StageRail } from './Curriculum'
import { ProjectList, ResourceList } from './Projects'
import { MediaShelf } from './MediaShelf'
import { mediaFor } from '@/content/media'
import { useGuide } from '@/content/guides'
import { lessonKey, useProgress } from '@/lib/progress'
import { SubjectCtx } from './subject-context'
import { ExpertPath } from './ExpertPath'
import { visualForStage } from './stage-visuals'

/** Shared three-column study layout: stage rail | lessons | instrument. */
export function CurriculumLayout({
  scope,
  name,
  header,
  stages,
  visual,
  visualTitle,
  projects,
  resources,
  aside,
  extraTabs = [],
}: {
  scope: string
  /** subject name, used for per-lesson search links */
  name: string
  header: ReactNode
  stages: Stage[]
  visual: VisualId
  visualTitle?: string
  projects: ProjectIdea[]
  resources: Resource[]
  aside?: ReactNode
  extraTabs?: { id: string; label: string; content: ReactNode }[]
}) {
  const media = mediaFor(scope).length
  const guide = useGuide(scope)
  const docsUrl = resources.find((r) => r.kind === 'docs' && r.url)?.url
  const location = useLocation()
  const validTabIds = useMemo(() => {
    const ids = new Set(['curriculum', 'projects'])
    if (guide) ids.add('path')
    if (media > 0) ids.add('media')
    if (resources.length > 0) ids.add('resources')
    for (const t of extraTabs) ids.add(t.id)
    return ids
  }, [extraTabs, guide, media, resources.length])

  const requestedTab = useMemo(() => {
    const qTab = new URLSearchParams(location.search).get('tab')
    if (qTab && validTabIds.has(qTab)) return qTab
    if (location.hash.startsWith('#fn-') && validTabIds.has('functions')) return 'functions'
    return null
  }, [location.hash, location.search, validTabIds])

  const requestKey = `${location.search}${location.hash}`
  // Panels mount the first time their tab is opened and then stay mounted (hidden), so switching back is free.
  const [userPick, setUserPick] = useState<{ key: string; value: string } | null>(null)
  const tab = (userPick?.key === requestKey ? userPick.value : null) ?? requestedTab ?? 'curriculum'
  const [opened, setOpened] = useState(() => new Set(['curriculum', ...(requestedTab ? [requestedTab] : [])]))
  const [activeStage, setActiveStage] = useState(0)
  const onTab = useCallback(
    (v: string) => {
      setUserPick({ key: requestKey, value: v })
      setOpened((o) => (o.has(v) ? o : new Set(o).add(v)))
    },
    [requestKey],
  )
  const jumpToStage = useCallback(
    (stageIdx: number) => {
      setUserPick({ key: requestKey, value: 'curriculum' })
      setOpened((o) => (o.has('curriculum') ? o : new Set(o).add('curriculum')))
      requestAnimationFrame(() => {
        document.getElementById(`stage-${stageIdx}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      })
    },
    [requestKey],
  )
  // Follow the stage the reader is actually in, so the animation explains the current topic.
  useEffect(() => {
    if (tab !== 'curriculum' || typeof IntersectionObserver === 'undefined') return
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[id^="stage-"]'))
    if (!sections.length) return
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (!visible) return
        const idx = Number(visible.target.id.replace('stage-', ''))
        if (Number.isFinite(idx)) setActiveStage(idx)
      },
      { rootMargin: '-15% 0px -55% 0px', threshold: [0.05, 0.35, 0.6] },
    )
    sections.forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [tab, stages.length])
  const activeVisual = stages[activeStage] ? visualForStage(visual, stages[activeStage]) : visual
  const activeTitle = visualTitle ?? (stages[activeStage] ? `Stage ${activeStage + 1} · ${stages[activeStage].title}` : undefined)
  const keep = (v: string) => (opened.has(v) || tab === v ? ({ forceMount: true } as const) : {})
  const ctx = useMemo(() => ({ scope, name, docsUrl, guide, resources }), [scope, name, docsUrl, guide, resources])
  // Stable panel elements: switching tabs re-renders only the tab bar, not every mounted panel.
  const panels = useMemo(
    () => ({
      curriculum: (
        <div className="grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[220px_minmax(0,1fr)_380px]">
          <div className="hidden lg:block">
            <div className="sticky top-32">
              <StageRail scope={scope} stages={stages} />
            </div>
          </div>
          <div className="order-2 min-w-0 xl:order-none">
            <StageList scope={scope} stages={stages} />
          </div>
          <div className="order-1 min-w-0 xl:order-none">
            <div className="min-w-0 space-y-6 xl:sticky xl:top-32">
              <Instrument visual={activeVisual} title={activeTitle} />
              {aside}
            </div>
          </div>
        </div>
      ),
      path: guide ? <PathTab guide={guide} scope={scope} stages={stages} onJumpStage={jumpToStage} /> : null,
      projects: <ProjectList scope={scope} projects={projects} />,
      media: <MediaShelf mediaKey={scope} />,
      resources: <ResourceList items={resources} />,
    }),
    [scope, stages, activeVisual, activeTitle, aside, guide, projects, resources, jumpToStage],
  )
  return (
    <SubjectCtx.Provider value={ctx}>
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      {header}
      <Tabs value={tab} onValueChange={onTab}>
        <TabsList className="sticky top-14 z-30 -mx-4 overflow-x-auto bg-mask px-4 md:-mx-8 md:px-8">
          <TabsTrigger value="curriculum">Curriculum</TabsTrigger>
          {guide && <TabsTrigger value="path">Path to expert</TabsTrigger>}
          <TabsTrigger value="projects">Projects ({projects.length})</TabsTrigger>
          {extraTabs.map((t) => (
            <TabsTrigger key={t.id} value={t.id}>
              {t.label}
            </TabsTrigger>
          ))}
          {media > 0 && <TabsTrigger value="media">Courses and videos ({media})</TabsTrigger>}
          {resources.length > 0 && <TabsTrigger value="resources">Books and docs ({resources.length})</TabsTrigger>}
        </TabsList>

        <TabsContent value="curriculum" {...keep('curriculum')} className="pt-8">
          {panels.curriculum}
        </TabsContent>
        {guide && (
          <TabsContent value="path" {...keep('path')} className="pt-8">
            {panels.path}
          </TabsContent>
        )}
        <TabsContent value="projects" {...keep('projects')} className="pt-6">
          {panels.projects}
        </TabsContent>
        {extraTabs.map((t) => (
          <TabsContent key={t.id} value={t.id} {...keep(t.id)} className="pt-6">
            {t.content}
          </TabsContent>
        ))}
        {media > 0 && (
          <TabsContent value="media" {...keep('media')} className="pt-8">
            {panels.media}
          </TabsContent>
        )}
        {resources.length > 0 && (
          <TabsContent value="resources" {...keep('resources')} className="pt-6">
            {panels.resources}
          </TabsContent>
        )}
      </Tabs>
    </div>
    </SubjectCtx.Provider>
  )
}

/** Only this panel needs every stage's progress, so only it subscribes to the progress store. */
function PathTab({
  guide,
  scope,
  stages,
  onJumpStage,
}: {
  guide: NonNullable<ReturnType<typeof useGuide>>
  scope: string
  stages: Stage[]
  onJumpStage: (stageIdx: number) => void
}) {
  const done = useProgress((st) => st.done)
  const pathStages = stages.map((st, i) => ({
    title: st.title,
    href: `#stage-${i}`,
    progress: st.lessons.length ? st.lessons.filter((l) => lessonKey(scope, i, l.id) in done).length / st.lessons.length : 0,
  }))
  return <ExpertPath guide={guide} scope={scope} stages={pathStages} onJumpStage={onJumpStage} />
}

export function Cheatsheet({ rows }: { rows: { task: string; command: string }[] }) {
  return (
    <table className="w-full max-w-[1000px] border-collapse text-[15px]">
      <thead>
        <tr className="border-b border-line-strong text-left text-silk-dim">
          <th className="py-2 pr-6 font-semibold">Task</th>
          <th className="py-2 font-semibold">Command</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.task + r.command} className="border-b border-line align-top">
            <td className="py-2 pr-6">{r.task}</td>
            <td className="py-2">
              <code className="rounded-[3px] bg-mask-sunken px-1.5 py-0.5 text-[13.5px] text-copper-bright">{r.command}</code>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

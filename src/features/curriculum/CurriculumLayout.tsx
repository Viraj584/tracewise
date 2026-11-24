import type { ReactNode } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { ProjectIdea, Resource, Stage, VisualId } from '@/content/schema'
import { Instrument } from './Instrument'
import { StageList, StageRail } from './Curriculum'
import { ProjectList, ResourceList } from './Projects'
import { MediaShelf } from './MediaShelf'
import { mediaFor } from '@/content/media'

/** Shared three-column study layout: stage rail | lessons | instrument. */
export function CurriculumLayout({
  scope,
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
  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      {header}
      <Tabs defaultValue="curriculum">
        <TabsList className="sticky top-14 z-30 -mx-4 overflow-x-auto bg-mask px-4 md:-mx-8 md:px-8">
          <TabsTrigger value="curriculum">Curriculum</TabsTrigger>
          <TabsTrigger value="projects">Projects ({projects.length})</TabsTrigger>
          {extraTabs.map((t) => (
            <TabsTrigger key={t.id} value={t.id}>
              {t.label}
            </TabsTrigger>
          ))}
          {media > 0 && <TabsTrigger value="media">Courses and videos ({media})</TabsTrigger>}
          <TabsTrigger value="resources">Books and docs</TabsTrigger>
        </TabsList>

        <TabsContent value="curriculum" className="pt-8">
          <div className="grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[220px_minmax(0,1fr)_380px]">
            <div className="hidden lg:block">
              <div className="sticky top-32">
                <StageRail scope={scope} stages={stages} />
              </div>
            </div>
            <div className="order-2 min-w-0 xl:order-none">
              <StageList scope={scope} stages={stages} />
            </div>
            <div className="order-1 xl:order-none">
              <div className="space-y-6 xl:sticky xl:top-32">
                <Instrument visual={visual} title={visualTitle} />
                {aside}
              </div>
            </div>
          </div>
        </TabsContent>
        <TabsContent value="projects" className="pt-6">
          <ProjectList scope={scope} projects={projects} />
        </TabsContent>
        {extraTabs.map((t) => (
          <TabsContent key={t.id} value={t.id} className="pt-6">
            {t.content}
          </TabsContent>
        ))}
        {media > 0 && (
          <TabsContent value="media" className="pt-8">
            <MediaShelf mediaKey={scope} />
          </TabsContent>
        )}
        <TabsContent value="resources" className="pt-6">
          <ResourceList items={resources} />
        </TabsContent>
      </Tabs>
    </div>
  )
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

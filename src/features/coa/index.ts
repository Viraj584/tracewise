import type { ComponentType } from 'react'
import type { RouteObject } from 'react-router'
import { ChapterPage, LabPage, LessonPage, MapPage } from './pages'
export { coaMeta } from './guide'
/** Children of the shell's /coa route. */
const explorer = Object.values(import.meta.glob<{ default: ComponentType }>('./scenes/ExplorerPage.tsx'))[0]
export const coaRoutes: RouteObject[] = [
  {index:true,Component:MapPage},
  ...(explorer ? [{path:'explore',lazy:async()=>({Component:(await explorer()).default})}] : []),
  {path:'lab',lazy:async()=>({Component:(await import('./HardwareLabPage')).default})},
  {path:'lab/:simId',Component:LabPage},
  {path:':chapterId',Component:ChapterPage},
  {path:':chapterId/:sectionId',Component:LessonPage},
]

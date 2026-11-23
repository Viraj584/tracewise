import type { RouteObject } from 'react-router'
import { ChapterPage, LabPage, LessonPage, MapPage } from './pages'
export { coaMeta } from './guide'
/** Children of the shell's /coa route. */
export const coaRoutes: RouteObject[] = [
  {index:true,Component:MapPage},
  {path:'lab/:simId',Component:LabPage},
  {path:':chapterId',Component:ChapterPage},
  {path:':chapterId/:sectionId',Component:LessonPage},
]

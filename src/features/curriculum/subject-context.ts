import { createContext, useContext } from 'react'
import type { Resource, SubjectGuide } from '@/content/schema'

/** Subject context for lesson-level verified official resources and stage guides. */
export const SubjectCtx = createContext<{
  scope: string
  name: string
  docsUrl?: string
  guide: SubjectGuide | null
  resources: Resource[]
}>({
  scope: '',
  name: '',
  guide: null,
  resources: [],
})

export const useSubject = () => useContext(SubjectCtx)

import { createContext, useContext } from 'react'
import type { SubjectGuide } from '@/content/schema'

/** Subject context for lesson-level search links and stage guides. */
export const SubjectCtx = createContext<{ name: string; docsUrl?: string; guide: SubjectGuide | null }>({ name: '', guide: null })
export const useSubject = () => useContext(SubjectCtx)

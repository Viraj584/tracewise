import { createContext, useContext } from 'react'
import type { VisualController } from './types'

export interface VisualFrameContextValue {
  /** Whether VisualFrame currently wants playback running */
  framePlaying: boolean
  /** Compact mode propagated from VisualFrame */
  frameCompact: boolean
  /** Visual reports its live controller & step state back to VisualFrame */
  syncController: (controller: VisualController | null) => void
  /** Called by visual when the user pauses/plays via stepping */
  setFramePlaying: (playing: boolean) => void
}

export const VisualFrameContext = createContext<VisualFrameContextValue | null>(null)

export function useVisualFrameContext(): VisualFrameContextValue | null {
  return useContext(VisualFrameContext)
}

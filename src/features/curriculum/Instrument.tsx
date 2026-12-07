import { Component, lazy, Suspense, type ComponentType, type LazyExoticComponent, type ReactNode } from 'react'
import type { VisualId } from '@/content/schema'

type VP = { playing?: boolean; compact?: boolean; className?: string }
type FrameProps = { id?: VisualId; title?: ReactNode; compact?: boolean; children?: ReactNode }
type Registry = { visuals?: Record<string, LazyExoticComponent<ComponentType<VP>>> }
type FrameMod = { default?: ComponentType<FrameProps>; VisualFrame?: ComponentType<FrameProps> }

// Lazy so visuals stay out of the main bundle and a broken visual can't take a page down.
const regLoader = Object.values(import.meta.glob<Registry>('../../visuals/registry.ts'))[0]
const frameLoader = Object.values(import.meta.glob<FrameMod>('../../visuals/VisualFrame.tsx'))[0]

let modsPromise: Promise<{ reg: Registry; Frame?: ComponentType<FrameProps> }> | null = null
const loadMods = () =>
  (modsPromise ??= Promise.all([regLoader?.() ?? Promise.resolve({} as Registry), frameLoader?.() ?? Promise.resolve({} as FrameMod)]).then(
    ([reg, fm]) => ({ reg, Frame: fm.VisualFrame ?? fm.default }),
  ))

const cache = new Map<string, LazyExoticComponent<ComponentType<{ title?: string; compact?: boolean }>>>()
function getPanel(visual: VisualId) {
  let C = cache.get(visual)
  if (!C) {
    C = lazy(async () => {
      const { reg, Frame } = await loadMods()
      const V = reg.visuals?.[visual]
      const Panel = ({ title, compact }: { title?: string; compact?: boolean }) => {
        const body = V ? <V compact={compact} /> : <Placeholder visual={visual} />
        return Frame ? <Frame id={visual} title={title} compact={compact}>{body}</Frame> : <Plain title={title}>{body}</Plain>
      }
      return { default: Panel }
    })
    cache.set(visual, C)
  }
  return C
}

/** The instrument panel that hosts an animated explainer visual. */
export function Instrument({ visual, title, compact }: { visual: VisualId; title?: string; compact?: boolean }) {
  const Panel = getPanel(visual)
  return (
    <Boundary fallback={<Plain title={title}><Placeholder visual={visual} /></Plain>}>
      <Suspense fallback={<Plain title={title}><div className="aspect-[4/3] animate-pulse rounded-[4px] bg-mask-sunken" /></Plain>}>
        <Panel title={title} compact={compact} />
      </Suspense>
    </Boundary>
  )
}

function Plain({ title, children }: { title?: ReactNode; children: ReactNode }) {
  return (
    <figure className="rounded-[6px] border border-line bg-mask-raised p-3">
      {title && <figcaption className="mb-2 text-sm text-silk-dim">{title}</figcaption>}
      {children}
    </figure>
  )
}

function Placeholder({ visual }: { visual: VisualId }) {
  return (
    <div className="grid aspect-[4/3] place-items-center rounded-[4px] border border-dashed border-line-strong p-4 text-center text-sm text-silk-dim">
      The {visual.replace(/-/g, ' ')} visual isn't available yet.
    </div>
  )
}

class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

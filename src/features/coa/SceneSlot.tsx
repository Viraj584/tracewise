import { Component, lazy, Suspense, type ComponentType, type LazyExoticComponent, type ReactNode } from 'react'
import type { SceneId } from './scenes/ids'

export type SceneProps = { compact?: boolean; className?: string }
type Registry = { scenes?: Partial<Record<SceneId, LazyExoticComponent<ComponentType<SceneProps>>>>; sceneMeta?: Partial<Record<SceneId, { title: string; caption?: string }>> }

// Lazy glob so three.js stays out of the main bundle and a missing or broken scene can't take a lesson down.
const loader = Object.values(import.meta.glob<Registry>('./scenes/registry.ts'))[0]
let reg: Promise<Registry> | null = null
const load = () => (reg ??= loader ? loader() : Promise.resolve({} as Registry))

const cache = new Map<string, LazyExoticComponent<ComponentType<SceneProps>>>()
function get(id: SceneId) {
  let C = cache.get(id)
  if (!C) {
    C = lazy(async () => {
      const r = await load()
      const S = r.scenes?.[id]
      return { default: S ?? (() => <Fallback id={id} />) }
    })
    cache.set(id, C)
  }
  return C
}

/** Hosts a 3D scene for a lesson. Renders nothing visible beyond a placeholder if the scene isn't built yet. */
export function SceneSlot({ id, compact }: { id: string; compact?: boolean }) {
  const S = get(id as SceneId)
  return (
    <Boundary fallback={<Fallback id={id} />}>
      <Suspense fallback={<div className="coa-scene-loading" aria-hidden />}>
        <S compact={compact} />
      </Suspense>
    </Boundary>
  )
}

function Fallback({ id }: { id: string }) {
  return <div className="coa-scene-missing">The 3D {id.replace(/-/g, ' ')} scene isn't available yet.</div>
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

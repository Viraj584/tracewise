import { lazy, type ComponentType, type LazyExoticComponent } from 'react'
import type { SceneId } from './ids'
import type { SceneProps } from '../SceneSlot'

/** Every scenes/<scene-id>.tsx with a default export becomes a scene. Owned by the lead; agents only add files. */
const files = import.meta.glob<{ default: ComponentType<SceneProps> }>('./*.tsx')
export const scenes: Partial<Record<SceneId, LazyExoticComponent<ComponentType<SceneProps>>>> = {}
for (const [path, load] of Object.entries(files)) {
  const id = path.slice(2, -4)
  if (id === 'ExplorerPage' || id[0] === id[0].toUpperCase() || id.startsWith('_')) continue
  scenes[id as SceneId] = lazy(load)
}

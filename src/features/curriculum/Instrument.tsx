import { Suspense, type ComponentType, type LazyExoticComponent, type ReactNode } from 'react'
import type { VisualId } from '@/content/schema'

type VP = { playing?: boolean; compact?: boolean; className?: string }
const reg = Object.values(import.meta.glob('../../visuals/registry.ts', { eager: true }))[0] as
  | { visuals?: Record<string, LazyExoticComponent<ComponentType<VP>>> }
  | undefined
const frameMod = Object.values(import.meta.glob('../../visuals/VisualFrame.tsx', { eager: true }))[0] as
  | { default?: ComponentType<{ title?: ReactNode; children?: ReactNode }>; VisualFrame?: ComponentType<{ title?: ReactNode; children?: ReactNode }> }
  | undefined

/** The instrument panel that hosts an animated explainer visual. */
export function Instrument({ visual, title, compact }: { visual: VisualId; title?: string; compact?: boolean }) {
  const V = reg?.visuals?.[visual]
  const Frame = frameMod?.VisualFrame ?? frameMod?.default
  const body = V ? (
    <Suspense fallback={<div className="aspect-[4/3] animate-pulse rounded-[4px] bg-mask-sunken" />}>
      <V compact={compact} />
    </Suspense>
  ) : (
    <div className="grid aspect-[4/3] place-items-center rounded-[4px] border border-dashed border-line-strong text-sm text-silk-dim">
      {visual} visual is being built
    </div>
  )
  if (Frame) return <Frame title={title}>{body}</Frame>
  return (
    <figure className="rounded-[6px] border border-line bg-mask-raised p-3">
      {title && <figcaption className="mb-2 text-sm text-silk-dim">{title}</figcaption>}
      {body}
    </figure>
  )
}

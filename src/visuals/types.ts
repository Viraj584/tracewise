export interface VisualProps {
  playing?: boolean
  compact?: boolean
  className?: string
}

export interface VisualController {
  stepCount: number
  currentStep: number
  caption: string
  steps: readonly string[]
  nextStep: () => void
  prevStep: () => void
  restart: () => void
  goToStep: (index: number) => void
}

export type VisualCategory =
  | 'Languages & runtimes'
  | 'Linux & Git'
  | 'Web & backend'
  | 'Data & AI'
  | 'Security & networks'
  | 'DevOps & cloud'
  | 'Hardware & architecture'
  | 'Algorithms & systems'

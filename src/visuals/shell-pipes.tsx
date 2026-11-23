import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Shell forks three concurrent processes wired by kernel pipes',
  'cat app.log writes three lines to stdout (fd 1) into pipe 1',
  'grep ERR reads stdin (fd 0) and drops INFO lines to ground',
  'Two matching ERR lines stream through pipe 2 to wc -l',
  'wc -l counts each newline and writes final count 2 to tty',
] as const

export default function ShellPipes({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.sp-l1, .sp-l2, .sp-l3, .sp-drop, .sp-p2-items, .sp-c1, .sp-c2', { opacity: 0 })

      step(0, (t) => {
        t.to('.sp-cmd', { opacity: 1, duration: 0.3 })
      })

      step(1, (t) => {
        pulseTrace(t, '.sp-p1', 0, 0.45)
        t.to('.sp-l1, .sp-l2, .sp-l3', { opacity: 1, stagger: 0.1, duration: 0.25 }, '<0.1')
      })

      step(2, (t) => {
        t.to('.sp-l2', { opacity: 0.25, duration: 0.25 })
        t.to('.sp-drop', { opacity: 1, duration: 0.3 }, '<0.1')
      })

      step(3, (t) => {
        pulseTrace(t, '.sp-p2', 0, 0.45)
        t.to('.sp-p2-items', { opacity: 1, duration: 0.35 }, '<0.18')
      })

      step(4, (t) => {
        pulseTrace(t, '.sp-p3', 0, 0.4)
        t.to('.sp-c1', { opacity: 1, duration: 0.2 }, '<0.1')
        t.to('.sp-c1', { opacity: 0, duration: 0.12 }, '>0.15')
        t.to('.sp-c2', { opacity: 1, duration: 0.3 }, '<')
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Unix shell pipeline connecting cat, grep, and wc via kernel ring buffers"
      designator="U14"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Command header */}
      <g className="sp-cmd">
        <IcBox x={34} y={30} w={412} h={36} designator="SH" sunken accent />
        <text x={240} y={53} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="11.5">
          cat app.log | grep ERR | wc -l
        </text>
      </g>

      {/* Pipe traces */}
      <Trace d="M 116 144 L 180 144" pulseClassName="sp-p1" width={3} />
      <Trace d="M 284 144 L 348 144" pulseClassName="sp-p2" width={3} />
      <Trace d="M 402 186 L 402 252" pulseClassName="sp-p3" width={2.5} />
      <Trace d="M 232 186 L 232 232" dim dashed />

      {/* Processes */}
      <IcBox x={28} y={102} w={88} h={84} designator="PROC 1" label="cat" sublabel="fd1 ->" />
      <IcBox x={180} y={102} w={104} h={84} designator="PROC 2" label="grep ERR" sublabel="fd0 -> fd1" accent />
      <IcBox x={348} y={102} w={104} h={84} designator="PROC 3" label="wc -l" sublabel="fd0 -> tty" />

      {/* Kernel Pipe 1 ring buffer */}
      <text x={148} y={128} textAnchor="middle" fill="var(--copper)" fontFamily="var(--font-mono)" fontSize="8.5">
        pipe 1
      </text>
      <g className="sp-l1">
        <rect x={122} y={158} width={52} height={15} rx="2" fill="var(--mask-sunken)" stroke="var(--copper-bright)" strokeWidth="1" />
        <text x={148} y={169} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="8">ERR #1</text>
      </g>
      <g className="sp-l2">
        <rect x={122} y={177} width={52} height={15} rx="2" fill="var(--mask-sunken)" stroke="var(--line-strong)" strokeWidth="1" />
        <text x={148} y={188} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8">INFO</text>
      </g>
      <g className="sp-l3">
        <rect x={122} y={196} width={52} height={15} rx="2" fill="var(--mask-sunken)" stroke="var(--copper-bright)" strokeWidth="1" />
        <text x={148} y={207} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="8">ERR #2</text>
      </g>

      {/* Dropped line */}
      <g className="sp-drop">
        <rect x={196} y={232} width={72} height={24} rx="2" fill="var(--mask-sunken)" stroke="var(--line-strong)" strokeWidth="1" />
        <text x={232} y={248} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">
          drop INFO
        </text>
      </g>

      {/* Kernel Pipe 2 ring buffer */}
      <text x={316} y={128} textAnchor="middle" fill="var(--copper)" fontFamily="var(--font-mono)" fontSize="8.5">
        pipe 2
      </text>
      <g className="sp-p2-items">
        <rect x={290} y={158} width={52} height={15} rx="2" fill="var(--mask-sunken)" stroke="var(--copper-bright)" strokeWidth="1" />
        <text x={316} y={169} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="8">ERR #1</text>
        <rect x={290} y={177} width={52} height={15} rx="2" fill="var(--mask-sunken)" stroke="var(--copper-bright)" strokeWidth="1" />
        <text x={316} y={188} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="8">ERR #2</text>
      </g>

      {/* Terminal stdout */}
      <IcBox x={316} y={252} w={136} h={72} designator="STDOUT (TTY)" sunken accent />
      <text className="sp-c1" x={384} y={302} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="22" fontWeight="700">
        1
      </text>
      <text className="sp-c2" x={384} y={302} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="22" fontWeight="700">
        2
      </text>

      {/* File descriptor note */}
      <text x={36} y={308} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9">
        kernel buffers stream in parallel (no temp files)
      </text>

      <Via cx={116} cy={144} r={3.5} active />
      <Via cx={180} cy={144} r={3.5} active />
      <Via cx={284} cy={144} r={3.5} active />
      <Via cx={348} cy={144} r={3.5} active />
    </PcbStage>
  )
}

import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace, trace45 } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'main() pushes its stack frame at high memory',
  'init() pushes a second frame and moves SP downward',
  'malloc(64) claims a block growing upward on the heap',
  'Stack variable ptr holds the heap address 0x1040',
  'init() returns and pops its frame; heap block stays alive',
  'free(ptr) releases the heap block back to the allocator',
] as const

export default function MemoryStackHeap({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.msh-f1, .msh-f2, .msh-heap1, .msh-ptr-trace, .msh-freed', { opacity: 0 })
      tl.set('.msh-f1, .msh-f2', { y: -12 })
      tl.set('.msh-heap1', { y: 12 })
      tl.set('.msh-sp', { y: 0 })
      tl.set('.msh-brk', { y: 0 })

      step(0, (t) => {
        t.to('.msh-f1', { opacity: 1, y: 0, duration: 0.4 })
        t.to('.msh-sp', { y: 44, duration: 0.35 }, '<0.1')
      })

      step(1, (t) => {
        t.to('.msh-f2', { opacity: 1, y: 0, duration: 0.4 })
        t.to('.msh-sp', { y: 90, duration: 0.35 }, '<0.1')
      })

      step(2, (t) => {
        t.to('.msh-heap1', { opacity: 1, y: 0, duration: 0.4 })
        t.to('.msh-brk', { y: -44, duration: 0.35 }, '<0.1')
      })

      step(3, (t) => {
        t.to('.msh-ptr-trace', { opacity: 1, duration: 0.25 })
        pulseTrace(t, '.msh-p-ptr', '<', 0.55)
      })

      step(4, (t) => {
        t.to('.msh-f2', { opacity: 0.15, y: -6, duration: 0.35 })
        t.to('.msh-sp', { y: 44, duration: 0.35 }, '<')
        t.to('.msh-ptr-trace', { opacity: 0.3, duration: 0.25 }, '<')
      })

      step(5, (t) => {
        t.to('.msh-heap1', { opacity: 0.22, duration: 0.35 })
        t.to('.msh-freed', { opacity: 1, duration: 0.3 }, '<0.1')
        t.to('.msh-brk', { y: 0, duration: 0.35 }, '<')
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Virtual address space showing stack frames growing down and heap blocks growing up"
      designator="U02"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Address column frame */}
      <IcBox x={136} y={32} w={208} h={296} designator="RAM" sunken />

      {/* Address labels */}
      <text x={126} y={46} textAnchor="end" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9.5">
        0xFFFF
      </text>
      <text x={126} y={182} textAnchor="end" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9">
        free gap
      </text>
      <text x={126} y={322} textAnchor="end" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9.5">
        0x1000
      </text>

      {/* Growth direction indicators */}
      <text x={240} y={175} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9" opacity="0.8">
        stack grows down
      </text>
      <path d="M 240 181 L 240 197 M 236 193 L 240 198 L 244 193" stroke="var(--line-strong)" strokeWidth="1.2" fill="none" />
      <path d="M 240 226 L 240 210 M 236 214 L 240 209 L 244 214" stroke="var(--line-strong)" strokeWidth="1.2" fill="none" />
      <text x={240} y={240} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9" opacity="0.8">
        heap grows up
      </text>

      {/* Stack Frame 1: main() */}
      <g className="msh-f1">
        <rect x={146} y={50} width={188} height={42} rx="3" fill="var(--mask-raised)" stroke="var(--tin)" strokeWidth="1.3" />
        <text x={156} y={67} fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="10.5" fontWeight="600">
          main()
        </text>
        <text x={156} y={83} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9">
          argc = 1  ret = 0x04
        </text>
      </g>

      {/* Stack Frame 2: init() */}
      <g className="msh-f2">
        <rect x={146} y={96} width={188} height={44} rx="3" fill="var(--mask-raised)" stroke="var(--copper)" strokeWidth="1.5" />
        <text x={156} y={113} fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="10.5" fontWeight="600">
          init()
        </text>
        <text x={156} y={130} fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="9.5">
          ptr = 0x1040
        </text>
        <Via cx={322} cy={126} r={3.5} active />
      </g>

      {/* Heap block */}
      <g className="msh-heap1">
        <rect x={146} y={272} width={188} height={44} rx="3" fill="var(--mask-raised)" stroke="var(--copper)" strokeWidth="1.5" />
        <text x={156} y={290} fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="10.5" fontWeight="600">
          heap 0x1040 (64 B)
        </text>
        <text x={156} y={306} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9">
          buf[64] — dynamic
        </text>
        <Via cx={322} cy={294} r={3.5} active />
      </g>

      {/* Freed badge */}
      <g className="msh-freed">
        <rect x={178} y={282} width={124} height={22} rx="3" fill="var(--mask-sunken)" stroke="var(--tin)" strokeWidth="1.2" />
        <text x={240} y={297} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="600">
          FREED (reclaimed)
        </text>
      </g>

      {/* Pointer copper trace on right side */}
      <g className="msh-ptr-trace">
        <Trace
          d="M 326 126 L 382 126 L 392 136 L 392 284 L 382 294 L 326 294"
          pulseClassName="msh-p-ptr"
        />
        <rect x={364} y={196} width={68} height={22} rx="3" fill="var(--mask-raised)" stroke="var(--copper)" strokeWidth="1" />
        <text x={398} y={211} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="9.5">
          *ptr
        </text>
      </g>

      {/* Moving Stack Pointer (SP) cursor */}
      <g className="msh-sp">
        <path d={trace45(76, 50, 140, 50)} stroke="var(--copper-bright)" strokeWidth="1.8" fill="none" />
        <rect x={28} y={39} width={50} height={22} rx="3" fill="var(--mask-raised)" stroke="var(--copper-bright)" strokeWidth="1.2" />
        <text x={53} y={54} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="600">
          SP
        </text>
      </g>

      {/* Moving Heap Break (BRK) cursor */}
      <g className="msh-brk">
        <path d="M 78 316 L 140 316" stroke="var(--tin)" strokeWidth="1.8" fill="none" />
        <rect x={28} y={305} width={50} height={22} rx="3" fill="var(--mask-raised)" stroke="var(--tin)" strokeWidth="1.2" />
        <text x={53} y={320} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="600">
          BRK
        </text>
      </g>
    </PcbStage>
  )
}

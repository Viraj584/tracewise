import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Working tree holds checked-out files you edit on disk',
  'Edit main.c marks the file modified (dirty LED)',
  'git add hashes content into blob a3f1 and stages it in Index',
  'git commit seals Index into immutable commit 9c4e in .git',
  'All three trees match; working tree is clean again',
] as const

export default function GitThreeTrees({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.gt-dirty, .gt-staged, .gt-commit, .gt-clean', { opacity: 0 })

      step(0, (t) => {
        t.to('.gt-work', { opacity: 1, duration: 0.3 })
      })

      step(1, (t) => {
        t.to('.gt-dirty', { opacity: 1, duration: 0.3 })
      })

      step(2, (t) => {
        pulseTrace(t, '.gt-p-add', 0, 0.5)
        t.to('.gt-staged', { opacity: 1, duration: 0.35 }, '<0.2')
      })

      step(3, (t) => {
        pulseTrace(t, '.gt-p-commit', 0, 0.5)
        t.to('.gt-commit', { opacity: 1, duration: 0.35 }, '<0.2')
      })

      step(4, (t) => {
        t.to('.gt-dirty', { opacity: 0.15, duration: 0.25 })
        t.to('.gt-clean', { opacity: 1, duration: 0.35 }, '<0.1')
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Git three trees: working directory, staging index, and local repository"
      designator="U17"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Zone boxes */}
      <IcBox x={26} y={48} w={126} h={246} designator="WORKING TREE" sunken />
      <IcBox x={177} y={48} w={126} h={246} designator="STAGING INDEX" sunken accent />
      <IcBox x={328} y={48} w={126} h={246} designator="REPO (.git)" sunken />

      {/* Traces */}
      <Trace d="M 152 168 L 177 168" pulseClassName="gt-p-add" width={2.5} />
      <Trace d="M 303 168 L 328 168" pulseClassName="gt-p-commit" width={2.5} />

      {/* Command silkscreen labels */}
      <text x={164} y={154} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="8.5" fontWeight="600">
        add
      </text>
      <text x={315} y={154} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="8.5" fontWeight="600">
        commit
      </text>

      {/* Working file */}
      <g className="gt-work">
        <rect x={38} y={108} width={102} height={74} rx="3" fill="var(--mask-raised)" stroke="var(--line-strong)" strokeWidth="1.2" />
        <text x={89} y={132} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="600">
          main.c
        </text>
        <text x={89} y={150} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">
          + int x = 42;
        </text>
      </g>
      <g className="gt-dirty">
        <circle cx={128} cy={120} r="4.5" fill="var(--led)" />
        <text x={89} y={172} textAnchor="middle" fill="var(--led)" fontFamily="var(--font-mono)" fontSize="8.5" fontWeight="600">
          modified
        </text>
      </g>

      {/* Staged snapshot */}
      <g className="gt-staged">
        <rect x={189} y={108} width={102} height={74} rx="3" fill="var(--mask-raised)" stroke="var(--copper-bright)" strokeWidth="1.4" />
        <text x={240} y={132} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="10.5" fontWeight="600">
          blob a3f1
        </text>
        <text x={240} y={150} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="9">
          main.c
        </text>
        <text x={240} y={170} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8">
          ready to commit
        </text>
      </g>

      {/* Repo commit object */}
      <g className="gt-commit">
        <rect x={340} y={108} width={102} height={74} rx="3" fill="var(--mask-raised)" stroke="var(--tin)" strokeWidth="1.5" />
        <text x={391} y={132} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="10.5" fontWeight="700">
          commit 9c4e
        </text>
        <text x={391} y={150} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="8.5">
          tree -&gt; a3f1
        </text>
        <text x={391} y={170} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8">
          HEAD -&gt; main
        </text>
      </g>

      {/* Clean synced footer bar */}
      <g className="gt-clean">
        <rect x={80} y={306} width={320} height={26} rx="3" fill="var(--mask-raised)" stroke="var(--tin)" strokeWidth="1.2" />
        <text x={240} y={323} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="600">
          Working == Index == HEAD (clean)
        </text>
      </g>

      <Via cx={152} cy={168} r={3.5} active />
      <Via cx={177} cy={168} r={3.5} active />
      <Via cx={303} cy={168} r={3.5} active />
      <Via cx={328} cy={168} r={3.5} soldered />
    </PcbStage>
  )
}

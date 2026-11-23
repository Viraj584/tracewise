import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace, trace45 } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Source text enters the compiler frontend',
  'Lexer scans characters into typed tokens',
  'Parser constructs the abstract syntax tree',
  'Lowering emits SSA intermediate representation',
  'Optimizer folds constants and dead work',
  'Codegen emits target machine instructions',
] as const

export default function CompilePipeline({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.cp-stage', { opacity: 0.35 })
      tl.set('.cp-token, .cp-ast, .cp-ir, .cp-opt, .cp-asm', { opacity: 0, y: 6 })
      tl.set('.cp-src-box', { opacity: 0.4 })
      tl.set('.cp-pad-done', { scale: 0.3, opacity: 0, transformOrigin: 'center' })

      step(0, (t) => {
        t.to('.cp-src-box', { opacity: 1, duration: 0.35 })
        pulseTrace(t, '.cp-p0', '<0.1', 0.45)
      })

      step(1, (t) => {
        t.to('.cp-s1', { opacity: 1, duration: 0.25 })
        t.to('.cp-token', { opacity: 1, y: 0, stagger: 0.08, duration: 0.3 }, '<0.1')
        t.to('.cp-pad-1', { scale: 1, opacity: 1, duration: 0.25 }, '<0.25')
        pulseTrace(t, '.cp-p1', '>-0.1', 0.45)
      })

      step(2, (t) => {
        t.to('.cp-s2', { opacity: 1, duration: 0.25 })
        t.to('.cp-ast', { opacity: 1, y: 0, stagger: 0.09, duration: 0.3 }, '<0.1')
        t.to('.cp-pad-2', { scale: 1, opacity: 1, duration: 0.25 }, '<0.25')
        pulseTrace(t, '.cp-p2', '>-0.1', 0.45)
      })

      step(3, (t) => {
        t.to('.cp-s3', { opacity: 1, duration: 0.25 })
        t.to('.cp-ir', { opacity: 1, y: 0, stagger: 0.1, duration: 0.3 }, '<0.1')
        t.to('.cp-pad-3', { scale: 1, opacity: 1, duration: 0.25 }, '<0.25')
        pulseTrace(t, '.cp-p3', '>-0.1', 0.45)
      })

      step(4, (t) => {
        t.to('.cp-s4', { opacity: 1, duration: 0.25 })
        t.to('.cp-ir-fold', { opacity: 0.35, duration: 0.25 }, '<')
        t.to('.cp-opt', { opacity: 1, y: 0, duration: 0.35 }, '<0.1')
        t.to('.cp-pad-4', { scale: 1, opacity: 1, duration: 0.25 }, '<0.2')
        pulseTrace(t, '.cp-p4', '>-0.1', 0.45)
      })

      step(5, (t) => {
        t.to('.cp-s5', { opacity: 1, duration: 0.25 })
        t.to('.cp-asm', { opacity: 1, y: 0, stagger: 0.1, duration: 0.35 }, '<0.1')
        t.to('.cp-pad-5', { scale: 1, opacity: 1, duration: 0.25 }, '<0.25')
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Compiler pipeline from source code to machine instructions"
      designator="U01"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Top source bus */}
      <g className="cp-src-box">
        <IcBox x={34} y={32} w={184} h={42} designator="SRC" sunken accent />
        <text x={50} y={62} fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="11.5">
          let x = a + (2 * 3);
        </text>
      </g>

      {/* Pipeline traces */}
      <Trace d={trace45(218, 53, 254, 53)} pulseClassName="cp-p0" />
      <Trace d={trace45(354, 74, 354, 114)} pulseClassName="cp-p1" />
      <Trace d={trace45(254, 162, 224, 162)} pulseClassName="cp-p2" />
      <Trace d={trace45(128, 212, 128, 248)} pulseClassName="cp-p3" />
      <Trace d={trace45(224, 290, 260, 290)} pulseClassName="cp-p4" />

      {/* Stage 1: Lexer */}
      <g className="cp-stage cp-s1">
        <IcBox x={254} y={30} w={196} h={44} designator="LEX" />
        <g className="cp-token">
          <rect x={264} y={48} width={30} height={18} rx="2" fill="var(--mask-sunken)" stroke="var(--copper)" strokeWidth="1" />
          <text x={279} y={60} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="8.5">LET</text>
        </g>
        <g className="cp-token">
          <rect x={299} y={48} width={28} height={18} rx="2" fill="var(--mask-sunken)" stroke="var(--line-strong)" strokeWidth="1" />
          <text x={313} y={60} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="8.5">ID</text>
        </g>
        <g className="cp-token">
          <rect x={332} y={48} width={24} height={18} rx="2" fill="var(--mask-sunken)" stroke="var(--line-strong)" strokeWidth="1" />
          <text x={344} y={60} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="8.5">+</text>
        </g>
        <g className="cp-token">
          <rect x={361} y={48} width={34} height={18} rx="2" fill="var(--mask-sunken)" stroke="var(--line-strong)" strokeWidth="1" />
          <text x={378} y={60} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="8.5">2*3</text>
        </g>
        <g className="cp-token">
          <rect x={400} y={48} width={40} height={18} rx="2" fill="var(--mask-sunken)" stroke="var(--line-strong)" strokeWidth="1" />
          <text x={420} y={60} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">SEMI</text>
        </g>
      </g>

      {/* Stage 2: Parser AST */}
      <g className="cp-stage cp-s2">
        <IcBox x={254} y={114} w={196} h={98} designator="AST" />
        {/* AST edges */}
        <path className="cp-ast" d="M 352 142 L 314 166 M 352 142 L 390 166" stroke="var(--copper)" strokeWidth="1.5" />
        <path className="cp-ast" d="M 390 166 L 368 194 M 390 166 L 414 194" stroke="var(--copper)" strokeWidth="1.5" />
        <g className="cp-ast">
          <circle cx={352} cy={138} r="11" fill="var(--mask-sunken)" stroke="var(--copper-bright)" strokeWidth="1.4" />
          <text x={352} y={142} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="10">=</text>
        </g>
        <g className="cp-ast">
          <circle cx={314} cy={168} r="10" fill="var(--mask-sunken)" stroke="var(--line-strong)" strokeWidth="1.2" />
          <text x={314} y={172} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="9.5">x</text>
        </g>
        <g className="cp-ast">
          <circle cx={390} cy={168} r="10" fill="var(--mask-sunken)" stroke="var(--copper)" strokeWidth="1.2" />
          <text x={390} y={172} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="10">+</text>
        </g>
        <g className="cp-ast">
          <circle cx={368} cy={195} r="9.5" fill="var(--mask-sunken)" stroke="var(--line-strong)" strokeWidth="1.2" />
          <text x={368} y={198} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="9">a</text>
        </g>
        <g className="cp-ast">
          <circle cx={414} cy={195} r="9.5" fill="var(--mask-sunken)" stroke="var(--line-strong)" strokeWidth="1.2" />
          <text x={414} y={198} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="8.5">2*3</text>
        </g>
      </g>

      {/* Stage 3: SSA IR */}
      <g className="cp-stage cp-s3">
        <IcBox x={34} y={114} w={190} h={98} designator="SSA IR" />
        <text className="cp-ir cp-ir-fold" x={48} y={150} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="10">
          %0 = mul i32 2, 3
        </text>
        <text className="cp-ir cp-ir-fold" x={48} y={170} fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="10">
          %1 = add i32 %a, %0
        </text>
        <text className="cp-ir" x={48} y={190} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="10">
          store %1 -&gt; x
        </text>
      </g>

      {/* Stage 4: Optimizer */}
      <g className="cp-stage cp-s4">
        <IcBox x={34} y={248} w={190} h={82} designator="OPT" />
        <g className="cp-opt">
          <rect x={46} y={270} width={166} height={22} rx="2" fill="var(--mask-sunken)" stroke="var(--copper)" strokeWidth="1.2" />
          <text x={129} y={285} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="10">
            %1 = add i32 %a, 6
          </text>
          <text x={129} y={313} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9">
            const-fold: 2*3 -&gt; 6
          </text>
        </g>
      </g>

      {/* Stage 5: Machine Code */}
      <g className="cp-stage cp-s5">
        <IcBox x={260} y={248} w={190} h={82} designator="CODEGEN" accent />
        <text className="cp-asm" x={274} y={281} fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="10.5">
          ADD  R0, R1, #6
        </text>
        <text className="cp-asm" x={274} y={300} fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="10.5">
          STR  R0, [FP, #-4]
        </text>
        <text className="cp-asm" x={274} y={319} fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="9">
          E2 81 00 06  E5 0B 00 04
        </text>
      </g>

      {/* Soldered stage checkpoint vias */}
      <Via cx={438} cy={40} r={4} />
      <circle className="cp-pad-done cp-pad-1" cx={438} cy={40} r={3.2} fill="var(--tin)" />
      <Via cx={438} cy={124} r={4} />
      <circle className="cp-pad-done cp-pad-2" cx={438} cy={124} r={3.2} fill="var(--tin)" />
      <Via cx={212} cy={124} r={4} />
      <circle className="cp-pad-done cp-pad-3" cx={212} cy={124} r={3.2} fill="var(--tin)" />
      <Via cx={212} cy={258} r={4} />
      <circle className="cp-pad-done cp-pad-4" cx={212} cy={258} r={3.2} fill="var(--tin)" />
      <Via cx={438} cy={258} r={4} />
      <circle className="cp-pad-done cp-pad-5" cx={438} cy={258} r={3.2} fill="var(--tin)" />
    </PcbStage>
  )
}

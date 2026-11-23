import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace, trace45 } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'UEFI firmware runs POST and locates the EFI partition',
  'GRUB bootloader loads compressed vmlinuz into RAM',
  'Linux kernel initializes CPU, memory, and drivers',
  'initramfs mounts the real root filesystem (/)',
  'systemd (PID 1) launches core daemons in parallel',
  'getty spawns the login shell — system ready',
] as const

export default function LinuxBoot({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.lb-stage', { opacity: 0.32 })
      tl.set('.lb-svc', { opacity: 0.25 })
      tl.set('.lb-solder', { scale: 0.2, opacity: 0, transformOrigin: 'center' })
      tl.set('.lb-ready', { opacity: 0 })

      step(0, (t) => {
        t.to('.lb-1', { opacity: 1, duration: 0.3 })
        t.to('.lb-d1', { scale: 1, opacity: 1, duration: 0.25 }, '<0.15')
        pulseTrace(t, '.lb-p1', '>-0.05', 0.4)
      })

      step(1, (t) => {
        t.to('.lb-2', { opacity: 1, duration: 0.3 })
        t.to('.lb-d2', { scale: 1, opacity: 1, duration: 0.25 }, '<0.15')
        pulseTrace(t, '.lb-p2', '>-0.05', 0.4)
      })

      step(2, (t) => {
        t.to('.lb-3', { opacity: 1, duration: 0.3 })
        t.to('.lb-d3', { scale: 1, opacity: 1, duration: 0.25 }, '<0.15')
        pulseTrace(t, '.lb-p3', '>-0.05', 0.4)
      })

      step(3, (t) => {
        t.to('.lb-4', { opacity: 1, duration: 0.3 })
        t.to('.lb-d4', { scale: 1, opacity: 1, duration: 0.25 }, '<0.15')
        pulseTrace(t, '.lb-p4', '>-0.05', 0.4)
      })

      step(4, (t) => {
        t.to('.lb-5', { opacity: 1, duration: 0.3 })
        pulseTrace(t, '.lb-p-s1', '<0.05', 0.4)
        pulseTrace(t, '.lb-p-s2', '<0.08', 0.4)
        pulseTrace(t, '.lb-p-s3', '<0.08', 0.4)
        t.to('.lb-svc', { opacity: 1, stagger: 0.08, duration: 0.25 }, '<0.2')
        t.to('.lb-d5', { scale: 1, opacity: 1, duration: 0.25 }, '<0.2')
      })

      step(5, (t) => {
        pulseTrace(t, '.lb-p5', 0, 0.4)
        t.to('.lb-6', { opacity: 1, duration: 0.3 }, '<0.15')
        t.to('.lb-ready', { opacity: 1, duration: 0.3 }, '<0.1')
        t.to('.lb-d6', { scale: 1, opacity: 1, duration: 0.25 }, '<0.1')
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Linux boot chain from UEFI firmware through GRUB, kernel, initramfs, systemd, to login"
      designator="U11"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Power-on bus traces */}
      <Trace d="M 150 56 L 184 56" pulseClassName="lb-p1" />
      <Trace d="M 304 56 L 338 56" pulseClassName="lb-p2" />
      <Trace d={trace45(394, 82, 394, 134)} pulseClassName="lb-p3" />
      <Trace d="M 338 162 L 260 162" pulseClassName="lb-p4" />
      {/* Parallel systemd fanout */}
      <Trace d={trace45(140, 190, 90, 240, 'vh')} pulseClassName="lb-p-s1" />
      <Trace d="M 186 190 L 186 240" pulseClassName="lb-p-s2" />
      <Trace d={trace45(232, 190, 282, 240, 'vh')} pulseClassName="lb-p-s3" />
      <Trace d={trace45(332, 260, 362, 294, 'hv')} pulseClassName="lb-p5" />

      {/* Row 1: UEFI -> GRUB -> Kernel */}
      <g className="lb-stage lb-1">
        <IcBox x={30} y={32} w={120} h={50} designator="01" label="UEFI / BIOS" sublabel="POST + EFI" />
      </g>
      <g className="lb-stage lb-2">
        <IcBox x={184} y={32} w={120} h={50} designator="02" label="GRUB2" sublabel="load vmlinuz" />
      </g>
      <g className="lb-stage lb-3">
        <IcBox x={338} y={32} w={112} h={50} designator="03" label="Kernel" sublabel="ring 0 init" accent />
      </g>

      {/* Row 2: initramfs -> systemd */}
      <g className="lb-stage lb-4">
        <IcBox x={338} y={134} w={112} h={56} designator="04" label="initramfs" sublabel="mount /" />
      </g>
      <g className="lb-stage lb-5">
        <IcBox x={110} y={134} w={150} h={56} designator="05 PID 1" label="systemd" sublabel="parallel unit graph" accent />
      </g>

      {/* Parallel systemd daemons */}
      <g className="lb-svc">
        <IcBox x={44} y={240} w={92} h={38} label="udevd" sublabel="devices" sunken />
      </g>
      <g className="lb-svc">
        <IcBox x={142} y={240} w={92} h={38} label="networkd" sublabel="net link" sunken />
      </g>
      <g className="lb-svc">
        <IcBox x={240} y={240} w={92} h={38} label="dbus" sublabel="IPC bus" sunken />
      </g>

      {/* Row 3: Login prompt */}
      <g className="lb-stage lb-6">
        <IcBox x={346} y={272} w={104} h={54} designator="06" label="getty" sublabel="login:" accent />
      </g>
      <g className="lb-ready">
        <rect x={44} y={298} width={288} height={28} rx="3" fill="var(--mask-sunken)" stroke="var(--tin)" strokeWidth="1.2" />
        <text x={56} y={316} fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="10.5">
          tracewise login: dev _
        </text>
      </g>

      {/* Stage soldered pads */}
      {[
        { cx: 140, cy: 42, cls: 'lb-d1' },
        { cx: 294, cy: 42, cls: 'lb-d2' },
        { cx: 440, cy: 42, cls: 'lb-d3' },
        { cx: 440, cy: 144, cls: 'lb-d4' },
        { cx: 250, cy: 144, cls: 'lb-d5' },
        { cx: 440, cy: 282, cls: 'lb-d6' },
      ].map((p) => (
        <g key={p.cls}>
          <Via cx={p.cx} cy={p.cy} r={4} />
          <circle className={`lb-solder ${p.cls}`} cx={p.cx} cy={p.cy} r={3.2} fill="var(--tin)" />
        </g>
      ))}
    </PcbStage>
  )
}

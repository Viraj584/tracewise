import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Client sends ClientHello with TLS 1.3 ciphers and ECDHE key share',
  'Server responds with ServerHello and its own public key share',
  'Server sends X.509 Certificate and cryptographic signature',
  'Client verifies certificate chain against trusted Root CA',
  'Both peers independently derive identical session keys via HKDF',
  'Encrypted application data flows over the authenticated channel',
] as const

export default function TlsHandshake({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.tls-1, .tls-2, .tls-3, .tls-4, .tls-5, .tls-6', { opacity: 0 })

      step(0, (t) => {
        pulseTrace(t, '.tls-p1', 0, 0.45)
        t.to('.tls-1', { opacity: 1, duration: 0.3 }, '<0.15')
      })

      step(1, (t) => {
        pulseTrace(t, '.tls-p2', 0, 0.45)
        t.to('.tls-2', { opacity: 1, duration: 0.3 }, '<0.15')
      })

      step(2, (t) => {
        pulseTrace(t, '.tls-p3', 0, 0.45)
        t.to('.tls-3', { opacity: 1, duration: 0.3 }, '<0.15')
      })

      step(3, (t) => {
        t.to('.tls-4', { opacity: 1, duration: 0.35 })
      })

      step(4, (t) => {
        t.to('.tls-5', { opacity: 1, duration: 0.35 })
      })

      step(5, (t) => {
        pulseTrace(t, '.tls-p6', 0, 0.5)
        t.to('.tls-6', { opacity: 1, duration: 0.35 }, '<0.15')
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="TLS 1.3 handshake sequence between client and server establishing encrypted session keys"
      designator="U32"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Client & Server nodes */}
      <IcBox x={28} y={28} w={104} h={42} designator="PEER A" label="Client" accent />
      <IcBox x={348} y={28} w={104} h={42} designator="PEER B" label="Server" accent />

      {/* Vertical rails */}
      <line x1={80} y1={70} x2={80} y2={332} stroke="var(--line-strong)" strokeWidth="2" />
      <line x1={400} y1={70} x2={400} y2={332} stroke="var(--line-strong)" strokeWidth="2" />

      {/* Exchange traces */}
      <Trace d="M 80 104 L 400 104" pulseClassName="tls-p1" />
      <Trace d="M 400 148 L 80 148" pulseClassName="tls-p2" />
      <Trace d="M 400 192 L 80 192" pulseClassName="tls-p3" />
      <Trace d="M 80 302 L 400 302" pulseClassName="tls-p6" width={3} />

      {/* Step 1: ClientHello */}
      <g className="tls-1">
        <rect x={132} y={88} width={216} height={24} rx="3" fill="var(--mask-raised)" stroke="var(--copper)" strokeWidth="1.2" />
        <text x={240} y={104} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="9.5">
          ClientHello + KeyShare (X25519) -&gt;
        </text>
      </g>

      {/* Step 2: ServerHello */}
      <g className="tls-2">
        <rect x={132} y={132} width={216} height={24} rx="3" fill="var(--mask-raised)" stroke="var(--copper-bright)" strokeWidth="1.2" />
        <text x={240} y={148} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="9.5">
          &lt;- ServerHello + KeyShare
        </text>
      </g>

      {/* Step 3: Certificate */}
      <g className="tls-3">
        <rect x={132} y={176} width={216} height={24} rx="3" fill="var(--mask-raised)" stroke="var(--copper)" strokeWidth="1.2" />
        <text x={240} y={192} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="9.5">
          &lt;- Cert (X.509) + CertVerify
        </text>
      </g>

      {/* Step 4: Verify CA */}
      <g className="tls-4">
        <rect x={24} y={214} width={114} height={28} rx="3" fill="var(--mask-sunken)" stroke="var(--tin)" strokeWidth="1.2" />
        <text x={81} y={232} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="9" fontWeight="700">
          CA Chain OK
        </text>
      </g>

      {/* Step 5: Derived shared key */}
      <g className="tls-5">
        <rect x={24} y={248} width={114} height={26} rx="3" fill="var(--mask-sunken)" stroke="var(--copper-bright)" strokeWidth="1.2" />
        <text x={81} y={265} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="9" fontWeight="600">
          K = HKDF(...)
        </text>
        <rect x={342} y={248} width={114} height={26} rx="3" fill="var(--mask-sunken)" stroke="var(--copper-bright)" strokeWidth="1.2" />
        <text x={399} y={265} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="9" fontWeight="600">
          K = HKDF(...)
        </text>
      </g>

      {/* Step 6: Encrypted channel */}
      <g className="tls-6">
        <rect x={122} y={286} width={236} height={30} rx="3" fill="var(--mask-raised)" stroke="var(--tin)" strokeWidth="1.6" />
        <text x={240} y={305} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="700">
          AES-256-GCM Encrypted Data
        </text>
      </g>

      {[104, 148, 192, 302].map((y) => (
        <g key={y}>
          <Via cx={80} cy={y} r={3.5} active />
          <Via cx={400} cy={y} r={3.5} active />
        </g>
      ))}
    </PcbStage>
  )
}

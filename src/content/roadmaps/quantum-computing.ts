import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: "quantum-computing",
  title: "Quantum computing",
  summary: "Simulate and validate small quantum circuits with explicit measurement uncertainty.",
  visual: "qubit",
  outcome: "Portfolio evidence: Report circuit depth, measurement uncertainty and noise assumptions.",
  nodes: [
    {
      id: "complex-amplitudes",
      title: "Complex amplitudes",
      level: "foundation",
      summary: "Relate magnitude squared to probability.",
      topics: ["Complex amplitudes"],
      dependsOn: [],
      languages: ["python"]
    },
    {
      id: "state-vectors",
      title: "State vectors",
      level: "foundation",
      summary: "Normalize a one-qubit state.",
      topics: ["State vectors"],
      dependsOn: [],
      languages: ["python"]
    },
    {
      id: "measurement",
      title: "Measurement",
      level: "foundation",
      summary: "Predict frequencies in the computational basis.",
      topics: ["Measurement", "Complex amplitudes", "State vectors"],
      dependsOn: ["complex-amplitudes", "state-vectors"],
      languages: ["python"]
    },
    {
      id: "unitary-matrices",
      title: "Unitary matrices",
      level: "core",
      summary: "Check that a gate preserves norm.",
      topics: ["Unitary matrices"],
      dependsOn: ["measurement"],
      languages: ["python"]
    },
    {
      id: "basis-changes",
      title: "Basis changes",
      level: "core",
      summary: "Translate between computational and diagonal bases.",
      topics: ["Basis changes"],
      dependsOn: ["complex-amplitudes"],
      languages: ["python"]
    },
    {
      id: "single-qubit-circuits",
      title: "Single-qubit circuits",
      level: "core",
      summary: "Compose gates and predict measurement results.",
      topics: ["Single-qubit circuits", "Unitary matrices", "Basis changes"],
      dependsOn: ["unitary-matrices", "basis-changes"],
      languages: ["python"]
    },
    {
      id: "tensor-products",
      title: "Tensor products",
      level: "core",
      summary: "Represent independent qubits jointly.",
      topics: ["Tensor products"],
      dependsOn: ["single-qubit-circuits"],
      languages: ["python"]
    },
    {
      id: "controlled-gates",
      title: "Controlled gates",
      level: "core",
      summary: "Apply a gate conditioned on another qubit.",
      topics: ["Controlled gates"],
      dependsOn: ["unitary-matrices"],
      languages: ["python"]
    },
    {
      id: "entanglement",
      title: "Entanglement",
      level: "core",
      summary: "Test correlations in more than one basis.",
      topics: ["Entanglement", "Tensor products", "Controlled gates"],
      dependsOn: ["tensor-products", "controlled-gates"],
      languages: ["python"]
    },
    {
      id: "circuit-identities",
      title: "Circuit identities",
      level: "advanced",
      summary: "Reduce equivalent gate sequences.",
      topics: ["Circuit identities"],
      dependsOn: ["entanglement"],
      languages: ["python"]
    },
    {
      id: "reversible-logic",
      title: "Reversible logic",
      level: "advanced",
      summary: "Embed a classical function in a reversible map.",
      topics: ["Reversible logic"],
      dependsOn: ["tensor-products"],
      languages: ["python"]
    },
    {
      id: "oracle-circuits",
      title: "Oracle circuits",
      level: "advanced",
      summary: "Validate an oracle on every basis input.",
      topics: ["Oracle circuits", "Circuit identities", "Reversible logic"],
      dependsOn: ["circuit-identities", "reversible-logic"],
      languages: ["python"]
    },
    {
      id: "interference",
      title: "Interference",
      level: "advanced",
      summary: "Track phase across alternative paths.",
      topics: ["Interference"],
      dependsOn: ["oracle-circuits"],
      languages: ["python"]
    },
    {
      id: "amplitude-amplification",
      title: "Amplitude amplification",
      level: "advanced",
      summary: "Rotate weight toward marked states.",
      topics: ["Amplitude amplification"],
      dependsOn: ["circuit-identities"],
      languages: ["python"]
    },
    {
      id: "algorithm-analysis",
      title: "Algorithm analysis",
      level: "advanced",
      summary: "Compare success rates at successive iteration counts.",
      topics: ["Algorithm analysis", "Interference", "Amplitude amplification"],
      dependsOn: ["interference", "amplitude-amplification"],
      languages: ["python"]
    },
    {
      id: "noise-channels",
      title: "Noise channels",
      level: "expert",
      summary: "Describe bit and phase errors separately.",
      topics: ["Noise channels"],
      dependsOn: ["algorithm-analysis"],
      languages: ["python"]
    },
    {
      id: "shot-uncertainty",
      title: "Shot uncertainty",
      level: "expert",
      summary: "Estimate variability from finite samples.",
      topics: ["Shot uncertainty"],
      dependsOn: ["interference"],
      languages: ["python"]
    },
    {
      id: "circuit-evaluation",
      title: "Circuit evaluation",
      level: "expert",
      summary: "Compare ideal and noisy predictions transparently.",
      topics: ["Circuit evaluation", "Noise channels", "Shot uncertainty"],
      dependsOn: ["noise-channels", "shot-uncertainty"],
      languages: ["python"]
    }
  ],
  projects: [
    {
      id: "quantum-computing-qubit-sampler",
      title: "Qubit sampler",
      level: "foundation",
      pitch: "Compare sampled counts with exact probabilities.",
      skills: ["Complex amplitudes", "State vectors", "Measurement"]
    },
    {
      id: "quantum-computing-basis-explorer",
      title: "Basis explorer",
      level: "core",
      pitch: "Distinguish two states by choosing a measurement basis.",
      skills: ["Unitary matrices", "Basis changes", "Single-qubit circuits"]
    },
    {
      id: "quantum-computing-bell-experiment",
      title: "Bell experiment",
      level: "core",
      pitch: "Compare Bell-state observations with a classical mixture.",
      skills: ["Tensor products", "Controlled gates", "Entanglement"]
    },
    {
      id: "quantum-computing-parity-oracle",
      title: "Parity oracle",
      level: "advanced",
      pitch: "Verify a reversible parity circuit and its inverse.",
      skills: ["Circuit identities", "Reversible logic", "Oracle circuits"]
    },
    {
      id: "quantum-computing-search-notebook",
      title: "Search notebook",
      level: "advanced",
      pitch: "Plot exact and sampled probabilities for a small search.",
      skills: ["Interference", "Amplitude amplification", "Algorithm analysis"]
    },
    {
      id: "quantum-computing-noise-study",
      title: "Noise study",
      level: "expert",
      pitch: "Report circuit depth, measurement uncertainty and noise assumptions.",
      skills: ["Noise channels", "Shot uncertainty", "Circuit evaluation"]
    }
  ],
  certifications: ["github-actions"],
  books: ["quantum-computation", "quantum-country"]
}


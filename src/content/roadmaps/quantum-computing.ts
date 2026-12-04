import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: 'quantum-computing',
  title: 'Quantum computing',
  summary:
    'Master quantum information theory, circuit design, core quantum algorithms, noisy open-system simulation, error mitigation, and fault-tolerant error correction with rigorous statistical evaluation.',
  visual: 'qubit',
  outcome: 'Quantum software engineer, quantum algorithms researcher, or quantum systems engineer',
  nodes: [
    {
      "id": "python-quantum-foundations",
      "title": "Python & scientific computing basics",
      "level": "foundation",
      "summary": "Every major quantum SDK—Qiskit, PennyLane, and Cirq—is built in Python on top of NumPy and SciPy. Solid Python fundamentals (complex numbers, functions, matrix arrays, and plotting) let you simulate qubits and circuits immediately without syntax friction.",
      "topics": [
        "Python functions, classes, complex literals (1j), and modular scripts",
        "NumPy complex arrays, matrix multiplication (@), Kronecker products (np.kron), and eigenvalues",
        "Virtual environments for managing Qiskit / PennyLane / Cirq installations",
        "Plotting measurement histograms and Bloch spheres with Matplotlib"
      ],
      "dependsOn": [],
      "languages": [
        "python"
      ],
      "resources": [
        {
          "title": "The Official Python Tutorial",
          "kind": "docs",
          "url": "https://docs.python.org/3/tutorial/",
          "free": true
        },
        {
          "title": "NumPy Quickstart",
          "kind": "docs",
          "url": "https://numpy.org/doc/stable/user/quickstart.html",
          "free": true
        }
      ]
    },
    {
      id: 'linear-algebra-hilbert-spaces',
      title: 'Complex Hilbert spaces & Dirac notation',
      level: 'foundation',
      summary:
        'Quantum mechanics is linear algebra over complex vector spaces: states are unit vectors, reversible evolutions are unitary matrices, and observables are Hermitian operators. Fluency with bra-ket (Dirac) notation, inner and outer products, eigenvalues/eigenvectors, spectral decomposition, and matrix exponentials lets you read any quantum circuit or paper effortlessly. Treating amplitudes as real probabilities instead of complex numbers misses relative phase—the exact mechanism that enables quantum interference.',
      topics: [
        'Complex vector spaces, inner products (`<psi|phi>`), outer products (`|psi><phi|`), and unit normalization',
        'Linear operators: Hermitian (real eigenvalues, orthogonal eigenbasis), Unitary (`U^dagger U = I`), and Projectors',
        'Spectral theorem, Pauli matrices (`I, X, Y, Z`), commutators/anticommutators, and matrix exponentials (`e^{-i H t}`)',
        'Implementing exact complex linear algebra checks numerically in NumPy and SciPy',
      ],
      dependsOn: [],
      languages: ['python'],
      resources: [
        {
          title: 'IBM Quantum Learning: Basics of Quantum Information',
          kind: 'course',
          author: 'John Watrous',
          url: 'https://learning.quantum.ibm.com/course/basics-of-quantum-information',
          free: true,
          note: 'Rigorous, self-contained free course covering states, circuits, entanglement, and channels.',
        },
      ],
    },
    {
      id: 'single-qubit-bloch-measurement',
      title: 'Qubits, Bloch sphere & Born rule',
      level: 'foundation',
      summary:
        'A single qubit lives in a two-dimensional complex Hilbert space (`alpha|0> + beta|1>` with `|alpha|^2 + |beta|^2 = 1`), visualized geometrically on the Bloch sphere up to an unobservable global phase. Understanding projective measurement in arbitrary bases (Z computational, X Hadamard `|+>/|->`, Y circular), the Born rule, and post-measurement state collapse distinguishes genuine quantum superposition from a classical biased coin. Confusing global phase (physically unobservable) with relative phase (observable via interference) is one of the most common early mistakes.',
      topics: [
        'Qubit statevectors, normalization, global phase invariance vs observable relative phase',
        'Bloch sphere coordinates (`theta, phi`) and geometric intuition for orthogonal states',
        'Projective measurement, Born rule probabilities, state collapse, and expectation values (`<psi|O|psi>`)',
        'Measuring in non-computational bases (X and Y bases via basis-change gates before Z measurement)',
      ],
      dependsOn: ['linear-algebra-hilbert-spaces'],
      languages: ['python'],
      resources: [
        {
          title: 'Quantum Country: Quantum Computing for the Very Curious',
          kind: 'article',
          author: 'Andy Matuschak and Michael Nielsen',
          url: 'https://quantum.country/qcvc',
          free: true,
          note: 'Spaced-repetition interactive essay introducing qubits, gates, and quantum search.',
        },
      ],
    },
    {
      id: 'single-qubit-gates-unitaries',
      title: 'Single-qubit gates, rotations & universality',
      level: 'foundation',
      summary:
        'Every noise-free single-qubit operation corresponds to a 2x2 unitary rotation on the Bloch sphere—Pauli flips (`X, Y, Z`), Hadamard (`H`), Phase (`S, T`), and continuous parameterized rotations (`Rx, Ry, Rz`). Mastering ZYZ Euler decomposition and the Solovay-Kitaev theorem explains how any continuous single-qubit unitary can be approximated efficiently from a discrete fault-tolerant gate set like Clifford+T (`{H, S, T}`). Applying gates in circuit left-to-right order while multiplying matrices right-to-left (`U_2 U_1 |psi>`) trips up almost every newcomer until verified numerically.',
      topics: [
        'Core single-qubit unitaries: Pauli `X/Y/Z`, Hadamard `H`, `S`/`S^dagger`, `T`/`T^dagger`, and `Rx/Ry/Rz(theta)`',
        'Matrix-vector ordering (`U_2 U_1 |psi>` for circuit `U_1` then `U_2`) and adjoint/inverse gates',
        'Euler angle decompositions (ZYZ / U3) representing any SU(2) rotation',
        'Discrete universality: Clifford group vs non-Clifford `T` gate and Solovay-Kitaev approximation',
      ],
      dependsOn: ['single-qubit-bloch-measurement'],
      languages: ['python'],
      resources: [
        {
          title: 'Qiskit Documentation: Circuit Library & Standard Gates',
          kind: 'docs',
          url: 'https://docs.quantum.ibm.com/api/qiskit/circuit_library',
          free: true,
        },
      ],
    },
    {
      id: 'multi-qubit-tensor-entanglement',
      title: 'Tensor products, CNOT & entanglement',
      level: 'foundation',
      summary:
        'Combining `n` qubits via the Kronecker (tensor) product creates a `2^n`-dimensional state space—scaling exponentially with qubit count—that contains entangled states impossible to factor into independent single-qubit states. Constructing Bell pairs and GHZ states with Hadamard and CNOT gates, checking separability vs entanglement, and respecting the No-Cloning Theorem form the foundation of multi-qubit computation. Mixing up big-endian vs little-endian qubit bit ordering (Qiskit’s `q_0` rightmost convention vs textbook leftmost) silently flips every controlled gate and measurement bitstring.',
      topics: [
        'Tensor (Kronecker) products of states and operators, exponential `2^n` scaling, and endianness conventions',
        'Controlled two-qubit gates (`CNOT`/`CX`, `CZ`, `SWAP`, controlled-`U`) and Toffoli (`CCX`) gates',
        'Product (separable) states vs entangled Bell states (`|Phi+>`) and GHZ states',
        'No-Cloning Theorem, universal gate sets (`{CNOT, H, S, T}`), and why entanglement alone is not FTL signaling',
      ],
      dependsOn: ['single-qubit-gates-unitaries'],
      languages: ['python'],
      resources: [
        {
          title: 'IBM Quantum Learning: Multiple Systems & Entanglement',
          kind: 'course',
          author: 'John Watrous',
          url: 'https://learning.quantum.ibm.com/course/basics-of-quantum-information/multiple-systems',
          free: true,
        },
      ],
    },
    {
      id: 'quantum-sdk-statevector-sim',
      title: 'Qiskit, PennyLane, Cirq & statevector sim',
      level: 'foundation',
      summary:
        'Before touching real cloud quantum processors, writing your own tiny NumPy statevector simulator alongside production SDKs (Qiskit, PennyLane, Cirq, OpenQASM 3) builds deep intuition for memory cost (`2^n` complex128 amplitudes) and exact vs sampled execution. Separating exact statevector/expectation verification from finite-shot sampling lets you debug circuit logic cleanly before noise and sampling variance enter the picture. Building a 35-qubit dense statevector naively on a laptop immediately exhausts 512GB of RAM.',
      topics: [
        'Writing a from-scratch NumPy statevector simulator using tensor reshaping instead of `2^n × 2^n` dense matrices',
        'Production quantum SDKs: Qiskit (`QuantumCircuit`, Primitives Sampler/Estimator), PennyLane, and Cirq',
        'OpenQASM 3.0 circuit representation, mid-circuit measurement, and classical feed-forward control',
        'Exact statevector/unitary inspection vs finite-shot sampling and deterministic simulator seeds',
      ],
      dependsOn: ['python-quantum-foundations', 'multi-qubit-tensor-entanglement'],
      languages: ['python'],
      resources: [
        {
          title: 'IBM Qiskit Official Documentation',
          kind: 'docs',
          url: 'https://docs.quantum.ibm.com/',
          free: true,
        },
        {
          title: 'PennyLane Official Documentation & Codebook',
          kind: 'docs',
          url: 'https://pennylane.ai/qml/',
          free: true,
          note: 'Interactive quantum programming textbook and differentiable circuit framework.',
        },
      ],
    },
    {
      id: 'circuit-identities-reversible-logic',
      title: 'Reversible logic, uncomputation & identities',
      level: 'core',
      summary:
        'Because quantum gates must be unitary (and therefore bijective and reversible), irreversible classical gates like `AND` must be embedded into reversible circuits (Toffoli, Fredkin) using ancilla qubits. Mastering Bennett’s compute-copy-uncompute pattern cleans up entangled ancillas so interference works properly, while gate identities (commuting `Z` through controls, `H X H = Z`, CNOT cancellation, KAK two-qubit decomposition) slash circuit depth. Forgetting to uncompute temporary scratch ancillas leaves garbage entangled with your answer register, silently destroying destructive interference.',
      topics: [
        'Embedding irreversible classical functions `f(x)` into reversible unitary oracles (`|x>|y> -> |x>|y xor f(x)>`)',
        'Ancilla management and Bennett’s compute-copy-uncompute pattern to prevent garbage entanglement',
        'Essential circuit identities: Pauli propagation through Cliffords, `H X H = Z`, `CNOT` direction flip, `SWAP = 3 CNOT`',
        'Decomposing multi-controlled gates (`MCX`) into elementary 1-qubit and 2-qubit gates',
      ],
      dependsOn: ['multi-qubit-tensor-entanglement'],
      languages: ['python'],
      resources: [
        {
          title: 'IBM Quantum Learning: Quantum Circuits',
          kind: 'course',
          author: 'John Watrous',
          url: 'https://learning.quantum.ibm.com/course/basics-of-quantum-information/quantum-circuits',
          free: true,
        },
      ],
    },
    {
      id: 'quantum-teleportation-bell-tests',
      title: 'Teleportation, superdense coding & Bell tests',
      level: 'core',
      summary:
        'Quantum information protocols demonstrate concretely how entanglement plus classical communication enable tasks impossible classically. Implementing quantum teleportation, superdense coding, and the CHSH Bell-inequality game—and comparing quantum correlations (`2*sqrt(2) ≈ 2.828`) against the classical local-hidden-variable ceiling (`2.0`)—proves experimentally how entanglement differs from a classical correlated coin flip. Treating a Bell pair’s Z-basis correlation alone as proof of entanglement fails because a simple classical 50/50 mixture of `|00>` and `|11>` matches Z-basis statistics identically.',
      topics: [
        'Quantum teleportation protocol: Bell pair, Bell-basis measurement, 2 classical bits, and Pauli corrections',
        'Superdense coding: transmitting 2 classical bits via 1 qubit plus pre-shared entanglement',
        'Bell inequalities & CHSH game: why multi-basis correlations violate local realism (`S = 2*sqrt(2) > 2`)',
        'Quantum key distribution intuition (BB84) and distinguishing entanglement from classical mixtures',
      ],
      dependsOn: ['quantum-sdk-statevector-sim'],
      languages: ['python'],
      resources: [
        {
          title: 'IBM Quantum Learning: Entanglement in Action',
          kind: 'course',
          author: 'John Watrous',
          url: 'https://learning.quantum.ibm.com/course/basics-of-quantum-information/entanglement-in-action',
          free: true,
        },
      ],
    },
    {
      id: 'oracle-algorithms-interference',
      title: 'Phase kickback & foundational oracle algorithms',
      level: 'core',
      summary:
        'Quantum speedups do NOT come from "trying all answers in parallel and reading them out"—measurement collapses superposition to a single random outcome. True speedups rely on phase kickback (encoding function answers into relative phases using a `|->` target) followed by constructive interference on right answers and destructive interference on wrong ones, as seen in Deutsch-Jozsa, Bernstein-Vazirani, and Simon’s algorithm. Ignoring the cost of actually constructing the oracle circuit in practice leads to misleading claims of speedup on unstructured classical data.',
      topics: [
        'Phase kickback trick: turning bit-flip oracles `|x>|->` into phase oracles `(-1)^{f(x)}|x>|->`',
        'Deutsch-Jozsa and Bernstein-Vazirani algorithms: global function structure via Hadamard transforms',
        'Simon’s periodicity algorithm: exponential query separation and classical GF(2) Gaussian elimination post-processing',
        'Query complexity model vs real end-to-end gate and data-loading (QRAM) costs',
      ],
      dependsOn: ['circuit-identities-reversible-logic', 'quantum-sdk-statevector-sim'],
      languages: ['python'],
      resources: [
        {
          title: 'IBM Quantum Learning: Fundamentals of Quantum Algorithms',
          kind: 'course',
          author: 'John Watrous',
          url: 'https://learning.quantum.ibm.com/course/fundamentals-of-quantum-algorithms',
          free: true,
          note: 'Clear formal derivations of Deutsch-Jozsa, Simon, Grover, QFT, QPE, and Shor.',
        },
      ],
    },
    {
      id: 'grover-amplitude-amplification',
      title: 'Grover’s search & amplitude amplification',
      level: 'core',
      summary:
        'Grover’s algorithm finds marked items in an unstructured search space of size `N` in `O(sqrt(N))` oracle queries—provably optimal for black-box search—by alternating a phase-marking oracle with a reflection about the uniform superposition (the diffusion operator). Visualizing each Grover step as a 2D rotation toward the marked subspace explains why running too many iterations actually over-rotates past 100% and ruins success probability. Presenting Grover as a generic exponential database speedup misses both its quadratic ceiling and the prohibitive cost of loading classical databases into quantum memory.',
      topics: [
        'Geometric 2D plane derivation: oracle reflection + diffusion operator = rotation by `2*theta`',
        'Optimal iteration count `floor((pi/4) * sqrt(N/M))` and over-rotation oscillation failure mode',
        'General Amplitude Amplification, handling unknown numbers of solutions, and fixed-point search',
        'Realistic applications (constraint satisfaction, cryptanalysis symmetric-key halving) vs QRAM caveats',
      ],
      dependsOn: ['oracle-algorithms-interference'],
      languages: ['python'],
      resources: [
        {
          title: 'IBM Quantum Learning: Grover’s Algorithm',
          kind: 'course',
          author: 'John Watrous',
          url: 'https://learning.quantum.ibm.com/course/fundamentals-of-quantum-algorithms/grovers-algorithm',
          free: true,
        },
      ],
    },
    {
      id: 'qft-phase-estimation',
      title: 'Quantum Fourier Transform & Phase Estimation',
      level: 'core',
      summary:
        'The Quantum Fourier Transform (QFT) maps periodic patterns in computational amplitudes into sharp frequency peaks using only `O(n^2)` gates (compared to `O(n 2^n)` for classical FFT), serving as the engine inside Quantum Phase Estimation (QPE). Given an eigenstate `|u>` of a unitary `U`, QPE extracts its eigenphase `phi` to `m` bits of precision using controlled-`U^{2^k}` powers and an inverse QFT. Forgetting the final bit-reversal SWAP gates in QFT or choosing too few ancilla bits for non-dyadic phases silently scrambles phase readouts.',
      topics: [
        'QFT circuit construction (`H` + controlled-phase `CR_k` + bit-reversal SWAPs) and approximate QFT pruning',
        'Why QFT is NOT a drop-in classical FFT replacement (amplitude readout vs classical vector output)',
        'Quantum Phase Estimation (QPE): controlled-`U^{2^k}` powers, inverse QFT, and precision vs failure probability',
        'Iterative Phase Estimation (IPE) using a single ancilla qubit and mid-circuit reset/feed-forward',
      ],
      dependsOn: ['oracle-algorithms-interference'],
      languages: ['python'],
      resources: [
        {
          title: 'IBM Quantum Learning: Phase Estimation and Factoring',
          kind: 'course',
          author: 'John Watrous',
          url: 'https://learning.quantum.ibm.com/course/fundamentals-of-quantum-algorithms/phase-estimation-and-factoring',
          free: true,
        },
      ],
    },
    {
      id: 'density-matrices-open-systems',
      title: 'Density matrices, partial trace & Kraus channels',
      level: 'core',
      summary:
        'Pure statevectors cannot describe real quantum hardware interacting with thermal environments, imperfect measurements, or a single subsystem of an entangled pair. The density matrix formalism (`rho = sum p_i |psi_i><psi_i|`), partial trace (`Tr_B(rho_AB)`), state purity (`Tr(rho^2)`), and Completely Positive Trace-Preserving (CPTP) Kraus noise channels model realistic bit-flip, phase-flip, depolarizing, and amplitude-damping decoherence mathematically. Applying pure-state intuition to a reduced density matrix of a Bell pair mistakes maximal entanglement for classical ignorance.',
      topics: [
        'Pure states vs statistical mixed states, density matrix properties (Hermitian, PSD, `Tr(rho) = 1`), and purity',
        'Partial trace (`Tr_B`), reduced density matrices, Bloch ball interior, and von Neumann entanglement entropy',
        'Quantum channels in Operator-Sum (Kraus) representation: bit-flip, phase-flip, depolarizing, amplitude/phase damping',
        'State distance metrics: trace distance and state fidelity (`F(rho, sigma)`)',
      ],
      dependsOn: ['multi-qubit-tensor-entanglement'],
      languages: ['python'],
      resources: [
        {
          title: 'IBM Quantum Learning: General Formulation of Quantum Information',
          kind: 'course',
          author: 'John Watrous',
          url: 'https://learning.quantum.ibm.com/course/general-formulation-of-quantum-information',
          free: true,
          note: 'Clear mathematical treatment of density matrices, channels, and general measurements.',
        },
      ],
    },
    {
      id: 'shor-factoring-number-theory',
      title: 'Order finding, Shor’s algorithm & post-quantum impact',
      level: 'advanced',
      summary:
        'Shor’s algorithm factors `n`-bit integers and solves discrete logarithms in polynomial time `O(n^3)` by reducing factoring to modular order finding and running QPE on modular multiplication (`|y> -> |a*y mod N>`) followed by classical continued-fractions post-processing. Tracing the full hybrid workflow—and sizing the real fault-tolerant resource estimates (millions of physical qubits and hours of T-state distillation to break RSA-2048)—grounds both algorithm literacy and post-quantum cryptography urgency. Skipping the reversible modular-exponentiation circuit cost hides why Shor’s algorithm is far beyond current noisy devices.',
      topics: [
        'Number-theory reduction from factoring `N` to finding the order `r` of `a^r = 1 mod N`',
        'Implementing controlled modular multiplication, QPE period extraction, and continued-fractions recovery',
        'Resource estimation reality: logical qubits, T-gate count, and physical qubit overhead for RSA-2048',
        'Cryptographic implications: breaking RSA/ECC vs symmetric key halving and NIST Post-Quantum standards (ML-KEM/ML-DSA)',
      ],
      dependsOn: ['qft-phase-estimation'],
      languages: ['python'],
      resources: [
        {
          title: 'NIST Post-Quantum Cryptography Standardization Project',
          kind: 'docs',
          url: 'https://csrc.nist.gov/projects/post-quantum-cryptography',
          free: true,
        },
      ],
    },
    {
      id: 'hamiltonian-simulation-trotter',
      title: 'Hamiltonian simulation & quantum chemistry',
      level: 'advanced',
      summary:
        'Simulating interacting quantum many-body physics and molecular electronic structure was Feynman’s original motivation for quantum computers and remains their strongest candidate for practical scientific advantage. Mapping fermionic Hamiltonians onto qubit Pauli strings (Jordan-Wigner, Bravyi-Kitaev) and approximating time evolution `e^{-i H t}` via first/second-order Lie-Trotter-Suzuki product formulas—or modern block-encoding / QSP / Qubitization methods—connects circuits directly to physical energy spectra. Ignoring non-commuting Pauli terms (`[H_1, H_2] != 0`) introduces uncontrolled Trotter error that grows rapidly with simulation time.',
      topics: [
        'Decomposing physical Hamiltonians (Ising, Heisenberg, molecular electronic structure) into weighted Pauli strings',
        'Fermion-to-qubit encodings: Jordan-Wigner and Bravyi-Kitaev transformations',
        'Time evolution `e^{-i H t}` via Lie-Trotter-Suzuki product formulas and commutator error scaling',
        'Post-Trotter fault-tolerant algorithms: Linear Combination of Unitaries (LCU), Qubitization, and QSVT intuition',
      ],
      dependsOn: ['qft-phase-estimation', 'density-matrices-open-systems'],
      languages: ['python'],
      resources: [
        {
          title: 'PennyLane Demos: Quantum Chemistry & Hamiltonian Simulation',
          kind: 'docs',
          url: 'https://pennylane.ai/qml/demonstrations/',
          free: true,
        },
      ],
    },
    {
      id: 'variational-algorithms-vqe-qaoa',
      title: 'VQE, QAOA, ansatzes & barren plateaus',
      level: 'advanced',
      summary:
        'Variational Quantum Algorithms (VQE for chemistry ground states, QAOA for combinatorial MaxCut/QUBO) pair shallow parameterized circuits with classical optimizers to run on noisy near-term processors. Computing gradients via the parameter-shift rule, grouping commuting Pauli observables to slash shot counts, and recognizing trainability barriers like barren plateaus (exponentially vanishing gradients in deep hardware-efficient ansatzes) distinguish rigorous work from hype. Claiming "quantum advantage" from a 6-qubit QAOA notebook without comparing against strong classical heuristics (Gurobi, simulated annealing) is scientifically meaningless.',
      topics: [
        'Variational principle (`<psi(theta)|H|psi(theta)> >= E_0`), VQE workflow, and QAOA cost/mixer layers',
        'Ansatz trade-offs: hardware-efficient vs problem-inspired (UCCSD, symmetry-preserving) circuits',
        'Analytic parameter-shift rule gradients vs gradient-free optimizers (SPSA, COBYLA) under shot noise',
        'Trainability limits: barren plateaus, noise-induced flattening, measurement grouping, and honest classical baselines',
      ],
      dependsOn: ['hamiltonian-simulation-trotter'],
      languages: ['python'],
      resources: [
        {
          title: 'Qiskit Learning: Variational Algorithm Design',
          kind: 'course',
          url: 'https://learning.quantum.ibm.com/course/variational-algorithm-design',
          free: true,
        },
      ],
    },
    {
      id: 'quantum-complexity-limits',
      title: 'BQP, query lower bounds & honest baselines',
      level: 'advanced',
      summary:
        'Senior quantum engineers know where quantum computers actually help—and equally where they do not. Understanding complexity classes (`P`, `BPP`, `BQP`, `NP`, `QMA`), why `BQP` is widely believed not to contain `NP-complete` problems, adversary/polynomial query lower bounds, and "dequantization" (classical sampling algorithms matching claimed quantum ML speedups) keeps research and engineering investments grounded in reality. Pitching quantum computing as a magic exponential solver for NP-complete routing or generic tabular ML ignores decades of complexity theory.',
      topics: [
        'Complexity landscape: `P`, `BPP`, `BQP`, `NP`, `QMA`, and why `NP-complete` likely stays hard for quantum computers',
        'Exponential vs polynomial speedups and overhead cross-over points when factoring in QEC clock speeds',
        'Quantum-inspired classical algorithms (Tang’s dequantization) and data-loading I/O bottlenecks',
        'Evaluating quantum utility claims rigorously against state-of-the-art classical HPC and tensor-network baselines',
      ],
      dependsOn: ['grover-amplitude-amplification', 'shor-factoring-number-theory'],
      languages: ['python'],
      resources: [
        {
          title: 'Scott Aaronson: Quantum Computing Lecture Notes (UT Austin)',
          kind: 'course',
          author: 'Scott Aaronson',
          url: 'https://www.scottaaronson.com/qclec.pdf',
          free: true,
          note: 'Clear, candid treatment of quantum algorithms, BQP complexity, and common misconceptions.',
        },
      ],
    },
    {
      id: 'transpilation-routing-hardware-topology',
      title: 'Transpilation, SWAP routing & optimization',
      level: 'advanced',
      summary:
        'Textbook circuits assume all-to-all qubit connectivity and arbitrary gates, whereas real chips expose sparse coupling graphs (heavy-hex, 2D grids) and a tiny native basis gate set (such as `{RZ, SX, X, ECR/CZ}`). Transpilers map logical qubits onto the lowest-error physical subgraph, insert minimal SWAP chains (SABRE routing), synthesize 2-qubit blocks via KAK decomposition, and cancel adjacent inverses to keep two-qubit gate depth as small as possible. Running an unrouted circuit straight on hardware without checking transpiled 2Q depth often blows up gate count 5x and drowns the signal in noise.',
      topics: [
        'Native hardware basis gate sets (`RZ`, `SX`, `ECR`/`CZ`/`iSWAP`) and zero-error virtual-Z rotations',
        'Layout selection (noise-aware subgraph matching) and SWAP routing algorithms (SABRE)',
        'Circuit optimization passes: gate cancellation, commutation analysis, KAK 2Q synthesis, and ZX-calculus',
        'Dynamical decoupling (`XY4`/`XX`) inserted into idle scheduling slots to suppress low-frequency dephasing',
      ],
      dependsOn: ['circuit-identities-reversible-logic', 'density-matrices-open-systems'],
      languages: ['python'],
      resources: [
        {
          title: 'Qiskit Documentation: Transpiler Stages & Pass Managers',
          kind: 'docs',
          url: 'https://docs.quantum.ibm.com/guides/transpile',
          free: true,
        },
      ],
    },
    {
      id: 'hardware-modalities-physics',
      title: 'Hardware platforms: superconducting, ions & atoms',
      level: 'advanced',
      optional: true,
      summary:
        'Quantum software decisions—connectivity, gate speed, mid-circuit measurement latency, and noise bias—depend tightly on the underlying physical qubit platform. Comparing superconducting transmons (fast ns gates, fixed planar coupling, dilution refrigerators), trapped ions (all-to-all connectivity, long coherence, slower ms gates), neutral atom arrays (dynamically reconfigurable optical tweezers), and photonic/spin qubits clarifies hardware trade-offs objectively. Designing circuits assuming free all-to-all connectivity works on trapped ions and neutral atoms while incurring heavy SWAP overhead on planar superconducting chips.',
      topics: [
        'Superconducting transmons: Josephson junctions, microwave pulse control, fixed planar topology, fast ~50ns gates',
        'Trapped ions: hyperfine/optical levels, laser cooling, Mølmer-Sørensen all-to-all gates, high fidelity',
        'Neutral atom arrays: optical tweezers, Rydberg blockade gates, and physical atom shuttling',
        'Spin qubits in silicon and photonic architectures: scalability, cryogenic/control electronics, and crosstalk limits',
      ],
      dependsOn: ['density-matrices-open-systems'],
      languages: ['python'],
      resources: [
        {
          title: 'IBM Quantum Documentation: QPU Calibration & Hardware Architecture',
          kind: 'docs',
          url: 'https://docs.quantum.ibm.com/guides/processor-types',
          free: true,
        },
      ],
    },
    {
      id: 'noise-modeling-tomography-benchmarking',
      title: 'Decoherence (T1/T2), SPAM & benchmarking',
      level: 'expert',
      summary:
        'Real quantum hardware suffers simultaneously from energy relaxation (`T1`), dephasing (`T2 <= 2*T1`), coherent gate over-rotations, crosstalk between neighbor qubits, and State Preparation and Measurement (SPAM) readout errors. Building realistic device noise models from calibration tables and running Quantum Characterization, Verification, and Validation (QCVV) protocols—Randomized Benchmarking (RB), Cross-Entropy Benchmarking (XEB), and Quantum State/Process Tomography—quantifies true hardware capability. Assuming uniform depolarizing noise while ignoring readout asymmetry (`P(0|1) > P(1|0)`) and crosstalk mispredicts real hardware outcomes badly.',
      topics: [
        'Physical error budgets: `T1` relaxation, `T2` Hahn-echo dephasing, 1Q/2Q gate error, crosstalk, and SPAM readout',
        'Simulating noisy circuits via density-matrix evolution vs Monte Carlo quantum trajectories',
        'QCVV protocols: Randomized Benchmarking (RB/IRB), Quantum Volume, EPLG, and Cross-Entropy Benchmarking (XEB)',
        'State/Process Tomography exponential scaling vs Classical Shadows for efficient observable estimation',
      ],
      dependsOn: ['transpilation-routing-hardware-topology', 'quantum-sdk-statevector-sim'],
      languages: ['python'],
      resources: [
        {
          title: 'Qiskit Aer Documentation: Building Device Noise Models',
          kind: 'docs',
          url: 'https://qiskit.github.io/qiskit-aer/tutorials/3_building_noise_models.html',
          free: true,
        },
      ],
    },
    {
      id: 'error-mitigation-shot-budgets',
      title: 'Shot statistics & quantum error mitigation',
      level: 'expert',
      summary:
        'Every expectation value estimated on quantum hardware carries both finite-shot statistical uncertainty (`O(1/sqrt(N_shots))` variance) and systematic bias from hardware noise. Applying statistical error bars cleanly alongside Quantum Error Mitigation (QEM)—Twirled Readout Error Extinction (TREX/M3), Pauli Twirling (converting coherent errors into stochastic Pauli channels), Zero-Noise Extrapolation (ZNE), and Probabilistic Error Cancellation (PEC)—trades extra sampling overhead for lower bias on near-term circuits. Reporting mitigated plots without propagating amplified variance error bars hides the exponential sampling cost of QEM.',
      topics: [
        'Finite-shot statistics: binomial/multinomial variance, Hoeffding/bootstrap confidence intervals, and shot allocation',
        'Readout error mitigation (confusion-matrix inversion, M3, TREX) and Pauli/randomized compiling twirling',
        'Zero-Noise Extrapolation (ZNE): unitary gate folding, Richardson/exponential extrapolation, and bias-variance trade-offs',
        'Probabilistic Error Cancellation (PEC) and why QEM scales exponentially with circuit volume (`gamma^{2 d}`)',
      ],
      dependsOn: ['noise-modeling-tomography-benchmarking', 'variational-algorithms-vqe-qaoa'],
      languages: ['python'],
      resources: [
        {
          title: 'Mitiq Official Documentation: Quantum Error Mitigation Toolkit',
          kind: 'docs',
          url: 'https://mitiq.readthedocs.io/en/stable/',
          free: true,
          note: 'Open-source Python library implementing ZNE, PEC, CDR, and digital dynamical decoupling.',
        },
      ],
    },
    {
      id: 'stabilizer-formalism-qec-codes',
      title: 'Stabilizer formalism & surface codes',
      level: 'expert',
      summary:
        'Because quantum states cannot be cloned and errors are continuous, Quantum Error Correction (QEC) digitizes continuous errors into discrete `X` (bit-flip) and `Z` (phase-flip) syndromes by measuring multi-qubit stabilizer parities without collapsing the encoded logical state. Mastering the Pauli/Clifford group, Gottesman-Knill theorem (efficient classical simulation of Clifford circuits), 3-qubit/Shor/Steane codes, and planar Surface Codes (`[[d^2, 1, d]]`) explains the path to fault-tolerant quantum computers. Measuring individual physical qubits directly instead of multi-qubit parity checks immediately destroys the encoded superposition.',
      topics: [
        'Discretization of continuous errors via stabilizer syndrome measurements without learning the logical state',
        'Stabilizer codes `[[n, k, d]]`: repetition code, Shor 9-qubit, Steane `[[7,1,3]]`, and CSS code construction',
        'Planar Surface Codes: X/Z plaquette stabilizers, logical operators, code distance `d`, and ~1% threshold',
        'High-rate Quantum LDPC (qLDPC) codes and fast Clifford syndrome simulation with `Stim`',
      ],
      dependsOn: ['noise-modeling-tomography-benchmarking'],
      languages: ['python'],
      resources: [
        {
          title: 'Stim: Fast Stabilizer Circuit Simulator (Craig Gidney)',
          kind: 'tool',
          author: 'Craig Gidney',
          url: 'https://github.com/quantumlib/Stim',
          free: true,
          note: 'Industry-standard high-speed simulator for surface codes and fault-tolerant QEC research.',
        },
      ],
    },
    {
      id: 'fault-tolerant-decoding-thresholds',
      title: 'Decoding, thresholds & fault-tolerant resources',
      level: 'expert',
      summary:
        'An error-correcting code only works when paired with a fast real-time classical decoder that maps noisy detector syndromes to corrections faster than errors accumulate, plus fault-tolerant logical gate schemes that prevent single faults from spreading catastrophically. Running Minimum-Weight Perfect Matching (`PyMatching`) to plot sub-threshold logical error suppression, understanding lattice surgery and magic-state distillation for non-Clifford `T` gates, and computing realistic physical-qubit footprints (Azure Quantum Resource Estimator) bridge theory to engineering reality. Underestimating the decoder latency backlog or magic-state factory overhead yields wildly unrealistic hardware timelines.',
      topics: [
        'Circuit-level noise models, detector error models, and threshold theorem (`p < p_th` exponential suppression)',
        'Decoders: Minimum-Weight Perfect Matching (PyMatching), Union-Find, belief propagation, and real-time latency',
        'Eastin-Knill theorem: why no code has a universal transversal gate set, lattice surgery, and magic-state distillation',
        'Full-stack fault-tolerant resource estimation: logical qubits, T-factories, cycle times, and physical footprint',
      ],
      dependsOn: ['stabilizer-formalism-qec-codes', 'shor-factoring-number-theory'],
      languages: ['python'],
      resources: [
        {
          title: 'PyMatching Official Documentation (MWPM QEC Decoder)',
          kind: 'docs',
          url: 'https://pymatching.readthedocs.io/en/stable/',
          free: true,
        },
      ],
    },
    {
      id: 'classical-simulation-verification',
      title: 'Tensor networks & transparent evaluation',
      level: 'expert',
      summary:
        'Verifying large quantum circuits and honestly testing quantum-advantage claims require mastering advanced classical simulators that push well past the ~30-qubit statevector wall. Using stabilizer tableau simulators (thousands of Clifford qubits), Matrix Product State (MPS) tensor networks (exploiting low entanglement / bounded bond dimension), and transparent reporting of circuit depth, 2Q gate counts, shot-noise error bars, and noise assumptions separates credible quantum engineering from marketing slides. Comparing a noisy 50-qubit shallow circuit against a naive dense statevector instead of an MPS tensor network falsely exaggerates classical hardness.',
      topics: [
        'Simulation families: dense statevector, stabilizer/Clifford+T, Pauli propagation, and tensor networks (MPS/PEPS)',
        'Bond dimension, entanglement area laws, and when shallow noisy quantum circuits become classically simulable',
        'Reproducible experiment evaluation: reporting transpiled 2Q depth, shots, error bars, calibration date, and noise model',
        'End-to-end validation checklists comparing ideal, noisy-simulated, error-mitigated, and hardware results transparently',
      ],
      dependsOn: ['fault-tolerant-decoding-thresholds', 'error-mitigation-shot-budgets', 'quantum-complexity-limits'],
      languages: ['python'],
      resources: [
        {
          title: 'IBM Quantum Learning: Quantum Computing in Practice',
          kind: 'course',
          url: 'https://learning.quantum.ibm.com/course/quantum-computing-in-practice',
          free: true,
          note: 'Practical workflow covering transpilation, error mitigation, and utility-scale evaluation.',
        },
      ],
    },
  ],
  projects: [
    {
      id: 'quantum-computing-numpy-statevector-engine',
      title: 'From-scratch NumPy statevector & Bloch simulator',
      level: 'foundation',
      pitch:
        'Build a clean multi-qubit quantum circuit simulator from scratch in Python/NumPy using tensor-axis contraction (handling 18+ qubits cleanly without forming dense `2^n × 2^n` matrices), supporting arbitrary single/controlled gates, multi-basis measurements, and Bloch-vector visualization.',
      skills: ['Hilbert spaces', 'Tensor contractions', 'Born rule sampling', 'Unit testing'],
      milestones: [
        'Implement single-qubit unitaries, controlled gates, and tensor-axis state updates preserving unit norm (`< 1e-12`).',
        'Verify single-qubit Bloch coordinates and X/Y/Z basis measurement statistics against analytic probabilities.',
        'Add seeded finite-shot sampling and verify empirical frequencies converge within `1/sqrt(N)` confidence bounds.',
        'Cross-check 20 random 10-qubit circuits against Qiskit’s `Statevector` oracle with matching endianness.',
      ],
      stretch: 'Add a density-matrix mode supporting bit-flip, phase-flip, depolarizing, and amplitude-damping Kraus channels.',
    },
    {
      id: 'quantum-computing-bell-chsh-teleportation',
      title: 'Bell-state CHSH inequality & teleportation lab',
      level: 'foundation',
      pitch:
        'Implement quantum teleportation, superdense coding, and the CHSH Bell-inequality game in Qiskit or PennyLane, contrasting an entangled Bell pair against a classical 50/50 mixed-state mimic across computational and rotated measurement angles.',
      skills: ['Entanglement', 'Basis changes', 'CHSH inequality', 'Mid-circuit measurement'],
      milestones: [
        'Show that a classical `0.5|00><00| + 0.5|11><11|` mixture matches `|Phi+>` in the Z basis but fails in the X basis.',
        'Run the CHSH protocol sweeping measurement angles and demonstrate violation `S ≈ 2.828 > 2.0` with shot error bars.',
        'Implement quantum teleportation for arbitrary Bloch states and verify fidelity `= 1.0` after classical Pauli corrections.',
        'Implement superdense coding transmitting all four 2-bit messages via one qubit with 100% accuracy.',
      ],
      stretch: 'Add depolarizing noise and determine the exact noise visibility threshold where the CHSH violation disappears.',
    },
    {
      id: 'quantum-computing-reversible-oracle-uncompute',
      title: 'Reversible arithmetic & ancilla uncomputation verifier',
      level: 'core',
      pitch:
        'Design reversible adder and parity/predicate oracle circuits using Toffoli gates and ancillas, then demonstrate concretely how forgetting to uncompute scratch ancillas destroys interference in Deutsch-Jozsa and Bernstein-Vazirani—and prove clean restoration after uncomputation.',
      skills: ['Reversible logic', 'Uncomputation', 'Phase kickback', 'Circuit verification'],
      milestones: [
        'Build a reversible 4-bit ripple-carry adder and verify exact truth-table bijection and `U^dagger U = I`.',
        'Construct a multi-clause predicate oracle with scratch ancillas and run it with and without uncomputation.',
        'Show via reduced density-matrix purity (`Tr(rho^2) < 1`) how uncleaned ancillas decohere interference.',
        'Verify Bernstein-Vazirani recovers arbitrary 8-bit secret strings in a single oracle query after uncomputation.',
      ],
      stretch: 'Measure and reduce Toffoli/CNOT depth using circuit identities and Qiskit transpiler passes.',
    },
    {
      id: 'quantum-computing-grover-overrotation-study',
      title: 'Grover search, multi-solution & over-rotation workbench',
      level: 'core',
      pitch:
        'Implement Grover’s amplitude amplification for 6-to-10 qubit SAT/coloring oracles, plotting exact statevector and finite-shot success probabilities across iteration counts `k = 0..25` to visualize the sinusoidal over-rotation curve and multi-solution scaling.',
      skills: ['Grover’s algorithm', 'Amplitude amplification', 'Oracle synthesis', 'Shot statistics'],
      milestones: [
        'Synthesize a reversible 3-SAT or graph-coloring phase oracle with verified ancilla uncomputation.',
        'Implement the diffusion operator and sweep iterations `k = 0..25` for 1, 2, and 4 marked solutions.',
        'Overlay theoretical `sin^2((2k+1)theta)` curves against exact simulation and 1,024-shot sampled counts with error bars.',
        'Quantify transpiled 2-qubit gate depth scaling as qubit count grows from 4 to 10.',
      ],
      stretch: 'Implement fixed-point amplitude amplification or unknown-`M` exponential schedule search avoiding over-rotation.',
    },
    {
      id: 'quantum-computing-qft-qpe-shor-toy',
      title: 'QFT, Phase Estimation & small-N Shor factoring pipeline',
      level: 'core',
      pitch:
        'Build the Quantum Fourier Transform and Quantum Phase Estimation from elementary gates (including approximate QFT phase-angle pruning), validate phase extraction on both exact dyadic and non-dyadic eigenvalues, and run the complete order-finding + continued-fractions Shor factoring workflow on `N = 15` and `N = 21`.',
      skills: ['QFT', 'Quantum Phase Estimation', 'Continued fractions', 'Shor’s algorithm'],
      milestones: [
        'Implement QFT and inverse QFT verifying unitary identity `QFT^dagger QFT = I` and bit-reversal ordering.',
        'Measure QPE precision and success probability distributions for non-dyadic phase angles as ancilla bits increase.',
        'Build the classical continued-fractions order-recovery post-processor and test modular-order extraction.',
        'Compare exact QFT vs approximate QFT pruning error and 2-qubit gate count savings.',
      ],
      stretch: 'Implement Iterative Phase Estimation (IPE) using a single reused ancilla qubit with mid-circuit reset.',
    },
    {
      id: 'quantum-computing-vqe-h2-chemistry-lab',
      title: 'VQE molecular ground-state energy & barren-plateau study',
      level: 'advanced',
      pitch:
        'Compute the dissociation curve of `H_2` (and `LiH` active space) using Jordan-Wigner Pauli Hamiltonians and VQE with parameter-shift gradients, comparing exact diagonalization against noiseless VQE, shot-noisy VQE with Pauli grouping, and hardware-efficient barren-plateau gradient variance decay.',
      skills: ['Hamiltonian mapping', 'VQE & parameter-shift', 'Pauli grouping', 'Classical baselines'],
      milestones: [
        'Map the `H_2` Hamiltonian across bond lengths `0.4–2.4 Å` to Pauli strings and compute exact FCI reference energies.',
        'Implement parameter-shift analytic gradients and optimize a chemistry-inspired ansatz to chemical accuracy (`< 1.6 mHa`).',
        'Group qubit-wise commuting Pauli terms and quantify shot-count reduction at fixed energy variance.',
        'Measure gradient variance across 4→12 qubits for a random deep ansatz to demonstrate barren-plateau decay empirically.',
      ],
      stretch: 'Implement second-order Trotter time evolution on a 6-spin Heisenberg chain and verify `O(dt^2)` error scaling.',
    },
    {
      id: 'quantum-computing-transpiler-noise-mitigation',
      title: 'Topology routing, device noise & ZNE mitigation study',
      level: 'advanced',
      pitch:
        'Transpile algorithmic circuits onto a realistic heavy-hex / grid coupling map with calibrated `T1`/`T2`, 2Q gate, and SPAM readout noise models. Measure fidelity decay vs SWAP overhead, then apply readout mitigation, Pauli twirling, and Zero-Noise Extrapolation (ZNE) while honestly plotting amplified variance error bars.',
      skills: ['Transpilation & routing', 'Device noise models', 'Zero-Noise Extrapolation', 'Error bars'],
      milestones: [
        'Compare transpiled 2Q gate count and depth across linear, 2D grid, and heavy-hex coupling maps using SABRE.',
        'Build a calibrated Qiskit Aer noise model combining thermal relaxation (`T1/T2`), depolarizing 2Q errors, and SPAM.',
        'Apply readout confusion-matrix mitigation and ZNE gate folding (scale factors 1, 3, 5) with Mitiq or custom code.',
        'Publish a transparent comparison table showing ideal, raw noisy, mitigated bias, and amplified shot standard error.',
      ],
      stretch: 'Add XY4 dynamical decoupling to idle qubit windows and measure coherence preservation under simulated dephasing.',
    },
    {
      id: 'quantum-computing-surface-code-threshold',
      title: 'Surface-code syndrome simulation & threshold curve (Stim)',
      level: 'expert',
      pitch:
        'Simulate rotated planar surface codes of distances `d = 3, 5, 7, 9` under circuit-level depolarizing noise using `Stim`, decode noisy syndromes with `PyMatching` (MWPM), and plot the canonical threshold crossing curve proving exponential logical error suppression below threshold.',
      skills: ['Stabilizer formalism', 'Surface codes', 'Stim & PyMatching', 'Threshold analysis'],
      milestones: [
        'Build rotated surface-code memory experiments for distances `d = 3, 5, 7, 9` with `d` syndrome rounds in Stim.',
        'Generate detector error models and decode 100,000+ Monte Carlo shots per noise point using PyMatching.',
        'Plot logical error rate vs physical error rate `p` with Wilson confidence intervals locating the threshold crossing.',
        'Fit the sub-threshold suppression factor `Lambda` and extrapolate physical qubit count needed for `10^-9` logical error.',
      ],
      stretch: 'Compare logical error rates between `X`-basis and `Z`-basis memory experiments under biased dephasing noise.',
    },
    {
      id: 'quantum-computing-mps-vs-noisy-eval-dossier',
      title: 'Tensor-network (MPS) benchmark & circuit evaluation dossier',
      level: 'expert',
      pitch:
        'Evaluate a 24-to-40 qubit shallow variational/Trotter circuit transparently by comparing a Matrix Product State (MPS) tensor-network simulator across bond dimensions `chi = 4..128` against noisy hardware-model estimates, reporting exact circuit depth, 2Q counts, truncation error, shot uncertainty, and classical runtime.',
      skills: ['MPS tensor networks', 'Noise & shot uncertainty', 'Classical benchmarking', 'Scientific rigor'],
      milestones: [
        'Implement or drive an MPS simulator sweeping bond dimension `chi` and tracking SVD truncation error vs entanglement growth.',
        'Contrast noiseless MPS observables, noisy circuit estimates, and error-mitigated results with full confidence intervals.',
        'Measure classical wall-clock time and memory scaling as circuit depth and entanglement entropy increase.',
        'Deliver a transparent Evaluation Dossier documenting all circuit metrics, calibration assumptions, and classical baselines.',
      ],
      stretch: 'Run a small utility-style kicked-Ising circuit on a real cloud QPU (or realistic fake backend) and compare directly against MPS.',
    },
  ],
  certifications: [],
  books: [
    'quantum-programming',
    'quantum-computation',
    'quantum-country',
    'clrs',
    'discrete-math',
  ],
}

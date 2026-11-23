import type { VisualId } from '@/content/schema'
import type { VisualCategory } from './types'

export interface VisualMeta {
  id: VisualId
  title: string
  category: VisualCategory
  designator: string
  summary: string
}

export const VISUAL_CATEGORIES: readonly VisualCategory[] = [
  'Languages & runtimes',
  'Linux & Git',
  'Web & backend',
  'Data & AI',
  'Security & networks',
  'DevOps & cloud',
  'Hardware & architecture',
  'Algorithms & systems',
] as const

export const VISUAL_META: Record<VisualId, VisualMeta> = {
  // Languages & runtimes
  'compile-pipeline': {
    id: 'compile-pipeline',
    title: 'Compiler pipeline',
    category: 'Languages & runtimes',
    designator: 'U01',
    summary: 'Source tokens parse into an AST, lower to SSA IR, optimize, and emit machine code.',
  },
  'memory-stack-heap': {
    id: 'memory-stack-heap',
    title: 'Stack and heap memory',
    category: 'Languages & runtimes',
    designator: 'U02',
    summary: 'Call frames push downward on the stack while dynamic allocations grow upward on the heap.',
  },
  'event-loop': {
    id: 'event-loop',
    title: 'JavaScript event loop',
    category: 'Languages & runtimes',
    designator: 'U03',
    summary: 'Call stack drains microtasks before pulling the next macrotask from Web APIs.',
  },
  'garbage-collector': {
    id: 'garbage-collector',
    title: 'Mark-and-sweep GC',
    category: 'Languages & runtimes',
    designator: 'U04',
    summary: 'Reachable objects are marked from GC roots while unreachable islands are swept free.',
  },
  'ownership-borrow': {
    id: 'ownership-borrow',
    title: 'Ownership and borrowing',
    category: 'Languages & runtimes',
    designator: 'U05',
    summary: 'Single ownership moves, shared borrows fan out, and exclusive mutable borrows enforce safety.',
  },
  'concurrency-threads': {
    id: 'concurrency-threads',
    title: 'Threads and mutex lock',
    category: 'Languages & runtimes',
    designator: 'U06',
    summary: 'Two cores contend for a shared counter protected by a mutual exclusion lock.',
  },
  'vm-bytecode': {
    id: 'vm-bytecode',
    title: 'Stack VM bytecode',
    category: 'Languages & runtimes',
    designator: 'U07',
    summary: 'Instruction pointer fetches opcodes that push operands, compute, and store locals.',
  },
  'type-checker': {
    id: 'type-checker',
    title: 'Static type checker',
    category: 'Languages & runtimes',
    designator: 'U08',
    summary: 'Bottom-up type inference catches a mismatch before code runs, then unifies cleanly.',
  },
  'recursion-stack': {
    id: 'recursion-stack',
    title: 'Recursion call stack',
    category: 'Languages & runtimes',
    designator: 'U09',
    summary: 'Nested calls push frames until the base case unwinds return values back to the caller.',
  },
  'functional-pipeline': {
    id: 'functional-pipeline',
    title: 'Functional data pipeline',
    category: 'Languages & runtimes',
    designator: 'U10',
    summary: 'Pure filter, map, and reduce stages transform values without mutating the source array.',
  },

  // Linux & Git
  'linux-boot': {
    id: 'linux-boot',
    title: 'Linux boot sequence',
    category: 'Linux & Git',
    designator: 'U11',
    summary: 'Firmware hands off through GRUB, kernel, initramfs, and systemd services to login.',
  },
  'filesystem-tree': {
    id: 'filesystem-tree',
    title: 'Unix filesystem & inodes',
    category: 'Linux & Git',
    designator: 'U12',
    summary: 'Directory hierarchy resolves paths to inode numbers, data blocks, and symbolic links.',
  },
  'process-scheduler': {
    id: 'process-scheduler',
    title: 'OS process scheduler',
    category: 'Linux & Git',
    designator: 'U13',
    summary: 'Time slices preempt ready tasks while I/O waits park processes off the CPU.',
  },
  'shell-pipes': {
    id: 'shell-pipes',
    title: 'Shell pipeline buffers',
    category: 'Linux & Git',
    designator: 'U14',
    summary: 'Stdout connects to stdin through kernel ring buffers across concurrent commands.',
  },
  'permissions-bits': {
    id: 'permissions-bits',
    title: 'Unix permission bits',
    category: 'Linux & Git',
    designator: 'U15',
    summary: 'Nine rwx bits encode owner, group, and other octal modes and gate file access.',
  },
  'git-graph': {
    id: 'git-graph',
    title: 'Git commit DAG',
    category: 'Linux & Git',
    designator: 'U16',
    summary: 'Commits advance, a feature branch forks, merges back, and replays cleanly via rebase.',
  },
  'git-three-trees': {
    id: 'git-three-trees',
    title: 'Git three trees',
    category: 'Linux & Git',
    designator: 'U17',
    summary: 'Changes move from working tree to staging index to immutable repository commits.',
  },
  'git-rebase': {
    id: 'git-rebase',
    title: 'Git rebase replay',
    category: 'Linux & Git',
    designator: 'U18',
    summary: 'Branch commits are extracted as patches and replayed atop the latest main tip.',
  },

  // Web & backend
  'dom-render': {
    id: 'dom-render',
    title: 'Critical rendering path',
    category: 'Web & backend',
    designator: 'U19',
    summary: 'DOM and CSSOM merge into the render tree, then compute layout, paint, and composite.',
  },
  'http-lifecycle': {
    id: 'http-lifecycle',
    title: 'HTTP request lifecycle',
    category: 'Web & backend',
    designator: 'U20',
    summary: 'DNS resolution and TCP handshake precede a GET request and 200 OK JSON response.',
  },
  'rest-vs-graphql': {
    id: 'rest-vs-graphql',
    title: 'REST vs GraphQL',
    category: 'Web & backend',
    designator: 'U21',
    summary: 'Multiple over-fetching REST endpoints contrast with one exact GraphQL query.',
  },
  'database-btree': {
    id: 'database-btree',
    title: 'B-Tree index lookup',
    category: 'Web & backend',
    designator: 'U22',
    summary: 'Balanced page comparisons descend in logarithmic hops and split pages on overflow.',
  },
  'sql-join': {
    id: 'sql-join',
    title: 'SQL hash inner join',
    category: 'Web & backend',
    designator: 'U23',
    summary: 'Build-side keys populate hash buckets and probe-side rows emit matched records.',
  },
  'cache-layers': {
    id: 'cache-layers',
    title: 'Multi-tier web caching',
    category: 'Web & backend',
    designator: 'U24',
    summary: 'Misses fall through browser, CDN, and Redis to origin, then warm edge caches.',
  },
  'load-balancer': {
    id: 'load-balancer',
    title: 'L7 load balancer',
    category: 'Web & backend',
    designator: 'U25',
    summary: 'Traffic spreads across healthy backends and reroutes instantly around a failed node.',
  },
  'message-queue': {
    id: 'message-queue',
    title: 'Async message queue',
    category: 'Web & backend',
    designator: 'U26',
    summary: 'Producers decouple bursts into a durable broker while workers consume and ack jobs.',
  },

  // Data & AI
  'neural-net': {
    id: 'neural-net',
    title: 'Forward & backprop',
    category: 'Data & AI',
    designator: 'U27',
    summary: 'Activations propagate forward to compute loss, then gradients flow back to update weights.',
  },
  'gradient-descent': {
    id: 'gradient-descent',
    title: 'Gradient descent',
    category: 'Data & AI',
    designator: 'U28',
    summary: 'Iterative tangent steps descend the loss curve and settle at the minimum.',
  },
  'data-pipeline': {
    id: 'data-pipeline',
    title: 'ETL data pipeline',
    category: 'Data & AI',
    designator: 'U29',
    summary: 'Raw sources ingest, filter malformed rows, normalize schemas, and load warehouse tables.',
  },
  clustering: {
    id: 'clustering',
    title: 'K-means clustering',
    category: 'Data & AI',
    designator: 'U30',
    summary: 'Points assign to nearest centroids while means shift iteratively until convergence.',
  },
  attention: {
    id: 'attention',
    title: 'Self-attention weights',
    category: 'Data & AI',
    designator: 'U31',
    summary: 'Query-key dot products and softmax focus a pronoun onto its referent token value.',
  },

  // Security & networks
  'tls-handshake': {
    id: 'tls-handshake',
    title: 'TLS 1.3 handshake',
    category: 'Security & networks',
    designator: 'U32',
    summary: 'Key shares, server certificate verification, and HKDF establish an encrypted channel.',
  },
  'packet-journey': {
    id: 'packet-journey',
    title: 'Packet encapsulation',
    category: 'Security & networks',
    designator: 'U33',
    summary: 'Payload wraps in TCP, IP, and Ethernet headers across routers and decapsulates at destination.',
  },
  'hash-function': {
    id: 'hash-function',
    title: 'Cryptographic avalanche',
    category: 'Security & networks',
    designator: 'U34',
    summary: 'A single-bit input change cascades through mixing rounds into an unrelated digest.',
  },
  'attack-chain': {
    id: 'attack-chain',
    title: 'Defense-in-depth chain',
    category: 'Security & networks',
    designator: 'U35',
    summary: 'Probing and lateral movement trigger telemetry alerts that isolate the path before exfiltration.',
  },
  'firewall-rules': {
    id: 'firewall-rules',
    title: 'Stateful firewall rules',
    category: 'Security & networks',
    designator: 'U36',
    summary: 'Ordered match rules evaluate packet ports and sources down to an explicit default deny.',
  },

  // DevOps & cloud
  'container-layers': {
    id: 'container-layers',
    title: 'OCI container layers',
    category: 'DevOps & cloud',
    designator: 'U37',
    summary: 'Containers share read-only image layers and isolate mutations via copy-on-write.',
  },
  'ci-pipeline': {
    id: 'ci-pipeline',
    title: 'CI/CD build pipeline',
    category: 'DevOps & cloud',
    designator: 'U38',
    summary: 'Commits build, run parallel lint and test gates, package an artifact, and deploy.',
  },
  'kubernetes-pods': {
    id: 'kubernetes-pods',
    title: 'Kubernetes reconciliation',
    category: 'DevOps & cloud',
    designator: 'U39',
    summary: 'Control plane detects a failed pod, reschedules a replica, and updates service endpoints.',
  },
  'cloud-regions': {
    id: 'cloud-regions',
    title: 'Multi-AZ cloud failover',
    category: 'DevOps & cloud',
    designator: 'U40',
    summary: 'GeoDNS routes to edge PoPs and shifts traffic across availability zones on outage.',
  },

  // Hardware & architecture
  'logic-gates': {
    id: 'logic-gates',
    title: 'Boolean logic gates',
    category: 'Hardware & architecture',
    designator: 'U41',
    summary: 'Input bits A and B cycle through 00 to 11 across AND, OR, XOR, and NOT gates.',
  },
  'binary-counter': {
    id: 'binary-counter',
    title: '4-bit binary counter',
    category: 'Hardware & architecture',
    designator: 'U42',
    summary: 'Clock pulses toggle cascaded flip-flops to count upward in binary and decimal.',
  },
  'breadboard-blink': {
    id: 'breadboard-blink',
    title: 'GPIO LED circuit',
    category: 'Hardware & architecture',
    designator: 'U43',
    summary: 'Microcontroller square wave drives current through a 330 ohm resistor and LED to ground.',
  },
  oscilloscope: {
    id: 'oscilloscope',
    title: 'Oscilloscope trace',
    category: 'Hardware & architecture',
    designator: 'U44',
    summary: 'Triggered time-domain scope compares analog sine, digital clock, and PWM duty cycles.',
  },
  'i2c-bus': {
    id: 'i2c-bus',
    title: 'I2C serial bus',
    category: 'Hardware & architecture',
    designator: 'U45',
    summary: 'Shared SDA and SCL lines frame START, 7-bit device address, ACK, data byte, and STOP.',
  },
  'cpu-pipeline': {
    id: 'cpu-pipeline',
    title: '5-stage RISC pipeline',
    category: 'Hardware & architecture',
    designator: 'U46',
    summary: 'Instructions overlap across IF, ID, EX, MEM, and WB with EX-to-EX forwarding.',
  },
  'cache-hit': {
    id: 'cache-hit',
    title: 'CPU cache lookup',
    category: 'Hardware & architecture',
    designator: 'U47',
    summary: 'Address splits into tag, index, and offset to resolve a fast hit or RAM fill on miss.',
  },
  'von-neumann': {
    id: 'von-neumann',
    title: 'Von Neumann cycle',
    category: 'Hardware & architecture',
    designator: 'U48',
    summary: 'Fetch, decode, and execute share one address and data bus to unified memory.',
  },
  'alu-adder': {
    id: 'alu-adder',
    title: '4-bit ripple-carry ALU',
    category: 'Hardware & architecture',
    designator: 'U49',
    summary: 'Four full adders propagate carry bits from LSB to MSB to compute 0101 + 0011 = 1000.',
  },

  // Algorithms & systems
  sorting: {
    id: 'sorting',
    title: 'In-place sorting pass',
    category: 'Algorithms & systems',
    designator: 'U50',
    summary: 'Comparison probes swap out-of-order elements and lock sorted positions in place.',
  },
  'graph-traversal': {
    id: 'graph-traversal',
    title: 'Breadth-first search',
    category: 'Algorithms & systems',
    designator: 'U51',
    summary: 'FIFO frontier expands layer by layer to discover the shortest unweighted path.',
  },
  'game-loop': {
    id: 'game-loop',
    title: 'Fixed-timestep game loop',
    category: 'Algorithms & systems',
    designator: 'U52',
    summary: 'Each 16.6 ms tick polls input, updates physics, renders off-screen, and swaps buffers.',
  },
  'blockchain-chain': {
    id: 'blockchain-chain',
    title: 'Hash-linked blockchain',
    category: 'Algorithms & systems',
    designator: 'U53',
    summary: 'Tampering with a past block mutates its hash and breaks every downstream link.',
  },
  'mobile-lifecycle': {
    id: 'mobile-lifecycle',
    title: 'Mobile app lifecycle',
    category: 'Algorithms & systems',
    designator: 'U54',
    summary: 'App transitions through active, inactive, background persistence, suspend, and resume.',
  },
  qubit: {
    id: 'qubit',
    title: 'Qubit Bloch sphere',
    category: 'Algorithms & systems',
    designator: 'U55',
    summary: 'Quantum gates rotate a state vector into superposition and phase before measurement collapse.',
  },
}

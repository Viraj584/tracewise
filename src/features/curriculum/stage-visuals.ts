import type { Stage, VisualId } from '@/content/schema'

/**
 * Picks the animated explainer that matches the stage being read.
 * The subject's own visual is the fallback, so nothing ever becomes unrelated:
 * a rule only wins when the stage text clearly names that idea.
 */
const RULES: readonly [RegExp, VisualId][] = [
  [/\b(ownership|borrow(ing|er)?|lifetime)\b/, 'ownership-borrow'],
  [/\b(compiler|compilation|compile|linker|linking|assembler|toolchain|ahead-of-time|aot)\b/, 'compile-pipeline'],
  [/\b(event loop|non-blocking|callbacks?|promises?|async|await)\b/, 'event-loop'],
  [/\b(garbage collect\w*|reference count\w*|finali[sz]ers?|memory management)\b/, 'garbage-collector'],
  [/\b(dom|cssom|render tree|browser rendering|css|component tree|virtual dom|layout|paint|compositor|html parsing)\b/, 'dom-render'],
  [/\b(http|https|request|response|web server|rest api|fetch|cookies?|cors|tls)\b/, 'http-lifecycle'],
  [/\b(database|sql|b-?tree|transactions?|query planner)\b/, 'database-btree'],
  [/\b(git|commits?|branch(es|ing)?|merge|rebase)\b/, 'git-graph'],
  [/\b(filesystem|file system|inodes?|mount|directory|path)\b/, 'filesystem-tree'],
  [/\b(threads?|threading|concurren\w*|mutex(es)?|spinlock|deadlock|lock-free|atomic|goroutines?|waitgroup|actors?)\b/, 'concurrency-threads'],
  [/\b(bytecode|virtual machine|jvm|jit|interpreter)\b/, 'vm-bytecode'],
  [/\b(type system|type checker|type checking|generics?|traits?|type inference|typeclass)\b/, 'type-checker'],
  [/\b(recursion|recursive|call stack|tail call|stack frame)\b/, 'recursion-stack'],
  [/\b(heap|allocat\w*|pointers?|memory layout|memory model|use-after-free|dangling)\b/, 'memory-stack-heap'],
  [/\b(functional programming|monads?|higher-order|immutab\w*|pure function)\b/, 'functional-pipeline'],
  [/\b(shell|bash|zsh|pipes?|command line)\b/, 'shell-pipes'],
  [/\b(processes|process|scheduler|scheduling|kernel|operating system|syscalls?|system call|context switch)\b/, 'process-scheduler'],
  [/\b(container|docker|image layer|namespaces?)\b/, 'container-layers'],
  [/\b(kubernetes|k8s|pods?)\b/, 'kubernetes-pods'],
  [/\b(ci|cd pipeline|continuous integration|test suite)\b/, 'ci-pipeline'],
  [/\b(load balanc\w*|replicas?|horizontal scal\w*)\b/, 'load-balancer'],
  [/\b(message queue|kafka|rabbitmq|event stream\w*)\b/, 'message-queue'],
  [/\b(packets?|tcp|udp|ip|dns|routing|ethernet|sockets?)\b/, 'packet-journey'],
  [/\b(neural|deep learning|transformers?|llms?)\b/, 'neural-net'],
  [/\b(gradients?|loss function|model training)\b/, 'gradient-descent'],
  [/\b(quantum|qubits?)\b/, 'qubit'],
  [/\b(embedded|microcontrollers?|i2c|spi|sensors?)\b/, 'i2c-bus'],
  [/\b(logic gates?|boolean|combinational|flip-flops?|adders?)\b/, 'logic-gates'],
  [/\b(cpu|instruction pipeline|microarchitecture|assembly language)\b/, 'cpu-pipeline'],
  [/\b(cpu cache|cache lines?|cache miss\w*|cache hits?|latency|throughput|performance)\b/, 'cache-hit'],
  [/\b(game loop|game engine|physics step|frame budget)\b/, 'game-loop'],
]

const textOf = (stage: Stage) =>
  [stage.title, stage.goal, ...stage.lessons.flatMap((l) => [l.title, l.summary, ...l.topics])]
    .join(' ')
    .toLowerCase()

export function visualForText(fallback: VisualId, text: string): VisualId {
  const lower = text.toLowerCase()
  for (const [rule, visual] of RULES) if (rule.test(lower)) return visual
  return fallback
}

export function visualForStage(fallback: VisualId, stage: Stage): VisualId {
  return visualForText(fallback, textOf(stage))
}

/** A roadmap node has no lesson list, but its title, summary and topics are enough to pick a matching explainer. */
export function visualForNode(
  fallback: VisualId,
  node: { title: string; summary: string; topics: string[] },
): VisualId {
  return visualForText(fallback, [node.title, node.summary, ...node.topics].join(' '))
}

import React from 'react'
import type { VisualId } from '@/content/schema'
import type { VisualProps } from './types'

export const visuals: Record<
  VisualId,
  React.LazyExoticComponent<React.ComponentType<VisualProps>>
> = {
  // languages & runtimes
  'compile-pipeline': React.lazy(() => import('./compile-pipeline')),
  'memory-stack-heap': React.lazy(() => import('./memory-stack-heap')),
  'event-loop': React.lazy(() => import('./event-loop')),
  'garbage-collector': React.lazy(() => import('./garbage-collector')),
  'ownership-borrow': React.lazy(() => import('./ownership-borrow')),
  'concurrency-threads': React.lazy(() => import('./concurrency-threads')),
  'vm-bytecode': React.lazy(() => import('./vm-bytecode')),
  'type-checker': React.lazy(() => import('./type-checker')),
  'recursion-stack': React.lazy(() => import('./recursion-stack')),
  'functional-pipeline': React.lazy(() => import('./functional-pipeline')),

  // linux & git
  'linux-boot': React.lazy(() => import('./linux-boot')),
  'filesystem-tree': React.lazy(() => import('./filesystem-tree')),
  'process-scheduler': React.lazy(() => import('./process-scheduler')),
  'shell-pipes': React.lazy(() => import('./shell-pipes')),
  'permissions-bits': React.lazy(() => import('./permissions-bits')),
  'git-graph': React.lazy(() => import('./git-graph')),
  'git-three-trees': React.lazy(() => import('./git-three-trees')),
  'git-rebase': React.lazy(() => import('./git-rebase')),

  // web & backend
  'dom-render': React.lazy(() => import('./dom-render')),
  'http-lifecycle': React.lazy(() => import('./http-lifecycle')),
  'rest-vs-graphql': React.lazy(() => import('./rest-vs-graphql')),
  'database-btree': React.lazy(() => import('./database-btree')),
  'sql-join': React.lazy(() => import('./sql-join')),
  'cache-layers': React.lazy(() => import('./cache-layers')),
  'load-balancer': React.lazy(() => import('./load-balancer')),
  'message-queue': React.lazy(() => import('./message-queue')),

  // data & ai
  'neural-net': React.lazy(() => import('./neural-net')),
  'gradient-descent': React.lazy(() => import('./gradient-descent')),
  'data-pipeline': React.lazy(() => import('./data-pipeline')),
  clustering: React.lazy(() => import('./clustering')),
  attention: React.lazy(() => import('./attention')),

  // security & networks
  'tls-handshake': React.lazy(() => import('./tls-handshake')),
  'packet-journey': React.lazy(() => import('./packet-journey')),
  'hash-function': React.lazy(() => import('./hash-function')),
  'attack-chain': React.lazy(() => import('./attack-chain')),
  'firewall-rules': React.lazy(() => import('./firewall-rules')),

  // devops & cloud
  'container-layers': React.lazy(() => import('./container-layers')),
  'ci-pipeline': React.lazy(() => import('./ci-pipeline')),
  'kubernetes-pods': React.lazy(() => import('./kubernetes-pods')),
  'cloud-regions': React.lazy(() => import('./cloud-regions')),

  // hardware & architecture
  'logic-gates': React.lazy(() => import('./logic-gates')),
  'binary-counter': React.lazy(() => import('./binary-counter')),
  'breadboard-blink': React.lazy(() => import('./breadboard-blink')),
  oscilloscope: React.lazy(() => import('./oscilloscope')),
  'i2c-bus': React.lazy(() => import('./i2c-bus')),
  'cpu-pipeline': React.lazy(() => import('./cpu-pipeline')),
  'cache-hit': React.lazy(() => import('./cache-hit')),
  'von-neumann': React.lazy(() => import('./von-neumann')),
  'alu-adder': React.lazy(() => import('./alu-adder')),

  // algorithms & misc
  sorting: React.lazy(() => import('./sorting')),
  'graph-traversal': React.lazy(() => import('./graph-traversal')),
  'game-loop': React.lazy(() => import('./game-loop')),
  'blockchain-chain': React.lazy(() => import('./blockchain-chain')),
  'mobile-lifecycle': React.lazy(() => import('./mobile-lifecycle')),
  qubit: React.lazy(() => import('./qubit')),
}

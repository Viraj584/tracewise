#!/usr/bin/env bash
cd "$(dirname "$0")/.."
AGY=~/.local/bin/agy
common="You are a coworker on the Tracewise project in this directory. Read AGENTS.md and tasks/algos-brief.md including the Deepening pass section at the end, then src/content/algorithms/binary-search.json (the quality bar). No installs, no git writes, no generator scripts. Do not stop to ask questions."
$AGY -p "$common Task id algo-deep-1. Your ids: aho-corasick bfs bipartite-check bitmask-dp coin-change convex-hull counting-sort cycle-detection dfs digit-dp dijkstra dynamic-array edit-distance fast-power fenwick-tree" --sandbox --effort high > tasks/logs/algo-deep-1.log 2>&1 &
$AGY -p "$common Task id algo-deep-2. Your ids: fibonacci-dp gcd heap-sort kadane knapsack-01 lca-binary-lifting lcs linked-list lis manacher matrix-chain matrix-exponentiation merge-sort modular-inverse queue-deque" --sandbox --effort high > tasks/logs/algo-deep-2.log 2>&1 &
$AGY -p "$common Task id algo-deep-3. Your ids: quick-sort radix-sort segment-tree shell-sort sieve sparse-table sqrt-decomposition stack suffix-array topological-sort tree-dp trie union-find" --sandbox --effort high > tasks/logs/algo-deep-3.log 2>&1 &
wait
echo "deepen done $(date +%T)"

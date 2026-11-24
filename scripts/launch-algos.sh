#!/usr/bin/env bash
cd "$(dirname "$0")/.."
AGY=~/.local/bin/agy
common="You are a coworker on the Tracewise project in this directory. Read AGENTS.md and tasks/algos-brief.md, then src/content/algorithms/binary-search.json (the quality bar) and the AlgoDetail type at the end of src/content/schema.ts. Work algorithm by algorithm and run the gate after each one. No installs, no git writes, no generator scripts. Do not stop to ask questions."
$AGY -p "$common Task id algo-a. Your ids: linear-search binary-search-answer two-pointers sliding-window prefix-sums ternary-search bubble-sort selection-sort insertion-sort merge-sort quick-sort heap-sort counting-sort radix-sort shell-sort dynamic-array linked-list stack queue-deque" --sandbox --effort high > tasks/logs/algo-a.log 2>&1 &
$AGY -p "$common Task id algo-b. Your ids: hash-table binary-heap monotonic-stack lru-cache tree-traversal bst avl-tree red-black-tree trie union-find fenwick-tree segment-tree lca-binary-lifting bfs dfs bipartite-check cycle-detection topological-sort dijkstra" --sandbox --effort high > tasks/logs/algo-b.log 2>&1 &
$AGY -p "$common Task id algo-c. Your ids: bellman-ford floyd-warshall a-star kruskal prim scc bridges-articulation max-flow fibonacci-dp kadane coin-change knapsack-01 lis lcs edit-distance matrix-chain bitmask-dp tree-dp digit-dp" --sandbox --effort high > tasks/logs/algo-c.log 2>&1 &
$AGY -p "$common Task id algo-d. Your ids: interval-scheduling huffman-coding subsets-permutations n-queens sudoku-solver rabin-karp kmp z-function manacher aho-corasick suffix-array gcd sieve fast-power modular-inverse matrix-exponentiation sparse-table sqrt-decomposition convex-hull" --sandbox --effort high > tasks/logs/algo-d.log 2>&1 &
wait
echo "algos done $(date +%T)"

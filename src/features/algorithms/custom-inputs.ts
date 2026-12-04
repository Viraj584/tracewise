import type { TraceInput } from './trace'

export interface AlgoInputConfig {
  defaultArray: number[]
  defaultTarget?: number
  minLen?: number
  maxLen?: number
  minVal?: number
  maxVal?: number
  /** Automatically sort custom inputs (e.g. Binary Search, Two Pointers). */
  mustSort?: boolean
  /** Helpful preset buttons tailored to this algorithm family. */
  presets: { label: string; input: TraceInput }[]
}

const SORT_PRESETS: AlgoInputConfig['presets'] = [
  { label: 'Default', input: { array: [6, 3, 8, 2, 7, 1, 5, 4] } },
  { label: 'Sorted', input: { array: [1, 2, 3, 4, 5, 6, 7, 8] } },
  { label: 'Reversed', input: { array: [8, 7, 6, 5, 4, 3, 2, 1] } },
  { label: 'Duplicates', input: { array: [4, 2, 4, 1, 4, 2, 5, 1] } },
]

export const ALGO_INPUT_CONFIG: Record<string, AlgoInputConfig> = {
  'bubble-sort': {
    defaultArray: [5, 2, 7, 1, 4, 6],
    minLen: 3,
    maxLen: 9,
    minVal: 1,
    maxVal: 99,
    presets: [
      { label: 'Default', input: { array: [5, 2, 7, 1, 4, 6] } },
      { label: 'Sorted (best)', input: { array: [1, 2, 3, 4, 5, 6] } },
      { label: 'Reversed (worst)', input: { array: [6, 5, 4, 3, 2, 1] } },
      { label: 'Duplicates', input: { array: [4, 2, 4, 1, 2, 4] } },
    ],
  },
  'insertion-sort': {
    defaultArray: [5, 2, 9, 1, 6, 3, 8],
    minLen: 3,
    maxLen: 10,
    minVal: 1,
    maxVal: 99,
    presets: [
      { label: 'Default', input: { array: [5, 2, 9, 1, 6, 3, 8] } },
      { label: 'Nearly sorted', input: { array: [1, 2, 4, 3, 5, 7, 6] } },
      { label: 'Reversed', input: { array: [7, 6, 5, 4, 3, 2, 1] } },
      { label: 'Duplicates', input: { array: [5, 2, 5, 1, 2, 5, 3] } },
    ],
  },
  'selection-sort': {
    defaultArray: [7, 3, 9, 2, 6, 4, 1],
    minLen: 3,
    maxLen: 10,
    minVal: 1,
    maxVal: 99,
    presets: [
      { label: 'Default', input: { array: [7, 3, 9, 2, 6, 4, 1] } },
      { label: 'Sorted', input: { array: [1, 2, 3, 4, 5, 6, 7] } },
      { label: 'Reversed', input: { array: [7, 6, 5, 4, 3, 2, 1] } },
      { label: 'Duplicates', input: { array: [4, 2, 4, 1, 4, 2, 1] } },
    ],
  },
  'merge-sort': {
    defaultArray: [6, 2, 8, 3, 7, 1, 5, 4],
    minLen: 3,
    maxLen: 10,
    minVal: 1,
    maxVal: 99,
    presets: [
      { label: 'Default', input: { array: [6, 2, 8, 3, 7, 1, 5, 4] } },
      { label: 'Sorted', input: { array: [1, 2, 3, 4, 5, 6, 7, 8] } },
      { label: 'Reversed', input: { array: [8, 7, 6, 5, 4, 3, 2, 1] } },
      { label: 'Duplicates', input: { array: [4, 2, 4, 1, 4, 2, 5, 1] } },
    ],
  },
  'quick-sort': {
    defaultArray: [6, 3, 8, 2, 7, 1, 5, 4],
    minLen: 3,
    maxLen: 10,
    minVal: 1,
    maxVal: 99,
    presets: SORT_PRESETS,
  },
  'heap-sort': {
    defaultArray: [4, 7, 2, 9, 1, 6, 5],
    minLen: 3,
    maxLen: 9,
    minVal: 1,
    maxVal: 99,
    presets: [
      { label: 'Default', input: { array: [4, 7, 2, 9, 1, 6, 5] } },
      { label: 'Sorted', input: { array: [1, 2, 3, 4, 5, 6, 7] } },
      { label: 'Reversed', input: { array: [9, 8, 7, 5, 4, 2, 1] } },
      { label: 'Duplicates', input: { array: [5, 3, 5, 1, 3, 5, 2] } },
    ],
  },
  'shell-sort': {
    defaultArray: [8, 5, 3, 9, 2, 6, 1, 4],
    minLen: 3,
    maxLen: 10,
    minVal: 1,
    maxVal: 99,
    presets: [
      { label: 'Default', input: { array: [8, 5, 3, 9, 2, 6, 1, 4] } },
      { label: 'Sorted', input: { array: [1, 2, 3, 4, 5, 6, 7, 8] } },
      { label: 'Reversed', input: { array: [8, 7, 6, 5, 4, 3, 2, 1] } },
      { label: 'Duplicates', input: { array: [4, 2, 4, 1, 4, 2, 5, 1] } },
    ],
  },
  'counting-sort': {
    defaultArray: [4, 2, 2, 5, 1, 4, 0, 2],
    minLen: 3,
    maxLen: 10,
    minVal: 0,
    maxVal: 8,
    presets: [
      { label: 'Default', input: { array: [4, 2, 2, 5, 1, 4, 0, 2] } },
      { label: 'All same', input: { array: [3, 3, 3, 3, 3, 3] } },
      { label: 'Wide range', input: { array: [7, 0, 6, 1, 5, 2, 4, 3] } },
    ],
  },
  'radix-sort': {
    defaultArray: [42, 17, 32, 5, 27, 12, 45],
    minLen: 3,
    maxLen: 9,
    minVal: 0,
    maxVal: 99,
    presets: [
      { label: 'Default', input: { array: [42, 17, 32, 5, 27, 12, 45] } },
      { label: 'Reversed', input: { array: [94, 83, 72, 61, 50, 49, 12] } },
      { label: 'Same tens', input: { array: [29, 21, 27, 23, 25, 20, 28] } },
    ],
  },
  'binary-search': {
    defaultArray: [2, 5, 8, 12, 16, 23, 38, 56, 72, 91],
    defaultTarget: 23,
    minLen: 3,
    maxLen: 12,
    minVal: -99,
    maxVal: 999,
    mustSort: true,
    presets: [
      { label: 'Default (found)', input: { array: [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], target: 23 } },
      { label: 'Missing target', input: { array: [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], target: 40 } },
      { label: 'First item', input: { array: [3, 9, 14, 27, 35, 48, 60, 82], target: 3 } },
      { label: 'Last item', input: { array: [3, 9, 14, 27, 35, 48, 60, 82], target: 82 } },
    ],
  },
  'linear-search': {
    defaultArray: [14, 7, 29, 3, 19, 42, 8, 11],
    defaultTarget: 19,
    minLen: 3,
    maxLen: 12,
    minVal: -99,
    maxVal: 999,
    presets: [
      { label: 'Default (middle)', input: { array: [14, 7, 29, 3, 19, 42, 8, 11], target: 19 } },
      { label: 'First item (best)', input: { array: [14, 7, 29, 3, 19, 42, 8, 11], target: 14 } },
      { label: 'Missing (worst)', input: { array: [14, 7, 29, 3, 19, 42, 8, 11], target: 99 } },
    ],
  },
  'two-pointers': {
    defaultArray: [2, 4, 7, 11, 15, 18, 22, 27],
    defaultTarget: 25,
    minLen: 3,
    maxLen: 10,
    minVal: -50,
    maxVal: 100,
    mustSort: true,
    presets: [
      { label: 'Default (pair 7+18)', input: { array: [2, 4, 7, 11, 15, 18, 22, 27], target: 25 } },
      { label: 'Outer ends', input: { array: [1, 5, 9, 12, 16, 20], target: 21 } },
      { label: 'No pair', input: { array: [2, 4, 7, 11, 15, 18], target: 40 } },
    ],
  },
  'sliding-window': {
    defaultArray: [2, 3, 1, 4, 3, 2, 6, 5],
    defaultTarget: 11,
    minLen: 3,
    maxLen: 10,
    minVal: 1,
    maxVal: 50,
    presets: [
      { label: 'Default (sum ≥ 11)', input: { array: [2, 3, 1, 4, 3, 2, 6, 5], target: 11 } },
      { label: 'Single spike', input: { array: [1, 2, 1, 12, 2, 1, 3], target: 10 } },
      { label: 'Tight budget', input: { array: [3, 4, 2, 5, 1, 4, 3], target: 7 } },
    ],
  },
  kadane: {
    defaultArray: [-2, 1, -3, 4, -1, 2, 1, -5, 4],
    minLen: 3,
    maxLen: 10,
    minVal: -50,
    maxVal: 50,
    presets: [
      { label: 'Default', input: { array: [-2, 1, -3, 4, -1, 2, 1, -5, 4] } },
      { label: 'All negative', input: { array: [-8, -3, -6, -2, -5, -4] } },
      { label: 'Two peaks', input: { array: [5, 4, -10, 6, 5, -2, 4] } },
    ],
  },
  'prefix-sums': {
    defaultArray: [3, 1, 4, 2, 5, 2, 6],
    minLen: 6,
    maxLen: 9,
    minVal: -20,
    maxVal: 50,
    presets: [
      { label: 'Default', input: { array: [3, 1, 4, 2, 5, 2, 6] } },
      { label: 'With negatives', input: { array: [4, -2, 5, -3, 6, -1, 2] } },
      { label: 'Ascending', input: { array: [1, 2, 3, 4, 5, 6, 7] } },
    ],
  },
  'monotonic-stack': {
    defaultArray: [4, 7, 2, 5, 9, 1, 6],
    minLen: 3,
    maxLen: 9,
    minVal: 1,
    maxVal: 99,
    presets: [
      { label: 'Default', input: { array: [4, 7, 2, 5, 9, 1, 6] } },
      { label: 'Strictly descending', input: { array: [9, 8, 7, 5, 4, 2, 1] } },
      { label: 'Big spike at end', input: { array: [6, 5, 4, 3, 2, 1, 9] } },
    ],
  },
  lis: {
    defaultArray: [5, 8, 3, 4, 7, 5, 6, 2, 9],
    minLen: 4,
    maxLen: 10,
    minVal: 1,
    maxVal: 99,
    presets: [
      { label: 'Default', input: { array: [5, 8, 3, 4, 7, 5, 6, 2, 9] } },
      { label: 'Sorted', input: { array: [1, 2, 3, 4, 5, 6, 7] } },
      { label: 'Reversed', input: { array: [9, 8, 7, 6, 5, 4, 3] } },
    ],
  },
}

export function sanitizeArray(raw: number[] | undefined, fallback: number[], cfg: AlgoInputConfig): number[] {
  if (!raw || raw.length === 0) return [...fallback]
  const minVal = cfg.minVal ?? -99
  const maxVal = cfg.maxVal ?? 99
  const minLen = cfg.minLen ?? 3
  const maxLen = cfg.maxLen ?? 10
  const cleaned = raw
    .filter((n) => Number.isFinite(n))
    .map((n) => Math.max(minVal, Math.min(maxVal, Math.round(n))))
    .slice(0, maxLen)
  if (cleaned.length < minLen) return [...fallback]
  return cfg.mustSort ? cleaned.sort((a, b) => a - b) : cleaned
}

export function makeRandomArray(cfg: AlgoInputConfig): number[] {
  const len = Math.min(cfg.maxLen ?? 8, Math.max(cfg.minLen ?? 5, cfg.defaultArray.length))
  const lo = Math.max(cfg.minVal ?? 1, cfg.minVal !== undefined && cfg.minVal < 0 ? -9 : 1)
  const hi = Math.min(cfg.maxVal ?? 20, cfg.maxVal !== undefined && cfg.maxVal <= 10 ? cfg.maxVal : 25)
  const arr = Array.from({ length: len }, () => lo + Math.floor(Math.random() * (hi - lo + 1)))
  return cfg.mustSort ? arr.sort((a, b) => a - b) : arr
}

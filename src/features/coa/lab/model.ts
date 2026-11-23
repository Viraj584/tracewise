export type Inputs = Record<string, string>
export type State = Record<string, string | number>
export interface Step { action: string; state: State }
export interface Field { key: string; label: string; initial: string; options?: string[] }
export interface Lab {
  id: string
  title: string
  description: string
  fields: Field[]
  run: (inputs: Inputs) => Step[]
}
export function field(key: string, label: string, initial: string, options?: string[]): Field {
  return { key, label, initial, options }
}
export function step(action: string, state: State): Step { return { action, state } }
export function requireValue(test: boolean, message: string): asserts test {
  if (!test) throw new Error(message)
}
export function integer(raw: string, min: number, max: number, label: string) {
  const n = Number(raw)
  requireValue(/^[+-]?\d+$/.test(raw.trim()) && Number.isSafeInteger(n) && n >= min && n <= max, `Enter ${label} as an integer from ${min} to ${max}.`)
  return n
}
export function bits(n: number, width: number) {
  return (((n % 2 ** width) + 2 ** width) % 2 ** width).toString(2).padStart(width, '0')
}
export const widthField = field('width', 'Word size (bits)', '4', ['4', '5', '8', '12', '16'])

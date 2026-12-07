import { CORE_STACK_BLUEPRINTS } from './stacks-core'
import {
  COMPATIBILITY_RULES,
  LAYER_CONCEPTS,
  STACK_CATEGORIES,
  STACK_LEARNING_STAGES,
  SYSTEMS_STACK_BLUEPRINTS,
} from './stacks-systems'
import type { StackBlueprint, StackCategoryId } from './stacks.types'

export * from './stacks.types'
export { COMPATIBILITY_RULES, LAYER_CONCEPTS, STACK_CATEGORIES, STACK_LEARNING_STAGES }

export const STACK_BLUEPRINTS: StackBlueprint[] = [
  ...CORE_STACK_BLUEPRINTS,
  ...SYSTEMS_STACK_BLUEPRINTS,
]

export const STACK_BY_ID: Record<string, StackBlueprint> = Object.fromEntries(
  STACK_BLUEPRINTS.map((stack) => [stack.id, stack]),
)

export function getStackById(id: string | null | undefined): StackBlueprint | undefined {
  if (!id) return undefined
  return STACK_BY_ID[id]
}

export function getStacksByCategory(category: StackCategoryId): StackBlueprint[] {
  return STACK_BLUEPRINTS.filter((s) => s.category === category)
}

import questions from './practice.json'
import type { Chapter } from './types'
import { chapter as machineMap } from './machine/machine-map'
import { chapter as machineElectrical } from './machine/machine-electrical'
import { chapter as machineCpu } from './machine/machine-cpu'
import { chapter as machineMemory } from './machine/machine-memory'
import { chapter as machineStorage } from './machine/machine-storage'
import { chapter as machineIo } from './machine/machine-io'
import { chapter as machineGpu } from './machine/machine-gpu'
import { chapter as machineSoftware } from './machine/machine-software'
import { chapter as machineRuntime } from './machine/machine-runtime'
import { chapter as machineJourneys } from './machine/machine-journeys'

// The working-machine path is the whole curriculum: electricity → logic → CPU →
// memory → storage → I/O → GPU → OS → runtime → end-to-end journeys.
export const chapters: Chapter[] = [
  machineMap,
  machineElectrical,
  machineCpu,
  machineMemory,
  machineStorage,
  machineIo,
  machineGpu,
  machineSoftware,
  machineRuntime,
  machineJourneys,
].map((c) => ({ ...c, part: 'machine' as const }))
export const coaMeta = { lessons: chapters.reduce((total, c) => total + c.sections.length, 0) }
export const numericals:Record<string,string[][]>=questions
export const references:Record<string,[string,string][]> = {
  cache:[['AMD Ryzen 9 7950X specifications','https://www.amd.com/en/products/processors/desktops/ryzen/7000-series/amd-ryzen-9-7950x.html']],
  pipeline:[['Intel’s overview of speculative execution side channels','https://www.intel.com/content/www/us/en/developer/articles/technical/software-security-guidance/technical-documentation/analysis-speculative-execution-side-channels.html']],
  'risc-v':[['RISC-V vector extension specification','https://docs.riscv.org/reference/isa/unpriv/v-st-ext']],
}

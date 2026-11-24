import { fundamentals, alu } from './fundamentals'
import { memory, processor } from './systems'
import { io, parallel } from './concurrency'
import { beyond } from './beyond'
import questions from './practice.json'
import type { Chapter } from './types'
const ORDER=['machine-map','machine-cpu','machine-memory','machine-storage','machine-gpu','machine-io','machine-software','machine-journeys']
const rank=(id:string)=>{const i=ORDER.indexOf(id);return i<0?99:i}
let machineMods:Record<string,{chapter:Chapter}>={}
// try: Vite replaces the glob at build time; plain Node (tsx checks) has no import.meta.glob
try{machineMods=import.meta.glob<{chapter:Chapter}>('./machine/*.ts',{eager:true})}catch{/* outside Vite */}
const machine=Object.values(machineMods).map(m=>m.chapter).filter(Boolean)
  .sort((a,b)=>rank(a.id)-rank(b.id))
export const chapters:Chapter[]=[fundamentals,alu,processor,memory,io,parallel,beyond,...machine.map(c=>({...c,part:'machine' as const}))]
export const coaMeta={lessons:chapters.reduce((total,c)=>total+c.sections.length,0)}
export const numericals:Record<string,string[][]>=questions
export const references:Record<string,[string,string][]> = {
  cache:[['AMD Ryzen 9 7950X specifications','https://www.amd.com/en/products/processors/desktops/ryzen/7000-series/amd-ryzen-9-7950x.html']],
  pipeline:[['Intel’s overview of speculative execution side channels','https://www.intel.com/content/www/us/en/developer/articles/technical/software-security-guidance/technical-documentation/analysis-speculative-execution-side-channels.html']],
  'risc-v':[['RISC-V vector extension specification','https://docs.riscv.org/reference/isa/unpriv/v-st-ext']],
}

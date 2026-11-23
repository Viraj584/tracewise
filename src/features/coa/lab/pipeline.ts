import { field, requireValue, step } from './model'
import type { Lab } from './model'

interface Instruction { name:string; op:string; dest:string; sources:string[] }
function parseProgram(raw:string):Instruction[] {
  const lines=raw.trim().toUpperCase().split(/[;\n]+/).map(s=>s.trim())
  requireValue(lines.length<=32,'Enter up to 32 instructions.')
  return lines.map((name,i)=>{
    const [op,...args]=name.split(/[ ,]+/)
    const valid=({ADD:3,SUB:3,LD:2,BR:1,NOP:0} as Record<string,number>)[op]
    requireValue(args.length===valid && args.every(r=>/^R(?:[0-9]|1[0-5])$/.test(r)),`Check instruction ${i+1}. Use ADD/SUB Rd Ra Rb, LD Rd Ra, BR Ra or NOP.`)
    const writes=['ADD','SUB','LD'].includes(op)
    return {name:`I${i+1} ${name}`,op,dest:writes?args[0]:'',sources:writes?args.slice(1):args}
  })
}
export const pipeline:Lab={
  id:'pipeline',title:'Five-stage pipeline',description:'Separate instruction and data ports, single issue, and register write before read in WB. BR resolves in EX and skips the next two instructions when taken. Separate instructions with semicolons. LD reads through its address register.',
  fields:[field('program','Instructions','LD R1 R2; ADD R3 R1 R4; BR R3; ADD R5 R6 R7; NOP; SUB R8 R3 R2'),field('forward','Forwarding','On',['On','Off']),field('branch','Branch outcome','Taken',['Taken','Fall through'])],
  run({program,forward,branch}) {
    const code=parseProgram(program)
    let pc=0
    let pipe:(number|null)[]=[pc++,null,null,null,null]
    const steps=[]
    let event='Fetch the first instruction'
    while(pipe.some(slot=>slot!==null)) {
      const [fi,id,ex,mem]=pipe
      steps.push(step(`Cycle ${steps.length+1}: ${event}`,Object.fromEntries(['IF','ID','EX','MEM','WB'].map((stage,i)=>[stage,pipe[i]===null?'—':code[pipe[i]!].name]))))
      const taken=ex!==null && code[ex].op==='BR' && branch==='Taken'
      const hazard=id!==null && [ex,mem].some((idx,i)=>idx!==null && code[id].sources.includes(code[idx].dest) && (forward==='Off' || (i===0 && code[idx].op==='LD')))
      if(taken) pc=ex+3
      const fetch=()=>pc<code.length?pc++:null
      if(taken) { pipe=[fetch(),null,null,ex,mem]; event='Flush younger instructions and fetch the target' }
      else if(hazard) { pipe=[fi,id,null,ex,mem]; event='Hold IF and ID; inject an EX bubble' }
      else { pipe=[fetch(),fi,id,ex,mem]; event='Advance occupied stages' }
    }
    return steps
  },
}

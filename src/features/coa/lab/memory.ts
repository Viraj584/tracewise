import { bits, field, integer, requireValue, step } from './model'
import type { Lab, Step } from './model'

function addresses(raw: string, max = 65535) {
  const items = raw.trim().split(/[\s,]+/)
  requireValue(items.length<=64 && items.every(x=>/^(?:0x[\da-f]+|\d+)$/i.test(x) && Number(x)<=max), `Enter 1–64 decimal or 0x-prefixed addresses between 0 and ${max}.`)
  return items.map(Number)
}
export const cache: Lab = {
  id:'cache', title:'Cache mapping',description:'Each read addresses one byte in a 16-bit address space. The cache starts empty. Watch the replacement order within each set.',
  fields:[field('trace','Byte addresses','0 4 0 16 0 4'),field('mapping','Mapping','Direct',['Direct','Fully associative','Set-associative']),field('policy','Replacement','LRU',['LRU','FIFO']),field('lines','Cache lines','4',['2','4','8','16']),field('ways','Ways per set','2',['2','4','8']),field('block','Bytes per line','4',['1','2','4','8','16'])],
  run({trace,mapping,policy,lines,ways,block}) {
    const waysPerSet = mapping==='Direct' ? 1 : mapping==='Fully associative' ? +lines : +ways
    requireValue(waysPerSet<=+lines,'Choose at least as many cache lines as ways.')
    const sets = Array.from({length:+lines/waysPerSet},()=>[] as number[])
    const indexBits=Math.log2(sets.length), offsetBits=Math.log2(+block)
    let hits=0
    const steps=[step('Invalidate all lines', {Sets:sets.length, Ways:waysPerSet, 'Tag / index / offset bits':`${16-indexBits-offsetBits} / ${indexBits} / ${offsetBits}`})]
    for (const [i,address] of addresses(trace).entries()) {
      const line=Math.floor(address/+block), index=line%sets.length, tag=Math.floor(line/sets.length)
      const set=sets[index], pos=set.indexOf(tag), hit=pos>=0
      let evicted: number | undefined
      if (hit) {
        hits++
        if (policy==='LRU') set.push(...set.splice(pos,1))
      } else {
        if (set.length===waysPerSet) evicted=set.shift()
        set.push(tag)
      }
      steps.push(step(`Read ${address}: ${hit?'hit':'miss'}`,{Address:bits(address,16), Tag:bits(tag,16-indexBits-offsetBits), Index:indexBits?bits(index,indexBits):'—', Offset:offsetBits?bits(address%+block,offsetBits):'—', Set:index, 'Tags, oldest first':set.join(', '), 'Evicted tag':evicted??'—', Hits:hits, Misses:i+1-hits, 'Hit ratio':`${hits}/${i+1}`}))
    }
    return steps
  },
}
export const paging: Lab = {
  id:'paging',title:'Paging and the TLB',description:'Translate a stream of virtual byte addresses in one address space. Resident pages and the TLB start empty. Frames use FIFO replacement and the TLB uses LRU.',
  fields:[field('trace','Virtual addresses','0 1 16 32 0 48 16'),field('size','Bytes per page','16',['4','16','256','4096']),field('frames','Physical frames','3'),field('capacity','TLB entries','2')],
  run({trace,size,frames,capacity}) {
    const frameCount=integer(frames,1,16,'physical frames'), tlbSize=integer(capacity,1,16,'TLB entries')
    const resident: number[]=[], tlb: number[]=[]
    let next=0, faults=0
    const steps=[step('Start with empty mappings',{Frames:frameCount,'Page size':size})]
    for (const address of addresses(trace)) {
      const page=Math.floor(address/+size), offset=address%+size, pos=tlb.indexOf(page)
      let frame=resident.indexOf(page), action='TLB hit'
      if (pos>=0) tlb.splice(pos,1)
      else if (frame>=0) action='TLB miss, page-table hit'
      else {
        faults++
        frame=next
        const old=resident[frame], stale=tlb.indexOf(old)
        if (stale>=0) tlb.splice(stale,1)
        resident[frame]=page
        next=(next+1)%frameCount
        action=old===undefined ? 'Page fault, fill free frame' : `Page fault, evict page ${old}`
      }
      tlb.push(page)
      if (tlb.length>tlbSize) tlb.shift()
      steps.push(step(`${address}: ${action}`,{VPN:page,Offset:offset,Frame:frame,'Physical address':frame*+size+offset,'Frames (index → VPN)':resident.map((v,i)=>`${i} → ${v}`).join(', '),'TLB (VPN → frame)':tlb.map(v=>`${v} → ${resident.indexOf(v)}`).join(', '),'Page faults':faults}))
    }
    return steps
  },
}
export const addressing: Lab = {
  id:'8086',title:'8086 address calculation',description:'Enter hexadecimal register values. Effective offsets wrap at 16 bits and the original 8086 exposes 20 address pins.',
  fields:[field('mode','Memory operand','BX + SI + disp',['Direct displacement','BX','BP','SI','DI','BX + SI','BX + DI','BP + SI','BP + DI','BX + SI + disp','BX + DI + disp','BP + SI + disp','BP + DI + disp','BX + disp','BP + disp','SI + disp','DI + disp','CS:IP','MOVSB source','MOVSB destination','Short relative jump','Immediate','Register','Direct I/O port','DX I/O port','Implied carry flag']),...Object.entries({AX:'1234',DX:'03F8',ES:'5000',DS:'2100',SS:'4000',CS:'3000',IP:'1234',BX:'0500',BP:'0100',SI:'0020',DI:'0000',disp:'0010'}).map(([k,v])=>field(k,k==='disp'?'Displacement (hex)':k,v))],
  run(inputs) {
    const mode = inputs.mode
    const read=(key:string)=>{
      requireValue(/^[\da-f]{1,4}$/i.test(inputs[key]),`Enter 1–4 hex digits for ${key}. Use two’s complement for negative displacement.`)
      return parseInt(inputs[key],16)
    }
    const hex=(n:number,width:number)=>n.toString(16).toUpperCase().padStart(width,'0')
    if (mode === 'Immediate' || mode === 'Register') {
      const key = mode === 'Immediate' ? 'disp' : 'AX'
      return [step('Decode the operand form', {Mode:mode}),step('Read the operand directly', {Value:hex(read(key),4), 'Memory address':'No data-memory access'})]
    }
    if (mode === 'Direct I/O port' || mode === 'DX I/O port') {
      const port = read(mode === 'Direct I/O port' ? 'disp' : 'DX')
      requireValue(mode !== 'Direct I/O port' || port <= 255, 'A direct port number must fit in one byte (00–FF).')
      return [step('Select the separate I/O address space', {Mode:mode}),step('Issue the I/O bus transaction', {Port:hex(port,4),'Memory address':'Separate port space'})]
    }
    if (mode === 'Implied carry flag') {
      return [step('Decode CLC', {Operand:'Implicit CF'}),step('Clear the carry flag', {CF:0,'Memory address':'No data-memory access'})]
    }
    if (mode === 'Short relative jump') {
      const disp = read('disp')
      requireValue(disp <= 255, 'Enter the short branch displacement as a byte (00–FF).')
      const delta = disp < 128 ? disp : disp - 256
      const target = (read('IP') + delta) & 65535
      return [step('Sign-extend the relative displacement', {Displacement:delta,'Following IP':inputs.IP}),
        step('Add to the IP following the branch', {IP:hex(target,4),'Physical address':hex((16*read('CS')+target)%2**20,5)})]
    }
    let segment = mode.includes('BP') ? 'SS' : 'DS'
    let keys = mode === 'Direct displacement' ? ['disp'] : mode.split(' + ')
    if (mode === 'CS:IP') { segment = 'CS'; keys = ['IP'] }
    if (mode === 'MOVSB source') keys = ['SI']
    if (mode === 'MOVSB destination') { segment = 'ES'; keys = ['DI'] }
    const offset=keys.reduce((sum,key)=>sum+read(key),0)&65535, base=read(segment)*16
    return [step('Select the default segment',{Segment:segment,Value:inputs[segment]}),step('Sum the address components modulo 65536',{Components:keys.map(k=>inputs[k]).join(' + '),EA:hex(offset,4)}),step('Shift the segment left four bits and add the offset',{'Segment base':hex(base,5),EA:hex(offset,4),'Physical address':hex((base+offset)%2**20,5)})]
  },
}
export const transfer: Lab = {
  id:'io',title:'Interleaved memory and I/O',description:'Compare the same transfer on three timelines. Each word becomes ready after the selected device delay. Polling and ISR copies take one tick, interrupt entry takes one tick, and DMA setup and completion each take one tick. DMA uses one bus tick per word. Banks accept one word per tick in this model.',
  fields:[field('start','Starting word address','0'),field('banks','Memory banks','4',['2','4','8']),field('words','Words to transfer','4'),field('delay','Device wait (ticks)','2')],
  run({start,banks,words,delay}) {
    const first=integer(start,0,65535,'the starting address'), count=integer(words,1,16,'the transfer length'), wait=integer(delay,1,8,'the device delay')
    const pio:string[]=[], irq:string[]=[], dma=['CPU: configure DMA']
    for(let i=0;i<count;i++){
      const address=first+i, dest=`word ${address} → bank ${address%+banks}, row ${Math.floor(address/+banks)}`
      pio.push(...Array<string>(wait).fill('CPU: poll status'),`CPU: copy ${dest}`)
      irq.push(...Array<string>(wait).fill('CPU: other work'),'CPU: enter ISR',`CPU: copy ${dest}`)
      dma.push(...Array<string>(wait).fill('CPU: other work'),`DMA: copy ${dest}; CPU: other work*`)
    }
    dma.push('CPU: handle completion')
    const steps:Step[]=[step('Start three independent transfers', {Words:count,Banks:banks,'* DMA overlap':'Assume independent CPU work without bus contention.'})]
    for(let t=0;t<Math.max(pio.length,irq.length,dma.length);t++) steps.push(step(`Tick ${t+1}`,{'Programmed I/O':pio[t]??'Finished','Interrupt-driven':irq[t]??'Finished',DMA:dma[t]??'Finished'}))
    return steps
  },
}

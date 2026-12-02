/// <reference types="node" />
import assert from 'node:assert/strict'
import { addressing, cache, paging, transfer } from './memory'
import { booth, converter, division, floatWord, gates, ieee, signed } from './arithmetic'
import { pipeline } from './pipeline'
import { labs } from './catalog'
import { chapters, coaMeta, numericals } from '../guide'
import type { Inputs, Lab } from './model'

function run(lab: Lab, overrides: Inputs = {}) {
  const defaults = Object.fromEntries(lab.fields.map(f => [f.key, f.initial]))
  return lab.run({ ...defaults, ...overrides })
}
function last(lab: Lab, overrides: Inputs = {}) {
  return run(lab, overrides).at(-1)!.state
}

assert.equal(labs.length, 11)
assert.equal(coaMeta.lessons, 63)
assert.equal(chapters.length, 10)
assert.equal(Object.values(numericals).flat().length, 40)
for (const lab of labs) assert.ok(run(lab).length >= 2, lab.id)
for (const {sections} of chapters) for (const section of sections) {
  if (section.lab) assert.ok(labs.some(l=>l.id===section.lab),section.id)
}

assert.equal(last(converter).Result, '10011100.101')
assert.equal(last(converter, {value: '.1'}).Result, '0.0(0011)')
assert.equal(last(converter, {value: '-F.F', from:'16', to:'8'}).Result, '-17.74')
assert.equal(last(converter, {value:'FFFFFFFFFFFFFFFF', from:'16',to:'10'}).Result, '18446744073709551615')
assert.throws(()=>run(converter,{value:'2',from:'2'}))
assert.equal(last(signed,{value:'-8'})['Sign-magnitude'],'Outside range')
assert.equal(last(signed,{value:'-8'})['Twos’ complement'],'1000')
assert.equal(last(signed,{value:'-0'})['Ones’ complement'],'1111')
assert.equal(last(signed,{value:'-0'})['Twos’ complement'],'0000')
assert.throws(()=>run(signed,{value:'8'}))

for(let m=-8;m<8;m++) for(let q=-8;q<8;q++) {
  const result=last(booth,{m:String(m),q:String(q)})
  assert.equal(result.Product,m*q || 0)
  assert.equal(result.Word,((m*q+256)%256).toString(2).padStart(8,'0'))
}
assert.equal(last(booth,{m:'-32768',q:'-32768',width:'16'}).Product,1073741824)
for (const method of ['Restoring','Non-restoring']) {
  for(let n=0;n<16;n++) for(let d=1;d<16;d++){
    assert.deepEqual(last(division,{method,n:String(n),d:String(d)}),{Quotient:Math.floor(n/d),Remainder:n%d})
  }
  assert.throws(()=>run(division,{method,d:'0'}))
}
for(const width of [32,64]){
  for(const x of [-0,0,Infinity,-Infinity,NaN,Math.PI,2**-149,Number.MIN_VALUE]){
    const word=floatWord(x,width)
    const result=last(ieee,{width:String(width),mode:'Decode',word})
    const expected=width===32?Math.fround(x):x
    assert.equal(result.Value,Object.is(expected,-0)?'-0':String(expected))
  }
}
assert.equal(last(ieee,{value:'263.3'}).Hex,'4383A666')
assert.equal(last(ieee,{value:'1.000000059604644775390625'}).Hex,'3F800000')
assert.equal(last(ieee,{value:'1.00000005960464477539062501'}).Hex,'3F800001')
assert.equal(last(ieee,{value:'1e99999'}).Hex,'7F800000')
assert.equal(last(ieee,{value:'-1e-99999'}).Hex,'80000000')
assert.throws(()=>run(ieee,{mode:'Decode',word:'01'}))
assert.throws(()=>run(ieee,{value:''}))
for(const A of ['0','1'])for(const B of ['0','1'])for(const Cin of ['0','1']){
  const {Sum,Carry}=last(gates,{A,B,Cin})
  assert.equal(Number(Sum)+2*Number(Carry),+A + +B + +Cin)
}
assert.equal(last(gates,{gate:'NOR',A:'0',B:'0'}).Output,1)
assert.equal(last(cache,{trace:'0 1 4 16 0'})['Hit ratio'],'1/5')
for(const [policy,hits] of [['LRU',2],['FIFO',1]] as const){
  assert.equal(last(cache,{mapping:'Set-associative',ways:'2',lines:'4',block:'1',trace:'0 2 0 4 0',policy}).Hits,hits)
}
assert.equal(last(cache,{mapping:'Fully associative',trace:'65535'}).Index,'—')
assert.throws(()=>run(cache,{trace:'65536'}))
const translations=run(paging,{trace:'0 16 1 32 0',frames:'2',capacity:'2'})
assert.match(translations[3].action,/TLB hit/)
assert.equal(translations[3].state['Physical address'],1)
assert.equal(translations.at(-1)!.state['Page faults'],4)
assert.match(run(paging,{trace:'0 16 0',capacity:'1'})[3].action,/page-table hit/)
assert.equal(last(addressing)['Physical address'],'21530')
assert.equal(last(addressing,{mode:'CS:IP',CS:'FFFF',IP:'0010'})['Physical address'],'00000')
assert.equal(last(addressing,{mode:'BP + disp',BP:'FFFF',disp:'0002'})['Physical address'],'40001')
assert.equal(last(addressing,{mode:'Short relative jump',IP:'0001',disp:'FE',CS:'0000'})['Physical address'],'0FFFF')
assert.equal(last(addressing,{mode:'MOVSB destination',ES:'1000',DI:'0050'})['Physical address'],'10050')
assert.equal(last(addressing,{mode:'DX I/O port'}).Port,'03F8')
assert.throws(()=>run(addressing,{mode:'Direct I/O port',disp:'0100'}))
assert.equal(last(transfer,{words:'1',delay:'1'}).DMA,'CPU: handle completion')
assert.match(run(transfer,{start:'23',words:'1',delay:'1'})[2].state['Programmed I/O'] as string,/bank 3, row 5/)
const dependent='ADD R1 R2 R3; SUB R4 R1 R5'
assert.equal(run(pipeline,{program:dependent}).length,6)
assert.equal(run(pipeline,{program:dependent,forward:'Off'}).length,8)
assert.equal(run(pipeline,{program:'LD R1 R2; ADD R4 R1 R5'}).length,7)
const branch=run(pipeline,{program:'BR R1; NOP; NOP; ADD R2 R3 R4'})
assert.deepEqual(branch.map(s=>s.state.WB).filter(v=>v!=='—'),['I1 BR R1','I4 ADD R2 R3 R4'])
assert.equal(run(pipeline,{program:'NOP'}).length,5)
assert.throws(()=>run(pipeline,{program:'ADD R1 R2'}))
console.log('Passed all COA guide and simulator assertions.')

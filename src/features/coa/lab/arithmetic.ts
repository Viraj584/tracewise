import { singleWord } from './float'
import { bits, field, integer, requireValue, step, widthField } from './model'
import type { Lab, Step } from './model'

const bases = ['2', '8', '10', '16']
export const converter: Lab = {
  id: 'bases', title: 'Number base converter', description: 'Trace the integer and fractional parts separately. Parentheses enclose repeating digits. Long fractions stop after 32 places.',
  fields: [field('value', 'Numeral', '156.625'), field('from', 'Input base', '10', bases), field('to', 'Output base', '2', bases)],
  run({value, from, to}) {
    const raw = value.trim().toUpperCase()
    requireValue(/^[+-]?(?:[0-9A-F]+\.?[0-9A-F]*|\.[0-9A-F]+)$/.test(raw) && raw.length <= 80, 'Enter a numeral of up to 80 characters.')
    const [whole, fraction = ''] = raw.replace(/^[+-]/, '').split('.')
    const radix = BigInt(from), target = BigInt(to)
    const parse = (s: string) => [...s].reduce((acc, c) => {
      const digit = BigInt(parseInt(c, 16))
      requireValue(digit < radix, `Digit ${c} is outside base ${from}.`)
      return acc * radix + digit
    }, 0n)
    let n = parse(whole), rem = parse(fraction)
    const den = radix ** BigInt(fraction.length)
    const steps = [step('Split at the radix point', {Integer: String(n), Fraction: `${rem}/${den}`})]
    let result = '', tail = ''
    do {
      const digit = (n % target).toString(16).toUpperCase()
      result = digit + result
      steps.push(step(`Divide ${n} by ${target}; prepend the remainder`, {Quotient: String(n / target), Remainder: digit, Result: result}))
      n /= target
    } while (n)
    const seen = new Map<bigint, number>()
    while (rem && !seen.has(rem) && tail.length < 32) {
      seen.set(rem, tail.length)
      const product = rem * target
      tail += (product / den).toString(16).toUpperCase()
      rem = product % den
      steps.push(step(`Multiply the fraction by ${target}; append its integer part`, {Product: `${product}/${den}`, Fraction: `${rem}/${den}`, Result: result + '.' + tail}))
    }
    const repeat = seen.get(rem)
    if (repeat !== undefined) tail = tail.slice(0, repeat) + '(' + tail.slice(repeat) + ')'
    else if (rem) tail += '…'
    return [...steps, step('Read the signed result', {Base: to, Result: (raw.startsWith('-') ? '-' : '') + result + (tail ? '.' + tail : '')})]
  },
}
export const signed: Lab = {
  id: 'signed', title: 'Signed representations', description: 'Compare three encodings of the same integer. Try −0 or the most negative two’s-complement value.',
  fields: [field('value', 'Signed decimal', '-5'), widthField],
  run({value, width}) {
    const w = +width, limit = 2 ** (w - 1), n = integer(value, -limit, limit - 1, 'a signed value')
    const negative = n < 0 || Object.is(n, -0), mag = Math.abs(n)
    const sm = negative ? '1' + bits(mag, w-1) : bits(n,w)
    const ones = bits(negative ? ~mag : mag,w)
    return [step('Identify sign and magnitude', {Sign: +negative, Magnitude: mag, Width: w}),
      step('Reserve a sign bit or invert every magnitude bit', {'Sign-magnitude': mag >= limit ? 'Outside range' : sm, 'Ones’ complement': mag >= limit ? 'Outside range' : ones, Range: `${1-limit} … ${limit-1}`}),
      step('Compare the completed words', {'Sign-magnitude': mag >= limit ? 'Outside range' : sm, 'Ones’ complement': mag >= limit ? 'Outside range' : ones, 'Twos’ complement': bits(n,w), 'First two ranges': `${1-limit} … ${limit-1}`, 'Twos’ range': `${-limit} … ${limit-1}`})]
  },
}
export const booth: Lab = {
  id: 'booth', title: 'Booth multiplication', description: 'Compare the low multiplier bit with the saved bit, then shift the combined registers. The accumulator has one guard bit so the minimum signed operand works.',
  fields: [field('m', 'Multiplicand (M)', '-8'), field('q', 'Multiplier (QR)', '-3'), widthField],
  run({m,q,width}) {
    const w = +width, limit = 2 ** (w-1)
    const multiplicand = integer(m,-limit,limit-1,'M')
    let qr = integer(q,-limit,limit-1,'QR') & (2**w-1), ac = 0, prev = 0, count = w
    const snapshot = (action: string) => step(action, {AC: bits(ac,w+1), QR: bits(qr,w), 'Qn+1': prev, Count: count})
    const steps = [snapshot('Load operands and clear AC and Qn+1')]
    while (count) {
      const low = qr & 1
      ac += (prev-low)*multiplicand
      steps.push(snapshot(low === prev ? 'Equal bits: keep AC' : low ? '10: subtract M from AC' : '01: add M to AC'))
      prev = low
      qr = (qr >> 1) | ((ac & 1) << (w-1))
      ac >>= 1
      count--
      steps.push(snapshot('Arithmetic right shift across AC, QR and Qn+1'))
    }
    return [...steps, step('Discard the guard bit and join AC with QR', {Word: bits(ac,w)+bits(qr,w), Product: ac*2**w+qr})]
  },
}
export const division: Lab = {
  id: 'division', title: 'Binary division', description: 'Follow the partial remainder through an unsigned divide. Both algorithms produce a remainder smaller than the divisor.',
  fields: [field('method','Algorithm','Restoring',['Restoring','Non-restoring']),field('n','Dividend','13'),field('d','Divisor','3'),widthField],
  run({method,n,d,width}) {
    const w = +width, mask = 2**w-1, divisor = integer(d,1,mask,'the divisor')
    let q = integer(n,0,mask,'the dividend'), ac = 0, count = w
    const snapshot = (action: string) => step(action, {AC: bits(ac,w+1), QR: bits(q,w), M: bits(divisor,w+1), Count: count, 'Partial remainder': ac})
    const steps = [snapshot('Load the dividend into QR')]
    while (count) {
      const add = method === 'Non-restoring' && ac < 0
      ac = ac*2 + (q >> (w-1))
      q = (q*2) & mask
      steps.push(snapshot('Shift AC and QR left together'))
      ac += add ? divisor : -divisor
      steps.push(snapshot(add ? 'Add M to the shifted remainder' : 'Subtract M from the shifted remainder'))
      const restore = ac < 0 && method === 'Restoring'
      if (ac >= 0) q++
      if (restore) ac += divisor
      count--
      steps.push(snapshot(restore ? 'Restore AC and write quotient bit 0' : `Write quotient bit ${q&1}`))
    }
    if (ac < 0) { ac += divisor; steps.push(snapshot('Correct the final negative remainder by adding M')) }
    return [...steps, step('Read the unsigned result', {Quotient: q, Remainder: ac})]
  },
}
export function floatWord(value: number, width: number) {
  const view = new DataView(new ArrayBuffer(8))
  if (width === 32) { view.setFloat32(0,value); return view.getUint32(0).toString(2).padStart(32,'0') }
  view.setFloat64(0,value)
  return view.getBigUint64(0).toString(2).padStart(64,'0')
}
export const ieee: Lab = {
  id: 'ieee', title: 'IEEE 754 bit inspector', description: 'Encode a decimal or decode a binary word. Toggle a field bit to inspect the resulting value, including signed zero, subnormals and NaNs.',
  fields: [field('width','Precision (bits)','32',['32','64']),field('mode','Operation','Encode',['Encode','Decode']),field('value','Decimal value','-45.5'),field('word','Binary word',floatWord(-45.5,32))],
  run({width,mode,value,word}) {
    const w = +width, e = w===32 ? 8 : 11, bias = 2**(e-1)-1
    if (mode==='Encode') {
      requireValue(/^(?:[+-]?(?:(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?|Infinity)|NaN)$/i.test(value.trim()), 'Enter a decimal number, Infinity or NaN.')
      const raw = value.trim().replace(/infinity/i,'Infinity')
      requireValue(raw.length <= 1024, 'Use up to 1024 characters for a decimal value.')
      word = w === 32 && !/nan|infinity/i.test(raw) ? singleWord(raw) : floatWord(Number(raw),w)
    } else word = word.replace(/\s/g,'')
    requireValue(word.length===w && /^[01]+$/.test(word),`Enter exactly ${w} binary digits.`)
    const exponent = parseInt(word.slice(1,e+1),2), fraction = word.slice(e+1)
    const f = parseInt(fraction,2)/2**fraction.length, sign = word[0]==='1' ? -1 : 1
    const special = exponent===2*bias+1
    const kind = special ? (f ? 'NaN' : 'Infinity') : exponent ? 'Normal' : f ? 'Subnormal' : 'Zero'
    const decoded = special ? (f ? NaN : sign*Infinity) : sign*(exponent ? 1+f : f)*2**((exponent||1)-bias)
    return [step('Read the stored fields', {Word: word, Sign: word[0], Exponent: word.slice(1,e+1), Fraction: fraction}),
      step('Interpret the exponent and leading bit', {Class: kind, 'Stored exponent': exponent, Bias: bias, 'Effective exponent': special ? 'Reserved' : (exponent||1)-bias, 'Leading bit': special ? '—' : Number(exponent!==0)}),
      step('Read the represented value', {Class: kind, Value: Object.is(decoded,-0) ? '-0' : String(decoded), Hex: BigInt('0b'+word).toString(16).padStart(w/4,'0').toUpperCase(), Word: word})]
  },
}
export function logicResult(gate: string, a: number, b: number, carry: number) {
  const xor = a^b
  const outputs: Record<string,number> = {AND:a&b, OR:a|b, NOT:1-a, NAND:1-(a&b), NOR:1-(a|b), XOR:xor}
  if (gate in outputs) return {Output:outputs[gate]}
  const cin = gate==='Full adder' ? carry : 0
  return {Sum:xor^cin, Carry:(a&b)|(xor&cin)}
}
export const gates: Lab = {
  id:'logic',title:'Logic gates and adders',description:'Choose a circuit and follow the selected input row through to the output.',
  fields:[field('gate','Circuit','Full adder',['AND','OR','NOT','NAND','NOR','XOR','Half adder','Full adder']),...['A','B','Cin'].map(key=>field(key,key,key==='Cin'?'0':'1',['0','1']))],
  run({gate,A,B,Cin}) {
    const state: Record<string,number> = {A:+A}
    if (gate!=='NOT') state.B=+B
    if (gate==='Full adder') state.Cin=+Cin
    const steps: Step[] = [step('Set the input wires',state)]
    if (gate.endsWith('adder')) steps.push(step('Compute propagate and generate', {Propagate:+A^+B, Generate:+A&+B}))
    return [...steps,step('Read the output wires',Object.fromEntries(Object.entries(logicResult(gate,+A,+B,+Cin)).filter(([,v])=>v!==undefined)))]
  },
}

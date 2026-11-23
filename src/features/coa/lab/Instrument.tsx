import { useEffect, useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Button } from '@/components/ui/button'
import { floatWord, logicResult } from './arithmetic'
import type { Field, Inputs, Lab, Step } from './model'

function BitFields({ word, change }: { word: string; change: (word: string) => void }) {
  const fractionStart = word.length === 32 ? 9 : 12
  const fields: [string, number, number][] = [
    ['Sign', 0, 1], ['Exponent', 1, fractionStart], ['Fraction', fractionStart, word.length],
  ]
  function flip(index: number) {
    change(word.slice(0, index) + (word[index] === '1' ? '0' : '1') + word.slice(index + 1))
  }
  return <div className="coa-bits">
    {fields.map(([label, start, end]) => <fieldset key={label}>
      <legend>{label}</legend>
      {[...word.slice(start, end)].map((bit, i) => <button
        type="button" key={i} aria-label={`${label} bit ${end - start - i - 1}`}
        aria-pressed={bit === '1'} onClick={() => flip(start + i)}
      >{bit}</button>)}
    </fieldset>)}
  </div>
}

function TruthTable({ inputs }: { inputs: Inputs }) {
  const { gate } = inputs
  const keys = gate === 'NOT' ? ['A'] : gate === 'Full adder' ? ['A', 'B', 'Cin'] : ['A', 'B']
  const headings = [...keys, ...Object.keys(logicResult(gate, 0, 0, 0)), 'Selected']
  const rows = Array.from({ length: 2 ** keys.length }, (_, i) =>
    [...i.toString(2).padStart(keys.length, '0')].map(Number))
  return <div className="coa-scroll"><table>
    <caption>Truth table for {gate}</caption>
    <thead><tr>{headings.map(k => <th key={k}>{k}</th>)}</tr></thead>
    <tbody>{rows.map(row => {
      const match = row.every((value, i) => value === Number(inputs[keys[i]]))
      const outputs = logicResult(gate, row[0], row[1] ?? 0, row[2] ?? 0)
      return <tr key={row.join('')} className={match ? 'coa-current' : ''}>
        {[...row, ...Object.values(outputs)].map((v, i) => <td key={i}>{v}</td>)}
        <td>{match ? 'Current' : '—'}</td>
      </tr>
    })}</tbody>
  </table></div>
}

function Trace({ history, select }: { history: Step[]; select: (i: number) => void }) {
  const columns = [...new Set(history.flatMap(s => Object.keys(s.state)))]
  return <details className="coa-trace">
    <summary>Execution trace ({history.length} steps)</summary>
    <section className="coa-scroll" aria-label="Execution trace">
      <table>
        <thead><tr><th>Step</th>{columns.map(k => <th key={k}>{k}</th>)}</tr></thead>
        <tbody>{history.map((s, i) => <tr key={i}>
          <th scope="row"><button onClick={() => select(i)}>{i + 1}. {s.action}</button></th>
          {columns.map(k => <td key={k}>{s.state[k] ?? '—'}</td>)}
        </tr>)}</tbody>
      </table>
    </section>
  </details>
}

function PipelineDiagram({ history }: { history: Step[] }) {
  return <section className="coa-scroll" aria-label="Pipeline diagram">
    <table>
      <caption>Pipeline occupancy by cycle</caption>
      <thead><tr>{['Cycle', 'IF', 'ID', 'EX', 'MEM', 'WB'].map(k => <th key={k}>{k}</th>)}</tr></thead>
      <tbody>{history.map((s, i) => <tr key={i}>
        <th scope="row">{i + 1}</th>
        {Object.values(s.state).map((v, j) => <td key={j}>{String(v).split(' ')[0]}</td>)}
      </tr>)}</tbody>
    </table>
  </section>
}

function showField(lab: string, key: string, inputs: Inputs) {
  const { mode } = inputs
  if (lab === 'ieee' && key === 'value') return mode === 'Encode'
  if (lab === 'ieee' && key === 'word') return mode === 'Decode'
  if (lab === 'cache' && key === 'ways') return inputs.mapping === 'Set-associative'
  if (lab === 'logic' && key === 'Cin') return inputs.gate === 'Full adder'
  if (lab === 'logic' && key === 'B') return inputs.gate !== 'NOT'
  if (lab !== '8086' || key === 'mode') return true
  const implicitFields: Record<string, string[]> = {
    'Short relative jump': ['CS', 'IP', 'disp'], 'Immediate': ['disp'], Register: ['AX'],
    'Direct I/O port': ['disp'], 'DX I/O port': ['DX'], 'Implied carry flag': [],
    'MOVSB source': ['DS', 'SI'], 'MOVSB destination': ['ES', 'DI'],
  }
  if (mode in implicitFields) return implicitFields[mode].includes(key)
  if (mode === 'CS:IP') return key === 'CS' || key === 'IP'
  if (key === 'DS' || key === 'SS') return key === (mode.includes('BP') ? 'SS' : 'DS')
  return mode === 'Direct displacement' ? key === 'disp' : mode.split(' + ').includes(key)
}

function operandLabel(field: Field, mode: string) {
  if (field.key === 'IP' && mode === 'Short relative jump') return 'IP following the branch (hex)'
  if (field.key === 'disp' && mode === 'Immediate') return 'Immediate word (hex)'
  if (field.key === 'disp' && mode === 'Direct I/O port') return 'Port number (hex)'
  return field.label
}

function InputField({ field, value, change }: { field: Field; value: string; change: (v: string) => void }) {
  const id = 'coa-input-' + field.key
  if (field.options?.join(',') === '0,1') {
    return <Button aria-label={`${field.label} input`} aria-pressed={value === '1'}
      onClick={() => change(value === '1' ? '0' : '1')}>{field.label} = {value}</Button>
  }
  const props = { id, value, onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => change(e.target.value) }
  let control
  if (field.options) {
    control = <select {...props}>{field.options.map(v => <option key={v}>{v}</option>)}</select>
  } else if (['program', 'trace', 'word'].includes(field.key)) {
    control = <textarea {...props} rows={3} spellCheck={false}/>
  } else {
    control = <input {...props} spellCheck={false}/>
  }
  return <label htmlFor={id}>{field.label}{control}</label>
}

export function Instrument({ lab, preset }: { lab: Lab; preset?: Inputs }) {
  const reduced = useReducedMotion()
  const [inputs, setInputs] = useState<Inputs>(() => ({
    ...Object.fromEntries(lab.fields.map(f => [f.key, f.initial])), ...preset,
  }))
  const [cursor, setCursor] = useState(reduced ? Infinity : 0)
  const [playing, setPlaying] = useState(false)
  const { steps, error } = useMemo(() => {
    try { return { steps: lab.run(inputs), error: '' } }
    catch (e) { return { steps: [], error: e instanceof Error ? e.message : 'Check the inputs.' } }
  }, [lab, inputs])
  const last = steps.length - 1
  const position = Math.min(cursor, last)
  const current = steps[position]
  const advance = playing && position < last
  const history = steps.slice(0, position + 1)

  useEffect(() => {
    if (!advance) return
    const timer = window.setTimeout(() => {
      setCursor(position + 1)
      if (position + 1 === last) setPlaying(false)
    }, 900)
    return () => window.clearTimeout(timer)
  }, [advance, position, last])

  function select(i: number) {
    setPlaying(false)
    setCursor(i)
  }
  function edit(values: Inputs, final = false) {
    select(reduced || final ? Infinity : 0)
    setInputs({ ...inputs, ...values })
  }
  function changeField(key: string, value: string) {
    if (lab.id === 'ieee' && current) {
      const decoded = String(steps[last].state.Value)
      if (key === 'mode') {
        edit({ mode: value, word: String(steps[0].state.Word), value: decoded })
        return
      }
      if (key === 'width' && inputs.mode === 'Decode') {
        edit({ width: value, word: floatWord(Number(decoded), Number(value)) })
        return
      }
    }
    edit({ [key]: value })
  }
  function togglePlay() {
    if (position === last) setCursor(0)
    setPlaying(!playing)
  }

  return <div className="coa-bench">
    <aside><h2>Inputs</h2>
      <div className="coa-fields">{lab.fields.filter(f => showField(lab.id, f.key, inputs)).map(f =>
        <InputField key={f.key} field={{ ...f, label: operandLabel(f, inputs.mode) }} value={inputs[f.key]} change={v => changeField(f.key, v)}/>)}</div>
    </aside>
    <section className="coa-output" aria-label="Simulation output">
      {error && <p role="alert">{error}</p>}
      {current && <>
        <p className="coa-count">Step {position + 1} of {steps.length}</p>
        <h2 aria-live={advance ? 'off' : 'polite'}>{current.action}</h2>
        <div className="coa-controls">
          <Button disabled={position <= 0} onClick={() => select(position - 1)}>Back</Button>
          <Button variant="copper" onClick={togglePlay}>{playing ? 'Pause' : position === last ? 'Replay' : 'Play'}</Button>
          <Button disabled={position === last} onClick={() => select(position + 1)}>Step forward</Button>
        </div>
        <table className="coa-registers">
          <caption>Current state</caption>
          <tbody>{Object.entries(current.state).map(([k, v]) => <tr key={k}>
            <th scope="row">{k}</th>
            <td><motion.span key={String(v)} initial={reduced ? false : { opacity: 0.55 }}
              animate={{ opacity: 1 }} transition={{ duration: reduced ? 0 : 0.16 }}>{v}</motion.span></td>
          </tr>)}</tbody>
        </table>
        {lab.id === 'ieee' && <BitFields word={String(steps[0].state.Word)} change={word => edit({ mode: 'Decode', word }, true)}/>}
        {lab.id === 'signed' && <div className="coa-scroll"><table>
          <caption>Encodings of {inputs.value} in {inputs.width} bits</caption>
          <thead><tr>{['Sign-magnitude', 'Ones’ complement', 'Twos’ complement'].map(name => <th key={name}>{name}</th>)}</tr></thead>
          <tbody><tr>{['Sign-magnitude', 'Ones’ complement', 'Twos’ complement'].map(name =>
            <td key={name}>{current.state[name] ?? 'Pending'}</td>)}</tr></tbody>
        </table></div>}
        {lab.id === 'logic' && <TruthTable inputs={inputs}/>}
        {lab.id === 'pipeline' && <PipelineDiagram history={history}/>}
        <Trace history={history} select={select}/>
      </>}
    </section>
  </div>
}

import { useEffect, useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { floatWord } from './arithmetic'
import type { Field, Inputs, Lab, Step } from './model'
import { SimulatorVisual } from './visuals'
import { LAB_DESIGNATORS } from './visuals/helpers'

function Trace({
  history,
  position,
  select,
}: {
  history: Step[]
  position: number
  select: (i: number) => void
}) {
  const columns = [...new Set(history.flatMap((s) => Object.keys(s.state)))]
  return (
    <details className="coa-trace rounded-[6px] border border-line bg-mask-raised/70 px-3.5 py-2">
      <summary className="font-body text-sm font-medium text-silk">
        Execution trace ({history.length} {history.length === 1 ? 'step' : 'steps'})
      </summary>
      <section className="coa-scroll mt-2" aria-label="Execution trace">
        <table>
          <thead>
            <tr>
              <th>Step</th>
              {columns.map((k) => (
                <th key={k}>{k}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {history.map((s, i) => (
              <tr key={i} className={i === position ? 'coa-current' : undefined}>
                <th scope="row">
                  <button type="button" onClick={() => select(i)}>
                    {i + 1}. {s.action}
                  </button>
                </th>
                {columns.map((k) => (
                  <td key={k}>{s.state[k] ?? '—'}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </details>
  )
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
    'Short relative jump': ['CS', 'IP', 'disp'],
    Immediate: ['disp'],
    Register: ['AX'],
    'Direct I/O port': ['disp'],
    'DX I/O port': ['DX'],
    'Implied carry flag': [],
    'MOVSB source': ['DS', 'SI'],
    'MOVSB destination': ['ES', 'DI'],
  }
  if (mode in implicitFields) return implicitFields[mode].includes(key)
  if (mode === 'CS:IP') return key === 'CS' || key === 'IP'
  if (key === 'DS' || key === 'SS') return key === (mode.includes('BP') ? 'SS' : 'DS')
  return mode === 'Direct displacement' ? key === 'disp' : mode.split(' + ').includes(key)
}

function operandLabel(field: Field, mode: string) {
  if (field.key === 'IP' && mode === 'Short relative jump') return 'IP following branch (hex)'
  if (field.key === 'disp' && mode === 'Immediate') return 'Immediate word (hex)'
  if (field.key === 'disp' && mode === 'Direct I/O port') return 'Port number (hex)'
  return field.label
}

function InputField({
  field,
  value,
  change,
}: {
  field: Field
  value: string
  change: (v: string) => void
}) {
  const id = 'coa-input-' + field.key
  if (field.options?.join(',') === '0,1') {
    const high = value === '1'
    return (
      <Button
        size="sm"
        variant={high ? 'copper' : 'outline'}
        aria-label={`${field.label} input`}
        aria-pressed={high}
        onClick={() => change(high ? '0' : '1')}
        className="w-full justify-between font-mono text-xs"
      >
        <span>{field.label}</span>
        <span>= {value}</span>
      </Button>
    )
  }
  const props = {
    id,
    value,
    onChange: (
      e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
    ) => change(e.target.value),
  }
  const isWide = ['program', 'trace', 'word'].includes(field.key)
  let control
  if (field.options) {
    control = (
      <select {...props}>
        {field.options.map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
    )
  } else if (isWide) {
    control = <textarea {...props} rows={2} spellCheck={false} />
  } else {
    control = <input {...props} spellCheck={false} />
  }
  return (
    <label htmlFor={id} className={isWide ? 'coa-field-wide' : undefined}>
      <span>{field.label}</span>
      {control}
    </label>
  )
}

export function Instrument({ lab, preset }: { lab: Lab; preset?: Inputs }) {
  const reduced = useReducedMotion()
  const [inputs, setInputs] = useState<Inputs>(() => ({
    ...Object.fromEntries(lab.fields.map((f) => [f.key, f.initial])),
    ...preset,
  }))
  const [cursor, setCursor] = useState(reduced ? Infinity : 0)
  const [playing, setPlaying] = useState(false)
  const { steps, error } = useMemo(() => {
    try {
      return { steps: lab.run(inputs), error: '' }
    } catch (e) {
      return { steps: [], error: e instanceof Error ? e.message : 'Check the inputs.' }
    }
  }, [lab, inputs])

  const last = Math.max(0, steps.length - 1)
  const position = Math.min(cursor, last)
  const current = steps[position]
  const advance = playing && position < last
  const history = steps.slice(0, position + 1)
  const designator = LAB_DESIGNATORS[lab.id] ?? 'U0'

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
    setInputs((prev) => ({ ...prev, ...values }))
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

  const visibleFields = lab.fields.filter((f) => showField(lab.id, f.key, inputs))

  return (
    <div className="coa-bench">
      {/* Compact inputs rack */}
      <aside className="coa-inputs-panel" aria-label="Simulator inputs">
        <div className="mb-3 flex items-center justify-between gap-2 border-b border-line pb-2">
          <h2 className="m-0 font-display text-base font-semibold text-silk">Inputs</h2>
          <span className="rounded-[3px] border border-line-strong bg-chip px-1.5 py-0.5 font-mono text-[10px] font-semibold text-copper">
            {designator}
          </span>
        </div>
        <div className="coa-fields">
          {visibleFields.map((f) => (
            <InputField
              key={f.key}
              field={{ ...f, label: operandLabel(f, inputs.mode) }}
              value={inputs[f.key]}
              change={(v) => changeField(f.key, v)}
            />
          ))}
        </div>
      </aside>

      {/* Main hardware instrument output */}
      <section className="coa-output" aria-label="Simulation output">
        {error && (
          <p
            role="alert"
            className="mb-3 rounded-[4px] border border-led bg-led/12 px-3 py-2 font-body text-sm text-led"
          >
            {error}
          </p>
        )}

        {current && (
          <div className="flex flex-col gap-3.5">
            {/* Playback & step bezel bar */}
            <div className="rounded-[6px] border border-line-strong bg-mask-raised">
              <div className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="coa-count m-0 text-xs">
                    Step {position + 1} of {steps.length}
                  </p>
                  <h2
                    aria-live={advance ? 'off' : 'polite'}
                    className="m-0 mt-0.5 font-display text-base font-semibold text-silk sm:text-lg"
                  >
                    {current.action}
                  </h2>
                </div>

                <fieldset
                  className="m-0 flex shrink-0 items-center gap-1 border-0 p-0"
                  aria-label="Simulation playback controls"
                >
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={position <= 0}
                    onClick={() => select(position - 1)}
                    aria-label="Step back"
                    className="h-8 px-2.5"
                  >
                    <SkipBack className="size-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Back</span>
                  </Button>

                  <Button
                    size="sm"
                    variant="copper"
                    onClick={togglePlay}
                    aria-pressed={playing}
                    className="h-8 px-3"
                  >
                    {playing ? (
                      <Pause className="size-3.5" aria-hidden="true" />
                    ) : position === last ? (
                      <RotateCcw className="size-3.5" aria-hidden="true" />
                    ) : (
                      <Play className="size-3.5" aria-hidden="true" />
                    )}
                    <span>{playing ? 'Pause' : position === last ? 'Replay' : 'Play'}</span>
                  </Button>

                  <Button
                    size="sm"
                    variant="outline"
                    disabled={position === last}
                    onClick={() => select(position + 1)}
                    aria-label="Step forward"
                    className="h-8 px-2.5"
                  >
                    <span className="hidden sm:inline">Step</span>
                    <SkipForward className="size-3.5" aria-hidden="true" />
                  </Button>

                  <Button
                    size="icon"
                    variant="ghost"
                    disabled={position === 0}
                    onClick={() => select(0)}
                    aria-label="Reset to first step"
                    className="size-8"
                  >
                    <RotateCcw className="size-3.5" aria-hidden="true" />
                  </Button>
                </fieldset>
              </div>

              {/* Step pad rail */}
              {steps.length > 1 && (
                <div className="border-t border-line bg-mask-sunken/70 px-3.5 py-2">
                  {steps.length <= 36 ? (
                    <div
                      className="flex items-center gap-1"
                      role="tablist"
                      aria-label="Simulation steps"
                    >
                      {steps.map((s, idx) => {
                        const active = idx === position
                        const passed = idx < position
                        return (
                          <button
                            key={idx}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            aria-label={`Step ${idx + 1} of ${steps.length}: ${s.action}`}
                            onClick={() => select(idx)}
                            className={cn(
                              'h-1.5 flex-1 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper-bright',
                              active
                                ? 'bg-copper-bright'
                                : passed
                                  ? 'bg-tin/70 hover:bg-tin'
                                  : 'bg-line-strong hover:bg-copper/60',
                            )}
                          />
                        )
                      })}
                    </div>
                  ) : (
                    <input
                      type="range"
                      min={0}
                      max={last}
                      value={position}
                      onChange={(e) => select(Number(e.target.value))}
                      aria-label="Scrub simulation step"
                      className="coa-scrubber w-full"
                    />
                  )}
                </div>
              )}
            </div>

            {/* Hardware simulator visual stage */}
            <SimulatorVisual
              labId={lab.id}
              inputs={inputs}
              steps={steps}
              position={position}
              onEditInputs={edit}
              onSelectStep={select}
            />

            {/* Compact register readout strip */}
            <div
              className="flex flex-wrap gap-2 rounded-[6px] border border-line bg-mask-sunken/80 p-2.5"
              aria-label="Current step register values"
            >
              {Object.entries(current.state).map(([k, v]) => (
                <div
                  key={k}
                  className="flex min-w-0 max-w-full items-baseline gap-2 rounded-[3px] border border-chip-edge bg-chip px-2.5 py-1 text-xs"
                >
                  <span className="shrink-0 font-body text-[11px] text-silk-dim">{k}</span>
                  <motion.span
                    key={String(v)}
                    initial={reduced ? false : { opacity: 0.5 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: reduced ? 0 : 0.16 }}
                    className="break-all font-mono font-semibold text-chip-ink"
                  >
                    {v}
                  </motion.span>
                </div>
              ))}
            </div>

            {/* Collapsible full execution trace */}
            <Trace history={history} position={position} select={select} />
          </div>
        )}
      </section>
    </div>
  )
}

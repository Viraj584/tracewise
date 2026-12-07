import { Plus, Trash2 } from 'lucide-react'
import type { StackBlueprint, StackLayer } from '@/content/stacks.types'
import { cn } from '@/lib/utils'

interface StackComparatorProps {
  allStacks: StackBlueprint[]
  compareIds: string[]
  onSetCompareIds: (ids: string[]) => void
  onSelectStack: (stack: StackBlueprint) => void
}

const LAYER_COMPARE_ROLES: StackLayer['role'][] = [
  'Client / UI',
  'Server / API',
  'Database / Storage',
  'Auth / Security',
  'Runtime / Hosting',
]

const SCORE_KEYS: { key: keyof StackBlueprint['scores']; label: string }[] = [
  { key: 'dx', label: 'Developer DX' },
  { key: 'performance', label: 'Performance' },
  { key: 'scalability', label: 'Scalability' },
  { key: 'opsSimplicity', label: 'Ops simplicity' },
  { key: 'ecosystem', label: 'Ecosystem' },
]

export function StackComparator({
  allStacks,
  compareIds,
  onSetCompareIds,
  onSelectStack,
}: StackComparatorProps) {
  const selected = compareIds
    .map((id) => allStacks.find((s) => s.id === id))
    .filter((s): s is StackBlueprint => Boolean(s))

  const availableToAdd = allStacks.filter((s) => !compareIds.includes(s.id))

  const replaceSlot = (idx: number, newId: string) => {
    const next = [...compareIds]
    next[idx] = newId
    onSetCompareIds(next)
  }

  const removeSlot = (id: string) => {
    onSetCompareIds(compareIds.filter((c) => c !== id))
  }

  const addSlot = () => {
    if (compareIds.length >= 3 || availableToAdd.length === 0) return
    onSetCompareIds([...compareIds, availableToAdd[0].id])
  }

  return (
    <div className="space-y-5">
      {/* Slot selectors */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-line bg-mask-raised p-4">
        <div className="flex flex-wrap items-center gap-2.5">
          {selected.map((stack, idx) => (
            <div key={stack.id} className="flex items-center gap-1.5 rounded-[4px] border border-line-strong bg-mask-sunken px-2.5 py-1">
              <select
                aria-label={`Select stack slot ${idx + 1}`}
                value={stack.id}
                onChange={(e) => replaceSlot(idx, e.target.value)}
                className="max-w-[210px] bg-transparent text-[13px] text-silk focus:outline-none"
              >
                {allStacks.map((opt) => (
                  <option
                    key={opt.id}
                    value={opt.id}
                    disabled={opt.id !== stack.id && compareIds.includes(opt.id)}
                    className="bg-mask text-silk"
                  >
                    {opt.refCode} · {opt.name}
                  </option>
                ))}
              </select>
              {selected.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeSlot(stack.id)}
                  aria-label={`Remove ${stack.name} from comparison`}
                  className="rounded p-1 text-silk-dim hover:text-led focus-visible:outline-2 focus-visible:outline-copper"
                >
                  <Trash2 className="size-3.5" aria-hidden />
                </button>
              )}
            </div>
          ))}

          {selected.length < 3 && availableToAdd.length > 0 && (
            <button
              type="button"
              onClick={addSlot}
              className="inline-flex items-center gap-1.5 rounded-[4px] border border-dashed border-copper/60 px-3 py-1.5 text-[13px] font-medium text-copper-bright transition-colors hover:bg-copper-soft focus-visible:outline-2 focus-visible:outline-copper"
            >
              <Plus className="size-3.5" aria-hidden />
              Add stack ({selected.length}/3)
            </button>
          )}
        </div>

        <p className="text-[13px] text-silk-dim">
          Compare up to 3 architectures layer-by-layer to spot trade-offs clearly.
        </p>
      </div>

      {/* Comparison Matrix */}
      <div className="overflow-x-auto rounded-[6px] border border-line bg-mask-raised">
        <table className="w-full min-w-[680px] border-collapse text-left text-[13.5px]">
          <thead>
            <tr className="border-b border-line-strong bg-mask-sunken">
              <th className="w-[170px] px-4 py-3 font-mono text-[11px] uppercase tracking-[0.07em] text-silk-dim">
                Dimension
              </th>
              {selected.map((stack) => (
                <th key={stack.id} className="px-4 py-3 align-top">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-mono text-[11.5px] text-copper-bright">{stack.refCode}</span>
                    <button
                      type="button"
                      onClick={() => onSelectStack(stack)}
                      className="text-[12px] font-medium text-copper underline-offset-2 hover:underline"
                    >
                      Inspect
                    </button>
                  </div>
                  <div className="mt-0.5 text-[15px] font-[720] text-silk">{stack.name}</div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-line">
            <tr>
              <th className="px-4 py-3 font-mono text-[11.5px] uppercase text-silk-dim">Pipeline</th>
              {selected.map((s) => (
                <td key={s.id} className="px-4 py-3 font-mono text-[12px] text-copper-bright">
                  {s.pipeline}
                </td>
              ))}
            </tr>

            <tr>
              <th className="px-4 py-3 font-mono text-[11.5px] uppercase text-silk-dim">Languages</th>
              {selected.map((s) => (
                <td key={s.id} className="px-4 py-3 text-silk">
                  {s.primaryLanguages.join(', ')}
                </td>
              ))}
            </tr>

            <tr>
              <th className="px-4 py-3 font-mono text-[11.5px] uppercase text-silk-dim">Offline & Cost</th>
              {selected.map((s) => (
                <td key={s.id} className="px-4 py-3 text-silk-dim">
                  <span className="capitalize text-silk">{s.offline}</span> · <span>{s.cost}</span>
                </td>
              ))}
            </tr>

            {/* Layer-by-layer rows */}
            {LAYER_COMPARE_ROLES.map((role) => (
              <tr key={role}>
                <th className="px-4 py-3 font-mono text-[11.5px] uppercase text-silk-dim">{role}</th>
                {selected.map((s) => {
                  const found = s.layers.find((l) => l.role === role)
                  return (
                    <td key={s.id} className="px-4 py-3 align-top">
                      {found ? (
                        <div>
                          <div className="font-semibold text-silk">{found.tech}</div>
                          <div className="mt-0.5 text-[12.5px] text-silk-dim">{found.why}</div>
                        </div>
                      ) : (
                        <span className="font-mono text-[12px] text-silk-dim">— (not required)</span>
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}

            {/* 5-Axis Scores */}
            {SCORE_KEYS.map(({ key, label }) => (
              <tr key={key}>
                <th className="px-4 py-2.5 font-mono text-[11.5px] uppercase text-silk-dim">{label}</th>
                {selected.map((s) => {
                  const val = s.scores[key]
                  return (
                    <td key={s.id} className="px-4 py-2.5" aria-label={`${s.name} ${label}: ${val} out of 5`}>
                      <div className="flex items-center gap-2">
                        <div className="grid flex-1 grid-cols-5 gap-1" aria-hidden>
                          {Array.from({ length: 5 }, (_, i) => (
                            <span
                              key={i}
                              className={cn(
                                'h-1.5 rounded-[1px]',
                                i < val ? 'bg-copper' : 'border border-line bg-mask-sunken',
                              )}
                            />
                          ))}
                        </div>
                        <span className="w-7 text-right font-mono text-[12px] text-silk [font-variant-numeric:tabular-nums]">
                          {val}/5
                        </span>
                      </div>
                    </td>
                  )
                })}
              </tr>
            ))}

            <tr>
              <th className="px-4 py-3 font-mono text-[11.5px] uppercase text-ok">Choose because</th>
              {selected.map((s) => (
                <td key={s.id} className="px-4 py-3 align-top text-silk">
                  {s.chooseBecause}
                </td>
              ))}
            </tr>

            <tr>
              <th className="px-4 py-3 font-mono text-[11.5px] uppercase text-copper-bright">Switch when</th>
              {selected.map((s) => (
                <td key={s.id} className="px-4 py-3 align-top text-silk-dim">
                  {s.switchWhen}
                </td>
              ))}
            </tr>

            <tr>
              <th className="px-4 py-3 font-mono text-[11.5px] uppercase text-led">Avoid if</th>
              {selected.map((s) => (
                <td key={s.id} className="px-4 py-3 align-top text-silk-dim">
                  {s.avoidIf}
                </td>
              ))}
            </tr>

            <tr>
              <th className="px-4 py-3 font-mono text-[11.5px] uppercase text-silk-dim">First command</th>
              {selected.map((s) => (
                <td key={s.id} className="px-4 py-3 align-top">
                  <code className="block overflow-x-auto rounded-[4px] border border-line bg-mask-sunken px-2.5 py-1.5 font-mono text-[11.5px] text-copper-bright">
                    {s.starterCommands[0]}
                  </code>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}

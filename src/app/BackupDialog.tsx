import { Check, Download, HardDrive, RotateCcw, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { useProgress } from '@/lib/progress'

export function BackupDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const done = useProgress((s) => s.done)
  const exportJSON = useProgress((s) => s.exportJSON)
  const importJSON = useProgress((s) => s.importJSON)
  const reset = useProgress((s) => s.reset)
  const fileRef = useRef<HTMLInputElement>(null)
  const [mode, setMode] = useState<'merge' | 'replace'>('merge')
  const [status, setStatus] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)

  const keys = Object.keys(done)
  const stats = [
    { label: 'Languages', count: keys.filter((k) => k.startsWith('lang:')).length },
    { label: 'Roadmaps', count: keys.filter((k) => k.startsWith('roadmap:')).length },
    { label: 'Architecture', count: keys.filter((k) => k.startsWith('coa:')).length },
    { label: 'Algorithms', count: keys.filter((k) => k.startsWith('algo:') || k.startsWith('track:dsa:')).length },
    { label: 'Linux & Git & HW', count: keys.filter((k) => k.startsWith('track:linux:') || k.startsWith('track:git:') || k.startsWith('track:hardware:') || k.startsWith('distro:')).length },
    { label: 'Projects & Certs', count: keys.filter((k) => k.startsWith('project:') || k.startsWith('cert:')).length },
  ]

  const onDownload = () => {
    const blob = new Blob([exportJSON()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `tracewise-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    setStatus({ kind: 'ok', text: `Exported ${keys.length} soldered items.` })
  }

  const onFile = async (file: File | undefined) => {
    if (!file) return
    try {
      const text = await file.text()
      const n = importJSON(text, mode)
      setStatus({ kind: 'ok', text: `${mode === 'merge' ? 'Merged' : 'Restored'} ${n} progress entries from ${file.name}.` })
      setConfirmReset(false)
    } catch (err) {
      setStatus({ kind: 'err', text: err instanceof Error ? err.message : 'Import failed.' })
    }
    if (fileRef.current) fileRef.current.value = ''
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          setConfirmReset(false)
          setStatus(null)
        }
        onOpenChange(next)
      }}
    >
      <DialogContent className="overflow-hidden border-copper/40 p-0">
        <div className="border-b border-line bg-mask-sunken/70 px-5 py-4">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.09em] text-copper">
            <HardDrive className="size-3.5" aria-hidden />
            Local EEPROM · Offline progress
          </div>
          <DialogTitle className="mt-1 font-display text-2xl font-[740] [font-stretch:84%]">Progress & Backup</DialogTitle>
          <DialogDescription className="mt-1 text-sm text-silk-dim">
            All study progress stays local in your browser. Export a JSON snapshot to move progress between your laptop and phone.
          </DialogDescription>
        </div>

        <div className="space-y-5 p-5">
          <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {stats.map((s) => (
              <div key={s.label} className="rounded-[4px] border border-line bg-mask-sunken/60 px-3 py-2">
                <dt className="font-mono text-[11px] text-silk-dim">{s.label}</dt>
                <dd className="mt-0.5 font-mono text-lg font-semibold text-silk tabular-nums">{s.count}</dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[5px] border border-line bg-mask/60 p-3.5">
            <div>
              <p className="text-[15px] font-semibold">Export snapshot</p>
              <p className="text-[13px] text-silk-dim">{keys.length} total soldered pads ready to save.</p>
            </div>
            <Button variant="copper" size="sm" onClick={onDownload}>
              <Download className="size-4" aria-hidden /> Download JSON
            </Button>
          </div>

          <div className="rounded-[5px] border border-line bg-mask/60 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[15px] font-semibold">Import snapshot</p>
              <div role="group" aria-label="Import mode" className="flex gap-1 font-mono text-[12px]">
                <button
                  type="button"
                  aria-pressed={mode === 'merge'}
                  onClick={() => setMode('merge')}
                  className={`rounded-[3px] border px-2 py-0.5 ${mode === 'merge' ? 'border-copper bg-copper/15 text-copper-bright' : 'border-line text-silk-dim'}`}
                >
                  Merge
                </button>
                <button
                  type="button"
                  aria-pressed={mode === 'replace'}
                  onClick={() => setMode('replace')}
                  className={`rounded-[3px] border px-2 py-0.5 ${mode === 'replace' ? 'border-copper bg-copper/15 text-copper-bright' : 'border-line text-silk-dim'}`}
                >
                  Replace
                </button>
              </div>
            </div>
            <p className="mt-1 text-[13px] text-silk-dim">
              {mode === 'merge' ? 'Combines the backup with your current progress without deleting anything.' : 'Replaces all current local progress with the selected file.'}
            </p>
            <input ref={fileRef} type="file" accept="application/json,.json" className="sr-only" onChange={(e) => void onFile(e.target.files?.[0])} />
            <Button variant="outline" size="sm" className="mt-3" onClick={() => fileRef.current?.click()}>
              <Upload className="size-4" aria-hidden /> Choose JSON file
            </Button>
          </div>

          {status && (
            <p
              role="status"
              className={`flex items-center gap-2 rounded-[4px] border px-3 py-2 text-sm ${
                status.kind === 'ok' ? 'border-ok/40 bg-ok/10 text-ok' : 'border-led/50 bg-led/10 text-led'
              }`}
            >
              {status.kind === 'ok' && <Check className="size-4 shrink-0" aria-hidden />}
              {status.text}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            {!confirmReset ? (
              <button
                type="button"
                disabled={keys.length === 0}
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 text-[13.5px] text-silk-dim hover:text-led disabled:opacity-40"
              >
                <RotateCcw className="size-3.5" aria-hidden /> Clear all progress
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-[13.5px] text-led">Erase {keys.length} items?</span>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-led text-led hover:border-led hover:text-led"
                  onClick={() => {
                    reset()
                    setConfirmReset(false)
                    setStatus({ kind: 'ok', text: 'All local progress cleared.' })
                  }}
                >
                  Confirm clear
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setConfirmReset(false)}>
                  Cancel
                </Button>
              </div>
            )}
            <Button size="sm" variant="ghost" onClick={() => onOpenChange(false)}>
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

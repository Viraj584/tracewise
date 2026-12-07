import { Award, Check, Cloud, CloudDownload, CloudUpload, Download, ExternalLink, HardDrive, RotateCcw, Upload } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { roadmapCatalog } from '@/content'
import { useProgress } from '@/lib/progress'
import { buildProgressCardSvg, pullBackupFromGist, pushBackupToGist, useStudyStore } from '@/lib/study-store'
import { normalizeTheme, useTheme } from '@/lib/theme'
import { cn } from '@/lib/utils'

type Tab = 'local' | 'gist' | 'badge'

export function BackupDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const done = useProgress((s) => s.done)
  const resetProgress = useProgress((s) => s.reset)
  const palette = useTheme((s) => s.palette)

  const notes = useStudyStore((s) => s.notes)
  const proofs = useStudyStore((s) => s.proofs)
  const goal = useStudyStore((s) => s.goal)
  const gist = useStudyStore((s) => s.gist)
  const setGistConfig = useStudyStore((s) => s.setGistConfig)
  const exportFullJSON = useStudyStore((s) => s.exportFullJSON)
  const importFullJSON = useStudyStore((s) => s.importFullJSON)
  const resetStudy = useStudyStore((s) => s.resetStudy)

  const fileRef = useRef<HTMLInputElement>(null)
  const [tab, setTab] = useState<Tab>('local')
  const [mode, setMode] = useState<'merge' | 'replace'>('merge')
  const [status, setStatus] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const [syncing, setSyncing] = useState(false)

  const keys = Object.keys(done)
  const notesCount = Object.keys(notes).length
  const proofsCount = Object.keys(proofs).filter((k) => proofs[k]?.repoUrl?.trim()).length

  const activeRoadmap = useMemo(() => (goal.roadmapId ? roadmapCatalog.find((r) => r.id === goal.roadmapId) ?? null : null), [goal.roadmapId])
  const activeGoalPct = useMemo(() => {
    if (!activeRoadmap || activeRoadmap.nodeCount === 0) return null
    const completed = activeRoadmap.nodesLite.filter((n) => `roadmap:${activeRoadmap.id}:${n.id}` in done).length
    return Math.round((completed / activeRoadmap.nodeCount) * 100)
  }, [activeRoadmap, done])

  const cardSvg = useMemo(
    () =>
      buildProgressCardSvg({
        themeId: normalizeTheme(palette),
        done,
        notesCount,
        proofsCount,
        goalTitle: activeRoadmap?.title ?? null,
        goalPct: activeGoalPct,
      }),
    [palette, done, notesCount, proofsCount, activeRoadmap, activeGoalPct],
  )

  const stats = [
    { label: 'Languages', count: keys.filter((k) => k.startsWith('lang:')).length },
    { label: 'Roadmaps', count: keys.filter((k) => k.startsWith('roadmap:')).length },
    { label: 'Architecture', count: keys.filter((k) => k.startsWith('coa:')).length },
    { label: 'Algorithms', count: keys.filter((k) => k.startsWith('algo:') || k.startsWith('track:dsa:')).length },
    { label: 'Notes & Proofs', count: notesCount + proofsCount },
    { label: 'Projects & Certs', count: keys.filter((k) => k.startsWith('project:') || k.startsWith('cert:')).length },
  ]

  const onDownloadJson = () => {
    const blob = new Blob([exportFullJSON()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `tracewise-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    setStatus({ kind: 'ok', text: `Exported ${keys.length} soldered pads, ${notesCount} notes, and ${proofsCount} proofs.` })
  }

  const onFile = async (file: File | undefined) => {
    if (!file) return
    try {
      const text = await file.text()
      const res = importFullJSON(text, mode)
      setStatus({
        kind: 'ok',
        text: `${mode === 'merge' ? 'Merged' : 'Restored'} ${res.doneCount} progress pads, ${res.notesCount} notes, and ${res.proofsCount} proofs.`,
      })
      setConfirmReset(false)
    } catch (err) {
      setStatus({ kind: 'err', text: err instanceof Error ? err.message : 'Import failed.' })
    }
    if (fileRef.current) fileRef.current.value = ''
  }

  const onGistPush = async () => {
    setSyncing(true)
    setStatus(null)
    try {
      const { gistId } = await pushBackupToGist(gist.token, gist.gistId)
      setStatus({ kind: 'ok', text: `Synced to private Gist (${gistId.slice(0, 10)}…).` })
    } catch (err) {
      setStatus({ kind: 'err', text: err instanceof Error ? err.message : 'Gist push failed.' })
    } finally {
      setSyncing(false)
    }
  }

  const onGistPull = async () => {
    setSyncing(true)
    setStatus(null)
    try {
      const res = await pullBackupFromGist(gist.token, gist.gistId, mode)
      setStatus({ kind: 'ok', text: `Pulled ${res.doneCount} pads, ${res.notesCount} notes, and ${res.proofsCount} proofs from Gist.` })
    } catch (err) {
      setStatus({ kind: 'err', text: err instanceof Error ? err.message : 'Gist pull failed.' })
    } finally {
      setSyncing(false)
    }
  }

  const onDownloadSvg = () => {
    const blob = new Blob([cardSvg], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `tracewise-pcb-card-${new Date().toISOString().slice(0, 10)}.svg`
    a.click()
    URL.revokeObjectURL(url)
    setStatus({ kind: 'ok', text: 'Downloaded shareable PCB Progress Card (SVG).' })
  }

  const onDownloadPng = () => {
    const img = new Image()
    const svgBlob = new Blob([cardSvg], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(svgBlob)
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = 1760
      canvas.height = 840
      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        canvas.toBlob((blob) => {
          if (!blob) return
          const pngUrl = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = pngUrl
          a.download = `tracewise-pcb-card-${new Date().toISOString().slice(0, 10)}.png`
          a.click()
          URL.revokeObjectURL(pngUrl)
        }, 'image/png')
      }
      URL.revokeObjectURL(url)
      setStatus({ kind: 'ok', text: 'Downloaded high-res PCB Progress Card (PNG).' })
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      setStatus({ kind: 'err', text: 'Could not render PNG in this browser — use SVG download instead.' })
    }
    img.src = url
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
      <DialogContent className="max-h-[90vh] max-w-[620px] overflow-y-auto border-copper/40 p-0">
        <div className="border-b border-line bg-mask-sunken/70 px-5 py-4">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.09em] text-copper">
            <HardDrive className="size-3.5" aria-hidden />
            Local EEPROM · Backup, Gist Sync &amp; Badge
          </div>
          <DialogTitle className="mt-1 font-display text-2xl font-[740] [font-stretch:84%]">Progress, Sync &amp; Badge</DialogTitle>
          <DialogDescription className="mt-1 text-sm text-silk-dim">
            Save your progress, personal notes, and portfolio links locally, sync across devices via a private GitHub Gist, or export a shareable PCB card.
          </DialogDescription>

          <div className="mt-3.5 flex flex-wrap gap-1.5 font-mono text-[12px]">
            {(
              [
                ['local', 'Local JSON', HardDrive],
                ['gist', 'GitHub Gist Sync', Cloud],
                ['badge', 'PCB Progress Card', Award],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setTab(id)
                  setStatus(null)
                }}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-[4px] border px-2.5 py-1.5 transition-colors',
                  tab === id
                    ? 'border-copper bg-copper/15 font-semibold text-copper-bright'
                    : 'border-line bg-mask/60 text-silk-dim hover:border-line-strong hover:text-silk',
                )}
              >
                <Icon className="size-3.5" aria-hidden />
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4 p-5">
          {tab === 'local' && (
            <>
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
                  <p className="text-[15px] font-semibold">Export full snapshot</p>
                  <p className="text-[13px] text-silk-dim">
                    {keys.length} soldered pads · {notesCount} notes · {proofsCount} portfolio links.
                  </p>
                </div>
                <Button variant="copper" size="sm" onClick={onDownloadJson}>
                  <Download className="size-4" aria-hidden /> Download JSON
                </Button>
              </div>

              <div className="rounded-[5px] border border-line bg-mask/60 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[15px] font-semibold">Import snapshot</p>
                  <div className="flex gap-1 font-mono text-[12px]">
                    <button
                      type="button"
                      aria-pressed={mode === 'merge'}
                      onClick={() => setMode('merge')}
                      className={cn(
                        'rounded-[3px] border px-2 py-0.5',
                        mode === 'merge' ? 'border-copper bg-copper/15 text-copper-bright' : 'border-line text-silk-dim',
                      )}
                    >
                      Merge
                    </button>
                    <button
                      type="button"
                      aria-pressed={mode === 'replace'}
                      onClick={() => setMode('replace')}
                      className={cn(
                        'rounded-[3px] border px-2 py-0.5',
                        mode === 'replace' ? 'border-copper bg-copper/15 text-copper-bright' : 'border-line text-silk-dim',
                      )}
                    >
                      Replace
                    </button>
                  </div>
                </div>
                <p className="mt-1 text-[13px] text-silk-dim">
                  {mode === 'merge'
                    ? 'Combines the backup with your current progress, notes, and proofs without deleting anything.'
                    : 'Replaces all current local progress and study data with the selected file.'}
                </p>
                <input ref={fileRef} type="file" accept="application/json,.json" className="sr-only" onChange={(e) => void onFile(e.target.files?.[0])} />
                <Button variant="outline" size="sm" className="mt-3" onClick={() => fileRef.current?.click()}>
                  <Upload className="size-4" aria-hidden /> Choose JSON file
                </Button>
              </div>
            </>
          )}

          {tab === 'gist' && (
            <div className="space-y-4">
              <div className="rounded-[5px] border border-line bg-mask-sunken/60 p-3.5 text-[13.5px] leading-relaxed text-silk-dim">
                <p className="font-semibold text-silk">Zero-backend cloud sync via private GitHub Gist</p>
                <p className="mt-1">
                  Create a classic Personal Access Token with only the <code className="rounded bg-mask px-1.5 py-0.5 font-mono text-[12px] text-copper-bright">gist</code> scope. Your token stays strictly inside this browser&apos;s localStorage and talks directly to <code className="font-mono text-[12px]">api.github.com</code>.
                </p>
                <a
                  href="https://github.com/settings/tokens/new?scopes=gist&description=Tracewise+Sync"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1 font-mono text-[12px] text-copper-bright hover:underline"
                >
                  Generate gist-only token on GitHub <ExternalLink className="size-3" aria-hidden />
                </a>
              </div>

              <div className="space-y-3">
                <label className="block">
                  <span className="font-mono text-[11px] uppercase tracking-[0.07em] text-silk-dim">GitHub Personal Access Token (gist scope)</span>
                  <input
                    type="password"
                    value={gist.token}
                    onChange={(e) => setGistConfig({ token: e.target.value })}
                    placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                    className="mt-1 h-9 w-full rounded-[4px] border border-line bg-mask-sunken px-3 font-mono text-[13px] text-silk outline-none focus:border-copper"
                  />
                </label>

                <label className="block">
                  <span className="font-mono text-[11px] uppercase tracking-[0.07em] text-silk-dim">
                    Gist ID <span className="normal-case text-silk-dim/70">(leave blank on first push to auto-create a private Gist)</span>
                  </span>
                  <input
                    type="text"
                    value={gist.gistId}
                    onChange={(e) => setGistConfig({ gistId: e.target.value })}
                    placeholder="Auto-filled on first push, or paste ID to pull on another device"
                    className="mt-1 h-9 w-full rounded-[4px] border border-line bg-mask-sunken px-3 font-mono text-[13px] text-silk outline-none focus:border-copper"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button variant="copper" size="sm" disabled={syncing} onClick={() => void onGistPush()}>
                  <CloudUpload className="size-4" aria-hidden /> {syncing ? 'Syncing…' : 'Push to private Gist'}
                </Button>
                <Button variant="outline" size="sm" disabled={syncing || !gist.gistId.trim()} onClick={() => void onGistPull()}>
                  <CloudDownload className="size-4" aria-hidden /> Pull &amp; Merge from Gist
                </Button>
                {gist.lastSynced && (
                  <span className="ml-auto font-mono text-[11px] text-silk-dim">
                    Last sync: {new Date(gist.lastSynced).toLocaleString()}
                  </span>
                )}
              </div>
            </div>
          )}

          {tab === 'badge' && (
            <div className="space-y-3.5">
              <p className="text-[13.5px] text-silk-dim">
                Live preview styled in your active PCB theme. Drop this into your GitHub profile README or LinkedIn post.
              </p>
              <div className="overflow-hidden rounded-[6px] border border-line bg-mask-sunken p-2">
                <img
                  src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(cardSvg)}`}
                  alt="Preview of your shareable Tracewise PCB Progress Card"
                  className="h-auto w-full rounded-[4px]"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="copper" size="sm" onClick={onDownloadPng}>
                  <Download className="size-4" aria-hidden /> Download PNG (HD)
                </Button>
                <Button variant="outline" size="sm" onClick={onDownloadSvg}>
                  <Download className="size-4" aria-hidden /> Download SVG
                </Button>
              </div>
            </div>
          )}

          {status && (
            <p
              role="status"
              className={cn(
                'flex items-center gap-2 rounded-[4px] border px-3 py-2 text-sm',
                status.kind === 'ok' ? 'border-ok/40 bg-ok/10 text-ok' : 'border-led/50 bg-led/10 text-led',
              )}
            >
              {status.kind === 'ok' && <Check className="size-4 shrink-0" aria-hidden />}
              {status.text}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            {!confirmReset ? (
              <button
                type="button"
                disabled={keys.length === 0 && notesCount === 0 && proofsCount === 0}
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 text-[13.5px] text-silk-dim hover:text-led disabled:opacity-40"
              >
                <RotateCcw className="size-3.5" aria-hidden /> Clear all progress
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[13.5px] text-led">Erase {keys.length} pads &amp; study notes?</span>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-led text-led hover:border-led hover:text-led"
                  onClick={() => {
                    resetProgress()
                    resetStudy()
                    setConfirmReset(false)
                    setStatus({ kind: 'ok', text: 'All local progress, notes, and proofs cleared.' })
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

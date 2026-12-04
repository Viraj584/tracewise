import { BrainCircuit, Check, CheckSquare, ExternalLink, FolderGit2, NotebookPen, RotateCcw, Square } from 'lucide-react'
import { useState } from 'react'
import { useStudyStore } from '@/lib/study-store'
import { cn } from '@/lib/utils'

/* ───────────── Personal Scratchpad / Notes ───────────── */

export function PersonalNoteBox({
  studyKey,
  title = 'Personal study notes',
  placeholder = 'Jot down key commands, mental models, pitfalls, or links to your own experiments…',
  compact = false,
}: {
  studyKey: string
  title?: string
  placeholder?: string
  compact?: boolean
}) {
  const note = useStudyStore((s) => s.notes[studyKey] ?? '')
  const setNote = useStudyStore((s) => s.setNote)
  const [open, setOpen] = useState(Boolean(note) && !compact)

  if (compact) {
    return (
      <div className="mt-3">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-[4px] border px-2.5 py-1 font-mono text-[12px] transition-colors',
            open || note
              ? 'border-copper/60 bg-copper/10 text-copper-bright'
              : 'border-line bg-mask-sunken/70 text-silk-dim hover:border-copper/60 hover:text-silk',
          )}
        >
          <NotebookPen className="size-3.5 text-copper" aria-hidden />
          {open ? 'Hide notes' : note ? 'My notes (saved)' : 'Add note'}
        </button>
        {open && (
          <div className="mt-2 rounded-[5px] border border-line bg-mask-sunken/80 p-3">
            <div className="mb-1.5 flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.07em] text-silk-dim">
              <span className="text-copper">{title}</span>
              <span>{note.length > 0 ? 'Saved locally · included in backup' : 'Local EEPROM scratchpad'}</span>
            </div>
            <textarea
              value={note}
              onChange={(e) => setNote(studyKey, e.target.value)}
              rows={3}
              placeholder={placeholder}
              className="w-full resize-y rounded-[4px] border border-line bg-mask p-2.5 font-mono text-[13px] leading-relaxed text-silk outline-none focus:border-copper"
            />
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="rounded-[6px] border border-line bg-mask-raised/45 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 font-mono text-[11.5px] uppercase tracking-[0.08em] text-copper">
          <NotebookPen className="size-3.5" aria-hidden /> {title}
        </span>
        <span className="font-mono text-[11px] text-silk-dim">
          {note.length > 0 ? `${note.length} chars · auto-saved locally` : 'Included in JSON & Gist backup'}
        </span>
      </div>
      <textarea
        value={note}
        onChange={(e) => setNote(studyKey, e.target.value)}
        rows={4}
        placeholder={placeholder}
        className="mt-2.5 w-full resize-y rounded-[4px] border border-line bg-mask-sunken p-3 font-mono text-[13px] leading-relaxed text-silk outline-none focus:border-copper"
      />
    </div>
  )
}

/* ───────────── Proof-of-Work Portfolio Tracker ───────────── */

const PROOF_CHECKLIST = [
  { id: 'built', label: 'Built a hands-on exercise or mini-project using this skill' },
  { id: 'readme', label: 'Documented setup, architecture decisions, and trade-offs in README' },
  { id: 'tested', label: 'Tested edge cases or failure modes and verified outputs' },
  { id: 'published', label: 'Pushed clean code to a public repository for your portfolio' },
] as const

export function ProofOfWorkBox({ studyKey, topicTitle }: { studyKey: string; topicTitle: string }) {
  const proof = useStudyStore((s) => s.proofs[studyKey])
  const setProof = useStudyStore((s) => s.setProof)
  const toggleProofCheck = useStudyStore((s) => s.toggleProofCheck)

  const repoUrl = proof?.repoUrl ?? ''
  const liveUrl = proof?.liveUrl ?? ''
  const summary = proof?.summary ?? ''
  const checks = proof?.checks ?? {}
  const doneChecks = PROOF_CHECKLIST.filter((c) => checks[c.id]).length

  return (
    <div className="rounded-[6px] border border-line bg-mask-raised/45 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 font-mono text-[11.5px] uppercase tracking-[0.08em] text-copper">
          <FolderGit2 className="size-3.5" aria-hidden /> Proof-of-work portfolio log
        </span>
        <span className="font-mono text-[11.5px] text-silk-dim tabular-nums">
          {doneChecks}/{PROOF_CHECKLIST.length} deliverables
        </span>
      </div>
      <p className="mt-1 text-[13.5px] text-silk-dim">
        Attach the repository where you applied <strong className="text-silk">{topicTitle}</strong> so finishing this roadmap doubles as your engineering portfolio.
      </p>

      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
        <label className="block">
          <span className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-silk-dim">GitHub Repo URL</span>
          <div className="mt-1 flex items-center gap-1.5">
            <input
              type="url"
              value={repoUrl}
              onChange={(e) => setProof(studyKey, { repoUrl: e.target.value })}
              placeholder="https://github.com/you/project"
              className="h-9 min-w-0 flex-1 rounded-[4px] border border-line bg-mask-sunken px-2.5 font-mono text-[12.5px] text-silk outline-none focus:border-copper"
            />
            {repoUrl.startsWith('http') && (
              <a
                href={repoUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="Open repository"
                className="grid size-9 shrink-0 place-items-center rounded-[4px] border border-line bg-mask-sunken text-copper-bright hover:border-copper"
              >
                <ExternalLink className="size-3.5" aria-hidden />
              </a>
            )}
          </div>
        </label>

        <label className="block">
          <span className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-silk-dim">Live Demo / Write-up URL (optional)</span>
          <input
            type="url"
            value={liveUrl}
            onChange={(e) => setProof(studyKey, { liveUrl: e.target.value })}
            placeholder="https://demo.yourdomain.com"
            className="mt-1 h-9 w-full rounded-[4px] border border-line bg-mask-sunken px-2.5 font-mono text-[12.5px] text-silk outline-none focus:border-copper"
          />
        </label>
      </div>

      <label className="mt-2.5 block">
        <span className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-silk-dim">What you built &amp; verified</span>
        <input
          type="text"
          value={summary}
          onChange={(e) => setProof(studyKey, { summary: e.target.value })}
          placeholder="e.g. Containerized FastAPI service with multi-stage Dockerfile & GitHub Actions CI"
          className="mt-1 h-9 w-full rounded-[4px] border border-line bg-mask-sunken px-2.5 text-[13px] text-silk outline-none focus:border-copper"
        />
      </label>

      <ul className="mt-3 space-y-1.5">
        {PROOF_CHECKLIST.map((item) => {
          const checked = Boolean(checks[item.id])
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => toggleProofCheck(studyKey, item.id)}
                className="flex w-full items-center gap-2 rounded-[4px] px-1.5 py-1 text-left text-[13.5px] transition-colors hover:bg-mask-sunken/70"
              >
                {checked ? (
                  <CheckSquare className="size-4 shrink-0 text-ok" aria-hidden />
                ) : (
                  <Square className="size-4 shrink-0 text-silk-dim" aria-hidden />
                )}
                <span className={checked ? 'text-silk-dim line-through' : 'text-silk'}>{item.label}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/* ───────────── Quick Recall Checkpoint (Feeds Spaced Repetition) ───────────── */

export interface RecallCard {
  question: string
  answer: string
}

export function RecallCheckpoint({
  studyKey,
  cards,
  heading = 'Quick recall check',
}: {
  studyKey: string
  cards: RecallCard[]
  heading?: string
}) {
  const recordReview = useStudyStore((s) => s.recordReview)
  const [idx, setIdx] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [rated, setRated] = useState<'again' | 'good' | null>(null)

  if (cards.length === 0) return null
  const card = cards[idx % cards.length]

  const nextCard = () => {
    setIdx((x) => (x + 1) % cards.length)
    setRevealed(false)
  }

  return (
    <div className="rounded-[6px] border border-line bg-mask-raised/45 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 font-mono text-[11.5px] uppercase tracking-[0.08em] text-copper">
          <BrainCircuit className="size-3.5" aria-hidden /> {heading}
        </span>
        <span className="font-mono text-[11px] text-silk-dim">
          Card {(idx % cards.length) + 1} / {cards.length} · Feeds Spaced Repetition
        </span>
      </div>

      <p className="mt-2.5 text-[15px] font-semibold leading-snug text-silk">{card.question}</p>

      {revealed ? (
        <div className="mt-3 rounded-[4px] border border-copper/40 bg-mask-sunken p-3 text-[14px] leading-relaxed text-silk-dim">
          {card.answer}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setRevealed(true)}
          className="mt-3 rounded-[4px] border border-copper/50 bg-copper/10 px-3 py-1.5 font-mono text-[12px] font-semibold text-copper-bright hover:bg-copper/20"
        >
          Reveal answer &amp; check yourself
        </button>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11.5px]">
          {revealed && (
            <>
              <button
                type="button"
                onClick={() => {
                  recordReview(studyKey, 'again')
                  setRated('again')
                }}
                className="inline-flex items-center gap-1 rounded-[3px] border border-led/50 bg-led/10 px-2.5 py-1 text-led hover:bg-led/20"
              >
                <RotateCcw className="size-3" aria-hidden /> Need review (1d)
              </button>
              <button
                type="button"
                onClick={() => {
                  recordReview(studyKey, 'good')
                  setRated('good')
                }}
                className="inline-flex items-center gap-1 rounded-[3px] border border-ok/50 bg-ok/10 px-2.5 py-1 text-ok hover:bg-ok/20"
              >
                <Check className="size-3" aria-hidden /> Got it (+SRS)
              </button>
            </>
          )}
          {rated && (
            <span className="text-[11px] text-silk-dim">
              {rated === 'good' ? 'Scheduled for next SRS interval.' : 'Queued for tomorrow’s review.'}
            </span>
          )}
        </div>

        {cards.length > 1 && (
          <button
            type="button"
            onClick={nextCard}
            className="font-mono text-[12px] text-copper-bright hover:underline"
          >
            Next question →
          </button>
        )}
      </div>
    </div>
  )
}

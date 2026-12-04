import { Bookmark, Download, ExternalLink, FolderGit2, NotebookPen, Search, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { BoardPanel, SectionRule } from '@/components/ui/board'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/ui/page'
import { resolveProgressKey } from '@/lib/progress'
import { useStudyStore } from '@/lib/study-store'

export default function NotesVaultPage() {
  const notes = useStudyStore((s) => s.notes)
  const proofs = useStudyStore((s) => s.proofs)
  const bookmarks = useStudyStore((s) => s.bookmarks)
  const setNote = useStudyStore((s) => s.setNote)
  const toggleBookmark = useStudyStore((s) => s.toggleBookmark)
  const [q, setQ] = useState('')

  const noteEntries = useMemo(
    () =>
      Object.entries(notes)
        .map(([key, text]) => ({ key, text, info: resolveProgressKey(key) }))
        .filter((item) => {
          const query = q.trim().toLowerCase()
          if (!query) return true
          return (
            item.text.toLowerCase().includes(query) ||
            item.info.label.toLowerCase().includes(query) ||
            item.info.category.toLowerCase().includes(query)
          )
        }),
    [notes, q],
  )

  const proofEntries = useMemo(
    () =>
      Object.entries(proofs)
        .filter(([, p]) => p.repoUrl?.trim() || p.summary?.trim())
        .map(([key, proof]) => ({ key, proof, info: resolveProgressKey(key) }))
        .filter((item) => {
          const query = q.trim().toLowerCase()
          if (!query) return true
          return (
            (item.proof.repoUrl ?? '').toLowerCase().includes(query) ||
            (item.proof.summary ?? '').toLowerCase().includes(query) ||
            item.info.label.toLowerCase().includes(query)
          )
        }),
    [proofs, q],
  )

  const bookmarkEntries = useMemo(
    () =>
      Object.entries(bookmarks)
        .map(([key, b]) => ({ key, ...b }))
        .filter((b) => !q.trim() || b.title.toLowerCase().includes(q.trim().toLowerCase())),
    [bookmarks, q],
  )

  const exportMarkdown = () => {
    const lines: string[] = [
      `# Tracewise Personal Study Handbook`,
      ``,
      `Exported on ${new Date().toISOString().slice(0, 10)}`,
      ``,
    ]
    if (noteEntries.length > 0) {
      lines.push(`## Study Notes (${noteEntries.length})`, ``)
      for (const n of noteEntries) {
        lines.push(`### ${n.info.label} (${n.info.category})`, ``, n.text.trim(), ``)
      }
    }
    if (proofEntries.length > 0) {
      lines.push(`## Proof-of-Work Projects (${proofEntries.length})`, ``)
      for (const p of proofEntries) {
        lines.push(`- **${p.info.label}** (${p.info.category})`)
        if (p.proof.repoUrl) lines.push(`  - Repo: ${p.proof.repoUrl}`)
        if (p.proof.liveUrl) lines.push(`  - Demo: ${p.proof.liveUrl}`)
        if (p.proof.summary) lines.push(`  - Summary: ${p.proof.summary}`)
      }
      lines.push(``)
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `tracewise-study-handbook-${new Date().toISOString().slice(0, 10)}.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      <PageHeader
        title="Notes & Bookmarks Vault"
        lede="Search and edit every personal note, proof-of-work write-up, and bookmark across all 56 languages, 27 roadmaps, and 77 algorithms—and export your personal Markdown handbook."
        aside={
          <Button variant="copper" size="sm" onClick={exportMarkdown} disabled={noteEntries.length === 0 && proofEntries.length === 0}>
            <Download className="size-4" aria-hidden /> Export Markdown (.md)
          </Button>
        }
      />

      {/* Search bar */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <label className="relative flex-1 max-w-md">
          <span className="sr-only">Search notes</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-silk-dim" aria-hidden />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filter notes, repos, or topics…"
            className="h-10 w-full rounded-[5px] border border-line bg-mask-sunken pl-9 pr-3 text-[14.5px] text-silk outline-none focus:border-copper"
          />
        </label>
        <div className="flex flex-wrap gap-3 font-mono text-[12px] text-silk-dim">
          <span>{Object.keys(notes).length} notes</span>
          <span>·</span>
          <span>{proofEntries.length} proofs</span>
          <span>·</span>
          <span>{bookmarkEntries.length} bookmarks</span>
        </div>
      </div>

      {/* Study Notes */}
      <section aria-labelledby="notes-heading">
        <SectionRule id="notes-heading" title="Personal study notes" note="Auto-saved locally & included in JSON / Gist backups" />
        {noteEntries.length === 0 ? (
          <BoardPanel className="p-6 text-[15px] text-silk-dim">
            <p className="flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.08em] text-copper">
              <NotebookPen className="size-4" aria-hidden /> No notes yet
            </p>
            <p className="mt-2 max-w-[64ch]">
              Open any lesson, algorithm, or roadmap study page and click <strong className="text-silk">Add note</strong> to jot down commands, trade-offs, or interview tricks. Every note appears here automatically.
            </p>
          </BoardPanel>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {noteEntries.map((n) => (
              <BoardPanel key={n.key} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-copper">{n.info.category}</span>
                    <h3 className="font-display text-lg font-[720] [font-stretch:84%]">
                      <Link to={n.info.href} className="hover:text-copper-bright">
                        {n.info.label}
                      </Link>
                    </h3>
                  </div>
                  <button
                    type="button"
                    aria-label={`Delete note for ${n.info.label}`}
                    onClick={() => setNote(n.key, '')}
                    className="rounded-[4px] border border-line p-1.5 text-silk-dim hover:border-led hover:text-led"
                  >
                    <Trash2 className="size-3.5" aria-hidden />
                  </button>
                </div>
                <textarea
                  value={n.text}
                  onChange={(e) => setNote(n.key, e.target.value)}
                  rows={4}
                  aria-label={`Edit note for ${n.info.label}`}
                  className="mt-2.5 w-full resize-y rounded-[4px] border border-line bg-mask-sunken p-2.5 font-mono text-[13px] leading-relaxed text-silk outline-none focus:border-copper"
                />
              </BoardPanel>
            ))}
          </div>
        )}
      </section>

      {/* Proof-of-Work & Bookmarks */}
      {(proofEntries.length > 0 || bookmarkEntries.length > 0) && (
        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          {proofEntries.length > 0 && (
            <section>
              <SectionRule title="Logged proof-of-work repos" note="Synced with your Portfolio page" />
              <ul className="space-y-3">
                {proofEntries.map((p) => (
                  <li key={p.key} className="rounded-[6px] border border-line bg-mask-raised/55 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <Link to={p.info.href} className="font-semibold text-silk hover:text-copper-bright">
                        {p.info.label}
                      </Link>
                      <span className="font-mono text-[11px] uppercase text-copper">{p.info.category}</span>
                    </div>
                    {p.proof.summary && <p className="mt-1 text-[13.5px] text-silk-dim">{p.proof.summary}</p>}
                    {p.proof.repoUrl && (
                      <a
                        href={p.proof.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 inline-flex items-center gap-1.5 font-mono text-[12px] text-copper-bright hover:underline"
                      >
                        <FolderGit2 className="size-3.5" aria-hidden /> {p.proof.repoUrl} <ExternalLink className="size-3" aria-hidden />
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {bookmarkEntries.length > 0 && (
            <section>
              <SectionRule title="Saved bookmarks" note="Quick-access pinboard" />
              <ul className="divide-y divide-line border-y border-line">
                {bookmarkEntries.map((b) => (
                  <li key={b.key} className="flex items-center justify-between gap-3 py-2.5">
                    <Link to={b.href} className="flex items-center gap-2 text-silk hover:text-copper-bright">
                      <Bookmark className="size-3.5 text-copper" aria-hidden />
                      <span>{b.title}</span>
                      <span className="font-mono text-[11px] text-silk-dim">({b.kind})</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleBookmark(b.key, b)}
                      className="font-mono text-[11.5px] text-silk-dim hover:text-led"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  )
}

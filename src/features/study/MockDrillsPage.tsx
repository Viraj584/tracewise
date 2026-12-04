import { BrainCircuit, CheckCircle2, Clock, Play, RotateCcw, Trophy } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { BoardPanel, SectionRule } from '@/components/ui/board'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/ui/page'
import { loadRoadmap, roadmapCatalog, tracks } from '@/content'
import { ALGORITHMS } from '@/content/algorithms/catalog'
import { useStudyStore } from '@/lib/study-store'
import { cn } from '@/lib/utils'

interface DrillQuestion {
  studyKey: string
  category: string
  prompt: string
  rubric: string
  href: string
}

async function buildDrillQuestions(trackId: string, count: number): Promise<DrillQuestion[]> {
  const pool: DrillQuestion[] = []

  if (trackId === 'dsa') {
    for (const a of ALGORITHMS) {
      pool.push({
        studyKey: `algo:${a.id}`,
        category: a.category,
        prompt: `Explain how "${a.name}" works, when to reach for it, and state its core invariant & time/space complexity.`,
        rubric: `Verify you named the core invariant, worst/average complexity, edge cases (empty/duplicates), and prerequisites (${a.prereqs.length ? a.prereqs.join(', ') : 'none'}).`,
        href: `/dsa/algorithms/${a.id}`,
      })
    }
  } else if (trackId === 'systems') {
    for (const t of tracks) {
      const base = t.id === 'linux' ? '/linux' : t.id === 'git' ? '/git' : t.id === 'hardware' ? '/hardware' : '/dsa'
      for (const [si, s] of t.stages.entries()) {
        for (const l of s.lessons) {
          pool.push({
            studyKey: `track:${t.id}:s${si}:${l.id}`,
            category: `${t.title} · ${s.title}`,
            prompt: `Walk through "${l.title}" — what problem does it solve and what commands or concepts matter most?`,
            rubric: `${l.summary}${l.topics.length ? ` Key points: ${l.topics.join(', ')}.` : ''}`,
            href: `${base}#s${si}-${l.id}`,
          })
        }
      }
    }
  } else {
    const rm = await loadRoadmap(trackId)
    if (rm) {
      for (const n of rm.nodes) {
        pool.push({
          studyKey: `roadmap:${rm.id}:${n.id}`,
          category: `${rm.title} · ${n.level}`,
          prompt: `Interview check: Explain "${n.title}" in production — what does it solve, what breaks if you misconfigure it, and which subtopics must you master?`,
          rubric: `${n.summary}${n.topics.length ? ` Core topics: ${n.topics.join(' · ')}.` : ''}`,
          href: `/roadmaps/${rm.id}/${n.id}`,
        })
      }
    }
  }

  const shuffled = [...pool].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, Math.min(count, shuffled.length))
}

export default function MockDrillsPage() {
  const pinnedRoadmap = useStudyStore((s) => s.goal.roadmapId)
  const drillHistory = useStudyStore((s) => s.drillHistory)
  const recordReview = useStudyStore((s) => s.recordReview)
  const recordDrill = useStudyStore((s) => s.recordDrill)
  const logStudyMinutes = useStudyStore((s) => s.logStudyMinutes)

  const [trackId, setTrackId] = useState<string>(() => pinnedRoadmap || 'devops')
  const [durationMin, setDurationMin] = useState(15)
  const [qCount, setQCount] = useState(5)

  const [questions, setQuestions] = useState<DrillQuestion[]>([])
  const [idx, setIdx] = useState(0)
  const [notesDraft, setNotesDraft] = useState('')
  const [revealed, setRevealed] = useState(false)
  const [score, setScore] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(0)
  const [phase, setPhase] = useState<'setup' | 'active' | 'done'>('setup')

  useEffect(() => {
    if (phase !== 'active') return
    if (secondsLeft <= 0) {
      setPhase('done')
      return
    }
    const id = window.setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000)
    return () => window.clearInterval(id)
  }, [phase, secondsLeft])

  const trackLabel =
    trackId === 'dsa'
      ? 'DSA & Algorithms'
      : trackId === 'systems'
        ? 'Linux, Git & Hardware'
        : roadmapCatalog.find((r) => r.id === trackId)?.title ?? trackId

  const startDrill = async () => {
    const qs = await buildDrillQuestions(trackId, qCount)
    setQuestions(qs)
    setIdx(0)
    setScore(0)
    setNotesDraft('')
    setRevealed(false)
    setSecondsLeft(durationMin * 60)
    setPhase('active')
  }

  const grade = (gradeVal: 'strong' | 'partial' | 'missed') => {
    const q = questions[idx]
    const pts = gradeVal === 'strong' ? 1 : gradeVal === 'partial' ? 0.5 : 0
    const nextScore = score + pts
    setScore(nextScore)
    if (q) {
      recordReview(q.studyKey, gradeVal === 'strong' ? 'good' : 'again')
    }

    if (idx + 1 >= questions.length) {
      const elapsedSec = Math.max(30, durationMin * 60 - secondsLeft)
      recordDrill({ track: trackLabel, score: nextScore, total: questions.length, durationSec: elapsedSec })
      logStudyMinutes(Math.max(1, Math.round(elapsedSec / 60)))
      setPhase('done')
    } else {
      setIdx((i) => i + 1)
      setNotesDraft('')
      setRevealed(false)
    }
  }

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const ss = String(secondsLeft % 60).padStart(2, '0')

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      <PageHeader
        title="Timed Mock Drills"
        lede="Pressure-test your recall across your pinned roadmap, DSA patterns, or Linux/Git/Hardware fundamentals. Missed prompts automatically queue into Spaced Repetition."
      />

      {phase === 'setup' && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          <BoardPanel className="p-5">
            <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.09em] text-copper">
              <BrainCircuit className="size-3.5" aria-hidden /> Configure drill session
            </p>
            <div className="mt-4 space-y-4">
              <label className="block">
                <span className="font-mono text-[11.5px] uppercase text-silk-dim">Subject / Role Track</span>
                <select
                  value={trackId}
                  onChange={(e) => setTrackId(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-[5px] border border-line-strong bg-mask-sunken px-3 font-mono text-[13px] text-silk outline-none focus:border-copper"
                >
                  <option value="dsa">DSA &amp; Algorithms (77 patterns)</option>
                  <option value="systems">Linux, Git &amp; Hardware Fundamentals</option>
                  {roadmapCatalog.map((r) => (
                    <option key={r.id} value={r.id}>
                      Roadmap: {r.title}
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid gap-4 sm:grid-cols-2 font-mono text-[12px]">
                <div>
                  <span className="text-[11px] uppercase text-silk-dim">Time limit</span>
                  <div className="mt-1.5 flex gap-1.5">
                    {[10, 15, 30].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setDurationMin(m)}
                        className={cn(
                          'flex-1 rounded-[4px] border py-2',
                          durationMin === m ? 'border-copper bg-copper font-bold text-mask' : 'border-line bg-mask-sunken text-silk-dim hover:text-silk',
                        )}
                      >
                        {m} min
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="text-[11px] uppercase text-silk-dim">Questions</span>
                  <div className="mt-1.5 flex gap-1.5">
                    {[5, 8, 12].map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setQCount(c)}
                        className={cn(
                          'flex-1 rounded-[4px] border py-2',
                          qCount === c ? 'border-copper bg-copper font-bold text-mask' : 'border-line bg-mask-sunken text-silk-dim hover:text-silk',
                        )}
                      >
                        {c} prompts
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <Button variant="copper" onClick={startDrill} className="mt-2">
                <Play className="size-4" aria-hidden /> Start {durationMin}-min Mock Drill
              </Button>
            </div>
          </BoardPanel>

          <BoardPanel className="p-5">
            <SectionRule title="Recent drill scores" note="Saved in your local EEPROM" />
            {drillHistory.length === 0 ? (
              <p className="text-[14px] text-silk-dim">Complete your first mock drill to track score progression over time.</p>
            ) : (
              <ul className="divide-y divide-line font-mono text-[12.5px]">
                {drillHistory.slice(0, 6).map((d) => (
                  <li key={d.id} className="flex items-center justify-between gap-2 py-2">
                    <div>
                      <span className="font-semibold text-silk">{d.track}</span>
                      <span className="block text-[11px] text-silk-dim">
                        {new Date(d.date).toLocaleDateString()} · {Math.round(d.durationSec / 60)}m
                      </span>
                    </div>
                    <span className="rounded-[3px] border border-copper/45 bg-copper/10 px-2 py-0.5 font-bold text-copper-bright">
                      {d.score} / {d.total}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </BoardPanel>
        </div>
      )}

      {phase === 'active' && questions[idx] && (
        <BoardPanel className="mx-auto max-w-[820px] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3.5 font-mono text-[12px]">
            <span className="text-copper">
              {trackLabel} · Prompt {idx + 1} / {questions.length}
            </span>
            <span className={cn('inline-flex items-center gap-1.5 font-bold tabular-nums', secondsLeft < 60 ? 'text-led' : 'text-silk')}>
              <Clock className="size-3.5 text-copper" aria-hidden /> {mm}:{ss}
            </span>
          </div>

          <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.07em] text-silk-dim">{questions[idx].category}</p>
          <h2 className="mt-1 font-display text-2xl font-[730] leading-snug [font-stretch:84%]">{questions[idx].prompt}</h2>

          <textarea
            value={notesDraft}
            onChange={(e) => setNotesDraft(e.target.value)}
            rows={4}
            placeholder="Sketch your answer, trade-offs, commands, or complexity before revealing the rubric…"
            className="mt-4 w-full resize-y rounded-[5px] border border-line bg-mask-sunken p-3 font-mono text-[13px] text-silk outline-none focus:border-copper"
          />

          {!revealed ? (
            <div className="mt-4 flex items-center justify-between">
              <Button variant="copper" size="sm" onClick={() => setRevealed(true)}>
                Reveal grading rubric
              </Button>
              <button type="button" onClick={() => setPhase('setup')} className="font-mono text-[12px] text-silk-dim hover:text-silk">
                Abort drill
              </button>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              <div className="rounded-[5px] border border-copper/45 bg-mask-sunken p-4">
                <p className="font-mono text-[11px] uppercase text-copper">Rubric &amp; Key Points</p>
                <p className="mt-1.5 text-[14.5px] leading-relaxed text-silk">{questions[idx].rubric}</p>
                <Link to={questions[idx].href} target="_blank" className="mt-2 inline-block font-mono text-[12px] text-copper-bright hover:underline">
                  Open full study reference in new tab →
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-2 font-mono text-[12px]">
                <span className="text-silk-dim">Self-grade:</span>
                <button
                  type="button"
                  onClick={() => grade('missed')}
                  className="rounded-[4px] border border-led/60 bg-led/15 px-3 py-1.5 font-semibold text-led hover:bg-led/25"
                >
                  Missed (0 pts · SRS 1d)
                </button>
                <button
                  type="button"
                  onClick={() => grade('partial')}
                  className="rounded-[4px] border border-copper/60 bg-copper/15 px-3 py-1.5 font-semibold text-copper-bright hover:bg-copper/25"
                >
                  Partial (0.5 pts · SRS 1d)
                </button>
                <button
                  type="button"
                  onClick={() => grade('strong')}
                  className="rounded-[4px] border border-ok/60 bg-ok/15 px-3 py-1.5 font-semibold text-ok hover:bg-ok/25"
                >
                  Strong (1 pt · +SRS)
                </button>
              </div>
            </div>
          )}
        </BoardPanel>
      )}

      {phase === 'done' && (
        <BoardPanel className="mx-auto max-w-[680px] p-6 text-center">
          <Trophy className="mx-auto size-10 text-copper-bright" aria-hidden />
          <h2 className="mt-3 font-display text-3xl font-[760] [font-stretch:84%]">Drill complete!</h2>
          <p className="mt-2 font-mono text-2xl font-bold text-copper-bright">
            {score} / {questions.length} ({questions.length ? Math.round((score / questions.length) * 100) : 0}%)
          </p>
          <p className="mt-2 text-[14.5px] text-silk-dim">
            Logged to your Copper Study Heatmap and Spaced Repetition queue. Any missed topics will surface for review tomorrow.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Button variant="copper" size="sm" onClick={startDrill}>
              <RotateCcw className="size-4" aria-hidden /> Run another drill
            </Button>
            <Button variant="outline" size="sm" onClick={() => setPhase('setup')}>
              <CheckCircle2 className="size-4" aria-hidden /> Change track
            </Button>
          </div>
        </BoardPanel>
      )}
    </div>
  )
}

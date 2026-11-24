import { useState } from 'react'
import { ExternalLink, GraduationCap, ListVideo, Play } from 'lucide-react'
import { mediaFor } from '@/content/media'
import type { MediaLink } from '@/content/schema'
import { LevelTag, Tag } from '@/components/ui/tag'

const ytId = (u: string) => u.match(/[?&]v=([\w-]{11})/)?.[1]
const listId = (u: string) => u.match(/[?&]list=([\w-]+)/)?.[1]
const host = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

/** Courses and YouTube tutorials for one subject. Renders nothing when none are verified yet. */
export function MediaShelf({ mediaKey, heading = true }: { mediaKey: string; heading?: boolean }) {
  const items = mediaFor(mediaKey)
  if (!items.length) return null
  const courses = items.filter((m) => m.kind === 'course')
  const videos = items.filter((m) => m.kind !== 'course')
  return (
    <div className="space-y-12">
      {videos.length > 0 && (
        <section aria-labelledby={`${mediaKey}-videos`}>
          {heading && (
            <h2 id={`${mediaKey}-videos`} className="mb-4 text-3xl font-[720] [font-stretch:84%]">
              Video tutorials
            </h2>
          )}
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {videos.map((v) => (
              <li key={v.url}>
                <VideoCard v={v} />
              </li>
            ))}
          </ul>
        </section>
      )}
      {courses.length > 0 && (
        <section aria-labelledby={`${mediaKey}-courses`}>
          {heading && (
            <h2 id={`${mediaKey}-courses`} className="mb-4 text-3xl font-[720] [font-stretch:84%]">
              Courses
            </h2>
          )}
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-x-8 md:grid-cols-2">
            {courses.map((c) => (
              <li key={c.url} className="border-b border-line">
                <a href={c.url} target="_blank" rel="noreferrer" className="group -mx-2 flex gap-4 rounded-[4px] px-2 py-4 hover:bg-mask-raised">
                  <span className="grid size-10 shrink-0 place-items-center rounded-[4px] border border-line-strong bg-mask-sunken text-copper" aria-hidden>
                    <GraduationCap className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-3">
                      <span className="font-semibold text-silk group-hover:text-copper-bright">{c.title}</span>
                      <ExternalLink className="mt-1 size-3.5 shrink-0 text-silk-dim" aria-hidden />
                    </span>
                    <span className="block text-[14px] text-silk-dim">
                      {c.by} · {host(c.url)}
                    </span>
                    <span className="mt-1 block text-[15px] text-silk-dim">{c.note}</span>
                    <span className="mt-2 flex flex-wrap gap-1.5">
                      {c.level && <LevelTag level={c.level} />}
                      <Tag>{c.free ? 'free' : 'paid'}</Tag>
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

/** Thumbnail that swaps to a privacy-enhanced YouTube player on click; nothing loads from YouTube's player until then. */
function VideoCard({ v }: { v: MediaLink }) {
  const [playing, setPlaying] = useState(false)
  const id = ytId(v.url)
  const list = listId(v.url)
  const src = id
    ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`
    : list
      ? `https://www.youtube-nocookie.com/embed/videoseries?list=${list}&autoplay=1&rel=0`
      : null
  const thumb = id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : v.thumb
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-[6px] border border-line bg-mask-raised/60">
      <div className="relative aspect-video bg-mask-sunken">
        {playing && src ? (
          <iframe
            src={src}
            title={v.title}
            className="absolute inset-0 size-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0 block size-full" aria-label={`Play ${v.title}`}>
            {thumb && <img src={thumb} alt="" loading="lazy" className="size-full object-cover opacity-90 transition-opacity group-hover:opacity-100" />}
            <span className="absolute inset-0 grid place-items-center">
              <span className="grid size-12 place-items-center rounded-full bg-mask/80 text-copper-bright ring-1 ring-line-strong transition-transform group-hover:scale-110">
                {v.kind === 'playlist' ? <ListVideo className="size-5" /> : <Play className="ml-0.5 size-5 fill-current" />}
              </span>
            </span>
          </button>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <h3 className="line-clamp-2 font-semibold leading-snug text-silk" title={v.title}>
          {v.title}
        </h3>
        <p className="text-[14px] text-silk-dim">
          {v.by}
          {v.kind === 'playlist' && ' · playlist'}
        </p>
        <p className="line-clamp-3 text-[14.5px] text-silk-dim">{v.note}</p>
        <span className="mt-auto flex items-center justify-between gap-2 pt-3">
          {v.level ? <LevelTag level={v.level} /> : <span />}
          <a href={v.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[13.5px] text-silk-dim hover:text-copper-bright">
            YouTube <ExternalLink className="size-3.5" aria-hidden />
          </a>
        </span>
      </div>
    </article>
  )
}

import type { MediaLink } from './schema'
import data from './media.json'

const media = data as Record<string, MediaLink[]>

/** Verified courses and videos for a subject key (lang:rust, roadmap:frontend, track:git, distro:arch, coa, coa:<chapter>). */
export const mediaFor = (key: string): MediaLink[] => media[key] ?? []

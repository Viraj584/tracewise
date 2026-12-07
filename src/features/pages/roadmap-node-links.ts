import { books, byId, certifications, languageCatalog, type LanguageMeta } from '@/content'
import { ALGORITHMS } from '@/content/algorithms/catalog'
import { mediaFor } from '@/content/media'
import { repoData } from '@/content/repos'
import type { Book, Certification, MediaLink, ProjectIdea, RepoEntry, Roadmap, RoadmapNode, StageGuide, SubjectGuide } from '@/content/schema'

export interface InternalModuleLink {
  title: string
  kind: string
  to: string
  reason: string
}

export interface NodeContext {
  phaseIndex: number
  phaseTitle: string | null
  phaseNodes: RoadmapNode[]
  stageGuide: StageGuide | null
  prereqNodes: RoadmapNode[]
  unlockNodes: RoadmapNode[]
  relatedLanguages: LanguageMeta[]
  internalModules: InternalModuleLink[]
  relatedProjects: ProjectIdea[]
  relatedBooks: Book[]
  relatedMedia: MediaLink[]
  relatedRepos: RepoEntry[]
  relatedCerts: Certification[]
  prevNode: RoadmapNode | null
  nextNode: RoadmapNode | null
}

const STOPWORDS = new Set([
  'and', 'the', 'for', 'with', 'from', 'into', 'that', 'this', 'your', 'using', 'over', 'data',
  'core', 'basics', 'fundamentals', 'introduction', 'advanced', 'modern', 'engineering', 'design',
  'systems', 'building', 'working', 'patterns', 'concepts', 'practices', 'models', 'tools', 'code',
])

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#.-]+/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w))
}

function overlapScore(nodeTokens: Set<string>, haystack: string): number {
  const words = tokenize(haystack)
  let hits = 0
  const seen = new Set<string>()
  for (const w of words) {
    if (nodeTokens.has(w) && !seen.has(w)) {
      seen.add(w)
      hits++
    }
  }
  return hits
}

/** Match internal Tracewise tracks/pages that directly teach this roadmap node. */
function findInternalModules(r: Roadmap, n: RoadmapNode): InternalModuleLink[] {
  const text = `${n.title} ${n.summary} ${n.topics.join(' ')}`.toLowerCase()
  const links: InternalModuleLink[] = []
  const add = (item: InternalModuleLink) => {
    if (!links.some((x) => x.to === item.to)) links.push(item)
  }

  if (/\b(linux|systemd|bash|shell|posix|kernel|chmod|cron|ubuntu|debian|arch|fedora|distro|cgroup|namespace)\b/.test(text)) {
    add({ title: 'Linux Mastery & 22 Distros', kind: 'Track', to: '/linux', reason: 'Full staged Linux curriculum, shell tooling, and distro guides.' })
  }
  if (/\b(git|branch|rebase|merge|semver|pull request|commit|bisect|version control)\b/.test(text)) {
    add({ title: 'Git Mastery Track', kind: 'Track', to: '/git', reason: 'Branching models, rebasing, reflog recovery, and Git internals.' })
  }
  if (/\b(cpu|cache|dram|virtual memory|page table|tlb|pipeline|transistor|cmos|alu|pcie|dma|nvme|gpu|warp|elf|linker|boot|uefi|isa|assembly|register)\b/.test(text)) {
    add({ title: 'Computer Organisation & Architecture (3D)', kind: '3D Guide', to: '/coa', reason: 'Interactive 3D machine chapters and hardware simulators.' })
  }
  if (/\b(microcontroller|esp32|stm32|arduino|pcb|i2c|spi|uart|pwm|gpio|oscilloscope|sensor|breadboard|circuit|fpga|verilog|vhdl|rtl)\b/.test(text)) {
    add({ title: 'Hardware & Electronics Track', kind: 'Track', to: '/hardware', reason: 'Electronics fundamentals, microcontrollers, protocols, and parts lists.' })
  }
  if (/\b(algorithm|data structure|graph|tree|dynamic programming|hash table|binary search|sorting|complexity|big-o|dsa|heap|trie|shortest path)\b/.test(text)) {
    add({ title: 'Algorithm Atlas (77 Tracers)', kind: 'Interactive', to: '/dsa/algorithms', reason: 'Step-by-step animated algorithms with code in 6 languages.' })
  }

  // Match specific algorithms if mentioned directly by name
  for (const algo of ALGORITHMS) {
    const nameLower = algo.name.toLowerCase()
    if (nameLower.length >= 5 && text.includes(nameLower)) {
      add({ title: algo.name, kind: 'Algorithm tracer', to: `/dsa/algorithms/${algo.id}`, reason: 'Animated step-by-step trace and 6-language implementations.' })
      if (links.length >= 6) break
    }
  }

  // Cross-link complementary roadmaps when relevant
  if (r.id !== 'networking' && /\b(tcp|udp|dns|tls|http|cidr|bgp|firewall|reverse proxy|load balanc)\b/.test(text)) {
    add({ title: 'Networking Roadmap', kind: 'Roadmap', to: '/roadmaps/networking', reason: 'Deep dive into packets, routing, DNS, TLS, and diagnostics.' })
  }
  if (r.id !== 'databases' && /\b(postgres|postgresql|sql|index|b-tree|acid|transaction|replication|sharding|mvcc)\b/.test(text)) {
    add({ title: 'Databases Roadmap', kind: 'Roadmap', to: '/roadmaps/databases', reason: 'Schema design, indexing, transactions, and storage engines.' })
  }
  if (r.id !== 'cybersecurity-defensive' && /\b(owasp|zero trust|sbom|supply chain|iam|rbac|secret|kms|threat model|hardening|siem)\b/.test(text)) {
    add({ title: 'Defensive Security Roadmap', kind: 'Roadmap', to: '/roadmaps/cybersecurity-defensive', reason: 'Hardening, identity, detection, and incident response.' })
  }

  return links.slice(0, 6)
}

export function resolveNodeContext(r: Roadmap, n: RoadmapNode, guide: SubjectGuide | null): NodeContext {
  const nodeIndex = r.nodes.findIndex((x) => x.id === n.id)
  const prevNode = nodeIndex > 0 ? r.nodes[nodeIndex - 1] : null
  const nextNode = nodeIndex >= 0 && nodeIndex < r.nodes.length - 1 ? r.nodes[nodeIndex + 1] : null

  // Find which phase in guides.json contains this node
  let phaseIndex = -1
  if (guide?.phases) {
    phaseIndex = guide.phases.findIndex((p) => p.nodes.includes(n.id))
  }
  const phase = phaseIndex >= 0 ? guide?.phases?.[phaseIndex] : undefined
  const stageGuide = phaseIndex >= 0 ? (guide?.stages[phaseIndex] ?? null) : null
  const phaseNodes = phase
    ? phase.nodes.map((id) => r.nodes.find((x) => x.id === id)).filter((x): x is RoadmapNode => Boolean(x))
    : r.nodes.filter((x) => x.level === n.level)

  const prereqNodes = n.dependsOn
    .map((id) => r.nodes.find((x) => x.id === id))
    .filter((x): x is RoadmapNode => Boolean(x))

  const unlockNodes = r.nodes.filter((x) => x.dependsOn.includes(n.id))

  const relatedLanguages = (n.languages ?? [])
    .map((id) => byId(languageCatalog, id))
    .filter((x): x is LanguageMeta => Boolean(x))

  const nodeTokens = new Set(tokenize(`${n.title} ${n.summary} ${n.topics.join(' ')}`))

  // Rank roadmap projects by relevance + matching level
  const scoredProjects = r.projects
    .map((p) => ({
      item: p,
      score: overlapScore(nodeTokens, `${p.title} ${p.pitch} ${p.skills.join(' ')}`) * 3 + (p.level === n.level ? 2 : 0),
    }))
    .sort((a, b) => b.score - a.score)
  const relatedProjects = scoredProjects.slice(0, 3).map((x) => x.item)

  // Match books linked to this roadmap (sorted by relevance to node)
  const roadmapBooks = r.books
    .map((id) => byId(books, id))
    .filter((x): x is Book => Boolean(x))
  const relatedBooks = [...roadmapBooks]
    .sort((a, b) => overlapScore(nodeTokens, `${b.title} ${b.why} ${b.topics.join(' ')}`) - overlapScore(nodeTokens, `${a.title} ${a.why} ${a.topics.join(' ')}`))
    .slice(0, 4)

  // Match verified courses & videos from media.json for this roadmap (ranked by node relevance + level match)
  const roadmapMedia = mediaFor(`roadmap:${r.id}`)
  const relatedMedia = [...roadmapMedia]
    .sort((a, b) => {
      const sa = overlapScore(nodeTokens, `${a.title} ${a.note} ${a.by}`) * 3 + (a.level === n.level ? 1 : 0)
      const sb = overlapScore(nodeTokens, `${b.title} ${b.note} ${b.by}`) * 3 + (b.level === n.level ? 1 : 0)
      return sb - sa
    })
    .slice(0, 6)

  // Match curated GitHub repositories from repos.json
  const relatedRepos = repoData.repos
    .map((repo) => ({
      item: repo,
      score: overlapScore(nodeTokens, `${repo.name} ${repo.repo} ${repo.what} ${repo.bestFor} ${(repo.highlights ?? []).join(' ')}`),
    }))
    .filter((x) => x.score >= 2)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((x) => x.item)

  const relatedCerts = r.certifications
    .map((id) => byId(certifications, id))
    .filter((x): x is Certification => Boolean(x))
    .slice(0, 4)

  return {
    phaseIndex,
    phaseTitle: phase?.title ?? null,
    phaseNodes,
    stageGuide,
    prereqNodes,
    unlockNodes,
    relatedLanguages,
    internalModules: findInternalModules(r, n),
    relatedProjects,
    relatedBooks,
    relatedMedia,
    relatedRepos,
    relatedCerts,
    prevNode,
    nextNode,
  }
}

/** Progress key for a single sub-topic inside a roadmap node. */
export const roadmapTopicKey = (roadmapId: string, nodeId: string, topicIndex: number) =>
  `roadmap-topic:${roadmapId}:${nodeId}:${topicIndex}`

# Task: courses and YouTube tutorials for every subject (ids `media-a` … `media-d`)

The user wants every subject to list **courses and YouTube video tutorials**, not just books and docs.
You write candidate links as JSON; the lead's verifier (`scripts/verify-media.mts`) checks every link on the live web,
replaces YouTube titles/channels with the real ones from YouTube, and drops anything dead or off-topic.
Your sandbox may have no network, so propose only links you are **highly confident exist** — a wrong ID is wasted.

## Output
One file: `tasks/media/<task-id>.json`, shaped `{ "<key>": MediaLink[] }` (type `MediaLink` in `src/content/schema.ts`).
Keys: `lang:<id>`, `roadmap:<id>`, `track:<id>`, `distro:<id>`, `coa`, `coa:<chapterId>` (ids from the content files).

## Per key
- **Videos (kind `video` or `playlist`): 4–5 candidates**, the verifier keeps up to 4 that pass. Aim for a spread:
  - a full beginner course (e.g. freeCodeCamp.org full courses, Bro Code, Programming with Mosh, Corey Schafer, Traversy Media, The Net Ninja, Dave Gray),
  - a short overview (e.g. Fireship "X in 100 Seconds"),
  - a deep or advanced talk/lecture (conference talks such as CppCon, Strange Loop, GOTO, PyCon, RustConf, Linux Plumbers, DEF CON, Black Hat; university lectures such as MIT OpenCourseWare, CMU Database Group, Stanford CS, Harvard CS50; specialist channels such as Ben Eater, Computerphile, 3Blue1Brown, StatQuest, Andrej Karpathy, Jeff Geerling, NetworkChuck, John Hammond, LiveOverflow, Low Level, Core Dumped, Branch Education, ByteByteGo, Hussein Nasser, TechWorld with Nana, DistroTube, Learn Linux TV).
  - Use canonical URLs: `https://www.youtube.com/watch?v=<11-char id>` or `https://www.youtube.com/playlist?list=<id>`.
- **Courses (kind `course`): 3–4**, prefer free: official tutorials/books (The Rust Book, Go Tour, Python tutorial), MIT OCW course pages, CS50 (cs50.harvard.edu), Coursera/edX course pages (`free: true` only if auditable), The Odin Project, fast.ai, Hugging Face course, Exercism tracks, freeCodeCamp curriculum, Linux Foundation free courses, Nand2Tetris, Full Stack Open, Google/Microsoft Learn, roadmap-appropriate vendor training. Paid is fine when it is the best-known option (mark `free: false`).
- `title`, `by`, `level` (foundation/core/advanced/expert), `note` (one honest sentence on what it covers and when to use it).
- Never invent a course page; if unsure of an exact path, use the course's well-known landing page.

## Gate
- Valid JSON that type-checks as `Record<string, MediaLink[]>` (run `npx tsx scripts/verify-media.mts --dry tasks/media/<task-id>.json` — it validates shape offline).
- Write `tasks/reports/<task-id>.md` with counts per key.

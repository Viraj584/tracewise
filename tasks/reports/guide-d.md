# Report: `guide-d`

## What was built
Wrote [guide-d.json](file:///home/chivda/projects/devatlas/tasks/guides/guide-d.json) containing complete `SubjectGuide` entries for all 27 assigned keys (380 total `GuideLink` entries), matching the depth, structure and tone of `tasks/guides/exemplar-rust.json`:

- **4 tracks:**
  - `track:linux` (6 stages, 265 h)
  - `track:git` (6 stages, 125 h)
  - `track:dsa` (4 stages, 360 h)
  - `track:hardware` (4 stages, 290 h)
- **All 22 distros** from `src/content/linux/distros.ts` (4 stages each: `install` + `mastery[0..2]`):
  - `distro:ubuntu`, `distro:debian`, `distro:linux-mint`, `distro:pop-os`, `distro:fedora`, `distro:enterprise-linux`, `distro:centos-stream`, `distro:arch`, `distro:endeavouros`, `distro:cachyos`, `distro:manjaro`, `distro:opensuse-tumbleweed`, `distro:opensuse-leap`, `distro:gentoo`, `distro:nixos`, `distro:void`, `distro:alpine`, `distro:slackware`, `distro:kali`, `distro:parrot`, `distro:fedora-silverblue`, `distro:freebsd`
- **COA (`coa`):** 15 stages (295 h) in exact `src/features/coa/guide/index.ts` order — the 7 syllabus chapters (`fundamentals`, `alu`, `processor`, `memory`, `io`, `parallel`, `beyond`) followed by the 8 hardware chapters (`machine-map`, `machine-cpu`, `machine-memory`, `machine-storage`, `machine-gpu`, `machine-io`, `machine-software`, `machine-journeys`), tying external courses/lectures directly to the built-in numerical simulators and 3D hardware scenes.

Every guide includes a concrete `approach`, a sustainable `weekly` rhythm, realistic `hours`/`totalHours`, 2–4 specific `learn` links per stage with exact `part` scopes, 4–6 ordered actionable `steps` (study, lesson practices, checkpoint, spaced review), 3–4 verifiable `doneWhen` items, a subject-specific `expert` section, and 4–5 real `pitfalls` with fixes.

## Verification
- `npx tsx scripts/verify-guides.mts --dry tasks/guides/guide-d.json` → `shape ok: 27 guides, 380 links`
- Audited all 27 keys against `src/content/linux/distros.ts` and `src/content/tracks/*` (0 missing, 0 extra, all `totalHours >= sum(stage.hours)`).
- Reused already-verified URLs from `src/content/media.json` plus 13 canonical official documentation/book/judge URLs taken from `src/content/tracks/*.ts` (`docs.kernel.org`, `kernel.org/doc/man-pages/`, `linuxfromscratch.org/lfs/`, `git-scm.com/docs`, `cses.fi/book/book.pdf`, `cses.fi/problemset/`, `atcoder.jp/`, `codeforces.com/`, `github.com/kth-competitive-programming/kactl`, `falstad.com/circuit/`, `docs.espressif.com/projects/esp-idf/en/latest/`, `freertos.org/Documentation/00-Overview`, `yosyshq.net/yosys/`).
- `npx tsc --noEmit -p tsconfig.app.json` → passed (exit 0).
- `npm run lint` → passed with 0 errors (pre-existing warnings only in untouched `src/` files).

## Anything skipped
- None. All 27 assigned keys and all curriculum stages are complete.

## Known issues
- Live network link verification (`verify-guides.mts` without `--dry`) was not run here (offline sandbox / lead merges into `src/content/guides.json`); all 380 links come from `src/content/media.json` or the 13 canonical official URLs listed above so live verification should pass cleanly.

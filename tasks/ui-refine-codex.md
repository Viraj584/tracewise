# Task: page decoration pass (Codex)

Read `AGENTS.md`, `BRIEF.md`, `src/components/ui/board.tsx` and `src/components/ui/page.tsx` before editing.

The lead has added a silkscreen/copper surface system: `BoardPanel`, `SectionRule`, `Via`, `LegendRow`, and an upgraded `PageHeader`. Three catalog pages still use bare headings and undecorated rows. Bring them onto the new system without touching content, copy, data, behaviour or routes.

## Files you may write (nothing else)

- `src/features/pages/CertificationsPage.tsx`
- `src/features/pages/LibraryPage.tsx`
- `src/features/pages/ProjectsPage.tsx`
- `tasks/reports/ui-refine-codex.md`

Do not touch `src/styles/**`, `src/components/ui/**`, `src/content/**`, `package.json`, config files, or any other page. Do not install anything. Do not run git commands that change the index or history.

## 1. CertificationsPage

- Import `SectionRule` from `@/components/ui/board`.
- Replace the group `<h2 …>{g.title}</h2>` and the `<p …>{g.note}</p>` under it with one call:
  `<SectionRule title={g.title} note={g.note} titleClassName="text-3xl font-[730] [font-stretch:84%]" />`
- Give the table's scroll wrapper a hairline frame: add `rounded-[4px] border border-line/70 bg-mask-sunken/30`.
- On each `<tr>` in the body add `transition-colors hover:bg-mask-raised/40`.
- Leave the table head and every cell's content unchanged.

## 2. LibraryPage

- Import `SectionRule`.
- Immediately above the book `<ol …>` insert:
  `<SectionRule title={topic === 'all' ? 'All books' : topicName(topic)} note={list.length + ' books'} className="mb-3" />`
- On each book `<li>` add `group relative` plus a copper rail that appears on hover/focus-within, using `cn()` so the existing `focus === b.id` class still applies:
  `before:absolute before:-left-4 before:inset-y-5 before:w-px before:bg-copper/0 before:transition-colors group-hover:before:bg-copper/45 group-focus-within:before:bg-copper/45`
- Do not change `Spine` or any book data.

## 3. ProjectsPage

- Import `SectionRule`.
- Compute the filtered list once: `const filtered = current ? current.projects.filter((p) => level === 'all' || p.level === level) : []`, and pass `filtered` to `ProjectList`.
- When `current` exists, render `<SectionRule title={current.title} note={filtered.length + ' projects'} />` directly above `<ProjectList …>`.
- On the source `<ul>` add `lg:border-l lg:border-line lg:pl-2`; on each source button add `relative` and, only when active, a via dot:
  `before:absolute before:-left-2.5 before:top-1/2 before:size-[5px] before:-translate-y-1/2 before:rounded-full before:bg-copper`
- Keep the filters and all behaviour identical.

## Constraints

- No new dependencies, no formatting churn across untouched lines, no new copy beyond the section titles and counts above.
- No new animation; CSS transitions only, and they must not animate under `prefers-reduced-motion` (the global rule already handles this).
- Keep every control keyboard-reachable; the global focus ring stays.
- Diff should be small enough to review line by line.

## Acceptance

Run both and paste the real output in the report:

```sh
npx tsc --noEmit -p tsconfig.app.json
npm run lint
```

Neither may report an error in your files. Then write `tasks/reports/ui-refine-codex.md`: what changed per file, anything skipped, known issues.

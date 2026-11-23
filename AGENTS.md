# Working agreement for agents on Tracewise

Read `BRIEF.md` first: it holds the design system, which is not negotiable. Then read your own task file in `tasks/`.

## Team
- **Claude (lead):** architecture, design tokens, app shell, routing, the board home page, the schema, integration and QA. It reviews every change.
- **Codex:** content data and the COA module (simulators plus the deep guide).
- **Antigravity:** the animated explainer visuals in `src/visuals/`.

## Hard rules
1. **Stay inside the paths your task file gives you.** Several agents work in this tree at the same time, so touching another agent's files will corrupt their work. Paths you may read but not write:
   - `src/content/schema.ts`
   - `src/styles/**`
   - `src/components/ui/**`
   - `package.json`
   - config files
2. **Do not install, upgrade or remove dependencies.** Do not run `npm install`. If you need a package, add a line to `tasks/NEEDS.md` saying why. Already installed: react 19, react-router, tailwind v4, shadcn/ui (Radix), motion, gsap + @gsap/react, three + @react-three/fiber + drei, lucide-react, shiki, fuse.js, zustand.
3. **Do not run git commands that change history or the index.** That rules out commit, add, stash, reset and checkout. The lead commits.
4. **Be truthful in content:**
   - Books and certifications must be real, with their real authors and issuers.
   - Only include a URL when you are confident it exists, such as official docs or the vendor's certification page. Otherwise leave it out.
   - Mark costs as approximate.
   - Never invent statistics.
5. **Design:** use the CSS variables and Tailwind theme tokens from `src/styles/tokens.css`, never raw hex. Follow the skills in `.agents/skills/`:
   - `frontend-design` and `impeccable` for taste
   - `gsap-*` for GSAP
   - `ui-ux-pro-max` for reference only, because the brief has already chosen the style
6. **Accessibility:**
   - Every animation honours `prefers-reduced-motion`.
   - Interactive controls are keyboard-reachable with a visible focus ring.
   - SVGs have `role="img"` and a `<title>`.
7. **Quality gate before you finish:** `npx tsc --noEmit -p tsconfig.app.json` must pass for your files, and `npm run lint` must report no errors in your paths.
8. When you are done, write a short report to `tasks/reports/<your-task-id>.md` covering:
   - what you built
   - anything you skipped
   - known issues

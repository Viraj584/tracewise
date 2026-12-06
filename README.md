# Tracewise

An offline-first computer engineering study atlas designed as a **printed circuit board**. Every core domain is an IC package placed on the board, copper traces wire prerequisite learning order, and completed lessons, nodes, algorithms, projects, and exit criteria solder its pins.

## Learn to choose a tech stack

[Start the Stack Atlas](stack-atlas/README.md): compare architecture choices, then run the website, HTTP API, database, and Android labs independently.

## What is inside

- **Interactive Study PCB & 3D Silicon Die (`/`)**: 16 wired subject chips from power rail `J1` through Architecture, Languages, Linux, Hardware, Algorithms, Systems, Cloud, DevOps, Security, and AI, plus 5 PCIe-style gold-finger edge banks (`Library`, `Certifications`, `Projects`, `Repositories`, `Visual Lab`) and live signal-probe telemetry.
- **Computer Organisation & Architecture (`/coa`)**: 10 chapters organized into four acts—from CMOS transistors to out-of-order cores, DRAM banks, NVMe SSDs, PCIe DMA, GPU warps, OS boot, and runtime toolchains—backed by interactive React Three Fiber 3D models, a full-board 3D explorer (`/coa/explore`), and hardware simulators.
- **56 Programming Languages (`/languages`)**: 4-stage curricula (`foundation → core → advanced → expert`), syntax-highlighted snippets, completion guides with exit checklists, courses/videos, and projects.
- **77 Animated Algorithms (`/dsa/algorithms`)**: Frame-by-frame interactive tracers with runnable implementations in Python, C++, Java, JavaScript, Go, and Rust, plus curated practice links.
- **27 Career & Specialist Roadmaps (`/roadmaps`)**: Routed skill DAGs covering Frontend, Backend, Embedded/IoT, VLSI & Digital Design, OS Internals, Compilers, Systems, Cloud, DevOps, Security, Data/ML/AI, Robotics, and Quantum Computing.
- **Linux, Git & Hardware Tracks (`/linux`, `/git`, `/hardware`)**: Includes 22 Linux distro installation & mastery guides, command cheatsheets, and hardware BOM project ideas.
- **Reference Banks**: 129 recommended engineering books (`/library`), 53 certifications with planned/earned cost tracking (`/certifications`), 213 verified GitHub repositories (`/repos`), and 55 animated explainer visuals (`/lab/visuals`).
- **Offline-First & Portable Progress**: Local `zustand` persistence, PWA manifest + Service Worker (`/sw.js`), and one-click JSON export/merge/restore backup dialog in the header.

## Tech stack

- **App**: React 19, TypeScript, React Router, Vite 8, Tailwind CSS v4, Radix UI, Zustand
- **Motion & 3D**: GSAP (`@gsap/react`), Motion (`motion/react`), Three.js, React Three Fiber, Drei
- **Content & Code**: Shiki v4 (dual-theme lazy highlighting), Fuse.js (lazy `Ctrl+K` command palette), Lucide icons, Fontsource variable fonts

## Commands

```bash
npm install
npm run dev          # local dev server
npm run build        # typecheck + production Vite build
npm run preview      # preview production dist/
npm run lint         # oxlint check
```

### Content & verification scripts

```bash
npx tsx scripts/validate-content.ts
npx tsx scripts/check-machine.ts
npx tsx scripts/check-tracers.ts
```

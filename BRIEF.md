# Tracewise — product & design brief

A personal, offline-first study atlas for a computer engineering student. One person uses it, on a laptop
(Hyprland/Linux) and occasionally a phone. It covers everything from "what is a bit" to senior-engineer
depth: programming languages, Linux, Git, hardware, computer architecture (COA), roadmaps, books,
certifications and project ideas. Progress is tracked locally.

## Concept: the circuit board

The subject is computer engineering, so the interface borrows its material from the thing being studied:
a **printed circuit board**. Not as a skin pasted on top, but as the information structure.

- The **home screen is a board**. Each domain (Languages, Linux, Git, Hardware, COA, Frontend, Backend,
  Cybersecurity, …) is a chip footprint placed on the board. Copper traces connect domains that depend on
  each other (COA → Systems programming → Embedded). Hovering a chip energises its traces: a pulse of
  current runs along the copper. Completed lessons appear as **soldered pads** (filled, glossy) on the
  chip; untouched pads are bare.
- **Roadmaps are traced routes**: nodes are vias/pads; dependencies are copper traces with 45° bends,
  never curvy bezier spaghetti.
- **Reading pages are quiet.** Once you open a chip you are studying; the board vocabulary shrinks to a
  thin stage rail (one trace with a via per stage) and an "instrument" panel that hosts the animated
  visual for that skill. The text column stays calm and legible.

The one memorable thing is the board and its live current. Everything else is disciplined.

## Tokens

Defined in `src/styles/tokens.css`. Use the CSS variables / Tailwind theme names, never raw hex.

| Token | Dark (default) | Light ("fab drawing") | Role |
|---|---|---|---|
| `--mask` | `#0C2A21` | `#F2F4EF` | page background (soldermask green / drawing paper) |
| `--mask-raised` | `#11372B` | `#E6EBE3` | panels, chip bodies |
| `--mask-sunken` | `#082019` | `#FFFFFF` | code blocks, inputs |
| `--silk` | `#E9EEE6` | `#123C2F` | primary text (silkscreen) |
| `--silk-dim` | `#9DB3A8` | `#4D6B5F` | secondary text |
| `--copper` | `#D4893A` | `#B0661F` | accent: traces, links, active state, focus |
| `--copper-bright` | `#F2B36B` | `#D4893A` | current pulses, hover glints |
| `--tin` | `#B7C0BC` | `#8A9792` | soldered pads, completed state |
| `--led` | `#FF4A3D` | `#D8332A` | rare: "live"/error only |
| `--line` | `rgba(233,238,230,.12)` | `rgba(18,60,47,.14)` | hairlines, board grid |

Radii: chips `3px` (ICs are near-square), pads are circles, panels `6px`. No soft grey drop shadows;
depth comes from the mask/raised/sunken steps and a 1px inner highlight on chips.

## Type

- **Display:** Bricolage Grotesque (variable; use the condensed width + heavy weight for domain titles).
- **Body:** Atkinson Hyperlegible Next — long study sessions, high legibility. 17px base, 1.6 line height,
  max 72ch.
- **Code & silkscreen:** JetBrains Mono. Mono is used for code, and for **reference designators on the
  board only** (`U4 RUST`, `J2 GIT`) — that is the subject's real vernacular. Do not use mono for generic
  small labels elsewhere.
- Sentence case everywhere. No tracked-out all-caps eyebrows. No `→` glued onto buttons. No `A · B · C`
  meta strings. No one-word-italic headline accents.

## Motion

- Library order: **Motion** (`motion/react`) for UI state & layout; **GSAP** for timeline-driven
  explainer animations in visuals; plain SVG/CSS or canvas for ambient loops; **React Three Fiber** only
  where depth genuinely explains something (e.g. a cache hierarchy, a CPU die).
- One orchestrated moment per screen. The board's power-on sequence (traces light up from the power
  connector outward) runs once per session. No fade-up-on-scroll on every section.
- Motion answers actions: opening a chip zooms into it; completing a lesson solders its pad.
- Respect `prefers-reduced-motion`: visuals show a static, labelled end state and a step button.

## Layout

```
Board (home, ≥1024px)                       Domain page
┌──────────────────────────────────────┐    ┌──────┬──────────────────────┬───────────┐
│ J1 power ─┐                          │    │stage │ lesson text (≤72ch)  │instrument │
│   ┌──U1──┐└──┌──U2──┐   ┌──U3──┐     │    │ rail │ code / checkpoints   │ (animated │
│   │ COA  │───│ LANG │───│ LINUX│     │    │  ●   │                      │  visual)  │
│   └──────┘   └──────┘   └──────┘     │    │  │   │                      │           │
│      …chips sized by content…        │    │  ●   │ projects, books      │ progress  │
└──────────────────────────────────────┘    └──────┴──────────────────────┴───────────┘
```
Left-aligned text. On phones the board becomes a vertical netlist (chips stacked, trace running down the
left edge) and the instrument panel moves above the lesson.

## Product surfaces

1. **Board** (home) with power-on animation, progress pads, ⌘K command palette searching everything.
2. **Languages**: ~55 languages, each with 4 stages (foundation → core → advanced → expert), lessons with
   snippets, 8–12 project ideas from beginner to portfolio-grade, books and resources.
3. **Linux**: distros from install to mastery, plus a shared Linux mastery track.
4. **Git**: absolute basics → internals and team workflows.
5. **Hardware**: electronics fundamentals, microcontrollers, sensors, PCB design, hackathon projects with
   parts lists.
6. **COA**: the deep guide built from `tasks/coa-source.txt` with interactive simulators.
7. **Roadmaps**: frontend, backend, data science, ML, cybersecurity, devops, cloud, embedded, etc.
8. **Library**: expert-recommended books per topic.
9. **Certifications**: what is essential vs valuable vs niche, with cost and prerequisites.
10. **Projects**: every project idea across the app, filterable.

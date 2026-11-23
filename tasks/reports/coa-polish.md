# COA Simulators Polish Report (`coa-polish`)

## What was built

Upgraded all 11 COA simulators inside `src/features/coa/lab/` from plain form + key/value tables into PCB/instrument hardware visualizations built strictly with Tracewise design tokens (`src/styles/tokens.css`, zero raw hex values), `motion/react` animations honouring `prefers-reduced-motion`, keyboard-accessible controls, and accessible SVGs (`role="img"` + `<title>`).

### Shared workbench & board frame
- **[src/features/coa/lab/Instrument.tsx](../../src/features/coa/lab/Instrument.tsx)** & **[src/features/coa/coa.css](../../src/features/coa/coa.css)**: Compact inputs rail, PCB instrument bezel with silkscreen designator (`U1`–`U11`), playback controls (Back, Play/Pause/Replay, Step, Reset), clickable step pad rail (or scrubber for long traces), compact chip-black register readout strip, and collapsible execution trace.
- **[src/features/coa/lab/visuals/pcbPrimitives.tsx](../../src/features/coa/lab/visuals/pcbPrimitives.tsx)** & **[src/features/coa/lab/visuals/helpers.ts](../../src/features/coa/lab/visuals/helpers.ts)**: Shared soldermask dot-grid board surface with corner mounting vias, `PcbSvg` canvas, `PadBadge` indicators, and 45-degree `trace45` routing helper.

### Per-simulator hardware visuals (`src/features/coa/lab/visuals/`)
1. **Booth multiplication & Binary division** (`BoothDivisionVisual.tsx`):
   - Draws `M`, `AC`, and `QR` as rows of chip-black bit cells, with `Qn+1` as a separate flip-flop for Booth.
   - Arithmetic right shifts (Booth) and combined left shifts (Division) physically slide bits between adjacent cells via `motion/react` `layoutId`, with Booth's sign-bit copy bus lit in copper.
   - Add, subtract, restore, and quotient-write steps flash changed bit cells copper.
2. **IEEE 754 bit inspector** (`IeeeVisual.tsx`):
   - Interactive 32-bit and 64-bit clickable strip colour-coded by field (Sign `--led`, Exponent `--copper`, Mantissa `--tin`) with keyboard-accessible toggle buttons.
   - Updates live with the filled-in `(-1)^s × 1.m × 2^(e-bias)` formula (including Subnormal, Zero, Infinity, and NaN cases) and hex readout.
3. **Number base converter** (`BaseConverterVisual.tsx`):
   - Builds the repeated-division ladder rung-by-rung with soldered remainder pads and a vertical bottom-up read rail (`MSB` to `LSB`) feeding into the live assembled result, plus a top-down fractional multiplication stack when fractional digits exist.
4. **Signed representations** (`SignedVisual.tsx`):
   - Parallel chip-black register rows for Sign-magnitude, Ones' complement, and Twos' complement showing positional bit weights (`±` vs `-2^(w-1)`) and `--led` out-of-range status.
5. **Logic gates and adders** (`LogicGateVisual.tsx`):
   - Real IEEE distinctive-shape SVG gate symbols (`AND`, `OR`, `NOT`, `NAND`, `NOR`, `XOR`, `Half adder`, and two-stage `Full adder`) wired with 45-degree PCB traces; high wires glow bright copper (`--copper-bright`) and low wires stay dim.
   - Includes DIP-style input toggle buttons and a live-highlighted truth table.
6. **Cache mapping** (`CacheVisual.tsx`):
   - 16-bit address split into coloured `TAG | IDX | OFF` bit-fields.
   - `Sets × Ways` hardware grid with valid bit, tag, and LRU/FIFO age rank per line; highlights selected set, shows `HIT` in tin or `MISS` filling from the Main Memory column, alongside an animated running hit-ratio gauge.
7. **Paging and the TLB** (`PagingVisual.tsx`):
   - Splits virtual addresses into `VPN` and `Offset`, routing through a 3-stage MMU view: LRU TLB, Page Table walk, and Physical RAM frame column with FIFO victim indicator.
   - Page faults flash `--led` across the alert banner, page-table entry, and allocated/evicted frame.
8. **Five-stage pipeline** (`PipelineVisual.tsx`):
   - Live 5-stage hardware datapath bar (`IF`, `ID`, `EX`, `MEM`, `WB`) plus a classic space-time diagram (`instructions × cycles`).
   - Stalls render as dashed `BUBBLE` cells, forwarding paths render as labelled copper bypass arcs (`R1`, `R3`, etc.) when forwarding is enabled, and branch flushes cross out squashed instructions with `--led` strike-through lines and `FLUSH` badges.
9. **8086 address calculation** (`Addressing8086Visual.tsx`):
   - Renders `Segment << 4` plus `Offset (EA)` as a 20-bit shifted-binary nibble addition with carry row and 20-bit wrap-around indicator, landing on a graduated 1 MB memory strip (`00000h`–`FFFFFh`) with the active 64 KB segment window highlighted.
   - Also handles non-memory operand modes (Immediate, Register, I/O port space, Implied CF) with an idle memory bus state.
10. **Interleaved memory and I/O** (`IoInterleavedVisual.tsx`):
    - Renders `2`, `4`, or `8` interleaved memory banks as vertical columns that light up copper on each tick's word write and settle to soldered tin once written.
    - Displays an interactive tick-by-tick timeline comparing CPU busy-time across Programmed I/O, Interrupt-driven I/O, and DMA with CPU busy-time percentage bars.

## Anything skipped
- None; all 11 COA simulators in `src/features/coa/lab/catalog.ts` now have bespoke hardware visualizations and all simulation logic remains intact.

## Verification & known issues
- `npx tsx src/features/coa/lab/__checks__.ts`: passed all COA guide and simulator assertions.
- `npx tsc --noEmit -p tsconfig.app.json`: zero errors in `src/features/coa/**` (note: an unrelated pre-existing syntax error in `src/content/languages/vhdl.ts` outside our allowed write scope currently fails repo-wide `tsc`).
- `npx oxlint src/features/coa`: 0 errors, 0 warnings.
- Raw hex scan across `src/features/coa/`: 0 matches.

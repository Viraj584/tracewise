# Task report: `scenes-b` (Part 2 rendered 3D scenes)

## What was built

Reused the shared 3D hardware kit created by `scenes-a` (`src/features/coa/scenes/kit/`) without modifying any of its existing files, and added one companion helper module plus all six assigned stepped 3D scenes:

- **`src/features/coa/scenes/kit/verticalLink.tsx`** (326 lines) — New additive kit file providing:
  - `SignalConduit`: arbitrary 3D polyline conduit (supports vertical Y drops, angled layer hops, and curved USB/DisplayPort cables) with instanced travelling signal packets.
  - `StatusLed`: procedural SMD LED with solder pads, translucent lens, silkscreen label, and optional pulse animation.
  - `DieTile`: bevelled silicon/functional die sub-block with copper rim highlight and dual-line silkscreen labels.

- **`src/features/coa/scenes/ssd-nand.tsx`** (600 lines, 6 steps)
  - Procedural M.2 2280 NVMe SSD PCB with gold M-key edge fingers, mounting standoff, SMD MLCCs, NVMe Controller (`U1 ARM`), DRAM FTL table chip (`U2`) with live mapping indicators, 4 parallel copper NAND channels (`CH0–CH3`), and a cutaway 3D V-NAND flash array (`ERASE BLK 0` & `ERASE BLK 1`, 6 wordline layers × 12 vertical silicon pillars per block = 144 instanced charge-trap cells).
  - Steps: Host 4 KiB NVMe write → 4-channel striping → WL2 page program by electron tunneling → out-of-place overwrite via FTL remap (marking WL2 stale, programming WL4) → garbage collection copying valid pages to Block 1 → whole-block erase pulse and wear levelling.

- **`src/features/coa/scenes/gpu-sm.tsx`** (498 lines, 6 steps)
  - GPU CoWoS silicon interposer on blue soldermask substrate flanked by 4 laminated 8-high HBM3 memory stacks (`HBM3-0..3`) connected by 6-lane interposer buses into a shared 64 MiB L2 cache bar, framing a hero Streaming Multiprocessor (`SM0`) with 4 warp schedulers, 32 instanced register file slices, 32 instanced FP32/INT32 SIMT execution lanes, 128 KiB Shared Memory / L1 scratchpad, and a Tensor Core tile.
  - Steps: Thread block dispatch (256 threads / 8 warps) → lockstep 32-lane SIMT issue → HBM3 cache miss hidden by 0-cycle warp switch → branch divergence masking half the warp per pass → cooperative shared-memory tile reuse → full 4-stack HBM3 throughput saturation.

- **`src/features/coa/scenes/pcie-dma.tsx`** (472 lines, 6 steps)
  - Motherboard PCIe/DMA path featuring CPU package (`U1 CPU`) with distinct `CORE 2`, `LAPIC (MSI-X)`, and `ROOT / IOMMU` tiles, dual DDR5 DIMMs paired with an instanced 8-slot circular descriptor/completion ring and 16-block DMA payload buffer, separate PCIe Gen4 x4 downstream TX and upstream RX copper bundles, and a steel-shielded PCIe slot holding an endpoint card (`BAR0 DOORBELL`, `DMA ENGINE`).
  - Steps: Driver populates descriptor ring in RAM → CPU writes 4 B BAR0 MMIO doorbell TLP → DMA engine fetches descriptor through IOMMU → bulk DMA Write TLPs stream straight into DRAM while Core 2 stays free → completion record published → MSI-X Memory Write TLP wakes Core 2 via LAPIC.

- **`src/features/coa/scenes/boot-sequence.tsx`** (456 lines, 7 steps)
  - Cold-boot motherboard showing 24-pin ATX header, multiphase VRM heatsink + inductors + `PWR_OK` / `CLK/RST` LEDs, SPI NOR firmware flash (`U2 UEFI`), 4-core CPU (`C0 BSP` waking at reset while `C1–C3 AP` stay halted until Linux SMP), dual DDR5 DIMMs, M.2 NVMe boot drive (`ESP`, `LINUX`, `ROOTFS`), and a 7-stage motherboard POST debug LED rail (`PWR` → `PID1`).
  - Steps: Power rails & `PWR_OK` → Core 0 reset vector (`0xFFFFFFF0`) from SPI flash → early UEFI DDR5 memory training → UEFI DXE PCIe enumeration & ESP mount → Secure Boot loader streaming `vmlinuz` + `initramfs` → Linux kernel init & SMP wake of all 4 cores → root mount and `PID 1` (`init`) in Ring 3.

- **`src/features/coa/scenes/syscall-journey.tsx`** (572 lines, 7 steps)
  - Three-layer architectural cutaway on brass standoffs: Bottom hardware PCB (`CPU CPL=3/0`, `DDR5 RAM Page Cache`, `NVMe SSD`), Middle translucent Ring 0 Kernel deck (`MSR_LSTAR`, `VFS / CACHE`, `NVME DRIVER`, `SCHED`, `IRQ HANDLER`), glowing `CPL 3 / CPL 0` Hardware Privilege Boundary ring gate, and Top Ring 3 User Space deck (`read(fd, buf, 4096)` + 8-chunk instanced `USER BUF[4096]`), linked vertically by 3D `SignalConduit` risers.
  - Steps: Ring 3 register setup (`RAX = 0`) → privilege crossing at `MSR_LSTAR` → VFS page cache miss → driver rings NVMe doorbell and sleeps `PID 412` while scheduler runs `PID 508` → hardware NVMe DMA into RAM → MSI-X IRQ wakes `PID 412` → `copy_to_user` + `sysret` (`RAX = 4096`).

- **`src/features/coa/scenes/keypress-to-pixel.tsx`** (589 lines, 7 steps)
  - Left-to-right desk-to-silicon-to-photons diorama on a blue circuit bench: animated mechanical `'A'` keycap depressing onto a copper leaf contact + keyboard MCU → curved USB HID cable → `xHCI` host controller → `CPU` (`IRQ / EVDEV`, `APP / GLYPH`, `COMPOSITOR`) + `RAM Swapchain` → `GPU` (`RASTER / ROP`, `DISPLAY ENG`) → curved DisplayPort cable → tilted 60–120 Hz monitor panel with a 7×9 (63-pixel) instanced display matrix and top-to-bottom scanout beam illuminating the glyph `'A'`.
  - Steps: Mechanical switch close & debounce → xHCI USB Interrupt-IN poll → MSI-X IRQ to `evdev` → compositor & app text layout → GPU glyph rasterization → atomic vblank page-flip → DisplayPort scanout lighting the `'A'` pixels.

## Verification

- `npx tsc --noEmit -p tsconfig.app.json` — passed cleanly (0 errors).
- `npx oxlint` on all 7 added files — passed cleanly (0 errors, 0 warnings).
- `npm run build` (`tsc -b && vite build`) — succeeded cleanly (3,952 modules transformed, built in 1.09s).
- Verified zero raw hex color strings in all 7 added files (all board/signal colors come from `SceneTheme` CSS tokens; metal/silicon PBR constants come from `kit/tokens.ts` `METALS`).
- All 6 scenes inherit `SceneShell` viewport gating (`frameloop="demand"` offscreen or under `prefers-reduced-motion`), `dpr={[1, 1.75]}`, responsive `4:5` / `16:9` aspect ratio + `compact` mode, keyboard navigation, accessible HTML captions, and static WebGL fallback.

## Skipped / known limitations

- Live browser inspection against `http://localhost:5199/coa/...` could not be performed from inside the sandbox (network/localhost is isolated in sandbox mode); full TypeScript, lint, and production Vite bundle checks passed instead.
- `machine-storage.ts` and `machine-journeys.ts` had not landed in `src/features/coa/guide/machine/` yet when these scenes were completed, so `ssd-nand` and `keypress-to-pixel` use standard architectural metrics aligned with the rest of Part 2 (`machine-map.ts`, `machine-gpu.ts`, `machine-io.ts`, `machine-software.ts`).

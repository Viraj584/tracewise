# Report: `agy-content-2`

## What was built

Authored four full-depth language curricula individually to the `tasks/codex-deepen.md` standard and `src/content/schema.ts`:

- `src/content/languages/perl.ts` (`visual: 'shell-pipes'`): 4 stages × 6 lessons (24 lessons, 22 snippets), 10 projects across all 4 levels, 4 books, 4 official resources. Covers `use v5.36`, sigils/context, references & autovivification, `/xms` & recursive NFA regexes, Unicode/PerlIO, `Moo` & `feature 'class'`, `DBI`/`Mojolicious`, `Devel::Peek`/`B::Concise`, `Devel::NYTProf`, `FFI::Platypus`/XS, `PPI`, CPAN packaging, and taint-mode hardening.
- `src/content/languages/scala.ts` (`visual: 'vm-bytecode'`): 4 stages × 6 lessons (24 lessons, 19 snippets), 10 projects across all 4 levels, 4 books, 4 official resources. Covers Scala 3 syntax & `scala-cli`/`sbt`, immutable collections, `enum` ADTs, variance, `given`/`using` type classes, `opaque type`, `Future`, MUnit/ScalaCheck, Cats, Cats Effect 3 (`IO`, `Resource`, `Fiber`), `FS2`, Apache Pekko Typed, `inline`/`Mirror` derivation, `javap` bytecode/boxing, TASTy phases, `sbt-jmh`/`async-profiler`, Spark, Scala.js/Scala Native, and MiMa.
- `src/content/languages/haskell.ts` (`visual: 'functional-pipeline'`): 4 stages × 6 lessons (24 lessons, 19 snippets), 10 projects across all 4 levels, 4 books, 5 official resources. Covers GHCi/`ghcup`, Hindley-Milner inference, ADTs/`newtype`, `foldl'` vs `foldl`, totality (`NonEmpty`), `Functor`/`Applicative`/`Monad`, strict `Data.Text`/`ByteString`, WHNF & space leaks, `ReaderT` pattern, Hspec/QuickCheck, Megaparsec, STM/`async`, GADTs/`DataKinds`, optics, `conduit`/`ResourceT`, async exception masking, GHC Core (`-ddump-simpl`), `eventlog2html`, unboxed `Vector`/`ST`, RTS GC tuning, Servant, and `safe`/`unsafe` FFI.
- `src/content/languages/cuda.ts` (`visual: 'concurrency-threads'`): 4 stages × 6 lessons (24 lessons, 19 snippets), 10 projects across all 4 levels, 3 books, 4 official resources. Covers `nvcc`, grid-stride loops, PCIe transfers & `CUDA_CHECK`, Unified Memory prefetching, `compute-sanitizer`, CUDA events, SIMT warp divergence, coalescing/`float4`, `__shared__` tiling & `tile[32][33]` bank-conflict padding, warp shuffles, occupancy/`__launch_bounds__`, streams & CUDA Graphs, Cooperative Groups, CUB/cuBLAS, WMMA Tensor Cores, Nsight Systems/Compute Roofline, PTX/SASS (`cuobjdump`), `cp.async`, `libcu++` memory scopes, P2P/NCCL, and PyTorch `CUDAExtension`. Every CUDA project includes Nsight (`nsys`/`ncu`) profiling and comparison against a CPU baseline.

## Anything skipped

- None. All four languages required by `tasks/agy-content-2.md` are complete and pass all checks. (Note: `tasks/agy-content-2.md` contained a leftover note about Mojo, which is not in the owned files list and was not touched.)

## Known issues / notes

- Shiki's bundled language registry (`shiki@4.6.0`) does not include a `'cuda'` language id; all snippets in `src/content/languages/cuda.ts` therefore use `lang: 'cpp'` so `CodeBlock` renders full syntax highlighting instead of falling back to plain text.
- Verification run:
  - `npx tsx scripts/validate-content.ts --only languages --ids perl,scala,haskell,cuda` → `✓ content passes`
  - `npx tsc --noEmit -p tsconfig.app.json` → 0 errors
  - `npx oxlint src/content/languages/perl.ts src/content/languages/scala.ts src/content/languages/haskell.ts src/content/languages/cuda.ts` → 0 warnings, 0 errors

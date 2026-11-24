# Media-a handoff

The manifest contains 84 free courses and tutorials and 112 YouTube videos. All 28 assigned languages have a study level and a one-sentence usage note for every candidate.

| Key | Courses | Videos |
| --- | ---: | ---: |
| `lang:ada` | 3 | 4 |
| `lang:apl` | 3 | 4 |
| `lang:arm-assembly` | 3 | 4 |
| `lang:bash` | 3 | 4 |
| `lang:brainfuck` | 3 | 4 |
| `lang:clojure` | 3 | 4 |
| `lang:cobol` | 3 | 4 |
| `lang:common-lisp` | 3 | 4 |
| `lang:cpp` | 3 | 4 |
| `lang:crystal` | 3 | 4 |
| `lang:c-sharp` | 3 | 4 |
| `lang:c` | 3 | 4 |
| `lang:cuda` | 3 | 4 |
| `lang:dart` | 3 | 4 |
| `lang:elixir` | 3 | 4 |
| `lang:elm` | 3 | 4 |
| `lang:erlang` | 3 | 4 |
| `lang:fortran` | 3 | 4 |
| `lang:f-sharp` | 3 | 4 |
| `lang:gleam` | 3 | 4 |
| `lang:go` | 3 | 4 |
| `lang:groovy` | 3 | 4 |
| `lang:haskell` | 3 | 4 |
| `lang:javascript` | 3 | 4 |
| `lang:java` | 3 | 4 |
| `lang:julia` | 3 | 4 |
| `lang:kotlin` | 3 | 4 |
| `lang:lua` | 3 | 4 |
| **Total** | **84** | **112** |

The offline verifier accepted all 196 entries. A separate check confirmed exact key coverage, distinct URLs within each key and canonical YouTube watch URLs. TypeScript passed. Lint finished with warnings outside the assigned paths and zero errors.

The sandbox blocked the IPC socket used by the `npx tsx` launcher. Running the same verifier with `node --import tsx scripts/verify-media.mts --dry tasks/media/media-a.json` succeeded. Live link verification and YouTube metadata refresh remain for the lead’s integration pass.

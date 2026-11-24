import type { Language } from '../schema'

export const language: Language = {
  id: 'apl',
  name: 'APL',
  family: 'data',
  year: 1966,
  creators: 'Kenneth E. Iverson, Adin Falkoff, and the IBM APL team (modernized by Dyalog APL)',
  paradigms: ['array-oriented', 'functional', 'tacit (point-free)', 'declarative'],
  typing: 'dynamic, rank- and shape-polymorphic arrays',
  usedFor: [
    'quantitative finance, derivatives pricing, and actuarial modeling',
    'exploratory numerical analysis, matrix algebra, and algorithmic prototyping',
    'high-density data transformations and GPU-compiled array kernels (Co-dfns)',
    'sharpening vector/tensor thinking directly transferable to NumPy, Julia, and JAX',
  ],
  tagline: 'Think in whole arrays instead of scalar loops using executable mathematical notation, rank polymorphism, and tacit trains.',
  hello: {
    lang: 'apl',
    code: '⎕←\'Hello from APL\'',
  },
  visual: 'data-pipeline',
  related: ['fortran', 'julia', 'r', 'haskell', 'python'],
  stages: [
    {
      level: 'foundation',
      title: 'Dyalog session, right-to-left evaluation, shapes, and Boolean masks',
      goal: 'Read and evaluate Dyalog APL expressions, predict array shapes and ranks accurately, and manipulate vectors and matrices without loops.',
      lessons: [
        {
          id: 'dyalog-session-and-glyph-valences',
          title: 'Dyalog APL, TryAPL, vectors, high minus, and monadic/dyadic glyphs',
          summary:
            'Every APL primitive symbol is a crisp, unified glyph (easy to type via TryAPL, Dyalog RIDE\'s language bar, or a backtick prefix key) that carries two closely related meanings depending on whether it takes one right argument (**monadic**, like `÷4` reciprocal `0.25`) or two arguments (**dyadic**, like `10÷4` division `2.5`). Adjacent numbers separated by spaces form a numeric vector (`2 3 5`), and negative numeric literals use the high minus (`¯5`) so `2 ¯3 5` is unambiguously a 3-element vector rather than `2 - 3`.',
          topics: ['TryAPL and Dyalog RIDE interactive session', 'monadic vs dyadic glyph valence', 'scalars, vectors, and strand literals', 'high minus (¯5) vs subtraction/negation (-)', 'scalar extension across arrays (1 + 10 20 30)'],
          snippet: {
            lang: 'apl',
            code: '2 3 5 + 10          ⍝ => 12 13 15 (scalar extension)\n¯4 0 7 × 2          ⍝ => ¯8 0 14 (high minus literal)\n÷ 2 4 5             ⍝ => 0.5 0.25 0.2 (monadic reciprocal)',
            caption: 'Scalar operations automatically map over arbitrary-rank arrays with zero loops.',
          },
          practice:
            'Open TryAPL (or Dyalog RIDE) and evaluate ten monadic/dyadic pairs (+, -, ×, ÷, *, ⍟, ⌈, ⌊) on scalars and vectors containing negative literals with ¯.',
        },
        {
          id: 'right-to-left-no-precedence',
          title: 'Strict right-to-left evaluation: zero operator precedence',
          summary:
            'APL has dozens of functions, so memorizing a 15-level C-style precedence table would be impossible. Instead, APL obeys ONE universal rule: every function takes the ENTIRE evaluated expression to its right as its right argument (right-to-left evaluation)! Therefore `2×3+4` evaluates as `2×(3+4) = 14`, and `10-5-2` evaluates as `10-(5-2) = 7`. Beginners routinely forget this rule on arithmetic chains—read APL expressions from right to left like composed data pipelines.',
          topics: ['universal right-to-left function evaluation', 'long right scope vs short left scope', 'why 2×3+4 is 14 and 10-5-2 is 7', 'parenthesizing left arguments deliberately', 'assignment arrow (←) returning its assigned value'],
          snippet: {
            lang: 'apl',
            code: '2×3+4               ⍝ => 14, i.e., 2 × (3 + 4)\n(2×3)+4             ⍝ => 10\n10-5-2              ⍝ => 7, i.e., 10 - (5 - 2)',
            caption: 'Every function receives everything to its right, turning chained transforms into natural pipelines.',
          },
          practice:
            'Predict by hand the values of six unparenthesized expressions mixing +, -, ×, ÷, and assignments (←), then check each in TryAPL and add parentheses where standard math precedence is desired.',
        },
        {
          id: 'shape-reshape-iota-and-index-origin',
          title: 'Shape (⍴), reshape, tally (≢), iota (⍳), and ⎕IO index origin',
          summary:
            'Every APL value is a rectangular N-dimensional array characterized by its **shape** (`⍴x`, a vector of axis lengths) and **rank** (`≢⍴x`, the number of axes: `0` for scalar, `1` for vector, `2` for matrix). Dyadic reshape (`2 3⍴⍳6`) builds a 2-by-3 matrix recycling elements cyclically if needed, and monadic iota (`⍳n`) generates the first `n` indices starting at `⎕IO` (default `1` in Dyalog, or `0` when `⎕IO←0`). Always state `⎕IO` explicitly in scripts so indexing never breaks across workspaces.',
          topics: ['monadic shape (⍴) and tally (≢)', 'dyadic reshape (rows cols ⍴ data) and cyclic fill', 'index generator (⍳) and explicit ⎕IO (0 vs 1)', 'rank (≢⍴x): scalar vs 1-element vector distinction', 'ravel (,) flattening any array into a vector'],
          snippet: {
            lang: 'apl',
            code: '⎕IO←0\nm ← 2 3 ⍴ ⍳6        ⍝ 2×3 matrix: [[0 1 2], [3 4 5]]\n⍴ m                 ⍝ => 2 3 (shape)\n≢ m                 ⍝ => 2 (major cells / rows)\n, m                 ⍝ => 0 1 2 3 4 5 (ravel)',
            caption: 'Prefer tally (≢) over shape (⍴) when counting items: ≢ returns a scalar even for matrices and scalars.',
          },
          practice:
            'Build a 3×4 matrix with ⍴ and ⍳ under ⎕IO←0, compare ⍴5 (empty vector) against ⍴,5 (vector 1), and practice extracting row counts with ≢.',
        },
        {
          id: 'booleans-comparisons-and-branchless-math',
          title: 'Boolean arrays (0 and 1) and branchless Iverson arithmetic',
          summary:
            'APL represents false as `0` and true as `1`—ordinary integers you can sum, multiply, and index directly without `if` statements! Counting how many temperatures exceed 30°C is simply `+/temps>30`, clamping negatives to zero is `0⌈vals`, and piecewise pricing uses arithmetic masks (`(qty×10) - (qty≥100)×qty×2`). Replacing branches with Boolean arithmetic eliminates control-flow divergence and unlocks blazing SIMD speed.',
          topics: ['0/1 Boolean values from =, ≠, <, ≤, >, ≥', 'logical ops (∧ AND, ∨ OR, ~ NOT, ⍲ NAND, ⍱ NOR)', 'counting matches with +/mask', 'branchless piecewise formulas with Boolean multipliers', 'min (⌊) and max (⌈) for clamping'],
          snippet: {
            lang: 'apl',
            code: 'temps ← 22 31 29 35 18 33\n+/ temps > 30             ⍝ => 3 hot readings\n0 ⌈ ¯5 3 ¯1 8             ⍝ => 0 3 0 8 (ReLU clamp)',
            caption: 'Comparisons return 0/1 arrays that feed straight into sums, multipliers, and filters.',
          },
          practice:
            'Write branchless expressions (zero if statements) to count passing scores, compute a ReLU activation, and apply a 15% bulk discount only to order items with quantity ≥ 10.',
        },
        {
          id: 'take-drop-catenate-and-rotate',
          title: 'Structural primitives: take (↑), drop (↓), catenate (,), rotate (⌽)',
          summary:
            'Reshaping and shifting data without index arithmetic relies on APL\'s structural primitives: `3↑v` takes the first 3 items (`¯3↑v` takes the last 3, padding with `0` or space if overtaking!), `2↓v` drops the first 2, `a,b` catenates along the last axis (`a⍪b` stacks vertically along the first axis), `⌽v` reverses a vector, and `k⌽v` cyclically rotates elements by `k` positions—making sliding-window neighbor shifts effortless.',
          topics: ['take (↑) positive/negative and overtake fill', 'drop (↓) trimming prefixes and suffixes', 'catenate (,) vs laminate and first-axis table (⍪)', 'reverse (⌽, ⊖) and cyclic rotate (k⌽v)', 'transpose (⍉) swapping matrix axes'],
          snippet: {
            lang: 'apl',
            code: 'v ← 10 20 30 40 50\n¯2 ↑ v              ⍝ => 40 50 (last two)\n1 ⌽ v               ⍝ => 20 30 40 50 10 (cyclic shift left)\n(1↓v) - ¯1↓v        ⍝ => 10 10 10 10 (first differences)',
            caption: 'Positive/negative signs on ↑, ↓, and ⌽ work symmetrically from both ends of any axis.',
          },
          practice:
            'Use ↑, ↓, ⌽, and ⍉ to pad a vector with boundary zeros, compute moving differences, and verify whether a string is a palindrome in 3 characters (s≡⌽s).',
        },
        {
          id: 'compress-replicate-and-where',
          title: 'Filtering with compress/replicate (/) and indices with where (⍸)',
          summary:
            'Dyadic `/` (replicate / compress) takes a non-negative integer vector on the left and repeats each corresponding element on the right that many times—so passing a `0`/`1` Boolean mask filters a vector cleanly (`(v>4)/v`), while passing counts (`2 0 3/\'abc\'` -> `\'aaccc\'`) expands runs in one primitive! Monadic where (`⍸mask`) returns the exact indices of every `1` in a Boolean vector or multidimensional array.',
          topics: ['Boolean mask filtering ((cond)/vec)', 'integer replication counts (2 0 3/vec)', 'first-axis row filtering (mask⌿matrix)', 'monadic where (⍸) finding matching coordinates', 'expand (\\) inserting default fill elements'],
          snippet: {
            lang: 'apl',
            code: 'v ← 3 8 2 9 5\n(v > 4) / v         ⍝ => 8 9 5 (filter)\n⍸ v > 4             ⍝ => 2 4 5 (1-based positions)\n2 0 3 / \'abc\'       ⍝ => \'aaccc\' (run-length decode!)',
            caption: 'Run-length decoding is literally a single replicate (/) call in APL.',
          },
          practice:
            'Filter rows of a 5×3 matrix whose first column exceeds a threshold using ⌿, decode a run-length pair of (counts, chars) using /, and locate all matching coordinates in a 2D matrix with ⍸.',
        },
      ],
      checkpoint:
        'Using TryAPL or Dyalog RIDE, build a small suite of loop-free expressions that reshape sensor grids, apply branchless clamping and filtering with /, and predict every output shape accurately.',
    },
    {
      level: 'core',
      title: 'Reductions, scans, dfns, sorting, sets, and the Key operator',
      goal: 'Compose reusable dfns and array transformations using axis reductions, n-wise windows, scans, grading/sorting, set lookups, and Key grouping.',
      lessons: [
        {
          id: 'reduce-nwise-and-scans',
          title: 'Reduce (/), first-axis reduce (⌿), n-wise windows, and scan (\\)',
          summary:
            'Reduction (`f/`) inserts a dyadic function `f` between elements along the last axis (`+/` sum, `×/` product, `⌈/` max, `∧/` all, `∨/` any), while `f⌿` reduces along the first axis (column sums of a matrix!). Passing a left window integer `n` performs **n-wise reduction**: `2+/v` computes rolling 2-element sums and `2-/v` computes pairwise differences (watch right-to-left: `2-/10 15 12` is `¯5 3`, so `2-⍨/v` gives forward differences `5 ¯3`!). Scan (`+\\`) retains every running prefix reduction.',
          topics: ['last-axis reduce (/) vs first-axis reduce (⌿)', 'n-wise windowed reductions (2+/, 3⌈/)', 'scan (+\\, ⌈\\, ∨\\) running prefixes', 'right-to-left reduction semantics (especially for - and ÷)', 'empty-vector identity elements (+/⍬ is 0, ×/⍬ is 1)'],
          snippet: {
            lang: 'apl',
            code: 'm ← 2 3 ⍴ 1 2 3 4 5 6\n+/ m                ⍝ => 6 15 (row sums)\n+⌿ m                ⍝ => 5 7 9 (column sums)\n+\\ 2 3 5            ⍝ => 2 5 10 (running totals)\n2 +/ 10 20 30 40    ⍝ => 30 50 70 (sliding window sum)',
            caption: 'n-wise reduction turns sliding-window sums, moving averages, and delta checks into 3-character idioms.',
          },
          practice:
            'Compute a 3-day moving average, running maximum drawdown (v - ⌈\\v), and strict monotonicity check (∧/2</v) over a price vector using reduce, scan, and n-wise windows.',
        },
        {
          id: 'dfns-guards-and-recursion',
          title: 'Direct functions (dfns): ⍺, ⍵, guards, lexical scope, and ∇',
          summary:
            'Modern APL favors **dfns** (`{ ... }`)—lexically scoped functional expressions where `⍵` (omega) is always the right argument, `⍺` (alpha) is the optional left argument (with default `⍺←default` for ambivalent functions!), `cond: result` guards branch cleanly, and `∇` recurses cleanly (tail-call optimized!). Assignments inside a dfn are automatically local, avoiding the global-variable leakage that plagued traditional tradfns.',
          topics: ['dfn syntax { ... }, ⍵ right arg, ⍺ left arg', 'ambivalent dfns with default left arg (⍺←1)', 'guard expressions (condition: returnValue)', 'self-recursion with ∇ and tail-call optimization', 'automatic lexical scoping inside dfns'],
          snippet: {
            lang: 'apl',
            code: 'gcd ← {⍵=0: ⍺ ⋄ ⍵ ∇ ⍵|⍺}\n48 gcd 18           ⍝ => 6\n\nclamp ← {⍺←0 ⋄ ⍺⌈⍵} ⍝ default floor 0 if called monadically\nclamp ¯3 5          ⍝ => 0 5',
            caption: 'Guards (:) and diamond separators (⋄) keep recursive and ambivalent dfns razor-sharp.',
          },
          practice:
            'Write three dfns: an ambivalent moving-average function defaulting window size ⍺←3, a Euclidean gcd using ∇, and a recursive binary-tree or quicksort dfn.',
        },
        {
          id: 'grading-sorting-and-indexing',
          title: 'Grade up/down (⍋, ⍒), indirect sorting, and squad indexing (⌷)',
          summary:
            'Rather than providing a baked-in `sort` that only sorts one array, APL gives you the far more powerful **grade up** (`⍋`) and **grade down** (`⍒`), which return the *permutation of indices* that would sort an array stably! Sorting a vector is `v[⍋v]`, sorting a table by column 2 is `tbl[⍋tbl[;2];]`, and sorting names by a parallel score vector is `names[⍒scores]`—keeping parallel columns aligned effortlessly. Also learn index-free squad (`⌷`) for tacit and rank-polymorphic indexing.',
          topics: ['monadic grade up (⍋) and grade down (⍒)', 'sorting parallel vectors and matrix rows stably', 'bracket indexing (m[rows;cols]) and elided axes', 'index-free squad (⌷) and pick (⊃)', 'inverting a permutation with ⍋⍋p'],
          snippet: {
            lang: 'apl',
            code: 'names  ← \'Ada\' \'Grace\' \'Alan\'\nscores ← 92 99 95\nnames[⍒scores]      ⍝ => Grace Alan Ada (sorted by descending score)\nscores[⍋scores]     ⍝ => 92 95 99',
            caption: 'Because ⍋/⍒ return sorting indices instead of values, sorting parallel tables takes one expression.',
          },
          practice:
            'Sort a 2D table of (zone, delay) pairs by ascending zone and descending delay, and verify how ⍋⍋v computes the rank order of every element.',
        },
        {
          id: 'sets-membership-index-of-and-unique',
          title: 'Set primitives: index-of (⍳), membership (∊), unique (∪), without (~)',
          summary:
            'Dyadic set primitives turn lookup tables and deduplication into O(n) hash-accelerated C loops inside the Dyalog interpreter: `keys⍳queries` finds the index of every query inside `keys` (returning `1+≢keys` on miss under `⎕IO←1`), `a∊b` yields a Boolean mask of elements of `a` present in `b`, `∪v` removes duplicates preserving first-seen order, `a∩b` intersects, and `a~b` removes all elements of `b` from `a`.',
          topics: ['dyadic index-of (haystack ⍳ needles) hash-accelerated lookup', 'membership (a ∊ b) Boolean mask', 'unique (∪), union (∪), intersection (∩), without (~)', 'interval index (⍸) binary search into sorted breakpoints', 'matching entire rows of matrices with ⍳ and ∊'],
          snippet: {
            lang: 'apl',
            code: 'bins ← 0 60 70 80 90\nscores ← 55 72 88 94\n\'FDCBA\'[bins ⍸ scores]   ⍝ => \'FCBA\' (vectorized bucket lookup!)',
            caption: 'Dyadic interval index (⍸) performs vectorized binary search over sorted bucket boundaries.',
          },
          practice:
            'Use ∪, ⍳, ∊, ~, and dyadic ⍸ to classify 1,000 test scores into letter grades, strip stop-words from a token list, and map station names to numeric IDs.',
        },
        {
          id: 'key-operator-grouping-and-histograms',
          title: 'The Key operator (⌸): group-by, frequency counts, and pivots',
          summary:
            'Dyalog\'s **Key** operator (`f⌸`) is APL\'s equivalent of SQL `GROUP BY`: given keys on the left (or monadically on the right), it groups every index/value sharing the same unique key and invokes `{⍺ ⍵}` with each unique key `⍺` and its grouped indices/values `⍵`! Counting frequencies of every unique vote is literally `{⍺,≢⍵}⌸votes`, and summing sales per department is `depts {⍺,+/⍵}⌸ sales`—one readable line with zero hash-map boilerplate.',
          topics: ['monadic Key ({⍺ ⍵}⌸ keys) receiving key and index vector', 'dyadic Key (keys {⍺,+/⍵}⌸ vals) SQL GROUP BY', 'one-line frequency histograms ({⍺,≢⍵}⌸)', 'building inverted indices with Key', 'preserving first-appearance key order'],
          snippet: {
            lang: 'apl',
            code: 'depts ← \'Eng\' \'Ops\' \'Eng\' \'Fin\' \'Ops\' \'Eng\'\ncosts ←  120   80    90    50    40    60\ndepts {⍺ (+/⍵)}⌸ costs\n⍝ => Eng 270 | Ops 120 | Fin 50',
            caption: 'Key (⌸) performs hash-accelerated grouping and aggregation across any vector or matrix.',
          },
          practice:
            'Group a dataset of ballot votes and transaction amounts using monadic and dyadic Key (⌸) to compute counts, sums, means, and index lists per unique key.',
        },
        {
          id: 'nested-arrays-enclose-disclose-and-each',
          title: 'Nested arrays: strand notation, enclose (⊂), disclose (⊃), and each (¨)',
          summary:
            'Real data often has ragged shapes (a list of variable-length strings or JSON objects). APL supports nested arrays via strand notation (`\'Ada\' \'APL\' \'Nim\'`), enclose (`⊂x` wraps an array into a scalar box), disclose (`⊃x` unboxes), match (`≡` deep structural equality + monadic `≡` nesting depth), and the **each** operator (`f¨` maps `f` over every nested element). Use nested arrays where data is genuinely ragged, and convert back to flat rectangular arrays (`↑`) before heavy numeric crunching.',
          topics: ['strand notation vs flat character matrices', 'enclose (⊂), disclose (⊃), and mix (↑) / split (↓)', 'each operator (¨) mapping over nested elements', 'deep equality match (≡) and nesting depth (|≡x)', 'partitioned enclose (⊆) splitting strings on delimiters'],
          snippet: {
            lang: 'apl',
            code: 'line ← \'ada,cobol,fortran,apl\'\nwords ← (\',\'≠line) ⊆ line   ⍝ partitioned enclose splits on comma!\n≢¨ words                     ⍝ => 3 5 7 3 (length of each word)\n↑ words                      ⍝ mix into padded 4×7 char matrix',
            caption: 'Partitioned enclose (⊆) splits delimited text cleanly without writing a character-by-character loop.',
          },
          practice:
            'Split a CSV line with partitioned enclose (⊆), trim spaces from each token with ¨, mix into a character matrix with ↑, and verify structural equality with ≡.',
        },
      ],
      checkpoint:
        'Build a Dyalog APL analytics script using dfns, Key (⌸), interval index (⍸), grading (⍋/⍒), and partitioned enclose (⊆) to parse, group, rank, and summarize a multi-column CSV fixture with zero explicit loops.',
    },
    {
      level: 'advanced',
      title: 'Outer/inner products, Rank (⍤), tacit trains, Stencil (⌺), and Power (⍣)',
      goal: 'Master APL\'s higher-order operators—products, Rank cells/frames, point-free trains, Stencil neighborhoods, and fixed-point Power iteration.',
      lessons: [
        {
          id: 'outer-and-inner-products',
          title: 'Outer product (∘.f) and generalized inner product (f.g)',
          summary:
            'Outer product (`a ∘.f b`) applies any dyadic function `f` to every pair of elements from `a` and `b`—generating multiplication tables (`1 2 3∘.×4 5`), equality matrices (`s∘.=s`), or pairwise distances in one stroke. Generalized **inner product** (`a f.g b`) pairs rows of `a` with columns of `b` via `g` and reduces via `f`: `+.×` is standard matrix multiplication, `∧.=` tests exact row equality, `∨.∧` is Boolean transitive closure (graph reachability!), and `⌊.+` computes shortest-path relaxation in tropical algebra!',
          topics: ['outer product (∘.×, ∘.=, ∘.-) and output shape (⍴a),(⍴b)', 'standard matrix multiply (+.×) and conformability', 'Boolean graph reachability (∨.∧)', 'tropical shortest-path algebra (⌊.+)', 'row-matching and fuzzy comparison inner products (∧.=, ⌈.|)'],
          snippet: {
            lang: 'apl',
            code: '1 2 3 ∘.× 1 2 3 4   ⍝ 3×4 multiplication table\nA ← 2 2 ⍴ 1 2 3 4\nA +.× A             ⍝ matrix product\n⍝ One step of Floyd-Warshall / Bellman-Ford shortest paths:\nstep ← {⍵ ⌊.+. ⍵}   ⍝ use D ⌊.+ D on an adjacency distance matrix',
            caption: 'Inner product generalizes dot products across any algebraic semiring (+/×, ∨/∧, ⌊/+).',
          },
          practice:
            'Implement matrix multiplication (+.×), Boolean graph reachability (∨.∧), and all-pairs shortest path relaxation (⌊.+) over a 4-node directed weighted graph matrix.',
        },
        {
          id: 'rank-operator-cells-and-frames',
          title: 'The Rank operator (⍤): cells, frames, and leading-axis thinking',
          summary:
            'The **Rank** operator (`f⍤k`) is one of the deepest ideas in array programming: it splits an array into a **frame** of leading axes holding **k-cells** (0-cells are scalars, 1-cells are rows/vectors, 2-cells are matrices), applies `f` independently to every k-cell, and reassembles the results cleanly inside the frame. Instead of wrestling with bracket axis syntax (`+/[1]`), `+⍤1` adds a vector to every row of a matrix, `(+/)⍤1` sums every row, and `f⍤1 2` pairs vectors on the left with matrices on the right cleanly across arbitrary dimensions!',
          topics: ['k-cells (0=scalar, 1=vector, 2=matrix) and leading frames', 'monadic f⍤k and dyadic f⍤l r syntax', 'adding a vector to every row (+⍤1) vs every column (+⍤0 1)', 'negative rank (f⍤¯1) operating on major cells', 'replacing legacy bracket-axis [k] hacks with ⍤'],
          snippet: {
            lang: 'apl',
            code: 'm ← 3 4 ⍴ ⍳12\nweights ← 10 20 30 40\nm +⍤1 ⊢ weights     ⍝ add weights vector to every row of m\nweights ← 100 200 300\nweights +⍤0 1 ⊢ m   ⍝ add each scalar in weights to its matching row',
            caption: 'Rank (⍤) makes broadcasting rules explicit, composable, and uniform across any tensor dimension.',
          },
          practice:
            'Center every column of a 2D matrix by subtracting its column mean, normalize every row to unit L2 length using ⍤1, and compute pairwise Euclidean distances between two point sets.',
        },
        {
          id: 'tacit-programming-trains-and-forks',
          title: 'Tacit (point-free) programming: forks, atops, and combinators',
          summary:
            'Dyalog APL supports **function trains**—composing functions purely without naming `⍺` or `⍵`! A 2-train `(f g)` is an **atop** (`f (g ⍵)` or `f (⍺ g ⍵)`), while a 3-train `(f g h)` is a **fork** (`(f ⍵) g (h ⍵)`), turning arithmetic mean into the famous 5-character fork `mean ← +/÷≢` ("sum divided by tally")! Pair forks with **commute/selfie** (`⍨`: `÷⍨` swaps args, `+⍨ x` doubles `x`), **bind** (`∘`), **over** (`⍥`: `=⍥≢` compares lengths!), and `⊢`/`⊣` (right/left identity) for astonishingly clear idioms—while knowing when a dfn is clearer than an over-golfed 9-glyph train.',
          topics: ['3-train forks ((f g h) ⍵ ←→ (f ⍵) g (h ⍵))', '2-train atops ((f g) ⍵ ←→ f (g ⍵))', 'iconic forks: mean (+/÷≢), palindrome (≡∘⌽), sort (⊢[⍋])', 'commute/selfie (⍨), beside (∘), over (⍥), and atop (⍤)', 'readability balance: tacit idioms vs explicit dfns'],
          snippet: {
            lang: 'apl',
            code: 'mean   ← +/ ÷ ≢\ncenter ← ⊢ - mean\nsameLen ← =⍥≢\nmean 10 20 30 40        ⍝ => 25\ncenter 10 20 30 40      ⍝ => ¯15 ¯5 5 15',
            caption: 'mean (+/÷≢) and center (⊢ - mean) read like textbook mathematical definitions and execute directly.',
          },
          practice:
            'Write tacit trains for arithmetic mean, variance (mean of squared centered values), palindrome test, and case-insensitive string equality using over (⍥), then test each on vectors and scalars.',
        },
        {
          id: 'power-operator-and-fixed-points',
          title: 'The Power operator (⍣): iteration, conditionals, and fixed points',
          summary:
            'Instead of `for` or `while` loops, APL\'s **Power** operator (`f⍣n`) applies function `f` exactly `n` times (`f⍣0` is identity, `f⍣1` runs once—great for conditional steps `f⍣cond`!), and giving a dyadic comparator like `≡` (`f⍣≡`) iterates `f` repeatedly until two consecutive outputs match—solving fixed-point convergence, Newton-Raphson square roots, and graph transitive closure in a single expression!',
          topics: ['counted iteration (f⍣n) and conditional application (f⍣bool)', 'fixed-point convergence (f⍣≡) until output stabilizes', 'custom convergence predicates (f⍣{1e¯9 > |⍺-⍵})', 'function inverse (f⍣¯1) on invertible primitives', 'expressing while-loops functionally without mutable state'],
          snippet: {
            lang: 'apl',
            code: '⍝ Newton-Raphson square root until floating-point fixed point:\nsqrt ← {0.5×⍵+⍺÷⍵}⍣≡\n2 sqrt 1            ⍝ => 1.4142135623730951\n⍝ Transitive closure of a Boolean adjacency matrix:\nclosure ← {⍵ ∨ ⍵∨.∧⍵}⍣≡',
            caption: 'f⍣≡ iterates cleanly until successive approximations become identical, eliminating manual while loops.',
          },
          practice:
            'Use ⍣ to compute Newton-Raphson cube roots, advance Conway\'s Game of Life by N generations, and find the transitive closure of a directed graph with ⍣≡.',
        },
        {
          id: 'stencil-and-cellular-automata',
          title: 'The Stencil operator (⌺) and 2D neighborhood convolutions',
          summary:
            'Image filters, finite-difference PDE stencils, and cellular automata all evaluate a local window around every cell of a grid. Dyalog\'s **Stencil** operator (`f⌺windowSize`) slides a `3 3` (or `h w` with custom stride!) zero-padded neighborhood window across every cell of a matrix and applies `f` to each patch—so Conway\'s Game of Life or a 2D blur/Sobel edge detector becomes a compact, declarative 1-line expression alongside classic toroidal rotation (`1 ¯1 0∘.⌽`).',
          topics: ['Stencil operator (f⍤ / f⌺(3 3)) sliding windows', 'zero-padded boundary handling vs toroidal ⌽/⊖ wrapping', 'custom stencil strides (e.g., 2×2 downsampling)', 'Conway\'s Game of Life in APL', '2D box blur and Sobel edge kernels with ⌺'],
          snippet: {
            lang: 'apl',
            code: '⍝ One generation of Conway\'s Game of Life with 3×3 Stencil:\nlife ← {3=s-⍵∧4=s←+/,⍵}⌺3 3\n⍝ Or toroidal wrapping via neighbor shifts:\nlifeTorus ← {3=s-⍵∧4=s←+/,¯1 0 1∘.⊖¯1 0 1∘.⌽⊂⍵}',
            caption: 'Stencil (⌺3 3) handles zero-padded neighborhoods directly; outer rotations wrap toroidally.',
          },
          practice:
            'Implement both a toroidal Game of Life glider test (verifying glider translation after 4 steps) and a 3×3 image blur / Sobel filter using Stencil (⌺3 3).',
        },
        {
          id: 'json-files-and-system-functions',
          title: 'System functions (⎕): ⎕JSON, ⎕CSV, ⎕NGET, and error trapping',
          summary:
            'Dyalog APL ships modern I/O directly as quad (`⎕`) system functions: `⎕JSON` parses and emits JSON straight to/from Dyalog namespaces and arrays, `⎕CSV` reads/writes RFC-4180 CSV files with automatic numeric column conversion, `⎕NGET`/`⎕NPUT` read/write UTF-8 text files cleanly, and `:Trap` / `::` (dfn error guard) handle domain or file errors deterministically without halting the session.',
          topics: ['⎕JSON bidirectional JSON <-> namespace/array conversion', '⎕CSV fast tabular CSV parsing and writing', '⎕NGET and ⎕NPUT UTF-8 file I/O', 'dfn error guards (0:: fallback) and :Trap / :Else', '⎕R and ⎕S PCRE regular-expression replace and search'],
          snippet: {
            lang: 'apl',
            code: 'obj ← ⎕JSON \'{"station":"West","readings":[12,18,15]}\'\nmean ← +/÷≢\nobj.station, \': \', ⍕ mean obj.readings',
            caption: '⎕JSON maps JSON objects directly onto dot-accessible Dyalog namespaces.',
          },
          practice:
            'Read a CSV or JSON fixture with ⎕CSV / ⎕JSON, compute grouped statistics with Key (⌸), guard malformed inputs with 0::, and write the summarized JSON report via ⎕NPUT.',
        },
      ],
      checkpoint:
        'Build a Dyalog APL toolkit combining Rank (⍤), tacit forks, inner/outer products, Stencil (⌺) image/Life kernels, Power (⍣≡) fixed-point solvers, and ⎕JSON/⎕CSV I/O.',
    },
    {
      level: 'expert',
      title: 'Flat array performance, profiling, Link/Git packaging, and Co-dfns',
      goal: 'Design cache-friendly flat array algorithms, profile Dyalog execution with ]runtime and ⎕PROFILE, ship Git-backed Link namespaces, and understand modern APL compilation.',
      lessons: [
        {
          id: 'flat-array-oriented-design-and-memory',
          title: 'Flat array-oriented architecture vs slow nested pointer trees',
          summary:
            'The #1 performance mistake in APL is writing Lisp-style code full of nested arrays and `¨` (each)—which forces the interpreter to allocate millions of tiny heap pointers and dispatch the loop in interpreted overhead! True **flat array-oriented programming** (championed by Aaron Hsu\'s Co-dfns tree algorithms) stores trees, graphs, and tables in contiguous parallel flat numeric vectors (e.g., parent-index arrays and depth vectors) and bit-packed 1-bit Boolean arrays (8 booleans per byte!), running 10x–100x faster on modern CPUs and GPUs.',
          topics: ['bit-packed 1-bit Boolean arrays (datatype 11) SIMD speed', 'avoiding nested ¨ loops in favor of flat contiguous arrays', 'representing trees and graphs with flat parent/depth vectors', 'estimating temporary memory (shape × element bytes) vs WS FULL', 'blocking giant outer products (N×N) into cache-sized tiles'],
          practice:
            'Compare a nested-each (¨) implementation of pairwise filtering or tree depth calculation against a flat contiguous array version on 500,000 elements, measuring both time and workspace bytes.',
        },
        {
          id: 'profiling-runtime-and-interpreter-idioms',
          title: 'Benchmarking with ]runtime, ⎕PROFILE, and Dyalog idiom recognition',
          summary:
            'Never guess which APL spelling is faster—Dyalog ships the built-in `]runtime -compare` user command (from the `dfns` workspace) to benchmark two expressions head-to-head and `⎕PROFILE` to capture line-level execution hotspots across a codebase. Learn how Dyalog\'s C interpreter recognizes high-speed **idioms** (e.g., `+/∧\b`, `⊃⌽v`, `0=≢v`, `v[⍋v]`) and compiles them into dedicated zero-allocation C loops, plus when `⎕DR` (data representation) reveals unintended promotion from 1-bit Boolean or 1-byte int to 64-bit float.',
          topics: [']runtime -compare head-to-head benchmarking', '⎕PROFILE CPU profiling and ⎕AI timing', 'Dyalog interpreter idiom recognition table', 'inspecting internal storage types with ⎕DR (11=bool, 83=i8, 323=i32, 645=f64)', 'spotting hidden float promotion or nested-array copies'],
          snippet: {
            lang: 'apl',
            code: '⎕DR 0 1 1 0         ⍝ => 11 (1-bit packed Boolean: 8 values per byte!)\n⎕DR 1 2 3 4         ⍝ => 83 (1-byte signed int)\n⎕DR 1.5 2.0         ⍝ => 645 (64-bit IEEE float)',
            caption: 'Inspecting ⎕DR confirms whether your arrays stay in ultra-fast 1-bit Boolean or compact integer storage.',
          },
          practice:
            'Benchmark three implementations of matrix row-normalization or duplicate removal with ]runtime -compare, inspect ⎕DR of every intermediate array, and eliminate unnecessary float/nested promotions.',
        },
        {
          id: 'link-git-namespaces-and-tatin',
          title: 'Modern engineering: Link, scripted namespaces, Git, and Tatin',
          summary:
            'Modern Dyalog APL completely replaces opaque binary `.dws` workspaces with plain-text UTF-8 source files synchronized live via **Link** (`]Link.Create`) into `.aplf` (functions), `.apln` (namespaces), and `.aplc` (classes) so APL teams use Git, GitHub pull requests, and CI identically to any other language! Package and share libraries with **Tatin** (APL\'s package manager) and project manager **Cider**, always declaring `⎕IO` and `⎕ML` explicitly at the top of every scripted namespace.',
          topics: ['Link (]Link.Create) syncing live sessions with plain-text Git files', 'scripted namespaces (.apln), functions (.aplf), and classes (.aplc)', 'declaring ⎕IO and ⎕ML explicitly per namespace boundary', 'Tatin package manager and Cider project workspaces', 'running headless Dyalog APL scripts in Linux CI pipelines'],
          snippet: {
            lang: 'apl',
            code: ':Namespace Stats\n    ⎕IO ← 0\n    ⎕ML ← 1\n    Mean ← +/ ÷ ≢\n    Var  ← {Mean (⍵ - Mean ⍵)*2}\n:EndNamespace',
            caption: 'Scripted namespaces pin ⎕IO and ⎕ML explicitly and diff cleanly inside Git pull requests.',
          },
          practice:
            'Organize a multi-function library inside a scripted :Namespace (.apln) with explicit ⎕IO←0, load it cleanly into a fresh session (via Link or ⎕FIX), and run an automated assertion suite.',
        },
        {
          id: 'edge-cases-empty-arrays-and-prototypes',
          title: 'Array edge cases: empty arrays, prototypes, and singleton scalars',
          summary:
            'Writing industrial-strength APL requires mastering empty arrays (`⍬` numeric empty vector `0⍴0`, `\'\'` empty char vector, `0 3⍴0` empty 3-column matrix), **prototypes** (the fill element carried by an empty array), and the subtle gulf between a scalar (`5`, shape `⍬`, rank `0`), a 1-element vector (`,5`, shape `,1`, rank `1`), and a `1×1` matrix (`1 1⍴5`)! Always test every function on empty arrays, singletons, scalars, and higher-rank inputs using strict `≡` (which checks BOTH shape and value).',
          topics: ['empty arrays (⍬, \'\', 0 3⍴0) and fill prototypes', 'scalar vs 1-element vector vs 1×1 matrix differences', 'strict ≡ assertion testing shape AND values', 'guarding division by zero on empty inputs (≢⍵=0)', 'identity elements of reductions (+/⍬, ×/⍬, ⌈/⍬)'],
          practice:
            'Build an automated test runner checking every function in your library against empty vectors (⍬), 0×N matrices, scalars, 1-element vectors, and 3D arrays using ≡.',
        },
        {
          id: 'codfns-gpu-compilation-and-ffi',
          title: 'Co-dfns GPU compilation, ⎕NA native FFI, and Jarvis web APIs',
          summary:
            'APL is not confined to an interpreter: **Co-dfns** compiles flat dfns directly into high-performance parallel C/C++ and CUDA GPU kernels (famously compiling itself inside a tiny flat array AST!), **⎕NA** calls native C shared libraries (`.so`/`.dll`) directly from APL with zero glue, and Dyalog\'s **Jarvis** exposes APL namespaces straight over HTTP/REST JSON endpoints—letting quantitative finance and actuarial teams serve sub-millisecond APL pricing models inside modern microservices.',
          topics: ['Co-dfns flat-array compiler targeting multicore CPU and CUDA GPUs', '⎕NA native C shared-library FFI declarations', 'Jarvis lightweight REST/JSON microservice server for Dyalog', 'deploying Dyalog APL inside Linux containers', 'bridging APL with Python / .NET (Dyalog .NET bridge)'],
          practice:
            'Bind a standard C math function via ⎕NA (or structure a JSON-in/JSON-out namespace handler ready for Jarvis), testing typed argument marshaling and error handling.',
        },
        {
          id: 'iverson-lineage-bqn-j-k-and-tensors',
          title: 'The Iverson lineage: J, K/q, BQN, and array thinking in NumPy/JAX',
          summary:
            'Mastering APL permanently upgrades how you write Python NumPy, PyTorch, JAX, Julia, and SQL: broadcasting is Rank (`⍤`), boolean indexing is Compress (`/`), `np.einsum` is generalized inner/outer products, and `cumsum` is Scan (`+\\`). Understand the vibrant modern array-language family descended directly from Iverson\'s APL: **J** (ASCII notation + leading-axis rank), **K/q (kdb+)** (ultra-low-latency Wall Street tick databases), and **BQN** (modern open-source functional array language with first-class functions and 0-based indexing).',
          topics: ['mapping APL primitives onto NumPy/PyTorch/JAX operations', 'J (ASCII, rank polymorphism, forks)', 'K and q (kdb+ high-frequency time-series databases)', 'BQN modern functional array language', 'reading Iverson\'s Turing Award lecture "Notation as a Tool of Thought"'],
          practice:
            'Take one non-trivial algorithm (e.g., k-means step or moving Bollinger bands), write it in both Dyalog APL and NumPy/Fortran, and compare clarity, temporary allocations, and vectorization.',
        },
      ],
      checkpoint:
        'Deliver a Git-versioned Link/scripted-namespace Dyalog APL library with flat bit-packed array algorithms, edge-case tests (empty/scalar/singleton via ≡), ⎕DR representation audit, and ]runtime -compare benchmarks.',
    },
  ],
  projects: [
    {
      id: 'multiplication-and-distance-cloth',
      title: 'Outer-product multiplication, modulo, and heat-map generator',
      level: 'foundation',
      pitch:
        'Use outer product (∘.×, ∘.|), reshape (⍴), and Boolean masks to build formatted multiplication tables, prime-sieve grids, and ASCII heat maps without a single loop. Verify every output shape explicitly with ⍴ and ≢.',
      skills: ['outer product (∘.f)', 'shape (⍴) and tally (≢)', 'Boolean masks and branchless math'],
      milestones: [
        'Generate multiplication and modular-residue matrices across arbitrary index origins (⎕IO←0)',
        'Build a 1-line Sieve of Eratosthenes using outer product and Boolean counting',
        'Check corner values, symmetry, and empty-vector inputs cleanly',
      ],
    },
    {
      id: 'running-rainfall-drawdown',
      title: 'Running rainfall & financial drawdown analyzer via scans',
      level: 'foundation',
      pitch:
        'Analyze daily rainfall or portfolio return vectors using scan (+\\, ⌈\\), n-wise windows (3+/), and where (⍸) to identify peak drawdowns, dry-spell lengths, and threshold-crossing dates in pure branchless APL.',
      skills: ['scan (+\\ and ⌈\\)', 'n-wise reductions', 'where (⍸) and compress (/)'],
      milestones: [
        'Compute running cumulative totals and rolling maximum drawdowns (v - ⌈\\v)',
        'Locate every threshold crossing with ⍸ and measure longest consecutive streak lengths',
        'Verify results against hand-worked edge cases (flat, monotonic, empty)',
      ],
    },
    {
      id: 'key-ballot-and-ledger-aggregator',
      title: 'Key-operator (⌸) ranked ballot & transaction aggregator',
      level: 'core',
      pitch:
        'Parse CSV/JSON ballot or expense records using ⎕CSV/⎕JSON and compute per-candidate tallies, department totals, means, and descending rankings using Key (⌸) and grade down (⍒). Handle ties and single-vote edge cases cleanly.',
      skills: ['Key operator (⌸)', 'grade down (⍒) sorting', '⎕CSV / ⎕JSON I/O'],
      milestones: [
        'Aggregate counts and totals per unique key with {⍺,≢⍵}⌸ and keys {⍺,+/⍵}⌸ vals',
        'Rank outputs by descending total with deterministic tie-breaking via ⍒',
        'Test duplicate keys, unknown categories, and empty inputs cleanly',
      ],
    },
    {
      id: 'sliding-window-signal-processor',
      title: 'Tacit sliding-window Bollinger & signal-smoothing toolkit',
      level: 'core',
      pitch:
        'Build a library of concise tacit trains and ambivalent dfns (mean +/÷≢, centered variance, n-wise moving averages, median filters, and peak detectors) operating cleanly across 1D time series and 2D multi-channel matrices via Rank (⍤1).',
      skills: ['tacit trains (forks/atops)', 'Rank operator (⍤1)', 'n-wise windowed reductions'],
      milestones: [
        'Implement mean, standard deviation, and rolling Bollinger bands as composable trains/dfns',
        'Apply filters uniformly across every row of a multi-sensor matrix using ⍤1',
        'Verify numerical accuracy against reference values and check empty/singleton bounds',
      ],
    },
    {
      id: 'tropical-graph-shortest-paths',
      title: 'All-pairs shortest paths & reachability via inner product and Power',
      level: 'core',
      pitch:
        'Solve directed graph reachability (∨.∧) and weighted all-pairs shortest paths (⌊.+) using generalized inner products iterated to convergence via Power (⍣≡)—turning classic triple-loop graph algorithms into two lines of array algebra.',
      skills: ['inner products (∨.∧ and ⌊.+)', 'Power fixed-point (⍣≡)', 'matrix conformability'],
      milestones: [
        'Represent weighted graphs with ∞ (or large sentinel) non-edges and zero diagonals',
        'Compute transitive closure and shortest-path distance matrices via ⍣≡',
        'Verify disconnected components, self-loops, and exact path lengths on reference graphs',
      ],
    },
    {
      id: 'toroidal-life-and-automata-lab',
      title: 'Conway\'s Game of Life & multi-rule cellular automata engine',
      level: 'advanced',
      pitch:
        'Implement both zero-padded (⌺3 3 Stencil) and toroidal-wrapping (¯1 0 1∘.⊖¯1 0 1∘.⌽) 2D cellular automata supporting Conway\'s Life, HighLife, and Brian\'s Brain, advancing N generations with Power (⍣) and keeping state in compact 1-bit Boolean arrays (⎕DR=11).',
      skills: ['Stencil (⌺3 3) and rotations', '1-bit Boolean arrays (⎕DR 11)', 'Power operator (⍣)'],
      milestones: [
        'Verify classic Life patterns (blinker period-2, glider diagonal translation after 4 steps)',
        'Compare speed and ⎕DR storage type between Stencil and toroidal rotation kernels',
        'Render ASCII/Unicode frames cleanly for arbitrary grid sizes',
      ],
    },
    {
      id: 'pairwise-spatial-distance-atlas',
      title: 'Multi-dimensional pairwise distance & k-nearest-neighbors engine',
      level: 'advanced',
      pitch:
        'Compute exact pairwise Euclidean, Manhattan, and cosine distance matrices between coordinate sets of arbitrary dimension using Rank (⍤), outer/inner products, and grade up (⍋) to extract k-nearest neighbors cleanly without loops.',
      skills: ['Rank (⍤1 1) broadcasting', 'inner/outer products', 'grade up (⍋) k-NN selection'],
      milestones: [
        'Support 2D, 3D, and N-dimensional coordinate matrices with explicit shape checks',
        'Verify symmetry (D≡⍉D), zero diagonal, and triangle inequality on random point clouds',
        'Extract top-k neighbors per point using ⍋⍤1 without materializing unnecessary copies',
      ],
    },
    {
      id: 'interval-timetable-conflict-engine',
      title: 'Bit-packed interval timetable conflict & occupancy solver',
      level: 'advanced',
      pitch:
        'Encode thousands of train/flight platform occupancy intervals as flat Boolean masks and sorted interval-index arrays (⍸) to detect scheduling conflicts, compute peak concurrent occupancy via +⌿, and find free slots with O(1) bit-packed SIMD operations.',
      skills: ['bit-packed Boolean arrays', 'interval index (⍸) and outer comparisons', 'flat array modeling'],
      milestones: [
        'Detect all overlapping pairs cleanly without self-matches or duplicate symmetric pairs',
        'Compute minute-by-minute occupancy curves and peak-demand windows',
        'Verify against a hand-scored fixture and guard empty/back-to-back boundary intervals',
      ],
    },
    {
      id: 'blocked-memory-safe-similarity-engine',
      title: 'Cache-blocked flat similarity engine audited with ]runtime & ⎕DR',
      level: 'expert',
      pitch:
        'Solve the classic APL WS FULL trap by comparing a naive N×N outer-product similarity calculation against a cache-blocked flat-array streaming kernel packaged in a Link-managed scripted namespace. Audit memory usage, ⎕DR types, and wall-clock speed via ]runtime -compare and ⎕PROFILE.',
      skills: ['blocked array algorithms (WS FULL avoidance)', ']runtime and ⎕PROFILE benchmarking', 'Link scripted namespaces'],
      milestones: [
        'Demonstrate exact memory growth of naive N×N outer products vs fixed-memory tiled blocks',
        'Keep all hot arrays flat and un-nested, verifying compact ⎕DR codes throughout',
        'Package in a Git-tracked .apln namespace with ⎕IO←0 and ≡ edge-case test suites',
      ],
    },
    {
      id: 'array-image-convolution-studio',
      title: 'Scripted-namespace grayscale image filter & convolution library',
      level: 'expert',
      pitch:
        'Ship a reusable Dyalog APL image-processing library (Gaussian blur, Sobel edges, median filter, morphological erode/dilate, histogram equalization) supporting 2D images and 3D image stacks via Stencil (⌺) and Rank (⍤2), complete with PGM/JSON I/O, full empty/singleton shape tests, and ]runtime benchmarks.',
      skills: ['Stencil (⌺) and Rank (⍤2) stacks', 'flat array optimization', 'Link/Tatin packaging and profiling'],
      milestones: [
        'Document strict leading-axis conventions (frames of H×W images) across every exported function',
        'Implement linear and non-linear filters verifying exact shapes and edge-case prototypes via ≡',
        'Publish ]runtime -compare and ⎕PROFILE results comparing nested vs flat Stencil paths',
      ],
      stretch: 'Expose a filter endpoint as a local REST JSON API using Jarvis or compile a hot kernel with Co-dfns.',
    },
  ],
  books: [
    {
      title: 'Mastering Dyalog APL',
      author: 'Bernard Legrand',
      kind: 'book',
      free: true,
      note: 'Comprehensive, freely downloadable 800-page textbook covering modern Dyalog APL from first primitives through dfns, namespaces, and I/O.',
    },
    {
      title: 'APL: An Interactive Approach (3rd Edition)',
      author: 'Leonard Gilman and Allen J. Rose',
      kind: 'book',
      note: 'Classic hands-on dialogue introducing array thinking, shapes, and reductions step by step.',
    },
    {
      title: 'Learning APL',
      author: 'Stefan Kruger',
      kind: 'book',
      free: true,
      note: 'Modern, concise online book introducing Dyalog APL idioms, dfns, trains, and Rank with clean contemporary examples.',
    },
  ],
  resources: [
    {
      title: 'TryAPL (Interactive Online Dyalog Session)',
      kind: 'tool',
      url: 'https://tryapl.org/',
      free: true,
      note: 'Instant browser-based Dyalog APL session with clickable glyph bar, hover docs, and interactive tutorials.',
    },
    {
      title: 'Dyalog APL Official Documentation',
      kind: 'docs',
      url: 'https://docs.dyalog.com/',
      free: true,
      note: 'Complete Language Reference, System Functions (⎕JSON, ⎕CSV, ⎕NA), Link, and performance guides.',
    },
    {
      title: 'APL Wiki',
      kind: 'docs',
      url: 'https://aplwiki.com/',
      free: true,
      note: 'Community encyclopedia of APL idioms, trains, Rank, flat array design, and learning guides.',
    },
    {
      title: 'APL Problem Solving Competition Practice',
      kind: 'practice',
      url: 'https://problems.tryapl.org/',
      free: true,
      note: 'Hundreds of real past competition problems with instant test harnesses for mastering array problem solving.',
    },
  ],
}

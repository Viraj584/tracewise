import type { Language } from '../schema'

export const language: Language = {
  id: 'haskell',
  name: 'Haskell',
  family: 'functional',
  year: 1990,
  creators: 'Haskell Committee (Simon Peyton Jones, Paul Hudak, Philip Wadler, et al.)',
  paradigms: ['purely functional', 'lazy', 'declarative'],
  typing: 'static, strong, Hindley-Milner inferred, higher-kinded',
  usedFor: ['compilers and static analyzers', 'high-assurance backends', 'parsers and DSLs', 'formal verification and financial modeling'],
  tagline: 'Make side effects explicit in types and reason about complex software like algebra.',
  hello: {
    lang: 'haskell',
    code: 'main :: IO ()\nmain = putStrLn "Hello from Haskell"',
  },
  visual: 'functional-pipeline',
  related: ['ocaml', 'f-sharp', 'elm', 'scala', 'rust'],
  stages: [
    {
      level: 'foundation',
      title: 'Pure equations, types, and GHCi',
      goal: 'Read Hindley-Milner type signatures, define algebraic data types, and write total recursive functions in GHCi.',
      lessons: [
        {
          id: 'ghci-cabal-and-pure-functions',
          title: 'GHCi workflow, Cabal, and pure equations',
          summary:
            'Haskell functions are pure mathematical mappings: given the same inputs, a function always produces the same output with no hidden mutation or I/O. Use ghcup to manage GHC, Cabal, and Haskell Language Server, and rely on GHCi commands (:t for type, :i for type-class info, :k for kind) to explore libraries interactively. Remember that Haskell uses indentation-sensitive layout rules, so mixing tabs with spaces causes confusing parse errors.',
          topics: ['ghcup toolchain (GHC, Cabal, HLS)', 'GHCi (:t, :i, :k, :r)', 'referential transparency', 'layout rule and whitespace', 'explicit top-level signatures'],
          snippet: {
            lang: 'haskell',
            code: 'hypotenuse :: Double -> Double -> Double\nhypotenuse a b = sqrt (a * a + b * b)\n\n-- In GHCi:\n-- :t hypotenuse  ==> Double -> Double -> Double',
            caption: 'Always annotate top-level functions so GHC catches intent mismatches early.',
          },
          practice:
            'Launch GHCi via ghcup, load a small module with three arithmetic helpers, and inspect the inferred types and type-class constraints of (+), (==), and map using :t and :i.',
        },
        {
          id: 'hindley-milner-currying-inference',
          title: 'Hindley-Milner inference, currying, and partial application',
          summary:
            'Every Haskell function takes exactly one argument and returns either a value or another function, so a -> b -> c is right-associative (a -> (b -> c)). This makes partial application, operator sections like (+ 10), and point-free pipelines with (.) and ($) natural and concise. Beginners often trip on numeric polymorphism: a literal like 5 has type Num a => a, not Int, so passing an Int where a Double is expected requires explicit conversion via fromIntegral.',
          topics: ['parametric polymorphism (a -> a)', 'currying and right-associative ->', 'operator sections and (.) / ($)', 'Num and Integral constraints', 'fromIntegral explicit conversion'],
          snippet: {
            lang: 'haskell',
            code: 'normalize :: [Int] -> [Double]\nnormalize xs =\n  let total = fromIntegral (sum xs)\n  in map ((/ total) . fromIntegral) xs',
            caption: 'Function composition (.) and sections build readable pipelines without extra lambdas.',
          },
          practice:
            'Write three pipeline functions using (.), ($), and operator sections to normalize, filter, and average a list of integers, explicitly resolving every Num/Fractional mismatch.',
        },
        {
          id: 'algebraic-data-types-and-matching',
          title: 'Algebraic data types, newtype, and exhaustive matching',
          summary:
            'Algebraic data types combine product types (records and tuples) with sum types (tagged unions) via data, while newtype creates a zero-overhead distinct wrapper erased completely at runtime. Pattern matching deconstructs constructors cleanly in function equations, case expressions, and guards, and compiling with -Wincomplete-patterns ensures GHC flags every unhandled constructor. Confusing type (a transparent synonym) with newtype (a distinct type) is a common error when enforcing domain invariants.',
          topics: ['data sum and product types', 'newtype zero-cost wrappers', 'type synonyms vs newtype', 'pattern matching, guards, where/let', '-Wincomplete-patterns flag'],
          snippet: {
            lang: 'haskell',
            code: 'newtype Port = Port Int deriving (Eq, Show)\n\ndata Endpoint\n  = LocalSocket FilePath\n  | TcpHost String Port\n  deriving (Eq, Show)\n\ndescribe :: Endpoint -> String\ndescribe (LocalSocket p)      = "unix://" <> p\ndescribe (TcpHost h (Port n)) = h <> ":" <> show n',
            caption: 'newtype adds zero runtime cost while preventing Port from mixing with arbitrary Int values.',
          },
          practice:
            'Model a simple JSON value (JNull, JBool, JNum, JStr, JArr, JObj) with a data declaration and write a total pretty-printer compiled under -Wall.',
        },
        {
          id: 'lists-recursion-and-folds',
          title: 'Lists, structural recursion, and foldr versus foldl\'',
          summary:
            'Haskell lists are singly linked lazy cons cells (x : xs) terminated by [], making pattern-matched structural recursion and higher-order folds the core iteration tools. Because Haskell is lazy, foldr works on infinite lists and short-circuiting operators like (&&), whereas foldl builds a giant chain of unevaluated thunks that overflows the stack on large inputs. Always import foldl\' (with the prime) from Data.List whenever reducing a finite list strictly to a scalar accumulator.',
          topics: ['cons (:) and [] lists', 'structural recursion', 'foldr for lazy/infinite streams', 'Data.List.foldl\' strict left fold', 'thunk buildup in naive foldl'],
          snippet: {
            lang: 'haskell',
            code: 'import Data.List (foldl\')\n\nsumSquares :: [Int] -> Int\nsumSquares = foldl\' (\\acc x -> acc + x * x) 0\n\nfirstFiveEvens :: [Int]\nfirstFiveEvens = take 5 (filter even [0..])',
            caption: 'Use foldl\' for strict numeric reductions and lazy pipelines for infinite generators.',
          },
          practice:
            'Compare foldl (+) 0 [1..10000000] against foldl\' (+) 0 [1..10000000] in a compiled binary with +RTS -s and inspect the difference in max residency and allocation.',
        },
        {
          id: 'maybe-either-and-totality',
          title: 'Total functions with Maybe, Either, and NonEmpty',
          summary:
            'Partial Prelude functions like head, tail, (!!), and fromJust crash at runtime on empty inputs and violate the promise of static safety. Total Haskell code replaces them with pattern matching, Maybe a for optional results, Either e a for typed errors, and Data.List.NonEmpty when an input must contain at least one element by construction. Encoding preconditions in input types eliminates defensive runtime checks downstream.',
          topics: ['avoiding head, tail, fromJust', 'Maybe and Data.Maybe helpers', 'Either e a error reporting', 'Data.List.NonEmpty', 'making illegal states unrepresentable'],
          snippet: {
            lang: 'haskell',
            code: 'import Data.List.NonEmpty (NonEmpty (..))\nimport qualified Data.List.NonEmpty as NE\n\nmaxReading :: NonEmpty Double -> Double\nmaxReading = foldr1 max\n\nsafeHead :: [a] -> Maybe a\nsafeHead (x : _) = Just x\nsafeHead []      = Nothing',
            caption: 'Accepting NonEmpty Double guarantees a maximum exists without returning Maybe.',
          },
          practice:
            'Audit a 50-line script containing head, read, and (!!), replacing every partial call with Text.Read.readMaybe, Maybe/Either, and NonEmpty.',
        },
        {
          id: 'typeclasses-and-deriving',
          title: 'Type classes, laws, and deriving strategies',
          summary:
            'Type classes (Eq, Ord, Show, Semigroup, Monoid) specify ad-hoc interfaces backed by mathematical laws such as associativity for Semigroup (<>) and identity for Monoid (mempty). GHC automatically generates boilerplate via deriving (Eq, Ord, Show), and DerivingStrategies lets you choose stock, newtype (GeneralizedNewtypeDeriving), or anyclass explicitly. Never define orphan instances—an instance in a module that defines neither the class nor the data type—because they break global instance coherence across packages.',
          topics: ['Eq, Ord, Show, Semigroup, Monoid', 'type-class laws', 'deriving stock and newtype', 'instance coherence and orphan warnings', '-Worphans compiler flag'],
          snippet: {
            lang: 'haskell',
            code: 'data Stats = Stats { count :: !Int, total :: !Double }\n  deriving (Eq, Show)\n\ninstance Semigroup Stats where\n  Stats c1 t1 <> Stats c2 t2 = Stats (c1 + c2) (t1 + t2)\n\ninstance Monoid Stats where\n  mempty = Stats 0 0.0',
            caption: 'A lawful Monoid instance allows combining partial aggregates across chunks or threads.',
          },
          practice:
            'Define a lawful Semigroup and Monoid for a time-window metrics record (min, max, count, sum) and verify associativity and identity manually in GHCi.',
        },
      ],
      checkpoint:
        'Build a Cabal executable compiled with -Wall -Werror that parses arithmetic expressions into an ADT, simplifies constants, evaluates safely with Either, and contains zero partial functions.',
    },
    {
      level: 'core',
      title: 'Functors, monads, IO, and strictness',
      goal: 'Structure real Cabal projects using Functor/Applicative/Monad, Text/ByteString IO boundaries, monad transformers, and property tests.',
      lessons: [
        {
          id: 'functor-applicative-monad-hierarchy',
          title: 'Functor, Applicative, Monad, and do-notation',
          summary:
            'Functor maps pure functions inside a context (<$>), Applicative applies wrapped functions to independent arguments (<*>), and Monad sequences computations where later steps depend on earlier results (>>=). Haskell do-notation is pure syntactic sugar over (>>=) and (>>), working identically for Maybe, Either, lists, parsers, and IO. Reach for the weakest abstraction that solves the task: Applicative enables static analysis and parallel validation that Monad cannot express.',
          topics: ['Functor (<$>) and laws', 'Applicative (pure, <*>)', 'Monad (>>=) and do-notation desugaring', 'Traversable (traverse, sequenceA)', 'choosing Applicative over Monad'],
          snippet: {
            lang: 'haskell',
            code: 'data Config = Config { host :: String, port :: Int } deriving Show\n\nparseConfig :: [(String, String)] -> Maybe Config\nparseConfig env =\n  Config <$> lookup "HOST" env\n         <*> (lookup "PORT" env >>= readMaybeInt)\n  where\n    readMaybeInt s = case reads s of [(n, "")] -> Just n; _ -> Nothing',
            caption: 'Applicative (<$> and <*>) constructs records cleanly across fallible lookups.',
          },
          practice:
            'Desugar a five-line do-block over Either into explicit (>>=) and lambda calls by hand, then confirm both versions behave identically on Left and Right inputs.',
        },
        {
          id: 'io-boundary-and-text-bytestring',
          title: 'The IO monad, Text, and ByteString boundaries',
          summary:
            'An IO a value is not a side effect in progress—it is a first-class recipe describing an effectful action that the runtime executes only when wired into main. Keep domain logic in pure functions and push IO to a thin outer shell, using strict Data.Text for Unicode text and Data.ByteString for raw bytes. One of the biggest performance mistakes in real Haskell programs is using Prelude String ([Char]), a linked list of boxed characters that consumes roughly 40 bytes per character.',
          topics: ['IO a as first-class actions', 'pure core / thin IO shell', 'Data.Text and OverloadedStrings', 'Data.ByteString for binary I/O', 'why Prelude String is slow'],
          snippet: {
            lang: 'haskell',
            code: '{-# LANGUAGE OverloadedStrings #-}\nimport qualified Data.Text as T\nimport qualified Data.Text.IO as TIO\n\nmain :: IO ()\nmain = do\n  content <- TIO.readFile "notes.txt"\n  let matches = length $ filter (T.isInfixOf "TODO") (T.lines content)\n  print matches',
            caption: 'Strict Data.Text avoids the linked-list overhead of Prelude String on real files.',
          },
          practice:
            'Benchmark counting matching lines in a 50 MB text file using String (readFile) versus strict Data.Text.IO and Data.ByteString, recording wall time and memory.',
        },
        {
          id: 'laziness-whnf-and-strictness',
          title: 'Laziness, thunks, WHNF, and strict data fields',
          summary:
            'Haskell evaluates expressions lazily on demand, storing unevaluated computations on the heap as thunks until forced to Weak Head Normal Form (WHNF)—just the outermost constructor or lambda. Unforced thunks inside long-lived accumulators or record fields cause silent space leaks that crash long-running servers. Prevent them by marking scalar record fields strict (!Int), enabling StrictData in domain modules, and using BangPatterns (!acc) or Control.DeepSeq.force when full normal form is required.',
          topics: ['thunks and graph reduction', 'Weak Head Normal Form (WHNF)', 'seq and BangPatterns (!x)', 'strict fields and StrictData', 'NFData and deepseq'],
          snippet: {
            lang: 'haskell',
            code: '{-# LANGUAGE BangPatterns #-}\n\ndata Counter = Counter { hits :: !Int, bytes :: !Int }\n\nupdate :: Counter -> Int -> Counter\nupdate (Counter !h !b) n = Counter (h + 1) (b + n)',
            caption: 'Bang patterns on record fields ensure numeric updates never accumulate nested thunks.',
          },
          practice:
            'Construct a deliberate space leak with a lazy pair accumulator over 5 million iterations, watch memory climb with +RTS -s, and eliminate it using strict fields and BangPatterns.',
        },
        {
          id: 'monad-transformers-and-readert',
          title: 'Monad transformers, mtl, and the ReaderT pattern',
          summary:
            'Real applications combine effects such as read-only configuration (ReaderT), structured errors (ExceptT), and IO. Stacking transformers with lift works for small tools, while mtl capability classes (MonadReader, MonadIO) decouple business logic from concrete stacks. Avoid Control.Monad.Trans.Writer.Lazy (and even strict WriterT in tight loops) because it notoriously leaks space; production services commonly adopt the ReaderT Env IO pattern where mutable state lives in IORef or TVar inside Env.',
          topics: ['ReaderT, StateT, ExceptT', 'MonadTrans and lift', 'mtl capability classes', 'why WriterT leaks space', 'ReaderT Env IO architecture'],
          snippet: {
            lang: 'haskell',
            code: 'import Control.Monad.Reader\n\ndata Env = Env { envPrefix :: String }\ntype App = ReaderT Env IO\n\nlogMsg :: String -> App ()\nlogMsg msg = do\n  p <- asks envPrefix\n  liftIO $ putStrLn (p <> ": " <> msg)',
            caption: 'ReaderT Env IO passes dependencies cleanly while supporting IO, exceptions, and concurrency.',
          },
          practice:
            'Build a small CLI service using ReaderT Env IO carrying a config struct and an IORef request counter, with pure helper functions tested independently of IO.',
        },
        {
          id: 'testing-hspec-and-quickcheck',
          title: 'Specification and property testing with Hspec and QuickCheck',
          summary:
            'Haskell purity makes automated testing extraordinarily effective: Hspec organizes readable unit and integration specifications while QuickCheck (or Hedgehog) generates random inputs to test algebraic properties and shrinks failing inputs to minimal counterexamples. Always write custom Arbitrary instances or generators for domain types so tests exercise edge cases like empty lists, boundary integers, and Unicode text. Testing round-trip laws (decode (encode x) == Right x) catches subtle serialization bugs immediately.',
          topics: ['Hspec describe/it blocks', 'QuickCheck Property and Arbitrary', 'counterexample shrinking', 'algebraic and round-trip laws', 'cabal test integration'],
          snippet: {
            lang: 'haskell',
            code: 'import Test.QuickCheck\n\nprop_reverseTwice :: [Int] -> Bool\nprop_reverseTwice xs = reverse (reverse xs) == xs\n\nprop_sortIdempotent :: [Int] -> Bool\nprop_sortIdempotent xs = let s = quicksort xs in quicksort s == s',
            caption: 'QuickCheck probes hundreds of generated lists and shrinks any failing counterexample.',
          },
          practice:
            'Add a Cabal test-suite stanza using Hspec and QuickCheck to test a custom run-length encoder/decoder for round-trip fidelity and length bounds.',
        },
        {
          id: 'cabal-containers-and-hoogle',
          title: 'Cabal packages, containers, and searching with Hoogle',
          summary:
            'Cabal manages reproducible project builds via .cabal files and cabal.project freeze plans, pulling libraries from Hackage. Master the core data-structure libraries—Data.Map.Strict, Data.IntMap.Strict, Data.Set, Data.Sequence, and unordered-containers HashMap—remembering that Data.Map.Strict forces values only to WHNF, not deep normal form. When you know the type signature you need (like (a -> Maybe b) -> [a] -> [b]), query Hoogle by type to discover standard functions such as mapMaybe instantly.',
          topics: ['.cabal library/exe/test stanzas', 'cabal freeze and cabal.project', 'Data.Map.Strict and Data.Sequence', 'HashMap and Hashable', 'Hoogle type-directed search'],
          practice:
            'Use Hoogle to discover three standard functions solely by their type signatures, then build a word-cooccurrence index using Data.Map.Strict and Data.IntSet in a multi-component Cabal project.',
        },
      ],
      checkpoint:
        'Build a Cabal package with library, executable, and Hspec/QuickCheck test targets that indexes a directory of UTF-8 documents using strict Data.Text and Data.Map.Strict with zero space leaks under +RTS -s.',
    },
    {
      level: 'advanced',
      title: 'Parsers, STM concurrency, GADTs, and streaming',
      goal: 'Write industrial parser combinators, lock-free STM concurrent systems, type-indexed GADTs, composable optics, and resource-safe streaming pipelines.',
      lessons: [
        {
          id: 'parser-combinators-megaparsec',
          title: 'Parser combinators and diagnostics with Megaparsec',
          summary:
            'Haskell shines at parsing: Megaparsec composes small parsers via Applicative and Alternative (<|>) into full language grammars with automatic line/column tracking and rich syntax error messages. By default Megaparsec commits once a branch consumes input to keep errors sharp and runtime linear; only wrap lookahead branches in try when genuinely ambiguous, and attach human-friendly labels with (<?>). For arithmetic or expression languages, Control.Monad.Combinators.Expr handles precedence and associativity cleanly.',
          topics: ['Megaparsec Parsec Void Text', 'Applicative/Alternative composition', 'try backtracking cost and <?> labels', 'lexeme and whitespace consumers', 'makeExprParser precedence tables'],
          snippet: {
            lang: 'haskell',
            code: 'import Data.Text (Text)\nimport Data.Void (Void)\nimport Text.Megaparsec\nimport Text.Megaparsec.Char\n\ntype Parser = Parsec Void Text\n\nkvPair :: Parser (Text, Text)\nkvPair = (,) <$> takeWhile1P (Just "key") (/= \'=\')\n             <*  char \'=\'\n             <*> takeWhileP (Just "val") (/= \'\\n\')',
            caption: 'Megaparsec combinators parse structured text while preserving exact source offsets.',
          },
          practice:
            'Implement an INI or TOML subset parser with Megaparsec, label expected tokens with (<?>), and print pretty syntax diagnostics using errorBundlePretty.',
        },
        {
          id: 'stm-and-async-concurrency',
          title: 'Green threads, async, and Software Transactional Memory',
          summary:
            'GHC schedules millions of lightweight green threads multiplexed across OS cores, managed cleanly through the async package (concurrently, race, mapConcurrently) which propagates exceptions and cancels sibling threads automatically. For shared mutable state, Software Transactional Memory (TVar, atomically, retry, orElse) executes memory transactions optimistically without locks or deadlocks—and unlike mutexes, STM transactions compose freely into larger atomic operations. Because transactions may roll back and rerun on contention, the type system forbids arbitrary IO inside STM.',
          topics: ['async (concurrently, race, withAsync)', 'STM, TVar, and atomically', 'composable blocking with retry and orElse', 'TQueue and TBQueue bounded channels', 'why IO is forbidden inside STM'],
          snippet: {
            lang: 'haskell',
            code: 'import Control.Concurrent.STM\n\ntransfer :: TVar Int -> TVar Int -> Int -> STM ()\ntransfer from to amount = do\n  bal <- readTVar from\n  check (bal >= amount) -- retries automatically when from changes\n  writeTVar from (bal - amount)\n  modifyTVar\' to (+ amount)',
            caption: 'STM retry suspends the thread until a read TVar mutates—with zero busy-waiting or locks.',
          },
          practice:
            'Build a bounded producer-consumer work queue with TBQueue and async, racing workers against a timeout and verifying zero lost items under 200 concurrent green threads.',
        },
        {
          id: 'gadts-type-families-and-kinds',
          title: 'GADTs, DataKinds, and type-level programming',
          summary:
            'Generalized Algebraic Data Types (GADTs) let each constructor specialize the return type parameter, allowing pattern matching to refine types locally—ideal for well-typed AST evaluators where evaluating an Expr Int is guaranteed by the compiler to yield an Int without runtime tag checks. Combined with DataKinds and TypeFamilies, you can encode state machines, units of measure, or length-indexed vectors directly at compile time. Keep type-level machinery focused on real invariants so error messages stay maintainable.',
          topics: ['GADTs constructor refinement', 'DataKinds promoted types', 'TypeFamilies (closed and open)', 'TypeApplications (@Int)', 'ScopedTypeVariables'],
          snippet: {
            lang: 'haskell',
            code: '{-# LANGUAGE GADTs #-}\n\ndata Expr a where\n  ILit :: Int -> Expr Int\n  BLit :: Bool -> Expr Bool\n  Add  :: Expr Int -> Expr Int -> Expr Int\n  Eq   :: Expr Int -> Expr Int -> Expr Bool\n\neval :: Expr a -> a\neval (ILit n)  = n\neval (BLit b)  = b\neval (Add x y) = eval x + eval y\neval (Eq x y)  = eval x == eval y',
            caption: 'GADTs make ill-typed expressions like Add (BLit True) (ILit 1) impossible to construct.',
          },
          practice:
            'Extend the GADT expression language with If :: Expr Bool -> Expr a -> Expr a -> Expr a and Pair, verifying that mismatched branch types fail compilation.',
        },
        {
          id: 'optics-lenses-and-traversals',
          title: 'Deep immutable updates with lenses, prisms, and traversals',
          summary:
            'Updating a field four levels deep inside nested immutable records using standard Haskell record syntax quickly turns unreadable. Optics (via the optics or lens libraries) compose first-class accessors: a Lens focuses on exactly one field of a product type, a Prism focuses on zero-or-one branch of a sum type, and a Traversal focuses on zero-to-many elements across containers. Because optics compose with ordinary function composition (.) or (%), deep immutable queries and transformations stay concise and type-safe.',
          topics: ['Lens for product fields', 'Prism for sum constructors', 'Traversal for multi-target updates', 'composing optics across structures', 'generic-lens / optics-core'],
          practice:
            'Define a three-level nested configuration ADT with a sum-type auth block, then write compound queries and updates using optics (or microlens) and compare against manual record updates.',
        },
        {
          id: 'streaming-conduit-and-resourcet',
          title: 'Constant-memory streaming and avoiding lazy I/O',
          summary:
            'Classic Prelude lazy I/O (readFile, hGetContents) hides system calls inside thunk evaluation, causing unpredictable file-descriptor exhaustion and silent truncation if a handle closes early. Production Haskell replaces lazy I/O with explicit streaming libraries like conduit, streamly, or pipes paired with ResourceT, guaranteeing deterministic handle cleanup and constant memory regardless of input size. Streaming combinators also compose backpressured compression, parsing, and network sockets cleanly.',
          topics: ['pitfalls of lazy I/O (hGetContents)', 'conduit Source/Conduit/Sink', 'streamly high-throughput streams', 'ResourceT deterministic cleanup', 'constant-memory file/socket pipelines'],
          practice:
            'Build a conduit or streamly pipeline that reads a large CSV stream, filters invalid rows, compresses matching rows, and verifies file descriptors stay bounded via ResourceT.',
        },
        {
          id: 'exceptions-masking-and-resource-safety',
          title: 'Synchronous vs asynchronous exceptions and masking',
          summary:
            'GHC supports asynchronous exceptions—such as ThreadKilled from async cancellation or UserInterrupt from Ctrl-C—that can arrive at virtually any allocation point. Always acquire and release resources with Control.Exception.bracket (or unliftio), which masks async exceptions around acquire and cleanup so handlers never leak sockets. A notorious bug is writing catch action (\\(_ :: SomeException) -> ...), which accidentally swallows ThreadKilled and makes threads unkillable.',
          topics: ['Exception type class and SomeException', 'async exceptions (ThreadKilled)', 'bracket and finally', 'mask and interruptible operations', 'safe-exceptions / unliftio'],
          snippet: {
            lang: 'haskell',
            code: 'import Control.Exception (bracket)\nimport System.IO (IOMode (ReadMode), hClose, hGetLine, openFile)\n\nfirstLine :: FilePath -> IO String\nfirstLine path =\n  bracket (openFile path ReadMode) hClose hGetLine',
            caption: 'bracket masks async exceptions during open and guarantees hClose even on failure.',
          },
          practice:
            'Demonstrate with Control.Concurrent.Async.race how catching SomeException naively blocks cancellation, then fix it using Control.Exception.Safe.catchAny.',
        },
      ],
      checkpoint:
        'Build a concurrent STM-backed task broker or order-matching service with Megaparsec command parsing, async worker cancellation, bracket-safe socket/file cleanup, and QuickCheck concurrency tests.',
    },
    {
      level: 'expert',
      title: 'GHC Core, profiling space leaks, unboxed vectors, and FFI',
      goal: 'Read GHC Core and STG, diagnose heap/space leaks with eventlogs, write unboxed ST/Vector loops, tune the GHC RTS, and interoperate safely with C.',
      lessons: [
        {
          id: 'ghc-core-stg-and-worker-wrapper',
          title: 'Reading GHC Core, STG, and worker-wrapper unboxing',
          summary:
            'GHC compiles surface Haskell down to a tiny explicitly typed intermediate language called Core, then STG (Spineless Tagless G-machine), C--, and native or LLVM machine code. Passing -O2 -ddump-simpl -dsuppress-all lets you inspect Core directly to confirm whether GHC performed worker-wrapper transformation—turning boxed Int recursion into tight unboxed Int# register loops—and whether abstraction penalties disappeared. If Core still allocates closures inside a hot loop, no amount of guessing will match a 5-minute Core audit.',
          topics: ['GHC pipeline (Core -> STG -> C-- -> ASM)', '-ddump-simpl and -dsuppress-all', 'worker-wrapper unboxing (Int#)', 'inlining and SPECIALIZE pragmas', 'spotting closure allocation in Core'],
          snippet: {
            lang: 'haskell',
            code: '{-# LANGUAGE MagicHash #-}\nimport GHC.Exts (Int (..), (+#))\n\n-- Inspect with: ghc -O2 -ddump-simpl -dsuppress-all\naddUnboxed :: Int -> Int -> Int\naddUnboxed (I# a) (I# b) = I# (a +# b)',
            caption: 'GHC Core reveals whether high-level loops compile down to unboxed primitive ops like +#.',
          },
          practice:
            'Compile a recursive sum function with and without a strict accumulator using ghc -O2 -ddump-simpl -dsuppress-all and identify the unboxed Int# loop in Core.',
        },
        {
          id: 'profiling-space-leaks-eventlog',
          title: 'Hunting CPU bottlenecks and space leaks with GHC RTS',
          summary:
            'When memory grows unexpectedly in Haskell, compile with -prof -fprof-auto (or -eventlog) and run with +RTS -p -hc -hy -l to capture cost-centre profiles and heap residency by type or closure. Visualizing the .eventlog with eventlog2html or inspecting live heap graphs with ghc-debug separates classic thunk accumulation leaks from pinned ByteString fragmentation. Always benchmark with -O2 and realistic data sizes so GHC optimizations match production.',
          topics: ['+RTS -s summary statistics', '-prof -fprof-auto and -p time profile', 'heap profiles (-hc, -hy, -hr)', 'eventlog2html visualization', 'ghc-debug live heap inspection'],
          practice:
            'Generate an eventlog (+RTS -l -hy) for both a leaky and a fixed log aggregator, render the heap profile with eventlog2html (or hp2ps), and compare peak live bytes.',
        },
        {
          id: 'unboxed-vectors-st-and-fusion',
          title: 'Unboxed vectors, localized ST mutation, and stream fusion',
          summary:
            'For numerical kernels, parsers, or graph algorithms, Data.Vector.Unboxed stores contiguous flat arrays in memory without per-element pointers, while Data.Vector.Mutable paired with Control.Monad.ST permits fast in-place array updates inside a purely typed function. The rank-2 type of runST (forall s. ST s a -> a) statically proves mutable references never escape the pure boundary. Libraries like vector and text also rely on rewrite RULES for stream fusion, eliminating intermediate arrays across map/filter chains.',
          topics: ['Data.Vector.Unboxed contiguous layout', 'Control.Monad.ST and runST rank-2 safety', 'mutable unboxed arrays (MVector)', 'GHC rewrite RULES and stream fusion', 'criterion / tasty-bench microbenchmarks'],
          snippet: {
            lang: 'haskell',
            code: 'import Control.Monad (forM_)\nimport Control.Monad.ST (runST)\nimport qualified Data.Vector.Unboxed as VU\nimport qualified Data.Vector.Unboxed.Mutable as VUM\n\nprefixSums :: VU.Vector Int -> VU.Vector Int\nprefixSums xs = runST $ do\n  mv <- VU.thaw xs\n  forM_ [1 .. VUM.length mv - 1] $ \\i -> do\n    prev <- VUM.read mv (i - 1)\n    VUM.modify mv (+ prev) i\n  VU.unsafeFreeze mv',
            caption: 'runST exposes a pure function signature backed by zero-allocation in-place unboxed mutation.',
          },
          practice:
            'Implement an in-place Fisher-Yates shuffle or Sieve of Eratosthenes using Data.Vector.Unboxed.Mutable inside runST and benchmark it with tasty-bench against a list version.',
        },
        {
          id: 'ghc-rts-scheduler-and-gc',
          title: 'GHC Runtime System: capabilities, sparks, and GC tuning',
          summary:
            'Compiling with -threaded -rtsopts -with-rtsopts=-N activates GHC\'s M:N parallel runtime, scheduling green threads across OS worker threads called capabilities. Pure data-parallelism can also spark work across cores via Control.Parallel.Strategies (parMap rdeepseq). Because idiomatic Haskell allocates heavily in the nursery and frees quickly, increasing the allocation area (+RTS -A32m) reduces minor GC frequency, while --nonmoving-gc trades a bit of throughput for low tail-latency pauses in servers.',
          topics: ['-threaded and +RTS -N capabilities', 'Control.Parallel.Strategies (parMap, rdeepseq)', 'generational copying GC nursery (-A)', '--nonmoving-gc for low p99 latency', 'ThreadScope timeline analysis'],
          practice:
            'Parallelize a CPU-bound pure workload with parMap rdeepseq, run across +RTS -N1, -N2, -N4 with -A32m and -s, and measure speedup and GC productivity percentage.',
        },
        {
          id: 'generics-template-haskell-and-servant',
          title: 'GHC.Generics, Template Haskell, and type-level APIs',
          summary:
            'Rather than writing repetitive JSON or binary codecs, GHC.Generics represents any algebraic data type generically at compile time so libraries like aeson derive encoders automatically. When full code generation is needed, Template Haskell splices compile-time ASTs—mindful of its staging restriction and compile-time cost. Type-level libraries like Servant go even further, encoding HTTP routes, headers, and status codes in a single type from which server handlers, typed clients, and OpenAPI docs are derived in lockstep.',
          topics: ['DeriveGeneric and GHC.Generics', 'aeson JSON derivation', 'Template Haskell splices and staging', 'Servant type-level HTTP APIs', 'compile-time client/server parity'],
          snippet: {
            lang: 'haskell',
            code: '{-# LANGUAGE DataKinds, TypeOperators #-}\nimport Servant.API\n\ntype UserAPI =\n       "users" :> Get \'[JSON] [String]\n  :<|> "users" :> Capture "id" Int :> Get \'[JSON] String',
            caption: 'One Servant type defines the HTTP server contract, auto-derived client, and docs.',
          },
          practice:
            'Define a three-endpoint Servant API type with Capture and QueryParam, wire up a minimal WAI/Warp server, and generate a matching Haskell client function with servant-client.',
        },
        {
          id: 'ffi-c-interop-and-production-builds',
          title: 'Foreign Function Interface (FFI) and production hygiene',
          summary:
            'Haskell calls C libraries directly through Foreign.C and foreign import ccall declarations, using Storable and Ptr to marshal structs without copying. Choosing between safe and unsafe FFI calls is critical: an unsafe call has minimal overhead for nanosecond pure C math, but calling a blocking C function as unsafe freezes the entire GHC capability and starves every green thread on that core. In production, enforce -Wall -Werror -Wpartial-fields -Wredundant-constraints and pin dependency snapshots.',
          topics: ['foreign import ccall safe vs unsafe', 'Foreign.Ptr, Foreign.Storable, Foreign.Marshal', 'hsc2hs C struct offset binding', 'capability starvation from blocking unsafe FFI', 'production GHC warning flags'],
          snippet: {
            lang: 'haskell',
            code: '{-# LANGUAGE ForeignFunctionInterface #-}\nimport Foreign.C.Types (CDouble (..))\n\nforeign import ccall unsafe "math.h hypot"\n  c_hypot :: CDouble -> CDouble -> CDouble\n\nhypotFast :: Double -> Double -> Double\nhypotFast a b = realToFrac (c_hypot (realToFrac a) (realToFrac b))',
            caption: 'unsafe ccall avoids RTS thread-handoff overhead for tiny, non-blocking C math calls.',
          },
          practice:
            'Bind a small C library function via foreign import ccall using hsc2hs or Foreign.Marshal.Array, and verify memory safety under Valgrind or AddressSanitizer.',
        },
      ],
      checkpoint:
        'Deliver a high-performance Haskell project audited with -ddump-simpl Core inspection, +RTS -s / eventlog2html heap profiling, unboxed Vector/ST hot paths, and a tasty-bench benchmark report.',
    },
  ],
  projects: [
    {
      id: 'markdown-outline-tree',
      title: 'Pure Markdown outline and TOC generator',
      level: 'foundation',
      pitch:
        'Parse heading levels from Markdown files into a rose tree using algebraic data types and NonEmpty lists, validating heading hierarchy jumps and emitting nested clickable tables of contents. Practice total functions without a single partial Prelude call.',
      skills: ['algebraic data types', 'NonEmpty and Maybe', 'structural recursion'],
      milestones: [
        'Parse ATX headings while skipping fenced code blocks',
        'Build a nested heading tree and emit warnings for skipped levels (e.g., H1 -> H3)',
        'Generate GitHub-compatible anchor slugs and verify edge cases under -Wall -Werror',
      ],
    },
    {
      id: 'rational-step-reducer',
      title: 'Exact rational expression evaluator and step tracer',
      level: 'foundation',
      pitch:
        'Evaluate arithmetic expressions over Data.Ratio.Rational so 1/3 + 1/6 simplifies cleanly to 1/2 without floating-point drift, printing every reduction step as a trace. Combine custom ADTs, guards, and Either error handling.',
      skills: ['Data.Ratio', 'pattern matching', 'Either error handling'],
      milestones: [
        'Represent rational literals, variables, and binary operators as an ADT',
        'Record single-step reductions into a formatted trace list',
        'Reject zero denominators and unbound variables with descriptive Either errors',
      ],
    },
    {
      id: 'megaparsec-toml-parser',
      title: 'Megaparsec TOML/JSON parser with source diagnostics',
      level: 'core',
      pitch:
        'Build a clean recursive parser for a realistic subset of TOML or JSON using Megaparsec, rendering rustc-style syntax diagnostics with line/column carets. Prove serialization and parsing laws using Hspec and QuickCheck generators.',
      skills: ['Megaparsec combinators', 'Data.Text', 'QuickCheck round-trip laws'],
      milestones: [
        'Parse tables, arrays, escaped strings, numbers, and comments with clear <?> labels',
        'Render readable multi-line syntax errors using errorBundlePretty',
        'Verify parse(prettyPrint(doc)) == Right(doc) across generated nested documents',
      ],
    },
    {
      id: 'strict-text-inverted-index',
      title: 'Strict Text full-text inverted index CLI',
      level: 'core',
      pitch:
        'Index a corpus of technical documentation into a strict Data.Map.Strict of normalized tokens and document postings, supporting AND/OR/NOT queries with snippet highlights. Benchmark memory residency against a naive Prelude String prototype using +RTS -s.',
      skills: ['Data.Text and StrictData', 'Data.Map.Strict and IntSet', 'RTS memory measurement'],
      milestones: [
        'Tokenize and normalize UTF-8 files using strict Data.Text without lazy I/O',
        'Implement boolean query evaluation over compressed document ID sets',
        'Document allocation and max residency differences vs a naive String baseline',
      ],
    },
    {
      id: 'readert-task-runner',
      title: 'Dependency-aware build task runner with ReaderT',
      level: 'core',
      pitch:
        'Create a Make-inspired CLI runner that parses a task DAG, detects cycles in pure code, and executes stale targets via a ReaderT Env IO runtime. Keep graph resolution 100% pure so the entire scheduler is tested with QuickCheck.',
      skills: ['ReaderT Env IO', 'topological sort and cycle detection', 'Hspec and QuickCheck'],
      milestones: [
        'Implement pure cycle detection and topological scheduling over task graphs',
        'Wire environment config, dry-run logging, and subprocess execution through ReaderT',
        'Verify cycle rejection and dependency ordering properties in Hspec/QuickCheck',
      ],
    },
    {
      id: 'stm-order-matching-engine',
      title: 'Concurrent limit order-book engine with STM and async',
      level: 'advanced',
      pitch:
        'Implement a thread-safe limit order matching engine where concurrent buyer and seller green threads submit, cancel, and match orders atomically using STM TVars and TBQueues. Prove conservation of funds and zero deadlocks under heavy contention.',
      skills: ['STM (TVar, retry, orElse)', 'async concurrency', 'strict containers'],
      milestones: [
        'Model bids, asks, and account balances in transactional TVars',
        'Implement atomic order matching and cancellation with composable STM transactions',
        'Stress-test 100 concurrent trader threads and verify total balance conservation',
      ],
      stretch: 'Add a live WebSocket or TCP feed streaming matched trade events via TChan.',
    },
    {
      id: 'servant-typed-rest-service',
      title: 'Type-safe REST API and derived client with Servant',
      level: 'advanced',
      pitch:
        'Build a bookmark and tagging web API using Servant, Warp, aeson, and sqlite-simple where server routes, query parameters, and the test client share a single type-level API definition. Use bracket/ResourceT patterns for safe connection handling.',
      skills: ['Servant type-level APIs', 'GHC.Generics and aeson', 'bracket resource safety'],
      milestones: [
        'Define a multi-route Servant API with typed request bodies and error statuses',
        'Implement SQLite persistence with parameterized queries and connection pooling',
        'Auto-derive a servant-client suite and run end-to-end tests against an ephemeral Warp port',
      ],
    },
    {
      id: 'conduit-log-pipeline',
      title: 'Constant-memory log query and compression pipeline',
      level: 'advanced',
      pitch:
        'Stream multi-gigabyte log files through conduit or streamly with ResourceT handle management, performing regex/substring filters, JSON field projection, and streaming gzip output in fixed heap memory. Verify O(1) memory with +RTS -M32m.',
      skills: ['conduit / streamly', 'ResourceT cleanup', 'ByteString streaming'],
      milestones: [
        'Replace lazy I/O with explicit chunked ByteString streams and ResourceT',
        'Compose filter, aggregation, and gzip sinks without buffering whole files',
        'Prove the pipeline completes on a 1 GB input under a strict +RTS -M32m heap cap',
      ],
    },
    {
      id: 'gadt-typed-mini-ml',
      title: 'Hindley-Milner type-inferred mini-ML interpreter',
      level: 'expert',
      pitch:
        'Implement a small functional language featuring let-polymorphism, Hindley-Milner type inference (Algorithm W), a GADT-typed core IR, and a bytecode or closure evaluator. Use QuickCheck to test type soundness and evaluation properties.',
      skills: ['GADTs and type inference', 'Megaparsec', 'QuickCheck property testing'],
      milestones: [
        'Parse surface syntax into an untyped AST with accurate source spans',
        'Implement unification and Algorithm W let-polymorphism with clear type-error diagnostics',
        'Lower typed ASTs into a GADT core evaluator and verify regression + QuickCheck suites',
      ],
    },
    {
      id: 'unboxed-st-spatial-solver',
      title: 'Unboxed Vector/ST numerical solver audited with GHC Core',
      level: 'expert',
      pitch:
        'Write a 2D heat-diffusion or shortest-path numerical kernel using Data.Vector.Unboxed.Mutable inside runST, then inspect GHC Core (-ddump-simpl) and eventlog2html heap profiles to eliminate every inner-loop allocation. Benchmark parallel scaling across -N capabilities.',
      skills: ['GHC Core (-ddump-simpl)', 'Data.Vector.Unboxed and ST', 'eventlog2html and RTS tuning'],
      milestones: [
        'Implement a pure reference solver and an unboxed ST mutable solver with identical results',
        'Audit Core output to confirm unboxed Double#/Int# loops and zero per-step heap allocations',
        'Profile with tasty-bench and +RTS -l -hy across -N1..-N8 and document GC productivity',
      ],
    },
  ],
  books: [
    {
      title: 'Programming in Haskell (2nd Edition)',
      author: 'Graham Hutton',
      kind: 'book',
      note: 'Crisp, mathematically clean foundation covering recursion, types, folds, functors, and monads.',
    },
    {
      title: 'Haskell Programming from First Principles',
      author: 'Christopher Allen and Julie Moronuki',
      kind: 'book',
      note: 'Thorough, exercise-heavy guide taking beginners through lambda calculus, monad transformers, and parsers.',
    },
    {
      title: 'Parallel and Concurrent Programming in Haskell',
      author: 'Simon Marlow',
      kind: 'book',
      free: true,
      note: 'Written by a longtime GHC lead; essential reference on Eval, Strategies, async, STM, and profiling.',
    },
    {
      title: 'Thinking with Types: Type-Level Programming in Haskell',
      author: 'Sandy Maguire',
      kind: 'book',
      note: 'Deep guide to GADTs, DataKinds, type families, rank-N types, and GHC.Generics.',
    },
  ],
  resources: [
    {
      title: 'Haskell official documentation',
      kind: 'docs',
      url: 'https://www.haskell.org/documentation/',
      free: true,
      note: 'Central hub linking GHCup, Cabal guides, language reports, and learning resources.',
    },
    {
      title: 'Hoogle',
      kind: 'tool',
      url: 'https://hoogle.haskell.org/',
      free: true,
      note: 'Search Hackage and base libraries by function name or approximate type signature.',
    },
    {
      title: 'GHC User\'s Guide',
      kind: 'docs',
      url: 'https://downloads.haskell.org/ghc/latest/docs/users_guide/',
      free: true,
      note: 'Authoritative reference for compiler extensions, RTS flags, profiling, Core dumps, and FFI.',
    },
    {
      title: 'Hackage',
      kind: 'tool',
      url: 'https://hackage.haskell.org/',
      free: true,
      note: 'Primary Haskell package repository with browsable Haddock API documentation.',
    },
    {
      title: 'Exercism Haskell track',
      kind: 'practice',
      url: 'https://exercism.org/tracks/haskell',
      free: true,
      note: 'Progressive exercises with automated test suites and idiomatic functional mentoring.',
    },
  ],
}

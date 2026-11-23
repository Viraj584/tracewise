import type { Language } from '../schema'

export const language: Language = {
  id: 'rust',
  name: 'Rust',
  family: 'systems',
  year: 2010,
  creators: 'Graydon Hoare and the Rust project',
  paradigms: ['systems', 'functional', 'generic', 'concurrent'],
  typing: 'static, strong, affine (ownership), inferred',
  usedFor: ['systems tools and CLIs', 'high-throughput network services', 'databases, browsers, and compilers', 'WebAssembly and embedded firmware'],
  tagline: 'Guarantee memory safety and data-race freedom at compile time with zero garbage-collector pauses.',
  hello: {
    lang: 'rust',
    code: 'fn main() {\n    println!("Hello from Rust");\n}',
  },
  visual: 'ownership-borrow',
  related: ['c', 'cpp', 'zig', 'haskell', 'go'],
  stages: [
    {
      level: 'foundation',
      title: 'Cargo, expressions, ownership, borrowing, and pattern matching',
      goal: 'Build Cargo crates, reason about moves and borrows, and handle optional or fallible values without nulls or panics.',
      lessons: [
        {
          id: 'cargo-rustup-and-expressions',
          title: 'Cargo toolchain, expression blocks, and immutability',
          summary:
            'Cargo unifies Rust\'s build system, package manager, test runner, and linter—get into the habit of running cargo check, cargo test, cargo clippy, and cargo fmt continuously. Variables are immutable by default (let x = 5) and require let mut to mutate, while shadowing (let x = x.trim()) lets you transform a value\'s type cleanly without inventing x_str and x_num names. Nearly every block in Rust is an expression: omitting the trailing semicolon returns its value, whereas adding a semicolon turns it into the unit type ().',
          topics: ['rustup and Cargo (check, run, test, clippy, fmt)', 'let immutability vs let mut', 'variable shadowing across types', 'expression-oriented blocks vs semicolons', 'unit type () and macros (println!, dbg!)'],
          snippet: {
            lang: 'rust',
            code: 'fn clamp_u32(val: u32, hi: u32) -> u32 {\n    let capped = if val > hi { hi } else { val };\n    capped // no semicolon: returned as the block expression\n}\n\nfn main() {\n    println!("{}", clamp_u32(150, 100));\n}',
            caption: 'if/else and blocks evaluate to values directly, eliminating uninitialized mutable variables.',
          },
          practice:
            'Create a binary crate with cargo new, write three expression-based conversion helpers, and run cargo clippy -- -D warnings to fix every lint suggestion.',
        },
        {
          id: 'primitive-types-overflow-and-slices',
          title: 'Scalar widths, overflow semantics, arrays, and slices',
          summary:
            'Rust uses explicit integer widths (i32, u64, usize for indexing) with zero implicit numeric widening—you must convert explicitly via u64::from(x) or try_into(). In debug builds integer overflow panics immediately to catch bugs, while in --release builds it wraps modulo 2^N; whenever wrap, saturation, or overflow checking is part of your logic, call explicit methods (checked_add, saturating_sub, wrapping_mul). Prefer accepting slices (&[T]) over &Vec<T> so functions work uniformly on arrays, vectors, and sub-ranges.',
          topics: ['i8..i128, u8..u128, usize, f64, char', 'explicit conversions (From / TryFrom vs risky as)', 'checked_, saturating_, wrapping_ arithmetic', 'fixed arrays [T; N] vs slices &[T]', 'exclusive (0..n) and inclusive (0..=n) ranges'],
          snippet: {
            lang: 'rust',
            code: 'fn total_bytes(blocks: u32, block_size: u32) -> Option<u64> {\n    u64::from(blocks).checked_mul(u64::from(block_size))\n}\n\nfn sum_slice(xs: &[i64]) -> i64 {\n    xs.iter().copied().sum()\n}',
            caption: 'u64::from is lossless and checked_mul returns None instead of silently wrapping.',
          },
          practice:
            'Write a duration-tick calculator using checked_mul and saturating_sub, testing overflow boundaries in both cargo test and cargo test --release.',
        },
        {
          id: 'ownership-moves-and-copy',
          title: 'Ownership, move semantics, Copy types, and deterministic Drop',
          summary:
            'Every value in Rust has exactly one owner, and when that owner leaves scope Rust automatically inserts a deterministic Drop call—freeing heap memory or closing files without a garbage collector. Assigning or passing a heap-owning type like String or Vec<T> moves ownership by default, invalidating the old binding at compile time to eliminate double-free and use-after-free bugs; tiny stack types like i32 implement Copy and duplicate cheaply instead. Beginners often spray .clone() to silence move errors—pause and ask whether borrowing (&T) expresses the contract better.',
          topics: ['single-owner rule and deterministic Drop', 'move semantics for String and Vec<T>', 'Copy vs Clone trait distinction', 'stack vs heap ownership transfer', 'avoiding unnecessary .clone() calls'],
          snippet: {
            lang: 'rust',
            code: 'fn take_ownership(s: String) -> usize {\n    s.len()\n} // s is dropped here and its heap buffer freed\n\nlet msg = String::from("trace");\nlet len = take_ownership(msg);\n// println!("{msg}"); // compile error: value borrowed after move',
            caption: 'Moving msg into take_ownership guarantees msg cannot be used after being freed.',
          },
          practice:
            'Implement a small struct with a custom Drop printing when it frees, move it across functions and scopes, and predict the exact order of drop messages.',
        },
        {
          id: 'borrowing-references-and-nll',
          title: 'Borrowing: aliasing XOR mutability and string slices',
          summary:
            'Instead of transferring ownership, borrow values with immutable references (&T) or mutable references (&mut T). The borrow checker enforces one foundational rule—aliasing XOR mutability: at any point, you may have either many shared &T readers OR one exclusive &mut T writer, never both simultaneously, preventing iterator invalidation and data races at compile time. Non-Lexical Lifetimes (NLL) end a borrow at its last use rather than the closing brace, and remember Rust &str slices are guaranteed valid UTF-8 so byte slicing mid-character panics.',
          topics: ['shared (&T) vs exclusive (&mut T) borrows', 'aliasing XOR mutability invariant', 'Non-Lexical Lifetimes (NLL)', '&str vs String and UTF-8 char boundaries', 'avoiding dangling references at compile time'],
          snippet: {
            lang: 'rust',
            code: 'fn first_word(text: &str) -> &str {\n    text.split_whitespace().next().unwrap_or("")\n}\n\nlet mut line = String::from("hello world");\nlet word = first_word(&line);\nprintln!("{word}"); // immutable borrow ends here (NLL)\nline.push(\'!\');      // mutable borrow is now legal',
            caption: 'Because word is not used after println!, NLL lets line.push mutate safely on the next line.',
          },
          practice:
            'Write a word-slicing function returning &str into an owned String, trigger an overlapping immutable/mutable borrow error intentionally, and read rustc\'s diagnostic spans.',
        },
        {
          id: 'structs-enums-and-exhaustive-match',
          title: 'Structs, algebraic enums, Option, and exhaustive match',
          summary:
            'Rust replaces class hierarchies and null pointers with structs, tuple/newtype structs (struct Millis(u64);), and algebraic enums whose variants can carry distinct payloads. Option<T> (Some(T) | None) forces every potentially absent value into the type system, and match checks exhaustiveness at compile time so adding a new enum variant flags every handler that forgot to cover it. Use if let and let ... else for concise single-variant extraction without deep indentation.',
          topics: ['named, tuple, and newtype structs', 'data-carrying algebraic enums', 'Option<T> replacing null pointers', 'exhaustive match, guards, and bindings', 'if let and let ... else early returns'],
          snippet: {
            lang: 'rust',
            code: 'enum Packet {\n    Ping,\n    Data { seq: u32, payload: Vec<u8> },\n}\n\nfn packet_len(p: &Packet) -> usize {\n    match p {\n        Packet::Ping => 0,\n        Packet::Data { payload, .. } => payload.len(),\n    }\n}',
            caption: 'match destructures enum variants cleanly and refuses to compile if a variant is unhandled.',
          },
          practice:
            'Model unit-aware SampleTicks and Milliseconds newtypes plus a Command enum with three payload variants, writing an exhaustive match dispatcher with zero wildcard _ arms.',
        },
        {
          id: 'result-question-mark-and-collections',
          title: 'Result, the ? operator, Vec, and HashMap entry API',
          summary:
            'Recoverable errors in Rust return Result<T, E>, propagated cleanly up the call stack with the ? operator rather than hidden exceptions. Calling .unwrap() crashes the process on failure—reserve it for tests or impossible invariants documented with .expect("reason"). Master Vec<T> (with_capacity) and HashMap\'s entry() API (map.entry(k).and_modify(...).or_insert(0)), which hashes each key only once instead of doing a redundant lookup followed by an insert.',
          topics: ['Result<T, E> and ? early propagation', '.unwrap() hazards vs .expect() and ?', 'Vec<T> and Vec::with_capacity', 'HashMap::entry single-lookup idiom', 'preferring &str / &[T] parameters over &String / &Vec<T>'],
          snippet: {
            lang: 'rust',
            code: 'use std::collections::HashMap;\n\nfn count_words(text: &str) -> HashMap<&str, usize> {\n    let mut counts = HashMap::new();\n    for word in text.split_whitespace() {\n        *counts.entry(word).or_insert(0) += 1;\n    }\n    counts\n}',
            caption: 'Borrowing &str keys from text and using .entry() avoids both double hashing and String clones.',
          },
          practice:
            'Write a CSV-line integer parser returning Result<Vec<i64>, ParseIntError> using ? and tally unique values with HashMap::entry, testing malformed lines cleanly.',
        },
      ],
      checkpoint:
        'Build a Cargo crate compiled with clippy -D warnings that run-length encodes/decodes binary files using checked arithmetic, algebraic enums, borrowing slices, and Result propagation with zero unwrap() calls in library code.',
    },
    {
      level: 'core',
      title: 'Traits, iterators, error design, smart pointers, and Cargo architecture',
      goal: 'Structure multi-module Cargo libraries using traits, zero-cost iterators, idiomatic error crates, smart pointers, and comprehensive tests.',
      lessons: [
        {
          id: 'traits-generics-and-derives',
          title: 'Traits, generics, standard conversions, and the orphan rule',
          summary:
            'Traits are Rust\'s core abstraction—combining interfaces and Haskell-style type classes with zero-overhead static dispatch via monomorphization. Derive mechanical traits (#[derive(Debug, Clone, PartialEq, Eq, Hash)]) automatically, and implement standard conversion traits (Display, From/Into, TryFrom, AsRef<Path>) so your types plug smoothly into ? and generic stdlib APIs. Remember the orphan rule: you may only implement a trait for a type if either the trait or the type is local to your crate, preserving global coherence.',
          topics: ['trait definitions, default methods, and where bounds', 'impl Trait argument/return syntax', 'Display, From/Into, TryFrom, AsRef, Default', 'monomorphization zero-cost static dispatch', 'the orphan rule and newtype workaround'],
          snippet: {
            lang: 'rust',
            code: 'use std::fmt;\n\n#[derive(Debug, Clone, Copy, PartialEq, Eq)]\nstruct Port(u16);\n\nimpl fmt::Display for Port {\n    fn fmt(&self, f: &mut fmt::Formatter<\'_>) -> fmt::Result {\n        write!(f, ":{}", self.0)\n    }\n}',
            caption: 'Implementing Display automatically grants .to_string() and format!("{port}") support.',
          },
          practice:
            'Define a Temperature newtype implementing Display, TryFrom<f64> (rejecting below absolute zero), and PartialOrd, verifying conversions work smoothly with ?.',
        },
        {
          id: 'iterators-closures-and-zero-cost',
          title: 'Zero-cost iterators, closures, and fallible collect',
          summary:
            'Rust iterators are lazy state machines that LLVM routinely optimizes down to the exact same tight register loop as hand-written C pointer indexing—often faster because bounds checks vanish. Understand the three iteration modes (.iter() yields &T, .iter_mut() yields &mut T, .into_iter() consumes T), chain adapters like filter_map and flat_map, and use collect::<Result<Vec<_>, _>>() to short-circuit on the first error cleanly. Know how closures capture variables automatically as Fn (shared), FnMut (mutable), or FnOnce (by move).',
          topics: ['Iterator trait and lazy adapter chains', '.iter() vs .iter_mut() vs .into_iter()', 'collect::<Result<Vec<_>, _>>() short-circuiting', 'Fn, FnMut, FnOnce and move closures', 'why iterators often beat manual index loops'],
          snippet: {
            lang: 'rust',
            code: 'fn parse_ports(lines: &[&str]) -> Result<Vec<u16>, std::num::ParseIntError> {\n    lines\n        .iter()\n        .map(|s| s.trim())\n        .filter(|s| !s.is_empty())\n        .map(|s| s.parse::<u16>())\n        .collect()\n}',
            caption: 'Collecting an iterator of Results into Result<Vec<T>, E> stops immediately on the first error.',
          },
          practice:
            'Implement a custom Iterator struct yielding overlapping sliding-window pairs over a slice, then chain it with filter_map and fold without allocating intermediate Vecs.',
        },
        {
          id: 'error-handling-thiserror-and-anyhow',
          title: 'Error architecture: thiserror for libraries, anyhow for binaries',
          summary:
            'The Rust ecosystem splits error handling cleanly by role: libraries define structured, matchable error enums implementing std::error::Error (generated cleanly with thiserror\'s #[derive(Error)] and #[from] attributes) so callers can react programmatically to specific failures, whereas applications and CLIs use anyhow::Result with .with_context(|| format!("reading {path:?}")) to attach human-readable breadcrumb chains. Never erase structured library errors into opaque strings.',
          topics: ['std::error::Error and source() chains', 'thiserror #[derive(Error)] and #[from] for libraries', 'anyhow::Result and .with_context() for binaries', 'when to panic vs return Result', 'designing actionable error messages'],
          snippet: {
            lang: 'rust',
            code: '// With thiserror in a library crate:\n// #[derive(Debug, thiserror::Error)]\n// pub enum ConfigError {\n//     #[error("failed reading config file")]\n//     Io(#[from] std::io::Error),\n//     #[error("invalid port {0}: must be non-zero")]\n//     InvalidPort(u16),\n// }',
            caption: 'Typed error enums let downstream callers match on InvalidPort vs Io cleanly.',
          },
          practice:
            'Split a small project into a library (with a custom Error enum implementing Display + Error + From<io::Error>) and a binary main() printing full error source chains.',
        },
        {
          id: 'smart-pointers-and-interior-mutability',
          title: 'Smart pointers: Box, Rc, Arc, RefCell, and Cow',
          summary:
            'When compile-time single ownership isn\'t flexible enough, Rust provides explicit smart pointers: Box<T> allocates a single owned value on the heap (essential for recursive AST enums), Rc<T> adds single-threaded reference counting, and Arc<T> uses atomic reference counts for multi-threaded sharing. To mutate through a shared reference, pair Rc with RefCell<T> (which enforces aliasing XOR mutability at runtime and panics on overlapping borrows) or Arc with Mutex<T>. Use Cow<\'a, str> ("clone on write") to return borrowed slices on the fast path and allocate only when escaping or normalizing text.',
          topics: ['Box<T> for recursive types and heap indirection', 'Rc<T> vs thread-safe Arc<T> and Weak<T>', 'RefCell<T> runtime borrow checks vs Cell<T>', 'Cow<\'a, str> avoiding allocations on common paths', 'Deref coercion mechanics'],
          snippet: {
            lang: 'rust',
            code: 'use std::borrow::Cow;\n\nfn normalize_ascii(s: &str) -> Cow<\'_, str> {\n    if s.bytes().all(|b| !b.is_ascii_uppercase()) {\n        Cow::Borrowed(s) // zero allocation when already lowercase\n    } else {\n        Cow::Owned(s.to_ascii_lowercase())\n    }\n}',
            caption: 'Cow<\'_, str> skips heap allocation completely whenever input is already normalized.',
          },
          practice:
            'Build a recursive arithmetic expression AST using Box<Expr> plus a Cow<\'_, str> HTML escaper, and intentionally trigger a RefCell double-mutable-borrow panic to see its runtime check.',
        },
        {
          id: 'modules-workspaces-and-cargo-testing',
          title: 'Modules, Cargo workspaces, integration tests, and doctests',
          summary:
            'Rust organizes code into crates (lib.rs and main.rs) subdivided into private-by-default modules with explicit pub and pub(crate) visibility—keep your binary main.rs tiny and put testable logic in lib.rs. Group multi-crate systems into a Cargo workspace sharing one Cargo.lock and target/ directory. Write unit tests next to private internals in #[cfg(test)] mod tests, public black-box tests in tests/, and runnable code examples in /// doc comments verified automatically by cargo test.',
          topics: ['mod hierarchy, pub, pub(crate), pub use re-exports', 'thin main.rs + testable lib.rs architecture', 'Cargo workspaces and shared Cargo.lock', '#[cfg(test)] unit tests vs tests/ integration suites', 'runnable /// doctests'],
          practice:
            'Refactor a single-file CLI into a Cargo workspace containing a library crate with /// doctests and tests/ integration tests plus a thin CLI crate.',
        },
        {
          id: 'serde-cli-and-io-boundaries',
          title: 'Buffered I/O, OS paths, clap CLIs, and serde serialization',
          summary:
            'Raw std::fs::File reads and writes make one OS syscall per call—always wrap files in BufReader / BufWriter when reading lines or writing records in loops! Use Path and PathBuf (backed by OsStr because Unix filenames need not be valid UTF-8) instead of String for filesystem paths. In real Rust projects, pair clap\'s derive macros for ergonomic CLI parsing with serde for zero-boilerplate JSON/TOML/CBOR serialization, including zero-copy borrowing of &\'de str fields directly from the input buffer.',
          topics: ['BufReader / BufWriter syscall batching', 'Path / PathBuf and non-UTF-8 OsStr handling', 'clap #[derive(Parser)] CLI design', 'serde Serialize / Deserialize and #[serde(rename_all)]', 'zero-copy deserialization (&\'de str)'],
          practice:
            'Compare reading a 20 MB text file line-by-line through unbuffered vs BufReader::lines(), and build a small JSON-to-TOML converter CLI using BufWriter, PathBuf, and serde.',
        },
      ],
      checkpoint:
        'Build a multi-module Cargo workspace (library + CLI) that streams and deduplicates directory files with BufReader, typed error enums, Cow<\'_, str> normalization, runnable doctests, and integration tests.',
    },
    {
      level: 'advanced',
      title: 'Lifetimes, trait objects, concurrency, async/Pin, and macros',
      goal: 'Author lifetime-generic APIs, choose static vs dynamic dispatch wisely, build structured Tokio async services, and write hygienic macros.',
      lessons: [
        {
          id: 'lifetimes-elision-and-variance',
          title: 'Explicit lifetimes, elision rules, and subtyping variance',
          summary:
            'Lifetime annotations (\'a) never change how long a value lives—they describe relationships between input and output borrows so the compiler can verify no reference outlives its referent. Rust elides lifetimes in common signatures using three deterministic rules, requiring explicit \'a only when multiple input borrows could feed an output or when a struct stores borrowed references (struct Lexer<\'src> { input: &\'src str }). Remember that T: \'static means "T contains no non-static borrows" (owned types like String satisfy \'static!), not "T lives forever".',
          topics: ['lifetime parameters relating input/output borrows', 'the three lifetime elision rules', 'structs holding references (Parser<\'src>)', 'T: \'static bound vs &\'static T reference', 'why self-referential structs fail borrow checking'],
          snippet: {
            lang: 'rust',
            code: 'struct SplitOnce<\'a> {\n    key: &\'a str,\n    val: &\'a str,\n}\n\nfn parse_kv<\'a>(line: &\'a str) -> Option<SplitOnce<\'a>> {\n    let (k, v) = line.split_once(\'=\')?;\n    Some(SplitOnce { key: k.trim(), val: v.trim() })\n}',
            caption: 'SplitOnce<\'a> borrows directly from line with zero heap allocations.',
          },
          practice:
            'Build a zero-copy CSV or INI tokenizer struct holding &\'a str that implements Iterator<Item = Token<\'a>>, using separate lifetimes where an input buffer outlives a scratch config borrow.',
        },
        {
          id: 'trait-objects-dyn-and-associated-types',
          title: 'Static generics vs dyn Trait objects and associated types',
          summary:
            'Generics (<T: Handler>) monomorphize separate machine code per concrete type—maximizing inlining at the cost of larger binaries and longer compiles—whereas trait objects (&dyn Handler or Box<dyn Handler>) erase concrete types behind a 2-word fat pointer (data pointer + vtable pointer), allowing heterogeneous Vec<Box<dyn Handler>> collections and plugin registries. A trait is dyn-compatible only when its methods don\'t return bare Self or take generic type parameters; use associated types (type Output;) whenever each implementing type has one natural companion type.',
          topics: ['monomorphized generics vs dyn Trait fat pointers', 'vtable dynamic dispatch tradeoffs', 'dyn-compatibility (object safety) rules', 'associated types vs generic trait parameters', 'heterogeneous Vec<Box<dyn Trait>> collections'],
          snippet: {
            lang: 'rust',
            code: 'trait Filter: Send + Sync {\n    fn keep(&self, line: &str) -> bool;\n}\n\nfn apply_all(filters: &[Box<dyn Filter>], line: &str) -> bool {\n    filters.iter().all(|f| f.keep(line))\n}',
            caption: 'A slice of Box<dyn Filter> lets runtime-configured pipelines compose arbitrary filter structs.',
          },
          practice:
            'Design a pluggable log-pipeline stage trait supporting Vec<Box<dyn Stage>>, deliberately add a generic method to see the dyn-compatibility error, and resolve it with an associated type or slice.',
        },
        {
          id: 'fearless-concurrency-send-sync-channels',
          title: 'Send, Sync, scoped threads, bounded channels, and rayon',
          summary:
            'Rust encodes thread safety directly in two auto marker traits: Send means ownership can cross threads safely, and Sync means &T can be shared across threads (so Rc<T> is !Send and RefCell<T> is !Sync, catching thread-safety bugs at compile time!). Use std::thread::scope to spawn threads that borrow local stack data without Arc or \'static bounds, bound producer-consumer queues with mpsc::sync_channel (or crossbeam-channel) for backpressure, and use rayon\'s .par_iter() for effortless work-stealing CPU parallelism.',
          topics: ['Send and Sync marker traits', 'std::thread::scope borrowing stack references', 'Arc<Mutex<T>> and lock-poisoning awareness', 'bounded channels and backpressure', 'rayon data-parallel .par_iter()'],
          snippet: {
            lang: 'rust',
            code: 'use std::thread;\n\nfn parallel_sum(data: &[i64]) -> i64 {\n    let mid = data.len() / 2;\n    let (left, right) = data.split_at(mid);\n    thread::scope(|s| {\n        let h = s.spawn(|| left.iter().sum::<i64>());\n        right.iter().sum::<i64>() + h.join().unwrap()\n    })\n}',
            caption: 'thread::scope guarantees worker threads join before returning, so borrowing slices needs zero Arc.',
          },
          practice:
            'Build a bounded worker pool with mpsc::sync_channel(16) and std::thread::scope that processes files concurrently, drops the sender to signal shutdown, and verifies zero lost jobs.',
        },
        {
          id: 'async-futures-tokio-and-pin',
          title: 'Async Rust: Future state machines, Pin, Tokio, and cancellation',
          summary:
            'Unlike Go or Java, Rust async functions compile into zero-allocation anonymous state machines implementing Future::poll(self: Pin<&mut Self>, cx: &mut Context) that do nothing until polled by an executor like Tokio. Because a suspended async block can hold references to its own local fields across .await points, Pin<P> guarantees the future never moves in memory once polled. Watch two production hazards: never block a Tokio worker thread with synchronous I/O or heavy CPU loops (use tokio::task::spawn_blocking), and audit every branch of tokio::select! for cancellation safety.',
          topics: ['Future::poll, Waker, and compiler state machines', 'why Pin<&mut Self> prevents self-referential UB', 'Tokio work-stealing runtime and mpsc channels', 'tokio::select! and cancellation safety', 'tokio::task::spawn_blocking vs async I/O'],
          snippet: {
            lang: 'rust',
            code: '// With tokio:\n// async fn fetch_with_deadline(rx: &mut tokio::sync::mpsc::Receiver<String>) -> Option<String> {\n//     tokio::select! {\n//         msg = rx.recv() => msg,\n//         _ = tokio::time::sleep(std::time::Duration::from_secs(2)) => None,\n//     }\n// }',
            caption: 'tokio::select! races futures concurrently and cancels losing branches cleanly when one completes.',
          },
          practice:
            'Build an async Tokio TCP echo/chat server with a bounded broadcast or mpsc channel, per-client timeouts, and graceful Ctrl-C shutdown using tokio::select!.',
        },
        {
          id: 'macros-declarative-and-procedural',
          title: 'Declarative macro_rules! and procedural macros (syn/quote)',
          summary:
            'Rust macros expand on typed token trees at compile time rather than raw text like C\'s preprocessor, preserving hygiene so macro-local variables never collide with caller identifiers. Reach for macro_rules! first to remove repetitive trait impls, DSL tables, or test generators; step up to procedural macros (#[derive(...)], attribute, or function-like) in a separate proc-macro = true crate powered by syn and quote only when you must inspect struct/enum fields—knowing they increase compile times.',
          topics: ['macro_rules! patterns and hygiene', 'metavariable fragments ($e:expr, $t:ty, $i:ident)', 'repetition syntax ($(... ),*)', 'proc-macro crates (#[derive], attribute, function-like)', 'syn parsing, quote codegen, and cargo-expand'],
          snippet: {
            lang: 'rust',
            code: 'macro_rules! map_of {\n    ($($k:expr => $v:expr),* $(,)?) => {{\n        let mut m = std::collections::HashMap::new();\n        $(m.insert($k, $v);)*\n        m\n    }};\n}\nlet ports = map_of!["http" => 80u16, "https" => 443u16];',
            caption: 'Supporting an optional trailing comma $(,)? makes declarative macros pleasant to call.',
          },
          practice:
            'Write a macro_rules! table-test generator and inspect its expansion with cargo expand (or rustc -Zunpretty=expanded), ensuring it handles trailing commas cleanly.',
        },
        {
          id: 'typestate-and-zero-copy-parsing',
          title: 'Typestate machines with PhantomData and zero-copy design',
          summary:
            'Rust\'s affine ownership and zero-sized types (PhantomData<State>) let you enforce protocol state machines purely at compile time: consuming self in connect(self) -> Client<Connected> makes calling send() on a disconnected client or double-closing a handle impossible to compile, with zero runtime tag bytes. Combine typestate builders with borrowed &\'a [u8] / &\'a str views to write blazing-fast parsers and network protocols that never allocate until necessary.',
          topics: ['PhantomData<S> zero-sized type markers', 'consuming self transitions (Client<Init> -> Client<Ready>)', 'compile-time protocol enforcement', 'testing compile failures with trybuild', 'zero-copy borrowed AST/packet structs'],
          snippet: {
            lang: 'rust',
            code: 'use std::marker::PhantomData;\n\nstruct Draft; struct Published;\nstruct Post<S> { body: String, _state: PhantomData<S> }\n\nimpl Post<Draft> {\n    fn publish(self) -> Post<Published> {\n        Post { body: self.body, _state: PhantomData }\n    }\n}',
            caption: 'Consuming self on publish() makes editing an already-published Post a compile error.',
          },
          practice:
            'Implement a three-state HTTP request builder (NeedMethod -> NeedUrl -> Ready) using PhantomData and consuming methods, verifying invalid sequences fail compilation.',
        },
      ],
      checkpoint:
        'Build a Tokio async backpressured TCP/HTTP proxy or bounded job dispatcher combining custom lifetime parsers, trait-object middleware, typestate builders, and graceful shutdown tests.',
    },
    {
      level: 'expert',
      title: 'Unsafe Rust, Miri, data layout, profiling, FFI, and rustc internals',
      goal: 'Audit unsafe code with Miri, optimize data layouts and release profiles, build safe C FFI boundaries, and maintain production crates.',
      lessons: [
        {
          id: 'unsafe-rust-soundness-and-miri',
          title: 'Unsafe Rust, soundness invariants, provenance, and Miri',
          summary:
            'Writing unsafe { ... } does not turn off the borrow checker—it unlocks exactly five operations (dereferencing raw pointers, calling unsafe fn/FFI, accessing mutable statics, implementing unsafe traits, and union field reads) whose safety invariants you must uphold manually. Every unsafe block requires a // SAFETY: comment proving why preconditions hold, and your safe public API must remain sound for ALL possible caller inputs. Run cargo +nightly miri test on every unsafe module: Miri interprets Rust MIR to catch out-of-bounds reads, uninitialized memory, and Stacked/Tree Borrows aliasing violations automatically.',
          topics: ['the five unsafe superpowers', 'soundness boundary and // SAFETY: invariant comments', 'raw pointers (*const T, *mut T) and provenance', 'Stacked Borrows / Tree Borrows aliasing model', 'verifying unsafe code with cargo +nightly miri test'],
          snippet: {
            lang: 'rust',
            code: 'pub fn split_at_mut_pair<T>(xs: &mut [T], mid: usize) -> (&mut [T], &mut [T]) {\n    assert!(mid <= xs.len());\n    let ptr = xs.as_mut_ptr();\n    // SAFETY: mid <= xs.len(), so both halves are valid, aligned, and strictly disjoint.\n    unsafe {\n        (std::slice::from_raw_parts_mut(ptr, mid),\n         std::slice::from_raw_parts_mut(ptr.add(mid), xs.len() - mid))\n    }\n}',
            caption: 'Validate preconditions (assert!) before entering unsafe and justify every invariant explicitly.',
          },
          practice:
            'Write a tiny safe wrapper around a raw-pointer slice operation with // SAFETY: comments, introduce a deliberate aliasing bug, watch cargo +nightly miri test catch it, and fix it.',
        },
        {
          id: 'memory-layout-repr-and-niche-opt',
          title: 'Memory layout, #[repr(...)], niche optimization, and MaybeUninit',
          summary:
            'By default (#[repr(Rust)]), the compiler reorders struct fields to minimize padding and applies niche optimization—storing Option<NonZeroU64> or Option<&T> in the exact same 8 bytes as the inner value by reusing invalid bit patterns like 0. Use #[repr(C)] whenever crossing FFI boundaries, #[repr(transparent)] for single-field FFI newtypes, and std::mem::MaybeUninit<T> whenever building uninitialized fixed buffers or custom collections—because creating a reference to uninitialized memory is instant undefined behavior.',
          topics: ['size_of, align_of, and offset_of!', '#[repr(Rust)] reordering and niche optimization', '#[repr(C)] and #[repr(transparent)]', 'NonZeroU64 / NonNull niche guarantees', 'MaybeUninit<T> safe incremental initialization'],
          snippet: {
            lang: 'rust',
            code: 'use std::mem::size_of;\nuse std::num::NonZeroU64;\n\nconst _: () = {\n    assert!(size_of::<Option<NonZeroU64>>() == 8);\n    assert!(size_of::<Option<&u8>>() == size_of::<usize>());\n};',
            caption: 'Compile-time const assertions lock in critical struct sizes and niche optimizations.',
          },
          practice:
            'Audit a hot domain enum with cargo test size assertions, shrink its largest variant by boxing cold payloads (Box<BigPayload>), and verify size_of::<Event>() drops dramatically.',
        },
        {
          id: 'profiling-flamegraph-and-criterion',
          title: 'Benchmarking with criterion, cargo flamegraph, and release profiles',
          summary:
            'Never guess what is slow in Rust—measure with criterion (wrapping inputs/outputs in std::hint::black_box so LLVM cannot constant-fold your benchmark away), capture CPU stacks via cargo flamegraph (Linux perf), profile heap allocations with dhat, and inspect emitted assembly with cargo asm (cargo-show-asm). Understand [profile.release] knobs: lto = "thin" and codegen-units = 1 unlock cross-crate inlining, while debug = "line-tables-only" keeps flamegraphs readable with tiny overhead.',
          topics: ['criterion statistical benchmarks and black_box', 'cargo flamegraph (perf) CPU profiling', 'dhat heap allocation profiling', 'cargo-show-asm inspecting LLVM machine code', '[profile.release] lto, codegen-units, panic = "abort"'],
          practice:
            'Benchmark two parser or hash-map designs with criterion, generate an SVG flamegraph via cargo flamegraph, eliminate the top hot allocation, and verify the improvement.',
        },
        {
          id: 'ffi-c-interop-and-bindgen',
          title: 'C FFI boundaries, extern "C", bindgen, and panic safety',
          summary:
            'Rust interoperates with C with zero runtime glue via #[unsafe(no_mangle)] pub extern "C" functions, core::ffi::c_int / CStr, and #[repr(C)] structs—and integrates smoothly with Python via PyO3 or browsers via wasm-bindgen. One fatal pitfall: unwinding a Rust panic across a plain extern "C" boundary is immediate undefined behavior; always wrap exported FFI bodies in std::panic::catch_unwind (converting panics to error codes) or use extern "C-unwind" where supported. Automate header bindings with bindgen (C -> Rust) and cbindgen (Rust -> C).',
          topics: ['extern "C" and #[unsafe(no_mangle)]', 'CStr / CString NUL-terminated marshaling', 'preventing UB from panics via catch_unwind', 'bindgen and cbindgen automated headers', 'PyO3 (Python) and wasm-bindgen (WebAssembly)'],
          snippet: {
            lang: 'rust',
            code: 'use std::ffi::c_int;\n\n#[unsafe(no_mangle)]\npub extern "C" fn rust_add(a: c_int, b: c_int) -> c_int {\n    std::panic::catch_unwind(|| a.saturating_add(b)).unwrap_or(-1)\n}',
            caption: 'catch_unwind guarantees a panic can never unwind illegally across a C FFI boundary.',
          },
          practice:
            'Compile a cdylib/staticlib Rust crate exposing an opaque-pointer C API with catch_unwind and cbindgen, then link and call it from a 15-line C program under AddressSanitizer.',
        },
        {
          id: 'rustc-mir-llvm-and-compile-times',
          title: 'Compiler pipeline (HIR/MIR/LLVM), monomorphization, and build speed',
          summary:
            'rustc lowers Rust through AST -> HIR (desugaring) -> THIR -> MIR (Mid-level IR where borrow checking and drop elaboration occur) -> LLVM IR -> native machine code. Excessive generic monomorphization inflates both compile times and binary size—measure with cargo llvm-lines and cargo bloat, and split generic wrappers into tiny outer shims delegating to a single non-generic inner function (for example fn read_inner(path: &Path) called by fn read<P: AsRef<Path>>(p: P)). Switch to the mold or lld linker to slash incremental link times.',
          topics: ['rustc pipeline (HIR -> MIR -> LLVM IR)', 'non-generic inner-function outlining pattern', 'cargo llvm-lines and cargo bloat audits', 'fast linkers (mold / lld) and workspace splitting', 'reading --emit=mir and --emit=llvm-ir'],
          practice:
            'Run cargo llvm-lines on a generic-heavy crate, outline one heavily monomorphized function using a non-generic inner helper, and measure the reduction in LLVM IR lines and compile time.',
        },
        {
          id: 'no-std-embedded-and-crate-hygiene',
          title: 'no_std portability, additive Cargo features, and semver checks',
          summary:
            'Rust\'s core library works without an operating system or heap allocator (#![no_std]), with optional alloc for Vec/String—making the same parser or crypto crate reusable across Linux servers, WebAssembly, and Cortex-M microcontrollers. Design Cargo feature flags strictly additively (enabling a feature must never break another feature or remove APIs), test feature combinations with cargo hack --feature-powerset, guard public API compatibility with cargo-semver-checks, and audit licenses/advisories with cargo-deny.',
          topics: ['core vs alloc vs std (#![no_std])', 'additive Cargo feature flag design', 'cargo hack --feature-powerset matrix testing', 'cargo-semver-checks automated API compatibility', 'cargo-deny license and advisory auditing'],
          practice:
            'Make a pure parsing crate #![no_std]-compatible behind a default std feature, verify cargo check --no-default-features, and run cargo-semver-checks against a simulated breaking change.',
        },
      ],
      checkpoint:
        'Deliver a published-grade crate combining a Miri-verified unsafe core or persistent storage engine, criterion benchmarks, cargo flamegraph analysis, non-generic compile-time hygiene, and passing doc/integration tests.',
    },
  ],
  projects: [
    {
      id: 'run-length-codec-cli',
      title: 'Binary-safe run-length encoder and decoder CLI',
      level: 'foundation',
      pitch:
        'Compress and decompress arbitrary byte streams using run-length encoding while practicing checked integer arithmetic, exhaustive pattern matching, and clean Result error propagation. Verify round-trip fidelity on empty, single-byte, and high-entropy binary fixtures.',
      skills: ['slices and Vec<u8>', 'checked arithmetic', 'Result and ? propagation'],
      milestones: [
        'Implement encode(&[u8]) and decode(&[u8]) handling runs longer than 255 bytes cleanly',
        'Return structured error variants on truncated or malformed encoded inputs without panicking',
        'Pass cargo clippy -- -D warnings and unit tests covering empty and adversarial binary data',
      ],
    },
    {
      id: 'newtype-signal-units',
      title: 'Zero-cost newtype duration and sample-rate calculator',
      level: 'foundation',
      pitch:
        'Prevent unit-confusion bugs by wrapping sample counts, hertz, and nanoseconds in distinct newtype structs with explicit TryFrom conversions and exhaustive enum formatting. Confirm invalid unit mixing fails at compile time.',
      skills: ['newtype structs', 'algebraic enums and match', 'saturating/checked math'],
      milestones: [
        'Define SampleTicks, Hertz, and Nanos newtypes rejecting zero sample rates via TryFrom',
        'Implement exact integer-ratio conversions with explicit rounding modes via an enum',
        'Verify overflow boundaries in both debug and release test profiles',
      ],
    },
    {
      id: 'zero-copy-log-parser',
      title: 'Zero-copy structured log parser and query CLI',
      level: 'core',
      pitch:
        'Stream multi-megabyte structured log files through BufReader and parse fields into borrowed Record<\'a> structs using &str slices and Cow<\'a, str> so unescaped records perform zero heap allocations. Design typed errors with thiserror and a clap CLI.',
      skills: ['borrowed &str and Cow', 'thiserror error enums', 'BufReader and Iterator chains'],
      milestones: [
        'Parse timestamp, severity enum, and key=value attributes borrowing directly from each line buffer',
        'Chain lazy Iterator filters supporting level, time-range, and regex/substring queries',
        'Test UTF-8 edge cases, malformed lines with line numbers, and runnable /// doctests',
      ],
    },
    {
      id: 'content-dedup-indexer',
      title: 'Streaming directory content deduplicator',
      level: 'core',
      pitch:
        'Walk directory trees via PathBuf, group candidate files by byte length first, and hash only size collisions incrementally through a fixed 64 KB stack buffer to report duplicate files and reclaimable bytes cleanly. Organize as a Cargo workspace with lib + bin crates.',
      skills: ['PathBuf and OsStr', 'HashMap::entry grouping', 'Cargo workspace and integration tests'],
      milestones: [
        'Two-stage deduplication: group by metadata length before streaming SHA-256 hashes',
        'Handle symlinks, unreadable permissions, and non-UTF-8 paths gracefully without panicking',
        'Add integration tests in tests/ using temporary directories and verify zero clippy warnings',
      ],
    },
    {
      id: 'serde-config-diff-tool',
      title: 'Multi-format JSON/TOML/YAML structural diff CLI',
      level: 'core',
      pitch:
        'Build an ergonomic developer CLI using clap and serde that loads configuration files across JSON and TOML. Compute structural recursive diffs highlighting added, removed, and type-changed paths in both human and machine-readable output.',
      skills: ['clap derive CLI', 'serde value trees', 'recursive enum diffing'],
      milestones: [
        'Normalize JSON and TOML inputs into a common recursive Value enum with Display formatting',
        'Compute deterministic sorted key diffs reporting full JSON-pointer paths for every change',
        'Verify exit codes (0 identical, 1 diff found, 2 error) in end-to-end integration tests',
      ],
    },
    {
      id: 'tokio-bounded-proxy',
      title: 'Backpressured Tokio async TCP/HTTP proxy with graceful shutdown',
      level: 'advanced',
      pitch:
        'Write an asynchronous Tokio reverse proxy and rate-limited job dispatcher using bounded channels, per-connection timeouts, and tokio::select! to drain active connections cleanly on SIGINT/SIGTERM. Audit every select! branch for cancellation safety.',
      skills: ['Tokio async/await', 'tokio::select! and cancellation safety', 'bounded mpsc backpressure'],
      milestones: [
        'Accept concurrent TCP/HTTP connections bounded by a Tokio Semaphore connection limit',
        'Stream bidirectional payloads with idle timeouts and structured per-request tracing spans',
        'Test slow upstream servers, sudden client disconnects, and graceful shutdown under load',
      ],
      stretch: 'Add hot-reloadable upstream routing rules shared via ArcSwap or tokio::sync::watch.',
    },
    {
      id: 'typestate-protocol-builder',
      title: 'Compile-time typestate HTTP/SQL builder with macro DSL',
      level: 'advanced',
      pitch:
        'Design a fluent query or HTTP request builder using PhantomData typestate transitions and a declarative macro_rules! DSL so missing headers, double-sent bodies, or invalid SQL clauses cannot even compile. Prove compile-fail guarantees with trybuild.',
      skills: ['PhantomData typestate', 'macro_rules! DSL design', 'trybuild compile-fail tests'],
      milestones: [
        'Encode legal protocol transitions across distinct zero-sized marker states',
        'Provide a concise macro_rules! syntax supporting trailing commas and typed field values',
        'Add trybuild UI tests verifying illegal state transitions emit clear compiler errors',
      ],
    },
    {
      id: 'parallel-rayon-search',
      title: 'Parallel recursive code searcher inspired by ripgrep',
      level: 'advanced',
      pitch:
        'Build a blazing-fast multi-threaded file searcher using std::thread::scope or rayon, respecting ignore patterns, streaming buffers, and trait-object matcher plugins (literal, case-insensitive, regex). Benchmark speedup from 1 to 8 cores on a large source tree.',
      skills: ['std::thread::scope / rayon', 'dyn Trait matcher plugins', 'buffered streaming search'],
      milestones: [
        'Traverse directories in parallel while skipping binary files and configured ignore globs',
        'Support pluggable Matcher trait objects with deterministic per-file grouped output',
        'Profile multi-core scaling and verify zero data races or interleaved terminal lines',
      ],
    },
    {
      id: 'bitcask-wal-kv-engine',
      title: 'Persistent log-structured KV store with compaction and benchmarks',
      level: 'expert',
      pitch:
        'Implement a Bitcask-inspired append-only key-value storage engine with CRC-32 framed binary segments, crash recovery on partial torn writes, background log compaction, and atomic hint files. Audit latency and allocations with criterion and cargo flamegraph.',
      skills: ['binary WAL framing and CRC-32', 'crash recovery and compaction', 'criterion and cargo flamegraph'],
      milestones: [
        'Design an explicit little-endian segment record format with CRC-32 checksums and fsync options',
        'Rebuild the in-memory keydir index on startup while safely truncating torn tail records',
        'Implement segment compaction and publish criterion + cargo flamegraph throughput profiles',
      ],
    },
    {
      id: 'miri-verified-spsc-ffi',
      title: 'Miri-verified no_std SPSC ring buffer with C FFI bindings',
      level: 'expert',
      pitch:
        'Implement a lock-free Single-Producer Single-Consumer ring buffer using MaybeUninit<T>, acquire/release atomics, and cache-line padding inside a #![no_std]-compatible crate with a thoroughly commented unsafe core. Verify zero UB under Miri and expose a panic-safe C ABI via cbindgen.',
      skills: ['unsafe Rust and MaybeUninit', 'Miri provenance verification', 'no_std and C FFI (cbindgen)'],
      milestones: [
        'Implement a safe SplitProducer/SplitConsumer API backed by cache-padded atomics and MaybeUninit',
        'Pass full stress and drop-tracking suites under cargo +nightly miri test with zero UB',
        'Export a catch_unwind-protected C ABI header via cbindgen and test from a C client under ASan',
      ],
    },
  ],
  books: [
    {
      title: 'The Rust Programming Language (2nd Edition)',
      author: 'Steve Klabnik and Carol Nichols',
      kind: 'book',
      free: true,
      note: 'The official Book—clear, structured progression from Cargo and ownership through traits, smart pointers, and concurrency.',
    },
    {
      title: 'Programming Rust (2nd Edition)',
      author: 'Jim Blandy, Jason Orendorff, and Leonora F. S. Tindall',
      kind: 'book',
      note: 'Systems-programmer\'s deep dive explaining memory layout, closures, iterators, async futures, and unsafe Rust.',
    },
    {
      title: 'Rust for Rustaceans',
      author: 'Jon Gjengset',
      kind: 'book',
      note: 'Intermediate-to-expert masterclass on lifetimes, variance, API design, Pin/async, macros, unsafe, and FFI.',
    },
    {
      title: 'Rust Atomics and Locks',
      author: 'Mara Bos',
      kind: 'book',
      free: true,
      note: 'Superb hands-on guide to memory ordering, hardware atomics, and building real synchronization primitives in Rust.',
    },
  ],
  resources: [
    {
      title: 'The Rust Programming Language (Official Book)',
      kind: 'book',
      url: 'https://doc.rust-lang.org/book/',
      free: true,
      note: 'Free, continually updated official online textbook maintained by the Rust team.',
    },
    {
      title: 'The Rustonomicon',
      kind: 'docs',
      url: 'https://doc.rust-lang.org/nomicon/',
      free: true,
      note: 'Authoritative guide to unsafe Rust, aliasing, variance, drop check, unwinding, and FFI soundness.',
    },
    {
      title: 'Rust Standard Library Documentation',
      kind: 'docs',
      url: 'https://doc.rust-lang.org/std/',
      free: true,
      note: 'Searchable API reference with runnable examples for std, core, and alloc.',
    },
    {
      title: 'Rustlings',
      kind: 'practice',
      url: 'https://rustlings.rust-lang.org/',
      free: true,
      note: 'Official interactive small-exercise suite for building muscle memory with ownership, lifetimes, and traits.',
    },
    {
      title: 'Docs.rs',
      kind: 'tool',
      url: 'https://docs.rs/',
      free: true,
      note: 'Automatically built rustdoc documentation and source browser for every published crates.io library.',
    },
  ],
}

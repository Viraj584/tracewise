import type { Language } from '../schema'

export const language: Language = {
  id: 'typescript',
  name: 'TypeScript',
  family: 'web',
  year: 2012,
  creators: 'Anders Hejlsberg and Microsoft',
  paradigms: ['object-oriented', 'functional', 'generic', 'imperative'],
  typing: 'static, structural, gradual, erasable',
  usedFor: ['full-stack web applications', 'type-safe SDKs and libraries', 'large-scale JavaScript codebases', 'developer tooling and CLIs'],
  tagline: 'Encode JavaScript\'s runtime contracts in a structural type system that erases to zero overhead.',
  hello: {
    lang: 'typescript',
    code: 'const greeting: string = "Hello from TypeScript";\nconsole.log(greeting);',
  },
  visual: 'type-checker',
  related: ['javascript', 'c-sharp', 'rust', 'go', 'haskell'],
  stages: [
    {
      level: 'foundation',
      title: 'Type erasure, inference, structural typing, and strict config',
      goal: 'Configure strict TypeScript builds, read compiler diagnostics, and model domain values cleanly without runtime overhead.',
      lessons: [
        {
          id: 'type-erasure-and-tsconfig-strict',
          title: 'Type erasure, tsc --noEmit, and strict tsconfig settings',
          summary:
            'TypeScript checks types at compile time and erases them completely to emit standard JavaScript—meaning interfaces and type annotations add zero bytes or CPU cycles at runtime, but also perform zero runtime validation on external data. Start every project with "strict": true and "noUncheckedIndexedAccess": true in tsconfig.json so indexed array lookups return T | undefined instead of lying about missing elements. Prefer erasable union types over TypeScript enum or namespace syntax so modern bundlers and native Node.js type stripping work seamlessly.',
          topics: ['compile-time type erasure to JS', 'tsconfig "strict": true and "noUncheckedIndexedAccess"', 'tsc --noEmit vs bundler transpilation', 'why erasable union types beat TS enum', 'reading multi-line assignability errors'],
          snippet: {
            lang: 'typescript',
            code: '// Prefer erasable string unions over runtime TS enums:\ntype LogLevel = "debug" | "info" | "warn" | "error";\n\nfunction formatLog(level: LogLevel, msg: string): string {\n  return `[${level.toUpperCase()}] ${msg}`;\n}',
            caption: 'Type aliases vanish completely in the emitted JavaScript with zero runtime code.',
          },
          practice:
            'Initialize a tsconfig.json with strict and noUncheckedIndexedAccess, compile a small file with tsc, and inspect the emitted .js to observe everything TypeScript erased.',
        },
        {
          id: 'inference-literals-and-annotations',
          title: 'Type inference, literal widening, and readonly tuples',
          summary:
            'TypeScript infers most local variable types automatically: const mode = "read" retains the narrow literal type "read", whereas let mode = "read" widens to string because it may be reassigned. Annotate function parameters and exported return types explicitly so callers get crisp contracts and errors surface inside the function rather than at distant call sites. Mark non-mutated parameters readonly T[] or readonly [number, number] tuples to prevent accidental in-place edits.',
          topics: ['const literal inference vs let widening', 'contextual typing of callbacks', 'annotating parameters and public return types', 'readonly arrays and fixed-length tuples', 'rest elements and labeled tuples'],
          snippet: {
            lang: 'typescript',
            code: 'type Point = readonly [x: number, y: number];\n\nfunction distance(a: Point, b: Point): number {\n  return Math.hypot(b[0] - a[0], b[1] - a[1]);\n}\n\nconst origin: Point = [0, 0];',
            caption: 'Labeled readonly tuples document positional coordinates and block accidental pushes.',
          },
          practice:
            'Write a coordinate and resistor-band helper using readonly tuples and explicit return types, verifying that passing a wrong-length array or mutating the tuple fails tsc.',
        },
        {
          id: 'structural-typing-interfaces-and-type-aliases',
          title: 'Structural typing, excess property checks, and type vs interface',
          summary:
            'Unlike Java or C#, TypeScript is structurally typed: any object having at least the required properties satisfies an interface, even if it carries extra fields. TypeScript adds a special excess property check only for fresh object literals passed directly to a typed slot, catching typos like { emial: "..." } immediately. Use type for unions, tuples, and mapped transformations, and interface when describing extensible object shapes or participating in declaration merging.',
          topics: ['structural (duck) compatibility', 'fresh object literal excess property checks', 'interface extends vs intersection (&)', 'choosing interface vs type alias', 'optional properties (?) and exactOptionalPropertyTypes'],
          snippet: {
            lang: 'typescript',
            code: 'interface Sensor { id: string; volts: number }\n\nconst full = { id: "s1", volts: 3.3, tempC: 24 };\nconst s: Sensor = full; // OK: structural subtype\n// Error on fresh literal typo: { id: "s1", volt: 3.3 }',
            caption: 'Structural typing accepts extra properties on existing variables while catching typos on literals.',
          },
          practice:
            'Test assigning both a fresh object literal with an extra field and a pre-bound variable with the same extra field to an interface parameter, noting why tsc treats them differently.',
        },
        {
          id: 'unions-nullability-and-narrowing',
          title: 'Union types, strictNullChecks, and control-flow narrowing',
          summary:
            'With strictNullChecks enabled, null and undefined are distinct types rather than silent inhabitants of every variable, eliminating whole classes of TypeError crashes. TypeScript\'s control-flow analyzer tracks runtime checks—typeof, instanceof, "prop" in obj, Array.isArray, and equality comparisons—narrowing a union like string | number | null down to a specific branch automatically. Resist scattering non-null assertions (val!) to silence the compiler; every ! is an unchecked promise that can explode at runtime.',
          topics: ['union types (A | B) and strictNullChecks', 'typeof, instanceof, and in narrowing', 'Array.isArray and truthiness narrowing', 'early-return narrowing patterns', 'why non-null assertions (!) hide bugs'],
          snippet: {
            lang: 'typescript',
            code: 'function byteLength(input: string | Uint8Array | null): number {\n  if (input === null) return 0;\n  if (typeof input === "string") {\n    return new TextEncoder().encode(input).byteLength;\n  }\n  return input.byteLength;\n}',
            caption: 'After ruling out null and string, TypeScript proves input must be Uint8Array.',
          },
          practice:
            'Write a normalizeInput(val: string | number | string[] | null) function that handles every union member cleanly via control-flow narrowing with zero type assertions.',
        },
        {
          id: 'unknown-never-and-avoiding-any',
          title: 'Top and bottom types: unknown, never, and banning any',
          summary:
            'The any type is an escape hatch that turns off the type checker and spreads silently to every expression touching it—never use any for untrusted JSON or error variables. Use unknown (the type-safe top type) instead: anything is assignable to unknown, but you cannot read properties or call it until you narrow it at runtime. Conversely, never is the empty bottom type returned by functions that always throw or loop forever, and it powers compile-time exhaustiveness proofs.',
          topics: ['why any disables downstream checking', 'unknown as the safe top type for I/O', 'never as the uninhabited bottom type', 'typing catch (err: unknown) safely', 'noImplicitAny compiler guard'],
          snippet: {
            lang: 'typescript',
            code: 'function errorMessage(err: unknown): string {\n  if (err instanceof Error) return err.message;\n  if (typeof err === "string") return err;\n  return "Unknown error";\n}\n\nfunction fail(msg: string): never { throw new Error(msg); }',
            caption: 'Treat catch variables as unknown and narrow with instanceof before reading .message.',
          },
          practice:
            'Audit a 60-line script containing implicit and explicit any annotations, replacing every one with unknown plus explicit runtime checks under strict mode.',
        },
        {
          id: 'as-const-and-satisfies',
          title: 'Literal preservation with as const and the satisfies operator',
          summary:
            'Appending as const freezes an object or array expression at the type level, turning properties readonly and preserving exact string/number literals instead of widening them. When configuring route maps or color palettes, writing const palette: Record<string, string | number[]> = ... throws away which keys hold strings versus tuples; writing const palette = { ... } satisfies Record<string, string | number[]> checks every entry against the constraint while preserving each property\'s exact inferred type.',
          topics: ['as const deep readonly literal inference', 'deriving union types from const arrays', 'satisfies operator vs type annotation', 'catching misspelled keys without widening', 'combining as const satisfies T'],
          snippet: {
            lang: 'typescript',
            code: 'const STATUS_CODES = {\n  ok: 200,\n  notFound: 404,\n  error: 500,\n} as const satisfies Record<string, number>;\n\ntype StatusName = keyof typeof STATUS_CODES; // "ok" | "notFound" | "error"\nconst code: 200 = STATUS_CODES.ok;',
            caption: 'as const satisfies validates value types while keeping literal keys and exact numeric types.',
          },
          practice:
            'Refactor a typed theme palette and HTTP status map from explicit Record annotations to as const satisfies, observing how autocomplete and literal return types improve.',
        },
      ],
      checkpoint:
        'Build a strict-mode CLI unit converter and resistor color-band decoder using readonly tuples, as const satisfies, control-flow narrowing, and zero any or ! assertions.',
    },
    {
      level: 'core',
      title: 'Discriminated unions, generics, type guards, and utility types',
      goal: 'Model legal domain states with exhaustive unions, write reusable generic helpers, validate untrusted JSON safely, and manage module types cleanly.',
      lessons: [
        {
          id: 'discriminated-unions-and-exhaustiveness',
          title: 'Discriminated unions, state machines, and exhaustiveness checks',
          summary:
            'Flat interfaces stuffed with optional flags ({ loading?: boolean; data?: User; error?: string }) allow impossible combinations like loading and error both set at once. Replace them with a discriminated union where every variant shares a literal tag field (status: "idle" | "loading" | "ready" | "error") and carries only its valid fields. End every switch with a default: assertNever(state) helper accepting never so adding a new variant immediately produces a compile error at every unhandled branch.',
          topics: ['tagged/discriminated unions', 'making illegal states unrepresentable', 'Result<T, E> typed error unions', 'assertNever(x: never) exhaustiveness check', 'refactoring boolean-flag soup'],
          snippet: {
            lang: 'typescript',
            code: 'type LoadState<T> =\n  | { status: "loading" }\n  | { status: "ok"; data: T }\n  | { status: "err"; message: string };\n\nfunction assertNever(x: never): never { throw new Error(String(x)); }\n\nfunction describe(s: LoadState<number>): string {\n  switch (s.status) {\n    case "loading": return "Loading...";\n    case "ok":      return `Value: ${s.data}`;\n    case "err":     return `Failed: ${s.message}`;\n    default:        return assertNever(s);\n  }\n}',
            caption: 'Adding a new LoadState member instantly flags every switch missing that branch.',
          },
          practice:
            'Model a media player (idle, buffering, playing, paused, failed) as a discriminated union with transition functions and assertNever exhaustiveness checks.',
        },
        {
          id: 'generics-and-constraints',
          title: 'Generic functions, extends constraints, and keyof lookups',
          summary:
            'Generics parameterize functions and data structures over types so relationships between inputs and outputs remain intact without duplicating code or dropping to any. Constrain type parameters with extends—most powerfully <T, K extends keyof T>(obj: T, key: K): T[K]—so the return type tracks the exact property selected. Apply the golden rule of generics: if a type parameter only appears once in a function signature and never relates two types together, replace it directly with its constraint.',
          topics: ['generic functions, interfaces, and classes', 'extends constraints and default type args', 'keyof and indexed access types (T[K])', 'inferring generic args from call sites', 'avoiding unnecessary single-use type params'],
          snippet: {
            lang: 'typescript',
            code: 'function pluck<T, K extends keyof T>(items: readonly T[], key: K): T[K][] {\n  return items.map((item) => item[key]);\n}\n\nconst users = [{ id: 1, name: "Ada" }, { id: 2, name: "Lin" }];\nconst names: string[] = pluck(users, "name");',
            caption: 'K extends keyof T guarantees typoed keys fail compilation and the output array keeps exact field types.',
          },
          practice:
            'Implement generic groupBy<T, K extends PropertyKey>(items: readonly T[], keyFn: (x: T) => K): Map<K, T[]> and pickKeys<T, K extends keyof T>(obj: T, keys: readonly K[]) helpers.',
        },
        {
          id: 'type-predicates-and-assertion-functions',
          title: 'User-defined type guards, asserts, and untrusted JSON boundaries',
          summary:
            'Writing JSON.parse(raw) as Config is a lie to the compiler: it emits zero checks and crashes downstream whenever a field is missing or mis-typed. Validate untrusted boundaries using type-predicate functions (function isConfig(x: unknown): x is Config) or assertion functions (asserts x is Config), which bridge runtime checks to static narrowing. Remember TypeScript trusts your predicate body—write thorough runtime checks (or use a schema validator like Zod/Valibot) so the predicate cannot falsely approve malformed data.',
          topics: ['type predicates (val is T)', 'assertion functions (asserts val is T)', 'narrowing Array.prototype.filter with predicates', 'why as T assertions bypass safety', 'validating JSON.parse(raw) via unknown'],
          snippet: {
            lang: 'typescript',
            code: 'interface Settings { host: string; port: number }\n\nfunction isSettings(v: unknown): v is Settings {\n  return typeof v === "object" && v !== null\n    && typeof (v as Record<string, unknown>).host === "string"\n    && typeof (v as Record<string, unknown>).port === "number";\n}\n\nconst raw: unknown = JSON.parse(\'{"host":"localhost","port":8080}\');\nif (isSettings(raw)) console.log(raw.host, raw.port);',
            caption: 'Checking unknown at the boundary ensures downstream code never sees malformed Settings.',
          },
          practice:
            'Write a strict JSON settings reader accepting unknown input, validating nested required/optional fields with type predicates, and testing missing keys and wrong primitive types.',
        },
        {
          id: 'utility-types-and-immutability',
          title: 'Built-in utility types and shallow versus deep immutability',
          summary:
            'TypeScript\'s standard library ships composable type transformers so you derive DTOs and update payloads from one canonical model instead of duplicating interfaces by hand: Partial<T>, Required<T>, Readonly<T>, Pick<T, K>, Omit<T, K>, Record<K, V>, Exclude/Extract on unions, ReturnType, Parameters, and Awaited. Watch two sharp edges: Readonly<T> is shallow (nested objects stay mutable), and Omit<T, K> allows misspelled keys in K because K is not constrained to keyof T unless you write a StrictOmit helper.',
          topics: ['Pick, Omit, Partial, Required, Readonly', 'Record, Exclude, Extract, NonNullable', 'ReturnType, Parameters, Awaited', 'why Readonly<T> is shallow', 'StrictOmit<T, K extends keyof T>'],
          snippet: {
            lang: 'typescript',
            code: 'interface User { id: string; name: string; email: string; role: "admin" | "member" }\n\ntype StrictOmit<T, K extends keyof T> = Omit<T, K>;\ntype CreateUserInput = StrictOmit<User, "id">;\ntype UserPatch = Partial<Pick<User, "name" | "email">>;',
            caption: 'Deriving CreateUserInput and UserPatch from User keeps models synchronized as fields evolve.',
          },
          practice:
            'Take a domain model with nested arrays/objects, build StrictOmit and DeepReadonly<T> types, and verify that mutating a nested property fails compilation.',
        },
        {
          id: 'typed-async-errors-and-dom',
          title: 'Typing async flows, AbortSignal, and strict DOM APIs',
          summary:
            'Async functions always return Promise<T>, and Awaited<ReturnType<typeof fn>> unwraps nested promises cleanly when typing wrappers. Pair fetch with unknown parsing and AbortSignal rather than assuming response.json() returns your domain type directly (response.json() is typed as Promise<any> in lib.dom!). For browser code, pass explicit element types to document.querySelector<HTMLInputElement>("#search") and always narrow the nullable result or throw an informative setup error.',
          topics: ['Promise<T> and Awaited<T>', 'why response.json() returns Promise<any>', 'generic validated fetchJson<T>', 'DOM generics (querySelector<HTMLButtonElement>)', 'typed event handlers (MouseEvent, KeyboardEvent)'],
          snippet: {
            lang: 'typescript',
            code: 'async function fetchValidated<T>(\n  url: string,\n  guard: (v: unknown) => v is T,\n  signal?: AbortSignal,\n): Promise<T> {\n  const res = await fetch(url, { signal });\n  if (!res.ok) throw new Error(`HTTP ${res.status}`);\n  const data: unknown = await res.json();\n  if (!guard(data)) throw new Error("Response failed schema check");\n  return data;\n}',
            caption: 'Assigning await res.json() to unknown immediately closes the Promise<any> hole.',
          },
          practice:
            'Build a typed fetchValidated<T> helper with AbortSignal.timeout and write unit tests confirming invalid JSON shapes fail at the boundary instead of returning bogus typed objects.',
        },
        {
          id: 'modules-import-type-and-ambient-declarations',
          title: 'import type, verbatimModuleSyntax, and .d.ts declarations',
          summary:
            'Enable "verbatimModuleSyntax": true in tsconfig.json so TypeScript enforces explicit import type { Foo } for type-only imports; this guarantees bundlers, esbuild, and Node\'s native type stripper never emit broken runtime imports or pull unintended side effects. When consuming untyped JS libraries or environment globals, supply .d.ts declaration files (or install @types/*) and check that declared types truly match the runtime exports.',
          topics: ['import type and export type', 'verbatimModuleSyntax compiler flag', 'writing .d.ts ambient declarations', 'DefinitelyTyped (@types/*) packages', 'typing Vite/Node environment variables'],
          practice:
            'Enable verbatimModuleSyntax on a multi-file project, fix every type-only import, and write a clean .d.ts file for a small plain-JavaScript helper module.',
        },
      ],
      checkpoint:
        'Build a typed state-machine and JSON configuration loader using discriminated unions with assertNever, generic helpers, runtime type predicates over unknown, and strict verbatimModuleSyntax.',
    },
    {
      level: 'advanced',
      title: 'Mapped types, conditional types, template literals, and variance',
      goal: 'Author expressive type-level transformations, branded nominal types, variance-safe APIs, and safe third-party module augmentations.',
      lessons: [
        {
          id: 'mapped-types-and-key-remapping',
          title: 'Mapped types, modifier stripping, and as key remapping',
          summary:
            'Mapped types iterate over every key K in a union or keyof T to synthesize a derived object type systematically, preserving optionality and readonly modifiers automatically when homomorphic ({ [K in keyof T]: ... }). Prefix modifiers with + or - (-readonly, -?) to strip immutability or optionality, and use key remapping ([K in keyof T as NewKey]) to rename properties into getters/event handlers or filter unwanted keys out by mapping them to never.',
          topics: ['homomorphic mapped types ({ [K in keyof T]: ... })', 'adding/removing modifiers (+readonly, -?)', 'key remapping with as', 'filtering properties by mapping key to never', 'building Mutable<T> and PickByValue<T, V>'],
          snippet: {
            lang: 'typescript',
            code: 'type EventHandlers<T> = {\n  [K in keyof T as `on${Capitalize<string & K>}Change`]: (val: T[K]) => void;\n};\n\ntype FormEvents = EventHandlers<{ host: string; port: number }>;\n// { onHostChange: (val: string) => void; onPortChange: (val: number) => void }',
            caption: 'Key remapping derives strongly typed handler interfaces automatically from data schemas.',
          },
          practice:
            'Implement PickByValue<T, V> (keeping only keys whose value extends V) and Getters<T> using mapped types and as key remapping, testing edge cases with optional properties.',
        },
        {
          id: 'conditional-types-distribution-and-infer',
          title: 'Conditional types, union distribution, and infer extraction',
          summary:
            'Conditional types (T extends U ? X : Y) bring branching logic into the type system, and the infer keyword captures nested type pieces—such as an element type, Promise payload, or function return type—on the fly. A subtle rule trips up almost everyone: when T is a naked type parameter instantiated with a union (A | B), the conditional distributes over each member separately; wrap both sides in a tuple ([T] extends [U]) whenever you want to test the union as a whole.',
          topics: ['conditional type syntax (T extends U ? X : Y)', 'distributive conditional types over unions', 'disabling distribution with [T] extends [U]', 'pattern matching with infer', 'tail-recursive conditional types'],
          snippet: {
            lang: 'typescript',
            code: 'type ElementOf<T> = T extends readonly (infer U)[] ? U : T;\ntype IsNever<T> = [T] extends [never] ? true : false;\n\ntype A = ElementOf<readonly string[]>; // string\ntype B = IsNever<never>;               // true (without [], yields never!)',
            caption: 'Wrapping [T] extends [never] prevents distribution over the empty union.',
          },
          practice:
            'Implement UnwrapPromise<T>, FirstParam<F>, and UnionToIntersection<U> using conditional types and infer, verifying behavior on union inputs and never.',
        },
        {
          id: 'template-literal-types-and-parsers',
          title: 'Template literal types and compile-time string parsing',
          summary:
            'Template literal types (`` `${Prefix}_${Name}` ``) combine string literal unions and intrinsic helpers (Uppercase, Lowercase, Capitalize, Uncapitalize) to validate CSS units, event names, SQL column paths, and REST routes at compile time. Paired with recursive conditional types and infer, TypeScript can parse URL templates like "/users/:userId/posts/:postId" directly into { userId: string; postId: string }. Be careful with Cartesian products of large unions (100 × 100 templates creates 10,000 union members and slows down the editor).',
          topics: ['template literal unions and intrinsics', 'parsing string patterns with infer', 'typed URL route parameter extraction', 'dot-path nested object key typing', 'avoiding combinatorial union explosions'],
          snippet: {
            lang: 'typescript',
            code: 'type RouteParams<Path extends string> =\n  Path extends `${string}:${infer Param}/${infer Rest}`\n    ? { [K in Param | keyof RouteParams<Rest>]: string }\n    : Path extends `${string}:${infer Param}`\n      ? { [K in Param]: string }\n      : Record<string, never>;\n\ntype P = RouteParams<"/repos/:owner/:name">; // { owner: string; name: string }',
            caption: 'Recursive template-literal inference extracts route parameters directly from path strings.',
          },
          practice:
            'Build a typed get(path, handler) route helper using RouteParams<Path> so req.params autocompletes every :param segment and rejects unknown param names.',
        },
        {
          id: 'branded-types-and-nominal-safety',
          title: 'Branded (opaque) types for nominal domain safety',
          summary:
            'Because TypeScript is structural, passing a raw string userId into a function expecting an orderId compiles silently and corrupts production data. Branded (opaque) types intersect a primitive with a phantom unique symbol property that never exists at runtime, giving you nominal compile-time safety at zero runtime cost. Pair every branded type with a smart constructor or type guard that validates format invariants (such as non-empty UUIDs or positive cents) before branding.',
          topics: ['structural confusion between identical primitives', 'unique symbol phantom brand properties', 'smart constructors enforcing invariants', 'zero runtime cost after erasure', 'combining brands with units (Milliseconds vs Seconds)'],
          snippet: {
            lang: 'typescript',
            code: 'declare const userIdBrand: unique symbol;\nexport type UserId = string & { readonly [userIdBrand]: "UserId" };\n\nexport function parseUserId(raw: string): UserId {\n  if (!/^usr_[a-z0-9]+$/.test(raw)) throw new Error("Invalid UserId");\n  return raw as UserId;\n}',
            caption: 'No unvalidated string or OrderId can be passed where UserId is expected.',
          },
          practice:
            'Create branded Milliseconds, Seconds, and UserId types with smart constructors and conversion helpers, proving with @ts-expect-error that mixing units fails compilation.',
        },
        {
          id: 'variance-function-bivariance-and-overloads',
          title: 'Variance (in/out), callback contravariance, and overloads',
          summary:
            'Understanding variance explains why Promise<Dog> is assignable to Promise<Animal> (covariant output), while (a: Animal) => void is assignable to (d: Dog) => void (contravariant input) under strictFunctionTypes. One infamous TypeScript quirk: object method syntax (handle(x: T): void) is checked bivariantly even in strict mode, whereas function-property syntax (handle: (x: T) => void) enforces safe contravariance! Use explicit in/out variance annotations on large generic interfaces to speed up checking and document intent, and prefer conditional returns over brittle multi-overload lists when possible.',
          topics: ['covariance (out) vs contravariance (in) vs invariance', 'strictFunctionTypes and callback safety', 'method syntax bivariance pitfall vs arrow properties', 'explicit in/out type parameter annotations', 'function overloads vs union/conditional returns'],
          snippet: {
            lang: 'typescript',
            code: 'interface Producer<out T> { get(): T }\ninterface Consumer<in T>  { accept: (value: T) => void }\n\ntype Animal = { name: string };\ntype Dog = Animal & { bark(): void };\ndeclare const c: Consumer<Animal>;\nconst dogConsumer: Consumer<Dog> = c; // valid: contravariant input',
            caption: 'Arrow-property syntax with in T enforces true contravariance and blocks unsafe casts.',
          },
          practice:
            'Demonstrate the method-bivariance unsoundness bug with a mutable Handler<Dog> passed as Handler<Animal>, then fix it using arrow-property syntax and an in T variance annotation.',
        },
        {
          id: 'declaration-merging-and-module-augmentation',
          title: 'Declaration merging and safe module augmentation',
          summary:
            'When frameworks expose extension hooks—like custom properties on Express Request, Vite ImportMetaEnv, or domain registries—you can extend their types cleanly without editing node_modules via module augmentation (declare module "lib" { interface ... }). Always include an import or export in your augmentation file so TypeScript treats it as a module rather than a global script, and prefer scoped interface augmentation over polluting global namespaces.',
          topics: ['interface declaration merging rules', 'declare module "pkg" augmentation', 'declare global inside module files', 'typing custom ImportMetaEnv and process.env', 'keeping augmentations scoped and discoverable'],
          practice:
            'Create a plugin registry interface in one module and augment it from a second module via declare module so calling registry.get(...) automatically knows the newly registered plugin\'s return type.',
        },
      ],
      checkpoint:
        'Build a type-safe event bus and URL route/form engine combining mapped key remapping, recursive template-literal parameter extraction, branded domain IDs, and variance-safe listeners.',
    },
    {
      level: 'expert',
      title: 'Project references, checker profiling, Compiler API, and publishing',
      goal: 'Scale monorepo builds with project references and isolatedDeclarations, profile slow types, write Compiler API tools, and ship verified npm packages.',
      lessons: [
        {
          id: 'project-references-composite-and-monorepos',
          title: 'Project references, tsc -b, and isolatedDeclarations',
          summary:
            'A single monolithic tsconfig slows down every keystroke once a codebase crosses hundreds of files. TypeScript Project References ("composite": true, "references": [...]) split a monorepo into a DAG of independently checked packages cached via .tsbuildinfo files and built incrementally with tsc -b. Enabling "isolatedDeclarations": true (TS 5.5+) requires explicit annotations on exported APIs so multiple packages can emit .d.ts files in parallel—or via ultra-fast Rust tools like oxc—without running full cross-file inference.',
          topics: ['composite: true and .tsbuildinfo caching', 'tsc -b incremental build graphs', 'isolatedDeclarations for parallel .d.ts emit', 'solution-style root tsconfig.json', 'preventing accidental cross-package internal imports'],
          practice:
            'Set up a two-package monorepo (core + cli) linked via TypeScript project references and composite: true, and compare clean vs incremental tsc -b rebuild times after changing an internal implementation vs an exported signature.',
        },
        {
          id: 'profiling-type-checker-performance',
          title: 'Profiling slow types with --extendedDiagnostics and --generateTrace',
          summary:
            'Overly clever recursive conditional types, huge union intersections, and omitted return annotations on complex builders can explode into hundreds of thousands of type instantiations, freezing IDE autocomplete and CI. Run tsc --noEmit --extendedDiagnostics to inspect Instantiations, Check time, and Memory used, and run tsc --generateTrace traceDir followed by @typescript/analyze-trace to pinpoint exact hotspot types and files. Often, replacing an intersection A & B with interface C extends A, B or annotating one exported factory function cuts check time by 10x.',
          topics: ['tsc --extendedDiagnostics (Instantiations, Check time)', 'tsc --generateTrace and Perfetto / analyze-trace', 'why interface extends caches better than & intersections', 'avoiding deep recursive union explosions', 'explicit return types on exported factories'],
          practice:
            'Benchmark a heavy recursive mapped/intersection type with tsc --noEmit --extendedDiagnostics, simplify it using named interfaces and explicit return annotations, and compare instantiation counts.',
        },
        {
          id: 'publishing-dual-packages-and-types',
          title: 'Publishing packages: exports maps, moduleResolution, and attw',
          summary:
            'Shipping broken .d.ts files is one of the easiest mistakes in the npm ecosystem: mismatched ESM/CJS extensions, missing "types" conditions, or forgetting declarationMap ruins consumer DX. Configure package.json "exports" with "types" listed FIRST inside every condition block, match consumer environments ("moduleResolution": "nodenext" for Node libraries vs "bundler" for web apps), and verify every release tarball automatically with @arethetypeswrong/cli (attw) and publint before publishing.',
          topics: ['package.json "exports" with "types" condition first', 'moduleResolution: nodenext vs bundler', 'declaration and declarationMap source navigation', 'verifying packages with attw and publint', 'npm pack consumer smoke tests'],
          snippet: {
            lang: 'typescript',
            code: '// Example package.json exports block for an ESM-only TS library:\n// "exports": {\n//   ".": {\n//     "types": "./dist/index.d.ts",\n//     "import": "./dist/index.js"\n//   }\n// }',
            caption: 'Always place "types" first in each exports condition so TypeScript resolves declarations accurately.',
          },
          practice:
            'Configure a small TypeScript library with declaration + declarationMap and a package.json exports map, pack it with npm pack, and verify it passes attw and a clean consumer tsc --noEmit check.',
        },
        {
          id: 'type-level-testing-and-contracts',
          title: 'Testing type contracts with @ts-expect-error and expectTypeOf',
          summary:
            'Complex generic APIs regress silently unless their type contracts are tested alongside runtime behavior. Use // @ts-expect-error for negative tests—unlike @ts-ignore, @ts-expect-error fails the build if the expected error disappears after a refactor! For positive and exact-equality assertions (distinguishing any from string, or checking exact inferred unions), use Vitest\'s expectTypeOf (or tsd) inside dedicated *.test-d.ts files run in CI.',
          topics: ['// @ts-expect-error vs dangerous @ts-ignore', 'exact type assertions with expectTypeOf / tsd', 'guarding against accidental any inference', 'pairing negative type tests with runtime tests', 'CI type-regression suites (*.test-d.ts)'],
          snippet: {
            lang: 'typescript',
            code: 'type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;\ntype Expect<T extends true> = T;\n\ntype _check = Expect<Equal<ReturnType<typeof Number>, number>>;\n\nconst port: number = 8080;\n// @ts-expect-error port is number, not string\nport.toUpperCase();',
            caption: 'Equal<A, B> catches subtle regressions like a type accidentally widening to any or unknown.',
          },
          practice:
            'Add a *.test-d.ts suite for your generic event bus or route parser containing at least five positive Equal checks and five @ts-expect-error negative checks.',
        },
        {
          id: 'typescript-compiler-api-and-ast-tools',
          title: 'The TypeScript Compiler API: Programs, ASTs, and TypeChecker',
          summary:
            'The typescript npm package is not just a CLI—it exposes the full compiler as a programmable library (ts.createProgram, program.getTypeChecker(), ts.forEachChild). Engineers use it to generate typed SDKs, extract documentation, detect breaking public API changes in CI, and write type-aware codemods or ESLint rules that know the resolved type of every expression, not just its syntax tree.',
          topics: ['ts.createProgram and ts.SourceFile', 'walking ASTs with ts.forEachChild', 'program.getTypeChecker() symbol & type queries', 'emitting code with ts.factory and ts.createPrinter', 'type-aware codemods and API diffing'],
          snippet: {
            lang: 'typescript',
            code: 'import ts from "typescript";\n\nconst program = ts.createProgram(["src/index.ts"], { strict: true });\nconst checker = program.getTypeChecker();\nconst sf = program.getSourceFile("src/index.ts");\nif (sf) {\n  const sym = checker.getSymbolAtLocation(sf);\n  const exports = sym ? checker.getExportsOfModule(sym) : [];\n  console.log(exports.map((e) => e.getName()));\n}',
            caption: 'getTypeChecker() resolves exported symbols and their full inferred types programmatically.',
          },
          practice:
            'Write a 40-line script using the TypeScript Compiler API that inspects a target module and prints every exported function\'s name, parameter types, and resolved return type.',
        },
        {
          id: 'runtime-schema-sync-and-erasable-ts',
          title: 'Single-source runtime/static schemas and erasable TypeScript',
          summary:
            'Hand-maintaining a TypeScript interface alongside a separate runtime JSON validator inevitably drifts apart. Production services define one runtime schema (with Zod, Valibot, or TypeBox) and derive the static TypeScript type directly from it, guaranteeing runtime validation and compile-time types stay permanently locked together. Combine this with "erasableSyntaxOnly": true (TS 5.8+) so your entire codebase runs cleanly under Node.js native type stripping and fast single-file transpilers.',
          topics: ['single-source runtime schema + static type inference', 'Standard Schema interoperability', 'erasableSyntaxOnly compiler flag (TS 5.8+)', 'Node.js native type stripping constraints', 'end-to-end API contract sharing (OpenAPI / tRPC)'],
          practice:
            'Build a mini schema combinator library (s.string(), s.number(), s.object({...})) with an Infer<S> helper that validates unknown JSON at runtime and infers the exact static TypeScript type.',
        },
      ],
      checkpoint:
        'Deliver a composite project-reference TypeScript monorepo with a Compiler API public-contract checker, *.test-d.ts type tests, --extendedDiagnostics timing report, and an attw-verified package export map.',
    },
  ],
  projects: [
    {
      id: 'typed-resistor-decoder',
      title: 'Tuple-typed resistor color-band decoder',
      level: 'foundation',
      pitch:
        'Decode 4-band and 5-band electronic resistor codes into exact ohm values and tolerances using readonly labeled tuples, as const satisfies lookup tables, and strict literal unions. Guarantee invalid band counts or colors fail at compile time.',
      skills: ['readonly tuples', 'as const satisfies', 'strict literal unions'],
      milestones: [
        'Define digit, multiplier, and tolerance lookup tables with as const satisfies',
        'Accept typed 4-band and 5-band tuples and format human-readable kOhm/MOhm output',
        'Add @ts-expect-error checks proving unknown colors and wrong band counts fail compilation',
      ],
    },
    {
      id: 'strict-unit-formatter',
      title: 'Strict-mode scientific measurement formatter',
      level: 'foundation',
      pitch:
        'Build a CLI measurement report formatter compiled with strict, noUncheckedIndexedAccess, and exactOptionalPropertyTypes that narrows mixed numeric/string/null sensor readings into aligned engineering units without a single any or ! assertion.',
      skills: ['strict tsconfig flags', 'control-flow narrowing', 'unknown error handling'],
      milestones: [
        'Model measurement inputs and unit scales with clean interfaces and union types',
        'Handle missing readings, zero values, and out-of-range inputs with explicit narrowing',
        'Verify clean compilation under strict + noUncheckedIndexedAccess + verbatimModuleSyntax',
      ],
    },
    {
      id: 'exhaustive-playback-fsm',
      title: 'Exhaustive discriminated-union media playback state machine',
      level: 'core',
      pitch:
        'Model every legal state and event of a streaming audio/video player (idle, buffering, playing, paused, seeking, error) using discriminated unions and pure reducer transitions guarded by assertNever. Eliminate impossible flag states permanently.',
      skills: ['discriminated unions', 'assertNever exhaustiveness', 'pure state transitions'],
      milestones: [
        'Define tagged state and event unions where payloads exist only on states that own them',
        'Implement pure transition(state, event) and verify every arm is checked by assertNever',
        'Write runtime unit tests and prove adding a new state breaks tsc until handled everywhere',
      ],
    },
    {
      id: 'zero-any-json-validator',
      title: 'Zero-any untrusted JSON settings reader and validator',
      level: 'core',
      pitch:
        'Parse untrusted JSON configuration files strictly through unknown using composable type-predicate validators and a generic Result<T, ValidationError[]> union. Report every missing key and mismatched primitive with full JSON paths.',
      skills: ['unknown boundaries', 'type predicates (val is T)', 'Result<T, E> error accumulation'],
      milestones: [
        'Parse raw strings strictly into unknown and reject non-object roots cleanly',
        'Compose reusable field guards for strings, bounded numbers, enums, and nested arrays',
        'Test missing keys, null fields, and wrong types with zero as-casts on unvalidated data',
      ],
    },
    {
      id: 'typed-dom-command-palette',
      title: 'Keyboard-driven DOM command palette in strict TypeScript',
      level: 'core',
      pitch:
        'Create a fast ⌘K-style browser command palette in strict TypeScript using typed DOM queries, narrowed KeyboardEvent handlers, generic fuzzy scoring, and AbortController teardown. Practice clean browser typing without framework boilerplate.',
      skills: ['typed DOM queries', 'generic search ranking', 'AbortSignal event cleanup'],
      milestones: [
        'Query and narrow DOM elements safely with a strict requireElement<T> helper',
        'Implement keyboard navigation (ArrowUp/Down, Enter, Escape) and live ARIA listbox updates',
        'Add unit tests for the generic scoring module and verify clean teardown on unmount',
      ],
    },
    {
      id: 'typed-event-bus',
      title: 'Strongly typed pub/sub event bus with variance safety',
      level: 'advanced',
      pitch:
        'Implement a zero-dependency typed event emitter parameterized over an EventMap interface where emit, on, once, and off correlate every event name to its exact payload via keyof and indexed access. Include wildcards, AbortSignal unsubscription, and negative type tests.',
      skills: ['generics and keyof', 'contravariant listener types', '@ts-expect-error type tests'],
      milestones: [
        'Constrain event names to keyof EventMap and infer callback payload types automatically',
        'Support AbortSignal listener cleanup and once() Promise helpers returning Promise<EventMap[K]>',
        'Add a *.test-d.ts suite verifying mismatched payloads and unknown event names fail tsc',
      ],
    },
    {
      id: 'template-literal-url-router',
      title: 'Type-safe URL router powered by template literal types',
      level: 'advanced',
      pitch:
        'Build an HTTP/SPA router that parses route patterns like "/orgs/:orgId/repos/:repo" at compile time via recursive template-literal conditional types. Deliver fully typed params objects to route handlers alongside type-checked reverse URL builders.',
      skills: ['template literal types', 'recursive conditional infer', 'branded path params'],
      milestones: [
        'Implement RouteParams<Path> extracting all :param segments into a strict record type',
        'Build matching runtime trie/regex routing plus a typed link(path, params) URL builder',
        'Verify both runtime routing and compile-time parameter checks across nested and static paths',
      ],
      stretch: 'Support typed query-string schemas alongside path parameters.',
    },
    {
      id: 'schema-derived-form-engine',
      title: 'Single-source schema and mapped-type form validation engine',
      level: 'advanced',
      pitch:
        'Build a mini Zod-inspired declarative schema library (s.string(), s.number(), s.object(), s.union()) with mapped and conditional Infer<S> types. Drive both runtime form validation and exact static TypeScript types from one shared definition.',
      skills: ['mapped types and modifiers', 'conditional type inference', 'runtime/static schema sync'],
      milestones: [
        'Implement primitive, optional, array, object, and literal schema combinators with Infer<S>',
        'Generate per-field error maps and branded domain values on successful parse',
        'Prove runtime outputs match inferred static types using Equal<A, B> and runtime suites',
      ],
    },
    {
      id: 'compiler-api-sdk-generator',
      title: 'TypeScript Compiler API typed SDK generator',
      level: 'expert',
      pitch:
        'Read a JSON/OpenAPI endpoint specification and emit a complete, formatted TypeScript client library—including discriminated-union responses, runtime guards, and package.json exports—programmatically via ts.factory and ts.createPrinter. Validate the emitted package with attw.',
      skills: ['TypeScript Compiler API (ts.factory)', 'declaration emit', 'attw package verification'],
      milestones: [
        'Parse endpoint schemas and synthesize AST nodes via ts.factory without fragile string concatenation',
        'Emit dual ESM + .d.ts + .d.ts.map outputs with proper "types"-first package.json exports',
        'Compile a separate consumer project against the generated tarball and verify with attw',
      ],
    },
    {
      id: 'monorepo-api-diff-checker',
      title: 'Monorepo public type-contract diff and trace profiler',
      level: 'expert',
      pitch:
        'Set up a multi-package TypeScript project-reference monorepo with isolatedDeclarations and build a Compiler API CLI that snapshots exported symbol signatures across packages to flag breaking type changes in CI. Benchmark clean vs incremental builds with --extendedDiagnostics.',
      skills: ['project references (tsc -b)', 'ts.createProgram / TypeChecker', '--extendedDiagnostics profiling'],
      milestones: [
        'Configure composite project references with isolatedDeclarations across three linked packages',
        'Extract exported function/interface signatures via TypeChecker and diff against a baseline snapshot',
        'Document clean vs incremental build timings and instantiation counts from --extendedDiagnostics',
      ],
    },
  ],
  books: [
    {
      title: 'Effective TypeScript (2nd Edition)',
      author: 'Dan Vanderkam',
      kind: 'book',
      note: '83 sharp, practical items covering type inference, narrowing, structural typing, generics, and type design.',
    },
    {
      title: 'Programming TypeScript',
      author: 'Boris Cherny',
      kind: 'book',
      note: 'Clear, thorough walkthrough of TypeScript\'s type system, variance, error handling, and interop with JS.',
    },
    {
      title: 'TypeScript Cookbook',
      author: 'Stefan Baumgartner',
      kind: 'book',
      note: 'Problem-solution guide for real-world conditional types, template literals, variance, and tsconfig patterns.',
    },
    {
      title: 'TypeScript in 50 Lessons',
      author: 'Stefan Baumgartner',
      kind: 'book',
      note: 'Gentle yet deep conceptual explanation of how TypeScript thinks about types and structural sets.',
    },
  ],
  resources: [
    {
      title: 'TypeScript Official Handbook',
      kind: 'docs',
      url: 'https://www.typescriptlang.org/docs/handbook/intro.html',
      free: true,
      note: 'Authoritative guide covering narrowing, generics, mapped/conditional types, and module resolution.',
    },
    {
      title: 'TypeScript Playground',
      kind: 'tool',
      url: 'https://www.typescriptlang.org/play',
      free: true,
      note: 'Interactive browser compiler showing live .js and .d.ts output, strict flags, and hover types.',
    },
    {
      title: 'TSConfig Reference',
      kind: 'docs',
      url: 'https://www.typescriptlang.org/tsconfig',
      free: true,
      note: 'Detailed documentation for every compiler option including strictness, moduleResolution, and isolatedDeclarations.',
    },
    {
      title: 'Type Challenges',
      kind: 'practice',
      url: 'https://github.com/type-challenges/type-challenges',
      free: true,
      note: 'Progressive collection of type-level puzzles from warm-up to extreme for mastering mapped and conditional types.',
    },
    {
      title: 'Are The Types Wrong? (attw)',
      kind: 'tool',
      url: 'https://arethetypeswrong.github.io/',
      free: true,
      note: 'Diagnostic tool that verifies npm package exports and TypeScript declaration resolution across module modes.',
    },
  ],
}

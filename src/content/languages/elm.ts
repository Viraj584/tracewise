import type { Language } from '../schema'

export const language: Language = {
  id: 'elm',
  name: 'Elm',
  family: 'web',
  year: 2012,
  creators: 'Evan Czaplicki',
  paradigms: ['purely functional', 'declarative', 'reactive'],
  typing: 'static, strong, Hindley-Milner inferred',
  usedFor: ['reliability-critical browser apps', 'interactive dashboards and editors', 'complex forms and workflow tools', 'teaching pure functional UI architecture'],
  tagline: 'Build browser applications with pure state transitions, exhaustive types, and virtually zero runtime exceptions.',
  hello: {
    lang: 'elm',
    code: 'module Main exposing (main)\n\nimport Html exposing (text)\n\nmain =\n    text "Hello from Elm"',
  },
  visual: 'functional-pipeline',
  related: ['haskell', 'gleam', 'ocaml', 'typescript'],
  stages: [
    {
      level: 'foundation',
      title: 'Expressions, records, lists, custom types, and Maybe',
      goal: 'Write pure Elm functions, immutable record updates, and exhaustive custom-type pattern matches in elm repl and elm reactor.',
      lessons: [
        {
          id: 'elm-toolchain-and-pure-expressions',
          title: 'elm init, elm repl, and strict numeric/string expressions',
          summary:
            'Elm compiles strictly typed, purely functional modules directly to lean JavaScript using elm init, elm make, and elm reactor for quick local previewing. Numbers never coerce silently: float division uses (/), integer division uses (//), strings concatenate exclusively with (++), and converting an Int or Float to text requires explicit String.fromInt or String.fromFloat. Notice that every if expression must include an else branch returning the exact same type.',
          topics: ['elm init, elm repl, elm reactor, elm make', 'Int vs Float (/ vs //)', 'explicit String.fromInt and (++)', 'expression-only if / then / else', 'elm-format canonical formatting'],
          snippet: {
            lang: 'elm',
            code: 'formatPage : Int -> Int -> String\nformatPage index total =\n    if total <= 0 then\n        "Empty"\n    else\n        "Page " ++ String.fromInt (index + 1) ++ " of " ++ String.fromInt total',
            caption: 'Top-level type annotations document intent and produce remarkably clear compiler diagnostics.',
          },
          practice:
            'Initialize a workspace with elm init, launch elm repl, and test integer vs float division, string concatenation, and two small annotated helper functions.',
        },
        {
          id: 'currying-pipelines-and-let-expressions',
          title: 'Curried functions, pipelines (|>), and let ... in bindings',
          summary:
            'Every Elm function is curried—taking one argument at a time—so calling List.map String.trim partially applies List.map into a reusable function of type List String -> List String. Thread data top-to-bottom with the pipe operator (|>), compose pure functions with (>>), and name intermediate steps cleanly inside let ... in blocks. Remember that Elm uses significant whitespace inside let blocks, so align every local binding at the exact same column.',
          topics: ['automatic currying and partial application', 'forward pipe (|>) and composition (>>)', 'anonymous lambdas (\\x -> ...)', 'let ... in indentation rules', 'data-last standard library convention'],
          snippet: {
            lang: 'elm',
            code: 'cleanTags : String -> List String\ncleanTags raw =\n    raw\n        |> String.split ","\n        |> List.map (String.trim >> String.toLower)\n        |> List.filter (not << String.isEmpty)',
            caption: 'Elm stdlib functions put the data structure last so |> pipelines read naturally.',
          },
          practice:
            'Write a pure text normalizer using |>, >>, and let ... in that splits comma-separated tags, lowercases them, drops blanks, and sorts the unique results.',
        },
        {
          id: 'records-updates-and-extensible-records',
          title: 'Immutable records, record updates, and extensible record constraints',
          summary:
            'Records are Elm\'s lightweight named-field structures, defined cleanly via type alias User = { name : String, zone : Int } (which also generates a positional constructor function User). Update fields immutably with { user | zone = 1 }, noting that Elm\'s syntax only updates one level at a time—helper functions keep nested updates clear. Extensible record types like { a | name : String } let utility functions accept any record containing a name field, though you should prefer concrete types in application models.',
          topics: ['record literals and dot accessors (.name)', 'type alias record constructors', 'immutable update syntax { r | field = val }', 'nested record update helpers', 'extensible record constraints ({ a | ... })'],
          snippet: {
            lang: 'elm',
            code: 'type alias Station =\n    { name : String, zone : Int, open : Bool }\n\nmoveToZone : Int -> Station -> Station\nmoveToZone nextZone station =\n    { station | zone = nextZone }',
            caption: 'Record updates return a new record sharing unmodified fields without mutating the original.',
          },
          practice:
            'Define a nested Trip record containing an origin and destination Station, write a pure update helper to rename the destination, and inspect the generated constructor type in elm repl.',
        },
        {
          id: 'lists-tuples-dict-and-set',
          title: 'Lists, tuples, Dict, and Set transformations',
          summary:
            'Elm collections are strictly immutable: List a is a linked list manipulated with List.map, List.filter, List.foldl, and List.indexedMap; tuples hold at most 2 or 3 values (Elm intentionally forbids 4+-tuples to nudge you toward named records); and elm/core provides ordered Dict comparable v and Set comparable. Watch the comparable constraint—only Int, Float, Char, String, and lists/tuples of comparables can serve as Dict keys, so custom types must be converted to a key string or Int first.',
          topics: ['List.map, filter, filterMap, foldl, foldr', '2-tuples and 3-tuples (why 4-tuples are disallowed)', 'Dict comparable v and Set comparable', 'comparable type variable constraint', 'O(1) cons (::) vs O(n) append (++)'],
          snippet: {
            lang: 'elm',
            code: 'import Dict exposing (Dict)\n\ncountWords : List String -> Dict String Int\ncountWords words =\n    List.foldl\n        (\\w acc -> Dict.update w (\\m -> Just (Maybe.withDefault 0 m + 1)) acc)\n        Dict.empty\n        words',
            caption: 'Dict.update inserts or increments a frequency entry cleanly in one traversal.',
          },
          practice:
            'Write a pure word-index builder using List.foldl, Dict, and Set that maps each word to the sorted set of line numbers where it appears.',
        },
        {
          id: 'custom-types-and-exhaustive-case',
          title: 'Custom types (ADTs) and exhaustive case matching',
          summary:
            'Custom types (type Route = Home | Profile Int | NotFound) are Elm\'s foundational modeling tool, combining enums and tagged unions whose variants carry distinct payloads. Every case expression is checked exhaustively at compile time, so adding a variant immediately highlights every view or update branch that must handle it. Resist writing wildcard _ arms on your own domain types—listing every variant explicitly turns the compiler into a refactoring checklist.',
          topics: ['type custom variants and payloads', 'exhaustive case ... of checking', 'pattern destructuring in function arguments', 'single-variant wrapper types (type UserId = UserId Int)', 'avoiding _ catch-all arms on domain unions'],
          snippet: {
            lang: 'elm',
            code: 'type AuthState\n    = Guest\n    | SignedIn { username : String, isAdmin : Bool }\n\ngreeting : AuthState -> String\ngreeting state =\n    case state of\n        Guest -> "Welcome, visitor"\n        SignedIn user -> "Hello, " ++ user.username',
            caption: 'Attaching user data only to SignedIn makes "signed in without a username" unrepresentable.',
          },
          practice:
            'Model a traffic-light and pedestrian-crossing state machine as custom types, write an exhaustive step transition function with zero wildcards, and add a new FlashingAmber variant to watch the compiler guide every update.',
        },
        {
          id: 'maybe-and-result-without-null',
          title: 'Eliminating null and exceptions with Maybe and Result',
          summary:
            'Elm has no null, no undefined, and no runtime exceptions for missing keys or bad parses: List.head and Dict.get return Maybe a (Just val | Nothing), while parsing and I/O errors return Result err ok (Ok val | Err reason). Chain fallible steps with Maybe.map, Maybe.andThen, and Result.andThen, deferring Maybe.withDefault until the outer UI layer where a real fallback label makes sense. Calling Maybe.withDefault "" too early hides missing-data bugs downstream.',
          topics: ['Maybe a (Just | Nothing)', 'Maybe.map, Maybe.andThen, Maybe.withDefault', 'Result err ok (Ok | Err)', 'Result.map, Result.andThen, Result.mapError', 'keeping absence explicit until the view boundary'],
          snippet: {
            lang: 'elm',
            code: 'parsePositivePort : String -> Result String Int\nparsePositivePort raw =\n    String.toInt raw\n        |> Result.fromMaybe "Port must be an integer"\n        |> Result.andThen\n            (\\n -> if n >= 1 && n <= 65535 then Ok n else Err "Port out of range")',
            caption: 'Result.fromMaybe converts an absent parse into a descriptive domain error cleanly.',
          },
          practice:
            'Write a pure form-validator returning Result (List String) Config that validates three string fields without throwing or falling back to magic empty strings.',
        },
      ],
      checkpoint:
        'Build a pure Elm module tested via elm repl that parses, normalizes, and aggregates a list of raw station records into typed custom types and Dict summaries using Maybe and Result.',
    },
    {
      level: 'core',
      title: 'The Elm Architecture, Html, impossible states, JSON decoders, and Cmd/Sub',
      goal: 'Build interactive browser apps with The Elm Architecture, decode untyped JSON safely, and wire managed Cmd/Sub side effects.',
      lessons: [
        {
          id: 'the-elm-architecture-sandbox',
          title: 'The Elm Architecture (TEA): Model, Msg, update, and view',
          summary:
            'Every Elm UI follows one unidirectional loop—The Elm Architecture (TEA): Model holds the entire application state, view : Model -> Html Msg renders declarative virtual DOM from that state, user actions emit Msg values, and update : Msg -> Model -> Model computes the next state purely. Start with Browser.sandbox for zero-effect interactive widgets. Because update is a pure function with zero hidden DOM mutation, every bug can be reproduced simply by replaying the exact sequence of Msg values.',
          topics: ['Browser.sandbox wiring (init, update, view)', 'unidirectional data flow', 'Model as single source of truth', 'Msg representing user events (not setters)', 'pure update transitions'],
          snippet: {
            lang: 'elm',
            code: 'type Msg = Increment | Decrement | Reset\n\nupdate : Msg -> Int -> Int\nupdate msg count =\n    case msg of\n        Increment -> count + 1\n        Decrement -> max 0 (count - 1)\n        Reset -> 0',
            caption: 'Because update is pure, testing UI behavior needs no browser or DOM mocks.',
          },
          practice:
            'Build a Browser.sandbox Pomodoro timer/counter widget with start, reset, and custom step buttons, inspecting every Msg transition with elm reactor.',
        },
        {
          id: 'html-attributes-events-and-keyed',
          title: 'Declarative Html, Attributes, Events, and Html.Keyed',
          summary:
            'Elm builds HTML using ordinary typed functions—div [ class "card" ] [ text "Hi" ]—so mismatched tags and XSS string-interpolation bugs are impossible. Wire interactions with Html.Events (onClick, onInput, onSubmit), and whenever rendering dynamic lists whose items can be inserted, reordered, or deleted (especially rows containing inputs), use Html.Keyed.node so the virtual DOM matches nodes by stable ID rather than mutating the wrong input element.',
          topics: ['Html element functions (attrs list, children list)', 'Html.Attributes (class, classList, value, disabled)', 'Html.Events (onClick, onInput, onSubmit, preventDefaultOn)', 'Html.Keyed preventing DOM identity bugs', 'extracting pure view helper functions'],
          snippet: {
            lang: 'elm',
            code: 'import Html exposing (Html, button, div, text)\nimport Html.Attributes exposing (class, disabled)\nimport Html.Events exposing (onClick)\n\nactionButton : Bool -> String -> msg -> Html msg\nactionButton isBusy label msg =\n    button [ class "btn", disabled isBusy, onClick msg ] [ text label ]',
            caption: 'Polymorphic Html msg helpers remain reusable across any page without tying to one Msg type.',
          },
          practice:
            'Build a filterable task list using Browser.sandbox with add, toggle, delete, and reorder actions, using Html.Keyed.ul to keep DOM focus and input state stable.',
        },
        {
          id: 'making-impossible-states-impossible',
          title: 'Making impossible states impossible with custom types',
          summary:
            'A classic frontend bug comes from storing parallel booleans like { isLoading : Bool, error : Maybe String, data : Maybe User }—allowing nonsensical combinations such as isLoading = True alongside an error and stale data. Replace loose flags with a single custom type (type RemoteData e a = NotAsked | Loading | Failure e | Success a) or a Zipper/NonEmpty list for selections. When illegal states cannot be constructed in Model, defensive if-checks vanish from view and update.',
          topics: ['replacing boolean flag soup with sum types', 'RemoteData (NotAsked | Loading | Failure | Success)', 'NonEmpty lists and selected-item zippers', 'validating form drafts vs submitted domain types', 'reducing view branching bugs via Model design'],
          snippet: {
            lang: 'elm',
            code: 'type RemoteData err ok\n    = NotAsked\n    | Loading\n    | Failure err\n    | Success ok\n\ntype alias Model =\n    { profile : RemoteData String User }',
            caption: 'RemoteData guarantees a view can never render Loading and Success simultaneously.',
          },
          practice:
            'Refactor a model containing four separate booleans (isEditing, isSaving, hasError, itemsLoaded) into a single exhaustive custom type and simplify its view function accordingly.',
        },
        {
          id: 'json-decode-and-encode-pipelines',
          title: 'Safe JSON boundaries with Json.Decode and Json.Encode',
          summary:
            'Untrusted JSON from servers or localStorage cannot enter an Elm app unchecked: Json.Decode validates every field\'s presence and type at the boundary and returns Result Decode.Error a. Compose decoders with Decode.field, Decode.map2..map8 (or elm/json + Decode.andThen for tagged unions and dependent fields), and serialize outbound payloads with Json.Encode. Always test decoders against real and malformed JSON fixtures using Decode.decodeString.',
          topics: ['Json.Decode.field, at, list, nullable, maybe', 'Decode.map2..map8 record decoders', 'Decode.andThen for tagged JSON unions', 'Decode.oneOf fallback parsing', 'Json.Encode.object, string, int, list'],
          snippet: {
            lang: 'elm',
            code: 'import Json.Decode as D exposing (Decoder)\n\ntype alias Item = { id : Int, title : String, done : Bool }\n\nitemDecoder : Decoder Item\nitemDecoder =\n    D.map3 Item\n        (D.field "id" D.int)\n        (D.field "title" D.string)\n        (D.field "done" D.bool)',
            caption: 'If any JSON field is missing or has the wrong type, Decode produces a pinpointed error path.',
          },
          practice:
            'Write a Json.Decode decoder and Json.Encode encoder for a nested record containing an optional timestamp and a tagged sum type, testing both valid and corrupted JSON strings.',
        },
        {
          id: 'managed-effects-browser-element-cmd-sub',
          title: 'Managed effects: Browser.element, Cmd Msg, and Sub Msg',
          summary:
            'Elm keeps functions 100% pure by treating side effects as immutable data descriptions: under Browser.element, init and update return a tuple ( Model, Cmd Msg ) telling the Elm runtime what work to execute (HTTP calls, random generation, DOM focus), while subscriptions : Model -> Sub Msg declares ongoing event streams (Time.every, Browser.Events.onKeyDown). Because subscriptions is a pure function of Model, pausing a timer or unsubscribing from keyboard events happens automatically whenever Model transitions.',
          topics: ['Browser.element (init, update, subscriptions, view)', 'Cmd.none and Cmd.batch effect descriptions', 'Sub.none and Sub.batch reactive subscriptions', 'flags passed at JavaScript startup', 'conditional subscriptions derived from Model'],
          snippet: {
            lang: 'elm',
            code: 'import Time\n\nsubscriptions : Model -> Sub Msg\nsubscriptions model =\n    if model.running then\n        Time.every 1000 Tick\n    else\n        Sub.none',
            caption: 'Deriving Sub from Model guarantees no leaked interval timers when a timer pauses.',
          },
          practice:
            'Upgrade a Browser.sandbox stopwatch to Browser.element using Time.every 1000 Tick and Browser.Events.onKeyDown for spacebar pause/resume, ensuring subscriptions returns Sub.none when paused.',
        },
        {
          id: 'modules-opaque-types-and-elm-json',
          title: 'Modules, opaque types, and elm.json dependency discipline',
          summary:
            'Modules control encapsulation explicitly via module Email exposing (Email, parse, toString)—exposing the type name without (..) makes Email an opaque type whose constructor is hidden outside the module. Keep modules organized around data structures and invariants rather than file-per-component JavaScript habits, and manage dependencies strictly through elm install and elm.json (which enforces SemVer ranges automatically across the Elm ecosystem).',
          topics: ['module ... exposing (...) vs opaque types', 'organizing modules around domain types', 'elm.json direct vs indirect dependencies', 'elm install and package docs lookup', 'zero circular module imports rule'],
          practice:
            'Extract an opaque Email module and an opaque RemoteData helper module into separate files under src/, verifying callers cannot construct unvalidated Email values.',
        },
      ],
      checkpoint:
        'Build a Browser.element interactive flashcards or catalog app with opaque domain types, RemoteData state modeling, JSON decoding/encoding, keyboard subscriptions, and Html.Keyed lists.',
    },
    {
      level: 'advanced',
      title: 'HTTP & Tasks, SPA routing, JS ports, elm-test fuzzing, and scaling',
      goal: 'Coordinate concurrent HTTP/Task lifecycles, build multi-page SPAs with Url.Parser, bridge JavaScript safely via ports, and verify invariants with elm-test fuzzers.',
      lessons: [
        {
          id: 'http-requests-and-stale-response-guards',
          title: 'elm/http requests, error UX, and guarding against stale responses',
          summary:
            'elm/http models network calls as commands via Http.get, Http.post, and Http.request paired with Http.expectJson, surfacing all five failure modes (BadUrl, Timeout, NetworkError, BadStatus, BadBody) in Http.Error. A subtle real-world bug occurs when a user types rapidly in a search box and an earlier slow HTTP response arrives after a newer one—attach a monotonically increasing requestId to both Model and the response Msg (or use Http.track / Http.cancel) so stale responses are ignored cleanly.',
          topics: ['Http.get, Http.post, Http.request, Http.expectJson', 'handling all Http.Error variants gracefully', 'stale out-of-order response race condition', 'requestId sequencing and Http.cancel', 'debouncing and optimistic UI rollback'],
          snippet: {
            lang: 'elm',
            code: 'import Http\n\nfetchStation : Int -> String -> Cmd Msg\nfetchStation reqId query =\n    Http.get\n        { url = "/api/stations?q=" ++ Url.percentEncode query\n        , expect = Http.expectJson (GotStations reqId) stationsDecoder\n        }',
            caption: 'Tagging GotStations with reqId lets update discard out-of-order responses from earlier keystrokes.',
          },
          practice:
            'Implement a search view that tracks activeRequestId in Model, fires an Http.get command on input, and drops any GotResults response whose ID no longer matches.',
        },
        {
          id: 'tasks-sequencing-and-browser-dom',
          title: 'Sequencing effects with Task and Browser.Dom',
          summary:
            'Unlike Cmd values (which execute independently in any order), Task err ok represents a single chainable asynchronous step—ideal for reading Time.now and Time.here together, focusing an input via Browser.Dom.focus, or chaining dependent HTTP requests via Http.task and Task.andThen. Turn a failable Task into a Cmd with Task.attempt (wrapping the outcome in Result) or an infallible Task (Task Never a) with Task.perform.',
          topics: ['Task err ok vs Cmd Msg', 'Task.andThen sequential chaining', 'Task.perform (Never error) vs Task.attempt', 'Time.now + Time.here zone composition', 'Browser.Dom.focus and getViewport'],
          snippet: {
            lang: 'elm',
            code: 'import Browser.Dom as Dom\nimport Task\n\nfocusSearchInput : Cmd Msg\nfocusSearchInput =\n    Dom.focus "search-box"\n        |> Task.attempt (\\_ -> NoOp)',
            caption: 'Browser.Dom tasks manage keyboard focus declaratively without raw DOM mutation.',
          },
          practice:
            'Chain Time.now and Time.here with Task.map2 into a single Cmd via Task.perform, and trigger Browser.Dom.focus on a modal input when the modal opens.',
        },
        {
          id: 'spa-routing-browser-application-url-parser',
          title: 'Multi-page SPAs with Browser.application and Url.Parser',
          summary:
            'Browser.application owns the browser address bar through Browser.Navigation.Key, intercepting link clicks via onUrlRequest (Internal vs External) and history changes via onUrlChange. Parse URLs into a typed Route custom type using Url.Parser (oneOf, s, int, string, </>, top, <?>) and pair every parser with a routeToString builder so bookmarks, refresh, and Back/Forward buttons always restore the exact screen state.',
          topics: ['Browser.application and Navigation.Key', 'onUrlRequest (Internal vs External)', 'Url.Parser (s, int, string, </>, <?>)', 'Url.Builder.absolute and query params', 'bijective Route <-> URL design'],
          snippet: {
            lang: 'elm',
            code: 'import Url.Parser as P exposing ((</>), Parser)\n\ntype Route = Home | ItemDetail Int | Settings\n\nrouteParser : Parser (Route -> a) a\nrouteParser =\n    P.oneOf\n        [ P.map Home P.top\n        , P.map ItemDetail (P.s "items" </> P.int)\n        , P.map Settings (P.s "settings")\n        ]',
            caption: 'Parsing URLs into a closed Route union makes dead route strings impossible in update and view.',
          },
          practice:
            'Build a 3-route Browser.application SPA with query-parameter filtering (?tag=...), route-to-URL helpers, and a dedicated 404 NotFound page.',
        },
        {
          id: 'ports-and-web-components-js-interop',
          title: 'Safe JavaScript interop: ports, flags, and Web Components',
          summary:
            'Elm refuses arbitrary inline JavaScript calls to guarantee JS exceptions can never corrupt Elm state. Instead, communicate with browser APIs (localStorage, WebSockets, audio, clipboard) asynchronously through typed ports in a port module—sending Json.Encode.Value out as a Cmd and receiving Json.Decode.Value back via a Sub so every inbound JS payload is decoded safely. For synchronous third-party UI widgets (maps, rich editors), wrap them cleanly as standard HTML Custom Elements (Web Components).',
          topics: ['port module outbound Cmd and inbound Sub', 'sending/receiving Json.Encode/Decode.Value', 'startup flags validated by a Decoder', 'Custom Elements (Web Components) for DOM widgets', 'versioned localStorage schemas across ports'],
          snippet: {
            lang: 'elm',
            code: 'port module Storage exposing (saveState, stateLoaded)\n\nimport Json.Encode as E\n\nport saveState : E.Value -> Cmd msg\n\nport stateLoaded : (E.Value -> msg) -> Sub msg',
            caption: 'Passing E.Value through ports lets Elm decode inbound JS data safely instead of crashing on bad shapes.',
          },
          practice:
            'Wire a port module that persists a versioned JSON snapshot to window.localStorage on change and decodes incoming snapshots safely on boot with a fallback for corrupt data.',
        },
        {
          id: 'elm-test-and-property-fuzzing',
          title: 'Unit and property-based fuzz testing with elm-test',
          summary:
            'Because Elm functions and update transitions are pure, elm-test runs hundreds of unit and fuzz tests in milliseconds without launching a browser. Beyond Expect.equal unit checks, write property tests with Fuzz (Fuzz.string, Fuzz.intRange, Fuzz.list, Fuzz.map2) to verify round-trip laws—such as decoding every encoded JSON value back to the original record, or parsing every routeToString URL back to the original Route—with automatic counterexample shrinking.',
          topics: ['elm-test suite setup and describe/test', 'Expect.equal, Expect.ok, Expect.err', 'Fuzz generators and automatic shrinking', 'JSON and URL round-trip property tests', 'testing pure update state machines directly'],
          snippet: {
            lang: 'elm',
            code: 'import Expect\nimport Fuzz\nimport Test exposing (Test, fuzz)\n\nrouteRoundTrip : Test\nrouteRoundTrip =\n    fuzz (Fuzz.intRange 1 10000) "ItemDetail URL round-trips" <|\n        \\id ->\n            ItemDetail id\n                |> routeToString\n                |> parseRouteFromString\n                |> Expect.equal (Just (ItemDetail id))',
            caption: 'Fuzz tests probe edge cases automatically and shrink failing inputs to the smallest trigger.',
          },
          practice:
            'Add an elm-test suite with at least five unit tests and two Fuzz round-trip tests covering a JSON codec and a URL route parser.',
        },
        {
          id: 'scaling-architecture-and-elm-review',
          title: 'Scaling large Elm apps and static linting with elm-review',
          summary:
            'Newcomers from React often split every button into a miniature { Model, Msg, update, view } component wired with Cmd.map/Html.map—creating boilerplate and fragmented state. Idiomatic large Elm apps keep one coherent Model per page, reuse stateless view helpers and domain data modules, pass only the narrow slices a helper needs, and adopt elm-review to enforce zero unused code, zero Debug leftovers, and team-specific architectural rules automatically in CI.',
          topics: ['avoiding premature nested TEA components', 'page-level modules vs reusable view helpers', 'narrowing function arguments for readability', 'Cmd.map and Html.map only at real boundaries', 'elm-review automated static analysis and fixes'],
          practice:
            'Audit a multi-screen Elm app to eliminate unnecessary nested update/Msg boilerplate into pure helper modules, and run elm-review with unused-code rules enabled.',
        },
      ],
      checkpoint:
        'Build a multi-page Browser.application SPA with typed Url.Parser routing, stale-safe Http.get loading, localStorage persistence through a decoded port module, and an elm-test + Fuzz verification suite.',
    },
    {
      level: 'expert',
      title: 'Virtual DOM & Html.Lazy, --optimize bundles, elm/parser, and runtime internals',
      goal: 'Optimize rendering with Html.Lazy/Keyed, ship minimal --optimize bundles, write elm/parser grammars, and understand Elm\'s compiler and runtime guarantees.',
      lessons: [
        {
          id: 'virtual-dom-html-lazy-and-keyed-perf',
          title: 'Virtual DOM internals, Html.Lazy reference equality, and profiling',
          summary:
            'Html.Lazy (lazy, lazy2..lazy8) skips rebuilding and diffing an entire subtree whenever the function and all its arguments are reference-identical (=== in JS) to the previous render. Two subtle traps defeat Html.Lazy silently: passing an anonymous lambda or partial application (which allocates a fresh JS function object every render) or passing the whole Model record when only one field changed. Always pass top-level named view functions and narrow immutable sub-values, then verify render savings in browser Performance flame charts.',
          topics: ['Elm Virtual DOM diffing and batching on requestAnimationFrame', 'Html.Lazy reference equality (===) mechanics', 'why inline lambdas and whole-Model args break Html.Lazy', 'combining Html.Lazy with Html.Keyed on big lists', 'Chrome DevTools profiling of Elm views'],
          snippet: {
            lang: 'elm',
            code: 'import Html exposing (Html, li, text)\nimport Html.Lazy exposing (lazy2)\n\n-- Top-level function + narrow immutable args preserves === cache hits\nviewRow : Bool -> Item -> Html Msg\nviewRow isSelected item =\n    li [] [ text item.title ]\n\nviewRowLazy : Bool -> Item -> Html Msg\nviewRowLazy isSelected item =\n    lazy2 viewRow isSelected item',
            caption: 'Html.Lazy only hits its cache when both the function reference and arguments stay ===.',
          },
          practice:
            'Build a 5,000-row filterable table with an independent header counter, measure frame time while ticking the counter with and without Html.Lazy, and confirm the accidental inline-lambda pitfall.',
        },
        {
          id: 'production-bundles-optimize-and-minification',
          title: 'Production builds: elm make --optimize, dead-code elimination, and Terser',
          summary:
            'Compiling with elm make --optimize strips Debug calls, flattens record field lookups, and removes unused functions across packages via Elm\'s module-level dead-code elimination. Follow it with Terser/UglifyJS using the official pure_funcs flags (F2..F9, A2..A9) so JS minification safely drops unused curried wrappers and mangles identifiers—frequently shrinking real production Elm apps to a fraction of comparable JS framework bundles.',
          topics: ['elm make --optimize transformations', 'why Debug.log / Debug.todo block --optimize', 'dead-code elimination across installed packages', 'Terser pure_funcs (F2..F9, A2..A9) minification', 'measuring gzipped/brotli bundle sizes'],
          practice:
            'Compile an Elm app with and without --optimize plus Terser pure_funcs minification, and record raw and gzipped kilobyte deltas alongside the emitted JS structure.',
        },
        {
          id: 'custom-parsers-with-elm-parser',
          title: 'Writing fast, error-reporting parsers with elm/parser',
          summary:
            'elm/parser provides a pure, stack-safe parser combinator library using intuitive pipeline operators—(|=) keeps a parsed value and (|.) ignores punctuation or whitespace—plus Parser.loop for tail-recursive repetition that will not overflow the JS call stack on huge inputs. Use Parser.backtrackable sparingly so syntax errors stay pinpointed at the true failure column, and format DeadEnd lists into friendly user diagnostics.',
          topics: ['elm/parser (succeed, |=, |., symbol, keyword)', 'chompWhile and getChompedString zero-alloc scanning', 'Parser.loop stack-safe repetition', 'commit semantics vs Parser.backtrackable', 'formatting DeadEnd errors with row/col'],
          snippet: {
            lang: 'elm',
            code: 'import Parser as P exposing ((|.), (|=), Parser)\n\ntype alias Point = { x : Float, y : Float }\n\npointParser : Parser Point\npointParser =\n    P.succeed Point\n        |. P.symbol "(" |. P.spaces |= P.float\n        |. P.spaces |. P.symbol "," |. P.spaces |= P.float\n        |. P.spaces |. P.symbol ")"',
            caption: '|= feeds parsed fields into Point while |. skips syntax punctuation cleanly.',
          },
          practice:
            'Build an elm/parser grammar for arithmetic expressions or key=value frontmatter with Parser.loop and human-readable line/column error formatting.',
        },
        {
          id: 'compiler-guarantees-tco-and-runtime-boundaries',
          title: 'Elm runtime internals: tail-call elimination, stack limits, and equality',
          summary:
            'Knowing the edges of Elm\'s safety guarantees prevents rare production crashes. The Elm compiler compiles direct self-tail-recursion into a JS while loop (O(1) stack), whereas mutual recursion or non-tail recursion (like List.foldr on a 100,000-item list) can still overflow the JS call stack—prefer List.foldl when traversing massive lists. Likewise, structural equality (==) crashes at runtime if applied to functions or Json.Encode.Value containing functions, so never put functions in Model if you compare models.',
          topics: ['direct tail-call compilation to JS while loops', 'List.foldl vs List.foldr stack safety', 'structural equality (==) hazard on functions/Values', 'why Msg/Model should remain pure data', 'Elm package manager enforced SemVer (elm diff)'],
          practice:
            'Inspect compiled JS output of a tail-recursive function vs a non-tail function, test List.foldl vs List.foldr on a 100,000-item list, and verify why functions should never live inside Model.',
        },
        {
          id: 'binary-bytes-files-and-port-protocols',
          title: 'Binary protocols (elm/bytes, elm/file) and resilient JS bridges',
          summary:
            'Elm handles client-side file uploads, downloads, and binary formats natively through elm/file (File.Select, File.toBytes, File.Download) and elm/bytes (Bytes.Decode, Bytes.Encode with explicit Endianness). When pairing Elm with complex browser capabilities (IndexedDB, WebRTC, WebGL, or Canvas), design a single versioned tagged-union port protocol ({ tag, payload }) rather than dozens of ad-hoc ports so JS glue stays tiny, auditable, and resilient to schema evolution.',
          topics: ['elm/file (Select, toString, toBytes, Download)', 'elm/bytes endian-aware binary codecs', 'single tagged-union port protocol architecture', 'schema version migration inside Json.Decode', 'validating Startup Flags gracefully on corrupt data'],
          practice:
            'Implement a client-side binary file header inspector using elm/file and elm/bytes, or migrate a multi-port JS bridge into a single tagged-union port protocol with versioned decoders.',
        },
        {
          id: 'program-testing-and-accessibility-engineering',
          title: 'End-to-end update replay, accessibility, and production QA',
          summary:
            'In large Elm apps, decouple side-effect decisions from concrete Cmds by having update return an inspectable Effect custom type (translated to Cmd at the top level)—letting elm-test assert both state transitions AND intended HTTP/navigation effects deterministically. Pair that discipline with semantic HTML, ARIA attributes, keyboard navigation, and Browser.Dom.focus management on route/modal transitions so apps are both rock-solid and accessible.',
          topics: ['inspectable Effect type pattern for testing', 'deterministic Msg replay debugging', 'semantic HTML and ARIA attributes in Elm', 'keyboard roving tabindex and Browser.Dom.focus', 'CI gate: elm-format --validate, elm-test, elm-review, --optimize'],
          practice:
            'Refactor an update module to return a custom Effect type, write elm-test assertions verifying emitted HTTP/focus effects on user flows, and run a full CI validation pipeline.',
        },
      ],
      checkpoint:
        'Ship an --optimize + Terser-minified Elm SPA featuring an elm/parser or Html.Lazy high-density view, inspectable Effect tests with Fuzz suites, and zero elm-review warnings.',
    },
  ],
  projects: [
    {
      id: 'unit-metric-converter-elm',
      title: 'Pure unit and dosage converter in Browser.sandbox',
      level: 'foundation',
      pitch:
        'Build an instant browser converter for temperature, length, and data units using custom types, explicit Float arithmetic, and Maybe/Result input parsing. Show inline validation errors without ever displaying NaN or crashing on malformed input.',
      skills: ['custom types', 'Maybe and Result', 'Browser.sandbox'],
      milestones: [
        'Model unit families as custom types with exhaustive conversion functions',
        'Parse user text safely via String.toFloat with explicit inline error messages',
        'Verify boundary values (negative Kelvin, empty input) with pure helper functions',
      ],
    },
    {
      id: 'accessible-color-contrast-checker',
      title: 'WCAG color contrast and palette validator',
      level: 'foundation',
      pitch:
        'Parse hex colors into typed RGB records, compute relative luminance and WCAG AA/AAA contrast ratios purely, and render live swatch previews with pass/fail badges. Practice pipelines, records, and safe string parsing.',
      skills: ['records and pipelines', 'Result parsing', 'Html.Attributes'],
      milestones: [
        'Parse 3-digit and 6-digit hex strings into validated RGB records via Result',
        'Implement exact WCAG 2.1 luminance and contrast ratio formulas',
        'Render live foreground/background previews with AA/AAA status indicators',
      ],
    },
    {
      id: 'keyboard-spaced-flashcards',
      title: 'Keyboard-driven spaced-repetition flashcard trainer',
      level: 'core',
      pitch:
        'Model deck browsing, card reveal, and self-grading strictly as an impossible-state-free custom type driven by Browser.element and keyboard subscriptions (Browser.Events.onKeyDown). Track mastery statistics cleanly with Dict and pure update transitions.',
      skills: ['The Elm Architecture', 'impossible-state modeling', 'Browser.Events subscriptions'],
      milestones: [
        'Encode StudyingFront, RevealingBack, and DeckComplete as distinct custom-type states',
        'Bind Space/1/2/3 keyboard shortcuts through Sub derived from current Model state',
        'Add elm-test suites verifying full deck traversal and empty-deck handling',
      ],
    },
    {
      id: 'json-catalog-filter-board',
      title: 'Live filterable media catalog with Html.Keyed and JSON',
      level: 'core',
      pitch:
        'Decode a rich JSON catalog of items with tags and ratings via Json.Decode, support multi-tag AND/OR filtering and sorting using Set and List, and render dynamic rows safely with Html.Keyed. Provide crisp empty-match and decode-error screens.',
      skills: ['Json.Decode', 'Html.Keyed', 'Set and Dict'],
      milestones: [
        'Write composable Json.Decode decoders handling optional fields and nested tag lists',
        'Implement instant search, tag chips, and sort-order toggles with pure derived views',
        'Use Html.Keyed for animated/filterable rows and test filter edge cases in elm-test',
      ],
    },
    {
      id: 'remote-data-status-dashboard',
      title: 'Live API transit or status monitor with RemoteData',
      level: 'core',
      pitch:
        'Poll a JSON status endpoint on a configurable Time.every interval using Browser.element, modeling NotAsked, Loading, Refreshing, Failure, and Success cleanly without boolean flag soup. Surface actionable retry controls for every Http.Error variant.',
      skills: ['RemoteData custom types', 'elm/http', 'Time.every subscriptions'],
      milestones: [
        'Model initial load vs background refresh states cleanly in one custom type',
        'Decode API responses and map each Http.Error variant to clear user recovery text',
        'Pause polling automatically when the user toggles manual refresh via subscriptions',
      ],
    },
    {
      id: 'spa-bookmarkable-docs-viewer',
      title: 'Multi-page SPA with Url.Parser and stale-request protection',
      level: 'advanced',
      pitch:
        'Build a bookmarkable multi-page Browser.application explorer whose search query, active filters, and selected detail view live bijectively in the URL via Url.Parser and Url.Builder. Guard rapid search inputs against out-of-order HTTP responses using request sequence IDs.',
      skills: ['Browser.application', 'Url.Parser and Url.Builder', 'stale HTTP guards'],
      milestones: [
        'Define a closed Route union with bidirectional parser and routeToString helpers',
        'Track requestId in Model so late HTTP responses from superseded queries are ignored',
        'Verify Route <-> URL round-trip laws with elm-test Fuzz generators',
      ],
    },
    {
      id: 'offline-ported-rehearsal-planner',
      title: 'Offline-first task & schedule planner with versioned ports',
      level: 'advanced',
      pitch:
        'Synchronize a keyboard-friendly schedule planner with browser localStorage through a single tagged-union port protocol and startup flags. Handle schema upgrades from v1 to v2 cleanly inside Json.Decode and recover gracefully from corrupted storage.',
      skills: ['ports and flags', 'versioned Json.Decode', 'Browser.Dom focus'],
      milestones: [
        'Design a single outbound/inbound JSON port protocol for storage sync',
        'Write a version-aware decoder migrating v1 snapshots into the v2 Model automatically',
        'Manage modal and item focus cleanly via Browser.Dom.focus tasks',
      ],
    },
    {
      id: 'elm-parser-formula-spreadsheet',
      title: 'Reactive mini-spreadsheet powered by elm/parser',
      level: 'advanced',
      pitch:
        'Build a grid of cells supporting formulas like =SUM(A1:A5) + B2 * 3 parsed with elm/parser, topological dependency evaluation with cycle detection, and pinpointed syntax error badges. Keep the parser and evaluator 100% pure and fuzz-tested.',
      skills: ['elm/parser', 'cycle detection', 'elm-test fuzzing'],
      milestones: [
        'Implement an elm/parser grammar for cell refs, ranges, numbers, and binary operators',
        'Evaluate dependency graphs topologically and flag circular references cleanly',
        'Fuzz-test parser/evaluator edge cases and verify zero stack overflows via Parser.loop',
      ],
      stretch: 'Export and import CSV/JSON sheets natively using elm/file.',
    },
    {
      id: 'lazy-virtualized-timetable-explorer',
      title: 'High-density 10,000-row data explorer with Html.Lazy and --optimize',
      level: 'expert',
      pitch:
        'Render and filter a large 10,000-row dataset smoothly at 60 fps by combining viewport windowing, Html.Lazy reference-equality boundaries, and Html.Keyed rows. Measure render frame budgets in DevTools and ship a Terser-minified --optimize production bundle.',
      skills: ['Html.Lazy and Html.Keyed', 'elm make --optimize', 'DevTools profiling'],
      milestones: [
        'Structure Model and top-level row views so unrelated UI ticks keep Html.Lazy cached',
        'Implement viewport windowing and stable keyed rows with keyboard navigation',
        'Benchmark frame times and document raw vs --optimize + Terser gzipped bundle sizes',
      ],
    },
    {
      id: 'effect-tested-binary-inspector',
      title: 'Client-side binary format inspector with inspectable Effect tests',
      level: 'expert',
      pitch:
        'Accept local binary files (such as PNG, WAV, or custom packets) via elm/file and decode chunks cleanly using elm/bytes with explicit endianness. Architect the app around an inspectable Effect type so elm-test verifies full user journeys and emitted effects without a browser.',
      skills: ['elm/file and elm/bytes', 'inspectable Effect architecture', 'elm-review and CI'],
      milestones: [
        'Build an endian-aware elm/bytes decoder producing structured chunk trees and byte offsets',
        'Decouple update via a custom Effect type verified by deterministic elm-test suites',
        'Pass elm-format --validate, elm-review, elm-test, and elm make --optimize cleanly',
      ],
    },
  ],
  books: [
    {
      title: 'Elm in Action',
      author: 'Richard Feldman',
      kind: 'book',
      note: 'Comprehensive, production-tested guide from basic Elm syntax to SPAs, JSON decoders, ports, and Html.Lazy performance.',
    },
    {
      title: 'Programming Elm',
      author: 'Jeremy Fairbank',
      kind: 'book',
      note: 'Practical hands-on walkthrough of The Elm Architecture, custom types, testing, and scaling real applications.',
    },
  ],
  resources: [
    {
      title: 'The Elm Guide',
      kind: 'docs',
      url: 'https://guide.elm-lang.org/',
      free: true,
      note: 'Official guide written by Evan Czaplicki covering types, TEA, effects, JSON, and optimization.',
    },
    {
      title: 'Elm Package Catalog',
      kind: 'docs',
      url: 'https://package.elm-lang.org/',
      free: true,
      note: 'Searchable documentation for elm/core, elm/html, elm/json, elm/http, elm/url, and elm/parser.',
    },
    {
      title: 'Exercism Elm track',
      kind: 'practice',
      url: 'https://exercism.org/tracks/elm',
      free: true,
      note: 'Progressive Elm exercises with automated elm-test suites and idiomatic reviews.',
    },
  ],
}

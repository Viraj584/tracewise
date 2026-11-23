import type { Language } from '../schema';

export const language: Language = {
  id: "elm",
  name: "Elm",
  family: "web",
  year: 2012,
  creators: "Evan Czaplicki",
  paradigms: ["functional"],
  typing: "static, inferred",
  usedFor: ["browser applications", "interactive forms"],
  tagline: "Trace a browser interaction through a message, a model update and a view.",
  hello: {
    lang: "elm",
    code: "module Main exposing (main)\nimport Html exposing (text)\nmain = text \"Hello!\""
  },
  visual: "functional-pipeline",
  stages: [
    {
      level: "foundation",
      title: "Expressions in elm repl",
      goal: "Build a view from simple immutable data.",
      lessons: [
        {
          id: "calculate-exact-counts",
          title: "Calculate exact counts",
          summary: "Use integer division to count complete groups. The regular division operator produces floating-point results.",
          topics: ["Int", "integer division"],
          snippet: {
            lang: "elm",
            code: "17 // 5"
          }
        },
        {
          id: "join-labels",
          title: "Join labels",
          summary: "The append operator joins strings. Convert numbers explicitly before combining them with text.",
          topics: ["String.fromInt", "append"],
          snippet: {
            lang: "elm",
            code: "\"Stop \" ++ String.fromInt 4"
          }
        },
        {
          id: "name-a-record",
          title: "Name a record",
          summary: "A record binds values to named fields. Field access lets Elm infer what a function needs from its input.",
          topics: ["records", "accessors"],
          snippet: {
            lang: "elm",
            code: "station = { name = \"West\", zone = 2 }"
          }
        },
        {
          id: "transform-a-list",
          title: "Transform a list",
          summary: "List.map applies a function to each element. Partial application keeps the transformation short.",
          topics: ["List.map", "partial application"],
          snippet: {
            lang: "elm",
            code: "List.map String.fromInt [ 2, 3 ]"
          }
        }
      ],
      checkpoint: "Render a station label from a record."
    },
    {
      level: "core",
      title: "Describe a screen",
      goal: "Connect browser events to a pure model update.",
      lessons: [
        {
          id: "declare-a-message",
          title: "Declare a message",
          summary: "Custom types enumerate the events a screen understands. Attach a payload to events that need input.",
          topics: ["custom types", "constructors"],
          snippet: {
            lang: "elm",
            code: "type Msg = Select Int | Clear"
          }
        },
        {
          id: "update-immutable-state",
          title: "Update immutable state",
          summary: "A record update changes named fields in a new record. Keep the previous model around to compare expected transitions.",
          topics: ["record update", "Model"],
          snippet: {
            lang: "elm",
            code: "select id model = { model | selected = Just id }"
          }
        },
        {
          id: "represent-absent-data",
          title: "Represent absent data",
          summary: "Maybe distinguishes a present value from an absent one. Provide a default only where the interface needs one.",
          topics: ["Maybe", "Maybe.withDefault"],
          snippet: {
            lang: "elm",
            code: "Maybe.withDefault \"Unnamed\" Nothing"
          }
        },
        {
          id: "render-event-attributes",
          title: "Render event attributes",
          summary: "Html.Events turns user interaction into a message. Browser.sandbox connects that message to update and displays the next view.",
          topics: ["Html.Events", "Browser.sandbox"],
          snippet: {
            lang: "elm",
            code: "import Html exposing (button, text)\nimport Html.Events exposing (onClick)\nclearButton = button [ onClick Clear ] [ text \"Clear\" ]\ntype Msg = Clear"
          }
        }
      ],
      checkpoint: "Use Browser.sandbox to navigate between a list and a selected station."
    },
    {
      level: "advanced",
      title: "Effects and external data",
      goal: "Decode an external response and represent its lifecycle explicitly.",
      lessons: [
        {
          id: "decode-a-field",
          title: "Decode a field",
          summary: "A decoder checks JSON at runtime before typed values enter the model. A bad field can then become a visible load error.",
          topics: ["Json.Decode", "field"],
          snippet: {
            lang: "elm",
            code: "import Json.Decode as D\nnameDecoder = D.field \"name\" D.string"
          }
        },
        {
          id: "return-commands",
          title: "Return commands",
          summary: "Browser.element expects update to return a model and a command. Cmd.none describes a transition with no external work.",
          topics: ["Cmd", "Browser.element"],
          snippet: {
            lang: "elm",
            code: "quiet model = ( model, Cmd.none )"
          }
        },
        {
          id: "subscribe-selectively",
          title: "Subscribe selectively",
          summary: "Subscriptions describe ongoing inputs such as ticks. Derive them from the model so leaving a screen can stop the subscription.",
          topics: ["Sub", "Time.every"]
        },
        {
          id: "model-stale-responses",
          title: "Model stale responses",
          summary: "Two requests can finish out of order. Attach a request identifier and ignore a result that no longer matches the model.",
          topics: ["Http", "request lifecycle"]
        }
      ],
      checkpoint: "Load station data and show separate loading, success and failure views."
    },
    {
      level: "expert",
      title: "Maintain a large Elm app",
      goal: "Structure a browser application whose behavior can be replayed and tested.",
      lessons: [
        {
          id: "define-a-port-protocol",
          title: "Define a port protocol",
          summary: "Ports exchange messages with JavaScript through declared boundary types. Validate incoming data before dispatching it to application logic.",
          topics: ["ports", "Json.Decode", "interop"]
        },
        {
          id: "handle-navigation",
          title: "Handle navigation",
          summary: "Browser.application routes URL changes through messages. Keep parsing and link generation together so bookmarks restore the same view.",
          topics: ["Browser.Navigation", "Url.Parser"]
        },
        {
          id: "control-render-costs",
          title: "Control render costs",
          summary: "Html.Lazy can reuse a subtree when its arguments compare unchanged. Measure renders after narrowing the values passed to a large component.",
          topics: ["virtual DOM", "Html.Lazy", "keyed nodes"]
        },
        {
          id: "test-transitions",
          title: "Test transitions",
          summary: "Exercise pure update logic with elm-test and generated inputs. Keep effect descriptions inspectable when a test needs to check an intended request.",
          topics: ["elm-test", "fuzzing", "elm make --optimize"]
        }
      ],
      checkpoint: "Build an optimized bundle and replay a failed navigation as a sequence of messages."
    }
  ],
  projects: [
    {
      id: "platform-sign",
      title: "Platform sign",
      level: "foundation",
      pitch: "Render a railway stop from a record.",
      skills: ["records", "Maybe"],
      milestones: ["Format its number", "Add an optional platform"]
    },
    {
      id: "color-swatch-strip",
      title: "Color swatch strip",
      level: "foundation",
      pitch: "Map labeled colors into a row of elements.",
      skills: ["Html", "List.map"],
      milestones: ["Create swatch values", "Render a list"]
    },
    {
      id: "keyboard-flashcards",
      title: "Keyboard flashcards",
      level: "core",
      pitch: "Model studying and revealing a card as distinct states.",
      skills: ["custom types", "update"],
      milestones: ["Define messages", "Check the final card boundary"]
    },
    {
      id: "field-guide-filter",
      title: "Field guide filter",
      level: "core",
      pitch: "Filter species by habitat and common name.",
      skills: ["lists", "Html.Events"],
      milestones: ["Build predicates", "Show an empty match state"]
    },
    {
      id: "transit-status-panel",
      title: "Transit status panel",
      level: "advanced",
      pitch: "Decode a route status feed.",
      skills: ["Http", "Result"],
      milestones: ["Add decoders", "Display a failed load"]
    },
    {
      id: "bookmarkable-score-viewer",
      title: "Bookmarkable score viewer",
      level: "advanced",
      pitch: "Keep a selected score in the URL.",
      skills: ["Url.Parser", "Browser.application"],
      milestones: ["Parse routes", "Handle browser back navigation"]
    },
    {
      id: "offline-rehearsal-planner",
      title: "Offline rehearsal planner",
      level: "expert",
      pitch: "Synchronize a rehearsal schedule with browser storage through ports.",
      skills: ["ports", "decoders", "elm-test"],
      milestones: ["Define a versioned storage protocol", "Test migration errors", "Publish a keyboard-operable demonstrator"]
    },
    {
      id: "interactive-timetable-explorer",
      title: "Interactive timetable explorer",
      level: "expert",
      pitch: "Render a large filterable schedule with reproducible navigation.",
      skills: ["navigation", "Html.Lazy", "fuzzing"],
      milestones: ["Model query state in URLs", "Fuzz route round trips", "Profile and optimize expensive subtrees"]
    }
  ],
  books: [
    {
      title: "Elm in Action",
      author: "Richard Feldman",
      kind: "book"
    },
    {
      title: "Programming Elm",
      author: "Jeremy Fairbank",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "The Elm Guide",
      kind: "docs",
      url: "https://guide.elm-lang.org/",
      free: true
    },
    {
      title: "Exercism Elm track",
      kind: "practice",
      url: "https://exercism.org/tracks/elm",
      free: true
    }
  ]
};

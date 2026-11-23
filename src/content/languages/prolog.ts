import type { Language } from '../schema';

export const language: Language = {
  id: "prolog",
  name: "Prolog",
  family: "logic",
  year: 1972,
  creators: "Alain Colmerauer and Philippe Roussel",
  paradigms: ["logic", "relational"],
  typing: "dynamic, term-based",
  usedFor: ["symbolic reasoning", "constraint solving"],
  tagline: "Describe relations and let the engine search for values that satisfy them.",
  hello: {
    lang: "prolog",
    code: "hello :- writeln(hello)."
  },
  visual: "graph-traversal",
  stages: [
    {
      level: "foundation",
      title: "Facts and questions",
      goal: "Query a small knowledge base for successive bindings.",
      lessons: [
        {
          id: "state-a-fact",
          title: "State a fact",
          summary: "Lowercase atoms name objects and predicates. A period terminates a clause.",
          topics: ["atoms", "facts"],
          snippet: {
            lang: "prolog",
            code: "edge(west, central).\nedge(central, east)."
          }
        },
        {
          id: "ask-for-bindings",
          title: "Ask for bindings",
          summary: "An uppercase identifier is a logical variable. Request another solution at the top level to continue backtracking.",
          topics: ["variables", "queries"],
          snippet: {
            lang: "prolog",
            code: "start(west).\nstart(east)."
          }
        },
        {
          id: "unify-structures",
          title: "Unify structures",
          summary: "Unification binds compatible parts of two terms. Repeated variables impose equality within one clause.",
          topics: ["compound terms", "unification"],
          snippet: {
            lang: "prolog",
            code: "loop(edge(X, X))."
          }
        },
        {
          id: "write-a-rule",
          title: "Write a rule",
          summary: "A rule succeeds when its body succeeds. A shared variable joins answers from adjacent goals.",
          topics: ["rules", "conjunction"],
          snippet: {
            lang: "prolog",
            code: "two_hops(A, C) :- edge(A, B), edge(B, C)."
          }
        }
      ],
      checkpoint: "List every platform reachable by one recorded connection."
    },
    {
      level: "core",
      title: "Recursive relations",
      goal: "Write relations that terminate for their documented modes.",
      lessons: [
        {
          id: "decompose-a-list",
          title: "Decompose a list",
          summary: "The head-tail pattern consumes one list cell. A separate base fact covers the empty list.",
          topics: ["list patterns", "recursion"],
          snippet: {
            lang: "prolog",
            code: "last_stop([X], X).\nlast_stop([_|Xs], X) :- last_stop(Xs, X)."
          }
        },
        {
          id: "relate-prefixes-and-suffixes",
          title: "Relate prefixes and suffixes",
          summary: "A relation can construct or decompose a list. Try append with one argument fixed and inspect each split.",
          topics: ["append", "modes"],
          snippet: {
            lang: "prolog",
            code: "split(Route, Before, After) :- append(Before, After, Route)."
          }
        },
        {
          id: "evaluate-arithmetic",
          title: "Evaluate arithmetic",
          summary: "Ordinary unification keeps an arithmetic expression as a term. The is predicate evaluates its right side once inputs are instantiated.",
          topics: ["is", "arithmetic comparison"],
          snippet: {
            lang: "prolog",
            code: "area(W, H, A) :- A is W * H."
          }
        },
        {
          id: "collect-solutions",
          title: "Collect solutions",
          summary: "findall gathers a template for each proof and succeeds with an empty list when there are none. Duplicate proofs can yield duplicate entries.",
          topics: ["findall", "bagof", "setof"],
          snippet: {
            lang: "prolog",
            code: "departures(S, Ds) :- findall(D, edge(S, D), Ds)."
          }
        }
      ],
      checkpoint: "Enumerate all splits of a three-stop route and explain their order."
    },
    {
      level: "advanced",
      title: "Constrain the search",
      goal: "Separate a constraint model from the order in which solutions are enumerated.",
      lessons: [
        {
          id: "post-finite-domain-constraints",
          title: "Post finite-domain constraints",
          summary: "CLP(FD) keeps arithmetic relations active as domains shrink. Label only after posting the constraints.",
          topics: ["SWI-Prolog", "library(clpfd)", "labeling"],
          snippet: {
            lang: "prolog",
            code: ":- use_module(library(clpfd)).\npair(X, Y) :- [X,Y] ins 1..4, X #< Y, label([X,Y])."
          }
        },
        {
          id: "parse-with-a-dcg",
          title: "Parse with a DCG",
          summary: "Grammar rules thread the remaining input through predicates. phrase checks that a grammar consumes the whole token list.",
          topics: ["DCG", "phrase"],
          snippet: {
            lang: "prolog",
            code: "line --> [station], [open]."
          }
        },
        {
          id: "reason-about-negation",
          title: "Reason about negation",
          summary: "Negation as failure asks whether a goal can be proved now. Ground a candidate first when using negation to exclude it.",
          topics: ["groundness", "closed-world assumption"]
        },
        {
          id: "control-commitment",
          title: "Control commitment",
          summary: "A cut discards choice points created since entering the predicate. Check intended modes before committing to the first answer.",
          topics: ["cut", "determinism"]
        }
      ],
      checkpoint: "Schedule a small roster and verify that adding an impossible shift yields no solution."
    },
    {
      level: "expert",
      title: "Operate a logic engine",
      goal: "Diagnose search cost and expose a bounded query interface.",
      lessons: [
        {
          id: "table-repeated-calls",
          title: "Table repeated calls",
          summary: "Tabling reuses answers for matching subgoals. In a finite graph it can make cyclic reachability terminate.",
          topics: ["tabling", "variant calls"],
          snippet: {
            lang: "prolog",
            code: ":- table reach/2.\nreach(A,B) :- edge(A,B).\nreach(A,C) :- reach(A,B), edge(B,C)."
          }
        },
        {
          id: "inspect-choice-points",
          title: "Inspect choice points",
          summary: "Use the tracer to follow call, exit, redo and fail ports. Locate a goal that creates a large intermediate search before moving it.",
          topics: ["trace", "goal order", "indexing"]
        },
        {
          id: "test-all-answers",
          title: "Test all answers",
          summary: "A first successful proof can hide duplicate or missing alternatives. Use plunit to check a full answer set and failure cases.",
          topics: ["plunit", "setof", "determinism"]
        },
        {
          id: "manage-mutable-predicates",
          title: "Manage mutable predicates",
          summary: "Dynamic clauses persist across queries within the database scope. Isolate updates and define visibility when serving concurrent readers.",
          topics: ["dynamic predicates", "transactions", "modules"]
        }
      ],
      checkpoint: "Profile a recursive route service and compare tabled answers with an exhaustive fixture."
    }
  ],
  projects: [
    {
      id: "platform-fact-atlas",
      title: "Platform fact atlas",
      level: "foundation",
      pitch: "Answer questions about recorded platforms.",
      skills: ["facts", "unification"],
      milestones: ["Enter station facts", "Enumerate shared connections"]
    },
    {
      id: "kinship-chain",
      title: "Kinship chain",
      level: "foundation",
      pitch: "Describe two generations with reusable relations.",
      skills: ["rules", "backtracking"],
      milestones: ["Add parent facts", "Query all grandparents"]
    },
    {
      id: "token-phrasebook",
      title: "Token phrasebook",
      level: "core",
      pitch: "Accept a small phrase grammar.",
      skills: ["DCGs", "phrase"],
      milestones: ["Recognize valid tokens", "Reject trailing input"]
    },
    {
      id: "route-splitter",
      title: "Route splitter",
      level: "core",
      pitch: "Enumerate possible breaks in an itinerary.",
      skills: ["lists", "modes"],
      milestones: ["Relate prefix and suffix", "Filter by stop count"]
    },
    {
      id: "museum-rota",
      title: "Museum rota",
      level: "advanced",
      pitch: "Assign staff subject to availability.",
      skills: ["CLP(FD)", "labeling"],
      milestones: ["Encode shifts", "Find all feasible rosters"]
    },
    {
      id: "tabled-ancestry-explorer",
      title: "Tabled ancestry explorer",
      level: "advanced",
      pitch: "Answer ancestry queries over cyclic source data.",
      skills: ["tabling", "graphs"],
      milestones: ["Add cyclic fixtures", "Compare tabled termination"]
    },
    {
      id: "constraint-timetable-planner",
      title: "Constraint timetable planner",
      level: "expert",
      pitch: "Produce auditable classroom schedules from local data.",
      skills: ["CLP(FD)", "optimization", "plunit"],
      milestones: ["State hard constraints", "Compare labeling strategies", "Publish infeasible and optimal fixtures"]
    },
    {
      id: "grammar-workbench",
      title: "Grammar workbench",
      level: "expert",
      pitch: "Build a parser that explains each accepted sentence with a tree.",
      skills: ["DCGs", "profiling", "modules"],
      milestones: ["Design composable DCGs", "Enumerate ambiguous parses", "Profile a corpus and package the query interface"]
    }
  ],
  books: [
    {
      title: "The Art of Prolog",
      author: "Leon Sterling and Ehud Shapiro",
      kind: "book"
    },
    {
      title: "The Craft of Prolog",
      author: "Richard A. O'Keefe",
      kind: "book"
    }
  ],
  resources: [
    {
      title: "SWI-Prolog manual",
      kind: "docs",
      url: "https://www.swi-prolog.org/pldoc/man?section=manual",
      free: true
    },
    {
      title: "Learn Prolog Now!",
      kind: "course",
      url: "https://lpn.swi-prolog.org/",
      free: true
    }
  ]
};

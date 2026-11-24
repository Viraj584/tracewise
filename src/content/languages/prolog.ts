import type { Language } from '../schema'

export const language: Language = {
  id: 'prolog',
  name: 'Prolog',
  family: 'logic',
  year: 1972,
  creators: 'Alain Colmerauer and Philippe Roussel',
  paradigms: ['logic', 'relational', 'declarative'],
  typing: 'dynamic, homoiconic term-based',
  usedFor: ['constraint solving and scheduling', 'parsers and natural language processing', 'symbolic reasoning and knowledge graphs', 'static analysis and rule engines'],
  tagline: 'State logical relations and constraints declaratively, and let unification and backtracking search for every valid solution.',
  hello: {
    lang: 'prolog',
    code: ':- initialization(main, main).\n\nmain :-\n    writeln(\'Hello from Prolog\').',
  },
  visual: 'graph-traversal',
  related: ['haskell', 'erlang', 'racket', 'sql'],
  stages: [
    {
      level: 'foundation',
      title: 'Terms, facts, rules, unification, and backtracking',
      goal: 'Query knowledge bases in SWI-Prolog, trace unification and SLD backtracking, and write terminating recursive list relations.',
      lessons: [
        {
          id: 'terms-atoms-facts-and-swipl',
          title: 'SWI-Prolog workflow, terms, facts, and queries',
          summary:
            'Every piece of data and code in Prolog is a term: lowercase atoms (west, \'New York\'), numbers, uppercase logical variables (X, Station), or compound terms (edge(west, central)). Load a .pl file into swipl with [file]. and run queries terminated by a period, pressing ; to ask for additional solutions via backtracking. A classic beginner mistake is capitalizing a constant like Edge(West, East)—uppercase identifiers are variables, not atoms.',
          topics: ['swipl top-level and consulting files ([file].)', 'atoms, numbers, variables, and compound terms', 'facts and arity notation (edge/2)', 'interactive backtracking (; vs .)', 'anonymous variable (_)'],
          snippet: {
            lang: 'prolog',
            code: 'edge(west, central).\nedge(central, east).\nedge(central, north).\n\n% Query: ?- edge(central, Dest).\n% Dest = east ;\n% Dest = north.',
            caption: 'Predicates are identified by name/arity (edge/2) and yield zero, one, or many solutions.',
          },
          practice:
            'Create a small transit knowledge base with 10 edge/2 facts, consult it in swipl, and run queries with both arguments bound, one bound, and both unbound.',
        },
        {
          id: 'rules-unification-and-occurs-check',
          title: 'Rules (:-), unification (=), and syntactic equality (==)',
          summary:
            'Rules define derived relations using Head :- Body, where commas mean logical AND and shared variables join goals automatically. Unification (=) is two-way pattern matching that finds the most general substitution making two terms identical, whereas == tests whether two terms are already identical without binding variables. Standard ISO Prolog omits the occurs check during = for speed (allowing cyclic terms like X = f(X)), so call unify_with_occurs_check/2 when implementing type checkers or theorem provers.',
          topics: ['Horn clauses (Head :- Goal1, Goal2.)', 'two-way unification (=) vs assignment', 'syntactic equality (==) and \\==', 'compound term destructuring', 'occurs check and unify_with_occurs_check/2'],
          snippet: {
            lang: 'prolog',
            code: 'two_hops(A, C) :-\n    edge(A, B),\n    edge(B, C).\n\nself_loop(edge(X, X)).\n% ?- self_loop(edge(a, Y)).  ==> Y = a.',
            caption: 'Repeating X in self_loop(edge(X, X)) forces both arguments to unify with the same term.',
          },
          practice:
            'Write rules for parent/2, grandparent/2, and sibling/2 (making sure nobody is their own sibling), and test unification of nested compound terms in swipl.',
        },
        {
          id: 'sld-resolution-and-clause-ordering',
          title: 'Search trees, SLD resolution, and avoiding left recursion',
          summary:
            'Prolog searches for proofs depth-first, trying clauses top-to-bottom and goals left-to-right, and backtracking to the most recent choice point whenever a goal fails. Because depth-first search is incomplete on infinite branches, writing a left-recursive rule like path(A, C) :- path(A, B), edge(B, C). before its base case—or running it on a cyclic graph—loops forever and exhausts the stack. Always place base cases first, keep recursive calls on the right, or track visited nodes in a list.',
          topics: ['depth-first SLD search order', 'choice points and chronological backtracking', 'left-recursion non-termination trap', 'cycle detection with a visited list', 'declarative vs procedural reading of rules'],
          snippet: {
            lang: 'prolog',
            code: 'path(A, B, Visited, [A, B]) :-\n    edge(A, B),\n    \\+ member(B, Visited).\npath(A, C, Visited, [A|Rest]) :-\n    edge(A, B),\n    \\+ member(B, Visited),\n    path(B, C, [B|Visited], Rest).',
            caption: 'Carrying a Visited accumulator guarantees termination even when edge/2 contains cycles.',
          },
          practice:
            'Add a cycle to edge/2, observe stack overflow with naive reach/2, and fix it by threading a Visited list to return cycle-free paths.',
        },
        {
          id: 'lists-head-tail-and-recursion',
          title: 'Lists ([H|T]), structural recursion, and append/3',
          summary:
            'Prolog lists are nested binary terms built from ./2 (or \'[|]\'/2) and the empty atom [], written cleanly as [Head|Tail]. Pattern matching in clause heads decomposes lists cleanly—[X] matches a single-element list, [A, B|Rest] matches at least two elements—and standard relations like append/3 and member/2 work in multiple directions: concatenating lists, splitting a list into every prefix/suffix pair, or checking membership.',
          topics: ['list syntax [H|T] and []', 'structural recursion over lists', 'multi-directional append/3 and member/2', 'length/2 as generator and checker', 'reverse/2 with accumulators'],
          snippet: {
            lang: 'prolog',
            code: 'my_append([], Ys, Ys).\nmy_append([X|Xs], Ys, [X|Zs]) :-\n    my_append(Xs, Ys, Zs).\n\n% ?- my_append(Prefix, Suffix, [a, b, c]).\n% yields all 4 splits of [a, b, c].',
            caption: 'The exact same 3-line definition concatenates lists, splits lists, and finds prefixes.',
          },
          practice:
            'Implement my_member/2, my_last/2, and my_reverse/2 (using an O(n) accumulator) and query my_append/3 in three different argument modes.',
        },
        {
          id: 'arithmetic-is-versus-unification',
          title: 'Arithmetic evaluation (is/2) vs symbolic terms',
          summary:
            'In Prolog, 2 + 3 is simply the compound term +(2, 3)—unifying X = 2 + 3 binds X to that tree without computing 5. The built-in is/2 evaluates its right-hand arithmetic expression and unifies the numeric result with the left side, while =:= and =\\= compare evaluated numeric values. Because is/2 throws an instantiation_error if any variable on its right side is unbound, it only works in one direction—remember this limitation when you reach declarative CLP(FD) arithmetic later.',
          topics: ['symbolic terms (+(2, 3)) vs evaluation', 'is/2 evaluation and instantiation_error', 'arithmetic comparisons (=:=, =\\=, <, >=)', 'integer division (//, div) and mod', 'why is/2 breaks relational bidirectionality'],
          snippet: {
            lang: 'prolog',
            code: 'list_sum([], 0).\nlist_sum([H|T], Total) :-\n    list_sum(T, Rest),\n    Total is H + Rest.',
            caption: 'Recursive call precedes is/2 so Rest is ground before addition executes.',
          },
          practice:
            'Write factorial/2 and list_max/2 using is/2 and arithmetic comparisons, then test what happens when you call factorial(N, 120) to see is/2\'s mode restriction firsthand.',
        },
        {
          id: 'pure-relations-and-dif',
          title: 'Pure disequality with dif/2 vs unsound \\=',
          summary:
            'New Prolog programmers routinely write X \\= Y to mean "X and Y are different", but \\= checks whether X and Y can unify right now—so if X and Y are still unbound variables, X \\= Y immediately FAILS even though later goals would bind them to distinct atoms! Use the built-in sound constraint dif(X, Y) instead: if X and Y are unbound, dif/2 suspends as a delayed constraint and wakes automatically if they ever become identical, preserving pure declarative order-independence.',
          topics: ['why X \\= Y fails prematurely on unbound variables', 'sound disequality constraint dif/2', 'goal-order independence (logical purity)', 'attvars / coroutining behind dif/2', 'documenting predicate instantiation modes'],
          snippet: {
            lang: 'prolog',
            code: 'distinct_pair(A, B) :-\n    dif(A, B),\n    member(A, [red, green, blue]),\n    member(B, [red, green, blue]).',
            caption: 'Because dif(A, B) suspends until A and B bind, placing it first still finds all 6 valid pairs.',
          },
          practice:
            'Compare distinct_pair/2 using dif(A, B) first versus A \\= B first in swipl, then build a 4-region map-coloring solver using only dif/2 and member/2.',
        },
      ],
      checkpoint:
        'Build a Prolog knowledge base for course prerequisites and transit routes that detects cycles, enumerates valid multi-hop paths, and solves a small map-coloring problem cleanly using dif/2.',
    },
    {
      level: 'core',
      title: 'Accumulators, difference lists, all-solutions, cuts, and higher-order predicates',
      goal: 'Write O(n) tail-recursive relations, aggregate solution sets safely, apply maplist/foldl, and control determinism without breaking logical soundness.',
      lessons: [
        {
          id: 'accumulators-and-difference-lists',
          title: 'Tail recursion with accumulators and O(1) difference lists',
          summary:
            'Naive tree flattening or list reversal using append/3 repeatedly copies prefixes in O(n^2) time. Replace naive concatenation with tail-recursive accumulators (enabling Last Call Optimization in O(1) stack) or difference lists—a pair List-Hole such as [1, 2|Tail]-Tail whose unbound tail variable lets you append two lists in O(1) time via a single unification. Difference lists also underpin Prolog\'s Definite Clause Grammars under the hood.',
          topics: ['O(n^2) append/3 trap vs O(n) accumulators', 'Last Call Optimization (tail recursion)', 'difference list representation (L - H)', 'O(1) queue enqueue/dequeue with difference lists', 'linear-time tree flattening'],
          snippet: {
            lang: 'prolog',
            code: 'dl_append(A-B, B-C, A-C).\n\nflatten_tree(Tree, Flat) :- flatten_dl(Tree, Flat-[]).\nflatten_dl(leaf(X), [X|T]-T).\nflatten_dl(node(L, R), H-T) :-\n    flatten_dl(L, H-Mid),\n    flatten_dl(R, Mid-T).',
            caption: 'Unifying the hole Mid links left and right tree traversals in O(1) with zero append copying.',
          },
          practice:
            'Implement an O(1) FIFO queue using difference lists and use it to write a breadth-first search (BFS) shortest-path finder over a graph.',
        },
        {
          id: 'all-solutions-findall-bagof-setof',
          title: 'Collecting solutions: findall/3, bagof/3, and setof/3',
          summary:
            'When you need all proofs of a goal as a single list, Prolog provides three meta-predicates with crucial behavioral differences: findall(Template, Goal, List) always succeeds (returning [] on zero solutions) and ignores free variables; bagof/3 fails if there are no solutions and groups results per binding of free variables unless you existentially quantify them with Var^Goal; and setof/3 behaves like bagof/3 while sorting and deduplicating the resulting list.',
          topics: ['findall/3 (always succeeds, preserves duplicates)', 'bagof/3 grouping by free variables', 'setof/3 sorted deduplicated sets', 'existential quantification operator (^)', 'avoiding unexpected failure on empty results'],
          snippet: {
            lang: 'prolog',
            code: 'neighbors(Station, UniqueDests) :-\n    ( setof(D, edge(Station, D), UniqueDests)\n    -> true\n    ;  UniqueDests = []\n    ).\n\nall_connected_nodes(Nodes) :-\n    setof(X, Y^(edge(X, Y) ; edge(Y, X)), Nodes).',
            caption: 'Y^ tells setof/3 not to split answers into separate sets for each intermediate Y.',
          },
          practice:
            'Query a table of employee(Dept, Name, Salary) facts using findall/3, bagof/3, and setof/3 (with and without existential ^) to group names by department and compute totals.',
        },
        {
          id: 'higher-order-apply-and-yall',
          title: 'Higher-order programming: maplist, include, foldl, and lambdas',
          summary:
            'Modern ISO/SWI-Prolog eliminates repetitive list-recursion boilerplate through library(apply): maplist/2..4 applies a predicate elementwise across one to three lists (even bidirectionally!), include/3 and exclude/3 filter elements, and foldl/4 threads an accumulator across a list. Pair them with library(yall) lambda expressions like [X, Y]>>(Y is X * 2) when writing short inline transformations without polluting module scope.',
          topics: ['library(apply): maplist/2, maplist/3, convlist/3', 'include/3, exclude/3, and partition/4', 'foldl/4 relational accumulation', 'partial goal application (call/N)', 'library(yall) inline lambda syntax'],
          snippet: {
            lang: 'prolog',
            code: ':- use_module(library(apply)).\n:- use_module(library(yall)).\n\nsquare_evens(Xs, Ys) :-\n    include([N]>>(0 =:= N mod 2), Xs, Evens),\n    maplist([N, S]>>(S is N * N), Evens, Ys).',
            caption: 'include/3 and maplist/3 compose list pipelines cleanly without hand-written base cases.',
          },
          practice:
            'Rewrite three explicit recursive list predicates (filtering, scaling, and summing a list of records) using include/3, maplist/3, and foldl/4.',
        },
        {
          id: 'cuts-green-red-and-if-then-else',
          title: 'Cuts (!), green vs red cuts, and if-then-else (-> ;)',
          summary:
            'The cut operator (!) commits Prolog to the current clause and discards all choice points created since entering the predicate. A green cut removes redundant backtracking purely for efficiency without altering the logical set of answers; a red cut changes semantics by assuming later clauses only run when earlier heads/guards fail—which silently produces wrong answers when called with bound output arguments! Prefer pure guards, dif/2, or explicit (Cond -> Then ; Else) with soft-cut (*->) over brittle red cuts.',
          topics: ['cut (!) semantics and choice-point pruning', 'green cuts vs unsound red cuts', 'why red cuts fail when outputs are bound', 'if-then-else (Cond -> Then ; Else)', 'soft cut (*->) preserving multiple Cond solutions'],
          snippet: {
            lang: 'prolog',
            code: '% BUGGY red cut: max_bad(5, 3, 3) wrongly succeeds!\n% max_bad(X, Y, X) :- X >= Y, !.\n% max_bad(_, Y, Y).\n\n% SOUND version: works whether Max is bound or unbound\nmax_val(X, Y, Max) :-\n    ( X >= Y -> Max = X ; Max = Y ).',
            caption: 'Unifying the output Max AFTER the arrow ensures max_val(5, 3, 3) fails correctly.',
          },
          practice:
            'Demonstrate the classic max_bad(5, 3, 3) red-cut bug in swipl, then fix three cut-heavy predicates using sound post-arrow unification and dif/2.',
        },
        {
          id: 'negation-as-failure-and-closed-world',
          title: 'Negation as failure (\\+), closed-world assumption, and floundering',
          summary:
            'Prolog\'s \\+ Goal succeeds if and only if Goal cannot be proved from the current knowledge base (negation as failure under the closed-world assumption). Because \\+ discards any bindings made inside Goal, calling \\+ p(X) when X is unbound asks "does there exist NO X at all such that p(X)?" rather than "find an X where p(X) is false"—a classic bug called floundering. Always ground variables before passing them into \\+.',
          topics: ['negation as failure (\\+) semantics', 'closed-world assumption', 'floundering bug on nonground goals', 'grounding variables before \\+', 'double negation (\\+ \\+ Goal) for binding-free checks'],
          snippet: {
            lang: 'prolog',
            code: 'available_room(Room) :-\n    room(Room),          % ground Room first!\n    \\+ booked(Room).',
            caption: 'Placing room(Room) before \\+ booked(Room) ensures negation tests each concrete room.',
          },
          practice:
            'Swap the two goals in available_room/1 in swipl to observe floundering when at least one room is booked, then build a prerequisite checker verifying all dependencies are satisfied.',
        },
        {
          id: 'modules-plunit-and-pure-state',
          title: 'Modules, library(plunit) testing, and pure state vs dynamic facts',
          summary:
            'Structure real Prolog code into modules via :- module(graph, [shortest_path/3]). so helper predicates remain private and imports stay explicit with use_module/2. Verify not just the first answer but determinism and complete answer sets using library(plunit) options like nondet, fail, and all(X == [a, b]). Resist scattering :- dynamic assertz/retract global state across your program—thread immutable state terms or library(assoc) AVL trees through arguments so backtracking undoes state automatically.',
          topics: [':- module/2 exports and use_module/2 imports', 'library(plunit) begin_tests/end_tests and run_tests', 'testing failure (fail) and full sets (all(X == ...))', 'library(assoc) and library(rbtrees) immutable maps', 'when :- dynamic predicates are justified vs harmful'],
          snippet: {
            lang: 'prolog',
            code: ':- begin_tests(math).\ntest(max_sound, [nondet]) :- max_val(5, 3, 5).\ntest(max_rejects_wrong, [fail]) :- max_val(5, 3, 3).\ntest(all_splits, [all(P == [[], [a], [a,b]])]) :-\n    append(P, _, [a, b]).\n:- end_tests(math).',
            caption: 'plunit tests determinism, expected failures, and exact answer sets via all/1.',
          },
          practice:
            'Package a small graph library into a :- module/2 file with a companion library(plunit) suite testing success, failure, and full solution sets via run_tests.',
        },
      ],
      checkpoint:
        'Build a modular Prolog library with library(plunit) tests implementing a difference-list BFS solver, higher-order report aggregations via setof/maplist, and zero red-cut or floundering bugs.',
    },
    {
      level: 'advanced',
      title: 'CLP(FD) constraints, DCGs, tabling, meta-interpreters, and term manipulation',
      goal: 'Solve combinatorial optimization problems with CLP(FD), parse structured languages with DCGs, terminate cyclic relations with tabling, and build meta-interpreters.',
      lessons: [
        {
          id: 'clpfd-finite-domain-constraints',
          title: 'Declarative integer constraints with library(clpfd)',
          summary:
            'library(clpfd) is the single biggest upgrade in modern Prolog: replacing is/2 and < with #=, #<, #\\=, ins, and all_distinct/1 restores full multi-directional arithmetic while pruning huge search spaces through arc consistency BEFORE guessing values. Always structure CLP(FD) programs in two clean phases: first post all domain and structural constraints (the model), then search for concrete assignments using labeling([ff], Vars) where first-fail (ff) branches on the most constrained variable first.',
          topics: ['library(clpfd): #=, #<, #\\=, in, ins', 'global constraints: all_distinct/1, tuples_in/2, cumulative/2', 'constraint propagation vs generate-and-test', 'labeling/2 strategies (ff, ffc, min/max optimization)', 'reified constraints (#<==>, #==>)'],
          snippet: {
            lang: 'prolog',
            code: ':- use_module(library(clpfd)).\n\nsend_more(Vars) :-\n    Vars = [S,E,N,D,M,O,R,Y],\n    Vars ins 0..9, S #> 0, M #> 0,\n    all_distinct(Vars),\n    1000*S + 100*E + 10*N + D + 1000*M + 100*O + 10*R + E\n      #= 10000*M + 1000*O + 100*N + 10*E + Y,\n    labeling([ff], Vars).',
            caption: 'CLP(FD) solves SEND + MORE = MONEY in milliseconds via constraint propagation and first-fail labeling.',
          },
          practice:
            'Solve N-Queens or a 9x9 Sudoku puzzle with library(clpfd) using all_distinct/1 and labeling([ff], Vars), comparing runtime against a naive generate-and-test solver.',
        },
        {
          id: 'definite-clause-grammars-dcgs',
          title: 'Parsing and generating structured formats with DCGs',
          summary:
            'Definite Clause Grammars (DCGs) use --> rules that Prolog compiles automatically into difference-list predicates threading input/output lists invisibly. Invoke a grammar with phrase(Rule, Input) (or phrase(Rule, Input, Rest)), embed arbitrary Prolog goals inside { ... }, and pass AST arguments directly into non-terminals to parse AND pretty-print text with the very same grammar. Watch out for left-recursive DCG rules (expr --> expr, [+], term)—refactor them into right-recursive loops to guarantee termination.',
          topics: ['DCG rules (-->) and difference-list compilation', 'phrase/2 and phrase/3 entrypoints', 'embedding Prolog goals in { ... }', 'building ASTs and bidirectional generation', 'avoiding left recursion in DCGs and library(dcg/basics)'],
          snippet: {
            lang: 'prolog',
            code: 'expr(E) --> term(T), expr_rest(T, E).\nexpr_rest(Acc, E) --> [+], term(T), expr_rest(add(Acc, T), E).\nexpr_rest(E, E) --> [].\nterm(num(N)) --> [N], { number(N) }.\n\n% ?- phrase(expr(AST), [1, +, 2, +, 3]).\n% AST = add(add(num(1), num(2)), num(3)).',
            caption: 'Passing an accumulator into expr_rest/2 parses left-associative addition without left recursion.',
          },
          practice:
            'Write a DCG parser for a small JSON subset (objects, arrays, strings, numbers) using library(dcg/basics) and verify it parses and generates valid tokens via phrase/2.',
        },
        {
          id: 'tabling-slg-resolution-and-dp',
          title: 'Tabling (SLG resolution) for cyclic graphs and dynamic programming',
          summary:
            'Adding a single directive :- table reach/2. activates SLG resolution (tabling), which memoizes subgoal answers and suspends cyclic calls until fixed-point completion. Tabling both makes naive left-recursive graph reachability terminate on arbitrary cyclic graphs AND turns exponential recursive dynamic-programming relations (Fibonacci, edit distance, CYK parsing) into polynomial time automatically—with mode-directed tabling (:- table cost(_, _, min).) even computing optimal shortest paths declaratively.',
          topics: [':- table pred/arity directive', 'terminating cyclic graph reachability', 'automatic memoization for dynamic programming', 'mode-directed tabling (min, max, lattice)', 'well-founded semantics for stratified negation (tnot/1)'],
          snippet: {
            lang: 'prolog',
            code: ':- table shortest(_, _, min).\n\nshortest(A, B, W) :- weighted_edge(A, B, W).\nshortest(A, C, W) :-\n    shortest(A, B, W1),\n    weighted_edge(B, C, W2),\n    W is W1 + W2.',
            caption: 'Mode-directed tabling finds shortest paths even on cyclic graphs in 5 lines of pure logic.',
          },
          practice:
            'Implement Levenshtein edit distance and cyclic shortest-path search using :- table with mode-directed min, benchmarking against an untabled version.',
        },
        {
          id: 'meta-interpreters-and-term-inspection',
          title: 'Homoiconicity, term inspection, and Prolog meta-interpreters',
          summary:
            'Because Prolog code is represented as ordinary Prolog terms, you can inspect and construct arbitrary structures with =../2 (univ), functor/3, arg/3, and copy_term/2, and write a complete Prolog meta-interpreter in four clauses using clause/2. Extending that tiny "vanilla" meta-interpreter lets you add proof-tree explanation ("why did this rule fire?"), iterative deepening search, probabilistic weights, or resource-bounded sandboxing without modifying the underlying engine.',
          topics: ['homoiconicity and clause/2', 'functor/3, arg/3, and =.. (univ)', 'copy_term/2 variable renaming', 'vanilla 4-clause meta-interpreter', 'building proof tracers and iterative deepening'],
          snippet: {
            lang: 'prolog',
            code: 'prove(true, true) :- !.\nprove((A, B), (PA, PB)) :- !,\n    prove(A, PA),\n    prove(B, PB).\nprove(Goal, rule(Goal, Proof)) :-\n    clause(Goal, Body),\n    prove(Body, Proof).',
            caption: 'A 6-line meta-interpreter builds an inspectable proof tree explaining every derived conclusion.',
          },
          practice:
            'Extend the proof-tree meta-interpreter to enforce a maximum recursion depth (iterative deepening) so even left-recursive rules find finite proofs safely.',
        },
        {
          id: 'clpq-clpb-and-chr-constraints',
          title: 'Beyond integers: CLP(Q/R), CLP(B) SAT solving, and CHR',
          summary:
            'Prolog\'s constraint ecosystem reaches far beyond finite integers: library(clpq) solves exact rational linear inequalities (ideal for financial equations and geometry without float drift), library(clpb) solves Boolean satisfiability (SAT) via Binary Decision Diagrams (`sat(A =:= B # C)`), and library(chr) (Constraint Handling Rules) lets you author custom domain-specific constraint solvers via concise rewrite rules.',
          topics: ['library(clpq) exact rational linear constraints', 'library(clpb) BDD-based SAT solving (sat/1, taut/2)', 'library(chr) Constraint Handling Rules', 'choosing CLP(FD) vs CLP(Q) vs CLP(B)', 'verifying boolean circuit equivalence with taut/2'],
          snippet: {
            lang: 'prolog',
            code: ':- use_module(library(clpb)).\n\n% Prove De Morgan\'s law is a tautology (T = 1):\n% ?- taut(~(A * B) =:= (~A + ~B), T).\n% T = 1.',
            caption: 'library(clpb) proves logical tautologies and finds satisfying assignments via BDDs.',
          },
          practice:
            'Use library(clpb) to verify equivalence of two combinational logic circuits via taut/2 and use library(clpq) to solve a 3-variable exact rational linear system.',
        },
        {
          id: 'io-streams-dicts-and-strings',
          title: 'Modern SWI-Prolog: streams, setup_call_cleanup, and dicts',
          summary:
            'Real Prolog tools read files and network sockets using setup_call_cleanup(open(Path, read, S), process(S), close(S)) so handles close even on failure, cut, or exception—note that Prolog backtracking can leave a resource open if you forget cleanup! Know the distinction between atoms, double-quoted strings, and lists of character codes/chars (phrase_from_file/2 streams huge files lazily into DCGs), and use SWI-Prolog dicts (point{x: 1, y: 2}) when interfacing with JSON APIs.',
          topics: ['setup_call_cleanup/3 deterministic cleanup', 'library(pio) phrase_from_file/2 lazy DCG streaming', 'atoms vs strings vs char lists (double_quotes)', 'SWI-Prolog dicts and library(http/json)', 'catch/3 and throw/1 exception handling'],
          practice:
            'Stream a multi-megabyte log file through a DCG using library(pio) phrase_from_file/2 and setup_call_cleanup/3, extracting matching records into JSON via json_write_dict/2.',
        },
      ],
      checkpoint:
        'Build a CLP(FD) scheduling solver paired with a DCG input-file parser (streamed via phrase_from_file/2), tabled dependency resolution, and a library(plunit) test suite covering feasible and infeasible fixtures.',
    },
    {
      level: 'expert',
      title: 'WAM internals, indexing, profiling, term expansion, and production servers',
      goal: 'Understand the Warren Abstract Machine, eliminate choice-point leaks, profile inferences, compile DSLs with term_expansion, and deploy production Prolog services.',
      lessons: [
        {
          id: 'wam-architecture-and-lco',
          title: 'Warren Abstract Machine (WAM): stacks, trail, and LCO',
          summary:
            'Nearly every fast Prolog engine builds on David H. D. Warren\'s WAM architecture: a Global Stack (heap) storing compound terms, a Local Stack holding environment frames and choice points, and a Trail Stack recording variable bindings that must be undone on backtracking. Last Call Optimization (LCO) reuses the current stack frame for the final goal ONLY when no open choice points remain in the predicate—so an accidental leftover choice point silently turns an O(1)-stack tail loop into an O(n) memory blowup.',
          topics: ['WAM Global (heap), Local (env/choice), and Trail stacks', 'Last Call Optimization (LCO) determinism requirement', 'how dangling choice points break tail-call optimization', 'vm_list/1 inspecting SWI-Prolog VM instructions', 'garbage collection and stack expansion'],
          practice:
            'Inspect a tail-recursive predicate with and without a lingering choice point using statistics/0 and vm_list/1 in swipl, observing stack usage over 1,000,000 iterations.',
        },
        {
          id: 'indexing-choice-points-and-determinism',
          title: 'Argument indexing, choice-point elimination, and det checks',
          summary:
            'Prolog compilers build hash indexes on clause heads (first-argument indexing in classic WAM; JIT multi-argument indexing in SWI-Prolog) so looking up a fact among 100,000 clauses takes O(1) time and leaves zero choice points. When you pass an argument in an unindexed position or write overlapping patterns that force linear scans, performance collapses and stray choice points accumulate. Use SWI-Prolog\'s det/1 wrapper or deterministic/1 assertions to catch unintended nondeterminism immediately.',
          topics: ['first-argument and JIT multi-argument indexing', 'spotting unwanted choice points (deterministic/1)', 'det/1 runtime determinism declarations', 'argument ordering for optimal indexing', 'reindexing cost on dynamic predicates'],
          snippet: {
            lang: 'prolog',
            code: ':- use_module(library(debug)).\n\nlookup_rate(Code, Rate) :-\n    det(rate_table(Code, Rate)).\n\nrate_table(usd, 1.0).\nrate_table(eur, 0.92).',
            caption: 'det/1 raises an error immediately if a supposedly deterministic predicate fails or leaves a choice point.',
          },
          practice:
            'Benchmark querying 100,000 ground facts by an indexed argument vs an unindexed compound sub-term using time/1, and wrap deterministic helpers with det/1.',
        },
        {
          id: 'tracing-byrd-box-and-profiling',
          title: 'Byrd 4-port tracer, time/1 inferences, and profile/1',
          summary:
            'Diagnose complex search behavior with SWI-Prolog\'s Byrd 4-port box model (Call, Exit, Redo, Fail) via trace/0, spy/1, or the graphical gtrace/0 debugger. Measure performance objectively with time(Goal) (which reports exact logical inferences, CPU time, and Lips—Logical Inferences Per Second) and statistical profiling via profile(Goal), which pinpoints which predicate dominates execution or creates excessive backtracking.',
          topics: ['Byrd 4-port model (Call, Exit, Redo, Fail)', 'trace/0, spy/1, leash/1, and gtrace/0', 'time/1 inferences and Lips measurement', 'profile/1 and show_profile/1 hot-spot analysis', 'optimizing goal order to prune search early'],
          practice:
            'Profile a slow backtracking puzzle solver with profile/1 and time/1, reorder two goals or tighten a constraint based on the report, and record the reduction in total inferences.',
        },
        {
          id: 'term-expansion-and-compile-time-dsls',
          title: 'Compile-time metaprogramming with term_expansion and goal_expansion',
          summary:
            'Prolog\'s own DCG notation is implemented via term_expansion/2—hooks invoked by the compiler as each clause is read, rewriting high-level domain rules into optimized Prolog clauses before execution starts. Use goal_expansion/2 to inline small wrappers or precompute regex/lookup tables at compile time. Always scope expansion rules to specific modules (never global user:term_expansion blindly) so unrelated files do not suffer surprising syntax rewrites.',
          topics: ['term_expansion/2 clause rewriting at load time', 'goal_expansion/2 call-site inlining', 'how DCGs compile via expand_term/2', 'scoping expansions safely per module', 'inspecting expanded code with listing/1'],
          snippet: {
            lang: 'prolog',
            code: 'user:goal_expansion(square(X, Y), Y is X * X).\n\n% Inspect compiled form in swipl with listing(hypot_sq/3):\nhypot_sq(A, B, C) :- square(A, A2), square(B, B2), C is A2 + B2.',
            caption: 'goal_expansion/2 inlines square/2 directly into arithmetic instructions at compile time.',
          },
          practice:
            'Write a module-scoped term_expansion/2 rule that compiles a concise state-transition DSL (`state(A) --event--> state(B).`) into indexed transition/3 facts and inspect them with listing/1.',
        },
        {
          id: 'http-services-threads-and-foreign-interface',
          title: 'Multi-threaded HTTP services, concurrency, and C/Rust FFI',
          summary:
            'SWI-Prolog ships a production-ready multi-threaded HTTP server (library(http/thread_httpd) and library(http/http_dispatch)) where each worker thread runs an isolated Prolog stack sharing read-only code and thread-safe message queues (thread_create/3, message_queue_create/2). When an application needs native libraries or tight numerical loops, bind C or Rust directly through the foreign language interface (SWI-Prolog.h, PL_register_foreign, and use_foreign_library/1).',
          topics: ['library(http/thread_httpd) and http_dispatch', 'JSON REST handlers via http_read_json_dict/2', 'multi-threading and message_queue_create/2', 'C/Rust foreign interface (SWI-Prolog.h)', 'bounding inference/time limits with call_with_time_limit/2'],
          practice:
            'Expose a CLP(FD) or graph solver over localhost using library(http/thread_httpd) with JSON input/output and call_with_time_limit/2 to guard against adversarial queries.',
        },
        {
          id: 'packaging-saved-states-and-portability',
          title: 'Standalone deployments (qsave_program), packs, and ISO/Scryer portability',
          summary:
            'Deploy standalone Prolog executables with qsave_program/2 (bundling compiled bytecode and dependencies into one binary), share libraries as SWI-Prolog packs (pack_install/1 with pack.pl), and write portable ISO Prolog (compatible with Scryer Prolog, Trealla, and SWI-Prolog) when targeting pure logic libraries. Enforce strict warnings (:- set_prolog_flag(warn_override_implicit_import, true)) and run plunit suites in CI before shipping.',
          topics: ['qsave_program/2 standalone binaries', 'SWI-Prolog pack.pl packaging', 'ISO Prolog portability across SWI and Scryer Prolog', 'call_with_inference_limit/3 DoS protection', 'automated CI with swipl -g run_tests -t halt'],
          practice:
            'Package a solver CLI into a standalone executable using qsave_program/2 with an initialization/2 entrypoint and verify automated test execution via swipl -g run_tests -t halt.',
        },
      ],
      checkpoint:
        'Deliver a profiled, deterministically indexed CLP(FD) or DCG engine exposed via a time-bounded SWI-Prolog HTTP or CLI binary packaged with qsave_program/2 and passing plunit suites.',
    },
  ],
  projects: [
    {
      id: 'prerequisite-dag-analyzer',
      title: 'Course prerequisite and build-dependency graph analyzer',
      level: 'foundation',
      pitch:
        'Model academic courses or build targets as directed Prolog facts and write recursive relations to compute transitive prerequisites, detect illegal dependency cycles via visited lists, and verify whether a proposed study schedule is valid. Query the graph forwards and backwards from swipl.',
      skills: ['facts and rules', 'cycle-safe recursion', 'unification'],
      milestones: [
        'Represent courses, prerequisites, and credits as clean ground facts',
        'Implement cycle-safe transitive prerequisite lookup and cycle reporting',
        'Validate proposed semester orderings and enumerate courses ready to take next',
      ],
    },
    {
      id: 'maze-route-backtracker',
      title: 'Cycle-safe maze and transit pathfinder',
      level: 'foundation',
      pitch:
        'Represent a multi-line transit network or grid maze as Prolog edge facts and enumerate all simple paths between any origin and destination while avoiding loops. Add transfer penalties and test multi-directional queries in swipl.',
      skills: ['backtracking search', 'list recursion', 'dif/2 constraints'],
      milestones: [
        'Build a cycle-free pathfinder threading a visited accumulator',
        'Extend edges with line names and compute line-transfer counts',
        'Verify empty, disconnected, and cyclic graph fixtures',
      ],
    },
    {
      id: 'symbolic-algebra-simplifier',
      title: 'Symbolic calculus differentiator and term simplifier',
      level: 'core',
      pitch:
        'Leverage Prolog\'s homoiconic compound terms to differentiate and algebraically simplify symbolic math expressions using pattern matching and operator declarations. Add plunit tests covering chain, product, and quotient rules.',
      skills: ['compound term unification', 'symbolic recursion', 'library(plunit)'],
      milestones: [
        'Implement derivative rules for polynomials, sums, products, and trig terms',
        'Write a fixed-point algebraic simplifier eliminating +0, *1, and *0',
        'Verify rules and edge cases with a library(plunit) test suite',
      ],
    },
    {
      id: 'relational-logic-grid-solver',
      title: 'Pure relational Zebra / logic-grid puzzle solver',
      level: 'core',
      pitch:
        'Encode classic logic-grid puzzles (such as Einstein\'s Zebra puzzle) as pure Prolog relations using structural unification, member/2, nextto/3, and sound dif/2 without a single red cut. Demonstrate how goal ordering affects inference counts under time/1.',
      skills: ['pure dif/2', 'structural unification', 'time/1 measurement'],
      milestones: [
        'Represent the puzzle table as a fixed-length list of compound house terms',
        'Express every clue declaratively using member/2, nextto/3, and dif/2',
        'Measure inference counts before and after ordering the most restrictive clues first',
      ],
    },
    {
      id: 'difference-list-bfs-planner',
      title: 'Difference-list BFS state-space puzzle planner',
      level: 'core',
      pitch:
        'Implement an O(1) FIFO queue using difference lists to drive a breadth-first shortest-move planner for river-crossing or water-jug puzzles. Return the exact minimal sequence of actions and verify uniqueness with setof/3 and plunit.',
      skills: ['difference lists', 'BFS state search', 'setof/3 and plunit'],
      milestones: [
        'Build an O(1) enqueue/dequeue difference-list queue module',
        'Implement generic BFS with a visited library(assoc) set to prevent revisiting states',
        'Solve two classic state-space puzzles and test minimal path length in plunit',
      ],
    },
    {
      id: 'clpfd-sudoku-and-nqueens',
      title: 'CLP(FD) Sudoku and shift-rostering constraint solver',
      level: 'advanced',
      pitch:
        'Build a high-speed 9x9 Sudoku and staff-shift rostering solver using library(clpfd) global constraints (all_distinct/1, transpose/2, global_cardinality/2) and tunable labeling([ff], Vars) strategies. Verify both unique solutions and infeasible conflict detection.',
      skills: ['library(clpfd)', 'all_distinct and labeling', 'declarative modeling'],
      milestones: [
        'Separate constraint modeling cleanly from the labeling/2 search phase',
        'Benchmark naive leftmost labeling vs ff (first-fail) on hard Sudoku/roster fixtures',
        'Add plunit tests proving infeasible inputs fail quickly without hanging',
      ],
    },
    {
      id: 'dcg-json-and-query-parser',
      title: 'Bidirectional JSON & filter-expression DCG parser',
      level: 'advanced',
      pitch:
        'Write a clean, left-recursion-free Definite Clause Grammar with library(dcg/basics) that parses JSON documents and filter expressions into Prolog AST terms and streams large files lazily via phrase_from_file/2. Include round-trip pretty-printing.',
      skills: ['DCGs and phrase/2', 'phrase_from_file/2', 'AST construction'],
      milestones: [
        'Parse strings, numbers, arrays, objects, and nested boolean filter queries with DCGs',
        'Stream large fixture files cleanly using library(pio) phrase_from_file/2',
        'Verify round-trip parse/generate and malformed-input rejection in plunit',
      ],
    },
    {
      id: 'tabled-call-graph-analyzer',
      title: 'Tabled static call-graph and dead-code analyzer',
      level: 'advanced',
      pitch:
        'Parse function call relationships into Prolog facts and use SLG tabling (:- table) with mode-directed min/max to compute reachability, recursive strongly connected components, shortest call chains, and unreachable dead code—even on heavily cyclic programs.',
      skills: [':- table SLG resolution', 'mode-directed tabling', 'static analysis'],
      milestones: [
        'Load call-graph facts and compute cyclic transitive reachability via :- table',
        'Compute shortest call-stack depth from entrypoints using mode-directed min tabling',
        'Identify dead functions and mutual-recursion cycles verified by plunit fixtures',
      ],
    },
    {
      id: 'explaining-meta-interpreter-dsl',
      title: 'Rule-engine meta-interpreter with proof trees and term_expansion',
      level: 'expert',
      pitch:
        'Create a readable business-rule DSL compiled into indexed Prolog clauses via module-scoped term_expansion/2, executed by a custom meta-interpreter supporting iterative deepening and human-readable "Why?" proof explanations. Audit performance and choice points with profile/1 and det/1.',
      skills: ['meta-interpreters', 'term_expansion/2', 'profile/1 and indexing'],
      milestones: [
        'Design a clean DSL syntax lowered at compile time via term_expansion/2',
        'Build a depth-bounded meta-interpreter emitting structured explanation trees',
        'Profile with profile/1, verify determinism with det/1, and document inference costs',
      ],
    },
    {
      id: 'http-clpfd-timetable-service',
      title: 'Time-bounded HTTP timetable optimizer packaged with qsave_program',
      level: 'expert',
      pitch:
        'Build a multi-threaded SWI-Prolog JSON HTTP service (library(http/thread_httpd)) that accepts classroom/exam scheduling constraints, solves them with library(clpfd) optimization under call_with_time_limit/2 protection, and ships as a standalone executable via qsave_program/2.',
      skills: ['library(http/thread_httpd)', 'CLP(FD) optimization', 'qsave_program/2'],
      milestones: [
        'Model rooms, instructors, and conflict-free time slots with CLP(FD) global constraints',
        'Expose a JSON POST /solve endpoint guarded by call_with_time_limit/2 and schema checks',
        'Package with qsave_program/2 and verify load, timeout, and infeasible responses in plunit',
      ],
      stretch: 'Add a second endpoint powered by library(clpb) for boolean feature-flag conflict checking.',
    },
  ],
  books: [
    {
      title: 'The Art of Prolog (2nd Edition)',
      author: 'Leon Sterling and Ehud Shapiro',
      kind: 'book',
      note: 'Definitive academic and practical text covering pure logic programming, meta-interpreters, DCGs, and search.',
    },
    {
      title: 'The Craft of Prolog',
      author: 'Richard A. O\'Keefe',
      kind: 'book',
      note: 'Masterclass in idiomatic Prolog style, indexing, determinism, difference lists, and avoiding red cuts.',
    },
    {
      title: 'Programming in Prolog (5th Edition)',
      author: 'William F. Clocksin and Christopher S. Mellish',
      kind: 'book',
      note: 'Classic clear introduction to unification, backtracking, lists, and symbolic problem solving.',
    },
    {
      title: 'Learn Prolog Now!',
      author: 'Patrick Blackburn, Johan Bos, and Kristina Striegnitz',
      kind: 'book',
      free: true,
      url: 'https://lpn.swi-prolog.org/',
      note: 'Friendly, exercise-rich online book taking beginners from facts and unification to DCGs and cuts.',
    },
  ],
  resources: [
    {
      title: 'SWI-Prolog Reference Manual',
      kind: 'docs',
      url: 'https://www.swi-prolog.org/pldoc/man?section=manual',
      free: true,
      note: 'Comprehensive official documentation for predicates, CLP(FD), tabling, plunit, HTTP, and C FFI.',
    },
    {
      title: 'The Power of Prolog',
      kind: 'course',
      url: 'https://www.metalevel.at/prolog',
      free: true,
      note: 'Modern relational Prolog guide by Markus Triska emphasizing purity, dif/2, CLP(FD), and DCGs.',
    },
    {
      title: 'Exercism Prolog track',
      kind: 'practice',
      url: 'https://exercism.org/tracks/prolog',
      free: true,
      note: 'Progressive logic-programming exercises tested automatically with plunit.',
    },
  ],
}

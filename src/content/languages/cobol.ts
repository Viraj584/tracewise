import type { Language } from '../schema'

export const language: Language = {
  id: 'cobol',
  name: 'COBOL',
  family: 'legacy',
  year: 1959,
  creators: 'CODASYL Short Range Committee (inspired by Grace Hopper\'s FLOW-MATIC)',
  paradigms: ['procedural', 'record-oriented', 'batch & transactional'],
  typing: 'static, fixed-width picture-based decimal',
  usedFor: [
    'core banking, payment clearing, and card settlement on IBM z/OS',
    'insurance policy administration and government payroll/tax engines',
    'high-throughput CICS online transactions and JCL overnight batch jobs',
    'mainframe modernization, DB2 integration, and hybrid-cloud API gateways',
  ],
  tagline: 'Process high-volume financial records with exact decimal arithmetic, copybook contracts, and z/OS CICS/JCL/DB2 rigor.',
  hello: {
    lang: 'cobol',
    code: '       IDENTIFICATION DIVISION.\n       PROGRAM-ID. HELLO-WORLD.\n       PROCEDURE DIVISION.\n           DISPLAY "Hello from COBOL"\n           STOP RUN.',
  },
  visual: 'data-pipeline',
  related: ['sql', 'ada', 'pascal', 'java', 'c'],
  stages: [
    {
      level: 'foundation',
      title: 'Divisions, PIC layouts, decimal arithmetic, and structured flow',
      goal: 'Compile and run GnuCOBOL programs using fixed-width record pictures, exact decimal arithmetic, level-88 conditions, and structured loops.',
      lessons: [
        {
          id: 'four-divisions-and-source-format',
          title: 'The four divisions, fixed columns vs free format, and GnuCOBOL',
          summary:
            'Every COBOL program is organized into four ordered divisions: IDENTIFICATION (program metadata), ENVIRONMENT (file-to-system bindings), DATA (explicit fixed-width memory layouts), and PROCEDURE (executable logic). Traditional IBM Enterprise COBOL uses fixed columns (1–6 sequence, 7 comment `*`/continuation `-`, 8–11 Area A for divisions/sections/paragraphs/01 levels, 12–72 Area B for statements), whereas GnuCOBOL (`cobc -x -free`) also supports free-format source on Linux/macOS. Respecting column boundaries prevents mysterious mainframe compile errors when porting code to z/OS.',
          topics: ['IDENTIFICATION, ENVIRONMENT, DATA, PROCEDURE divisions', 'fixed-format columns (Area A vs Area B, column 7)', 'GnuCOBOL toolchain (cobc -x -Wall -std=ibm)', 'free-format (-free) vs mainframe-compatible fixed format', 'explicit scope terminators (END-IF, END-PERFORM) vs periods'],
          snippet: {
            lang: 'cobol',
            code: '       IDENTIFICATION DIVISION.\n       PROGRAM-ID. LEDGER-BANNER.\n       DATA DIVISION.\n       WORKING-STORAGE SECTION.\n       01 WS-SYSTEM-NAME PIC X(20) VALUE "Z/OS SETTLEMENT".\n       PROCEDURE DIVISION.\n           DISPLAY "SYSTEM: " WS-SYSTEM-NAME\n           GOBACK.',
            caption: 'Fixed-format COBOL places divisions and 01 levels in Area A (col 8) and verbs in Area B (col 12).',
          },
          practice:
            'Install or invoke GnuCOBOL (cobc -x -Wall), compile the same program in both fixed-format (default) and -free mode, and intentionally misplace a verb in column 8 to observe the Area A diagnostic.',
        },
        {
          id: 'picture-clauses-and-decimal-scale',
          title: 'PICTURE clauses, implied decimals (V), and numeric editing',
          summary:
            'COBOL avoids IEEE binary floating-point drift (where 0.1 + 0.2 != 0.3) by declaring exact base-10 storage directly in PICTURE clauses: `PIC X(10)` reserves 10 alphanumeric bytes (left-justified, space-padded), `PIC S9(7)V99` reserves a signed 9-digit decimal with an implied decimal point `V` consuming zero bytes, and numeric-edited fields like `PIC $$$,$$9.99CR` format reports for humans. Never do arithmetic on a numeric-edited field—compute in a pure `PIC S9(...)V99` field first, then `MOVE` to the edited field solely for display.',
          topics: ['PIC X alphanumeric vs PIC 9 numeric vs PIC A', 'signed fields (S) and implied decimal point (V)', 'numeric-edited masks (Z, $, comma, ., CR, DB)', 'why financial code avoids binary float', 'MOVE truncation and space/zero padding rules'],
          snippet: {
            lang: 'cobol',
            code: '       01 WS-AMOUNT       PIC S9(7)V99 VALUE 12345.67.\n       01 WS-REPORT-AMT   PIC $$$,$$9.99-.\n       PROCEDURE DIVISION.\n           MOVE WS-AMOUNT TO WS-REPORT-AMT\n           DISPLAY "TOTAL: " WS-REPORT-AMT.',
            caption: 'Separate internal computation fields (S9(7)V99) from presentation-edited fields ($$$,$$9.99-).',
          },
          practice:
            'Declare positive and negative currency balances in PIC S9(6)V99, move them into edited masks using Z, $, and CR/DB, and test what happens when moving a 7-digit value into a 5-digit PIC 9(5) field.',
        },
        {
          id: 'group-items-levels-and-initialize',
          title: 'Record hierarchies, level numbers, and INITIALIZE pitfalls',
          summary:
            'COBOL data structures are flat contiguous byte buffers carved into trees using level numbers: `01` starts a record, `05`/`10`/`15` subdivide groups into elementary fields, and `FILLER` names padding or constant columns. A `MOVE` between two group items treats both as raw alphanumeric byte strings—ignoring numeric formatting! Use `INITIALIZE` to reset alphanumeric fields to SPACES and numeric fields to ZEROES cleanly, remembering that `INITIALIZE` skips `FILLER` and `REDEFINES` items unless explicitly handled.',
          topics: ['level numbers (01, 05..49, 77) and group hierarchy', 'FILLER fields for fixed-column layouts', 'group MOVE (alphanumeric) vs elementary MOVE', 'INITIALIZE behavior and SPACES / ZEROES figurative constants', 'VALUE clauses in WORKING-STORAGE vs LOCAL-STORAGE'],
          snippet: {
            lang: 'cobol',
            code: '       01 WS-TXN-RECORD.\n          05 WS-ACCT-NO   PIC X(10).\n          05 WS-TXN-DATE  PIC 9(8).\n          05 WS-TXN-AMT   PIC S9(7)V99.\n          05 FILLER       PIC X(5) VALUE SPACES.',
            caption: 'WS-TXN-RECORD occupies exactly 32 contiguous bytes matching a fixed-width file or message frame.',
          },
          practice:
            'Define a 64-byte customer address and account group record, populate it, call INITIALIZE, and demonstrate how moving an unformatted string into the 01 group differs from moving into elementary fields.',
        },
        {
          id: 'level-88-conditions-and-evaluate',
          title: 'Level-88 condition names and multi-branch EVALUATE',
          summary:
            'Level-88 entries attach readable domain names (and even `THRU` ranges or lists of codes) to parent field values so business rules read like English (`IF TXN-CREDIT` instead of `IF WS-CODE = "C" OR "R"`), and `SET EOF-REACHED TO TRUE` mutates the parent field safely. Pair level-88s with `EVALUATE` (COBOL\'s powerful generalized switch/decision-table construct supporting `EVALUATE TRUE` and `EVALUATE A ALSO B`) and always include `WHEN OTHER` to trap unexpected record types.',
          topics: ['88-level condition names with single, list, and THRU values', 'SET condition-name TO TRUE', 'EVALUATE variable vs EVALUATE TRUE', 'decision tables with EVALUATE ... ALSO', 'defensive WHEN OTHER branches'],
          snippet: {
            lang: 'cobol',
            code: '       01 WS-TXN-TYPE     PIC X.\n          88 TXN-DEPOSIT  VALUE "D".\n          88 TXN-WITHDRAW VALUE "W".\n          88 TXN-VALID    VALUE "D" "W" "T".\n       EVALUATE TRUE\n           WHEN TXN-DEPOSIT   ADD WS-AMT TO WS-BAL\n           WHEN TXN-WITHDRAW  SUBTRACT WS-AMT FROM WS-BAL\n           WHEN OTHER         DISPLAY "INVALID CODE: " WS-TXN-TYPE\n       END-EVALUATE',
            caption: '88-level conditions + EVALUATE TRUE make business rules self-documenting and centralized.',
          },
          practice:
            'Write a shipping-tier and discount decision table using 88-level ranges (THRU) and EVALUATE ... ALSO, verifying every cell plus an explicit WHEN OTHER rejection path.',
        },
        {
          id: 'exact-arithmetic-rounded-and-size-error',
          title: 'COMPUTE, ROUNDED, and ON SIZE ERROR overflow protection',
          summary:
            'COBOL silently truncates both high-order integer digits (overflow!) and low-order fractional digits unless you defend against them. Always add `ROUNDED` (including COBOL 2002/2014 `ROUNDED MODE IS NEAREST-EVEN` for banker\'s rounding where supported) and `ON SIZE ERROR` to `COMPUTE`, `ADD`, `SUBTRACT`, `MULTIPLY`, and `DIVIDE` statements so an overflowing balance or division by zero routes to an explicit error handler rather than corrupting a settlement file.',
          topics: ['COMPUTE vs ADD/SUBTRACT/MULTIPLY/DIVIDE', 'ROUNDED and banker\'s rounding modes', 'ON SIZE ERROR catching overflow and divide-by-zero', 'intermediate precision rules in COMPUTE', 'always closing verbs with END-COMPUTE'],
          snippet: {
            lang: 'cobol',
            code: '           COMPUTE WS-INTEREST ROUNDED =\n               WS-BALANCE * WS-RATE / 12\n               ON SIZE ERROR\n                   DISPLAY "OVERFLOW ON ACCT " WS-ACCT-NO\n                   SET ERR-OVERFLOW TO TRUE\n           END-COMPUTE',
            caption: 'ON SIZE ERROR prevents silent high-order digit truncation in financial calculations.',
          },
          practice:
            'Write a monthly compound-interest and tax calculator using COMPUTE ROUNDED and ON SIZE ERROR, deliberately triggering both a high-order overflow and a zero divisor to confirm both are caught.',
        },
        {
          id: 'perform-loops-and-paragraphs',
          title: 'Structured control flow: PERFORM, VARYING, and paragraphs',
          summary:
            'Modern structured COBOL eliminates spaghetti `GOTO` and `ALTER` statements using inline and out-of-line `PERFORM` loops: `PERFORM 2000-PROCESS-ROW UNTIL EOF-REACHED`, `PERFORM VARYING IDX FROM 1 BY 1 UNTIL IDX > 10`, and `WITH TEST AFTER`. Number paragraphs cleanly (`0000-MAIN`, `1000-INIT`, `2000-PROCESS`, `9000-FINALIZE`) and never fall through accidentally from one paragraph into another—use `GOBACK` cleanly at the end of `0000-MAIN`.',
          topics: ['inline PERFORM ... END-PERFORM vs out-of-line PERFORM', 'PERFORM UNTIL (TEST BEFORE vs TEST AFTER)', 'PERFORM VARYING ... FROM ... BY', 'numbered paragraph conventions (0000/1000/2000/9000)', 'avoiding GOTO and accidental paragraph fall-through'],
          practice:
            'Structure a multi-paragraph amortization schedule generator using PERFORM VARYING and explicit END-PERFORM scope terminators with zero GOTO statements.',
        },
      ],
      checkpoint:
        'Compile a fixed-format GnuCOBOL program with -Wall that parses mock transaction entries, classifies them with 88-levels and EVALUATE ALSO, computes fees with COMPUTE ROUNDED ON SIZE ERROR, and displays an edited ledger summary.',
    },
    {
      level: 'core',
      title: 'Sequential files, tables, strings, copybooks, and batch patterns',
      goal: 'Build real multi-file batch COBOL programs with FILE STATUS checking, OCCURS tables, COPY copybooks, CALL subprograms, and classic control-break and merge logic.',
      lessons: [
        {
          id: 'sequential-files-and-file-status',
          title: 'Sequential files, FD records, and mandatory FILE STATUS checks',
          summary:
            'Batch COBOL revolves around sequential files mapped in `ENVIRONMENT DIVISION` (`SELECT ... ASSIGN TO`) and described in `FILE SECTION` (`FD`). Always declare `FILE STATUS IS WS-FS` (a `PIC XX` field) and check it after every `OPEN`, `READ`, `WRITE`, and `CLOSE`—`"00"` is success, `"10"` is end-of-file, `"35"` is file not found, and anything else is an I/O failure requiring controlled abort. Use the priming-read pattern (`READ` once before `PERFORM UNTIL EOF`, and `READ` again at the bottom of the loop) so you never double-process the final record.',
          topics: ['SELECT ... ASSIGN TO and ORGANIZATION IS LINE SEQUENTIAL / SEQUENTIAL', 'FD record descriptions and RECORDING MODE F/V', 'FILE STATUS codes (00, 10, 22, 23, 35, 39)', 'priming-read loop pattern avoiding duplicate last row', 'READ ... INTO and WRITE ... FROM working storage'],
          snippet: {
            lang: 'cobol',
            code: '       SELECT TXN-FILE ASSIGN TO "TXNS.DAT"\n           ORGANIZATION IS LINE SEQUENTIAL\n           FILE STATUS IS WS-TXN-FS.\n       ...\n           READ TXN-FILE INTO WS-TXN-REC\n               AT END SET TXN-EOF TO TRUE\n           END-READ\n           IF WS-TXN-FS NOT = "00" AND WS-TXN-FS NOT = "10"\n               DISPLAY "READ ERROR: " WS-TXN-FS\n               MOVE 16 TO RETURN-CODE\n               GOBACK\n           END-IF',
            caption: 'Checking FILE STATUS on every I/O prevents silent truncation and returns a proper non-zero RETURN-CODE.',
          },
          practice:
            'Write a sequential file validator using priming reads and FILE STATUS checks that reads a header-detail-trailer file and verifies the trailer record count and hash total match the detail rows.',
        },
        {
          id: 'occurs-tables-and-binary-search',
          title: 'Tables with OCCURS, INDEXED BY, SEARCH, and SEARCH ALL',
          summary:
            'COBOL represents fixed and variable-length arrays with `OCCURS n TIMES` and `OCCURS 1 TO 100 TIMES DEPENDING ON WS-CNT` (ODO). Attach `INDEXED BY` and `ASCENDING KEY IS` to enable `SEARCH` (linear scan—always `SET IDX TO 1` first!) and `SEARCH ALL` (O(log n) binary search requiring pre-sorted data). Accessing an out-of-bounds subscript silently corrupts adjacent Working-Storage fields unless bounds checks (`-fcheck-all` / `SSRANGE` on z/OS) are enabled.',
          topics: ['OCCURS fixed tables and multi-dimensional tables', 'OCCURS DEPENDING ON (ODO) variable-length records', 'INDEXED BY and SET index manipulation', 'SEARCH (linear) vs SEARCH ALL (binary search)', 'bounds safety (SSRANGE on Enterprise COBOL, -fec=bound on GnuCOBOL)'],
          snippet: {
            lang: 'cobol',
            code: '       01 WS-RATE-TABLE.\n          05 WS-RATE-ENTRY OCCURS 50 TIMES\n             ASCENDING KEY IS WS-CCY-CODE\n             INDEXED BY RATE-IDX.\n             10 WS-CCY-CODE PIC X(3).\n             10 WS-FX-RATE  PIC 9(3)V9(6).\n       ...\n           SEARCH ALL WS-RATE-ENTRY\n               AT END SET RATE-NOT-FOUND TO TRUE\n               WHEN WS-CCY-CODE (RATE-IDX) = WS-LOOKUP-CCY\n                   MOVE WS-FX-RATE (RATE-IDX) TO WS-OUT-RATE\n           END-SEARCH',
            caption: 'SEARCH ALL performs fast binary lookup over sorted reference tables loaded once at job startup.',
          },
          practice:
            'Load a sorted currency exchange-rate file into an OCCURS table at startup, look up transaction currencies with SEARCH ALL, and handle unknown currency codes cleanly via AT END.',
        },
        {
          id: 'strings-inspect-unstring-and-refmod',
          title: 'STRING, UNSTRING, INSPECT, and reference modification',
          summary:
            'Fixed-width COBOL programs frequently ingest delimited feeds (CSV, SWIFT, pipe-delimited files) or sanitize text using `UNSTRING` (splitting on delimiters with `TALLYING` and `COUNT IN`), `STRING` (concatenating `DELIMITED BY SIZE` or `SPACES` with `WITH POINTER`), `INSPECT` (`TALLYING`, `REPLACING`, `CONVERTING` for case folding), and reference modification (`WS-LINE(WS-POS:WS-LEN)`). Always guard `WS-POS` and `WS-LEN` before reference modification—a zero or negative length causes an immediate runtime abend.',
          topics: ['UNSTRING ... DELIMITED BY ... INTO', 'STRING ... DELIMITED BY ... WITH POINTER', 'INSPECT TALLYING, REPLACING, and CONVERTING', 'reference modification VAR(start:length)', 'FUNCTION TRIM, UPPER-CASE, LENGTH, NUMVAL'],
          snippet: {
            lang: 'cobol',
            code: '           UNSTRING WS-CSV-LINE DELIMITED BY ","\n               INTO WS-ACCT-NO WS-CCY-CODE WS-AMT-TEXT\n               ON OVERFLOW DISPLAY "EXTRA COLUMNS IGNORED"\n           END-UNSTRING\n           COMPUTE WS-AMOUNT = FUNCTION NUMVAL (WS-AMT-TEXT)',
            caption: 'UNSTRING paired with intrinsic FUNCTION NUMVAL cleanly parses delimited text feeds into exact decimals.',
          },
          practice:
            'Parse a pipe-delimited ledger extract using UNSTRING, normalize merchant names with INSPECT CONVERTING and FUNCTION TRIM, and convert signed text amounts with FUNCTION NUMVAL.',
        },
        {
          id: 'copybooks-and-schema-contracts',
          title: 'COPY copybooks, COPY REPLACING, and shared record contracts',
          summary:
            'In enterprise COBOL shops, dozens of batch jobs and CICS online programs share identical binary record layouts through `COPY` members (copybooks)—the mainframe equivalent of shared schema headers. Use `COPY TXNREC REPLACING ==:TAG:== BY ==WS-==.` to instantiate the exact same layout twice with distinct prefixes (e.g., `IN-` and `OUT-`) without duplicating field definitions. Changing a field\'s length in a shared copybook shifts every downstream byte offset, so copybook changes require strict impact analysis and coordinated recompilation.',
          topics: ['COPY member inclusion (-I copybook path / SYSLIB)', 'COPY ... REPLACING pseudo-text substitution', 'shared record contracts across batch and CICS', 'record-length mismatch (FILE STATUS 39)', 'versioning copybooks safely'],
          snippet: {
            lang: 'cobol',
            code: '      * In copybook TXNREC.cpy:\n      * 01 :PFX:-TXN-REC.\n      *    05 :PFX:-ACCT PIC X(10).\n      *    05 :PFX:-AMT  PIC S9(7)V99.\n       COPY TXNREC REPLACING ==:PFX:== BY ==IN==.\n       COPY TXNREC REPLACING ==:PFX:== BY ==OUT==.',
            caption: 'COPY REPLACING reuses one authoritative record contract for both input and output buffers.',
          },
          practice:
            'Create a shared copybook with pseudo-text :PFX: placeholders and compile two separate programs (a generator and a validator) referencing the same copybook via cobc -I ./copybooks.',
        },
        {
          id: 'subprograms-call-linkage-and-goback',
          title: 'Modular subprograms: CALL, LINKAGE SECTION, and GOBACK',
          summary:
            'Decompose large COBOL systems into reusable subprograms invoked via `CALL "TAXCALC" USING BY CONTENT WS-INPUT BY REFERENCE WS-OUTPUT`—passing read-only inputs `BY CONTENT` so the callee cannot corrupt them, and outputs `BY REFERENCE`. The callee declares parameters in its `LINKAGE SECTION`, lists them in `PROCEDURE DIVISION USING ...`, and MUST exit with `GOBACK` (or `EXIT PROGRAM`), never `STOP RUN`, because `STOP RUN` terminates the entire run unit / job step immediately! Know the difference between static linking (`CALL "LITERAL"`) and dynamic loading (`CALL WS-PGM-NAME`).',
          topics: ['CALL ... USING BY REFERENCE / BY CONTENT / BY VALUE', 'LINKAGE SECTION and PROCEDURE DIVISION USING', 'GOBACK vs STOP RUN in called subprograms', 'static vs dynamic CALL resolution', 'RETURN-CODE special register propagation'],
          practice:
            'Split fee calculation into a separately compiled subprogram (cobc -m feecalc.cbl) called dynamically from a driver passing input BY CONTENT and result structure BY REFERENCE.',
        },
        {
          id: 'control-break-and-balanced-line-merge',
          title: 'Control-break reporting and the balanced-line master update',
          summary:
            'Two timeless batch algorithms power billions of nightly mainframe records in O(n) sequential I/O and O(1) RAM: multi-level control-break aggregation (detecting when a sorted key like Branch or Department changes, printing subtotals, and flushing the final group at EOF) and the balanced-line master-transaction match-merge (advancing whichever sorted input file has the lower key, using `HIGH-VALUES` as the EOF sentinel so the loop terminates cleanly without tangled boolean flags).',
          topics: ['single- and multi-level control-break logic', 'flushing the final group cleanly on EOF', 'balanced-line sequential master-transaction merge', 'HIGH-VALUES sentinel technique for EOF keys', 'handling inserts, updates, deletes, and unmatched keys'],
          practice:
            'Implement the classic balanced-line merge matching a sorted master account file against a sorted daily transaction file using HIGH-VALUES EOF sentinels, producing an updated master and an exception report.',
        },
      ],
      checkpoint:
        'Build a multi-program GnuCOBOL batch suite using shared COPY REPLACING copybooks, FILE STATUS checks, SEARCH ALL rate lookup, a dynamically called subprogram, and a balanced-line master-file update with reconciled control totals.',
    },
    {
      level: 'advanced',
      title: 'Binary storage, VSAM, z/OS JCL, DB2 embedded SQL, and CICS',
      goal: 'Master enterprise z/OS subsystems: packed decimal (COMP-3), VSAM indexed files, internal SORT/MERGE, JCL job streams, DB2 EXEC SQL cursors, and CICS online transactions.',
      lessons: [
        {
          id: 'comp-3-packed-binary-and-redefines',
          title: 'Storage formats: DISPLAY, COMP/BINARY, COMP-3 packed, and REDEFINES',
          summary:
            'Mainframe records optimize space and CPU with explicit `USAGE` clauses: `USAGE DISPLAY` (default zoned decimal, 1 byte per digit), `COMP` / `COMP-4` / `BINARY` (big-endian 2/4/8-byte binary integers, ideal for subscripts), and `COMP-3` (packed decimal: two decimal digits per byte plus a trailing sign nibble `0xC` positive, `0xD` negative, `0xF` unsigned—so `PIC S9(7)V99 COMP-3` fits in `ceil((9+1)/2) = 5` bytes and runs directly on IBM z/Architecture hardware decimal instructions!). Use `REDEFINES` to overlay alternate views of a buffer (e.g., Header vs Detail vs Trailer), validating the record-type tag first to prevent `S0C7` data exceptions.',
          topics: ['USAGE DISPLAY vs COMP/BINARY vs COMP-5', 'COMP-3 packed decimal nibble math ((n+1)/2 bytes)', 'sign nibbles (C=+, D=-, F=unsigned) and odd-digit rule', 'REDEFINES for multi-layout records (Header/Detail/Trailer)', 'SYNC alignment and inspecting hex dumps'],
          snippet: {
            lang: 'cobol',
            code: '       01 WS-PACKED-BAL   PIC S9(9)V99 COMP-3 VALUE -12345.67.\n      * 11 digits + 1 sign nibble = 12 nibbles = 6 bytes:\n      * Hex: 00 00 12 34 56 7D\n       01 WS-RAW-REC.\n          05 WS-REC-TAG   PIC X.\n          05 WS-BODY      PIC X(39).\n       01 WS-DETAIL-VIEW  REDEFINES WS-RAW-REC.\n          05 FILLER       PIC X.\n          05 WS-ACCT      PIC X(10).\n          05 WS-AMT       PIC S9(7)V99 COMP-3.',
            caption: 'Always declare an odd number of total digits in COMP-3 so the leading nibble is not wasted.',
          },
          practice:
            'Write a GnuCOBOL program that writes a mixed DISPLAY, COMP, and COMP-3 record to a binary file, inspect the exact output bytes with xxd/hexdump, and verify every nibble by hand.',
        },
        {
          id: 'vsam-indexed-files-and-keys',
          title: 'Indexed files and z/OS VSAM (KSDS, ESDS, RRDS)',
          summary:
            'On IBM z/OS, VSAM (Virtual Storage Access Method) provides high-speed indexed (`KSDS`, B-tree primary key + alternate indexes), entry-sequenced (`ESDS`), and relative-record (`RRDS`) datasets—mirrored locally in GnuCOBOL via `ORGANIZATION IS INDEXED` (backed by BDB/VBISAM/LMDB). Support both random key lookup (`ACCESS MODE IS DYNAMIC`, `READ ... KEY IS`) and range browsing (`START ... KEY >=`, then `READ ... NEXT`), checking `FILE STATUS` `"22"` (duplicate key) and `"23"` (record not found) on `WRITE`, `REWRITE`, and `DELETE`.',
          topics: ['VSAM KSDS, ESDS, and RRDS dataset types', 'ORGANIZATION IS INDEXED and ACCESS MODE IS DYNAMIC', 'RECORD KEY and ALTERNATE RECORD KEY WITH DUPLICATES', 'START, READ NEXT, REWRITE, and DELETE verbs', 'FILE STATUS 22 (duplicate) and 23 (not found)'],
          snippet: {
            lang: 'cobol',
            code: '       SELECT ACCT-VSAM ASSIGN TO "ACCTS.IDX"\n           ORGANIZATION IS INDEXED\n           ACCESS MODE IS DYNAMIC\n           RECORD KEY IS ACCT-ID\n           FILE STATUS IS WS-VSAM-FS.\n       ...\n           MOVE "0001042001" TO ACCT-ID\n           READ ACCT-VSAM KEY IS ACCT-ID\n               INVALID KEY DISPLAY "MISSING ACCT"\n           END-READ',
            caption: 'ACCESS MODE IS DYNAMIC lets one program perform both O(log n) keyed lookups and sequential key-range scans.',
          },
          practice:
            'Build an indexed account store in GnuCOBOL supporting insert, random lookup, range scan with START/READ NEXT, balance update with REWRITE, and clean handling of FILE STATUS 22 and 23.',
        },
        {
          id: 'internal-sort-and-merge',
          title: 'Internal SORT, MERGE, and INPUT/OUTPUT procedures',
          summary:
            'COBOL integrates external disk-backed sorting directly into the language via `SD` (Sort Description) entries and the `SORT` and `MERGE` verbs—which on z/OS delegate straight to high-speed DFSORT/SyncSort engines. Using `INPUT PROCEDURE` (`RELEASE`) and `OUTPUT PROCEDURE` (`RETURN`) lets you filter invalid records before sorting and compute control-break totals on the sorted stream in a single pass without writing intermediate scratch files to disk.',
          topics: ['SD sort-file description and work files', 'SORT ... ON ASCENDING/DESCENDING KEY', 'USING/GIVING vs INPUT PROCEDURE / OUTPUT PROCEDURE', 'RELEASE and RETURN sort-stream verbs', 'MERGE combining multiple pre-sorted datasets'],
          snippet: {
            lang: 'cobol',
            code: '           SORT SORT-WORK\n               ON ASCENDING KEY SR-BRANCH SR-ACCT\n               INPUT PROCEDURE IS 1100-FILTER-VALID\n               OUTPUT PROCEDURE IS 2100-SUMMARIZE-BRANCHES',
            caption: 'Streaming through INPUT/OUTPUT PROCEDURE avoids double-reading large datasets on disk.',
          },
          practice:
            'Sort an unsorted multi-branch transaction file by Branch and Account inside COBOL using SORT with an INPUT PROCEDURE that drops zero-amount rows and an OUTPUT PROCEDURE printing branch subtotals.',
        },
        {
          id: 'zos-jcl-and-batch-orchestration',
          title: 'z/OS JCL: JOB, EXEC, DD statements, GDGs, and return codes',
          summary:
            'In production mainframe environments, COBOL batch programs never hard-code file paths—JCL (Job Control Language) wires every logical `ASSIGN TO` DDNAME (`//INFILE DD DSN=PROD.TXN.DAILY(0),DISP=SHR`) to physical z/OS datasets, Generation Data Groups (GDGs for rolling daily versions `(0)`, `(+1)`, `(-1)`), tape/SMS storage classes, and conditional step execution (`COND=` or `IF RC <= 4 THEN`). Understanding `JOB`, `EXEC PGM=`, `DD`, `DISP=(NEW,CATLG,DELETE)`, `SYSOUT=*`, and utilities like `IDCAMS` and `DFSORT` is essential for operating real mainframe batch chains.',
          topics: ['JCL anatomy: //JOB, //EXEC PGM=, //DD statements', 'DISP=(status, normal-disp, abnormal-disp)', 'Generation Data Groups (GDGs: (0), (+1), (-1))', 'step condition testing (IF RC <= 4 / RETURN-CODE)', 'z/OS utilities (IDCAMS, DFSORT, IEBGENER) and PROCs'],
          snippet: {
            lang: 'cobol',
            code: '//* Example z/OS JCL invoking a COBOL settlement step:\n//* //SETTLE01 JOB (ACCT),\'NIGHTLY\',CLASS=A,MSGCLASS=X\n//* //STEP01   EXEC PGM=STLMT01\n//* //INFILE   DD DSN=BANK.TXN.DAILY(0),DISP=SHR\n//* //OUTFILE  DD DSN=BANK.LEDGER(+1),DISP=(NEW,CATLG,DELETE),\n//* //            DCB=(RECFM=FB,LRECL=120,BLKSIZE=0)\n//* //SYSOUT   DD SYSOUT=*',
            caption: 'JCL decouples COBOL DDNAMEs from physical dataset names, retention, and error recovery.',
          },
          practice:
            'Decouple a GnuCOBOL program from hard-coded filenames by assigning SELECT files to environment variables (DD_INFILE, DD_OUTFILE) and orchestrate a 3-step batch chain with a shell driver checking RETURN-CODE.',
        },
        {
          id: 'db2-embedded-sql-and-cursors',
          title: 'IBM DB2 embedded SQL: EXEC SQL, host variables, and cursors',
          summary:
            'Most modern z/OS COBOL applications read and update IBM DB2 relational tables using embedded `EXEC SQL ... END-EXEC` blocks precompiled into DBRMs and bound into DB2 Plans/Packages for static SQL execution speed and plan stability. Use `DCLGEN` to generate matching COBOL host-variable copybooks (`:DCL-ACCT-ID`), test `SQLCODE` (`0` ok, `+100` not found, `-803` duplicate, `-911` deadlock/timeout) after EVERY SQL statement, iterate multi-row queries via `DECLARE`/`OPEN`/`FETCH`/`CLOSE` cursors (`WITH HOLD` across batch commits), and check null-indicator variables (`PIC S9(4) COMP`) on nullable columns.',
          topics: ['EXEC SQL ... END-EXEC and DB2 precompile/BIND flow', 'DCLGEN host variables (:WS-VAR) and null indicators', 'SQLCA and SQLCODE checks (0, +100, -803, -811, -911)', 'cursors (DECLARE, OPEN, FETCH, CLOSE, WITH HOLD)', 'batch COMMIT frequency and lock contention'],
          snippet: {
            lang: 'cobol',
            code: '           EXEC SQL\n               SELECT BALANCE\n                 INTO :WS-BAL :WS-BAL-IND\n                 FROM ACCOUNTS\n                WHERE ACCT_ID = :WS-ACCT-ID\n           END-EXEC\n           EVALUATE SQLCODE\n               WHEN 0    CONTINUE\n               WHEN 100  SET ACCT-NOT-FOUND TO TRUE\n               WHEN OTHER PERFORM 9900-SQL-ABEND\n           END-EVALUATE',
            caption: 'Always inspect SQLCODE and null indicators (:WS-BAL-IND < 0 means SQL NULL) after every query.',
          },
          practice:
            'Write a COBOL module with embedded SQL patterns (or test locally with GnuCOBOL + ESQL/ocesql against SQLite/PostgreSQL), implementing cursor fetch, null-indicator checking, and SQLCODE error routing.',
        },
        {
          id: 'cics-online-transactions-and-pseudo-conv',
          title: 'CICS online transactions: pseudo-conversational design and channels',
          summary:
            'While JCL runs overnight batch, IBM CICS processes tens of thousands of sub-second online banking and airline transactions per second in COBOL via `EXEC CICS ... END-EXEC` APIs. Never hold a CICS task waiting for human think time—use pseudo-conversational architecture: send a screen/response, save minimal state in `DFHCOMMAREA` (or modern >32 KB `CHANNEL`/`CONTAINER` APIs), execute `EXEC CICS RETURN TRANSID(...)`, and end the task immediately so memory and threads stay free. Always pass `RESP(WS-RESP)` to handle `DFHRESP(NORMAL)` and `DFHRESP(NOTFND)` explicitly, and never use `STOP RUN` or file `OPEN`/`CLOSE` inside CICS.',
          topics: ['EXEC CICS command API and RESP(WS-RESP) error handling', 'pseudo-conversational pattern (RETURN TRANSID)', 'DFHCOMMAREA (EIBCALEN) vs modern CHANNEL / CONTAINER', 'BMS maps vs JSON/REST services via z/OS Connect', 'EXEC CICS SYNCPOINT, READ UPDATE, and forbidden batch verbs'],
          snippet: {
            lang: 'cobol',
            code: '           EXEC CICS READ\n               DATASET("ACCTFILE")\n               INTO(WS-ACCT-REC)\n               RIDFLD(WS-ACCT-KEY)\n               RESP(WS-RESP)\n           END-EXEC\n           IF WS-RESP NOT = DFHRESP(NORMAL)\n               PERFORM 8500-HANDLE-CICS-ERR\n           END-IF',
            caption: 'Explicit RESP(...) checks replace legacy HANDLE CONDITION jumps with structured error handling.',
          },
          practice:
            'Design a stateless/pseudo-conversational transaction handler in GnuCOBOL modeled on a CICS COMMAREA state machine (initial inquiry -> validate -> commit) that serializes state between invocations without retaining in-memory sessions.',
        },
      ],
      checkpoint:
        'Build an end-to-end GnuCOBOL system featuring COMP-3 binary records, an indexed VSAM-style account file, internal SORT with INPUT/OUTPUT procedures, environment-driven JCL-style step chaining, and a pseudo-conversational inquiry/update service.',
    },
    {
      level: 'expert',
      title: 'z/OS internals, S0C7 debugging, restartability, tuning, and modernization',
      goal: 'Diagnose EBCDIC/S0C7 abends, engineer crash-safe restartable batch jobs, tune IBM Enterprise COBOL and GnuCOBOL performance, and expose COBOL services over modern REST/JSON and CI pipelines.',
      lessons: [
        {
          id: 'ebcdic-abends-and-s0c7-forensics',
          title: 'EBCDIC vs ASCII, zoned overpunch, and S0C7 abend forensics',
          summary:
            'Two mainframe realities bite engineers moving between Linux and z/OS: z/OS uses EBCDIC (where lowercase < uppercase < digits, opposite ASCII—changing `SORT` order!), and uninitialized or misaligned numeric fields containing spaces (`0x40` in EBCDIC or `0x20` in ASCII) trigger the infamous `S0C7` (System Completion Code 0C7 Data Exception) abend when a decimal instruction executes. Prevent `S0C7` by validating untrusted inputs with `IF WS-FIELD IS NUMERIC` before arithmetic, never mixing ASCII/EBCDIC raw transfers on binary `COMP-3` fields (character translation corrupts packed nibbles!), and reading CEEDUMP / offset listings systematically.',
          topics: ['EBCDIC (CP037/CP1047) vs ASCII collating differences', 'why FTP/text translation destroys COMP-3 binary fields', 'S0C7 (data exception) and S0C4 (storage protection) forensics', 'defensive IS NUMERIC checks before arithmetic', 'signed zoned-decimal overpunch bytes'],
          practice:
            'Create a binary fixture containing valid and corrupted packed/zoned fields, inspect them in hex, write a COBOL validator detecting invalid numeric bytes via IS NUMERIC before arithmetic, and document the exact failure offsets.',
        },
        {
          id: 'checkpoint-restart-and-batch-idempotence',
          title: 'Crash-safe batch engineering: checkpoint/restart and reconciliation',
          summary:
            'When a 40-million-record nightly settlement job abends at 03:15 AM on record 32,000,000, re-running from record 1 risks double-posting payments or missing the morning SLA window. Production batch architecture pairs periodic commits (every N thousand rows) with a durable checkpoint record written atomically inside the SAME unit of work (`EXEC SQL COMMIT` / `SYNCPOINT`) storing the last processed key, sequence count, and running control totals, plus idempotent replay checks so restarting resumes seamlessly with identical final balances.',
          topics: ['atomic checkpoint-restart state tables', 'coordinating DB2 COMMIT frequency with checkpoint records', 'repositioning sequential input files on restart', 'control totals, hash totals, and automated trailer reconciliation', 'idempotence and proving uninterrupted == resumed output'],
          practice:
            'Add a crash-injection flag (--fail-at=500) and durable checkpoint file to a batch ledger processor, crash it mid-run, restart it, and prove the final output file is byte-for-byte identical to an uninterrupted run.',
        },
        {
          id: 'enterprise-cobol-and-gnucobol-tuning',
          title: 'Compiler internals and tuning (Enterprise COBOL & GnuCOBOL)',
          summary:
            'IBM Enterprise COBOL V6+ compiles COBOL down to IBM z16 hardware instructions including Decimal Floating Point and Vector Packed Decimal facilities, while GnuCOBOL compiles COBOL to C and then native machine code via GCC/Clang. Massive CPU wins come from avoiding `USAGE DISPLAY` arithmetic inside hot loops (convert to `COMP-3` or `COMP-5` binary subscripts), eliminating redundant `MOVE`s and `INITIALIZE`s inside inner loops, understanding z/OS compiler options (`OPT(2)`, `ARCH(14)`, `NUMPROC(PFD)`, `TRUNC(OPT)`), and benchmarking I/O buffering (`BUFNO` / block size).',
          topics: ['DISPLAY vs COMP-3 vs COMP-5 arithmetic cost', 'IBM Enterprise COBOL flags (OPT(2), ARCH, NUMPROC, TRUNC)', 'GnuCOBOL -O2 and inspecting generated C code (-C)', 'I/O blocking and buffering (BLKSIZE=0, BUFNO)', 'profiling batch CPU vs I/O wait'],
          practice:
            'Benchmark a 5-million-iteration accumulation loop in GnuCOBOL comparing USAGE DISPLAY vs COMP-3 vs COMP-5 under cobc -O2, and inspect the generated C code with cobc -C to see why speeds diverge.',
        },
        {
          id: 'modernization-json-rest-and-zos-connect',
          title: 'Modernization: JSON GENERATE/PARSE, XML, and z/OS Connect APIs',
          summary:
            'Modern enterprises rarely rewrite 40-year-old battle-tested COBOL core engines from scratch (rewrites routinely fail); instead they expose core CICS/IMS/batch logic cleanly as REST/OpenAPI microservices via IBM z/OS Connect Enterprise Edition, Kafka event streaming (CDC on DB2/VSAM), and native COBOL 2014/Enterprise COBOL `JSON GENERATE` and `JSON PARSE` statements. Know how to design clean copybook-to-JSON service boundaries, handle `COUNT IN` and `ON EXCEPTION`, and wrap legacy subprograms without leaking screen-scraping quirks.',
          topics: ['native JSON GENERATE and JSON PARSE statements', 'XML PARSE event-driven parsing', 'IBM z/OS Connect API wrapping over CICS/IMS', 'strangler-fig modernization and CDC event streaming', 'COBOL-to-C and COBOL-to-Java interoperability'],
          snippet: {
            lang: 'cobol',
            code: '           JSON GENERATE WS-JSON-BUF FROM WS-ACCT-SUMMARY\n               COUNT IN WS-JSON-LEN\n               ON EXCEPTION\n                   DISPLAY "JSON ERROR: " JSON-CODE\n           END-JSON',
            caption: 'Modern Enterprise COBOL and GnuCOBOL 3.2+ support native JSON GENERATE/PARSE straight from copybooks.',
          },
          practice:
            'Serialize a nested COBOL account summary record to JSON (using JSON GENERATE in GnuCOBOL 3.2+ or a clean builder subprogram) and round-trip parse a JSON request payload back into fixed-width fields.',
        },
        {
          id: 'automated-testing-zowe-and-mainframe-devops',
          title: 'Mainframe DevOps: cobolcheck, Zowe CLI, Git, and CI pipelines',
          summary:
            'Modern mainframe teams use Git, VS Code (IBM Z Open Editor / Broadcom Code4z), Zowe CLI to submit JCL and inspect spool output from CI pipelines, and automated unit-testing frameworks like `cobolcheck` (from the Open Mainframe Project) that mock file I/O, `CALL`s, and `EXEC` blocks so paragraph logic runs in milliseconds on every pull request. Testing dialects explicitly (`-std=ibm`, `-std=mf`, `-Wall`) catches subtle vendor extensions before code ever reaches z/OS.',
          topics: ['Open Mainframe Project Zowe CLI and VS Code extensions', 'unit testing COBOL paragraphs with cobolcheck', 'mocking file I/O, CALL, and EXEC SQL boundaries', 'dialect portability (-std=ibm, -std=mf, -std=cobol2014)', 'CI regression suites with golden binary fixtures'],
          practice:
            'Write an automated unit-test suite (using cobolcheck or a COBOL test-driver harness) that exercises boundary amounts, leap-year dates, and error branches of a core calculation subprogram in CI.',
        },
        {
          id: 'copybook-evolution-and-migration-harnesses',
          title: 'Safe copybook evolution, shadow runs, and binary migration',
          summary:
            'Migrating a record layout (e.g., expanding an 8-digit account number to 12 digits or changing an amount field from `S9(7)V99` to `S9(11)V99 COMP-3`) across a fleet of 500 programs requires disciplined engineering: dual-version copybooks, automated byte-conversion bridges, boundary-value fixture generators covering min/max/zero/negative packed values, and parallel shadow runs comparing legacy vs migrated outputs byte-for-byte before cutover.',
          topics: ['dual-version copybook migration strategy', 'record-bridge conversion jobs and rollback plans', 'boundary-value test data synthesis (min/max/negative/corrupt)', 'parallel shadow-run byte diffing and reconciliation', 'documenting EBCDIC/COMP-3 field specs for downstream teams'],
          practice:
            'Build a version-1 to version-2 copybook migration harness that converts a 10,000-record binary fixture with COMP-3 fields, verifies zero data loss on boundary values, and reconciles hash totals across both versions.',
        },
      ],
      checkpoint:
        'Deliver a GnuCOBOL settlement suite with COMP-3 binary copybooks, crash-safe checkpoint/restart verified by byte-for-byte replay, JSON API boundary output, performance comparison of DISPLAY vs COMP-3/COMP-5, and an automated regression test harness.',
    },
  ],
  projects: [
    {
      id: 'fixed-width-payroll-slip',
      title: 'Fixed-width payroll and tax receipt formatter',
      level: 'foundation',
      pitch:
        'Calculate gross pay, tiered tax brackets, and net pay using exact PIC S9(7)V99 decimal arithmetic, COMPUTE ROUNDED, and ON SIZE ERROR protection. Render an aligned fixed-column receipt using numeric-edited masks ($$$,$$9.99CR) and 88-level status labels.',
      skills: ['PIC S9V99 and edited masks', 'COMPUTE ROUNDED ON SIZE ERROR', '88-level conditions and EVALUATE'],
      milestones: [
        'Declare clean group layouts separating computation fields from edited print lines',
        'Implement tiered withholding rules with EVALUATE TRUE and 88-level ranges',
        'Test zero, negative adjustment, and overflow boundary cases cleanly',
      ],
    },
    {
      id: 'swift-style-record-validator',
      title: 'Header-detail-trailer financial file validator',
      level: 'foundation',
      pitch:
        'Read a sequential batch payment file containing header, detail, and trailer records distinguished by a 1-byte tag, checking FILE STATUS on every operation. Reconcile the trailer row count and sum-of-amounts hash total against detail records and return proper RETURN-CODE values.',
      skills: ['FILE STATUS and priming reads', 'REDEFINES multi-layout records', 'control total reconciliation'],
      milestones: [
        'Validate header date, detail numeric fields (IS NUMERIC), and trailer sequence',
        'Separate accepted rows from rejected rows into distinct output files with reason codes',
        'Exit with RETURN-CODE 0 on clean reconciliation and 8 or 16 on discrepancies',
      ],
    },
    {
      id: 'multi-level-control-break-ledger',
      title: 'Multi-level department & branch control-break report',
      level: 'core',
      pitch:
        'Process a sorted sales/expense file in O(1) RAM using classic two-level control-break logic (Region -> Branch) to print paginated reports with subtotals, grand totals, and page headers. Verify clean flushing of the final group and graceful handling of empty files.',
      skills: ['multi-level control breaks', 'formatted print lines', 'structured PERFORM paragraphs'],
      milestones: [
        'Detect major (Region) and minor (Branch) key changes and reset rolling accumulators',
        'Handle empty input files and single-record files without spurious totals',
        'Verify sum of branch subtotals equals region subtotals and grand total',
      ],
    },
    {
      id: 'fx-copybook-subprogram-suite',
      title: 'Multi-currency converter with COPY REPLACING and CALL subprograms',
      level: 'core',
      pitch:
        'Share one authoritative transaction copybook across a generator, an FX-lookup subprogram (using OCCURS + SEARCH ALL), and a settlement reporter via COPY REPLACING. Pass parameters BY CONTENT and BY REFERENCE across dynamically called modules.',
      skills: ['COPY REPLACING copybooks', 'CALL USING and LINKAGE SECTION', 'OCCURS and SEARCH ALL'],
      milestones: [
        'Load sorted FX rates into a table and query them in O(log n) with SEARCH ALL',
        'Compile conversion logic as a standalone subprogram exiting with GOBACK',
        'Verify unknown currency codes and rounding rules against hand-worked fixtures',
      ],
    },
    {
      id: 'balanced-line-master-update',
      title: 'Classic balanced-line master-transaction batch updater',
      level: 'core',
      pitch:
        'Implement the canonical mainframe sequential master-file update algorithm matching a sorted master account file against a sorted daily adds/changes/deletes stream using HIGH-VALUES EOF sentinels. Emit a new master generation, an audit trail, and an unmatched-key exception report.',
      skills: ['balanced-line merge algorithm', 'HIGH-VALUES EOF sentinels', 'audit and exception reporting'],
      milestones: [
        'Support multiple sequential transactions against the same master account key in one pass',
        'Reject duplicate adds, updates to missing accounts, and deletes of non-zero balances',
        'Reconcile old master + adds - deletes == new master counts automatically',
      ],
    },
    {
      id: 'vsam-indexed-account-ledger',
      title: 'VSAM-style indexed account ledger with alternate keys',
      level: 'advanced',
      pitch:
        'Build an indexed account store in GnuCOBOL (`ORGANIZATION IS INDEXED`, `ACCESS MODE IS DYNAMIC`) supporting random lookup by Account ID, range queries via START/READ NEXT, atomic balance updates with REWRITE, and duplicate-key / missing-key handling via FILE STATUS 22 and 23.',
      skills: ['ORGANIZATION IS INDEXED (VSAM KSDS)', 'START / READ NEXT / REWRITE', 'FILE STATUS 22 and 23 handling'],
      milestones: [
        'Create a loader job populating the indexed dataset from a sorted sequential feed',
        'Implement interactive/batch inquiry, range listing, credit/debit update, and account closure',
        'Test duplicate inserts, missing keys, and out-of-range START boundaries',
      ],
    },
    {
      id: 'internal-sort-risk-aggregator',
      title: 'Single-pass internal SORT fraud & exposure aggregator',
      level: 'advanced',
      pitch:
        'Ingest unsorted CSV card transactions, parse fields via UNSTRING and FUNCTION NUMVAL, filter and sort them in one pass using COBOL\'s internal SORT with INPUT PROCEDURE and OUTPUT PROCEDURE, and flag accounts exceeding daily exposure thresholds.',
      skills: ['SORT INPUT/OUTPUT PROCEDURE', 'UNSTRING and FUNCTION NUMVAL', 'RELEASE / RETURN streaming'],
      milestones: [
        'Drop malformed rows in the INPUT PROCEDURE before handing records to SORT via RELEASE',
        'Compute per-card daily totals and high-risk alerts in the OUTPUT PROCEDURE via RETURN',
        'Verify zero intermediate scratch files and reconciled counts across accepted/dropped rows',
      ],
    },
    {
      id: 'cics-style-pseudo-conv-gateway',
      title: 'Pseudo-conversational CICS-pattern inquiry & transfer engine',
      level: 'advanced',
      pitch:
        'Model IBM CICS pseudo-conversational transaction architecture locally: accept stateless request frames carrying a fixed-size COMMAREA token, perform indexed account lookups/updates with explicit RESP status codes, and return updated COMMAREA + JSON responses without holding in-memory sessions.',
      skills: ['pseudo-conversational COMMAREA pattern', 'JSON GENERATE/PARSE boundary', 'stateless transaction validation'],
      milestones: [
        'Define a shared COMMAREA copybook tracking conversation phase, account key, and status',
        'Enforce optimistic concurrency checks so stale inquiries cannot overwrite newer balances',
        'Serialize responses to JSON and run an automated multi-step conversation test suite',
      ],
    },
    {
      id: 'restartable-comp3-settlement-batch',
      title: 'Crash-safe restartable COMP-3 settlement engine with JCL-style orchestration',
      level: 'expert',
      pitch:
        'Engineer a production-grade binary settlement job reading and writing COMP-3 packed-decimal records with periodic durable checkpoints, crash injection, and automated restart recovery. Prove uninterrupted runs and crash-restarted runs produce byte-for-byte identical ledgers and reconciled hash totals.',
      skills: ['COMP-3 binary storage', 'atomic checkpoint/restart', 'JCL-style multi-step orchestration'],
      milestones: [
        'Specify exact COMP-3/COMP-5 copybooks and verify raw bytes with hex-dump assertions',
        'Persist durable checkpoint keys + running totals every N records and resume cleanly after simulated crashes',
        'Chain extract, sort, settle, and reconcile steps via a return-code-checked driver script',
      ],
      stretch: 'Add an EBCDIC (CP037) <-> ASCII fixture translator that preserves binary COMP-3 fields untouched.',
    },
    {
      id: 'copybook-migration-and-bench-harness',
      title: 'Copybook schema migration harness & arithmetic performance benchmark',
      level: 'expert',
      pitch:
        'Simulate a real mainframe modernization project migrating a binary COMP-3 record schema from v1 to v2 (widening account IDs and decimal precision) complete with boundary-value fixture synthesis, S0C7 corruption detection, shadow-run diffing, and a DISPLAY vs COMP-3 vs COMP-5 performance report.',
      skills: ['copybook versioning & shadow runs', 'IS NUMERIC S0C7 defense', 'DISPLAY vs COMP-3/COMP-5 profiling'],
      milestones: [
        'Generate synthetic v1 binary fixtures including min, max, negative, zero, and corrupted S0C7 cases',
        'Convert v1 -> v2 -> reconciled report while isolating bad rows without abending',
        'Benchmark 5M-row arithmetic throughput across DISPLAY, COMP-3, and COMP-5 and inspect cobc -C output',
      ],
    },
  ],
  books: [
    {
      title: 'Beginning COBOL for Programmers',
      author: 'Michael Coughlan',
      kind: 'book',
      note: 'Clear, modern introduction to structured COBOL, PIC layouts, sequential/indexed files, control breaks, and subprograms.',
    },
    {
      title: 'Murach\'s Mainframe COBOL',
      author: 'Mike Murach, Anne Prince, and Raul Menendez',
      kind: 'book',
      note: 'Practical industry staple written specifically for IBM z/OS shops covering VSAM, DB2, CICS, and batch idioms.',
    },
    {
      title: 'Murach\'s OS/390 and z/OS JCL',
      author: 'Doug Lowe and Raul Menendez',
      kind: 'book',
      note: 'Essential companion for understanding real mainframe job streams, DD statements, GDGs, and DFSORT/IDCAMS utilities.',
    },
  ],
  resources: [
    {
      title: 'GnuCOBOL Documentation & Programmer\'s Guide',
      kind: 'docs',
      url: 'https://gnucobol.sourceforge.io/',
      free: true,
      note: 'Official home and comprehensive manual for compiling and testing COBOL natively on Linux, macOS, and Windows.',
    },
    {
      title: 'Open Mainframe Project COBOL Programming Course',
      kind: 'course',
      url: 'https://openmainframeproject.github.io/cobol-programming-course/',
      free: true,
      note: 'Free hands-on course teaching modern COBOL with VS Code, Zowe CLI, and real z/OS workflows.',
    },
    {
      title: 'IBM Enterprise COBOL for z/OS Documentation',
      kind: 'docs',
      url: 'https://www.ibm.com/docs/en/cobol-zos',
      free: true,
      note: 'Authoritative IBM reference for z/OS COBOL language syntax, compiler optimization flags, DB2, and CICS integration.',
    },
    {
      title: 'Exercism COBOL Track',
      kind: 'practice',
      url: 'https://exercism.org/tracks/cobol',
      free: true,
      note: 'Structured practice problems run locally via GnuCOBOL.',
    },
  ],
}

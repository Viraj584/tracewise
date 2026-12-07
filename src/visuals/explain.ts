import type { VisualId } from '@/content/schema'

export interface VisualGuide {
  /** Plain-English explanation of what the diagram is demonstrating (zero assumed jargon). */
  whatItShows: string
  /** Why a student or engineer cares about this mechanism in real work. */
  whyItMatters: string
  /** Decodes the boxes, symbols, and abbreviations visible inside the SVG diagram. */
  legend: readonly (readonly [term: string, meaning: string])[]
}

/**
 * Beginner-friendly plain-English guides and box legends for all 55 explainer visuals.
 * Rendered inside VisualFrame so every diagram literally explains what it is doing.
 */
export const VISUAL_GUIDES: Record<VisualId, VisualGuide> = {
  // ── Languages & runtimes ───────────────────────────────────────────────────
  'compile-pipeline': {
    whatItShows:
      'Your computer cannot run human-readable code directly. This diagram follows one line of source code as a compiler breaks it into words, checks its grammar, simplifies it, and turns it into raw CPU instructions.',
    whyItMatters:
      'Explains why syntax errors happen before a program ever runs, and how compiler optimizations make code faster without you rewriting it.',
    legend: [
      ['Lexer / Tokens', 'Splits raw text into words like keywords, numbers, and symbols'],
      ['AST', 'Abstract Syntax Tree — the grammar structure of your code'],
      ['IR / Opt', 'Intermediate form where redundant work gets simplified'],
      ['Machine Code', 'Binary CPU instructions your processor actually executes'],
    ],
  },
  'memory-stack-heap': {
    whatItShows:
      'Running programs split RAM into two regions: the Stack (fast, automatic scratchpad for function calls) and the Heap (flexible pool for data that outlives a single function).',
    whyItMatters:
      'Prevents stack overflows, explains why pointers exist, and shows where memory leaks happen when heap memory is never freed.',
    legend: [
      ['Stack Frame', 'Local variables pushed when a function starts and popped when it returns'],
      ['SP / Pointer', 'Address marker tracking the current top of the stack or a heap block'],
      ['Heap', 'Manually or GC-managed memory for dynamically sized objects'],
    ],
  },
  'event-loop': {
    whatItShows:
      'JavaScript runs on a single thread, yet handles timers and network calls without freezing. Watch how synchronous code finishes on the Call Stack first, then Promises (microtasks) run before timers (macrotasks).',
    whyItMatters:
      'Explains why a resolved Promise prints before setTimeout(..., 0) and why heavy synchronous loops freeze browser UIs.',
    legend: [
      ['Call Stack', 'The function currently executing right now'],
      ['Microtasks', 'High-priority queue for Promise .then() / await callbacks'],
      ['Macrotasks', 'Timers (setTimeout), clicks, and I/O waiting for the next turn'],
    ],
  },
  'garbage-collector': {
    whatItShows:
      'Instead of asking you to free memory manually, a Garbage Collector starts from active variables ("roots"), marks every object still reachable, and sweeps away isolated leftover objects.',
    whyItMatters:
      'Explains why accidental global references leak memory and why GC cycles can cause brief latency pauses.',
    legend: [
      ['GC Roots', 'Currently live stack variables and globals'],
      ['Marked', 'Objects still reachable from a root — kept safe in RAM'],
      ['Swept', 'Unreachable island objects deleted to reclaim free memory'],
    ],
  },
  'ownership-borrow': {
    whatItShows:
      'Rust prevents memory bugs at compile time with three rules: every value has one owner, moving transfers ownership, and you can have many read-only borrows OR one exclusive mutable borrow.',
    whyItMatters:
      'Eliminates use-after-free bugs and data races without needing a garbage collector.',
    legend: [
      ['Owner', 'The single variable responsible for freeing the heap value'],
      ['&T (Shared)', 'Read-only borrow — many readers allowed at the same time'],
      ['&mut T', 'Exclusive write borrow — only one allowed so data cannot race'],
    ],
  },
  'concurrency-threads': {
    whatItShows:
      'When two CPU threads update the same counter at once without protection, updates get lost. A mutex lock forces threads to take turns in the critical section so the final count is exact.',
    whyItMatters:
      'Race conditions are among the hardest production bugs because they only fail under specific timing.',
    legend: [
      ['Core / Thread', 'Independent execution stream running at the same time'],
      ['Mutex Lock', 'Single-key gate: only one thread can hold it at a time'],
      ['Shared Counter', 'Memory location both threads want to read and increment'],
    ],
  },
  'vm-bytecode': {
    whatItShows:
      'Languages like Python, Java, and Lua compile to compact instructions ("bytecode") run by a virtual machine. Watch the instruction pointer push numbers onto an operand stack, add them, and store the result.',
    whyItMatters:
      'Shows why bytecode runs on any OS with a VM and how interpreters actually evaluate expressions step by step.',
    legend: [
      ['IP / PC', 'Instruction Pointer — which bytecode step runs next'],
      ['OpCode', 'Short instruction like PUSH, ADD, or STORE'],
      ['Eval Stack', 'Scratch stack where operands wait to be combined'],
    ],
  },
  'type-checker': {
    whatItShows:
      'Before your program runs, a static type checker walks the expression tree from bottom to top, verifies that types match (catching string + number mistakes), and confirms the expression is safe.',
    whyItMatters:
      'Catches entire classes of runtime crashes at edit time and powers safe refactoring in large codebases.',
    legend: [
      ['Leaf Types', 'Known types of literals and variables (int, str, bool)'],
      ['Mismatch', 'Error caught before execution when two incompatible types meet'],
      ['Unified Type', 'Verified result type once every branch agrees'],
    ],
  },
  'recursion-stack': {
    whatItShows:
      'Each recursive call pauses the current function and stacks a fresh copy on top until hitting the base case—then answers unwind back down the stack one return at a time.',
    whyItMatters:
      'Makes recursive algorithms intuitive and explains why missing a base case causes a stack overflow.',
    legend: [
      ['Push Frame', 'New recursive call saved with its own local argument n'],
      ['Base Case', 'Stopping condition (e.g. n = 0 or 1) that starts returning'],
      ['Unwind', 'Return values multiply/combine back down to the original caller'],
    ],
  },
  'functional-pipeline': {
    whatItShows:
      'Data flows left-to-right through pure stages: filter removes unwanted items, map transforms each surviving item, and reduce combines everything into one final answer—without mutating the original list.',
    whyItMatters:
      'Eliminates off-by-one loop bugs and makes data transformations easy to test, compose, and parallelize.',
    legend: [
      ['filter()', 'Keeps only elements that pass a true/false test'],
      ['map()', 'Transforms every kept element one-for-one into a new value'],
      ['reduce()', 'Folds all items down into a single summary value (sum, object, etc.)'],
    ],
  },

  // ── Linux & Git ────────────────────────────────────────────────────────────
  'linux-boot': {
    whatItShows:
      'Follows what happens from the instant you press the power button: motherboard firmware checks hardware, GRUB picks the OS, the Linux kernel mounts a mini RAM disk, and systemd launches your login screen.',
    whyItMatters:
      'When a Linux machine refuses to boot, knowing which stage stopped immediately tells you whether to fix UEFI, GRUB, the kernel, or a systemd unit.',
    legend: [
      ['UEFI / BIOS', 'Motherboard firmware that initializes RAM and finds the boot disk'],
      ['GRUB', 'Bootloader menu that loads the Linux kernel into memory'],
      ['initramfs', 'Tiny temporary filesystem with drivers needed to mount your real disk'],
      ['systemd (PID 1)', 'First user program that starts networking, audio, and login'],
    ],
  },
  'filesystem-tree': {
    whatItShows:
      'When you open a file like /home/dev/app, Linux walks folder names starting at "/" to find a numeric ID card (an inode), then follows that inode’s pointers to the actual 4 KB data chunks on your drive.',
    whyItMatters:
      'Explains why Linux has one tree instead of C:/D: drives, why moving a huge file is instant, and how symbolic links work.',
    legend: [
      ['/ (Root)', 'Top-level folder that holds every file and mounted drive in Linux'],
      ['INODE #4821', 'File ID card storing permissions, owner, size & where the data lives'],
      ['b12 / b13', 'Actual 4 KiB blocks of raw file bytes stored on your disk'],
      ['sh @ symlink', 'Shortcut pointing to another path (/bin/dash)'],
    ],
  },
  'process-scheduler': {
    whatItShows:
      'A single CPU core can only run one program at a microsecond, so the OS gives each ready process a quick time slice, parks programs waiting on disk/network I/O, and rotates the next ready task onto the CPU.',
    whyItMatters:
      'Explains multitasking, why I/O-bound programs sit idle without wasting CPU, and what context switching costs.',
    legend: [
      ['Ready Queue', 'Programs ready to run and waiting for their next CPU turn'],
      ['Running (CPU)', 'The single task actively executing instructions right now'],
      ['Blocked / I/O', 'Paused until a disk read or network packet arrives'],
    ],
  },
  'shell-pipes': {
    whatItShows:
      'When you connect commands with "|", the Linux kernel creates a fast in-memory conveyor belt (a pipe buffer): the left command streams output directly into the right command’s input at the same time.',
    whyItMatters:
      'Lets you process multi-gigabyte log files in seconds without creating temporary files on disk.',
    legend: [
      ['stdout (fd 1)', 'Output stream leaving a command'],
      ['stdin (fd 0)', 'Input stream entering the next command'],
      ['Kernel Buffer', 'In-RAM ring buffer syncing fast producers with slower consumers'],
    ],
  },
  'permissions-bits': {
    whatItShows:
      'Every Linux file has 9 permission switches grouped into 3 sets (Owner, Group, Others). Each set adds up 4 (read) + 2 (write) + 1 (execute) to form numbers like 755 or 644.',
    whyItMatters:
      'Demystifies chmod 755 / 600 and prevents both "Permission denied" headaches and accidental world-writable security holes.',
    legend: [
      ['r (4)', 'Read — view file contents or list a directory'],
      ['w (2)', 'Write — edit file or create/delete files inside a folder'],
      ['x (1)', 'Execute — run as a program or enter (cd into) a folder'],
      ['u / g / o', 'User (owner), Group members, and all Other accounts'],
    ],
  },
  'git-graph': {
    whatItShows:
      'Git history is a chain of snapshots (commits) where each commit points back to its parent. Branches are lightweight movable labels—making branching, merging, and rebasing fast and local.',
    whyItMatters:
      'Once you picture branches as movable sticky notes on a commit graph, Git stops feeling mysterious.',
    legend: [
      ['Commit Node', 'Immutable snapshot of your project at one point in time'],
      ['main / feat', 'Movable branch labels pointing to the newest commit on that line'],
      ['Merge / Rebase', 'Joining two lines of history together or replaying commits cleanly'],
    ],
  },
  'git-three-trees': {
    whatItShows:
      'Git separates saving work into three areas: your Working Tree (files you edit), the Staging Index (what you select with git add), and the Repository (permanent commits created by git commit).',
    whyItMatters:
      'Explains why editing a file does not automatically commit it, and lets you craft clean commits containing only related changes.',
    legend: [
      ['Working Tree', 'Your normal folders and edited files on disk'],
      ['Staging (Index)', 'Draft box holding exact changes prepared for the next commit'],
      ['Repository (.git)', 'Permanent, versioned commit history stored safely'],
    ],
  },
  'git-rebase': {
    whatItShows:
      'When main moves ahead while you work on a feature branch, git rebase lifts your feature commits off the old base and replays them one by one on top of the latest main commit.',
    whyItMatters:
      'Keeps project history linear and easy to bisect—and shows why you should never rebase commits already pushed to a shared branch.',
    legend: [
      ['Old Base', 'Where your feature branch originally split off'],
      ['Patch Replay', 'Each commit re-applied onto the newest main tip with a fresh hash'],
      ['Linear History', 'Clean straight timeline without extra merge commits'],
    ],
  },

  // ── Web & backend ──────────────────────────────────────────────────────────
  'dom-render': {
    whatItShows:
      'Shows the exact pipeline a browser runs to turn HTML & CSS text into pixels on your monitor: parse HTML into DOM, parse CSS into CSSOM, combine them, calculate box positions (Layout), paint layers, and composite.',
    whyItMatters:
      'Explains why animating CSS transform/opacity stays 60 FPS while animating width/top causes slow layout jank.',
    legend: [
      ['DOM / CSSOM', 'Tree models of your HTML elements and CSS rules'],
      ['Layout', 'Calculating exact pixel width, height, and x/y coordinates'],
      ['Paint & Composite', 'Drawing colors/text and merging GPU layers onto screen'],
    ],
  },
  'http-lifecycle': {
    whatItShows:
      'Follows what happens when your browser requests a webpage: DNS translates the domain name into an IP address, TCP opens a reliable connection, your browser sends GET, and the server replies 200 OK with data.',
    whyItMatters:
      'Lets you pinpoint whether a slow API call is stuck in DNS lookup, connection setup, server compute, or download time.',
    legend: [
      ['DNS', 'Internet phonebook converting example.com → IP address'],
      ['TCP Handshake', '3-step SYN / SYN-ACK / ACK greeting to open a reliable stream'],
      ['GET → 200 OK', 'HTTP request method and server status code + response payload'],
    ],
  },
  'rest-vs-graphql': {
    whatItShows:
      'Compares fetching a user profile plus posts with REST (multiple fixed endpoints that may return extra fields) versus GraphQL (one query asking for the exact fields the screen needs).',
    whyItMatters:
      'Helps you choose simple cacheable REST endpoints vs. flexible GraphQL schemas based on real client needs.',
    legend: [
      ['REST Endpoints', 'Separate URLs per resource (/users/1, /posts) with fixed shapes'],
      ['Over-fetching', 'Receiving extra JSON fields the UI throws away'],
      ['GraphQL Query', 'Single request describing the exact nested fields to return'],
    ],
  },
  'database-btree': {
    whatItShows:
      'Instead of scanning millions of database rows one by one, a B-Tree index stores sorted keys in balanced pages so the database jumps straight to the matching record in just 3–4 page reads.',
    whyItMatters:
      'Explains why adding the right index turns a 4-second SQL query into a 2-millisecond lookup.',
    legend: [
      ['Root / Internal Page', 'Sorted signpost keys directing the search left, middle, or right'],
      ['Leaf Page', 'Bottom sorted keys pointing directly to table rows on disk'],
      ['Page Split', 'How the tree stays balanced automatically as new rows arrive'],
    ],
  },
  'sql-join': {
    whatItShows:
      'Shows how a database actually executes an INNER JOIN fast: it hashes keys from the smaller table into buckets in memory, then probes each row of the larger table to emit matching pairs.',
    whyItMatters:
      'Shows why join order, indexes, and memory limits dramatically affect SQL query speed.',
    legend: [
      ['Build Side', 'Smaller table loaded into an in-memory hash map by join key'],
      ['Probe Side', 'Second table scanned row-by-row looking up matching buckets'],
      ['Matched Row', 'Combined output emitted whenever keys match'],
    ],
  },
  'cache-layers': {
    whatItShows:
      'Web apps put fast caches in front of slow databases: first check the Browser cache, then a nearby CDN edge, then Redis in RAM—only hitting the origin database on a miss, then saving the answer for next time.',
    whyItMatters:
      'Caching cuts latency from 200ms to <10ms and protects databases from traffic spikes.',
    legend: [
      ['Cache Hit', 'Answer found immediately without touching the slow origin'],
      ['Cache Miss', 'Not cached yet — request falls through to the next layer'],
      ['TTL / Warm', 'Saved answer reused by future visitors until it expires'],
    ],
  },
  'load-balancer': {
    whatItShows:
      'A Load Balancer sits in front of multiple backend servers, spreading incoming requests evenly and running health checks so if one server crashes, traffic automatically reroutes to healthy nodes.',
    whyItMatters:
      'Core building block for zero-downtime deployments and handling traffic beyond one machine.',
    legend: [
      ['L7 Load Balancer', 'Smart traffic router inspecting HTTP requests'],
      ['Health Check', 'Periodic ping verifying each backend server is still alive'],
      ['Failover', 'Instant rerouting away from an unhealthy server'],
    ],
  },
  'message-queue': {
    whatItShows:
      'Instead of making a user wait while a slow job (like sending email or resizing video) finishes, the API drops a job into a durable queue and responds instantly while background workers process and acknowledge jobs.',
    whyItMatters:
      'Absorbs sudden traffic bursts without crashing servers and lets failed jobs retry safely.',
    legend: [
      ['Producer', 'Web server pushing work items into the queue'],
      ['Broker Queue', 'Durable buffer holding jobs in order until workers are free'],
      ['Worker + ACK', 'Background consumer that confirms completion only after success'],
    ],
  },

  // ── Data & AI ──────────────────────────────────────────────────────────────
  'neural-net': {
    whatItShows:
      'A neural network learns in two passes: Forward pass multiplies inputs by weights to make a prediction and measure error; Backward pass (backprop) sends blame backward to nudge every weight in the right direction.',
    whyItMatters:
      'Every deep learning model—from image classifiers to LLMs—trains using this exact forward/backward loop.',
    legend: [
      ['Forward Pass', 'Inputs flow left-to-right through weighted connections to predict'],
      ['Loss', 'Score measuring how far off the prediction was from the true answer'],
      ['Backprop', 'Gradients flow right-to-left updating weights to reduce future error'],
    ],
  },
  'gradient-descent': {
    whatItShows:
      'Imagine standing blindfolded on a foggy hill trying to reach the lowest valley. At each step, gradient descent measures the slope under your feet and takes a downhill step (scaled by the learning rate) until flat.',
    whyItMatters:
      'Explains learning rates: too tiny takes forever, too big overshoots the valley and diverges.',
    legend: [
      ['Loss Curve', 'Error height for each possible parameter value'],
      ['Gradient (Slope)', 'Direction pointing uphill — we step the opposite way'],
      ['Minimum', 'Bottom of the valley where model error is lowest'],
    ],
  },
  'data-pipeline': {
    whatItShows:
      'Raw real-world data is messy. An ETL pipeline Extracts records from sources, Transforms them (dropping broken rows and standardizing formats), and Loads clean tables into an analytics warehouse.',
    whyItMatters:
      'Clean, validated pipelines stop bad upstream data from silently corrupting dashboards and ML models.',
    legend: [
      ['Extract', 'Pulling raw events from APIs, files, or app databases'],
      ['Filter / Clean', 'Rejecting malformed records and normalizing types/timestamps'],
      ['Warehouse', 'Structured analytical storage ready for SQL and ML'],
    ],
  },
  clustering: {
    whatItShows:
      'K-means finds natural groups in unlabeled data by repeating two simple steps: assign every dot to its closest center point (centroid), then move each centroid to the average position of its assigned dots.',
    whyItMatters:
      'Classic unsupervised learning technique for customer segmentation, anomaly grouping, and color compression.',
    legend: [
      ['Data Points', 'Unlabeled observations plotted by their features'],
      ['Centroid', 'Current center point representing a cluster'],
      ['Convergence', 'Point where assignments stop changing and groups stabilize'],
    ],
  },
  attention: {
    whatItShows:
      'Self-attention lets a language model figure out which earlier words matter to the current word—for example, linking the pronoun "it" strongly back to "animal" instead of "street" using weighted scores.',
    whyItMatters:
      'Self-attention is the breakthrough mechanism powering every modern Transformer and LLM.',
    legend: [
      ['Query / Key', 'Vectors compared via dot product to measure word relevance'],
      ['Softmax Weight', 'Percentages (summing to 100%) showing how much to focus on each word'],
      ['Value', 'Information blended together using those attention weights'],
    ],
  },

  // ── Security & networks ────────────────────────────────────────────────────
  'tls-handshake': {
    whatItShows:
      'Before sending passwords or private data over HTTPS, your browser and server agree on a shared secret key in public (using Diffie-Hellman), verify the server’s signed certificate, and switch to encrypted traffic.',
    whyItMatters:
      'Explains the padlock icon in your browser, certificate errors, and why eavesdroppers on public Wi-Fi cannot read HTTPS.',
    legend: [
      ['Key Share', 'Public math halves used to derive an identical private session key'],
      ['Certificate', 'Cryptographic ID signed by a trusted CA proving the server’s identity'],
      ['Encrypted Channel', 'All HTTP data scrambled with symmetric AES/ChaCha20 keys'],
    ],
  },
  'packet-journey': {
    whatItShows:
      'Like putting a letter inside nested envelopes, sending data across the internet wraps your payload in TCP (port), IP (destination address), and Ethernet (local hop) headers—routers read only the outer layers until arrival.',
    whyItMatters:
      'Makes the OSI/TCP-IP stack concrete and helps you read Wireshark captures and traceroute output.',
    legend: [
      ['Payload', 'Your actual application data (HTTP, SSH, etc.)'],
      ['TCP / IP Headers', 'Port numbers for the app + IP addresses for internet routing'],
      ['Ethernet Frame', 'Local link envelope swapped at every router hop'],
    ],
  },
  'hash-function': {
    whatItShows:
      'A cryptographic hash (like SHA-256) scrambles any input into a fixed-length fingerprint. Changing even ONE single character completely changes ~50% of the output bits ("avalanche effect").',
    whyItMatters:
      'Powers Git commit IDs, password storage, file checksums, and tamper detection.',
    legend: [
      ['Input Message', 'Any text or file — even changing 1 bit triggers a cascade'],
      ['Mixing Rounds', 'Non-linear bit operations spreading changes everywhere'],
      ['Digest', 'Fixed-size hex fingerprint impossible to reverse back to input'],
    ],
  },
  'attack-chain': {
    whatItShows:
      'Real intrusions happen in stages (probing → initial foothold → lateral movement → data theft). Defense-in-depth puts sensors and isolation walls at every stage so one mistake never becomes a full breach.',
    whyItMatters:
      'Teaches defenders to focus on detection, least privilege, and network segmentation instead of relying on one firewall.',
    legend: [
      ['Recon / Probe', 'Attacker scanning exposed ports or testing weak credentials'],
      ['Telemetry Alert', 'Logs/IDS spotting abnormal lateral movement inside the network'],
      ['Isolation', 'Cutting off the compromised host before data leaves'],
    ],
  },
  'firewall-rules': {
    whatItShows:
      'A firewall inspects every arriving packet against an ordered rule list from top to bottom—the FIRST matching rule wins (Allow or Drop), and anything unmatched hits the final "Default Deny" safety net.',
    whyItMatters:
      'Rule order bugs are the #1 firewall mistake (putting a broad rule above a specific block hides the block).',
    legend: [
      ['Match Criteria', 'Source IP, destination port (e.g. 443 HTTPS, 22 SSH), and protocol'],
      ['First-Match Wins', 'Evaluation stops the moment a rule matches the packet'],
      ['Default Deny', 'Final catch-all rule dropping all unexpected traffic'],
    ],
  },

  // ── DevOps & cloud ─────────────────────────────────────────────────────────
  'container-layers': {
    whatItShows:
      'Docker images are stacks of read-only layers (OS base → runtime → your app). Multiple containers share those read-only layers in RAM and disk, each getting a thin writable top layer via Copy-on-Write.',
    whyItMatters:
      'Explains why containers start in milliseconds and why putting dependencies BEFORE your app code in a Dockerfile makes builds 10x faster.',
    legend: [
      ['Read-Only Layers', 'Cached immutable filesystem layers shared across containers'],
      ['Writable Layer', 'Thin per-container scratch layer discarded when the container stops'],
      ['Copy-on-Write', 'Files are only copied upward if a container modifies them'],
    ],
  },
  'ci-pipeline': {
    whatItShows:
      'Every Git push triggers an automated factory line: compile the code, run linting and automated tests in parallel, package a verified artifact, and deploy only if every quality gate passes.',
    whyItMatters:
      'Catches broken builds in minutes and removes risky manual "works on my machine" deployments.',
    legend: [
      ['Trigger (Commit)', 'Git push or pull request kicking off the workflow'],
      ['Parallel Gates', 'Lint, unit tests, and security scans running at the same time'],
      ['Artifact → Deploy', 'Verified build promoted cleanly to staging/production'],
    ],
  },
  'kubernetes-pods': {
    whatItShows:
      'Kubernetes continuously compares your desired state ("keep 3 replicas running") against reality. If one Pod crashes, the control plane notices immediately, schedules a fresh Pod, and updates the Service router.',
    whyItMatters:
      'Explains self-healing infrastructure and why Kubernetes treats Pods as disposable rather than permanent servers.',
    legend: [
      ['Control Plane', 'Brain watching desired replica count vs. actual running Pods'],
      ['Pod', 'Smallest deployable unit wrapping your running container(s)'],
      ['Service Endpoint', 'Stable virtual IP routing traffic only to healthy Pods'],
    ],
  },
  'cloud-regions': {
    whatItShows:
      'Cloud apps run across multiple isolated data centers (Availability Zones) and edge locations. GeoDNS directs users to the closest healthy zone and shifts traffic seamlessly if one zone loses power.',
    whyItMatters:
      'Core architecture pattern for low global latency and surviving single-datacenter outages.',
    legend: [
      ['Edge PoP / GeoDNS', 'Routes each user to the geographically closest healthy region'],
      ['AZ (Availability Zone)', 'Physically separate data center with independent power & network'],
      ['Failover', 'Automatic traffic shift away from a degraded zone'],
    ],
  },

  // ── Hardware & architecture ────────────────────────────────────────────────
  'logic-gates': {
    whatItShows:
      'Every computer decision reduces to simple electronic switches taking 0 (LOW) and 1 (HIGH) inputs. Watch how AND, OR, XOR, and NOT gates react as inputs A and B cycle through 00, 01, 10, and 11.',
    whyItMatters:
      'Combining just these tiny gates builds adders, memory cells, and entire CPUs.',
    legend: [
      ['AND', 'Outputs 1 only when BOTH A and B are 1'],
      ['OR', 'Outputs 1 when AT LEAST ONE of A or B is 1'],
      ['XOR', 'Outputs 1 when A and B are DIFFERENT (key for binary addition!)'],
      ['NOT', 'Flips the input bit (0 → 1, 1 → 0)'],
    ],
  },
  'binary-counter': {
    whatItShows:
      'Four chained flip-flop circuits count upward in binary on every clock pulse. Each bit toggles at half the speed of the previous bit, turning regular clock ticks into numbers 0 through 15.',
    whyItMatters:
      'Counters drive program counters (PC), hardware timers, and clock dividers inside every chip.',
    legend: [
      ['CLK (Clock)', 'Regular heartbeat pulse synchronizing state changes'],
      ['Flip-Flop (Q0–Q3)', '1-bit memory circuit that flips between 0 and 1'],
      ['Binary / Decimal', 'Weighted bits (8 + 4 + 2 + 1) shown alongside base-10 value'],
    ],
  },
  'breadboard-blink': {
    whatItShows:
      'A microcontroller pin switches between 3.3V (HIGH) and 0V (LOW). Current flows out of the GPIO pin, through a 330 Ω resistor (so the LED doesn’t burn out), lights the LED, and returns to Ground.',
    whyItMatters:
      'The "Hello World" of physical electronics—teaches Ohm’s Law, polarity, and current limiting.',
    legend: [
      ['GPIO Pin', 'Programmable chip pin outputting HIGH (3.3V) or LOW (0V)'],
      ['330 Ω Resistor', 'Limits electrical current to a safe level (~10 mA)'],
      ['LED → GND', 'Diode that emits light only when current flows anode → cathode to ground'],
    ],
  },
  oscilloscope: {
    whatItShows:
      'An oscilloscope graphs voltage (vertical) over time (horizontal). Compare a smooth analog sine wave, a crisp digital square clock, and PWM (changing pulse width to dim an LED or control motor speed).',
    whyItMatters:
      'Lets hardware engineers "see" invisible electrical signals, noise, and timing glitches in real time.',
    legend: [
      ['Sine Wave', 'Continuous analog signal (like audio or AC power)'],
      ['Digital Clock', 'Sharp HIGH/LOW square transitions timing logic circuits'],
      ['PWM Duty Cycle', 'Percentage of time spent HIGH to control average power'],
    ],
  },
  'i2c-bus': {
    whatItShows:
      'I2C lets a microcontroller talk to dozens of sensors using only TWO wires: SCL (clock) and SDA (data). The master sends START, the sensor’s 7-bit address, waits for ACK, transfers data bytes, and sends STOP.',
    whyItMatters:
      'One of the most common embedded protocols for OLED screens, IMUs, temperature sensors, and EEPROMs.',
    legend: [
      ['SCL / SDA', 'Shared Serial Clock and Serial Data wires'],
      ['7-bit Address', 'Selects which specific sensor on the bus should listen'],
      ['ACK', 'Target device pulling SDA low to confirm "I heard you!"'],
    ],
  },
  'cpu-pipeline': {
    whatItShows:
      'Like a car assembly line, a 5-stage CPU works on five instructions simultaneously—one being fetched, one decoded, one executed, one accessing memory, and one writing back—finishing one instruction every clock cycle.',
    whyItMatters:
      'Explains why pipelining multiplies CPU throughput and how data forwarding avoids waiting on earlier results.',
    legend: [
      ['IF / ID', 'Instruction Fetch from memory & Decode into control signals'],
      ['EX', 'Execute arithmetic/logic in the ALU'],
      ['MEM / WB', 'Read/write data memory & Write Back result to registers'],
    ],
  },
  'cache-hit': {
    whatItShows:
      'When the CPU asks for a memory address, it splits the address into Tag, Index, and Offset to check tiny ultra-fast SRAM cache first. A matching Tag is a fast Hit (~4 cycles); a Miss fetches from slow RAM (~200 cycles).',
    whyItMatters:
      'Explains why sequential array loops run 10–50x faster than random pointer chasing in RAM.',
    legend: [
      ['Index', 'Picks which cache row (set) to inspect'],
      ['Tag Match', 'Verifies the cached block belongs to the exact address requested'],
      ['Hit vs. Miss', 'Instant SRAM return vs. slow fallback fetch from main RAM'],
    ],
  },
  'von-neumann': {
    whatItShows:
      'In a Von Neumann computer, both program instructions and data live in the same RAM. The CPU repeats one endless loop: Fetch next instruction, Decode what it means, and Execute it.',
    whyItMatters:
      'Foundation of almost every general-purpose computer—and explains the "memory bottleneck" of sharing one bus.',
    legend: [
      ['Unified RAM', 'Holds both machine code instructions and program variables'],
      ['Control Unit', 'Fetches instructions using PC and orchestrates datapath'],
      ['ALU + Registers', 'Performs math on ultra-fast on-chip working values'],
    ],
  },
  'alu-adder': {
    whatItShows:
      'Shows how hardware actually adds two 4-bit binary numbers (0101 + 0011 = 1000): four Full Adders chain right-to-left, each adding two bits plus any incoming carry and passing its carry bit to the next column.',
    whyItMatters:
      'Proves there is no magic inside a CPU—binary arithmetic is just logic gates rippling carries bit by bit.',
    legend: [
      ['Full Adder (FA)', 'Logic block adding bit A + bit B + Carry-In → Sum + Carry-Out'],
      ['LSB → MSB', 'Addition starts at the rightmost (1s) bit and ripples left'],
      ['Carry Chain', 'Overflow bit passed from one column into the next'],
    ],
  },

  // ── Algorithms & systems ───────────────────────────────────────────────────
  sorting: {
    whatItShows:
      'Watch how an in-place sorting pass compares neighboring bars, swaps any pair that is out of order, and progressively locks elements into their final sorted positions.',
    whyItMatters:
      'Visualizing comparisons and swaps builds intuition for O(n²) vs O(n log n) sorting algorithms.',
    legend: [
      ['Compare Pair', 'Two elements currently being checked against each other'],
      ['Swap', 'Out-of-order bars trading places in memory'],
      ['Locked / Sorted', 'Bars confirmed in their final sorted position'],
    ],
  },
  'graph-traversal': {
    whatItShows:
      'Breadth-First Search (BFS) explores a graph like ripples in a pond—visiting all neighbors 1 hop away, then 2 hops away, using a FIFO queue to guarantee finding the shortest unweighted path.',
    whyItMatters:
      'Powers shortest-path finding, social network degrees of separation, and web crawlers.',
    legend: [
      ['FIFO Queue', 'First-in, first-out waiting list keeping nodes ordered by distance'],
      ['Frontier', 'Current ring of nodes being expanded'],
      ['Visited', 'Marked nodes so cycles never cause infinite loops'],
    ],
  },
  'game-loop': {
    whatItShows:
      'Real-time games run a tight heartbeat ~60 times per second (every 16.6 ms): read keyboard/controller input, step physics with a fixed timestep, draw the next frame off-screen, and swap it onto the display.',
    whyItMatters:
      'Explains frame budgets, why physics shouldn’t depend on frame rate, and how double-buffering prevents screen tearing.',
    legend: [
      ['Input Poll', 'Captures fresh key, mouse, or gamepad state each tick'],
      ['Fixed Update', 'Deterministic physics step so movement is identical on any PC'],
      ['Buffer Swap', 'Presents the finished off-screen frame cleanly to the monitor'],
    ],
  },
  'blockchain-chain': {
    whatItShows:
      'Each block embeds the cryptographic hash of the previous block. If anyone alters a transaction in an older block, its hash changes—immediately breaking every single block linked after it.',
    whyItMatters:
      'Shows the core tamper-evident data structure (hash chain) without hype.',
    legend: [
      ['Prev Hash', 'Fingerprint locking this block to the exact block before it'],
      ['Tamper Break', 'Editing old data changes its hash and invalidates downstream links'],
    ],
  },
  'mobile-lifecycle': {
    whatItShows:
      'Mobile OSes aggressively pause or kill background apps to save battery. Watch how an app transitions from Active → Inactive → Background (saving state) → Suspended → Resumed.',
    whyItMatters:
      'Prevents lost user work and battery-drain bugs on Android and iOS.',
    legend: [
      ['Active', 'App is on screen and receiving touch events'],
      ['Background', 'Short window to flush unsaved state to disk and pause timers'],
      ['Suspended', 'Frozen in RAM (or evicted) until the user switches back'],
    ],
  },
  qubit: {
    whatItShows:
      'Unlike a classical bit stuck at 0 or 1, a qubit’s state is a vector on the Bloch sphere. Quantum gates rotate it into a superposition of 0 and 1 until measurement collapses it to one classical outcome.',
    whyItMatters:
      'Visual intuition for superposition, phase rotation, and probabilistic measurement in quantum computing.',
    legend: [
      ['|0⟩ and |1⟩', 'North and south poles — the two classical measurement outcomes'],
      ['Superposition', 'State pointing away from the poles (mix of |0⟩ and |1⟩ amplitudes)'],
      ['Measurement', 'Reading the qubit collapses it randomly to 0 or 1 by probability'],
    ],
  },
}

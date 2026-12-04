import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: 'blockchain',
  title: 'Blockchain engineering',
  summary:
    'Design, verify, audit, and operate deterministic ledger protocols, smart contracts, reorg-safe indexers, and Layer-2 systems with explicit cryptographic and economic trust assumptions.',
  visual: 'blockchain-chain',
  outcome: 'Smart contract engineer, blockchain protocol engineer, or Web3 security researcher',
  nodes: [
    {
      "id": "solidity-typescript-foundations",
      "title": "Solidity, TypeScript & Rust foundations",
      "level": "foundation",
      "summary": "Smart-contract engineering combines an on-chain language—Solidity for EVM chains (or Rust for Solana/Cosmos)—with TypeScript for testing, indexing, and wallet frontends. Learn language semantics, integer overflow behavior, and ABI types before touching production contracts.",
      "topics": [
        "Solidity basics: storage vs memory vs calldata, mappings, modifiers, events, and reverts",
        "TypeScript fundamentals for Hardhat/viem/ethers scripts and dApp clients",
        "Fixed-point math, uint256 arithmetic, and ABI encoding/decoding",
        "Optional: Rust fundamentals for non-EVM chains and protocol clients"
      ],
      "dependsOn": [],
      "languages": [
        "solidity",
        "typescript",
        "rust"
      ],
      "resources": [
        {
          "title": "Solidity Official Documentation",
          "kind": "docs",
          "url": "https://docs.soliditylang.org/",
          "free": true
        },
        {
          "title": "TypeScript Handbook",
          "kind": "docs",
          "url": "https://www.typescriptlang.org/docs/handbook/intro.html",
          "free": true
        }
      ]
    },
    {
      id: 'applied-cryptography-hashes-sigs',
      title: 'Cryptographic hashes, Merkle trees & signatures',
      level: 'foundation',
      summary:
        'Public blockchains replace trusted administrators with verifiable cryptography: collision-resistant hashes link blocks and commit state, while elliptic-curve digital signatures authorize every state transition. Mastering SHA-256/Keccak-256, Merkle & Merkle-Patricia proofs, ECDSA (`secp256k1` `ecrecover`), Ed25519, and domain-separated signing lets you reason rigorously about identity and tamper evidence. Misusing raw `ecrecover` without checking for the zero address or signature malleability (`s`-value upper half) opens trivial authentication bypasses.',
      topics: [
        'Collision-resistant hash functions (SHA-256, Keccak-256, Blake3) and hash-linked block headers',
        'Merkle trees, sparse Merkle trees, Merkle-Patricia Tries (MPT), and O(log n) inclusion proofs',
        'Asymmetric keys and signatures: ECDSA (`secp256k1`), Ed25519, BLS aggregate signatures, and HD wallets (BIP-32/39)',
        'Signature replay protection, domain separation (EIP-712), and `ecrecover` malleability / zero-address pitfalls',
      ],
      dependsOn: [],
      languages: ['solidity', 'typescript', 'rust'],
      resources: [
        {
          title: 'Ethereum.org Developer Documentation: Intro & Cryptography',
          kind: 'docs',
          url: 'https://ethereum.org/en/developers/docs/',
          free: true,
          note: 'Clear foundational docs covering accounts, keys, state tries, and transactions.',
        },
      ],
    },
    {
      id: 'ledger-models-utxo-account',
      title: 'UTXO vs account state machines & transactions',
      level: 'foundation',
      summary:
        'A blockchain is a replicated, deterministic state machine where every accepted transaction transforms global state `S_n` into `S_{n+1}`. Comparing Bitcoin’s Unspent Transaction Output (UTXO) model—naturally parallel and stateless per output—against Ethereum’s global Account/Nonce model reveals why concurrency, fee estimation, and smart contract composability differ sharply across chains. Forgetting how strictly sequential account nonces work causes stuck transaction queues whenever one low-fee transaction blocks every subsequent nonce.',
      topics: [
        'Deterministic state transition functions (`apply(state, tx) -> state\'`) and verifiable receipts',
        'UTXO model (inputs, outputs, change, parallel validation) vs Account model (EOAs, contract accounts, nonces)',
        'Transaction anatomy: chain ID (EIP-155 replay protection), nonce, gas limit, fee parameters, and calldata',
        'Explicit trust boundaries: what on-chain consensus enforces vs what off-chain clients assume',
      ],
      dependsOn: ['applied-cryptography-hashes-sigs'],
      languages: ['solidity', 'typescript', 'rust'],
      resources: [
        {
          title: 'Ethereum.org Docs: Accounts & Transactions',
          kind: 'docs',
          url: 'https://ethereum.org/en/developers/docs/transactions/',
          free: true,
        },
      ],
    },
    {
      id: 'p2p-networking-mempool',
      title: 'P2P gossip networks, mempools & fee markets',
      level: 'foundation',
      summary:
        'Before a transaction ever reaches a block, it propagates across an adversarial peer-to-peer gossip mesh (libp2p/devp2p) into validators’ local mempools, where scarce blockspace is auctioned via fee markets. Understanding EIP-1559 base fee burning plus priority tips, blob fee markets (EIP-4844), mempool eviction, and replace-by-fee (RBF) explains why transactions stall or get front-run during congestion. Assuming mempool submission equals inclusion—or ignoring dynamic base-fee spikes—breaks automated settlement bots during volatile markets.',
      topics: [
        'Peer discovery (Kademlia DHT), gossipsub propagation, and DoS resistance against spam transactions',
        'Public mempool mechanics, transaction pool eviction, and Replace-By-Fee (same-nonce fee bumps)',
        'Fee market design: first-price auctions vs EIP-1559 dynamic base fee + priority tip and EIP-4844 blob gas',
        'Full nodes vs archive nodes vs stateless light clients (sync committees & header verification)',
      ],
      dependsOn: ['ledger-models-utxo-account'],
      languages: ['go', 'rust', 'typescript'],
      resources: [
        {
          title: 'Ethereum.org Docs: Gas and Fees (EIP-1559)',
          kind: 'docs',
          url: 'https://ethereum.org/en/developers/docs/gas/',
          free: true,
        },
      ],
    },
    {
      id: 'consensus-finality-fork-choice',
      title: 'PoW, PoS, BFT consensus & finality',
      level: 'foundation',
      summary:
        'Consensus protocols let mutually untrusting nodes agree on a single canonical history despite network delays and Byzantine adversaries controlling up to a threshold of hashpower or stake. Contrasting probabilistic Nakamoto Proof-of-Work, Ethereum’s Gasper Proof-of-Stake (LMD-GHOST fork choice + Casper FFG economic finality), and instant-finality BFT engines (Tendermint/CometBFT, HotStuff) clarifies exact reorg and liveness guarantees. Treating 1 block confirmation as irreversible on a probabilistic chain exposes exchanges and apps to double-spend reorganizations.',
      topics: [
        'Byzantine Fault Tolerance (BFT), safety vs liveness under network partitions, and Sybil resistance',
        'Nakamoto Proof-of-Work (longest/heaviest chain, probabilistic finality) vs Proof-of-Stake slashing',
        'Ethereum Gasper: slots, epochs, LMD-GHOST fork choice, and Casper FFG justified/finalized checkpoints',
        'CometBFT / HotStuff single-slot deterministic finality (< 1/3 Byzantine stake) vs dynamic availability',
        'Designing application confirmation policies (`latest` vs `safe` vs `finalized` block tags)',
      ],
      dependsOn: ['p2p-networking-mempool'],
      languages: ['go', 'rust', 'typescript'],
      resources: [
        {
          title: 'Ethereum.org Docs: Consensus Mechanisms & Proof-of-Stake',
          kind: 'docs',
          url: 'https://ethereum.org/en/developers/docs/consensus-mechanisms/',
          free: true,
        },
      ],
    },
    {
      id: 'evm-execution-gas-model',
      title: 'EVM architecture, opcodes & state tries',
      level: 'foundation',
      summary:
        'The Ethereum Virtual Machine (EVM) is a deterministic, gas-metered 256-bit stack machine isolating persistent contract storage, ephemeral memory, immutable calldata, and transient storage (`TLOAD`/`TSTORE`). Understanding how opcodes charge gas—especially cold vs warm `SLOAD`/`SSTORE` (EIP-2929), quadratic memory expansion, `CALL` vs `DELEGATECALL` vs `STATICCALL`, and reverts—explains both performance and security behavior under the hood. Treating EVM storage like cheap RAM causes contracts to hit block gas limits and become permanently uncallable.',
      topics: [
        'EVM memory regions: 1024-deep 256-bit stack, linear memory, read-only calldata, persistent & transient storage',
        'Call context opcodes: `CALL`, `STATICCALL`, `DELEGATECALL` (shared storage context), `CREATE`, and `CREATE2`',
        'Gas metering: intrinsic cost, cold/warm account & slot access (EIP-2929), refunds, and out-of-gas reverts',
        'World state Merkle-Patricia Trie, storage tries, and reading raw transaction execution traces',
      ],
      dependsOn: ['solidity-typescript-foundations', 'ledger-models-utxo-account'],
      languages: ['solidity', 'rust'],
      resources: [
        {
          title: 'evm.codes: Interactive EVM Opcodes & Gas Reference',
          kind: 'docs',
          url: 'https://www.evm.codes/',
          free: true,
          note: 'Indispensable interactive reference and playground for every EVM opcode and gas schedule.',
        },
      ],
    },
    {
      id: 'solidity-smart-contracts',
      title: 'Solidity patterns, storage layout & ABI',
      level: 'core',
      summary:
        'Solidity compiles high-level contract code down to EVM bytecode, where every storage slot layout choice and ABI encoding detail is permanent once deployed. Mastering 32-byte slot packing, `keccak256` mapping/dynamic-array slot derivation, checked vs `unchecked` arithmetic, custom errors, immutable variables, and Checks-Effects-Interactions (CEI) produces clean, predictable contracts. Iterating over an unbounded storage array inside a state-changing function creates a ticking DoS bomb once enough users join.',
      topics: [
        'Storage slot layout: 32-byte variable packing, mapping (`keccak256(k . slot)`), and dynamic arrays',
        'Contract ABI specification: 4-byte function selectors, `abi.encode` vs `abi.encodePacked` hash collisions',
        'Visibility, mutability (`view`, `pure`, `payable`), `constant`/`immutable`, custom errors, and indexed events',
        'Checks-Effects-Interactions (CEI), pull-over-push payment withdrawals, and bounding loop work',
      ],
      dependsOn: ['evm-execution-gas-model'],
      languages: ['solidity'],
      resources: [
        {
          title: 'Solidity Official Documentation',
          kind: 'docs',
          url: 'https://docs.soliditylang.org/',
          free: true,
          note: 'Authoritative specification of Solidity storage layout, ABI encoding, and security considerations.',
        },
      ],
    },
    {
      id: 'token-protocol-standards',
      title: 'ERC-20, ERC-721/1155, ERC-4626 & EIP-712',
      level: 'core',
      summary:
        'Composability across wallets, exchanges, and protocols relies on shared interface standards—and equally on knowing every weird non-standard token deployed in the wild. Implementing and integrating ERC-20 (plus `SafeERC20` for non-returning tokens like USDT and fee-on-transfer/rebasing quirks), ERC-721/1155, ERC-4626 tokenized vaults, EIP-2612 permits, and EIP-712 typed signatures prevents integration exploits. Assuming every ERC-20 `transferFrom` returns `true` or transfers the exact requested amount breaks accounting on dozens of high-volume mainnet tokens.',
      topics: [
        'ERC-20 mechanics, approval race conditions, `SafeERC20`, and weird tokens (fee-on-transfer, rebasing, 6-decimal USDC)',
        'Non-fungible & semi-fungible standards: ERC-721, ERC-1155, safeTransfer callback reentrancy risks, and ERC-165',
        'ERC-4626 tokenized vaults: share/asset math, rounding direction favoring the vault, and inflation-attack defenses',
        'Gasless approvals and off-chain orders with EIP-712 structured typed signing and EIP-2612 `permit`',
      ],
      dependsOn: ['solidity-smart-contracts'],
      languages: ['solidity', 'typescript'],
      resources: [
        {
          title: 'OpenZeppelin Contracts Documentation',
          kind: 'docs',
          url: 'https://docs.openzeppelin.com/contracts/',
          free: true,
          note: 'Battle-tested reference implementations of ERC standards, access control, and governance.',
        },
        {
          title: 'Ethereum Improvement Proposals (EIPs / ERCs)',
          kind: 'docs',
          url: 'https://eips.ethereum.org/',
          free: true,
        },
      ],
    },
    {
      id: 'foundry-testing-fuzzing',
      title: 'Foundry testing, fuzzing & invariant harnesses',
      level: 'core',
      summary:
        'Unit tests that check three hand-picked numbers cannot defend contracts securing real value against adversarial inputs. Using Foundry (`forge`, `anvil`, `cast`) to write fast Solidity unit tests, stateless property fuzz tests, stateful multi-actor invariant tests with handler contracts, and mainnet-fork integration tests catches arithmetic rounding, boundary, and state-machine bugs automatically. Writing invariant tests without bounded handler contracts wastes thousands of fuzz runs reverting on invalid inputs instead of exploring deep protocol states.',
      topics: [
        'Foundry toolchain: `forge test`, `anvil` local EVM, `cast` CLI, cheatcodes (`prank`, `warp`, `roll`, `expectRevert`)',
        'Stateless fuzz testing with `bound()` input shaping and differential testing via FFI',
        'Stateful invariant testing: handler contracts, ghost variables, and asserting conservation-of-value invariants',
        'Mainnet fork testing, branch/line coverage (`forge coverage`), and CI gas regression snapshots',
      ],
      dependsOn: ['solidity-smart-contracts'],
      languages: ['solidity', 'bash'],
      resources: [
        {
          title: 'Foundry Book (Official Documentation)',
          kind: 'docs',
          url: 'https://book.getfoundry.sh/',
          free: true,
          note: 'Complete manual for Forge testing, fuzzing, invariant testing, Cast, and Anvil.',
        },
      ],
    },
    {
      id: 'rpc-wallets-transaction-lifecycle',
      title: 'JSON-RPC, wallets & transaction lifecycle',
      level: 'core',
      summary:
        'Production blockchain applications spend half their engineering complexity outside Solidity: building reliable client and backend transaction pipelines over JSON-RPC. Handling typed ABI calls (`viem`/`ethers`/`alloy`), pre-flight simulation (`eth_call`), EIP-1559 fee estimation, serialized nonce management, stuck-tx replacement, and hardware/MPC signer isolation keeps user and relayer flows dependable. Sending concurrent backend transactions from the same hot wallet without a serialized nonce queue causes cascading replacement failures and dropped settlements.',
      topics: [
        'Ethereum JSON-RPC API (`eth_call`, `eth_estimateGas`, `eth_getLogs`, `eth_sendRawTransaction`, batching)',
        'Modern client libraries: `viem` (TypeScript) and `alloy` (Rust) with compile-time ABI type safety',
        'Nonce management, gas-bump replacement loops, and simulating transactions before broadcasting',
        'Wallet connectors (EIP-1193, EIP-6963), hardware signers, KMS/HSM relayers, and clear blind-signing prevention',
      ],
      dependsOn: ['p2p-networking-mempool', 'token-protocol-standards'],
      languages: ['typescript', 'rust', 'go'],
      resources: [
        {
          title: 'Ethereum JSON-RPC Specification',
          kind: 'docs',
          url: 'https://ethereum.github.io/execution-apis/api-documentation/',
          free: true,
        },
        {
          title: 'viem Official Documentation',
          kind: 'docs',
          url: 'https://viem.sh/docs/getting-started',
          free: true,
        },
      ],
    },
    {
      id: 'event-indexing-reorg-handling',
      title: 'Event indexing, subgraphs & reorg safety',
      level: 'core',
      summary:
        'You cannot query historical balances, leaderboards, or orderbooks directly from an archive node at web scale; backends ingest emitted EVM logs into relational or analytical databases. Designing idempotent block-range indexers keyed by `(block_hash, block_number, tx_index, log_index)` that detect parent-hash mismatches, roll back orphaned blocks, and rebuild cleanly from canonical events ensures user views stay consistent across chain reorganizations. Indexing strictly by ascending `block_number` without verifying `parentHash` leaves ghost balances from orphaned forks stuck in your database permanently.',
      topics: [
        'EVM logs, indexed topic bloom filters, `eth_getLogs` chunking, and archive-node rate limits',
        'Detecting chain reorganizations via `parentHash` continuity checks and rolling back derived state atomically',
        'Separating optimistic head views (`latest`) from settled accounting views (`finalized`)',
        'Indexing frameworks and pipelines: The Graph subgraphs, Ponder, Envio, and custom Postgres workers',
      ],
      dependsOn: ['consensus-finality-fork-choice', 'rpc-wallets-transaction-lifecycle'],
      languages: ['typescript', 'sql', 'rust'],
      resources: [
        {
          title: 'The Graph Documentation: Subgraphs & Indexing',
          kind: 'docs',
          url: 'https://thegraph.com/docs/en/',
          free: true,
        },
      ],
    },
    {
      id: 'alt-vm-ecosystems',
      title: 'Solana/SVM, Move & CosmWasm models',
      level: 'advanced',
      optional: true,
      summary:
        'Not every chain executes sequentially inside the EVM: Solana’s Sealevel VM (SVM) executes transactions in parallel by requiring every transaction to declare its read/write account list upfront, while Move (Sui/Aptos) enforces linear asset ownership in the bytecode verifier itself. Comparing EVM, SVM (Anchor/Rust, Program Derived Addresses), Move (object-centric/resource types), and CosmWasm (actor message passing) sharpens architectural judgment across ecosystems. Porting EVM mental models straight to Solana without checking account owner, signer, and PDA seed constraints causes critical account-substitution exploits.',
      topics: [
        'Solana/SVM architecture: stateless programs, explicit account lists, PDAs, CPIs, and parallel execution',
        'Solana security specifics: signer/owner checks, account reload after CPI, rent exemption, and Anchor constraints',
        'Move language (Sui/Aptos): linear resource abilities (`key`, `store`, `copy`, `drop`) and bytecode verification',
        'CosmWasm (Rust/WebAssembly) actor model, IBC inter-chain messaging, and deterministic Wasm gas metering',
      ],
      dependsOn: ['evm-execution-gas-model', 'consensus-finality-fork-choice'],
      languages: ['rust', 'solidity'],
      resources: [
        {
          title: 'Solana Official Developer Documentation: Core Concepts',
          kind: 'docs',
          url: 'https://solana.com/docs/core/accounts',
          free: true,
        },
      ],
    },
    {
      id: 'smart-contract-security-exploits',
      title: 'Reentrancy, flash loans & contract security',
      level: 'advanced',
      summary:
        'Smart contracts are open-source, immutable financial state machines exposed 24/7 to automated exploiters armed with uncollateralized flash loans. Mastering every major vulnerability class—single-function, cross-function, and read-only reentrancy; spot-price oracle manipulation; precision truncation and first-depositor inflation; missing access control; and delegatecall storage collisions—is mandatory before touching production value. Relying on a spot AMM pool reserve as a price oracle lets an attacker borrow $50M in a single flash-loan transaction and drain a lending pool in one block.',
      topics: [
        'Reentrancy variants: classic, cross-function, cross-contract, and read-only reentrancy plus transient locks',
        'Price oracle attacks: spot AMM manipulation vs TWAP and decentralized feeds (Chainlink staleness/sequencer checks)',
        'Arithmetic & accounting flaws: divide-before-multiply truncation, unsafe downcasts, and ERC-4626 first-depositor inflation',
        'Access control, `tx.origin` phishing, signature replay, front-running, and uninitialized proxy implementations',
        'Reading real post-mortems and practicing exploit reproduction on local Anvil forks',
      ],
      dependsOn: ['token-protocol-standards', 'foundry-testing-fuzzing'],
      languages: ['solidity'],
      resources: [
        {
          title: 'Smart Contract Weakness Classification & Trail of Bits Building Secure Contracts',
          kind: 'docs',
          url: 'https://github.com/crytic/building-secure-contracts',
          free: true,
          note: 'Practical security guidelines, checklist, and vulnerability workshops from Trail of Bits.',
        },
      ],
    },
    {
      id: 'defi-primitives-math',
      title: 'DeFi mechanics: AMMs, lending & fixed-point math',
      level: 'advanced',
      summary:
        'Decentralized finance protocols encode market microstructure directly in deterministic integer math without floating-point numbers. Implementing constant-product (`x * y = k`) and concentrated-liquidity AMMs, overcollateralized lending pools with continuous interest-rate indices and Dutch/fixed-spread liquidations, and WAD/RAY fixed-point arithmetic (PRBMath / Solady) requires meticulous rounding discipline. Rounding in the user’s favor instead of the protocol’s favor on deposit/mint/withdraw/redeem paths allows attackers to extract value iteratively via dust transactions.',
      topics: [
        'Fixed-point math (18-decimal WAD, 27-decimal RAY), `mulDiv` full-precision 512-bit math, and rounding direction rules',
        'Automated Market Makers: constant-product (`x*y=k`), StableSwap curves, and Uniswap v3 concentrated liquidity ticks',
        'Lending protocols: utilization-rate interest models, accumulator indices, health factors, and bad-debt liquidation incentives',
        'Stablecoin designs, collateralized debt positions (CDPs), perpetual funding rates, and economic stress simulation',
      ],
      dependsOn: ['smart-contract-security-exploits'],
      languages: ['solidity', 'python'],
      resources: [
        {
          title: 'Uniswap v2 & v3 Core Documentation & Whitepapers',
          kind: 'docs',
          url: 'https://docs.uniswap.org/concepts/overview',
          free: true,
          note: 'Canonical engineering specifications for AMMs, TWAP oracles, and concentrated liquidity.',
        },
      ],
    },
    {
      id: 'upgradeability-governance-timelocks',
      title: 'Proxies, multisigs, timelocks & governance',
      level: 'advanced',
      summary:
        'Protocols balance immutability (users know rules cannot change overnight) against upgradeability (fixing critical bugs or adding markets safely). Mastering `DELEGATECALL` proxy patterns (Transparent, UUPS, Beacon), EIP-1967 unstructured storage slots, ERC-7201 namespaced storage layouts, multisig signers (Safe), mandatory timelocks, and flash-loan-proof checkpoint voting prevents both accidental storage corruption and governance capture. Inserting a new state variable above an existing one in a V2 proxy implementation silently corrupts every storage slot beneath it.',
      topics: [
        'Proxy architectures: Transparent Proxy, UUPS (EIP-1822), Beacon Proxy, and Diamond (EIP-2535) trade-offs',
        'Storage collision prevention: EIP-1967 admin/impl slots, ERC-7201 namespaced storage, and `__gap` layouts',
        'Initializer safety (`_disableInitializers()` in constructors) and verifying storage-layout compatibility in CI',
        'Authority models: Safe multisigs, TimelockController exit windows, pause guardians, and Governor checkpoint voting',
      ],
      dependsOn: ['smart-contract-security-exploits'],
      languages: ['solidity'],
      resources: [
        {
          title: 'OpenZeppelin Docs: Proxy Upgrade Pattern & Governance',
          kind: 'docs',
          url: 'https://docs.openzeppelin.com/upgrades-plugins/proxies',
          free: true,
        },
      ],
    },
    {
      id: 'gas-optimization-yul-assembly',
      title: 'Gas optimization, storage packing & Yul',
      level: 'advanced',
      summary:
        'Because users pay real fees for every byte of calldata and every storage write, disciplined gas engineering makes protocols economically viable without sacrificing readability or safety. Profiling exact opcode costs via Foundry gas reports, packing hot structs into single 32-byte slots, caching storage reads in memory, using `calldata` and custom errors, and understanding inline Yul assembly yield huge savings cleanly. Dropping into raw inline assembly before fixing redundant `SSTORE` writes adds audit risk and subtle memory-pointer bugs for negligible gain.',
      topics: [
        'Profiling gas hotspots with `forge test --gas-report` and line-by-line opcode traces (`-vvvv`)',
        'High-leverage safe optimizations: struct slot packing, memory caching, `immutable`, `calldata`, custom errors, bitmaps',
        'Inline assembly (Yul): free memory pointer (`0x40`), scratch space, clean-bit masking, and Solady patterns',
        'Balancing readability and auditability against micro-optimizations (`via-ir` compiler pipeline caveats)',
      ],
      dependsOn: ['foundry-testing-fuzzing'],
      languages: ['solidity'],
      resources: [
        {
          title: 'Solidity Docs: Inline Assembly (Yul)',
          kind: 'docs',
          url: 'https://docs.soliditylang.org/en/latest/yul.html',
          free: true,
        },
      ],
    },
    {
      id: 'mev-pbs-orderflow',
      title: 'MEV, PBS & adversarial orderflow',
      level: 'advanced',
      summary:
        'Block proposers and specialized searchers reorder, insert, and censor mempool transactions to extract Maximal Extractable Value (MEV) via arbitrage, liquidations, and sandwich attacks. Understanding Proposer-Builder Separation (PBS / MEV-Boost), bundle auctions, private RPC relays, batch auctions, and strict user slippage/deadline bounds protects users from hidden execution taxes. Submitting swap transactions with `amountOutMin = 0` or `deadline = type(uint256).max` hands attackers an instant risk-free sandwich profit.',
      topics: [
        'MEV taxonomy: DEX arbitrage, lending liquidations, JIT liquidity, and toxic sandwich/front-running attacks',
        'Supply chain: searchers, block builders, relays, Proposer-Builder Separation (PBS), and orderflow auctions',
        'Protocol & wallet defenses: mandatory slippage bounds, deadlines, commit-reveal, and batch auctions (CoW/Intent solvers)',
        'Private RPC submission (Flashbots Protect / MEV-Share) and mitigating time-bandit reorg incentives',
      ],
      dependsOn: ['consensus-finality-fork-choice', 'defi-primitives-math'],
      languages: ['solidity', 'rust', 'typescript'],
      resources: [
        {
          title: 'Flashbots Documentation: MEV & Proposer-Builder Separation',
          kind: 'docs',
          url: 'https://docs.flashbots.net/',
          free: true,
          note: 'Leading research and engineering documentation on MEV, builders, and orderflow protection.',
        },
      ],
    },
    {
      id: 'account-abstraction-ux',
      title: 'Account abstraction (ERC-4337 / EIP-7702)',
      level: 'advanced',
      optional: true,
      summary:
        'Seed phrases, per-action gas prompts, and single-key total loss have held blockchain UX back for a decade. Smart accounts built on ERC-4337 (UserOperations, Bundlers, EntryPoint, Paymasters) and EIP-7702 EOA code delegation enable passkey/WebAuthn signers, gas sponsorship, batched approve+swap execution, spending limits, and social recovery. Writing an unvalidated Paymaster that sponsors gas without strict calldata/rate checks lets griefers drain the sponsor deposit in seconds.',
      topics: [
        'ERC-4337 architecture: UserOperation mempool, EntryPoint singleton, Bundlers, Aggregators, and Paymasters',
        'EIP-7702 native EOA delegation and EIP-1271 smart-contract signature verification (`isValidSignature`)',
        'Smart account features: atomic transaction batching, scoped session keys, spending limits, and passkey (secp256r1) signers',
        'ERC-4337 validation storage/opcode restrictions preventing bundler DoS and Paymaster griefing',
      ],
      dependsOn: ['rpc-wallets-transaction-lifecycle', 'smart-contract-security-exploits'],
      languages: ['solidity', 'typescript'],
      resources: [
        {
          title: 'ERC-4337: Account Abstraction Using Alt Mempool Specification',
          kind: 'docs',
          url: 'https://eips.ethereum.org/EIPS/eip-4337',
          free: true,
        },
      ],
    },
    {
      id: 'layer2-rollups-data-availability',
      title: 'Optimistic & ZK rollups & data availability',
      level: 'expert',
      summary:
        'Scaling blockchains without sacrificing base-layer verification relies on Layer-2 rollups that execute transactions off-chain, compress batches onto Layer-1 data availability (EIP-4844 blobs / DA layers), and prove state transitions via interactive fraud proofs or succinct validity proofs. Evaluating L2 trust stages (sequencer centralization, forced inclusion escape hatches, proof system maturity, upgrade councils) lets engineers choose deployment targets with eyes open. Treating every L2 as inheriting full L1 security when an instant 3-of-5 multisig can upgrade its bridge ignores the actual trust model.',
      topics: [
        'Rollup architecture: execution layer, sequencer batching, L1 Data Availability (calldata vs EIP-4844 blobs), and derivation',
        'Optimistic rollups (OP Stack, Arbitrum Nitro): challenge periods, bisection fault proofs, and withdrawal delays',
        'Validity / ZK rollups: cryptographic proof finality, prover costs, zkEVM equivalence tiers, and state diffs',
        'L2 trust assumptions: sequencer liveness, L1 forced-inclusion queues, L2Beat Stage 0/1/2 decentralization milestones',
      ],
      dependsOn: ['consensus-finality-fork-choice', 'gas-optimization-yul-assembly'],
      languages: ['solidity', 'rust', 'go'],
      resources: [
        {
          title: 'L2BEAT: Rollup Risk Framework & Architecture Breakdown',
          kind: 'docs',
          url: 'https://l2beat.com/',
          free: true,
          note: 'Independent technical audit of L2 proof systems, upgrade keys, and escape hatches.',
        },
      ],
    },
    {
      id: 'zero-knowledge-circuits-proofs',
      title: 'ZK circuits, SNARKs/STARKs, Circom & Noir',
      level: 'expert',
      optional: true,
      summary:
        'Zero-knowledge proofs let a prover convince a smart contract in milliseconds that a complex computation ran correctly—optionally hiding private witnesses—opening privacy pools, verifiable off-chain compute, and ZK rollups. Writing Rank-1 Constraint Systems (R1CS) or Plonkish circuits in Noir or Circom and verifying proofs on-chain teaches the stark difference between computing a value and constraining it mathematically. Creating an under-constrained circuit (assigning a witness with `<--` without an enforcing `===` constraint) allows anyone to forge valid proofs for fake statements.',
      topics: [
        'Finite fields (BN254/BLS12-381), arithmetic circuits, R1CS vs Plonkish arithmetization, and SNARK vs STARK trade-offs',
        'Writing and compiling circuits in Noir or Circom (`groth16` / UltraPlonk) with Poseidon ZK-friendly hashes',
        'ZK-VM approaches (RISC Zero, SP1) executing standard Rust programs vs hand-optimized custom circuits',
        'Circuit security: under-constrained witness bugs, field wrap-around overflows, and nullifier replay prevention',
      ],
      dependsOn: ['foundry-testing-fuzzing'],
      languages: ['rust', 'solidity'],
      resources: [
        {
          title: 'Noir Official Documentation (Aztec ZK DSL)',
          kind: 'docs',
          url: 'https://noir-lang.org/docs/',
          free: true,
          note: 'Modern Rust-inspired language for writing, testing, and verifying zero-knowledge circuits.',
        },
      ],
    },
    {
      id: 'cross-chain-bridges-interoperability',
      title: 'Bridges, light clients & cross-chain trust',
      level: 'expert',
      summary:
        'Cross-chain bridges have suffered the largest single-incident hacks in blockchain history because verifying state from Chain A on Chain B is fundamentally hard. Comparing native rollup canonical bridges, ZK/consensus light-client bridges, optimistic verification, intent-based liquidity solvers, and multisig notary bridges exposes exact failure modes like spoofed proofs, compromised validator sets, and replay across hard forks. Treating an externally verified multisig bridge as equivalent to a canonical light-client bridge hides catastrophic counterparty risk.',
      topics: [
        'Cross-chain messaging architectures: canonical L1↔L2 bridges, light-client/ZK verification, optimistic, and multisig notaries',
        'Lock-and-mint wrapped assets vs burn-and-mint (CCTP) vs intent-based liquidity solver networks',
        'Replay protection across chains/forks, domain IDs, message ordering, and stuck-message retryability',
        'Defense-in-depth bridge limits: per-epoch rate caps, circuit breakers, and explicit authority disclosures',
      ],
      dependsOn: ['layer2-rollups-data-availability', 'upgradeability-governance-timelocks'],
      languages: ['solidity', 'rust'],
      resources: [
        {
          title: 'Vitalik Buterin / Ethereum.org: Blockchain Bridges & Security Models',
          kind: 'docs',
          url: 'https://ethereum.org/en/developers/docs/bridges/',
          free: true,
        },
      ],
    },
    {
      id: 'formal-verification-static-analysis',
      title: 'Static analysis, symbolic execution & audits',
      level: 'expert',
      summary:
        'Before deploying contracts to mainnet, senior teams layer automated static analyzers (Slither, Aderyn), coverage-guided fuzzers (Foundry, Echidna, Medusa), symbolic execution (Halmos), and formal specification provers (Certora/Kontrol) ahead of external security audits. Translating business rules into formal invariants ("sum of user balances never exceeds vault assets", "no sequence of calls can unlock funds before maturity") exposes multi-transaction exploits human reviewers miss. Treating an external audit as a substitute for an internal invariant test suite and threat model wastes both budget and time.',
      topics: [
        'Static analysis in CI: Slither and Aderyn custom detectors, compiler warnings, and storage-layout diffing',
        'Stateful property fuzzing at scale with Foundry Invariants, Echidna, and Medusa',
        'Symbolic execution and formal verification: Halmos (Foundry-compatible SMT proofs) and Certora CVL',
        'Audit readiness: threat modeling, architecture specs, documented trust assumptions, and bug bounty programs',
      ],
      dependsOn: ['defi-primitives-math', 'upgradeability-governance-timelocks', 'gas-optimization-yul-assembly'],
      languages: ['solidity', 'python'],
      resources: [
        {
          title: 'Trail of Bits: Slither & Echidna Documentation',
          kind: 'docs',
          url: 'https://github.com/crytic/slither',
          free: true,
        },
        {
          title: 'Halmos Symbolic Testing for EVM Smart Contracts',
          kind: 'docs',
          url: 'https://github.com/a16z/halmos',
          free: true,
        },
      ],
    },
    {
      id: 'protocol-operations-incident-response',
      title: 'Mainnet ops, monitoring & incident response',
      level: 'expert',
      summary:
        'Shipping a protocol safely requires deterministic deployment scripts (`CREATE2` / Foundry scripts), verified source code, real-time invariant monitoring, and rehearsed war-room pause playbooks. Simulating every multisig governance transaction on a mainnet fork before signing, alerting on anomalous vault outflows or oracle deviations within seconds, and documenting exact admin/guardian powers protect users post-launch. Deploying manually through a browser wallet or leaving admin keys on a single laptop creates preventable operational disasters.',
      topics: [
        'Deterministic deployments (`forge script`, `CREATE2`), reproducible builds, and block-explorer source verification',
        'Pre-signing governance simulation (Tenderly / Anvil fork dry runs) and Safe hardware-wallet signing ceremonies',
        'Real-time on-chain monitoring: mempool anomaly alerts, invariant health bots, and automated circuit-breaker pauses',
        'Incident response playbooks: war-room triage, white-hat rescue coordination, transparent post-mortems, and authority docs',
      ],
      dependsOn: ['formal-verification-static-analysis', 'event-indexing-reorg-handling', 'mev-pbs-orderflow'],
      languages: ['solidity', 'typescript', 'bash'],
      resources: [
        {
          title: 'SEAL (Security Alliance): Frameworks & Incident Response Playbooks',
          kind: 'docs',
          url: 'https://frameworks.securityalliance.org/',
          free: true,
          note: 'Community-maintained operational security and incident-response standards for Web3 teams.',
        },
      ],
    },
  ],
  projects: [
    {
      id: 'blockchain-merkle-ledger-verifier',
      title: 'Cryptographic ledger & Merkle proof verifier',
      level: 'foundation',
      pitch:
        'Build a minimal append-only signed ledger in TypeScript or Rust implementing Keccak-256 block chaining, ECDSA/Ed25519 transaction signing with replay nonces, and O(log n) Merkle inclusion proofs. Prove that modifying a single byte in any historical record invalidates both its Merkle proof and every downstream block hash.',
      skills: ['Cryptographic hashes', 'Merkle trees', 'Digital signatures', 'State verification'],
      milestones: [
        'Implement canonical transaction serialization, signing, signature verification, and nonce replay rejection.',
        'Build a binary Merkle tree generator and standalone O(log n) inclusion-proof verifier.',
        'Chain blocks with parent hashes and detect single-bit tampering across historical records.',
        'Implement a deterministic state transition engine comparing UTXO vs Account balance accounting.',
      ],
      stretch: 'Verify your generated Merkle inclusion proofs directly inside a Solidity smart contract.',
    },
    {
      id: 'blockchain-evm-trace-explorer',
      title: 'Local EVM transaction & storage-slot inspector',
      level: 'foundation',
      pitch:
        'Spin up a local Anvil node and build a CLI explorer using `viem` or `alloy` that submits EIP-1559 transactions, decodes ABI calldata and emitted logs, computes exact storage-slot keys for mappings/arrays (`eth_getStorageAt`), and prints opcode-level gas breakdowns from `debug_traceTransaction`.',
      skills: ['EVM storage layout', 'JSON-RPC', 'ABI decoding', 'Gas metering'],
      milestones: [
        'Decode function selectors, ABI arguments, and indexed event topics from raw transaction receipts.',
        'Compute storage slot locations for packed structs, nested mappings, and dynamic arrays and read them directly via RPC.',
        'Inspect cold vs warm `SLOAD`/`SSTORE` gas deltas using execution traces.',
        'Implement safe nonce queuing and automatic EIP-1559 fee-bump replacement on a throttled local chain.',
      ],
      stretch: 'Detect and display `DELEGATECALL` proxy targets automatically by reading EIP-1967 implementation slots.',
    },
    {
      id: 'blockchain-erc4626-vault-foundry',
      title: 'ERC-4626 tokenized vault with invariant suite',
      level: 'core',
      pitch:
        'Implement a clean ERC-4626 yield-bearing vault in Solidity handling EIP-2612 permits, safe rounding favoring the vault on all four entry/exit functions, and virtual-share protection against first-depositor inflation attacks. Back it with a multi-actor Foundry handler invariant test suite.',
      skills: ['Solidity', 'ERC-4626 & EIP-712', 'Foundry fuzzing', 'Invariant testing'],
      milestones: [
        'Implement deposit, mint, withdraw, and redeem with exact vault-favoring rounding math.',
        'Defend against first-depositor share inflation using virtual offset shares and prove the attack fails in a test.',
        'Build a Foundry handler driving 5 randomized actors across deposits, yield accrual, and withdrawals.',
        'Assert core invariants (solvency, no free-asset extraction, exact accounting) across 50,000+ fuzzed calls.',
      ],
      stretch: 'Optimize hot storage slots and verify gas savings via `forge snapshot --diff`.',
    },
    {
      id: 'blockchain-reorg-safe-indexer',
      title: 'Reorg-safe EVM event indexer & ledger API',
      level: 'core',
      pitch:
        'Build an indexing service backed by PostgreSQL that streams smart contract events from an Anvil/local chain, tracks `blockHash` and `parentHash` lineage, automatically rolls back orphaned blocks during simulated 6-block chain reorganizations, and serves both `latest` and `finalized` balances.',
      skills: ['Event indexing', 'Reorg reconciliation', 'PostgreSQL', 'Confirmation policies'],
      milestones: [
        'Ingest historical and live `eth_getLogs` chunks idempotently keyed by `(block_hash, tx_index, log_index)`.',
        'Verify `parentHash` continuity on every incoming block and trigger atomic rollback on fork detection.',
        'Simulate a multi-block reorganization on Anvil using `anvil_snapshot`/`anvil_revert` and diverging transfers.',
        'Expose an API returning both optimistic (`latest`) and settled (`finalized`) user balances with proof of reconciliation.',
      ],
      stretch: 'Add Prometheus metrics tracking indexer head lag, reorg depth, and RPC error rates.',
    },
    {
      id: 'blockchain-exploit-defense-ctf',
      title: 'Smart contract exploit & mitigation lab',
      level: 'advanced',
      pitch:
        'Construct a local Foundry repository containing realistic vulnerable DeFi contracts—cross-function/read-only reentrancy, spot-AMM oracle manipulation via flash loan, signature replay, and proxy storage collision—write working exploit PoCs for every flaw, and then ship minimal verified patches.',
      skills: ['Contract security', 'Flash loans', 'Oracle safety', 'Foundry PoCs'],
      milestones: [
        'Demonstrate a working read-only reentrancy exploit and fix it with CEI plus transient-storage locks.',
        'Execute a single-transaction flash-loan spot-oracle drain and mitigate it with TWAP / Chainlink staleness + bounds checks.',
        'Demonstrate a UUPS proxy storage-slot collision and fix it with ERC-7201 namespaced storage.',
        'Run Slither and Foundry invariant tests verifying every patched contract holds under adversarial sequences.',
      ],
      stretch: 'Add a Halmos symbolic test proving mathematically that no valid input sequence violates vault solvency.',
    },
    {
      id: 'blockchain-amm-lending-protocol',
      title: 'Constant-product AMM & TWAP-backed lending pool',
      level: 'advanced',
      pitch:
        'Architect a mini DeFi ecosystem pairing a constant-product AMM (with cumulative TWAP oracle and mandatory slippage/deadline protection) with an overcollateralized lending market supporting dynamic utilization interest rates, health factors, and permissionless liquidations.',
      skills: ['AMM math', 'Fixed-point arithmetic', 'Lending & liquidations', 'MEV defenses'],
      milestones: [
        'Implement the `x*y=k` AMM with `mulDiv` math, protocol fees, cumulative price TWAP, and slippage/deadline checks.',
        'Build the lending pool with compound borrow-index accrual, collateral factors, and liquidator incentives.',
        'Write Foundry invariant tests proving `k` never decreases on swaps and total borrows never exceed pool liquidity.',
        'Benchmark gas costs of swaps and liquidations and pack hot structs to cut `SSTORE` usage.',
      ],
      stretch: 'Simulate a 60% collateral price crash and verify liquidations clear positions without accumulating bad debt.',
    },
    {
      id: 'blockchain-zk-private-claim-drop',
      title: 'Zero-knowledge Merkle membership & nullifier claim',
      level: 'advanced',
      pitch:
        'Write a Noir or Circom zero-knowledge circuit proving membership in an allowlist Merkle tree without revealing which leaf you own, paired with a deterministic nullifier hash that prevents double-claiming on-chain via an auto-generated Solidity verifier contract.',
      skills: ['Zero-knowledge circuits', 'Noir / Circom', 'Nullifiers', 'On-chain verification'],
      milestones: [
        'Build a Poseidon-based Merkle membership + nullifier circuit in Noir or Circom with positive and negative constraint tests.',
        'Export the Solidity verifier contract and bind claim proofs to a recipient address to stop front-running.',
        'Verify that reusing a proof or tweaking any public input reverts cleanly in Foundry tests.',
        'Measure witness generation time, proof size, and on-chain verification gas cost.',
      ],
      stretch: 'Add an explicit test verifying your circuit fails compilation/proof if an attacker attempts an under-constrained witness.',
    },
    {
      id: 'blockchain-upgradeable-governed-release',
      title: 'UUPS-upgradeable protocol with Timelock & formal proofs',
      level: 'expert',
      pitch:
        'Deliver an upgradeable protocol managed by a multisig + TimelockController with scoped emergency pause guardians, ERC-7201 storage layout checks, Slither/Halmos formal verification, and an explicit Trust & Authority Review Packet documenting every privileged role and exit window.',
      skills: ['Proxy upgradeability', 'Governance & timelocks', 'Formal verification', 'Threat modeling'],
      milestones: [
        'Deploy a V1→V2 UUPS upgrade via `forge script` gated behind a 48-hour TimelockController.',
        'Add automated CI checks running Slither, `forge inspect storage-layout` diffing, and Halmos symbolic proofs.',
        'Verify that emergency pause guardians can halt risky outflows without ever seizing or redirecting user funds.',
        'Author a complete Security & Authority Review Packet listing every admin role, invariant, and recovery path.',
      ],
      stretch: 'Build an off-chain monitoring bot that alerts immediately if any on-chain vault invariant or timelock queue event fires.',
    },
    {
      id: 'blockchain-l2-bridge-simulation',
      title: 'Canonical L1↔L2 messaging bridge & fault-proof lab',
      level: 'expert',
      pitch:
        'Simulate a two-chain L1↔L2 canonical bridge on dual Anvil instances with Merkle-root state commitments, withdrawal inclusion proofs, a configurable challenge window, per-epoch outflow rate caps, and an L1 forced-inclusion escape hatch when the L2 sequencer censors transactions.',
      skills: ['Layer-2 rollups', 'Cross-chain bridges', 'State proofs', 'Circuit breakers'],
      milestones: [
        'Implement L1 deposit locking, L2 derivation/minting, and L2-to-L1 withdrawal Merkle-root commitments.',
        'Require valid Merkle inclusion proofs plus challenge-window expiry before finalizing L1 withdrawals.',
        'Implement a per-hour bridge outflow rate cap and circuit breaker pausing withdrawals on anomalous spikes.',
        'Demonstrate L1 forced-inclusion bypassing a simulated censoring L2 sequencer.',
      ],
      stretch: 'Add a challenge/slash mechanism where a watcher submits a fraud proof against an invalid L2 state root.',
    },
  ],
  certifications: [],
  books: [
    'mastering-ethereum',
    'solidity-programming',
    'ddia',
    'distributed-systems',
    'security-engineering',
  ],
}

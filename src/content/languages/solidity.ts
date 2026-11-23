import type { Language } from '../schema'

export const language: Language = {
  id: 'solidity',
  name: 'Solidity',
  family: 'blockchain',
  year: 2014,
  creators: 'Gavin Wood, Christian Reitwiessner, Alex Beregszaszi, and the Ethereum Foundation',
  paradigms: ['contract-oriented', 'object-oriented', 'imperative'],
  typing: 'static, strong, explicit',
  usedFor: ['Ethereum & EVM smart contracts', 'DeFi protocols', 'DAOs & governance', 'on-chain security auditing'],
  tagline: 'Write deterministic, adversarially hardened smart contracts for the Ethereum Virtual Machine where every storage slot costs gas and every bug can lose real funds.',
  hello: {
    lang: 'solidity',
    code: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract Hello {
    string public greeting = "Hello from Solidity!";
}`,
    caption: 'Minimal Solidity 0.8 contract with public getter',
  },
  visual: 'blockchain-chain',
  stages: [
    {
      level: 'foundation',
      title: 'EVM mental model, types, and Foundry basics',
      goal: 'Write clean Solidity 0.8+ contracts, distinguish storage/memory/calldata, and test every function with Foundry.',
      checkpoint:
        'Build a multi-user Ether piggy-bank vault with per-user balances, withdrawal limits, custom errors, and events, verified with a Foundry `forge test` suite testing happy paths and reverts.',
      lessons: [
        {
          id: 'evm-accounts-and-gas',
          title: 'Contracts, accounts, transactions, and gas',
          summary:
            'Every Solidity function executes deterministically across thousands of Ethereum nodes inside the Ethereum Virtual Machine (EVM), metered by gas so infinite loops cannot halt the network. Unlike web servers, deployed contract bytecode is immutable by default and every transaction is atomic—if any `revert` occurs, all state mutations roll back while gas spent up to the revert is still consumed. Always pin a floating-safe compiler pragma (`pragma solidity ^0.8.24;` for libraries, exact version for deployments) and remember there are no background cron jobs on-chain: state only changes when an external account calls a transaction.',
          topics: [
            'Externally Owned Accounts (EOAs) vs smart contract accounts',
            'Gas metering, base fee + priority fee, and atomic transaction reversion',
            'Contract state variables, constructors, and immutable/constant storage savings',
            'SPDX license identifiers and compiler version pinning',
            'Why blockchains have no native floating-point math or wall-clock cron jobs',
          ],
          snippet: {
            lang: 'solidity',
            code: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract Counter {
    uint256 public count;
    address public immutable owner;
    constructor() { owner = msg.sender; }
    function inc() external { count += 1; }
}`,
            caption: 'Using immutable for constructor-set values stored directly in bytecode',
          },
          practice:
            'Deploy a `Counter` contract to a local `anvil` node with `forge create`, increment it with `cast send`, and inspect the gas used and storage slot 0 with `cast storage`.',
        },
        {
          id: 'types-overflow-and-custom-errors',
          title: 'Value types, checked arithmetic, and custom errors',
          summary:
            'Solidity’s native EVM word is 256 bits (`uint256`, `int256`, `bytes32`), plus `address`, `bool`, and fixed-byte arrays. Since Solidity 0.8.0, arithmetic reverts automatically on overflow or underflow—eliminating the old SafeMath boilerplate—while custom `error` declarations replace expensive revert strings with compact 4-byte selectors. A classic beginner trap is assuming `uint8` is cheaper than `uint256` for standalone variables: the EVM still operates on 256-bit words and must emit extra masking opcodes unless multiple small fields pack into one storage slot.',
          topics: [
            'uint256/int256, address vs address payable, bytes32, and enums',
            'Solidity 0.8+ built-in checked arithmetic vs explicit `unchecked {}`',
            'Integer division truncation (always multiply before dividing)',
            'Custom errors (`error InsufficientBalance(uint256 have, uint256 want)`) vs require strings',
            'Why standalone uint8 costs MORE gas than uint256 outside packed storage slots',
          ],
          snippet: {
            lang: 'solidity',
            code: `error InsufficientBalance(uint256 available, uint256 required);

function checkWithdraw(uint256 bal, uint256 amount) internal pure {
    if (amount > bal) revert InsufficientBalance(bal, amount);
}`,
            caption: 'Gas-efficient custom error encoding structured diagnostic arguments',
          },
          practice:
            'Write a fee-calculation function in basis points (`bps`, 10_000 = 100%), demonstrate why `(amount / 10_000) * bps` truncates small amounts to zero while `(amount * bps) / 10_000` preserves precision, and test edge values in Foundry.',
        },
        {
          id: 'storage-memory-and-calldata',
          title: 'Data locations: storage, memory, and calldata',
          summary:
            'Mastering Solidity’s three data locations is critical for both correctness and gas cost. `storage` persists on-chain in the contract’s Merkle Patricia trie and is wildly expensive to write (`SSTORE`), `memory` is temporary scratch RAM wiped after each call, and `calldata` is read-only transaction input that avoids copying arrays into memory. Assigning a storage struct to a `memory` local variable creates an independent copy—mutating that copy silently discards your changes unless you explicitly use a `storage` pointer.',
          topics: [
            'Persistent `storage` pointers vs ephemeral `memory` copies',
            'Read-only `calldata` parameters for external functions to save copy gas',
            'Caching hot storage variables into stack locals inside loops',
            'Why mutating a `memory` copy of a storage struct is a classic silent bug',
            'Cost hierarchy: stack < calldata < memory < cold/warm storage',
          ],
          snippet: {
            lang: 'solidity',
            code: `struct Position { uint128 amount; uint128 updatedAt; }
mapping(address => Position) public positions;

function credit(address user, uint128 delta) external {
    Position storage p = positions[user]; // Reference mutates on-chain state
    p.amount += delta;
    p.updatedAt = uint128(block.timestamp);
}`,
            caption: 'Mutating persistent state via a storage reference instead of a memory copy',
          },
          practice:
            'Write two functions summing an array—one taking `uint256[] memory` and one taking `uint256[] calldata`—and compare their gas usage in `forge test --gas-report`.',
        },
        {
          id: 'mappings-arrays-and-events',
          title: 'Mappings, dynamic arrays, and indexed events',
          summary:
            'Mappings provide O(1) key-value storage hashed via `keccak256(key . slot)`, meaning keys cannot be enumerated on-chain and every unset key reads as zero. Never iterate over an unbounded user-grown dynamic array inside a transaction, or an attacker can push entries until the loop exceeds the block gas limit and permanently freezes the contract (Denial of Service). Emit `event` logs with up to three `indexed` topics so off-chain indexers and UIs can query history cheaply without storing historical arrays on-chain.',
          topics: [
            'Mappings, nested mappings, and why unset keys return zero',
            'Unbounded array iteration DoS and pull-over-push withdrawal patterns',
            'Swap-and-pop O(1) array deletion when order does not matter',
            'Events, `indexed` Bloom-filter topics (max 3), and `emit`',
            'Testing exact event emissions with Foundry `vm.expectEmit`',
          ],
          practice:
            'Build an on-chain registry using a mapping + swap-and-pop array deletion + indexed events, and write a Foundry test verifying `vm.expectEmit` matches emitted topics and data.',
        },
        {
          id: 'visibility-payable-and-eth-transfers',
          title: 'Visibility, modifiers, msg context, and sending ETH safely',
          summary:
            'Visibility specifiers (`external`, `public`, `internal`, `private`) control who can invoke a function—remember that `private` only restricts other contracts, NOT humans, because every byte of blockchain storage is publicly readable via `eth_getStorageAt`. Receiving Ether requires `payable`, `receive()`, or `fallback()`. When sending ETH out, avoid deprecated `.transfer()` and `.send()` (their hardcoded 2300-gas stipend breaks smart-contract wallets and multi-sigs); use low-level `(bool ok, ) = to.call{value: amount}("")` strictly AFTER updating internal state.',
          topics: [
            'Function visibility (`external`, `public`, `internal`, `private`) and `view`/`pure`',
            'Why on-chain `private` state is NEVER secret (readable via `cast storage`)',
            'Custom `modifier` guards and `_;` execution flow',
            'Receiving ETH: `payable`, `receive()`, and `fallback()` dispatch rules',
            'Why `.call{value: x}("")` replaces `.transfer()` / `.send()` (EIP-1884 gas changes)',
          ],
          snippet: {
            lang: 'solidity',
            code: `function sendEth(address payable to, uint256 amount) internal {
    (bool ok, ) = to.call{value: amount}("");
    if (!ok) revert EthTransferFailed();
}`,
            caption: 'Safe ETH forwarding with explicit success check (always call AFTER state updates)',
          },
          practice:
            'Write a contract that accepts ETH via `receive()`, rejects zero-value deposits, and lets depositors withdraw via `.call{value: ...}("")`; test both EOA and rejecting-contract recipients in Foundry.',
        },
        {
          id: 'foundry-workflow-and-testing',
          title: 'Foundry workflow: forge, cast, anvil, and Solidity tests',
          summary:
            'Foundry is the modern industry-standard Solidity toolchain because it compiles with Rust speed and lets you write unit, fuzz, and invariant tests right in Solidity—no brittle JavaScript context switching. Learn `forge init`, `forge test -vvvv` (full call traces showing every internal opcode and revert reason), `cast` for CLI RPC inspection, and `anvil` for instant local chains. Cheatcodes on `vm` (`vm.prank`, `vm.deal`, `vm.warp`, `vm.expectRevert`) let you simulate attackers, time jumps, and exact revert selectors deterministically.',
          topics: [
            'Project layout (`src/`, `test/`, `script/`, `foundry.toml`)',
            'Writing `Test` contracts with `setUp()`, `assertEq`, and `forge test -vvvv` traces',
            'Essential cheatcodes: `vm.prank`, `vm.startPrank`, `vm.deal`, `vm.warp`, `vm.roll`',
            'Testing specific custom errors with `vm.expectRevert(abi.encodeWithSelector(...))`',
            'Gas snapshots (`forge snapshot`) and gas reports (`--gas-report`)',
          ],
          snippet: {
            lang: 'solidity',
            code: `// test/Vault.t.sol (Foundry)
function test_WithdrawRevertsWhenOverdrawn() public {
    vm.deal(alice, 1 ether);
    vm.prank(alice);
    vault.deposit{value: 1 ether}();

    vm.prank(alice);
    vm.expectRevert(abi.encodeWithSelector(InsufficientBalance.selector, 1 ether, 2 ether));
    vault.withdraw(2 ether);
}`,
            caption: 'Foundry test simulating an attacker/user and asserting an exact custom error',
          },
          practice:
            'Initialize a Foundry project (`forge init`), write 6 unit tests using `vm.deal`, `vm.prank`, `vm.warp`, and `vm.expectRevert`, and generate a baseline `.gas-snapshot`.',
        },
      ],
    },
    {
      level: 'core',
      title: 'Token standards, ABI encoding, access control, and fuzzing',
      goal: 'Compose secure ERC-20/ERC-721 contracts, handle low-level ABI calls safely, enforce least-privilege access control, and write Foundry fuzz tests.',
      checkpoint:
        'Build an ERC-20 escrow and timelocked staking contract using OpenZeppelin interfaces and SafeERC20, verified by Foundry unit tests, stateless fuzz tests (1,000+ runs), and a mainnet fork test.',
      lessons: [
        {
          id: 'inheritance-interfaces-and-erc20',
          title: 'Inheritance, interfaces, and real-world ERC-20 pitfalls',
          summary:
            'Solidity supports C3-linearized multiple inheritance (`is Ownable, ReentrancyGuard`) and clean external `interface` definitions. While ERC-20 looks trivial (`transfer`, `approve`, `transferFrom`), production DeFi breaks constantly on weird real tokens: USDT returns NO boolean from `transfer` (violating strict ERC-20), fee-on-transfer tokens deliver less than requested, and rebasing tokens change balances between blocks. Always wrap external token transfers with OpenZeppelin’s `SafeERC20` and measure actual balance deltas if supporting arbitrary tokens.',
          topics: [
            'C3 inheritance linearization, `virtual`, `override`, and `super`',
            'ERC-20 core interface, `decimals` (6 for USDC vs 18 for WETH), and allowance race conditions',
            'Weird ERC-20 behaviors: missing bool return (USDT), fee-on-transfer, 0-value reverts',
            'Using OpenZeppelin `SafeERC20` (`safeTransfer`, `safeTransferFrom`)',
            'Measuring before/after `balanceOf(address(this))` for untrusted tokens',
          ],
          snippet: {
            lang: 'solidity',
            code: `using SafeERC20 for IERC20;

function depositToken(IERC20 token, uint256 amount) external {
    uint256 beforeBal = token.balanceOf(address(this));
    token.safeTransferFrom(msg.sender, address(this), amount);
    uint256 received = token.balanceOf(address(this)) - beforeBal;
    balances[msg.sender] += received; // Safe for fee-on-transfer & USDT
}`,
            caption: 'Defending against USDT non-standard returns and fee-on-transfer tokens',
          },
          practice:
            'Write a mock USDT-like token whose `transfer()` returns nothing (no bool), demonstrate why a naive `IERC20.transfer()` call reverts on it, and fix it with `SafeERC20` verified in Foundry.',
        },
        {
          id: 'erc721-erc1155-and-safe-callbacks',
          title: 'ERC-721, ERC-1155, and callback reentrancy surfaces',
          summary:
            'Non-fungible (ERC-721) and semi-fungible (ERC-1155) token standards add receiver hooks (`onERC721Received`, `onERC1155Received`) during `_safeMint` and `safeTransferFrom` so tokens are not accidentally locked inside contracts that cannot move them. Crucially, those hooks hand execution control to an untrusted recipient contract mid-transaction! Calling `_safeMint` before updating a user’s minted count or payment state opens an immediate reentrancy vulnerability that lets an attacker mint past per-wallet caps.',
          topics: [
            'ERC-721 ownership, approvals, tokenURI metadata, and ERC-165 `supportsInterface`',
            'ERC-1155 batch transfers and shared multi-token ID accounting',
            'Why `_safeMint` and `safeTransferFrom` trigger external receiver callbacks',
            'Updating mint counters BEFORE `_safeMint` to stop callback reentrancy',
            'Merkle-proof allowlists (`MerkleProof.verify`) instead of storing 10,000 addresses on-chain',
          ],
          practice:
            'Write a Foundry exploit test proving that an ERC-721 contract calling `_safeMint` before incrementing `minted[msg.sender]` can be drained past its 1-per-wallet limit via `onERC721Received`, then patch it.',
        },
        {
          id: 'abi-encoding-and-low-level-calls',
          title: 'ABI encoding, selectors, and call vs delegatecall',
          summary:
            'Every contract call encodes a 4-byte function selector (`bytes4(keccak256("transfer(address,uint256)"))`) followed by padded 32-byte ABI arguments. Use `abi.encode`—never `abi.encodePacked`—when hashing multiple dynamic types (`string`, `bytes`, arrays), because `abi.encodePacked("ab", "c")` and `abi.encodePacked("a", "bc")` collide to the exact same bytes! Understand the massive security difference between `call` (runs in target’s storage), `staticcall` (enforces read-only), and `delegatecall` (runs target’s code against YOUR storage—allowing a malicious target to overwrite your owner slot).',
          topics: [
            '4-byte function selectors and ABI head/tail encoding rules',
            '`abi.encode` vs `abi.encodePacked` hash collision vulnerabilities',
            '`abi.encodeCall` compile-time type-safe call encoding',
            'call vs staticcall vs delegatecall execution context (`msg.sender`, storage)',
            'Return-data bombing (bounding return bytes when calling untrusted targets)',
          ],
          snippet: {
            lang: 'solidity',
            code: `// Collision-safe hashing of two dynamic strings:
bytes32 safeHash = keccak256(abi.encode(userRole, resourceName));
// Type-safe external call encoding (checked by compiler):
bytes memory payload = abi.encodeCall(IERC20.transfer, (recipient, amount));`,
            caption: 'Avoiding hash collisions with abi.encode and type-checking selectors with abi.encodeCall',
          },
          practice:
            'Write a Foundry test proving `keccak256(abi.encodePacked("aa", "b")) == keccak256(abi.encodePacked("a", "ab"))`, then verify `abi.encode` produces distinct hashes.',
        },
        {
          id: 'access-control-and-governance',
          title: 'Access control, 2-step ownership, and timelocks',
          summary:
            'Broken access control—a missing `onlyOwner`, an unprotected `initialize()`, or a single compromised EOA admin key—accounts for hundreds of millions in real DeFi exploits. Prefer `Ownable2Step` (new owner must actively accept ownership, preventing accidental transfers to a typo address), split privileges with role-based `AccessControl`, and place sensitive parameter changes or upgrades behind a multi-sig (Safe) plus a 24–48 hour `TimelockController` so users can exit before malicious changes take effect.',
          topics: [
            'Ownable vs Ownable2Step preventing irreversible admin typo lockouts',
            'Role-Based Access Control (RBAC) and least-privilege separation (pauser vs upgrader)',
            'Emergency circuit breakers (`Pausable`)—what should pause vs stay withdrawable',
            'TimelockController delay queues and multi-sig operational security',
            'Why `tx.origin` must NEVER be used for authorization (phishing attack)',
          ],
          practice:
            'Write a Foundry exploit demonstrating how a contract checking `require(tx.origin == owner)` is drained when the owner interacts with an innocent-looking phishing contract, then migrate it to `msg.sender` + `Ownable2Step`.',
        },
        {
          id: 'pull-payments-and-dos-resistance',
          title: 'Pull-over-push payments and DoS resilience',
          summary:
            'Whenever a contract distributes ETH or tokens to multiple users—auctions, dividends, escrow refunds—pushing funds in a loop lets a single malicious recipient revert inside its `receive()` fallback and permanently brick the entire protocol for everyone else. Use the pull-over-push pattern: credit pending balances in a mapping and let each user withdraw their own funds in an isolated transaction. Also check for dust-griefing and force-fed ETH via `selfdestruct` or coinbase rewards, which can break strict `address(this).balance == totalDeposits` invariants.',
          topics: [
            'Push-payment DoS (reverting receiver or gas-griefing fallback)',
            'Pull-over-push pending-withdrawal ledger design',
            'Force-fed ETH (`selfdestruct`, precomputed CREATE2 address, validator rewards)',
            'Why strict `address(this).balance == accounted` checks break protocols',
            'Designing bounded pagination or O(1) accumulator math (MasterChef reward-per-share)',
          ],
          practice:
            'Build an auction contract where a malicious bidder contract reverts on receiving ETH refunds, prove a naive push-refund auction gets permanently stuck in Foundry, and refactor to pull-based `pendingReturns`.',
        },
        {
          id: 'foundry-fuzz-and-fork-testing',
          title: 'Stateless fuzzing and mainnet fork testing in Foundry',
          summary:
            'Unit tests only exercise values you remember to type; Foundry fuzz tests automatically run any test function with parameters (`function testFuzz_Deposit(uint96 amount)`) across hundreds or thousands of randomized and boundary inputs (`0`, `1`, `type(uint96).max`). Use `bound(x, min, max)` rather than `vm.assume` to shape fuzz domains cleanly without wasting runs, and run fork tests (`forge test --fork-url $RPC_URL`) against real mainnet pools and tokens (USDC, WETH, Uniswap) to catch live integration quirks.',
          topics: [
            'Writing Foundry stateless fuzz tests (`testFuzz_*`) and tuning `fuzz.runs`',
            'Using `bound()` cleanly instead of over-filtering with `vm.assume()`',
            'Fork testing against real mainnet state (`vm.createSelectFork`, `deal`)',
            'Differential fuzzing (`vm.ffi`) comparing Solidity math against Python/Rust oracles',
            'Checking branch and line coverage with `forge coverage`',
          ],
          snippet: {
            lang: 'solidity',
            code: `function testFuzz_DepositAndWithdraw(uint256 amount) public {
    amount = bound(amount, 1, 1_000 ether);
    vm.deal(alice, amount);
    vm.startPrank(alice);
    vault.deposit{value: amount}();
    vault.withdraw(amount);
    vm.stopPrank();
    assertEq(vault.balances(alice), 0);
    assertEq(alice.balance, amount);
}`,
            caption: 'Foundry stateless fuzz test using bound() to explore deposit/withdraw edge values',
          },
          practice:
            'Add five `testFuzz_*` tests using `bound()` to your escrow/staking contract, run 2,000 fuzz iterations (`forge test --fuzz-runs 2000`), and inspect gaps with `forge coverage`.',
        },
      ],
    },
    {
      level: 'advanced',
      title: 'Smart contract security, DeFi math, proxies, and invariants',
      goal: 'Defend contracts against reentrancy, precision loss, oracle manipulation, signature replay, and proxy storage collisions, verified by stateful invariant fuzzing.',
      checkpoint:
        'Build an ERC-4626 tokenized vault with virtual offset inflation protection, EIP-712 signed permits, and a Foundry stateful invariant test suite + Slither clean pass proving solvency across 50,000 randomized call sequences.',
      lessons: [
        {
          id: 'reentrancy-and-cei-defense',
          title: 'Reentrancy attacks (single, cross-function, read-only) and defenses',
          summary:
            'Reentrancy is the most infamous vulnerability class in smart contract history, happening whenever a contract makes an external call (ETH `.call`, ERC-721/1155 hooks, ERC-777 callbacks) before finishing its own state updates. Attackers can re-enter the same function, call a *different* function sharing stale state (cross-function reentrancy), or read an inconsistent view function from a third-party lending protocol mid-withdrawal (read-only reentrancy). Defend in depth: always enforce Checks-Effects-Interactions (CEI) strictly AND add a `ReentrancyGuard` mutex (using EIP-1153 transient storage on Cancun+ chains for cheap locks).',
          topics: [
            'Classic single-function reentrancy (The DAO pattern)',
            'Cross-function and cross-contract reentrancy on shared accounting state',
            'Read-only reentrancy targeting stale `view` share-price getters',
            'Checks-Effects-Interactions (CEI) ordering discipline',
            'Non-reentrant mutex locks (`ReentrancyGuard` and EIP-1153 `ReentrancyGuardTransient`)',
          ],
          snippet: {
            lang: 'solidity',
            code: `function withdraw(uint256 amount) external nonReentrant {
    uint256 bal = balances[msg.sender];
    if (amount > bal) revert InsufficientBalance(bal, amount); // 1. Checks
    balances[msg.sender] = bal - amount;                      // 2. Effects FIRST
    (bool ok, ) = msg.sender.call{value: amount}("");         // 3. Interactions LAST
    if (!ok) revert EthTransferFailed();
}`,
            caption: 'Defense-in-depth withdrawal combining Checks-Effects-Interactions and nonReentrant',
          },
          practice:
            'Write a Foundry test suite containing both a vulnerable vault + attacker contract proving full ETH drain via reentrancy, and a cross-function reentrancy PoC, then verify CEI + `ReentrancyGuard` stops both.',
        },
        {
          id: 'fixed-point-rounding-and-vault-inflation',
          title: 'DeFi fixed-point math, rounding direction, and ERC-4626 inflation attacks',
          summary:
            'Because Solidity has no floats, DeFi protocols represent fractions as scaled integers (`1e18` WAD, `1e27` RAY) using overflow-safe 512-bit intermediate math (`Math.mulDiv`). Always round *against the user and in favor of the protocol*: round shares DOWN on deposit/mint-out and round assets UP on withdraw/redeem-in so attackers cannot extract free dust by looping tiny deposits. On ERC-4626 share vaults, a classic first-depositor inflation attack mints 1 wei of shares and donates 10 ETH directly to skew the share price—defeat it using virtual shares/assets offsets (OpenZeppelin’s `_decimalsOffset`) or dead initial shares.',
          topics: [
            'WAD (1e18) / RAY (1e27) fixed-point scaling and `Math.mulDiv` 512-bit intermediate precision',
            'Rounding direction rule: always round in favor of the vault/protocol',
            'ERC-4626 first-depositor donation / share-inflation attack mechanics',
            'Mitigating inflation via virtual offsets (`_decimalsOffset`) or dead shares',
            'Checking zero-share minting (`if (shares == 0) revert ZeroShares()`)',
          ],
          snippet: {
            lang: 'solidity',
            code: `// Virtual offset (+1e3 shares, +1 asset) defeats ERC-4626 inflation attacks
function previewDeposit(uint256 assets) public view returns (uint256) {
    return Math.mulDiv(assets, totalSupply() + 1e3, totalAssets() + 1, Math.Rounding.Floor);
}
function previewWithdraw(uint256 assets) public view returns (uint256) {
    return Math.mulDiv(assets, totalSupply() + 1e3, totalAssets() + 1, Math.Rounding.Ceil);
}`,
            caption: 'Protocol-favorable rounding (Floor on deposit, Ceil on withdraw) with virtual offsets',
          },
          practice:
            'Write a Foundry PoC executing the ERC-4626 first-depositor donation attack against a naive vault to steal half of Bob’s deposit, then add virtual share offsets and prove Bob loses zero principal.',
        },
        {
          id: 'oracles-and-flash-loan-defenses',
          title: 'Flash loans, spot-price manipulation, and oracle hardening',
          summary:
            'Flash loans let any attacker borrow tens of millions of dollars with zero collateral for a single atomic transaction, distorting any AMM spot reserve ratio (`reserve1 / reserve0`) trivially before repaying in the same block. Never price collateral from a single-block AMM spot price; use decentralized feeds like Chainlink with strict staleness, positive-answer, and L2 sequencer-uptime checks, or manipulation-resistant multi-block TWAPs. Assume every public function can be called mid-flash-loan with infinite temporary capital.',
          topics: [
            'How atomic flash loans turn capital-intensive price manipulation into zero-capital attacks',
            'Why `getReserves()` spot prices are broken for collateral valuation',
            'Hardening Chainlink `latestRoundData()` (check `answer > 0`, `updatedAt` staleness, sequencer feed)',
            'Uniswap v3 geometric TWAP oracles and multi-block cost of manipulation',
            'Circuit breakers and fallback oracle sanity bounds',
          ],
          snippet: {
            lang: 'solidity',
            code: `(, int256 price, , uint256 updatedAt, ) = priceFeed.latestRoundData();
if (price <= 0) revert InvalidOraclePrice();
if (block.timestamp - updatedAt > MAX_STALE_DELAY) revert StaleOraclePrice();
uint256 price18 = uint256(price) * (10 ** (18 - priceFeed.decimals()));`,
            caption: 'Validating Chainlink oracle positivity, staleness, and decimal normalization',
          },
          practice:
            'Build a mock AMM + lending pool in Foundry, write an exploit showing a flash-loan swap inflating collateral price to borrow the entire pool, then switch to a staleness-checked oracle and verify the exploit fails.',
        },
        {
          id: 'signatures-eip712-and-replay',
          title: 'ECDSA signatures, EIP-712 typed data, and replay protection',
          summary:
            'Off-chain signatures power gasless approvals (EIP-2612 Permit), orderbooks, and meta-transactions, but raw `ecrecover` is a security minefield. Always sign structured EIP-712 typed data bound to a domain separator containing `block.chainid` and `address(this)` (preventing cross-chain and cross-contract replay), consume per-user `nonces[signer]++` (preventing same-chain replay), check `deadline >= block.timestamp`, reject `signer == address(0)` (what `ecrecover` returns on invalid input!), and enforce low-`s` canonical signatures via OpenZeppelin `ECDSA.recover` to stop signature malleability.',
          topics: [
            'EIP-712 domain separator (`name`, `version`, `chainId`, `verifyingContract`)',
            'Per-user nonces and deadlines to prevent replay and stale execution',
            '`ecrecover` returning `address(0)` on failure and signature `s`-malleability',
            'Using OpenZeppelin `ECDSA.recover` and `SignatureChecker` (ERC-1271 smart wallets)',
            'Dynamic chainId recomputation in domain separators after hard forks',
          ],
          snippet: {
            lang: 'solidity',
            code: `if (block.timestamp > deadline) revert ExpiredSignature();
bytes32 structHash = keccak256(abi.encode(CLAIM_TYPEHASH, user, amount, nonces[user]++, deadline));
address signer = ECDSA.recover(_hashTypedDataV4(structHash), signature);
if (signer != trustedIssuer) revert InvalidSignature();`,
            caption: 'EIP-712 voucher verification consuming a nonce and rejecting malleable signatures',
          },
          practice:
            'Implement an EIP-712 signed voucher claimer in Solidity, generate real signatures in Foundry using `vm.sign(privateKey, digest)`, and test rejection of replayed nonces, expired deadlines, wrong chain IDs, and malleable signatures.',
        },
        {
          id: 'upgradeable-proxies-and-storage-layout',
          title: 'Upgradeable proxies, EIP-1967 slots, and storage collisions',
          summary:
            'Upgradeable contracts route calls from a fixed Proxy to a swappable Implementation via `delegatecall`, which means the Proxy’s storage layout must stay strictly append-only across every upgrade forever. Reordering a state variable, inserting one in the middle of a base contract, or forgetting `_disableInitializers()` in the implementation’s constructor can corrupt balances or let an attacker hijack the implementation directly. Store admin/implementation pointers in EIP-1967 hashed slots (`keccak256("eip1967.proxy.implementation") - 1`) or ERC-7201 namespaced storage structs.',
          topics: [
            'Transparent Proxy vs UUPS (EIP-1822) vs Beacon Proxy architectures',
            'EIP-1967 unstructured storage slots preventing proxy/implementation clashes',
            'Why constructors do not run on proxy storage: `initializer` and `_disableInitializers()`',
            'Storage layout compatibility (`forge inspect Contract storageLayout`) and ERC-7201 namespaces',
            'Why `selfdestruct` or `delegatecall` inside implementations can brick UUPS proxies',
          ],
          practice:
            'Deploy a UUPS-upgradeable vault in Foundry, verify `_disableInitializers()` blocks direct implementation takeover, upgrade to V2 adding a new state variable safely, and inspect storage layouts with `forge inspect`.',
        },
        {
          id: 'stateful-invariants-and-slither',
          title: 'Stateful invariant fuzzing in Foundry and Slither static analysis',
          summary:
            'Most real DeFi exploits require a multi-step sequence—deposit, borrow, donate, withdraw, liquidate—that single-call unit tests miss. Foundry’s stateful invariant fuzzer calls random sequences of handler functions across hundreds of simulated users and asserts protocol invariants (like `vault.totalAssets() >= sumOfUserClaims`) after EVERY call. Combine Foundry invariants with Slither static analysis to automatically catch unchecked return values, shadowed state variables, and reentrancy paths in CI.',
          topics: [
            'Writing handler-based Foundry invariant tests (`invariant_*`, `targetContract`)',
            'Ghost variables inside handlers to track expected global conservation laws',
            'Inspecting shrunk failing call sequences printed by Foundry on invariant breaks',
            'Running Slither (`slither .`) and triaging real findings vs false positives',
            'Defining core DeFi invariants: solvency, conservation of value, monotonicity, access bounds',
          ],
          snippet: {
            lang: 'solidity',
            code: `// Foundry stateful invariant test verifying vault solvency across random call sequences
function invariant_VaultAlwaysSolvent() public view {
    assertGe(address(vault).balance, handler.ghost_totalDeposited() - handler.ghost_totalWithdrawn());
}`,
            caption: 'Stateful invariant asserting ETH solvency against handler ghost accounting',
          },
          practice:
            'Write a Handler contract exposing bounded `deposit`, `withdraw`, and `accrueYield` actions for your vault and run a 256-run × 100-depth Foundry invariant campaign verifying solvency and share conservation.',
        },
      ],
    },
    {
      level: 'expert',
      title: 'EVM internals, Yul assembly, gas engineering, and formal verification',
      goal: 'Optimize storage and bytecode down to EVM opcodes, write safe inline Yul, apply formal verification, and run full smart-contract security audits.',
      checkpoint:
        'Audit and optimize a complex DeFi protocol (AMM or lending vault): pack storage slots, write a verified inline Yul helper or EIP-1167 clone factory, prove a core solvency property with Halmos/SMTChecker, and produce a written security report.',
      lessons: [
        {
          id: 'evm-storage-packing-and-gas',
          title: 'EVM storage layout, slot packing, and transient storage',
          summary:
            'Every EVM storage slot holds 32 bytes; a cold `SLOAD` costs 2,100 gas and writing a non-zero slot from zero (`SSTORE`) costs 20,000 gas (EIP-2929). Packing adjacent struct fields like `(address owner; uint64 expiry; uint32 nonce;)` into a single 32-byte slot cuts storage writes in half, while Cancun’s EIP-1153 transient storage (`tstore`/`tload`, ~100 gas, automatically cleared at transaction end) revolutionizes reentrancy locks and Uniswap-v4-style flash accounting. Always measure gas changes with `forge snapshot --diff`—micro-optimizations that hurt readability or introduce overflow risk are terrible trades.',
          topics: [
            '32-byte storage slot packing order and mapping/array slot keccak formulas',
            'EIP-2929 cold vs warm access lists and EIP-3529 gas refund rules',
            'EIP-1153 transient storage (`tstore`/`tload`) for cheap locks and flash accounting',
            'Custom errors, `calldata`, unchecked loop increments, and bitmap flags',
            'Never trading security invariants for minor gas savings',
          ],
          snippet: {
            lang: 'solidity',
            code: `// Packs 20 + 8 + 4 = 32 bytes into ONE single EVM storage slot!
struct PackedOrder {
    address maker;   // 20 bytes
    uint64  expiry;  //  8 bytes
    uint32  nonce;   //  4 bytes
}`,
            caption: 'Packing three struct fields into one 32-byte EVM storage slot',
          },
          practice:
            'Refactor an unpacked 4-slot struct into 1 packed 32-byte slot plus a transient-storage reentrancy guard, then measure exact deployment and call gas savings using `forge snapshot --diff`.',
        },
        {
          id: 'yul-assembly-and-evm-opcodes',
          title: 'Inline Yul assembly and EVM memory safety',
          summary:
            'Inline `assembly { ... }` (Yul) gives direct access to EVM opcodes (`calldataload`, `mload`, `mstore`, `sload`, `keccak256`, `returndatacopy`), enabling ultra-efficient custom errors, compact clone factories, and zero-allocation hashing. Respect Solidity’s memory layout strictly: scratch space lives at `0x00..0x3f`, the free memory pointer sits at `0x40`, and the zero slot sits at `0x60`. Corrupting `0x40` or `0x60` causes bizarre silent corruption in surrounding Solidity code—and remember arithmetic inside `assembly` is UNCHECKED!',
          topics: [
            'EVM stack machine, 256-bit words, and core opcodes (`mload`, `mstore`, `sload`, `call`)',
            'Solidity memory map: scratch (`0x00..0x3f`), free pointer (`0x40`), zero slot (`0x60`)',
            'Using `assembly ("memory-safe")` responsibly and scratch-space hashing',
            'Why Yul arithmetic (`add`, `sub`, `mul`) wraps silently without 0.8 overflow checks',
            'Auditing assembly blocks line-by-line with differential fuzzing against pure Solidity',
          ],
          snippet: {
            lang: 'solidity',
            code: `function hashPair(bytes32 a, bytes32 b) internal pure returns (bytes32 h) {
    assembly ("memory-safe") {
        mstore(0x00, a) // Safe use of Solidity scratch space 0x00..0x3f
        mstore(0x20, b)
        h := keccak256(0x00, 0x40)
    }
}`,
            caption: 'Memory-safe inline Yul hashing two words in scratch space',
          },
          practice:
            'Write a scratch-space Yul `hashPair` and custom-error revert helper, then write a Foundry differential fuzz test proving bit-for-bit equivalence with `keccak256(abi.encode(a, b))` across 10,000 inputs.',
        },
        {
          id: 'create2-and-minimal-clones',
          title: 'CREATE2 deterministic addresses and EIP-1167 minimal clones',
          summary:
            'Factory contracts like Uniswap pools and smart-wallet deployers use `CREATE2` so a contract’s address can be predicted off-chain before deployment from `(0xff, deployer, salt, keccak256(initCode))`. When deploying thousands of identical vaults or user wallets, EIP-1167 minimal proxy clones deploy just 45 bytes of runtime bytecode that `delegatecall`s every invocation to a single shared implementation—slashing deployment gas by over 90%. Watch out for `salt` front-running if user-supplied salts are not bound to `msg.sender`.',
          topics: [
            'CREATE vs CREATE2 address derivation formula',
            'Counterfactual smart-wallet deployment (funding an address before deploying code)',
            'EIP-1167 45-byte minimal proxy bytecode mechanics',
            'Preventing CREATE2 salt front-running by hashing `msg.sender` into the salt',
            'Metamorphic contract risks (and how EIP-6780 restricted `selfdestruct`)',
          ],
          practice:
            'Implement a CREATE2 EIP-1167 clone factory in Solidity, compute the predicted address off-chain in Foundry, pre-fund that counterfactual address with 1 ETH, then deploy the clone and verify it controls the ETH.',
        },
        {
          id: 'account-abstraction-erc4337',
          title: 'Account Abstraction (ERC-4337) and meta-transactions',
          summary:
            'Traditional EOAs force users to manage raw seed phrases and hold native ETH for gas on every chain. ERC-4337 introduces smart contract accounts executing `UserOperation` bundles through a singleton `EntryPoint` contract, supporting passkey/multi-sig validation, batched approvals + swaps in one click, session keys, and sponsored gas via `Paymaster` contracts. Security here centers on validating `msg.sender == address(entryPoint)` strictly and bounding validation-phase gas so bundlers cannot be DoSed.',
          topics: [
            'ERC-4337 lifecycle: UserOperation, Bundler, EntryPoint, Smart Account, Paymaster',
            'Separating signature validation (`validateUserOp`) from execution',
            'ERC-1271 smart-contract signature verification (`isValidSignature`)',
            'Paymaster sponsorship accounting and griefing protection',
            'EIP-7702 overview (delegating EOA execution to smart contract code)',
          ],
          practice:
            'Implement a minimal smart account implementing `validateUserOp` + ERC-1271 `isValidSignature` + batched `executeBatch`, and write Foundry tests verifying only the EntryPoint or owner can trigger execution.',
        },
        {
          id: 'formal-verification-and-symbolic',
          title: 'Symbolic execution and formal verification (Halmos & SMTChecker)',
          summary:
            'Fuzzing tests thousands of random inputs, but symbolic execution and formal verification use SMT solvers (Z3/Bitwuzla) to mathematically check ALL `2^256` possible inputs for a given path depth. Halmos runs directly on your existing Foundry test files (`check_*` prefix), turning familiar Foundry assertions into symbolic proofs that expose subtle 1-in-a-billion arithmetic overflows, rounding edge cases, or broken access-control conditions automatically.',
          topics: [
            'Fuzzing vs symbolic execution vs unbounded formal verification',
            'Writing Halmos symbolic tests (`check_*`) inside Foundry suites',
            'Solidity built-in `SMTChecker` (`pragma experimental SMTChecker` / compiler model-checker flags)',
            'Proving algebraic conservation laws and zero-loss withdrawal bounds',
            'Managing path explosion by bounding loops and abstracting external calls',
          ],
          snippet: {
            lang: 'solidity',
            code: `// Symbolic test run by Halmos proving round-trip never inflates user assets
function check_DepositRedeemNoFreeProfit(uint128 assets) public {
    vm.assume(assets > 0);
    uint256 shares = vault.previewDeposit(assets);
    uint256 back   = vault.previewRedeem(shares);
    assert(back <= assets);
}`,
            caption: 'Halmos symbolic property verifying rounding never lets a user extract profit',
          },
          practice:
            'Write symbolic `check_*` properties for your fixed-point fee math and vault deposit/redeem round-trip (`redeem(deposit(x)) <= x`), proving no input can ever mint more assets back than deposited.',
        },
        {
          id: 'security-audits-and-production-ops',
          title: 'Smart contract audit methodology and deployment checklists',
          summary:
            'Shipping immutable financial code demands a formal security mindset: threat modeling, invariant specification, line-by-line manual auditing, independent peer review, and staged mainnet rollouts with TVL caps and monitoring. Audit systematically by checking trust boundaries, external call ordering, arithmetic rounding, weird token integrations, cross-chain assumptions, and upgrade paths. Always verify deployed bytecode on block explorers (`forge verify-contract`) and rehearse deployments on testnets/forks using deterministic Foundry `Script` contracts.',
          topics: [
            'Structured audit checklist: access control, CEI, math/rounding, oracles, tokens, upgrades, DoS',
            'Writing reproducible Foundry exploit PoCs for every finding (Critical/High/Med/Low)',
            'Deterministic deployment scripts (`forge script --broadcast --verify`)',
            'Staged launch safety: deposit caps, timelocks, monitoring alerts, and bug bounties',
            'Post-mortem analysis of landmark hacks (The DAO, Euler, Curve read-only reentrancy)',
          ],
          practice:
            'Audit one intentionally vulnerable contract (e.g., from Damn Vulnerable DeFi or Ethernaut), write a clean Foundry PoC proving the exploit on a local fork, fix the vulnerability, and write a concise audit report.',
        },
      ],
    },
  ],
  projects: [
    {
      id: 'sol-timelocked-vault',
      title: 'Hardened Multi-User ETH Savings Vault with Foundry Test Suite',
      level: 'foundation',
      pitch:
        'Build a multi-user Ether vault with per-deposit time locks, emergency withdrawal penalties, custom errors, and indexed events. Back every branch with a thorough Foundry unit and revert test suite plus a gas snapshot.',
      skills: ['Foundry (`forge test`)', 'custom errors', 'Checks-Effects-Interactions', 'safe ETH `.call`'],
      milestones: [
        'Implement deposit, time-locked withdraw, and event emissions with strict CEI ordering.',
        'Test time progression (`vm.warp`), unauthorized callers (`vm.prank`), and rejecting receivers.',
        'Hit 100% branch coverage in `forge coverage` and baseline gas with `forge snapshot`.',
      ],
      stretch: 'Add a malicious reverting receiver test proving one broken user never blocks other depositors.',
    },
    {
      id: 'sol-multisig-wallet',
      title: 'M-of-N On-Chain Multi-Signature Wallet',
      level: 'foundation',
      pitch:
        'Implement an M-of-N multi-signature treasury contract where owners propose, confirm, revoke, and execute arbitrary ETH or contract calls only after reaching threshold approval. Defend rigorously against double-confirmation, reentrancy, and zero-address owners.',
      skills: ['access control', 'arbitrary `.call` execution', 'reentrancy protection', 'Foundry testing'],
      milestones: [
        'Validate unique non-zero owners and `0 < threshold <= owners.length` in the constructor.',
        'Implement submit, confirm, revoke, and execute (marking `executed = true` BEFORE external `.call`).',
        'Write Foundry tests including a reentrancy-attempt callback and threshold-boundary checks.',
      ],
      stretch: 'Allow owners to execute a multi-sig transaction that safely adds/removes owners or changes threshold.',
    },
    {
      id: 'sol-merkle-airdrop-erc20',
      title: 'Merkle-Proof ERC-20 Airdrop with Bitmap Claim Tracking',
      level: 'core',
      pitch:
        'Distribute an ERC-20 token to 10,000+ eligible addresses using a single 32-byte Merkle root and packed 256-bit claim bitmaps instead of storing addresses on-chain. Prove resistance to double-claims, second-preimage attacks, and malformed proofs in Foundry.',
      skills: ['Merkle trees', 'bit-packed storage bitmaps', 'ERC-20 & SafeERC20', 'Foundry fuzzing'],
      milestones: [
        'Use double-hashed leaves (`keccak256(bytes.concat(keccak256(abi.encode(idx, addr, amt))))`) to prevent second-preimage attacks.',
        'Track claimed indices in a `mapping(uint256 => uint256)` 256-bit bitmap to cut SSTORE gas.',
        'Write Foundry unit and fuzz tests verifying valid proofs succeed once and any tampered proof reverts.',
      ],
      stretch: 'Add an owner sweep function locked behind a 30-day claim expiry window.',
    },
    {
      id: 'sol-reentrancy-exploit-lab',
      title: 'Smart Contract Attack & Defense Lab (Reentrancy, tx.origin, DoS)',
      level: 'core',
      pitch:
        'Construct a dedicated Foundry security repository containing four paired contracts (vulnerable vs hardened): classic reentrancy, cross-function reentrancy, ERC-721 `_safeMint` reentrancy, and push-payment auction DoS. Every pair includes a passing exploit PoC against the vulnerable version and a failing exploit test against the patched version.',
      skills: ['reentrancy PoCs', 'CEI + ReentrancyGuard', 'ERC-721 callback security', 'Foundry exploit testing'],
      milestones: [
        'Write working Foundry exploit contracts draining the vulnerable ETH vault and over-minting the vulnerable NFT.',
        'Demonstrate push-auction DoS with a reverting bidder contract.',
        'Patch all four with CEI, `ReentrancyGuard`, and pull-payments and verify every exploit reverts cleanly.',
      ],
      stretch: 'Add a read-only reentrancy scenario where a separate lending contract reads a stale price mid-callback.',
    },
    {
      id: 'sol-escrow-dispute-safeerc20',
      title: 'ERC-20 Milestone Escrow with Weird-Token Hardening',
      level: 'core',
      pitch:
        'Build a freelance milestone escrow supporting arbitrary ERC-20 tokens, an independent arbiter for disputes, and timeout auto-refunds. Harden it specifically against non-standard tokens (missing bool return like USDT, fee-on-transfer tokens) using SafeERC20 and balance-delta accounting.',
      skills: ['SafeERC20', 'weird ERC-20 defense', 'state machine security', 'Foundry fork & fuzz tests'],
      milestones: [
        'Implement Funded → Released / Disputed / Refunded state machine with pull-based withdrawals.',
        'Measure actual received tokens via before/after `balanceOf` and wrap calls in `SafeERC20`.',
        'Write Foundry tests against mock USDT (no bool return), mock fee-on-transfer tokens, and fuzz amounts.',
      ],
      stretch: 'Add EIP-712 off-chain signed milestone approvals so the buyer pays zero gas until final release.',
    },
    {
      id: 'sol-eip712-orderbook-swap',
      title: 'EIP-712 Gasless OTC Swap & Signature Security Suite',
      level: 'advanced',
      pitch:
        'Build a peer-to-peer ERC-20 swap settlement contract where makers sign structured EIP-712 limit orders off-chain and takers fill them on-chain. Enforce chain-bound domain separators, cancelable nonces, deadlines, and canonical low-s ECDSA recovery.',
      skills: ['EIP-712 typed data', 'ECDSA malleability defense', 'replay protection', 'Foundry `vm.sign`'],
      milestones: [
        'Implement EIP-712 domain separator and struct hashing matching the official specification.',
        'Support partial fills, nonce cancellation, and strict deadline expiration.',
        'Write Foundry security tests attacking signature replay, malleability (`n - s`), cross-chain replay, and zero-address signer.',
      ],
      stretch: 'Support ERC-1271 smart-contract wallet makers via OpenZeppelin `SignatureChecker`.',
    },
    {
      id: 'sol-erc4626-inflation-hardened-vault',
      title: 'Inflation-Hardened ERC-4626 Yield Vault with Invariant Fuzzing',
      level: 'advanced',
      pitch:
        'Implement a spec-compliant ERC-4626 tokenized vault with explicit protocol-favorable rounding (`Math.mulDiv`) and virtual share/asset inflation defense. Back it with a Foundry handler-based stateful invariant suite proving zero-loss solvency.',
      skills: ['ERC-4626 standard', 'fixed-point rounding', 'inflation-attack defense', 'Foundry invariant fuzzing'],
      milestones: [
        'Implement `deposit`, `mint`, `withdraw`, `redeem`, and `preview*` with exact rounding directions.',
        'Write a Foundry PoC confirming the first-depositor donation attack fails to steal user funds.',
        'Run a stateful invariant suite (deposit/redeem/donate/yield) asserting solvency across 50,000 calls and pass Slither cleanly.',
      ],
      stretch: 'Verify the rounding round-trip invariant symbolically using Halmos `check_*` tests.',
    },
    {
      id: 'sol-uups-timelocked-governance',
      title: 'UUPS Upgradeable Treasury Behind Timelock & Storage-Layout CI',
      level: 'advanced',
      pitch:
        'Architect an upgradeable UUPS protocol treasury governed by a 48-hour TimelockController and ERC-7201 namespaced storage. Prove through Foundry tests that uninitialized implementations cannot be hijacked and upgrades preserve every user balance.',
      skills: ['UUPS proxies', 'EIP-1967 / ERC-7201 storage', 'TimelockController', 'upgrade testing'],
      milestones: [
        'Implement V1 with `_disableInitializers()`, `initializer`, and ERC-7201 namespaced storage.',
        'Gate `_authorizeUpgrade` strictly behind the TimelockController delay queue.',
        'Write Foundry tests simulating an attacker trying to initialize the bare implementation and testing a full V1→V2 live upgrade.',
      ],
      stretch: 'Automate storage-layout compatibility checks comparing `forge inspect` JSON outputs between V1 and V2.',
    },
    {
      id: 'sol-constant-product-amm',
      title: 'Constant-Product AMM (x·y=k) with TWAP Oracle & Flash Swaps',
      level: 'expert',
      pitch:
        'Build a Uniswap-v2-inspired decentralized exchange featuring LP share tokens, dead minimum liquidity lock (`1000 wei`), and optimistic flash swaps guarded by reentrancy locks. Cumulative price accumulators expose manipulation-resistant TWAP oracles verified in Foundry.',
      skills: ['AMM invariant math', 'flash swaps', 'TWAP accumulators', 'Foundry invariant fuzzing'],
      milestones: [
        'Implement mint, burn, and swap with 0.3% fee verification (`x1 * y1 >= x0 * y0`) and dead initial LP shares.',
        'Support optimistic flash swaps with callback validation and strict `ReentrancyGuardTransient` protection.',
        'Prove the constant-product `k` never decreases and reserves always match balances via Foundry stateful invariants.',
      ],
      stretch: 'Optimize hot swap paths with memory-safe Yul assembly and compare gas via `forge snapshot --diff`.',
    },
    {
      id: 'sol-lending-protocol-audited',
      title: 'Over-Collateralized Lending Pool with Hardened Oracles & Audit Report',
      level: 'expert',
      pitch:
        'Design a minimal over-collateralized lending and liquidation protocol with kinked interest-rate curves, staleness-checked Chainlink oracles, and bad-debt handling. Verify solvency with Foundry stateful invariants, Halmos symbolic checks, and a written security report.',
      skills: ['lending & health factors', 'oracle hardening', 'liquidation mechanics', 'formal & security auditing'],
      milestones: [
        'Implement collateral deposits, interest-accruing borrows, health-factor checks, and partial liquidations.',
        'Harden Chainlink price ingestion against stale timestamps, negative prices, and decimal mismatches.',
        'Run Foundry stateful invariants (total borrows <= total liquidity + bad debt) and publish a structured self-audit report.',
      ],
      stretch: 'Add an EIP-1167 isolated-market factory so new collateral pairs deploy via CREATE2 in minimal gas.',
    },
  ],
  books: [
    {
      title: 'Mastering Ethereum',
      kind: 'book',
      author: 'Andreas M. Antonopoulos & Gavin Wood',
      free: true,
      url: 'https://github.com/ethereumbook/ethereumbook',
      note: 'Foundational deep dive into the EVM, transactions, gas, cryptography, and smart-contract security principles.',
    },
    {
      title: 'Building Secure Smart Contracts (Trail of Bits Guide)',
      kind: 'book',
      author: 'Trail of Bits',
      free: true,
      url: 'https://secure-contracts.com/',
      note: 'Industry-standard manual on threat modeling, invariants, Slither, Echidna fuzzing, and real-world EVM vulnerabilities.',
    },
  ],
  resources: [
    {
      title: 'Solidity Official Documentation',
      kind: 'docs',
      url: 'https://docs.soliditylang.org/',
      free: true,
      note: 'Authoritative language specification, ABI encoding rules, inline Yul reference, and security considerations.',
    },
    {
      title: 'The Foundry Book',
      kind: 'docs',
      url: 'https://book.getfoundry.sh/',
      free: true,
      note: 'Complete reference for forge testing, fuzzing, stateful invariants, cheatcodes, cast, and anvil.',
    },
    {
      title: 'OpenZeppelin Contracts & Security Docs',
      kind: 'docs',
      url: 'https://docs.openzeppelin.com/contracts/',
      free: true,
      note: 'Battle-tested audited implementations of ERC-20/721/4626, AccessControl, SafeERC20, and UUPS proxies.',
    },
    {
      title: 'Ethernaut & Damn Vulnerable DeFi',
      kind: 'practice',
      url: 'https://ethernaut.openzeppelin.com/',
      free: true,
      note: 'Hands-on wargames for practicing reentrancy, delegatecall hijacks, flash loans, and oracle exploits.',
    },
    {
      title: 'evm.codes — Interactive EVM Opcode Reference',
      kind: 'tool',
      url: 'https://www.evm.codes/',
      free: true,
      note: 'Interactive gas schedule, stack diagrams, and opcode playground for low-level EVM and Yul mastery.',
    },
  ],
  related: ['rust', 'typescript', 'javascript', 'webassembly'],
}

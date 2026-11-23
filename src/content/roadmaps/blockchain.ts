import type { Roadmap } from '../schema'

export const roadmap: Roadmap = {
  id: "blockchain",
  title: "Blockchain engineering",
  summary: "Implement and test ledger applications with explicit trust assumptions.",
  visual: "blockchain-chain",
  outcome: "Portfolio evidence: Deliver tested local contracts and an explicit authority model.",
  nodes: [
    {
      id: "digest-functions",
      title: "Digest functions",
      level: "foundation",
      summary: "Check content identity from bytes.",
      topics: ["Digest functions"],
      dependsOn: [],
      languages: ["solidity", "typescript"]
    },
    {
      id: "signatures",
      title: "Signatures",
      level: "foundation",
      summary: "Distinguish signer identity from message validity.",
      topics: ["Signatures"],
      dependsOn: [],
      languages: ["solidity", "typescript"]
    },
    {
      id: "ledger-entries",
      title: "Ledger entries",
      level: "foundation",
      summary: "Verify an ordered sequence of signed records.",
      topics: ["Ledger entries", "Digest functions", "Signatures"],
      dependsOn: ["digest-functions", "signatures"],
      languages: ["solidity", "typescript"]
    },
    {
      id: "state-transitions",
      title: "State transitions",
      level: "core",
      summary: "Derive account balances from accepted transactions.",
      topics: ["State transitions"],
      dependsOn: ["ledger-entries"],
      languages: ["solidity", "typescript"]
    },
    {
      id: "fees",
      title: "Fees",
      level: "core",
      summary: "Describe how execution work is metered.",
      topics: ["Fees"],
      dependsOn: ["digest-functions"],
      languages: ["solidity", "typescript"]
    },
    {
      id: "execution-traces",
      title: "Execution traces",
      level: "core",
      summary: "Follow a local transaction through state changes.",
      topics: ["Execution traces", "State transitions", "Fees"],
      dependsOn: ["state-transitions", "fees"],
      languages: ["solidity", "typescript"]
    },
    {
      id: "contract-storage",
      title: "Contract storage",
      level: "core",
      summary: "Identify persistent state and its owner.",
      topics: ["Contract storage"],
      dependsOn: ["execution-traces"],
      languages: ["solidity", "typescript"]
    },
    {
      id: "interfaces",
      title: "Interfaces",
      level: "core",
      summary: "Specify typed calls and emitted events.",
      topics: ["Interfaces"],
      dependsOn: ["state-transitions"],
      languages: ["solidity", "typescript"]
    },
    {
      id: "contract-tests",
      title: "Contract tests",
      level: "core",
      summary: "Assert state after each permitted operation.",
      topics: ["Contract tests", "Contract storage", "Interfaces"],
      dependsOn: ["contract-storage", "interfaces"],
      languages: ["solidity", "typescript"]
    },
    {
      id: "consensus",
      title: "Consensus",
      level: "advanced",
      summary: "Compare finality assumptions across protocols.",
      topics: ["Consensus"],
      dependsOn: ["contract-tests"],
      languages: ["solidity", "typescript"]
    },
    {
      id: "fork-choice",
      title: "Fork choice",
      level: "advanced",
      summary: "Model competing histories without real funds.",
      topics: ["Fork choice"],
      dependsOn: ["contract-storage"],
      languages: ["solidity", "typescript"]
    },
    {
      id: "confirmation-policy",
      title: "Confirmation policy",
      level: "advanced",
      summary: "Decide when an application displays settlement.",
      topics: ["Confirmation policy", "Consensus", "Fork choice"],
      dependsOn: ["consensus", "fork-choice"],
      languages: ["solidity", "typescript"]
    },
    {
      id: "event-indexing",
      title: "Event indexing",
      level: "advanced",
      summary: "Index logs with block identity.",
      topics: ["Event indexing"],
      dependsOn: ["confirmation-policy"],
      languages: ["solidity", "typescript"]
    },
    {
      id: "reconciliation",
      title: "Reconciliation",
      level: "advanced",
      summary: "Detect replaced blocks during synchronization.",
      topics: ["Reconciliation"],
      dependsOn: ["consensus"],
      languages: ["solidity", "typescript"]
    },
    {
      id: "client-views",
      title: "Client views",
      level: "advanced",
      summary: "Rebuild a view from canonical events.",
      topics: ["Client views", "Event indexing", "Reconciliation"],
      dependsOn: ["event-indexing", "reconciliation"],
      languages: ["solidity", "typescript"]
    },
    {
      id: "governance",
      title: "Governance",
      level: "expert",
      summary: "Identify upgrade authorities and trust assumptions.",
      topics: ["Governance"],
      dependsOn: ["client-views"],
      languages: ["solidity", "typescript"]
    },
    {
      id: "invariant-review",
      title: "Invariant review",
      level: "expert",
      summary: "Specify properties preserved across upgrades.",
      topics: ["Invariant review"],
      dependsOn: ["event-indexing"],
      languages: ["solidity", "typescript"]
    },
    {
      id: "release-review",
      title: "Release review",
      level: "expert",
      summary: "Document recovery and compatibility constraints.",
      topics: ["Release review", "Governance", "Invariant review"],
      dependsOn: ["governance", "invariant-review"],
      languages: ["solidity", "typescript"]
    }
  ],
  projects: [
    {
      id: "blockchain-receipt-verifier",
      title: "Receipt verifier",
      level: "foundation",
      pitch: "Detect a changed record in a synthetic ledger.",
      skills: ["Digest functions", "Signatures", "Ledger entries"]
    },
    {
      id: "blockchain-ledger-viewer",
      title: "Ledger viewer",
      level: "core",
      pitch: "Explain the state delta of a local transfer.",
      skills: ["State transitions", "Fees", "Execution traces"]
    },
    {
      id: "blockchain-local-voucher",
      title: "Local voucher",
      level: "core",
      pitch: "Issue and redeem test vouchers with balance assertions.",
      skills: ["Contract storage", "Interfaces", "Contract tests"]
    },
    {
      id: "blockchain-finality-visualizer",
      title: "Finality visualizer",
      level: "advanced",
      pitch: "Show users how a simulated reorganization changes history.",
      skills: ["Consensus", "Fork choice", "Confirmation policy"]
    },
    {
      id: "blockchain-event-explorer",
      title: "Event explorer",
      level: "advanced",
      pitch: "Recompute local balances after a fixture chain changes.",
      skills: ["Event indexing", "Reconciliation", "Client views"]
    },
    {
      id: "blockchain-contract-review-packet",
      title: "Contract review packet",
      level: "expert",
      pitch: "Deliver tested local contracts and an explicit authority model.",
      skills: ["Governance", "Invariant review", "Release review"]
    }
  ],
  certifications: ["github-actions"],
  books: ["mastering-ethereum", "ddia"]
}


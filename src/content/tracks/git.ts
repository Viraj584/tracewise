import type { Track } from '../schema'

export const gitTrack: Track = {
  id: "git",
  title: "Git from first commit to repository internals",
  summary: "Learn Git by predicting what happens to the working tree, index, references and objects before each operation.",
  visual: "git-three-trees",
  stages: [
    {
      level: "foundation",
      title: "Record a snapshot",
      goal: "Create and inspect a first commit in a disposable repository.",
      checkpoint: "Stage one change, leave another unstaged and explain exactly what the commit contains.",
      lessons: [
        {
          id: "first-commit",
          title: "First commit",
          summary: "A commit records the staged snapshot together with its author and message. Configure a local author identity inside a practice repository before recording your first file.",
          topics: ["git init", "local identity", "index", "commit"],
          practice: "Initialize an empty directory, set a local name and email, add notes.txt and inspect the first commit.",
          snippet: {
            lang: "bash",
            code: "git init -b main\ngit config user.name \"Study Author\"\ngit config user.email \"study@example.org\"\necho \"First observation\" > notes.txt\ngit add notes.txt\ngit commit -m \"Record first observation\""
          }
        },
        {
          id: "three-views-of-a-file",
          title: "Three views of a file",
          summary: "HEAD names a committed snapshot and the index describes the proposed next snapshot. The working tree can differ from both after a second edit.",
          topics: ["HEAD", "index", "working tree", "diffs"],
          practice: "Stage an edit, edit the same line again and predict each diff before reading it.",
          snippet: {
            lang: "bash",
            code: "git diff\ngit diff --cached"
          }
        },
        {
          id: "history-and-selection",
          title: "History and selection",
          summary: "Commits refer to parents by object ID. A branch name resolves to a tip, which lets a traversal discover its ancestors.",
          topics: ["parents", "log", "revision ranges"],
          practice: "Draw a three-commit history and inspect the middle snapshot without switching branches.",
          snippet: {
            lang: "bash",
            code: "git log --oneline --decorate"
          }
        }
      ]
    },
    {
      level: "core",
      title: "Collaborate through references",
      goal: "Integrate a reviewed change and explain how it reaches a remote.",
      checkpoint: "Merge two branches that edit the same line and verify the intended result.",
      lessons: [
        {
          id: "branches-and-merges",
          title: "Branches and merges",
          summary: "A branch is a movable reference to a commit. A three-way merge compares both tips with their common base, while a fast-forward moves a reference to a descendant.",
          topics: ["merge base", "fast-forward", "merge commit"],
          practice: "Create divergent edits in two branches and identify their merge base.",
          snippet: {
            lang: "bash",
            code: "git merge-base main HEAD"
          }
        },
        {
          id: "conflicts",
          title: "Conflicts",
          summary: "A conflicted index retains the base and both sides of an unmerged path. Resolve the intended behavior, stage the result and run the affected tests before completing the merge.",
          topics: ["index stages", "conflict markers", "merge --abort"],
          practice: "Resolve a deliberate text conflict and explain why the combined line is correct.",
          snippet: {
            lang: "bash",
            code: "git status\ngit ls-files -u"
          }
        },
        {
          id: "remotes-and-review",
          title: "Remotes and review",
          summary: "Fetch updates remote-tracking references without merging their contents. GitHub pull requests and GitLab merge requests provide review around those commits.",
          topics: ["origin", "upstream branch", "pull request", "merge request"],
          practice: "Use a local bare remote and two clones to rehearse a review and a fetch.",
          snippet: {
            lang: "bash",
            code: "git remote -v\ngit branch -vv"
          }
        }
      ]
    },
    {
      level: "core",
      title: "Rewrite and recover",
      goal: "Reorganize an unpublished patch series while retaining a recoverable reference.",
      checkpoint: "Recover the original tip of a rewritten branch and compare both patch series.",
      lessons: [
        {
          id: "rebase-and-interactive-rebase",
          title: "Rebase and interactive rebase",
          summary: "Rebase replays changes onto a chosen base, producing new commit IDs when parentage changes. Interactive rebase lets an author reorder, edit or combine unpublished commits.",
          topics: ["pick", "reword", "fixup", "rebase --continue"],
          practice: "Create a safety branch, rebase a local topic and compare the old and new patches.",
          snippet: {
            lang: "bash",
            code: "git branch backup-topic\ngit rebase -i main"
          }
        },
        {
          id: "reflog-and-rescue",
          title: "Reflog and rescue",
          summary: "A reflog records changes to a local reference or HEAD. Create a named branch at a recovered commit while its objects are still available.",
          topics: ["reflog", "detached HEAD", "object reachability"],
          practice: "Create a detached scratch commit, switch away, then rescue it into a branch by its reflog entry.",
          snippet: {
            lang: "bash",
            code: "git reflog --date=local"
          }
        },
        {
          id: "bisect",
          title: "Bisect",
          summary: "Bisect chooses revisions between a known good and bad commit. A test script can mark good, bad or untestable revisions to isolate the first observed behavior change.",
          topics: ["binary search", "exit status", "skip"],
          practice: "Find the first failing commit in a linear fixture history and repeat with a deterministic test script.",
          snippet: {
            lang: "bash",
            code: "git bisect start HEAD known-good"
          }
        }
      ]
    },
    {
      level: "advanced",
      title: "Automate team workflows",
      goal: "Select branch and verification policies that match release constraints.",
      checkpoint: "Demonstrate that a failed required check prevents integration on a test repository.",
      lessons: [
        {
          id: "hooks-and-ci",
          title: "Hooks and CI",
          summary: "Local hooks provide fast feedback but contributors can have different hook installations. CI repeats checks against the exact revision under review.",
          topics: ["pre-commit", "core.hooksPath", "CI status"],
          practice: "required checks are configured by a hosting service; compare a local failure with the CI log for the same test."
        },
        {
          id: "trunk-and-release-branches",
          title: "Trunk and release branches",
          summary: "Trunk-based teams integrate small changes frequently, often behind flags. Git-flow maintains separate development, release and hotfix paths with additional integration work.",
          topics: ["trunk-based development", "git-flow", "feature flags"],
          practice: "Draw the path of a hotfix under each policy and identify where it must be merged back."
        },
        {
          id: "signing-and-trust",
          title: "Signing and trust",
          summary: "A signature binds a commit or annotated tag to a signing key. Verifying it also requires an explicit decision about whose key is trusted.",
          topics: ["signed tags", "SSH signatures", "OpenPGP", "trust policy"],
          practice: "Verify a signed tag with a known public key and document the identity check.",
          snippet: {
            lang: "bash",
            code: "git verify-tag release-demo"
          }
        }
      ]
    },
    {
      level: "advanced",
      title: "Organize large workspaces",
      goal: "Choose repository boundaries and a working-copy strategy for a multi-component project.",
      checkpoint: "Rebuild a checkout from its recorded component revisions in a clean directory.",
      lessons: [
        {
          id: "worktrees",
          title: "Worktrees",
          summary: "Linked worktrees give separate working directories and indexes access to one object store. Use separate branches to keep a hotfix distinct from an unfinished feature.",
          topics: ["linked worktree", "separate index", "shared refs"],
          practice: "Inspect two branches side by side and prove that staging a change affects only one index.",
          snippet: {
            lang: "bash",
            code: "git worktree list"
          }
        },
        {
          id: "submodules-and-subtrees",
          title: "Submodules and subtrees",
          summary: "A submodule records a commit in another repository alongside its location. A subtree incorporates content into the parent history and changes the update workflow.",
          topics: ["gitlink", ".gitmodules", "subtree prefix"],
          practice: "Compare a pinned dependency in a submodule with a vendored subtree in two practice repositories.",
          snippet: {
            lang: "bash",
            code: "git submodule status"
          }
        },
        {
          id: "monorepos",
          title: "Monorepos",
          summary: "Sparse checkout reduces the working tree, while partial clone can defer object transfer. Change-aware CI must include downstream dependents when deciding which tests to run.",
          topics: ["sparse checkout", "partial clone", "path filters", "dependency graph"],
          practice: "Change a shared library in a fixture monorepo and identify every consumer that needs testing.",
          snippet: {
            lang: "bash",
            code: "git sparse-checkout list"
          }
        }
      ]
    },
    {
      level: "expert",
      title: "Inspect the object database",
      goal: "Explain how committed files remain addressable as storage representation changes.",
      checkpoint: "Trace a path from a branch ref to a blob, then inspect the same object after packing.",
      lessons: [
        {
          id: "objects-and-references",
          title: "Objects and references",
          summary: "A commit points to a tree, whose entries associate names with blobs or subtrees. A lightweight tag is a ref while an annotated tag introduces another object.",
          topics: ["blob", "tree", "commit", "tag", "refs"],
          practice: "Trace one committed file from HEAD to its blob using plumbing commands.",
          snippet: {
            lang: "bash",
            code: "git cat-file -p HEAD\ngit ls-tree HEAD"
          }
        },
        {
          id: "packfiles-and-reachability",
          title: "Packfiles and reachability",
          summary: "Packfiles can store objects as deltas to save space. Object identity is based on logical content and type, so repacking preserves revision IDs.",
          topics: ["pack index", "delta compression", "reachability", "garbage collection"],
          practice: "On a disposable clone, compare object counts before and after packing and verify a recorded blob ID.",
          snippet: {
            lang: "bash",
            code: "git count-objects -v\ngit fsck --full"
          }
        }
      ]
    }
  ],
  cheatsheet: [
    {
      task: "Initialize a practice repository",
      command: "git init -b main"
    },
    {
      task: "Set a repository-local author",
      command: "git config user.name \"Study Author\""
    },
    {
      task: "Inspect configured identity",
      command: "git config --get user.email"
    },
    {
      task: "Summarize file states",
      command: "git status --short"
    },
    {
      task: "Stage a named file",
      command: "git add notes.txt"
    },
    {
      task: "Select individual changes",
      command: "git add -p"
    },
    {
      task: "Inspect unstaged changes",
      command: "git diff"
    },
    {
      task: "Inspect staged changes",
      command: "git diff --cached"
    },
    {
      task: "Commit staged changes",
      command: "git commit -m \"Record observation\""
    },
    {
      task: "Inspect a commit",
      command: "git show HEAD"
    },
    {
      task: "List path history",
      command: "git log -- notes.txt"
    },
    {
      task: "Draw the branch graph",
      command: "git log --oneline --graph --all"
    },
    {
      task: "Create and enter a branch",
      command: "git switch -c topic"
    },
    {
      task: "Return to main",
      command: "git switch main"
    },
    {
      task: "List tracking branches",
      command: "git branch -vv"
    },
    {
      task: "Find common ancestry",
      command: "git merge-base main topic"
    },
    {
      task: "Allow only a fast-forward",
      command: "git merge --ff-only topic"
    },
    {
      task: "List unresolved index entries",
      command: "git ls-files -u"
    },
    {
      task: "Abort an unfinished merge",
      command: "git merge --abort"
    },
    {
      task: "List remotes",
      command: "git remote -v"
    },
    {
      task: "Fetch references",
      command: "git fetch origin"
    },
    {
      task: "Compare with upstream",
      command: "git log --oneline HEAD..@{upstream}"
    },
    {
      task: "Publish a topic branch",
      command: "git push -u origin topic"
    },
    {
      task: "Replay private commits",
      command: "git rebase main"
    },
    {
      task: "Edit a private patch series",
      command: "git rebase -i main"
    },
    {
      task: "Continue a resolved rebase",
      command: "git rebase --continue"
    },
    {
      task: "Abort an unfinished rebase",
      command: "git rebase --abort"
    },
    {
      task: "Inspect local reference changes",
      command: "git reflog"
    },
    {
      task: "Name a recovered commit",
      command: "git branch rescue <commit>"
    },
    {
      task: "Start a bisection",
      command: "git bisect start <bad> <good>"
    },
    {
      task: "Mark the current revision good",
      command: "git bisect good"
    },
    {
      task: "Skip an unbuildable revision",
      command: "git bisect skip"
    },
    {
      task: "End a bisection",
      command: "git bisect reset"
    },
    {
      task: "Inspect hook location",
      command: "git config --get core.hooksPath"
    },
    {
      task: "Create a linked review checkout",
      command: "git worktree add --detach ../review HEAD"
    },
    {
      task: "List linked checkouts",
      command: "git worktree list"
    },
    {
      task: "Inspect submodule commits",
      command: "git submodule status"
    },
    {
      task: "Populate recorded submodules",
      command: "git submodule update --init --recursive"
    },
    {
      task: "Import a subtree in a practice repo",
      command: "git subtree add --prefix=vendor/lib ../lib main --squash"
    },
    {
      task: "Inspect sparse paths",
      command: "git sparse-checkout list"
    },
    {
      task: "Display refs",
      command: "git show-ref"
    },
    {
      task: "Inspect object type",
      command: "git cat-file -t HEAD"
    },
    {
      task: "Inspect object content",
      command: "git cat-file -p HEAD"
    },
    {
      task: "List root tree entries",
      command: "git ls-tree HEAD"
    },
    {
      task: "Resolve a blob ID",
      command: "git rev-parse HEAD:notes.txt"
    },
    {
      task: "Inspect packed object counts",
      command: "git count-objects -v"
    },
    {
      task: "Check object integrity",
      command: "git fsck --full"
    },
    {
      task: "Sign an annotated tag",
      command: "git tag -s demo-v1 -m \"Demo release\""
    },
    {
      task: "Verify a signed tag",
      command: "git verify-tag demo-v1"
    }
  ],
  projects: [
    {
      id: "git-change-anatomy",
      title: "Change anatomy",
      level: "foundation",
      pitch: "Present the staged and unstaged halves of one edit.",
      skills: ["index", "diffs"],
      milestones: ["Commit a baseline", "Stage selected lines", "Explain both diffs"]
    },
    {
      id: "git-recovery-notebook",
      title: "Recovery notebook",
      level: "core",
      pitch: "Rescue a detached commit and reconstruct its ancestry.",
      skills: ["reflog", "refs"],
      milestones: ["Make the fixture", "Recover its tip", "Compare snapshots"]
    },
    {
      id: "git-release-rehearsal",
      title: "Release rehearsal",
      level: "advanced",
      pitch: "Practice a hotfix while a feature review remains open.",
      skills: ["worktrees", "CI"],
      milestones: ["Create a second worktree", "Prepare and verify the fix", "Trace integration to the release branch"]
    },
    {
      id: "git-object-explorer",
      title: "Object explorer",
      level: "expert",
      pitch: "Build a read-only report connecting refs, trees and blob sizes.",
      skills: ["plumbing", "packfiles"],
      milestones: ["Walk one ref", "Report shared blobs", "Compare before and after packing"]
    }
  ],
  books: [
    {
      title: "Pro Git",
      author: "Scott Chacon and Ben Straub",
      kind: "book",
      note: "Connects everyday branching and recovery to Git's object graph."
    },
    {
      title: "Continuous Delivery",
      author: "Jez Humble and David Farley",
      kind: "book",
      note: "Connects build provenance and automated feedback to release risk."
    }
  ],
  resources: [
    {
      title: "Git reference manuals",
      kind: "docs",
      url: "https://git-scm.com/docs",
      free: true
    },
    {
      title: "Pro Git online",
      kind: "docs",
      url: "https://git-scm.com/book/en/v2",
      free: true
    }
  ]
}


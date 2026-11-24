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
          summary: "A commit records the staged snapshot together with its author and message. Configure a local author identity inside a practice repository before recording your first file. The initial commit has no parent. Inspect its tree to see that a file left untracked in the directory never entered the snapshot.",
          topics: ["git init", "local identity", "index", "commit"],
          practice: "Initialize an empty directory, set a local name and email, add notes.txt and inspect the first commit.",
          snippet: {
            lang: "bash",
            code: "cd \"$(mktemp -d)\" || exit 1\ngit init -b main\ngit config user.name \"Study Author\"\ngit config user.email \"study@example.org\"\necho \"First observation\" > notes.txt\ngit add notes.txt\ngit commit -m \"Record first observation\""
          }
        },
        {
          id: "three-views-of-a-file",
          title: "Three views of a file",
          summary: "HEAD names a committed snapshot and the index describes the proposed next snapshot. The working tree can differ from both after a second edit. Plain diff compares the working file with the staged copy, while diff --cached compares the staged copy with HEAD. Saving in an editor after staging leaves the earlier bytes in the next commit.",
          topics: ["HEAD", "index", "working tree", "diffs"],
          practice: "Stage an edit, edit the same line again and predict each diff before reading it.",
          snippet: {
            lang: "bash",
            code: "git diff\ngit diff --cached"
          }
        },
        {
          id: "untracked-and-ignored",
          title: "Decide which paths belong in history",
          summary: "A new file stays untracked until its contents enter the index. Ignore patterns suppress discovery of matching untracked paths and leave already tracked files tracked. Ask Git which rule matched when a generated file keeps appearing or an intended source file goes missing.",
          topics: [".gitignore scope", "tracked paths", "git check-ignore -v", "generated output"],
          practice: "In your first repository ignore a new build directory. Compare status before and after the rule, then identify the matching pattern."
        },
        {
          id: "stage-a-hunk",
          title: "Give each commit one reason to exist",
          summary: "A hunk is a region of a diff with nearby context. Patch staging lets you choose independent edits in one working file for separate commits. Inspect the complete staged patch before recording it because a hunk boundary follows line proximity and can group unrelated behavior.",
          topics: ["git add -p", "hunk context", "split selection", "staged diff"],
          practice: "Make two distant edits in a long text file. Stage just one, commit it, and show that the working tree still holds the other."
        },
        {
          id: "restore-index",
          title: "Unstage without losing the working copy",
          summary: "After the first commit, restore --staged takes the selected index entries from HEAD by default. The working files keep their current bytes. Plain restore uses the index as its usual source and writes to the working tree, so selecting a destination is a consequential choice.",
          topics: ["git restore --staged", "pathspecs", "index destination", "tracked modifications"],
          practice: "Stage a scratch edit, unstage the path and compare both diffs. Use the output to tell where the only copy of the new line lives."
        },
        {
          id: "history-and-selection",
          title: "History and selection",
          summary: "Commits refer to parents by object ID. A branch name resolves to a tip, which lets a traversal discover its ancestors. The range main..topic selects commits reachable from topic after removing those reachable from main. Inspect a path with git show REV:path to read its bytes without changing the checkout.",
          topics: ["parents", "log", "revision ranges", "REV:path"],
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
      checkpoint: "Merge two branches that edit the same line and verify the intended result with a test, record both parent IDs and reconstruct the common base.",
      lessons: [
        {
          id: "branches-and-merges",
          title: "Branches and merges",
          summary: "A branch is a movable reference to a commit. A three-way merge compares both tips with their common base, while a fast-forward moves a reference to a descendant. Inspect both parents of a merge commit to see which tip was checked out at integration and which arrived through the merge.",
          topics: ["merge base", "fast-forward", "merge commit", "first-parent history"],
          practice: "Create divergent edits in two branches and identify their merge base.",
          snippet: {
            lang: "bash",
            code: "git merge-base main HEAD"
          }
        },
        {
          id: "conflicts",
          title: "Conflicts",
          summary: "A conflicted index retains the base and both sides of an unmerged path. Resolve the intended behavior, stage the result and run the affected tests before completing the merge. Inspect stage 1 for the base, stage 2 for our version and stage 3 for theirs during a normal merge. A stage can be absent if that side lacks the path.",
          topics: ["index stages", "conflict markers", "merge --abort", "git show :2:path"],
          practice: "Resolve a deliberate text conflict and explain why the combined line is correct.",
          snippet: {
            lang: "bash",
            code: "git status\ngit ls-files -u"
          }
        },
        {
          id: "upstream-tracking",
          title: "Read ahead and behind counts",
          summary: "An upstream associates a local branch with a comparison ref and a remote configuration. Ahead and behind counts measure reachable commits unique to each side. They can both be positive even when the tip files look identical after parallel cherry-picks.",
          topics: ["branch -vv", "@{upstream}", "symmetric difference", "left-right counts"],
          practice: "Using two clones of a local bare remote, diverge their tips and fetch. Draw which commits contribute to each count.",
          snippet: { lang: "bash", code: "git branch -vv\ngit rev-list --left-right --count 'HEAD...@{upstream}'" }
        },
        {
          id: "review-base",
          title: "Read the patch a branch introduced",
          summary: "A two-tip diff compares snapshots directly, so it includes changes made only on the base branch since divergence. With a single merge base, a three-dot diff compares that base to the right-hand tip. This distinction explains why a review can differ from a direct comparison of tips.",
          topics: ["git diff A B", "git diff A...B", "merge base", "review direction"],
          practice: "Change separate files on main and topic after branching. Compare the two diff forms and explain which file disappears."
        },
        {
          id: "revert-shared",
          title: "Undo a published change with a new commit",
          summary: "Revert applies the inverse of a selected change against the current tree. Later edits may depend on the original behavior or overlap the same lines, so the inverse can conflict. The recorded history still explains when the change landed and when the team withdrew it.",
          topics: ["git revert", "inverse patch", "conflict resolution", "published history"],
          practice: "Revert an early commit after a subsequent independent edit. Inspect the final tree and demonstrate that the later work survives."
        },
        {
          id: "remotes-and-review",
          title: "Remotes and review",
          summary: "Fetch updates remote-tracking references without merging their contents. GitHub pull requests and GitLab merge requests provide review around those commits. Your local origin/main reflects the last relevant fetch. A passing comparison against it can become stale if another contributor pushes before you publish.",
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
      checkpoint: "Recover the original tip of a rewritten branch and compare both patch series with range-diff, accounting for any replayed commit whose behavior changed.",
      lessons: [
        {
          id: "rebase-and-interactive-rebase",
          title: "Rebase and interactive rebase",
          summary: "Rebase replays changes onto a chosen base, producing new commit IDs when parentage changes. Interactive rebase lets an author reorder, edit or combine unpublished commits. Keep the original tip reachable under a second name and use range-diff to check that changes requested in review survived the rewrite.",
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
          summary: "A reflog records changes to a local reference or HEAD. Create a named branch at a recovered commit while its objects are still available. Another clone does not receive this log on fetch. Read the action description and inspect the candidate tree before trusting a numbered entry that can shift after another operation.",
          topics: ["reflog", "detached HEAD", "object reachability", "reflog expiry"],
          practice: "Create a detached scratch commit, switch away, then rescue it into a branch by its reflog entry.",
          snippet: {
            lang: "bash",
            code: "git reflog --date=local"
          }
        },
        {
          id: "reset-boundaries",
          title: "Predict which state reset moves",
          summary: "On a branch, a commit-level soft reset moves its tip while leaving the index and working files in place. A mixed reset also resets the index to the target. Save the original tip and inspect both diffs after each trial so changes in the proposed snapshot stay visible.",
          topics: ["--soft", "--mixed", "branch tip", "index contents"],
          practice: "Repeat a one-commit soft and mixed reset in separate scratch branches. Compare HEAD, the cached diff and the working-tree diff."
        },
        {
          id: "patch-transplant",
          title: "Transplant a fix between release lines",
          summary: "Cherry-pick applies the change introduced by a commit on top of the current tip. A successful text application can still rely on a helper present only on the source line. Inspect the source parent and test the target independently before treating the backport as complete.",
          topics: ["git cherry-pick -x", "source parent", "backport dependencies", "target tests"],
          practice: "Backport a fixture fix onto a branch missing a helper it needs. Use a test to identify the implicit dependency and repair the backport."
        },
        {
          id: "range-diff",
          title: "Review a reviewer's second draft",
          summary: "Range-diff pairs similar commits from two patch series and compares the patches themselves. Pairing is heuristic, especially after splitting or squashing a change. Combine the correspondence with a final tree comparison and tests before claiming that a rewrite preserved behavior.",
          topics: ["git range-diff", "patch matching", "old and new bases", "series order"],
          practice: "Save a topic tip, reorder two independent commits and edit one message. Use range-diff to account for every old and new patch."
        },
        {
          id: "bisect",
          title: "Bisect",
          summary: "Bisect chooses revisions between a known good and bad commit. A test script can mark good, bad or untestable revisions to isolate the first observed behavior change. With bisect run, return zero for good and 125 for a revision the test cannot classify. Flaky tests can discard the very interval that contains the regression.",
          topics: ["binary search", "exit status", "skip", "bisect log"],
          practice: "Find the first failing commit in a linear fixture history and repeat with a deterministic test script.",
          snippet: {
            lang: "bash",
            code: "git bisect start HEAD known-good\ngit bisect log",
            caption: "In the fixture, tag a revision that passes as known-good and start from the failing tip. Finish the session with git bisect reset."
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
          summary: "Local hooks provide fast feedback but contributors can have different hook installations. CI repeats checks against the exact revision under review. Record the tested object ID alongside the result and require a fresh result if the candidate changes. Testing the old tip misses failures introduced by its integration with a moving base.",
          topics: ["pre-commit", "core.hooksPath", "CI status", "candidate commit ID"],
          practice: "Configure a required check in a disposable hosted project and compare a local failure with the CI log for the same test."
        },
        {
          id: "trunk-and-release-branches",
          title: "Trunk and release branches",
          summary: "Trunk-based teams integrate small changes frequently, often behind flags. Git-flow maintains separate development, release and hotfix paths with additional integration work. Walk a hotfix through both active lines and record which test suite covers each. Cherry-picking the same fix yields different commit IDs on the two lines.",
          topics: ["trunk-based development", "git-flow", "feature flags", "backports"],
          practice: "Draw the path of a hotfix under each policy and identify where it must be merged back."
        },
        {
          id: "release-artifact",
          title: "Connect a build artifact to a revision",
          summary: "A release job needs an immutable source identity to explain what it built. Branches move and a filename alone says nothing about the inputs. Record the resolved commit, toolchain and artifact digest beside the release so another checkout can audit the mapping.",
          topics: ["annotated tags", "peeled commit ID", "build inputs", "artifact digest"],
          practice: "Produce a local archive of HEAD, record its digest and verify the commit embedded by git archive when writing a tar from a commit.",
          snippet: {
            lang: "bash",
            code: "archive=$(mktemp)\ngit archive --format=tar HEAD > \"$archive\"\ngit get-tar-commit-id < \"$archive\"\ngit rev-parse HEAD\nsha256sum \"$archive\"",
            caption: "The first two IDs should match. The final digest identifies the archive bytes."
          }
        },
        {
          id: "mail-patches",
          title: "Hand off a patch series offline",
          summary: "format-patch encodes each commit's author, message and diff in a mail-ready record. git am reconstructs commits on the recipient's base, where committer metadata and parentage can differ. Compare the resulting series by patch and tree when an offline review returns.",
          topics: ["format-patch", "git am", "author metadata", "base selection"],
          practice: "Export two commits from a topic, apply them in a second checkout of the base and compare author fields, tip IDs and trees."
        },
        {
          id: "integration-queue",
          title: "Test the candidate merge",
          summary: "Two branches can pass individually yet fail when integrated together because each assumed the same earlier base. A merge queue tests candidate integration results against a specified ordering. When the base changes, record a new candidate and rerun affected checks.",
          topics: ["base drift", "merge queue", "integration tests", "status identity"],
          practice: "Create a pair of changes that pass separately but disagree on a fixture value. Test each merge candidate and record the first broken pair."
        },
        {
          id: "signing-and-trust",
          title: "Signing and trust",
          summary: "A signature binds a commit or annotated tag to a signing key. Verifying it also requires an explicit decision about whose key is trusted. An annotated tag signs the tag object when created with -s. Compare its target commit with the tested build revision and record the expected signer through an independent channel.",
          topics: ["signed tags", "SSH signatures", "OpenPGP", "trust policy"],
          practice: "Verify a signed tag with a known public key and document the identity check.",
          snippet: {
            lang: "bash",
            code: "git verify-tag release-demo",
            caption: "Use a signed annotated tag named release-demo and configure the verification key for the signing method used by the fixture."
          }
        }
      ]
    },
    {
      level: "advanced",
      title: "Organize large workspaces",
      goal: "Choose repository boundaries and a working-copy strategy for a multi-component project.",
      checkpoint: "Rebuild a checkout from its recorded component revisions in a clean directory and verify each dependency against the parent tree.",
      lessons: [
        {
          id: "worktrees",
          title: "Worktrees",
          summary: "Linked worktrees give separate working directories and indexes access to one object store. Use separate branches to keep a hotfix distinct from an unfinished feature. Fetching in one checkout updates shared remote-tracking refs, but each worktree has its own HEAD. Compare git-dir and git-common-dir to find the boundary.",
          topics: ["linked worktree", "separate index", "shared refs", "per-worktree HEAD"],
          practice: "Inspect two branches side by side and prove that staging a change affects only one index.",
          snippet: {
            lang: "bash",
            code: "git worktree list"
          }
        },
        {
          id: "submodules-and-subtrees",
          title: "Submodules and subtrees",
          summary: "A submodule records a commit in another repository alongside its location. A subtree incorporates content into the parent history and changes the update workflow. Publishing a superproject before its submodule commit is available to collaborators creates a checkout that works for the author but fails to initialize in a fresh clone.",
          topics: ["gitlink", ".gitmodules", "subtree prefix", "recursive initialization"],
          practice: "Compare a pinned dependency in a submodule with a vendored subtree in two practice repositories.",
          snippet: {
            lang: "bash",
            code: "git submodule status"
          }
        },
        {
          id: "clone-shape",
          title: "Distinguish missing history from deferred blobs",
          summary: "A shallow repository records a history boundary that can prevent merge-base and blame from reaching older commits. A partial clone can retain the commit graph while fetching selected missing objects on demand. An offline build exposes which blobs have actually arrived.",
          topics: ["shallow boundary", "--deepen", "promisor remote", "blob:none"],
          practice: "Clone a local fixture via file:// with depth one. Inspect its shallow status, deepen the clone, and repeat a parent lookup."
        },
        {
          id: "attributes",
          title: "Make text normalization reproducible",
          summary: "Repository attributes describe how paths should be treated when moving between index and working tree. With text normalization a checkout can use different line endings from the stored blob. Introduce normalization in a separate reviewed commit to keep behavior edits legible.",
          topics: [".gitattributes", "text", "eol", "git ls-files --eol"],
          practice: "Give two text fixtures explicit eol rules in a disposable repo and inspect the index and working-tree endings after a fresh checkout.",
          snippet: { lang: "bash", code: "git ls-files --eol" }
        },
        {
          id: "offline-transfer",
          title: "Ship an offline repository update",
          summary: "A bundle stores advertised references and packed objects in one transferable file. An incremental bundle can omit history reachable from a prerequisite commit. Verify it inside the receiving repository before fetching so an absent base is diagnosed at handoff.",
          topics: ["git bundle create", "prerequisite commits", "bundle verify", "bundle list-heads"],
          practice: "Transfer a full bundle and then an incremental update. Verify the update in an empty repository and in the original recipient."
        },
        {
          id: "monorepos",
          title: "Monorepos",
          summary: "Sparse checkout reduces the working tree, while partial clone can defer object transfer. Change-aware CI must include downstream dependents when deciding which tests to run. A path filter can identify the changed directory but cannot infer a dependency edge by itself. Rehearse a shared-library edit against both direct and transitive consumers.",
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
          summary: "A commit points to a tree, whose entries associate names with blobs or subtrees. A lightweight tag is a ref while an annotated tag introduces another object. A blob carries the bytes alone. Rename a file without editing it and the tree changes because its entry name changed, while the new entry still refers to the original blob.",
          topics: ["blob", "tree", "commit", "tag", "refs"],
          practice: "Trace one committed file from HEAD to its blob using plumbing commands.",
          snippet: {
            lang: "bash",
            code: "git cat-file -p HEAD\ngit ls-tree HEAD"
          }
        },
        {
          id: "tree-modes",
          title: "Decode a tree entry",
          summary: "A tree entry carries a mode, a name and an object ID. An executable regular file and a plain file can refer to the same blob while their entries differ in mode. A symbolic link stores its target text as blob contents, so understanding a path requires examining both layers.",
          topics: ["100644", "100755", "120000", "git ls-tree"],
          practice: "Record the same bytes as executable and non-executable paths on Linux. Compare blob IDs and identify the difference in their parent tree.",
          snippet: { lang: "bash", code: "git ls-tree -r HEAD" }
        },
        {
          id: "build-a-tree",
          title: "Ask the index for its tree",
          summary: "The index contains staged paths and the object IDs of their intended contents. write-tree materializes the corresponding tree object without creating a commit. Repeating it on an unchanged resolved index yields the same ID, which lets you compare the proposal to HEAD's root tree.",
          topics: ["git ls-files --stage", "git write-tree", "root tree ID", "unmerged entries"],
          practice: "In a scratch repository record the tree ID before and after staging a mode change. Inspect both trees while leaving HEAD fixed."
        },
        {
          id: "atomic-ref",
          title: "Condition a ref update on its old value",
          summary: "update-ref accepts an expected old object ID in addition to the proposed new value. The update fails if another writer moved the ref meanwhile. This provides a small local experiment in optimistic concurrency using a separate scratch ref that leaves the checked-out branch alone.",
          topics: ["git update-ref", "expected old ID", "ref locking", "concurrent writers"],
          practice: "Create a scratch ref, save its tip and move it once. Attempt a second update with the stale expectation and confirm the ref stayed put."
        },
        {
          id: "graph-walk",
          title: "Count ancestry without counting shared work twice",
          summary: "rev-list walks parent edges from positive tips and excludes history reachable from negative tips. After a merge, simply adding the counts from the two parents counts their common ancestors twice. A first-parent walk gives a different view that follows integration decisions.",
          topics: ["rev-list --count", "negative revisions", "--first-parent", "merge parents"],
          practice: "Draw a diamond with a shared root and a merge tip. Predict full and first-parent counts and compare them to the traversal results.",
          snippet: { lang: "bash", code: "git rev-list --count HEAD\ngit rev-list --count --first-parent HEAD" }
        },
        {
          id: "packfiles-and-reachability",
          title: "Packfiles and reachability",
          summary: "Packfiles can store objects as deltas to save space. Object identity is based on logical content and type, so repacking preserves revision IDs. Reachability starts at roots such as refs, and reflogs can retain old tips locally. A packed object may remain readable after its last branch disappears, so successful lookup alone says little about long-term retention.",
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
      pitch: "Present the staged and unstaged halves of one edit. Publish a transcript showing how the working file, index and recorded snapshot can each contain a different value at the same path.",
      skills: ["index", "diffs", "snapshot inspection"],
      milestones: ["Commit a baseline", "Stage selected lines", "Explain both diffs"]
    },
    {
      id: "git-recovery-notebook",
      title: "Recovery notebook",
      level: "core",
      pitch: "Rescue a detached commit and reconstruct its ancestry. Leave a reproducible trail from the original reflog action to a new branch and prove the recovered tree contains the intended file.",
      skills: ["reflog", "refs", "tree inspection"],
      milestones: ["Make the fixture", "Recover its tip", "Compare snapshots"]
    },
    {
      id: "git-release-rehearsal",
      title: "Release rehearsal",
      level: "advanced",
      pitch: "Practice a hotfix while a feature review remains open. Deliver a tested release tag and show which revisions contain the fix after bringing it back to the main development line.",
      skills: ["worktrees", "CI", "backporting"],
      milestones: ["Create a second worktree", "Prepare and verify the fix", "Trace integration to the release branch"]
    },
    {
      id: "git-ignore-lab", title: "Missing file detective", level: "foundation",
      pitch: "Build a repository where one intended source file is ignored and a generated file remains tracked. Use the index and matching rules to explain both surprises and correct the fixture.",
      skills: ["ignore rules", "pathspecs", "index inspection"], milestones: ["Build both cases", "Trace the winning rules", "Verify a fresh clone"]
    },
    {
      id: "git-mailroom", title: "Offline patch mailroom", level: "core",
      pitch: "Exchange a two-commit feature between local clones using mail patches. Deliver a receipt comparing the author metadata and final tree with the contributor's original series.",
      skills: ["format-patch", "git am", "tree comparison"], milestones: ["Agree on a base", "Export and apply the series", "Audit the received changes"]
    },
    {
      id: "git-bisect-fixture", title: "Regression time capsule", level: "core",
      pitch: "Construct a deterministic regression hidden among unrelated edits and an unbuildable revision. Give a reviewer a bisect script and an explanation of any remaining ambiguity.",
      skills: ["bisect run", "exit codes", "test isolation"], milestones: ["Seed the history", "Classify untestable commits", "Replay the bisection log"]
    },
    {
      id: "git-queue", title: "Two-change merge queue", level: "advanced",
      pitch: "Simulate a review queue with two changes that pass against the same base but fail together. Produce a log tying each test result to the exact candidate it exercised.",
      skills: ["merge candidates", "test design", "commit identity"], milestones: ["Test each tip", "Test the combined tree", "Refresh the stale candidate"]
    },
    {
      id: "git-bundle-relay", title: "Disconnected lab mirror", level: "advanced",
      pitch: "Keep two repositories synchronized through files carried offline. Deliver a full seed bundle and a smaller follow-up whose prerequisite the receiving side can verify.",
      skills: ["bundle creation", "reachability", "ref comparison"], milestones: ["Seed the mirror", "Prove an empty recipient lacks the base", "Verify matching tips after transfer"]
    },
    {
      id: "git-ref-race", title: "Ref update race", level: "expert",
      pitch: "Build a two-writer experiment around a scratch integration ref. Show how an expected old value prevents the slower writer from silently replacing another writer's accepted change.",
      skills: ["update-ref", "optimistic concurrency", "ancestry"], milestones: ["Capture a shared starting ID", "Submit competing updates", "Retry after reading the winner"]
    },
    {
      id: "git-object-explorer",
      title: "Object explorer",
      level: "expert",
      pitch: "Build a read-only report connecting refs, trees and blob sizes. Account for a blob shared by several paths exactly once, then prove that repacking leaves the logical report unchanged.",
      skills: ["plumbing", "packfiles", "graph traversal"],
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

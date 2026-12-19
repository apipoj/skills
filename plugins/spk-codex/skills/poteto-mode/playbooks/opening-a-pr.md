# Opening a PR

Identify the exact repository, base and head. Inspect the full diff and checks, including related migrations or compatibility effects. The title and body state the user impact, the change, its risk, the verification evidence actually run, and gaps; a quick patch needs the same content.

Committing, pushing and opening the PR follow the skill's Authority section. When the user asked to keep the change local, make none of these writes, including updates to an existing PR. The mechanics:

- **Stage the task's own patch.** Add paths by name, or hunks with `git add -p` when a file also holds someone else's edits, then read `git diff --cached`. The staged patch, not the path list, must be the task's.
- **Resolve where the push goes.** `git remote get-url --push --all <remote>` must print exactly one URL, and it must be the intended repository; otherwise stop. Use that `<url>` below, never the fetch remote or cached `<remote>/*` refs.
- **Read the exact outgoing patches before any push.** Record `<sha>` from `git rev-parse HEAD`. Read the current `refs/heads/<branch>` and `refs/heads/<base>` with `git ls-remote <url>`, and run `git fetch <url> <ref-sha>` for any object missing locally. Scan `git log -p --diff-merges=separate <sha> --not <branch-sha> <base-sha>`, leaving out `<branch-sha>` for a new branch; `--diff-merges=separate` shows each merge against every parent under any `log.diffMerges` setting, which `-m` and `--cc` do not. Stop if any commit or hunk is not the task's (content already on `<base>` is not foreign), if any patch holds a secret, or if the scan fails.
- **Push the checked commit by SHA.** Use `git push --no-follow-tags --no-recurse-submodules <url> <sha>:refs/heads/<branch>` to a non-default, unprotected branch. Never run a bare `git push` that follows upstream or push-URL config.
- **Bind the PR to the verified head.** Before creating or updating the PR, `git ls-remote <url> refs/heads/<branch>` must equal `<sha>`, and `--repo <owner/repo>` must name the repository `<url>` points to. Confirm the base repository and head branch before the write, and confirm the URL, base and head the write returns.

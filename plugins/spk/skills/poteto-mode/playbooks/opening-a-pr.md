# Opening a PR

Identify the exact repository, base and head. Inspect the full diff and checks, including related migrations or compatibility effects. The title and body state the user impact, the change, its risk, the verification evidence actually run, and gaps; a quick patch needs the same content.

Committing, pushing and opening the PR follow the skill's Authority section. When the user asked to keep the change local, make none of these writes, including updates to an existing PR. The mechanics:

- **Stage the task's own patch.** Add paths by name, or hunks with `git add -p` when a file also holds someone else's edits, then read `git diff --cached`. The staged patch, not the path list, must be the task's.
- **Read the exact outgoing patches before any push.** Use `git log --format='%H %s' <remote>/<branch>..HEAD`, or `<remote>/<base>..HEAD` for a new branch, then `git log -p --cc` over the same range so merge commits show their patches. Stop if any commit or hunk is not the task's, or if any patch holds a secret.
- **Resolve where the push goes.** `git remote get-url --push --all <remote>` must print exactly one URL, and it must be the intended repository. Otherwise stop.
- **Push one explicit refspec with tags off.** Use `git push --no-follow-tags <remote> HEAD:refs/heads/<branch>` to a non-default, unprotected branch. Never run a bare `git push` that follows upstream or push-URL config.
- **Bind the PR to the verified head.** Before creating or updating the PR, check that `git ls-remote <remote> refs/heads/<branch>` equals the verified local head. Pass the repository explicitly on every hosting write (`--repo <owner/repo>`). Confirm the base repository and head branch before the write, and confirm the URL, base and head the write returns.

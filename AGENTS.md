# Apipoj Skills Repository Context

## Purpose

- Source repository for **Apipoj Skills**, a Thai-first skill distribution for Claude Code, Codex, and skills.sh.
- For coding tasks the router selects `poteto-mode`. Before editing the Claude payload, read `plugins/spk/AGENTS.md` for scoped contributor instructions.
- The public plugin namespace stays `spk`; the primary router is `/spk:start` (Codex: `$spk:start`).
- Built from the reviewed `mattpocock/skills` snapshot pinned in `docs/upstream/upstream-lock.json`, plus SPK's evidence, approval, memory, security, and multi-platform tooling.

## Sources of truth

- `manifest.json` (version, rosters) and `contracts/workflows.json` (each workflow's sources, effects and guardrails) are what every other file is checked against.
- Thai `skills/` is the native source and `locales/en/` mirrors it. `plugins/spk-codex/` is generated from `plugins/spk/` by `npm run generate:platforms`.

## Commands

- Test: `npm test`
- Before a PR: `npm run verify:release`. Each gate reports the drift it checks (versions, rosters, EN mirror against the Claude payload, generated payloads, docs), so fix what it reports instead of tracking those rules by hand. It stops at the first failed step, so run it again after each fix.
- Regenerate platform artifacts and docs: `npm run generate:platforms && npm run regen`
- Verify the reviewed upstream pin: `npm run verify:upstream`

## Shipping

- Work on a branch and open a pull request against `main`. Do not push or force-push to `main`, because every agent and CI run builds on that history. Branch protection on `main` on GitHub (pull request required, verify checks required, force pushes and deletions blocked, enforced for admins) is what stops a force push or a direct write; the local hook below only checks the `gh` target repository.
- This repo is a fork of `mattpocock/skills`, so `gh` can resolve to the parent repository. Pass `--repo apipoj/skills` (or set `GH_REPO=apipoj/skills`) on every GitHub write; the hook rejects writes without it, because a stray PR or comment would land on someone else's public repo. For `gh api`, which has no `--repo` flag, use an endpoint under `repos/apipoj/skills/`, or `repos/{owner}/{repo}/` with `GH_REPO=apipoj/skills`.
- Every PR states `Risk: low|high, because ...`, so the reviewer knows which tier applies.
- The tiers below are a policy for this repository's maintainer and the agents the maintainer runs on this repository. Shipped skills read them as repository instructions: `task-to-pr` merges its own pull request only where such instructions explicitly grant self-merge for that kind of change, its required checks are green and the required review has passed; `pr`, `implement-spec` and the other workflows stop before merge.
- Low risk (docs, tests, skill wording, scripts that are not gates): the maintainer, or an agent the maintainer has put on this repository, may merge once `verify` is green and one review by a different model has passed. These changes are easy to revert.
- High risk (a release, version bump or publish; secret scanners; approval envelopes; `contracts/workflows.json` guardrails; `.github/`, `.claude/`, `.husky/`): wait for the owner's word before merge, because these change what ships to users or what the gates enforce.

## Repo hooks (`.claude/settings.json`)

- SessionStart, `.claude/hooks/gh-default-repo.cjs`: sets this clone's `gh` default repository to `apipoj/skills` (the git config that `gh repo set-default` writes, without the network call). It picks a remote whose fetch URL points to `apipoj/skills` on github.com, writes only the clone's local config, changes nothing when no remote matches, and never fails the session. When the effective config (includes applied) still selects another remote afterwards, it prints that `gh` may still resolve to `mattpocock/skills` and that every `gh` write needs `--repo apipoj/skills`.
- PreToolUse on Bash, `.claude/hooks/gh-target.cjs`: a guard against honest mistakes that covers Bash tool calls in Claude Code only. It rejects `gh` writes it recognises as aimed somewhere other than `apipoj/skills`, and it blocks the call on malformed input or a hook error. It does not check `git push` (branch protection on `main` does), does not see Codex, other agents or scripts, and does not cover every `gh` command group or shell form, so do not rely on it. Its exact behaviour is defined in `.claude/hooks/gh-target.cjs` and `tests/gh-target-hook.test.js`.
- What to do instead: pass `--repo apipoj/skills` on `gh` writes. `gh api` has no `--repo` flag. For `gh api` REST writes, use a literal `repos/apipoj/skills/` endpoint or a matching placeholder endpoint with `GH_REPO=apipoj/skills`, and set the same variable for GraphQL mutations and opaque GraphQL payloads. Put the flag or the variable on the `gh` command itself.

## Conventions

- Skill instructions stay English to save tokens. Reply in the user's language and keep Thai cultural fit: colleague tone, familiar technical English when clearer, no literal translation, no phonetic respelling of a technical term, no location stereotypes. Gloss an unfamiliar term once in parentheses. Use smart defaults for reversible low-risk choices, and ask one material question when a decision changes scope or risk.
- Report what you observed and what you could not check, because a reviewer merges on your evidence; an unverified result is not a success.

## Editing guardrails

- Adding or renaming a skill touches the workflow contract, both locale sources, the manifest roster, generated payloads and the SkillLab corpus; the `npm run verify:release` gates report the ones you missed, one failed step at a time.
- Do not restore upstream `misc`, `personal`, `in-progress`, or `deprecated` buckets to the default distribution; they were dropped on purpose.
- Do not auto-merge upstream changes. Compare against the pinned snapshot and review behavior, Thai localization, safety and evidence before updating the lock, because upstream does not know this repo's Thai sources or approval rules.
- Do not weaken a secret scanner or an approval envelope to make a gate pass, because they are the only checks that stop a leaked secret or an unapproved write from shipping.

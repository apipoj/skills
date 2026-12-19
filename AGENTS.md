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
- Before a PR: `npm run verify:release`. It names every file that is out of sync (versions, rosters, locale mirror, generated payloads, docs), so fix what it reports instead of tracking those rules by hand.
- Regenerate platform artifacts and docs: `npm run generate:platforms && npm run regen`
- Verify the reviewed upstream pin: `npm run verify:upstream`

## Shipping

- Work on a branch and open a pull request against `main`. Do not push or force-push to `main`, because every agent and CI run builds on that history; `.claude/hooks/gh-target.cjs` rejects a force push to `main` or `master`.
- This repo is a fork of `mattpocock/skills`, so `gh` picks the parent repository by default. Pass `--repo apipoj/skills` (or set `GH_REPO=apipoj/skills`) on every GitHub write; the hook rejects writes without it, because a stray PR or comment would land on someone else's public repo.
- Every PR states `Risk: low|high, because ...`, so the reviewer knows which tier applies.
- Low risk (docs, tests, skill wording, scripts that are not gates): merge the PR yourself once `verify` is green and one review by a different model has passed. These changes are easy to revert.
- High risk (a release, version bump or publish; secret scanners; approval envelopes; `contracts/workflows.json` guardrails; `.github/`, `.claude/`, `.husky/`): wait for the owner's word before merge, because these change what ships to users or what the gates enforce.

## Conventions

- Skill instructions stay English to save tokens. Reply in the user's language and keep Thai cultural fit: colleague tone, familiar technical English when clearer, no literal translation, no phonetic respelling of a technical term, no location stereotypes. Gloss an unfamiliar term once in parentheses. Use smart defaults for reversible low-risk choices, and ask one material question when a decision changes scope or risk.
- Report what you observed and what you could not check, because a reviewer merges on your evidence; an unverified result is not a success.

## Editing guardrails

- Adding or renaming a skill touches the workflow contract, both locale sources, the manifest roster, generated payloads and the SkillLab corpus; `npm run verify:release` lists whichever you missed.
- Do not restore upstream `misc`, `personal`, `in-progress`, or `deprecated` buckets to the default distribution; they were dropped on purpose.
- Do not auto-merge upstream changes. Compare against the pinned snapshot and review behavior, Thai localization, safety and evidence before updating the lock, because upstream does not know this repo's Thai sources or approval rules.
- Do not weaken a secret scanner or an approval envelope to make a gate pass, because they are the only checks that stop a leaked secret or an unapproved write from shipping.

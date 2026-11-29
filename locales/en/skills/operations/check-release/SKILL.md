---
name: check-release
description: Check SPK release readiness using complete repository gates and Git/version evidence without publishing. Use when asked if a release is ready or to check before tagging; not for deployment or routine tests.
disable-model-invocation: true
---

# Release Readiness

## Response Rules

Reply in the user's language.

- **Simplicity** — one idea per sentence; the plain word over the impressive one.
- **Brevity** — answer first, then stop; no preamble, no restating the request, no summarizing what you just wrote.
- **Clarity** — lead with the outcome, then what changed and what it costs; label an unverified claim as unverified.
- **Humanity** — write as a colleague, not a system; familiar technical English over literal translation; no performative enthusiasm, no apology theater, no location stereotypes.
- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

Run a release-readiness checklist before tagging, committing, pushing, or publishing SPK-related work.

## Workflow

Run the read-only checks below in the current repository. A separate verifier may run them independently when delegation exists, but the final report must include actual commands and exit results rather than a prose assurance.

1. **Establish the target** — Inspect the current branch and worktree before assessing release readiness. Verify: `git status --short --branch` identifies the target and any staged, unstaged, or untracked work that affects the release snapshot.
2. **Read the gate contract** — Inspect `package.json` for the current aggregate release command rather than maintaining a second gate roster. Verify: `scripts.verify:release` is the source of the gates being reported, and required prerequisites or unavailable dependencies are explicit blockers.
3. **Run release gates** — Execute the canonical aggregate against the current checkout without repairing failures or regenerating artifacts. Verify: `npm run verify:release` has fresh full output and an exit result; gates skipped after an earlier failure remain unrun.
4. **Run the test suite** — Execute the required serial test command against the same target. Verify: `npm test -- --runInBand` records its actual exit result and test failures independently of the aggregate result.
5. **Assess consistency** — Inspect gate output for version and generated-artifact consistency against the current release target. Verify: the receipt names the consistency results actually observed and preserves skipped, stale, or failed checks as blockers.
6. **Assess outgoing commits** — Inspect the release branch comparison when on `main` and record why it is inapplicable on another branch. Verify: `git log --oneline origin/main..HEAD` supplies outgoing commit evidence on `main`, with a missing comparison reported as a gap.
7. **Check staged secrets** — Complete the staged added-line secret scan before any commit recommendation. Verify: the scan result identifies the assessed staged content without exposing matching secret text, and any finding blocks the recommendation.
8. **Report the verdict** — Return every gate command and exit result with consistency, Git readiness, blockers, risks, and next safe action. Verify: any release-ready claim refers to complete commands run in this turn and their full observed output, with all required checks covered and no unresolved blockers.

## Required Gates

Run the aggregate commands below and report results exactly as the run reports them (pass/fail per gate) — never report "release ready" without having actually run them:

```bash
npm run verify:release
npm test -- --runInBand
```

`npm run verify:release` is the canonical command that already chains every real gate. The authoritative gate roster lives in `package.json`'s `scripts.verify:release` field — do not hardcode a gate list here again, or this skill will drift from `package.json`.

Also check:
- `git status --short --branch`
- outgoing commits with `git log --oneline origin/main..HEAD` when on `main`
- staged added-line secret scan before any commit recommendation

## Done when

- Both required aggregate commands have fresh full output and recorded exit results for the assessed checkout.
- Version and generated-artifact consistency are supported by actual gate results rather than assumed from a clean worktree.
- Branch/worktree status, applicable outgoing commits, and the staged added-line secret scan are reported before any commit recommendation.
- The receipt preserves every blocker and unrun gate, and no Git write, publishing, or deployment has occurred.

## Recovery

| Failure | Recovery |
|---|---|
| Aggregate exits before later gates run | Record the failing gate and exit result, mark the unreached gates unrun, and report the blocker without declaring release readiness. |
| A dependency or required tool is unavailable | Preserve the exact prerequisite failure and leave dependent gates unrun; do not install tools or replace the gate with a weaker check. |
| Version or generated-artifact consistency fails | Cite the files or diagnostics named by the gate and report the required repair separately without changing versions or running generators. |
| `origin/main` is unavailable for the outgoing-commit comparison | Record the missing comparison and its target; leave Git readiness incomplete without fetching or inventing an alternate release base. |
| Staged added-line scan finds a possible secret | Report only the location and finding type, withhold any commit recommendation, and require a scoped remediation request before changing files. |
| Checkout changes while gates are running | Mark the earlier output stale for the new target and repeat the affected gates before making a readiness claim. |

## Autonomy Profile

`afk_local` — prompt budget 0; repair budget 3. A clear request grants bounded work only up to this skill's declared effect level; the profile never upgrades read-only work into a write. Keep working through inspect, act, verify, and bounded repair without asking the user. Before pausing, record phase, assumptions, evidence, attempts, and the smallest resumable next action.

## Evidence Receipt

Return `spk.evidence/v1` with every gate command and exit result, version/generated artifact consistency, git readiness, blockers, risks, and next safe action.

## Guardrails

- Prepare-only by default.
- Never commit, push, tag, publish, or deploy without explicit user confirmation.
- Report blockers before suggesting release.

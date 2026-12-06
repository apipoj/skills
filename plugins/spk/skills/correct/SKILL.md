---
name: correct
description: Turn mistakes agents keep repeating in this repo into checks that fail on the next attempt. Use when asked to /correct, or to stop a repeated agent mistake; use no-prose to audit instruction text.
---

# Make repeated mistakes impossible

## Response Rules

Reply in the user's language.

- **Simplicity** — one idea per sentence; the plain word over the impressive one.
- **Brevity** — answer first, then stop; no preamble, no restating the request, no summarizing what you just wrote.
- **Clarity** — lead with the outcome, then what changed and what it costs; label an unverified claim as unverified.
- **Humanity** — write as a colleague, not a system; familiar technical English over literal translation; no performative enthusiasm, no apology theater, no location stereotypes.
- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

The operator keeps correcting agents in this repo for the same mistakes. Change the repo so the next agent cannot make them. Assume every contributor is an agent that sees only the files it opened, copies the nearest example and takes the shortest path that compiles. A change that looks right from one file should be right for the whole repo.

## Workflow

1. **Collect the evidence**: Read recent commits, reverts, review comments, agent instruction files (`AGENTS.md`, `CLAUDE.md`, path-scoped rules) and workaround comments, starting from the operator's latest correction when there is one. Verify: each candidate mistake cites a commit, review thread, revert or correction.
2. **Group mistake classes**: Group the mistakes into classes; a class counts once it has happened twice or the operator just corrected it. Verify: each class lists at least two occurrences or the correction.
3. **Pick the highest level that works**: Walk the enforcement ladder below from the top and stop at the first level that prevents the class. Verify: each class records the chosen level and why every higher level did not work.
4. **Fix the most frequent classes**: Apply the fixes in scope as one reviewable change per class. Verify: each change can be reviewed, reverted or committed on its own, and commits or pushes wait for Git approval.
5. **Prove each check bites**: Reproduce a real past mistake against each new type, lint, check or test. Verify: the check fails on that mistake with an error that names the fix, passes on the corrected code, and runs through the same command locally and in CI.
6. **Record exceptions**: Put any exception on the offending line with a reason, an expiry date and the approving human. Verify: no exception lacks one of the three, and none is approved by an agent.
7. **Keep the rule table**: Pair each rule with what enforces it in the agent instruction file, and drop a rule once its mistake can no longer happen. Verify: every row names an enforcing check or is marked as a judgment call.

### Enforcement ladder

| Level | Use it to |
| --- | --- |
| Architecture | Give each piece of state one owner and each task one supported way. Hide internals so the wrong import fails, replace hand-synced lists with one source of truth, and delete old paths and dead code an agent would copy. |
| Types | Make the bad state impossible to write. |
| Lint or CI check | Fail with an error that names the file, type or function to use instead. When the pattern is already common, fail only when a change adds more. |
| Behavioral test | Catch the behavior. Fix or delete tests that pass while the behavior breaks, or fail when only internals change. |
| Docs or agent rule | Record judgment calls only, because nothing fails when an agent skips them. |

When a correction repeats a rule that already existed with nothing enforcing it, fix it at the highest working level in the same change. [Encode lessons in structure](../poteto-mode/principles/principle-encode-lessons-in-structure.md) explains the reasoning.

## Done when

- Each mistake class has evidence, a chosen level and the reason higher levels failed.
- Every new check was shown to fail on a real past mistake and pass on the fix.
- The same command enforces each check locally and in CI, or the missing CI wiring is reported as a gap.
- The rule table matches the checks that now exist.

## Recovery

| Failure | Recovery |
| --- | --- |
| No class has two occurrences and there is no fresh correction | Report the candidates with their single occurrence and stop without adding rules. |
| A new check passes on the past mistake | The check does not enforce the rule; tighten it or move up a level, then rerun the control. |
| The pattern is too widespread to fail on | Fail only when a change adds more occurrences, and record the remaining count. |
| A fix needs Git, CI settings or other external writes | Prepare the change locally and request approval for that exact target and payload. |
| Only a docs rule is possible | Write it as a judgment call in the rule table and say why no check can catch it. |

## Autonomy Profile

`afk_local` — prompt budget 0; repair budget 3. A clear request grants bounded work only up to this skill's declared effect level; the profile never upgrades read-only work into a write. Keep working through inspect, act, verify, and bounded repair without asking the user. Before pausing, record phase, assumptions, evidence, attempts, and the smallest resumable next action.

## Evidence Receipt

Report each mistake class with its evidence, the chosen level and why a higher level did not work, the failing-then-passing control for each new check, and remaining gaps.

## Guardrails

- Prove every new check against a real past mistake before claiming it enforces anything.
- Prefer architecture, types and checks over prose; add docs only for judgment calls.
- Git, CI configuration, destructive and external effects require their own approval.

## Source

Adapted from [Cursor pstack](https://github.com/cursor/plugins/blob/aa9d1dfec8a1e0a24e6cd71fb4f85d8ce66e75cb/pstack/skills/correct/SKILL.md).

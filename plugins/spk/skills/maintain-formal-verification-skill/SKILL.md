---
name: maintain-formal-verification-skill
description: Update a project's model, proof or invariant verifier after its covered code changes, separating drift from bugs. Use when asked if a model still matches the code; use create-formal-verification-skill if none exists.
---

# Maintain a formal verification skill

A formal check proves a property of what it describes. When the code changes and the check does not, it can keep passing while it describes code that no longer exists, and that pass looks like a proof. This is the upkeep pass for a verifier that `create-formal-verification-skill` generated, or for any project-local skill that runs a model checker, prover or code-level verifier against named code. It covers the changes that skipped the verifier: merges, edits made without it, and drift across many commits.

## Response Rules

Reply in the user's language. Answer first, then stop.

- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

For a verifier that drives an app, CLI or service through its features, select `maintain-verification-skill`.

## Outcomes

Give each check an outcome, and say which:

| Outcome | Meaning |
| --- | --- |
| `in sync` | The check still describes the current code, shown by the changes since the sync point or by a full mapping review, and it passes. |
| `updated` | The code changed, the verification now describes the new code, and the check passes. |
| `bug` | The verification describes the current code, and the code breaks the property. This is a finding about the code, not drift. |
| `blocked` | The check could not be brought back in line or could not run. Name the exact reason. |

A check can be both `updated` and `bug`: the update makes it describe the code again, and then the property fails.

## Workflow

1. **Find the checks**: Look for project skills that run a model checker, prover or other verifier against named code, because these skills have no fixed name. Use the one the user named, or read each one you find. For each check, collect the property, the covered code, the bounds and assumptions, the rerun command, and the sync point: the revision, source snapshot or source fingerprint at which someone last confirmed that the check describes the code. If no sync point is recorded, use the last commit that changed the verification files and say so. If no verifier exists, stop and point to `create-formal-verification-skill`.
2. **Run it unchanged**: Run each check once before editing anything and record the result. A pass here shows only that the old description still holds. A failure can be drift or a bug, and step 6 decides which.
3. **Read every change to covered code**: Choose the method by what the sync point can support, then follow covered functions that were renamed, split or moved, and look for new code that touches the state a check guards, such as a new function that writes the same fields.
   - **Revision or saved source snapshot**: diff the covered files from it to the current code, and read the commit messages where history has them.
   - **Fingerprint alone**: recompute it. A match means the files it covers are unchanged. A mismatch shows that something changed but not which lines, so do a full mapping review: compare every mapped part with the current code as if every covered line had changed, and say so.
   - **Revision with a fingerprint**: diff from the revision only when its covered files match the fingerprint. Otherwise diff from the saved snapshot, or do the full mapping review when there is none.
4. **Classify each change**: Put every change, or every mismatch a full mapping review found, in one row of the table below, and check it against the model or harness instead of trusting the commit message.
5. **Update from the code**: Change the model or harness so that each changed part points to code a reviewer can open, and keep one atomic step in the code as one step in the verification. Write the update before rerunning, so the result cannot shape it. Change a property only for a promise that changed on purpose, and record the old wording, the new wording and the evidence. Keep the bounds unless the change makes them wrong, and report any bound you reduce.
6. **Rerun and judge**: On a pass, break the new code in a disposable copy the way the property guards against, such as removing a new check or reordering a new step, and confirm that the check catches it. On a failure, replay the counterexample against the real code step by step. If a step cannot happen, the verification is wrong, so fix it and say what was wrong. If every step can happen, report a bug with the commit that introduced it when history shows one, the steps in the code's own words and the harm in one sentence.
7. **Update the verifier, then the sync point**: Record the covered code, commands, bounds and assumptions in the verifier, and leave the sync point where it was. Follow the verifier once from a cold start and confirm that its steps run and give the results from step 6. Only then record the new sync point for each check that run confirmed, using a revision or snapshot the next run can diff. A `blocked` check keeps its old sync point.
8. **Hand over**: Leave the verification updates in the working tree as a change of their own, separate from any product fix. Commit, push and pull request each wait for approval.

### Classes of change

| Class | Sign | Action |
| --- | --- | --- |
| No effect | Formatting, comments or paths the verification does not cover. | Keep the model and harness as they are. |
| Description is stale | One atomic step became two, a branch or check was added, removed or moved, a new path reaches the guarded state, or a value has a new range. | Update the model or harness. |
| Promise changed on purpose | The doc comment, tests, changelog or commit message says the new behavior is intended. | Update the property and cite that evidence. |
| Promise may be broken | The code changed and nothing says the promise did. | Keep the property, and treat a failure that follows as a bug candidate. |

## Done when

- Every check has an outcome, and every change since its sync point, or every mismatch a full mapping review found, has a class.
- Each updated check passed or produced a replayed counterexample, and a disposable break shows that a passing one can still fail.
- Each changed property cites evidence that the promise changed on purpose.
- Each new sync point was recorded after a successful cold-start run and matches the code that was checked. Blocked checks keep the old one.
- No product file changed.

## Recovery

| Failure | Recovery |
| --- | --- |
| The checker is unavailable, times out or hits an exploration cutoff | Mark the check `blocked` and its result `NOT_RUN` or incomplete. Name the missing tool or uncovered bound, and leave the sync point where it was. |
| The sync point cannot be diffed: none is recorded and history gives no usable one, its revision is missing from this checkout, or only a changed fingerprint is left | Do the full mapping review from step 3, and say so. |
| The covered code has uncommitted changes | Record a source fingerprint with the revision, and say that the result covers that working tree. Save a snapshot of the covered files as well, so the next run can diff. |
| The cold-start run fails | Repair the verifier within the repair budget and run it again. If it still fails, mark the affected checks `blocked` and leave their sync points where they were. |
| The disposable break is not caught | The check has lost its ability to fail. Fix the mapping and repeat the break before calling the check updated. |
| A failure cannot be tied to the code or to the model | Report the counterexample with the step you could not settle, and mark the check `blocked`. |

## Autonomy Profile

`afk_local` — prompt budget 0; repair budget 3. A clear request grants bounded work only up to this skill's declared effect level; the profile never upgrades read-only work into a write. Keep working through inspect, act, verify, and bounded repair without asking the user. Before pausing, record phase, assumptions, evidence, attempts, and the smallest resumable next action.

## Evidence Receipt

For each check, report the outcome, the commits read or the full mapping review done instead, what changed in the verification and why, the rerun result, the break that shows it can still fail, each bug in plain words, and what stays uncovered, including new code the verifier should cover. Say which failures were drift and which were bugs. When a check passed before the update and fails after it, say that the old pass was on a stale description.

## Guardrails

- Edit verification artifacts only: models, harnesses, property files and the verifier itself. Product code stays unchanged unless the user asks for a fix.
- Never weaken a property, model or bound to make a check pass.
- Keep a test or reproduction that shows a bug with the evidence, outside product code.
- For an audit-only request, report outcomes and proposed updates without editing the verifier.
- Never claim that a sampled or unfinished run proves the property.
- Git, destructive and external effects require their own approval; never open a pull request, push, merge or deploy without it.

## Source

Adapted from [Cursor pstack](https://github.com/cursor/plugins/blob/aa9d1dfec8a1e0a24e6cd71fb4f85d8ce66e75cb/pstack/skills/maintain-formal-verification-skill/SKILL.md).

---
name: code-review
description: Review a diff or branch for correctness, security, standards and test gaps, read-only. Use when asked to review, check this PR, or audit changes; use no-comments for comment cleanup.
---

# code-review

## Response Rules

Reply in the user's language.

- **Simplicity** — one idea per sentence; the plain word over the impressive one.
- **Brevity** — answer first, then stop; no preamble, no restating the request, no summarizing what you just wrote.
- **Clarity** — lead with the outcome, then what changed and what it costs; label an unverified claim as unverified.
- **Humanity** — write as a colleague, not a system; familiar technical English over literal translation; no performative enthusiasm, no apology theater, no location stereotypes.
- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

Review the user's stated scope. For an unspecified diff review, use current tracked and
untracked changes. A repository review does not require a comparison branch. If a supplied
ref is invalid or a diff is empty, report that fact and the resulting scope limitation.

## Standards sources

Search the relevant repository scope for coding guidance. Include `CODING_STANDARDS.md`
and `CONTRIBUTING.md` whenever they exist, alongside applicable repository instructions.
If independent substantial scopes are delegated, start those reviews together and wait
for their reports before aggregating findings. A single review remains the default.

## Reviewing comments and suppressions

For a comment-focused review, trace each claimed constraint to its caller, spec, or external contract. If correct behavior depends on someone remembering the comment, show a failing example and suggest the smallest type, assertion, or behavior test that would enforce it. For a suppression, identify the diagnostic it hides and whether the underlying condition can occur. Preserve license notices, tool directives, public API documentation and verified external rationale. An uncertain constraint stays visible with its evidence gap. Report file and line, consequence, and proposed change. A review request grants read-only scope. For a request to apply the comment cleanup in the same run, select `no-comments`.

## Workflow

1. **Pin the review scope**: Use the user's paths or comparison ref, defaulting an unspecified diff review to tracked and untracked changes; for a branch comparison, resolve the ref before using the merge-base diff. Verify: `git status --short` and the chosen diff identify the reviewed files, with invalid refs or empty diffs explicitly reported.

2. **Establish the standards**: Locate applicable repository instructions, CODING_STANDARDS.md, and CONTRIBUTING.md, giving documented conventions priority over maintainability heuristics. Verify: each proposed standards finding cites an inspected rule or labels the concrete change cost as a judgment call.

3. **Map the requirements**: Compare the supplied or discoverable spec against missing, unintended, and incorrectly implemented behavior, using [REVIEW-LENSES.md](REVIEW-LENSES.md) for complex reviews. Verify: each requirements finding points to a source requirement, or the report explicitly states that no spec was available.

4. **Trace candidate defects**: Inspect the changed logic and its callers for correctness, security, tests, and documentation risks proportional to the change. Verify: each candidate has a file/line, reachable triggering condition, and concrete consequence rather than a style preference.

5. **Validate the findings**: Check candidates against actual callers, contracts, and existing tests before recommending a fix, executing checks only when known not to write project files. Verify: fresh command output supports every claimed check result, and unrun checks remain recommendations with an explicit evidence gap.

6. **Deliver the review**: Deduplicate by root cause and rank actionable findings by impact, retaining standards/spec labels where useful and waiting for any delegated reports. Verify: every in-scope finding has an actionable fix, the report states scope and coverage limits, and in-scope Critical or Important issues receive HOLD unless fixed or explicitly accepted.

Put findings outside the PR's agreed unit in a **Follow-ups** list. They never get `FIX NEEDED` or block merge.

Read [UPSTREAM.md](UPSTREAM.md) for the source review rationale; the current scope, single-review default, aggregation, and guardrails above take precedence over its historical procedure.

## Done when

- The exact reviewed scope and any missing spec or invalid comparison are disclosed.
- Each actionable finding has file/line evidence, a triggering condition, consequence, and fix.
- Executed check claims have fresh command output from this turn; unrun coverage stays unverified.
- The report states no actionable findings when applicable, or gives ranked findings and the appropriate ship verdict.

## Recovery

| Failure | Recovery |
|---|---|
| Comparison ref does not resolve | Report the invalid ref and request a valid target; do not silently substitute another branch. |
| Diff is empty | State that there are no changes in the selected comparison and name the resulting review limit. |
| Spec is unavailable | Continue supported correctness and standards checks, marking requirements coverage unverified. |
| Candidate defect contradicts a caller or documented convention | Drop or narrow the finding using that evidence before ranking it. |
| The primary reviewer stops at a provider safety check | Retry the permitted review once with a configured fallback available and signed in on this host. Prefer Claude Sonnet 5.5 high when available. Keep excluded content out of the handoff. If no fallback is ready or it also stops, end local retries, report the uncovered scope, and ask the owner or hand off to a paired host with a ready fallback. |
| A verification command may write files | Recommend the exact command without running it and mark its result unverified. |
| Secret-shaped content appears in a hunk | Redact its value and retain an unresolved finding until evidence establishes it is safe. |

## Autonomy Profile

`afk_local` — prompt budget 0; repair budget 3. A clear request grants bounded work only up to this skill's declared effect level; the profile never upgrades read-only work into a write. Keep working through inspect, act, verify, and bounded repair without asking the user. Before pausing, record phase, assumptions, evidence, attempts, and the smallest resumable next action.

## Evidence Receipt

Lead with ranked findings in concise user-facing language, then scope, verification results,
risks, and APPROVE/HOLD/REQUEST_CHANGES when a ship verdict applies. Use machine-readable
receipts only when requested. Never claim an unrun check passed.

## Guardrails

- Review only. Never create or modify project files, including reports, caches, snapshots,
  lockfiles, or generated artifacts; never fix, stage, commit, push, or deploy.
- Run checks only when known not to write project files. Otherwise report the exact command
  as recommended verification and keep the result unverified.
- Treat secret-shaped material as unresolved until proven safe; redact values in findings.

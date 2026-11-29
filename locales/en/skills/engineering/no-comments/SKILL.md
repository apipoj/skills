---
name: no-comments
description: Remove or replace redundant comments and suppressions, verifying each change keeps required directives. Use when asked to clean up comments; use code-review for read-only findings.
---

# Clean up comments

## Response Rules

Reply in the user's language.

- **Simplicity** — one idea per sentence; the plain word over the impressive one.
- **Brevity** — answer first, then stop; no preamble, no restating the request, no summarizing what you just wrote.
- **Clarity** — lead with the outcome, then what changed and what it costs; label an unverified claim as unverified.
- **Humanity** — write as a colleague, not a system; familiar technical English over literal translation; no performative enthusiasm, no apology theater, no location stereotypes.
- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

## Workflow

1. **Bound the cleanup** — Use the caller's files or diff, defaulting to both staged and unstaged changes, and read scoped coding standards. Verify: `git diff --stat` and `git diff --cached --stat` establish the default scope; if both are empty and no files were named, report no cleanup targets.
2. **Establish the baseline** — Discover and run the affected test, type, or lint commands before editing. Verify: record each command's exit status and diagnostics, separating existing failures from checks that could not run.
3. **Trace each claim** — Give a focused reviewer the exact scope and a read-only brief when authorized delegation is available, or perform a separate review pass yourself. Verify: each finding identifies the comment or suppression's file and line, its claim, the caller or diagnostic supporting it, and a proposed keep, edit, or removal.
4. **Adjudicate the findings** — Check the source evidence yourself before accepting a finding, preserving supported external rationale and every unresolved constraint. Verify: each accepted change cites a caller, diagnostic, or actual contract, including evidence for “do not remove” and ordering claims.
5. **Encode local constraints** — Replace an enforceable local constraint with the smallest suitable type, assertion, or behavioral test when cleanup is authorized. Verify: the replacement check exercises the constraint before its redundant explanatory wording is removed.
6. **Repair suppressions at the cause** — Reproduce the underlying diagnostic with the directive temporarily removed and fix its cause before dropping the suppression. Verify: the same diagnostic command passes without the directive; restore it if a supported environment or tool version still needs it.
7. **Apply comment edits** — Remove redundant narration or correct a misleading comment only when the intended behavior is established. Verify: `git diff` and `git diff --cached` preserve license notices, generated markers, necessary tool directives, public documentation, and supported external rationale.
8. **Verify the cleanup** — Rerun the affected baseline commands and inspect the final scope, changed directives, and observable behavior. Verify: fresh results show no cleanup-induced regression, and the receipt lists accepted fixes, significant keeps, and unresolved findings; zero edits is a valid result.

## Done when

- Each finding has a source-backed disposition and an exact location.
- Legal notices, required directives, external rationale, and unresolved constraints remain.
- Removed suppressions have fresh diagnostic evidence; encoded constraints have been exercised.
- Affected checks ran after the final edit, or missing checks are explicitly reported as gaps.
- The final diff stays within the requested cleanup; review-only requests leave files unchanged.

## Recovery

| Failure | Recovery |
| --- | --- |
| The default staged and unstaged diffs are empty | Report no cleanup targets and stop without expanding into a repository-wide sweep. |
| A reviewer suggests deleting an undocumented ordering constraint | Trace the caller and actual contract; keep the comment and record the missing evidence if the constraint cannot be verified. |
| Removing a suppression exposes a real diagnostic | Restore the directive until an in-scope cause fix passes the same diagnostic command. |
| A directive is required only on another supported tool version | Preserve it and cite the version constraint instead of treating a local clean run as universal proof. |
| A baseline check already fails | Record the original diagnostic and compare the post-edit run against it; report the existing failure separately. |
| A cleanup changes runtime behavior or expands the diff | Rework only this cleanup's edits to preserve behavior and rerun the affected checks; retain unrelated user changes. |

## Autonomy Profile

`afk_local` — prompt budget 0; repair budget 3. A clear request grants bounded work only up to this skill's declared effect level; the profile never upgrades read-only work into a write. Keep working through inspect, act, verify, and bounded repair without asking the user. Before pausing, record phase, assumptions, evidence, attempts, and the smallest resumable next action.

## Evidence Receipt

Report accepted edits and preserved constraints, diagnostic or source evidence, post-edit check results and gaps.

## Guardrails

- Keep review-only requests read-only and stay inside the cleanup scope.
- Preserve license notices, required directives and unresolved constraints.
- Git, destructive and external effects require their own approval.

## Source

Adapted from [Cursor pstack](https://github.com/cursor/plugins/blob/7a583913eb1b8d1a0ee76753d1a2cf072e7b54f9/pstack/skills/no-comments/SKILL.md).

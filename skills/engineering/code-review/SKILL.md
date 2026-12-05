---
name: code-review
description: รีวิว code หรือ diff หาปัญหาที่แก้ได้ พร้อมหลักฐานและข้อจำกัดการตรวจ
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

Inspect relevant source, repository standards, and available requirements. Assess correctness,
security, maintainability, tests, and documentation in proportion to the change. For a complex
review, consult [REVIEW-LENSES.md](REVIEW-LENSES.md) for standards and spec lenses.
Missing specs are an evidence gap, not a reason to invent requirements or force setup.

Use the current conversation by default. Delegate only independent substantial scopes when
that improves the review. Verify proposed findings against the actual code, deduplicate by
root cause, and rank by impact. Keep standards/spec labels when useful within one findings list.

If the primary reviewer stops at a provider safety check, retry the permitted review once with a configured fallback available and signed in on this host. Prefer Claude Sonnet 5.5 high when available. Keep excluded content out of the handoff. If no fallback is ready or it also stops, end local retries, report the uncovered scope, and ask the owner or hand off to a paired host with a ready fallback.

Put findings outside the PR's agreed unit in a **Follow-ups** list. They never get `FIX NEEDED` or block merge.

Review is complete when in-scope findings have file/line evidence, a concrete consequence, and an
actionable fix; state checks performed and unresolved coverage. In-scope Critical or Important issues
mean HOLD until fixed or explicitly accepted. With no actionable findings, say so and disclose
verification limits. Style preferences alone are not blockers.

## Autonomy Profile

`afk_local` — ทำงานต่อเองได้ถึง effect level ที่ skill นี้ประกาศเท่านั้น และห้ามยกระดับ read-only เป็น write; prompt budget 0, repair budget 3 รอบ ก่อนหยุดต้องบันทึก phase, assumption, evidence, attempts และ next action ที่ทำต่อได้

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

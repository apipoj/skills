---
name: fix-conflicts
description: Resolve git merge or rebase conflicts by intent, then prove the result builds and tests. Use when a merge, rebase or cherry-pick stops on conflicts; never pushes without approval.
---

# Resolve Merge Conflicts by Intent

## Response Rules

Reply in the user's language.

- **Simplicity** — one idea per sentence; the plain word over the impressive one.
- **Brevity** — answer first, then stop; no preamble, no restating the request, no summarizing what you just wrote.
- **Clarity** — lead with the outcome, then what changed and what it costs; label an unverified claim as unverified.
- **Humanity** — write as a colleague, not a system; familiar technical English over literal translation; no performative enthusiasm, no apology theater, no location stereotypes.
- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

## Workflow

1. **Identify the operation** — Read repository instructions and [UPSTREAM.md](UPSTREAM.md), and record the merge/rebase target and pre-existing user changes. Verify: `git status` identifies the active operation and `git diff --name-only --diff-filter=U` lists its unmerged paths.
2. **Recover each side's intent** — Inspect the base and both revisions with their commit messages, callers, and available issue context before deciding a hunk's meaning. Verify: `git log --oneline --all -- <path>` and the relevant source explain the behavior each side adds, removes, or depends on.
3. **Resolve one hunk** — Preserve both intents without inventing behavior; if either choice loses required behavior, stop with the conflicting requirements and one material question. Verify: `git diff -- <path>` matches the chosen intent and retains unrelated user edits.
4. **Check the resolved behavior** — Discover and run the affected type, test, and formatting checks using the repository's configured commands. Verify: fresh output covers both sides' intended behavior, and `git diff --check` reports no whitespace errors or leftover conflict markers in the patch.
5. **Stage only resolved paths** — Stage the files belonging to this operation after reviewing their final content, leaving unrelated work untouched. Verify: `git diff --cached` contains only the intended resolution and `git diff --name-only --diff-filter=U` is empty.
6. **Complete the active operation** — Use the applicable `git rebase --continue` or `git merge --continue` under the bounded authorization below, repeating steps 2–5 for each remaining rebase stop. Verify: `git status` confirms the operation has ended and final relevant checks pass on the resulting tree.

An explicit request to resolve this merge or rebase grants the bounded Git writes needed to finish it: staging resolved files, `git rebase --continue`/`git merge --continue`, and the conflict-resolution commit itself, including every remaining commit of a multi-commit rebase. An inspection-only request grants none of those writes.

Use revision identities from Git rather than assuming “ours” and “theirs” mean the same thing during merge and rebase. Treat generated files according to repository policy; resolve their source before using an authorized generator.

## Done when

- Every hunk has an intent-based resolution; no incompatible behavior choice is hidden.
- Fresh checks on the final tree pass, with commands and observed results recorded.
- `git status` shows no active merge/rebase and no unmerged paths.
- Unrelated user changes remain intact; no unapproved Git or remote action occurred.

## Recovery

| Failure | Recovery |
| --- | --- |
| No merge or rebase is active | Report `git status` and ask for the intended operation; do not initiate a merge or rebase to manufacture the task. |
| Both sides require incompatible behavior | Leave that hunk unresolved and present both requirements with one recommended decision for the user. |
| A resolved file fails a check | Trace the failure to the selected hunk or its callers and repair the resolution within the operation before staging it. |
| A later rebase commit conflicts again | Inspect that commit's intent and repeat the hunk workflow; do not reuse the previous choice blindly. |
| Continuation fails on an editor, hook, or signing error | Read the exact diagnostic, fix only an authorized local cause, and inspect `git status` before continuing; do not bypass checks or signing policy. |
| A generated or binary conflict cannot be reconciled from source | Consult repository generation policy or request the required artifact decision; do not choose a side without evidence or abort the operation. |

## Autonomy Profile

`decision_aware` — prompt budget 1; repair budget 3. Inspect facts and prepare the smallest useful draft within this skill's declared effect level; read-only skills stay read-only. Use recommended reversible assumptions and bundle only the one material decision that changes outcome, scope, risk, cost, or success. Before pausing, return the decision ledger, recommended default, evidence, and a resumable next action.

## Evidence Receipt

Report artifacts, verification commands, observed results, risks, and the smallest next action.

## Guardrails

- Do not expand scope beyond finishing this merge/rebase.
- Finishing this merge/rebase never authorizes push, force-push, a history rewrite beyond this operation, a new unrelated commit, or abandoning with `--abort` — those still need fresh, separate approval.
- If evidence is incomplete, report the gap instead of guessing.

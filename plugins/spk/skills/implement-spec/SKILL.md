---
name: implement-spec
description: Execute a reviewed spec and its tickets through isolated workers, integrating only verified work. Use when asked to implement the spec or run the tickets; use to-tickets first if no ticket graph exists.
disable-model-invocation: true
---

# Implement a spec

## Response Rules

Reply in the user's language.

- **Simplicity** — one idea per sentence; the plain word over the impressive one.
- **Brevity** — answer first, then stop; no preamble, no restating the request, no summarizing what you just wrote.
- **Clarity** — lead with the outcome, then what changed and what it costs; label an unverified claim as unverified.
- **Humanity** — write as a colleague, not a system; familiar technical English over literal translation; no performative enthusiasm, no apology theater, no location stereotypes.
- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

Implement one supplied spec through its dependency-linked tickets. The result is a
verified integration branch with per-ticket evidence. A ticket is integrated only
after its code reaches that branch and the required checks pass.

## Workflow

1. **Resolve the implementation contract** — read the complete spec and tickets, repository instructions, scoped domain guidance, and relevant ADRs from the configured tracker or local files. Verify: a ledger records their titles and acceptance criteria with unambiguous IDs; a missing ticket graph is reported before dispatch, while complete local inputs need no tracker setup.
2. **Preflight acceptance prerequisites** — inspect required credentials, provisioning, test accounts, fixtures, environments, and human-only checks without exposing secrets. Verify: every prerequisite is marked available, missing, or manual against its affected tickets, and missing prerequisites block those tickets only.
3. **Validate the task graph** — use the read-only [task-graph helper](scripts/task-graph.cjs) with the record format below. Verify: running the helper with `node` on the tickets JSON rejects duplicate IDs, unknown dependencies, and cycles, and returns only eligible pending tickets in `ready`.
4. **Prepare isolation** — propose the integration base, named branches, and isolated worktrees with exact repository, paths, refs, base SHAs, and operations for approval. Verify: `git worktree list --porcelain` and `git rev-parse HEAD` identify reusable owned state and any setup writes not already authorized.
5. **Establish authorized checkouts** — perform only approved setup or reuse a matching owned worktree. Verify: each checkout's recorded base equals the current integration SHA and its existing user changes remain intact, with a wrong base preserved for an approved isolation repair.
6. **Dispatch the ready frontier** — give each independent ready ticket a fresh worker context and exclusive worktree when supported, or process it serially in an approved isolated checkout. Verify: every assignment includes spec, ticket, scoped-doc and exploration pointers, integration SHA, file ownership, and allowed operations without overlapping concurrent writers.
7. **Prove RED** — follow the `tdd` discipline at an agreed public seam using `codebase-design` vocabulary for its boundary. Verify: the focused test command runs before production edits and fails for the ticket's missing behavior rather than a fixture, import, or syntax error.
8. **Implement minimum GREEN** — change only the behavior required by that failing test. Verify: the same focused test command now passes with its full output and exit status recorded.
9. **Verify the worker result** — run focused and required regression checks against the ticket acceptance criteria. Verify: the handoff contains exact changed paths, base SHA, commands and observed results, remaining acceptance gaps, and the proposed commit payload rather than an unsupported completion message.
10. **Revalidate against the integration tip** — check the worker base and test its result against the current tip before any integration. Verify: fresh checks apply to the recorded current integration SHA, and any tip or semantic payload drift invalidates the old verification and approval.
11. **Integrate one approved result** — apply only the concrete commit and merge payload covered by a current exact approval envelope. Verify: the integration branch contains the ticket's change at a recorded SHA and the required post-integration checks pass before its state becomes `integrated`.
12. **Advance the frontier** — update the verified integration records and recompute scheduling. Verify: a fresh task-graph helper run unlocks dependents only when every blocker is integrated with passed checks, never merely worker-done, branched, or in an open PR.
13. **Review spec coverage** — review the whole integration diff with the `code-review` discipline using the exact base-to-tip range and requirements. Verify: every acceptance criterion maps to inspected code and a check result, and review findings are checked against the actual diff before being accepted.
14. **Repair validated findings** — give a fresh isolated worker the reviewed diff and confirmed findings within the repair budget. Verify: affected checks run again for each repair and unresolved findings remain explicit when the budget is exhausted.
15. **Prove aggregate acceptance** — run the repository's required aggregate commands against the final integration tip. Verify: full output and exit codes are read in this turn, every required acceptance criterion has evidence, and unperformed manual checks remain `NOT_RUN`.
16. **Prepare tracker delivery** — assemble the exact push, draft-PR, PR-update, ready-transition, or ticket-closure payload only when tracker policy or the user requires it. Verify: the explicit remote repository, ref, diff, title/body, ticket IDs, and operations are reviewable, and a draft PR has at least one approved integration commit ahead of the base.
17. **Deliver within approval** — execute only approved publication operations and mark a PR ready only after required acceptance and CI are verified. Verify: a fresh tracker read matches the approved payload, or the receipt names the integration branch and all pending tracker actions without inferring publication consent.
18. **Prepare owned cleanup** — offer exact cleanup targets only for worktrees this run owns and obtain approval before removal. Verify: `git worktree list --porcelain` and per-target status show that failed or dirty worktrees, unrelated files, and evidence are preserved.

## Execution contract

Graph input is a JSON array of `{id, dependencies, status, acceptanceReady}` records.
An integrated record additionally requires `integrationSha` and `checksPassed: true`.
The helper proves scheduling consistency; it cannot prove acceptance.
The ready frontier contains pending tickets with ready acceptance prerequisites and
only integrated blockers; after each integration return to dispatch for newly ready work.
If no ticket is ready while work remains, report the blockers rather than dispatching one anyway.

Use host subagents concurrently for independent tickets when available, starting fresh
contexts where supported; keep each concurrent writer in its own worktree.
When delegation or worktrees are unavailable, report that limitation and run serially
in an approved isolated checkout.
Store read-only exploration notes under the artifact policy and communicate via pointers.
Do not invent host-specific skill invocation syntax.

Repeat the RED/GREEN cycle for each behavior before required regressions.
If production code precedes its test, remove only the worker's premature in-scope edits
and rebuild from an observed failing test; preserve unrelated user changes.
Workers may commit only inside an approved envelope; otherwise return the verified
workspace diff and concrete proposed commit payload.
Wrong-base worktrees are preserved, never reset or allowed to absorb unrelated changes.

Whole-spec completion requires both verified integration and complete acceptance evidence.
Missing access, tools, or manual proof stays a named gap even if automated tests pass.
Draft publication may happen after the first approved integration when required;
it does not imply readiness, ticket closure, merge authority, or cleanup consent.

## Done when

- Every ticket is integrated at a recorded SHA with verified checks, or explicitly blocked with its missing prerequisite.
- The final base-to-tip diff has been reviewed against the supplied spec and valid findings are resolved or reported.
- Fresh aggregate commands in this turn prove required automated acceptance; manual checks have actual evidence or remain `NOT_RUN`.
- Required acceptance has no gaps before any whole-spec completion or PR-ready claim.
- Tracker delivery and owned cleanup are read back after exact approval, or remain listed as pending actions.

## Recovery

| Failure | Recovery |
| --- | --- |
| Spec lacks tickets or graph has duplicate IDs, unknown blockers, or cycles | Report the exact missing or inconsistent records and repair the supplied graph within scope before dispatch. |
| Credentials, fixture, or manual provisioning is unavailable | Mark the affected ticket acceptance-blocked, name the prerequisite, and continue only with independent eligible tickets. |
| Existing worktree has the wrong integration base | Preserve its changes and propose a corrected isolated checkout with exact setup approval rather than resetting it. |
| Focused test fails for setup or syntax instead of missing behavior | Repair the harness and rerun RED before production edits; do not count an infrastructure failure as test-first evidence. |
| Worker reports success without check output or current-base evidence | Keep the ticket unintegrated and run the missing checks against the current integration tip before accepting its result. |
| Integration tip or approved semantic payload changes | Recompute the concrete diff, rerun affected verification, and obtain a new exact approval envelope before mutation. |
| Integration or review repair fails twice | Preserve the failing worktree and outputs, record attempts and the unresolved cause, and return the smallest resumable next action. |
| Automated checks pass but manual acceptance is unperformed | Keep that criterion `NOT_RUN`, name who or what can supply the evidence, and withhold completion and PR-ready claims. |
| Push or tracker delivery fails after a partial write | Read back remote refs and tracker state, record completed operations, and revalidate the remaining exact payload and approval before continuing. |

## Approval boundary

A request to implement a spec authorizes in-scope workspace implementation, not automatic
Git or tracker writes. Prepare concrete reviewable results before requesting each required
boundary approval. Use plain affirmatives only for the immediately preceding displayed
intent; questions, quoted approvals and earlier replies do not authorize it. Record the
approved envelope and revalidate it immediately before mutation. Stable approval covers
its declared operation and retry budget; material drift invalidates it. Respect stricter
repository instructions. Merge, deploy, protected-ref writes, force-push and destructive
cleanup are outside implementation authority.

## Autonomy Profile

`boundary_gated` — prompt budget 1; repair budget 2. Prepare and verify the exact boundary intent without mutation, then request one approval for the declared operation. After approval, complete every stage and allowed retry inside the stable envelope without another prompt. Before pausing, persist the approved envelope digest, current phase, evidence, attempts, and rollback or recovery path.

## Evidence Receipt

Report the integration branch and SHA, tickets integrated or blocked, actual check results,
manual acceptance gaps, approval-dependent actions and any approved PR URL. Include the
smallest next action. Use machine-readable scheduling records only when helpful internally
or requested; the user-facing result stays concise.

## Guardrails

- Never dispatch an acceptance-blocked ticket or claim a worker's self-report as proof.
- Never reset a worktree, write shared files concurrently, stage unrelated paths or
  silently broaden the spec to remove a blocker.
- Apply exact Git, remote and cleanup approval boundaries; implementation approval is
  never merge, deployment or protected-branch authority.
- Missing tools and unrun acceptance remain explicit gaps.

## Provenance

See [PROVENANCE.md](PROVENANCE.md) for the reviewed upstream source and SPK adaptations.
The retained [UPSTREAM.md](UPSTREAM.md) is comparative material; this workflow defines execution.

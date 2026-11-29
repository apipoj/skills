---
name: plan
description: Turn a software change into scoped tasks with exact files and a check per task, read-only. Use when asked to plan, break down or scope work before coding; use poteto-mode to implement.
---

# plan

## Response Rules

Reply in the user's language.

- **Simplicity** — one idea per sentence; the plain word over the impressive one.
- **Brevity** — answer first, then stop; no preamble, no restating the request, no summarizing what you just wrote.
- **Clarity** — lead with the outcome, then what changed and what it costs; label an unverified claim as unverified.
- **Humanity** — write as a colleague, not a system; familiar technical English over literal translation; no performative enthusiasm, no apology theater, no location stereotypes.
- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

Produce a plan that another developer can execute. Distinguish plan-only from
plan-and-implement intent before handing off work.

## Workflow

1. **Resolve the requested outcome** — Distinguish plan-only from plan-and-implement intent using the current conversation and record scope, non-goals, and assumptions. Verify: the plan explicitly names the requested outcome and whether implementation is authorized.

2. **Inspect the implementation surface** — Read applicable repository instructions, relevant source and tests, and constraints before choosing task boundaries. Verify: every affected file has an exact inspected path or a bounded discovery step, with existing interfaces and dependencies identified.

3. **Define acceptance criteria** — Translate requirements into observable behavior and preserve material product choices for the user. Verify: each criterion names an expected result, and any unresolved user-owned decision states its effect on scope, risk, cost, or success.

4. **Decompose the work** — Write dependency-ordered tasks that each deliver one coherent outcome, naming exact paths, interface changes, and any architecture or rollout/rollback decision that affects execution. Verify: each task has one clear objective and downstream tasks use the same interface names and types as their prerequisites.

5. **Attach verification** — Pair each task with a concrete proving command and expected output, choosing focused checks for small changes, reliable bug regressions, and strict TDD when explicitly requested or justified by a high-risk stable seam, consistent with poteto-mode. Verify: every acceptance criterion maps to an implementation task and check, with a full suite included when policy, release requirements, or insufficient narrower coverage requires it.

6. **Review the plan** — Compare the complete task list against the requirements and repository evidence, resolving unsupported assumptions within current authority. Verify: a fresh read or search command in this turn supports the named paths and constraints, while planned test commands remain labeled as proposed rather than passed.

7. **Deliver the plan** — Use the destination policy below to return one canonical plan with material risks, unresolved decisions, and the smallest next action. Verify: the saved file or inline plan contains the reviewed tasks and acceptance checks, without a duplicate editable wiki body.

Before saving, read the target project's `docs/agents/artifacts.md` when present.
Default to `ai_context/work/plans/YYYY-MM-DD-<slug>.md`; promote to `docs/plans/` only
for a policy-required or requested team-shared/audit record. Read `ai_context/wiki/plans/`
only as a legacy compatibility fallback; the wiki may hold a summary and pointer,
never a duplicate editable plan body. If no writable scaffold or configured destination
exists, return the plan inline.

For `plan_only`, stop after the reviewed plan. For `plan_and_implement`, continue into implementation without another user prompt, carrying the original bounded workspace authority to `poteto-mode`. Completion includes implementation, relevant checks, and
repair of failures caused by the change within scope; a first draft is not completion.
A blocked plan keeps its unresolved decisions and next action explicit. Specialists are
optional for independent substantial questions, not a prerequisite for planning.

## Done when

- The plan names scope, non-goals, observable acceptance criteria, and implementation authority.
- Every criterion maps to an ordered task with exact paths or discovery steps and a proving check.
- A fresh inspection command from this turn supports repository claims; proposed checks are labeled unexecuted.
- One canonical plan is delivered at the permitted destination or inline, with risks and unresolved decisions visible.
- Plan-and-implement requests continue through implementation and relevant verification before claiming the overall request complete.

## Recovery

| Failure | Recovery |
|---|---|
| A requirement has no implementing task | Add the owning task and its acceptance check before handing off the plan. |
| A named file or interface is absent | Inspect the actual source and replace the assumption with an existing path or an explicit discovery task. |
| Tasks disagree on interface names or types | Reconcile the producing task and dependent tasks against the same inspected contract. |
| A material product decision blocks task design | State the alternatives and their impact, asking only for the user-owned decision while continuing independent work. |
| No writable scaffold or configured plan destination exists | Return the canonical plan inline rather than creating an unapproved directory or duplicate wiki body. |
| Plan-only intent is mistaken for execution authority | Stop before source edits and deliver the reviewed plan with implementation explicitly unauthorized. |

## Autonomy Profile

`afk_local` — prompt budget 0; repair budget 3. A clear request grants bounded work only up to this skill's declared effect level; the profile never upgrades read-only work into a write. Keep working through inspect, act, verify, and bounded repair without asking the user. Before pausing, record phase, assumptions, evidence, attempts, and the smallest resumable next action.

## Evidence Receipt

Report the plan or its path, acceptance criteria, relevant repository evidence, verification
approach, material risks, and whether implementation is authorized, in user-facing language.
Separate proposed checks from executed checks. Internal receipts are optional on request.

## Guardrails

- Do not modify production source while planning is unresolved or unverified.
- Plan-only authority never expands into implementation, Git, remote, or destructive work.
- An end-to-end local request does not authorize commit, push, PR creation, or deployment;
  preserve exact approval for the current target and payload.
- Preserve material product choices for the user and label assumptions.

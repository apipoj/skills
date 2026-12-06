---
name: no-prose
description: Audit agent-facing prose, replace enforceable rules with code, types, lints or tests, and prune the rest by blinded ablation. Use when asked to /no-prose or trim AGENTS.md, rules or skills; use correct for mistakes.
---

# Replace agent prose with checks

## Response Rules

Reply in the user's language.

- **Simplicity** — one idea per sentence; the plain word over the impressive one.
- **Brevity** — answer first, then stop; no preamble, no restating the request, no summarizing what you just wrote.
- **Clarity** — lead with the outcome, then what changed and what it costs; label an unverified claim as unverified.
- **Humanity** — write as a colleague, not a system; familiar technical English over literal translation; no performative enthusiasm, no apology theater, no location stereotypes.
- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

Scope defaults to the repository root, or to the directories and files the caller names. Agent-facing prose includes `AGENTS.md`, `CLAUDE.md`, host rule folders (`.claude/`, `.cursor/rules/`, `.agents/`), project skills, and architecture or spec docs that agents read.

## Workflow

1. **Inventory and classify**: List every agent-facing file in scope with its byte size, and classify each claim as restates code or types, mechanically enforceable, or judgment call. Verify: every claim in scope has exactly one class and the starting byte total is recorded; an audit-only request stops here and reports the proposed deletions and checks without editing.
2. **Delete dead prose**: Delete claims that restate code, types, package scripts, or rules an existing linter or compiler check already enforces. Verify: each deletion cites the code or check that already carries the rule.
3. **Enforce first**: Convert the remaining enforceable claims into types, typed APIs, lints whose error names the replacement, or tests, following [encode lessons in structure](../poteto-mode/principles/principle-encode-lessons-in-structure.md). Verify: each new check fails on a real violation and passes on correct code before the replaced prose is deleted, with no duplicate left beside it.
4. **Keep unenforced guardrails**: Keep every operational, runtime, security or approval rule unless enforcing code you inspected exists and passes. Verify: each retained guardrail either stays as prose or points to a check that passed in this run.
5. **Shrink always-on files**: Reduce root files such as `AGENTS.md` and `CLAUDE.md` to survivors that checks cannot catch. Move task-specific judgment into on-demand skills or path-scoped rules. Verify: byte counts after editing sit beside the starting counts.
6. **Decide whether to ablate**: Stop without an ablation when no prose survives, or when one short file keeps only unencodable operational or policy guardrails. When surviving prose spans several files and the caller did not ask for the ablation, end with a one-line pointer to it instead. Verify: the reply states which branch applied.
7. **Pre-register the ablation**: Pick one or two real tasks with an objective rubric and probe tests, and freeze the prune rule before any arm runs, as the [Evaluation playbook](../poteto-mode/playbooks/eval.md) describes. Verify: the rule, the conditions in the table below and their clean commits are recorded before results exist.
8. **Run and audit the replicates**: Run three fresh isolated replicates per condition, then read each transcript for the files the agent actually opened and any read of git history, sibling branches or other runs. Verify: leaks and blinding defects are listed, and leaked runs are discarded and rerun.
9. **Grade blind**: Grade diffs and built artifacts with branch names, commit SHAs and agent notes stripped, using automated probes plus a judge from another vendor with counterbalanced order. Verify: when no other-vendor judge is available, the report says so and relies on the probes.
10. **Report and prune by the rule**: Report medians, replicate spread, probe pass rates and byte sizes per condition, plus files never opened and cases where extra text helped or hurt. Delete what fails the pre-registered rule and turn each recurring failure into a test, type or lint. Verify: no file that missed the bar survives with a rationalization.

### Ablation conditions

| Condition | Instructions present |
| --- | --- |
| A | Full current instructions and skills. |
| B | Domain-only instructions. |
| C | Minimal root instructions, with no skills and no extra docs. |

Every condition keeps the operational, security and approval guardrails that step 4 retained, so no arm runs without them.

An example prune rule: drop the larger text set unless its median beats the smaller set by at least 2 points with no probe regressions.

## Done when

- Every claim in scope is classified, and each enforceable one is either a passing check with a proven failing control or listed as a gap.
- Replaced prose is gone, and operational, security and approval guardrails survive unless real enforcing code passed.
- Byte counts before and after are reported for multi-file audits.
- Any ablation used a pre-registered rule, blinded grading and transcript audits, or the reply says why ablation was skipped.

## Recovery

| Failure | Recovery |
| --- | --- |
| A new check passes on the violation it should catch | Tighten the check or keep the prose; do not delete the claim yet. |
| The runtime cannot spawn isolated replicates | Keep the enforcement results, mark the ablation `NOT_RUN` with the blocker, and leave the surviving prose in place. |
| No judge from another vendor is available | Grade with deterministic probes only and report the missing judge as a gap. |
| A transcript shows a cross-condition leak | Discard that run, fix the isolation and rerun the replicate before scoring. |
| Pruning would remove an approval or security rule | Keep it until enforcing code exists and passes, and report it as an intentional survivor. |

## Autonomy Profile

`afk_local` — prompt budget 0; repair budget 3. A clear request grants bounded work only up to this skill's declared effect level; the profile never upgrades read-only work into a write. Keep working through inspect, act, verify, and bounded repair without asking the user. Before pausing, record phase, assumptions, evidence, attempts, and the smallest resumable next action.

## Evidence Receipt

Report the claim inventory and classes, deleted and encoded claims with their failing-then-passing controls, byte counts before and after, the ablation scorecard or the reason it was skipped, and gaps.

## Guardrails

- Never delete an operational, security or approval rule without passing enforcing code.
- Keep audit-only requests read-only.
- Prune only by the pre-registered rule; never rationalize keeping prose that missed the bar.
- Git, destructive and external effects require their own approval.

## Source

Adapted from [Cursor pstack](https://github.com/cursor/plugins/blob/aa9d1dfec8a1e0a24e6cd71fb4f85d8ce66e75cb/pstack/skills/no-prose/SKILL.md).

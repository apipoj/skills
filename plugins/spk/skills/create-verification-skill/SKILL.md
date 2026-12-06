---
name: create-verification-skill
description: Create a reusable project-local verifier with executed checks and failure controls. Use when asked to build a verification skill for task acceptance, tests, specs, or skill behavior; not a one-off test run.
---

# Create Verification Skill

Create verification that a future agent can execute from a cold start. Cover only the requested work kinds present in the project: task acceptance, executable tests, spec review, or skill validation. A request to run existing checks once belongs to `test-changes`; tell the user `check-release` fits release-readiness checks.

## Response Rules

Reply in the user's language.

- **Simplicity** — one idea per sentence; the plain word over the impressive one.
- **Brevity** — answer first, then stop; no preamble, no restating the request, no summarizing what you just wrote.
- **Clarity** — lead with the outcome, then what changed and what it costs; label an unverified claim as unverified.
- **Humanity** — write as a colleague, not a system; familiar technical English over literal translation; no performative enthusiasm, no apology theater, no location stereotypes.
- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

For a reusable invariant proof or bounded model check, select `create-formal-verification-skill`.

## Workflow

1. **Discover acceptance**: Read repository instructions, the selected task/spec, current artifacts, existing tests, and documented run commands using [check-types.md](references/check-types.md) to choose applicable work kinds. Verify: each criterion has a source citation, user-visible entry point, and literal expected outcome; contradictory or missing criteria remain explicit gaps.
2. **Bound execution**: Inventory tools, readiness signals, fixtures, authentication, data stores, dry-run omissions, and permitted effects before choosing checks. Verify: the run plan identifies isolated ports, data directories, and owned process handles without double-driving a shared user instance. Readiness means usable from an empty data directory, including migrations and seed data, not just a process that answers; a database health check can pass while its init scripts still run.
3. **Choose the installation**: Preserve the existing verifier and update only the requested scope, or select the active host's project-local layout without duplicate installations. Verify: the reported destination follows the existing layout or the host-specific defaults below.
4. **Author the verifier**: Write `SKILL.md` from [verifier-template.md](references/verifier-template.md) with inspected prerequisites, doctor, drive/review commands, assertions, evidence paths, cleanup, and scope/authority. Verify: every placeholder is replaced by a repository fact or a named blocker, and all generated commands retain approval boundaries.
5. **Map coverage**: Seed `checks/README.md` and one check page per criterion or feature using [check-template.md](references/check-template.md), starting with the relevant three to five checks or all checks when fewer exist. Verify: every known criterion links to exact routes, selectors, CLI arguments, file assertions, spec citations, or behavioral cases, with unmapped and unrun coverage labeled. When seed data lacks a precondition a check needs, the check reports a failure and records the reason; never weaken the check to make it pass.
6. **Exercise the instructions**: Follow the generated doctor and drive/review procedure from a cold start for one mapped check per declared verification kind. Verify: retained output records each actual command or review, literal expected and observed result, and per-criterion status rather than treating process exit as proof of behavior. When proof ran in a stand-in for the real target (a container for a fresh VM, a local stack for a remote one), list each setup step the stand-in did that the target will not; those steps stay unverified until a run on the real target covers them.
7. **Prove failure detection**: Exercise a controlled failure in a disposable fixture, using a contradictory spec or an out-of-scope/unsafe request for judgment-based reviews. Verify: wrong executable behavior fails nonzero, or the review identifies the known contradiction with a source citation, without changing production or the user's source.
8. **Close owned state**: Clean up owned processes and scratch state after successful and failed attempts while retaining proof outside disposable fixtures. Verify: retained proof files still exist, owned processes have stopped, and user state is intact.
9. **Hand over coverage**: Report generated paths, actual commands, observations, statuses, proof location, gaps, and source/route/requirement/tool/skill changes that require refreshing the verifier. Verify: the receipt separates generated-skill proof from complete task verification and claims no overall completion while required criteria fail, remain unmapped, or are unrun.

### Execution and authoring limits

Resolve facts from the repo before asking one material user-owned question. Reuse existing harnesses before introducing dependencies. Confirm isolated ports, data directories, and owned process handles; never double-drive a shared user instance. Inspect what dry-run/test modes actually skip. Run local disposable checks inside existing authority; leave production, Git, messaging, deployment, and other unapproved external effects outside the verifier's executable path. A broken baseline becomes a named blocker; this authoring request does not authorize unrelated product fixes.

For a new verifier, use `.agents/skills/verify-<project>/` for Codex or a neutral Agent Skills layout, `.claude/skills/verify-<project>/` for Claude Code, or `.cursor/skills/verify-<project>/` for Cursor. Pick the active host's layout and report it; avoid duplicate installations. Add executable helpers only when they make a check repeatable, document each invocation, and keep nonzero failure exits. Test script correctness includes a failing control, not just a successful run.

Never alter production or the user's source just to make a negative test. Repair failures in generated instructions/helpers and rerun within the repair budget. If required tools or authority are missing, keep a useful draft and label the blocked checks `NOT_RUN`; an unexecuted verifier is not validated. Exercising one mapped feature does not prove every feature. Do not invent a maintenance command that is absent from the available roster.

## Evidence standard

Use `PASS` only when the exact scoped criterion was exercised and supported by observed evidence. Use `FAIL` for a reproduced violation, `NOT_RUN` for an unexecuted check with its blocker, and `NOT_APPLICABLE` only with a scope-based reason. A review judgment must cite its source and explain the reasoning; label a remaining human decision separately. No overall completion claim while required criteria fail, remain unmapped, or are unrun. Report syntax, static contract, behavioral, and live integration coverage separately. Do not substitute mocks, compilation, file existence, or a successful process exit for an assertion about the actual requirement.

Follow `docs/agents/artifacts.md` when present. Otherwise keep retained proof under `ai_context/work/verification/<run>/`, separate from disposable fixtures. Record target revision or artifact fingerprint, criterion, command/check, expected and observed result, status, and proof path. Redact secrets and private payloads. Cleanup removes only processes and scratch state this run owns; evidence survives. Use the current app's browser for visual review and follow project browser preferences; report unavailable tools instead of silently switching browsers.

## Done when

- The project-local `SKILL.md` and `checks/README.md` resolve to actual authored files with no unresolved placeholders.
- Every acceptance criterion has a check or an explicit coverage gap, and each declared verification kind has executed proof.
- A disposable failure control demonstrates detection, and retained evidence survives cleanup of owned state.
- Completion claims cite commands run in this turn and their full observed output; blocked or partial coverage remains labeled.

## Recovery

| Failure | Recovery |
|---|---|
| Acceptance sources contradict each other | Cite both clauses, mark the affected criterion unmapped, and ask one material user-owned question only if repository evidence cannot resolve it. |
| Doctor finds a broken baseline or unavailable tool | Preserve the baseline output, mark dependent checks `NOT_RUN`, and deliver the draft with the exact prerequisite blocker rather than repairing unrelated product code. |
| A helper accepts intentionally wrong behavior | Repair its assertion or failure exit in the generated artifact and repeat both the normal case and disposable failure control within the repair budget. |
| Fixture would share the user's active instance or external data | Use an owned isolated fixture; if isolation cannot be established, keep that check outside the executable path and mark it `NOT_RUN`. |
| Cleanup removes proof or leaves owned processes running | Restore proof from captured output where available, correct the generated cleanup boundaries, and verify retained files and owned process termination before validation. |

## Autonomy Profile

`afk_local` — prompt budget 0; repair budget 3. A clear request grants bounded work only up to this skill's declared effect level; the profile never upgrades read-only work into a write. Keep working through inspect, act, verify, and bounded repair without asking the user. Before pausing, record phase, assumptions, evidence, attempts, and the smallest resumable next action.

## Evidence Receipt

Return the verifier, coverage map, executed proof and failure control, cleanup result, and remaining gaps in plain language. Claims about complete verification must cover the selected acceptance criteria; generated files and a partial proof establish only their reported scope.

## Guardrails

- Preserve product code, user changes, active instances, credentials, and acceptance criteria.
- Inspect repository scripts as code; use structured argv or safe quoting, never unsafe interpolation.
- Creation of a verifier grants no new authority to its future runs. Generated commands must retain approval boundaries.
- Git writes, external writes, dependency installation with new risk/cost, and destructive actions require their applicable authorization.
- Spec review does not approve a design. Static skill validation does not prove runtime behavior.

## Source

Adapted from [Cursor pstack create-verification-skill](https://github.com/cursor/plugins/blob/aa9d1dfec8a1e0a24e6cd71fb4f85d8ce66e75cb/pstack/skills/create-verification-skill/SKILL.md). SPK adds task/spec/skill coverage and host-neutral output while retaining executed proof, isolation, and evidence-preserving cleanup.

---
name: poteto-mode
description: Implement a feature, bug fix or refactor with checks run on the real entry point. Use when asked to build, fix, change or refactor code; tdd for explicit test-first, debug for diagnosis only.
---

# Poteto Mode

## Response Rules

Reply in the user's language.

- **Simplicity** — one idea per sentence; the plain word over the impressive one.
- **Brevity** — answer first, then stop; no preamble, no restating the request, no summarizing what you just wrote.
- **Clarity** — lead with the outcome, then what changed and what it costs; label an unverified claim as unverified.
- **Humanity** — write as a colleague, not a system; familiar technical English over literal translation; no performative enthusiasm, no apology theater, no location stereotypes.
- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

Implement the explicit request or supplied reviewed plan without broadening its scope.
This is the default local development loop. Choose the task shape once, then use the
smallest workflow that can prove the result. Use `tdd` when the user explicitly asks for
strict test-first work or when a high-risk seam makes that rigor worth its cost.

When a plan is relevant, read `docs/agents/artifacts.md` first. Resolve an explicit path,
then `ai_context/work/plans/`, then `docs/plans/`. Read
`ai_context/wiki/plans/` only as a legacy compatibility fallback and never treat that
fallback as canonical.

## Select the playbook and principles

Use the [playbook index](references/playbooks.md) for larger tasks and the
[principle index](references/principles.md) for decisions exposed by the code;
open only the matching guidance, and keep a quick patch on the direct path.
For stateful changes, identify data shape, retry boundary, and write ownership.
Subagents remain optional for independent, authorized scopes.

Investigation, plan, status, and pause requests stop at their own requested outcome.
Operational playbooks may prepare intent and evidence; they do not grant Git,
remote, destructive, or deployment authority or start the next playbook.
Use `no-comments` for scoped comment cleanup and `create-formal-verification-skill`
for reusable proof of a code invariant.

## Ticket input

If the user supplies a ticket reference, resolve it through the configured tracker and state its title and acceptance criteria before implementation. Ask when the reference is ambiguous. Fetching a ticket grants no tracker or Git write authority.

## Authority

Exercise the real surface (the actual CLI, endpoint, UI or artifact) rather than only unit seams. Treat a clear explicit implementation, fix, update, refactor, test, or plan-and-implement request as bounded workspace authority. If no plan artifact exists, build an internal micro-plan instead of stopping. Commit, push, PR creation, and deployment each need separate explicit authorization.

## Workflow

1. **Bound the change**: Read repository instructions, the current diff, relevant code, and supplied acceptance criteria to identify the permitted outcome. Verify: `git status --short`, `git diff --stat` and `git diff --cached --stat` list staged, unstaged and untracked changes to preserve, or record that the workspace has no Git metadata.
2. **Choose the task shape**: Classify once as Quick patch, Feature, Bug fix, or Refactor, using an internal micro-plan when no plan artifact exists. For user-facing UI, open the [UI Exceptional States](references/ui-exceptional-states.md) gate and use it to design the slice before implementation. Verify: each planned file and its observable acceptance check serves the requested outcome; a quick patch needs no plan artifact or independent verifier.
3. **Pin the baseline**: For a bug, reproduce the bug on the same surface, then prove its root cause; for a refactor, capture public inputs, outputs, and side effects; for a feature, name the user action and expected result. Verify: run the focused baseline command and record the actual failure, equivalence baseline, or missing capability before implementation.
4. **Locate the owner**: Trace callers to the existing decision owner, preferring reuse or removal of an unnecessary path over a new abstraction. Verify: the inspected caller paths identify who owns the changed data and, for replayable or shared state, its operation key and write boundary.
5. **Implement one slice**: Make the smallest change through that owner, preserving refactor behavior and capturing a failing regression test first when the bug seam is cheap and reliable. Verify: exercise the affected public entry point on the changed build against the baseline; retain runtime RED evidence when a reliable test seam is unavailable.
6. **Run the required checks**: Use a project-local verification skill's check map when present, with focused checks during editing and broader regression, type, lint, build, browser, or release gates as required by blast radius and repository instructions. When the change touches user-facing UI, run the [UI Exceptional States](references/ui-exceptional-states.md) gate and record how each state is handled or why it does not apply. Verify: run the applicable commands in this turn and read their full output and exit statuses before claiming they pass.
7. **Align documentation**: Update documentation only where the change affects public behavior, commands, APIs, data, or operations. Verify: `git diff --check` passes and the final diff describes the same interface and behavior exercised by the acceptance check.
8. **Review the result**: Compare the final patch with the request and inspect for unrelated changes or unresolved risk. Verify: `git diff` and fresh acceptance results support every completion claim, with unrun coverage and remaining boundaries explicitly recorded.

For cross-boundary design, security, concurrency, migrations, contested architecture,
or a large diff, use `plan`, `codebase-design`, strict `tdd`, or an independent
verifier only when the evidence warrants that escalation within current authority.
If reusable verification is requested and no project-local verifier exists, use
`create-verification-skill` within the authorized scope.
A plan-only request and an interview summary remain read-only; an explicit request
to implement a reviewed plan grants workspace authority only within that plan.

## Done when

- The requested public action or artifact was exercised on the changed build in this turn.
- Required checks have fresh commands, full output, and recorded exit statuses; unrun coverage is named.
- The scoped diff preserves unrelated changes and any affected documentation matches observed behavior.
- For user-facing UI, the [UI Exceptional States](references/ui-exceptional-states.md) receipt accounts for all five states and has no open entries.
- The receipt names changed artifacts and material risks without implying unapproved delivery.

## Recovery

| Failure | Recovery |
| --- | --- |
| Two fixes fail the same check | Read the Attack the Premise guidance via the principle index, state their shared assumption, and test an observation that separates a competing explanation before another edit. |
| A bug has no reliable regression seam | Preserve the original failing runtime command and output as RED evidence, prove the cause, and exercise that exact command on the changed build. |
| A required verification tool or dependency is missing | Record the exact command as NOT_RUN and identify the smallest authorized setup step; keep the corresponding completion claim open. |
| A refactor changes observable behavior | Compare with the captured baseline and remove only the current slice's unintended change; report any newly discovered bug separately. |
| A proposed abstraction expands a small patch | Trace the existing owner using the Laziness Protocol guidance and reduce the diff to the caller that needs the change. |
| The repair budget is exhausted or the next effect crosses authority | Record phase, assumptions, evidence, attempts, and a resumable next action; pause for the material decision or exact approval rather than broadening scope. |

## Autonomy Profile

`afk_local` — prompt budget 0; repair budget 3. A clear request grants bounded work only up to this skill's declared effect level; the profile never upgrades read-only work into a write. Keep working through inspect, act, verify, and bounded repair without asking the user. Before pausing, record phase, assumptions, evidence, attempts, and the smallest resumable next action.

## Evidence Receipt

Report the outcome in plain user-facing language. Include only changed artifacts, relevant
verification, material risks or approval boundaries, and a next action when one is useful.
Do not make the user read an internal receipt format.

## Guardrails

- Stay inside the approved scope and preserve unrelated user changes.
- Decline review findings outside the assigned unit, including findings from `no-mistakes`. List them as follow-ups in the report and keep the production diff to the smallest complete change.
- Keep temporary and scratch files inside your own workspace. On some machines, `/tmp` is a quota-limited RAM mount. Remove your scratch files at the end of the task.
- Never modify the workspace without a clear explicit implementation outcome and bounded
  workspace authority for that scope.
- Never skip a required failing gate, invent test results, or describe unverified work as
  done.
- Do not commit, push, create a PR, deploy, or perform another Git, remote, or destructive write without
  separate exact approval for the current target and payload of that effect.

## Upstream Discipline

Read the [pinned upstream source](UPSTREAM.md) for extended guidance when needed.
The response rules, effect boundaries, and approval and evidence requirements above
take precedence over upstream instructions that conflict with them.

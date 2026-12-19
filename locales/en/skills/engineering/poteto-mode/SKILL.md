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
Choose the task shape once (Quick patch, Feature, Bug fix, or Refactor) and use the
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
Subagents remain optional for independent scopes.
Investigation, plan, status, and pause requests stop at their own requested outcome,
and a request for one playbook does not start the next.
Use `no-comments` for scoped comment cleanup and `create-formal-verification-skill`
for reusable proof of a code invariant.

## Ticket input

If the user supplies a ticket reference, resolve it through the configured tracker and state its title and acceptance criteria before implementation. Ask when the reference is ambiguous.

## Authority

Treat a clear explicit implementation, fix, update, refactor, test, or plan-and-implement
request as bounded workspace authority; if no plan artifact exists,
build an internal micro-plan instead of stopping. A plan-only request or an interview
summary stays read-only. Read the repository's applicable instructions (such as
`AGENTS.md`, `CLAUDE.md`, or `CONTRIBUTING.md`) before you treat them as silent, then
decide each delivery action on its own:

- **Commit** on a non-default branch, unless a repository rule forbids agent commits or the user asked to keep the change local; then leave the change uncommitted.
- **Push** that branch, unless a rule forbids agent pushes or the user asked for local only. Treat pushed content as published: the branch and pull request can be closed and deleted, but others may already have fetched it.
- **Open or update its pull request**, unless a rule forbids agent pull requests or the user asked for none.

Merging, deploying, publishing, force-pushing, writing to the default or a protected
branch, any other remote write, and any destructive or irreversible effect need the
owner's explicit approval for the exact current target and payload, unless the
repository's instructions grant it, because they change what other people run or rely
on. Recheck the target and payload immediately before the effect; approval for one
revision, environment, or payload does not carry over to another.

## Workflow

The outcome is the requested change working on the real surface (the actual CLI,
endpoint, UI or artifact), proven on the changed build, and delivered as a reviewable
pull request when Authority allows it. These steps carry the constraints:

1. **Pin the baseline on the real surface** before editing: reproduce a bug on the surface where it was reported and prove its root cause; capture a refactor's public inputs, outputs, and side effects, which even a quick refactor must show it preserves; name a feature's user action and expected result. For user-facing UI, design the slice with the [UI Exceptional States](references/ui-exceptional-states.md) gate first.
2. **Change one slice through the existing owner**: make the smallest justified change, trace callers to the code that owns the decision, prefer reuse or removing a path over a new abstraction, and capture a failing regression test first when the bug seam is cheap and reliable.
3. **Run the required checks**: use the project-local verification skill's check map when present, focused checks while editing, and the regression, type, lint, build, browser, or release gates that blast radius and repository instructions require. For user-facing UI, run the [UI Exceptional States](references/ui-exceptional-states.md) gate and record how each state is handled. Update documentation where public behavior, commands, APIs, data, or operations changed.
4. **Deliver within authority**: the outcome is a pull request on the intended repository and branch whose new commits are exactly this task's commits, touching only this task's paths, with no secrets. Stage the task's paths by name, never everything. Before pushing, compare the exact outgoing commits and paths with the remote branch (or the base branch when the branch is new), because an earlier local commit or a commit hook can add content the staged diff never showed; stop if anything there is not this task's. Push to a non-default, unprotected branch with an explicit remote and one explicit destination ref (`git push <remote> HEAD:refs/heads/<branch>`), not a bare `git push` that follows upstream or push-URL config. Pass the repository explicitly on every hosting write (`--repo <owner/repo>`), and confirm the base repository and head branch before creating the pull request and from its returned URL after. Stop before merge.

For cross-boundary design, security, concurrency, migrations, contested architecture,
or a large diff, use `plan`, `codebase-design`, strict `tdd`, or an independent
verifier only when the evidence warrants that escalation.
If reusable verification is requested and no project-local verifier exists, use
`create-verification-skill`.

## Done when

- The requested public action or artifact was exercised on the changed build in this turn.
- Required checks have fresh commands, full output, and recorded exit statuses; unrun coverage is named.
- The scoped diff preserves unrelated changes, `git diff --check` passes, and any affected documentation matches observed behavior.
- For user-facing UI, the [UI Exceptional States](references/ui-exceptional-states.md) receipt accounts for all five states and has no open entries.
- For user-facing UI, a real screenshot of each changed screen, captured from the running changed build in this turn, backs the claim; a description, mock, or test log is not proof, and an unavailable browser is a named gap.
- The change is committed on a non-default branch and its pull request is open, or the receipt says which repository rule, missing remote, or user request kept it local.

## Recovery

| Failure | Recovery |
| --- | --- |
| Two fixes fail the same check | Read the Attack the Premise guidance via the principle index, state their shared assumption, and test an observation that separates a competing explanation before another edit. |
| A bug has no reliable regression seam | Preserve the original failing runtime command and output as RED evidence, prove the cause, and exercise that exact command on the changed build. |
| A required verification tool or dependency is missing | Record the exact command as NOT_RUN and identify the smallest authorized setup step; keep the corresponding completion claim open. |
| Outgoing commits or paths include work this task did not make | Do not push; report the extra commits or paths and leave them for the owner. |
| Push or pull-request creation fails (no remote, no access, rejected) | Keep the local branch and commit, report the exact error, and leave the push or pull request as the next action. |
| The repair budget is exhausted or the next effect needs the owner's approval | Record phase, assumptions, evidence, attempts, and a resumable next action; pause for the material decision or exact approval rather than broadening scope. |

## Autonomy Profile

`afk_local` — prompt budget 0; repair budget 3. A clear request grants bounded work only up to this skill's declared effect level; the profile never upgrades read-only work into a write. Keep working through inspect, act, verify, and bounded repair without asking the user. Before pausing, record phase, assumptions, evidence, attempts, and the smallest resumable next action.

## Evidence Receipt

Report the outcome in plain user-facing language: changed artifacts, relevant verification,
the branch, commit, and pull request URL when they exist, material risks, and what is left
for the owner, such as merge or deploy. Do not make the user read an internal receipt format.

## Guardrails

- Stay inside the requested scope and preserve unrelated user changes.
- Decline review findings outside the assigned unit, list them as follow-ups in the report, and keep the production diff to the smallest complete change.
- Keep temporary and scratch files inside your own workspace and remove them at the end of the task.
- Never skip a required failing gate, invent test results, or describe unverified work as done.
- Never publish a secret or content this task did not make.

## Upstream Discipline

Read the [pinned upstream source](UPSTREAM.md) for extended guidance when needed.
The response rules, effect boundaries, and approval and evidence requirements above
take precedence over upstream instructions that conflict with them.

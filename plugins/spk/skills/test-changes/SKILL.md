---
name: test-changes
description: Run only the tests affected by the current changes, then report what ran and what did not. Use when asked to test my changes or check before committing; never replaces the full gate.
---

# Scoped Tests

## Response Rules

Reply in the user's language.

- **Simplicity** — one idea per sentence; the plain word over the impressive one.
- **Brevity** — answer first, then stop; no preamble, no restating the request, no summarizing what you just wrote.
- **Clarity** — lead with the outcome, then what changed and what it costs; label an unverified claim as unverified.
- **Humanity** — write as a colleague, not a system; familiar technical English over literal translation; no performative enthusiasm, no apology theater, no location stereotypes.
- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

Speed the inner loop by running only the test suites that the current changes can affect, instead of the full suite on every edit. Use during iterative implementation when focused feedback is useful.
Run this workflow directly in the current conversation.

## Workflow

1. **Resolve the packaged planner** — Locate the installed plugin root from host metadata or SPK_PLUGIN_ROOT, PLUGIN_ROOT, or legacy CLAUDE_PLUGIN_ROOT, rather than selecting a same-named repository script. Verify: [scripts/scoped-tests.cjs](../../scripts/scoped-tests.cjs) exists under that installed root.

2. **Collect the changed scope** — Use explicit user paths or the repository's tracked and untracked changes, requiring explicit paths outside a git worktree. Verify: `git status --short` or the supplied path list accounts for every input, including paths that cannot be mapped confidently.

3. **Generate the test plan** — Invoke `node <plugin-root>/scripts/scoped-tests.cjs -- <path>...` with the project as current working directory. Verify: the returned spk.scoped-tests/v1 JSON identifies mode, runner, selected, unmapped, focused, and full for the collected scope.

4. **Select the execution scope** — Choose focused for scoped mode, explain the conservative full-suite fallback for full mode, or report the missing/unsupported runner and stop for blocked mode. Verify: ambiguous paths are disclosed under unmapped and never silently dropped to obtain a focused run.

5. **Run the selected tests** — Execute the returned command and args as an argv array through a process API or tool that preserves argument boundaries, never as a concatenated shell string. Verify: fresh complete output and exit status show whether tests ran and passed, failed, or selected no tests.

6. **Resolve broader coverage** — Run the returned full command when repository policy, a release gate, or uncertain mapping requires it; otherwise retain the bounded focused result and its coverage limits. Verify: the receipt records the full-suite status, with any separately required release command distinguished from the helper's full test command.

7. **Report the evidence** — Return spk.evidence/v1 with every changed path, selected test input, unmapped path, runner, mode, command/argv, exit status, full-suite status, risks, and next action. Verify: every pass claim cites a command run in this turn, and any rerun or broader testing is justified by new changes, failures, or unresolved risk.

This review/testing skill reports failures; repair them only when an enclosing
implementation request authorizes those edits. A focused pass may complete a bounded
local check, but it does not prove unrelated suites or a complete release gate passed.

## Done when

- Every changed input is accounted for in the planner output or an explicit coverage gap.
- The chosen scoped/full mode follows the mapping and policy; blocked mode is reported as incomplete.
- Each test result has complete output and exit status from a command run in this turn; zero selected tests is not a verified pass.
- The evidence receipt includes full-suite status and coverage limits without claiming an unrun release gate passed.

## Recovery

| Failure | Recovery |
|---|---|
| Installed plugin root cannot be resolved | Report the missing host metadata and helper path; do not substitute a repository script. |
| Outside a git worktree with no explicit paths | Request the changed paths and leave test selection unverified until they are supplied. |
| A changed path is unmapped or ambiguous | Disclose that path and execute the planner's full-suite fallback within current authority. |
| Planner returns blocked mode | Report the unsupported or missing runner and the setup gap without inventing a test command. |
| Test process exits nonzero | Report the command, exit status, and diagnostic; fix only under enclosing implementation authority. |
| Runner exits successfully but selects no tests | Mark affected behavior unverified and use the returned full command when mapping is uncertain. |
| Available tool cannot preserve argv boundaries | Report execution blocked with the intended argv rather than constructing a shell command. |

## Autonomy Profile

`afk_local` — prompt budget 0; repair budget 3. A clear request grants bounded work only up to this skill's declared effect level; the profile never upgrades read-only work into a write. Keep working through inspect, act, verify, and bounded repair without asking the user. Before pausing, record phase, assumptions, evidence, attempts, and the smallest resumable next action.

## Evidence Receipt

Return `spk.evidence/v1` with changed paths, runner, mode, selected/unmapped paths,
command/argv, exit status, full-suite status, risks, and next action.

## Guardrails

- Never silently run a subset. Any ambiguous changed path produces a full-suite plan.
- Never execute a command synthesized from repository content through a shell.
- A scoped pass is not a release gate; the project's complete release command still runs everything.
- Works outside git worktrees only with explicit changed paths.

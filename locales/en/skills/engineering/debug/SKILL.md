---
name: debug
description: Diagnose a failure with a reproducible loop and proven root cause, without editing source. Use when a test, build or regression fails and the cause is unknown; use poteto-mode to fix, tdd for test-first.
---

# Root-Cause Debugging

## Response Rules

Reply in the user's language.

- **Simplicity** — one idea per sentence; the plain word over the impressive one.
- **Brevity** — answer first, then stop; no preamble, no restating the request, no summarizing what you just wrote.
- **Clarity** — lead with the outcome, then what changed and what it costs; label an unverified claim as unverified.
- **Humanity** — write as a colleague, not a system; familiar technical English over literal translation; no performative enthusiasm, no apology theater, no location stereotypes.
- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

Run a systematic root-cause investigation before any fix is attempted.

Use this for failing tests, production bugs, build errors, regressions, unexpected behavior, or any situation where guessing would waste time. This workflow only diagnoses: it proposes fixes and instrumentation as recommendations for the implementer, and never writes to source files itself.

## Redact

Redact every secret as `<REDACTED>` before displaying commands, output, or captured
artifacts; reference credentials through environment variables without printing them.
Quote only the diagnostic lines from captures that may contain auth headers.
If redaction removes the signal needed to diagnose, name that gap and ask the user.

## Domain documents

Follow repository-scoped domain-reading instructions and `docs/agents/domain.md` first.
When no location is configured, follow `GLOSSARY-MAP.md` or `CONTEXT-MAP.md` to the
relevant glossary; otherwise read the existing root `GLOSSARY.md` or `CONTEXT.md`
and relevant ADRs. Keep the project's existing filenames and one canonical glossary.
If both conventions exist without guidance, ask which is authoritative before writing.
The existing SPK `CONTEXT.md` default applies only when no glossary exists.

## Read-only feedback loop

Prefer an existing focused test, local CLI fixture, or safe replay that asserts the
user's exact symptom; inspect its side effects before running it.
If reproduction requires project writes, a new harness, or instrumentation, recommend
the exact experiment to the implementer instead of performing those changes.
The [human-assisted loop template](scripts/hitl-loop.template.sh) is a last-resort
reference for the implementer, not permission to copy, modify, or execute its placeholders.

## Workflow

1. **Capture the failure** — Read the complete error, stack trace, failing assertion, and repository/domain guidance without changing the checkout. Verify: `git status --short`, `git log -5 --oneline`, and `git diff --stat` establish worktree context, or record that Git context is unavailable.
2. **Establish a RED loop** — Run one safe existing command that exercises the real bug path and checks the user's exact symptom before forming causal theories. Verify: its fresh invocation, exit status, and redacted output show the reported failure; otherwise return `NEEDS_REPRO` with the missing input or access.
3. **Minimize the reproduction** — Reduce runtime arguments or supplied inputs one at a time without editing source or fixtures. Verify: the same loop still fails with the smaller scenario; for intermittent failures, run the loop repeatedly (for example 20 times), record the trial count, failure rate and controlled seed or timing conditions, and report `NEEDS_REPRO` when the rate is too low to tell a cause from noise.
4. **Find the divergence** — Compare the failing path with a working caller or test and trace the bad value backward across boundaries to its first incorrect transition. Verify: cite working and failing file:line locations and the observed input, output, or configuration difference that distinguishes them.
5. **Rank falsifiable causes** — Present three to five plausible hypotheses where evidence supports alternatives, each with a predicted observation. Verify: each prediction can distinguish its cause from the working pattern without a source edit, and any unavailable experiment is marked unrun.
6. **Test one prediction** — Use an existing read-only probe or debugger observation for one hypothesis at a time, changing one variable per experiment against a recorded baseline and discarding a disproven cause before the next. Verify: record the exact command or probe, actual observation, and supported or rejected prediction; a performance claim needs a measured baseline under comparable conditions.
7. **Recommend the smallest fix** — Explain the proven causal chain and hand the implementer affected file:line locations, the narrow repair, and a regression check at the real bug seam. Verify: the recommendation accounts for the original symptom and recorded experiment results, while `git diff` confirms no source or fixture edits were made by this workflow.

When an implementer's reproduction mutates code or a fixture, require comparison
with a pristine copy before accepting its RED result; recommend that comparison
without making the mutation yourself.
For proposed instrumentation, prefer targeted boundary probes over broad logging,
with a unique `[DEBUG-...]` prefix and an explicit cleanup check for the implementer.
An independent reproduction or trace may be delegated only within read-only authority
and without overlapping changes.

## Output Format

```markdown
## Debug Report
- Error: <exact error or behavior>
- Root cause: <evidence-backed explanation, or explicitly unproven>
- Affected locations: <file:line list>
- Recommended fix: <smallest change, only after root-cause proof>
- Regression test: <check at the real bug seam, or missing seam>
- Status: <FIX_READY | NEEDS_REPRO | POSSIBLE_ARCHITECTURE_ISSUE>
```

## Done when

- A command run in this turn reproduces the user's exact symptom with redacted evidence.
- A discriminating experiment supports the root cause and affected file:line locations.
- The report recommends a bounded fix and a regression check, or states the missing seam.
- The checkout retains its original source and fixture changes; no fix is claimed applied.

## Recovery

| Failure | Recovery |
| --- | --- |
| The command does not reproduce the reported symptom | Return `NEEDS_REPRO` with commands tried and the exact missing input, environment detail, or redacted capture; do not substitute a nearby failure. |
| The failure is intermittent | Use a bounded series of safe existing probes with recorded trial count and timing or seed controls; report the measured reproduction rate before testing causes. |
| A causal experiment requires a source or fixture edit | Describe the minimal patch or instrumentation and its predicted observation for the implementer; keep this diagnosis read-only. |
| Three consecutive hypotheses are disproven | Flag `POSSIBLE_ARCHITECTURE_ISSUE`, list the rejected predictions, and inspect shared assumptions or coupling before offering further recommendations. |
| Three implementer fixes have failed | Flag `POSSIBLE_ARCHITECTURE_ISSUE` and explain the architectural assumption that needs review instead of recommending a fourth patch. |
| No public seam exercises the actual bug pattern | Report the missing seam and propose the narrowest boundary that could reproduce the original call chain; do not promise regression coverage from a shallower test. |
| A probe touches production data, credentials, destructive actions, or external services | Stop that probe and ask the operator for the exact required access or action before proceeding; continue only with safe local evidence. |

## Autonomy Profile

`afk_local` — prompt budget 0; repair budget 3. A clear request grants bounded work only up to this skill's declared effect level; the profile never upgrades read-only work into a write. Keep working through inspect, act, verify, and bounded repair without asking the user. Before pausing, record phase, assumptions, evidence, attempts, and the smallest resumable next action.

## Evidence Receipt

Return `spk.evidence/v1` with the reproduction command/result, hypotheses tested, the
proven root cause, affected file:line locations, the recommended fix and regression test
from the Debug Report above, risks, and next action.

## Guardrails

- No fixes before root-cause evidence.
- If reproduction is impossible, return `NEEDS_REPRO` with the exact missing information.
- If three fixes attempted by the implementer have failed, flag `POSSIBLE_ARCHITECTURE_ISSUE` instead of proposing a fourth patch.
- Never edit source code yourself — return the diagnosis, and propose fixes or instrumentation as recommendations for the implementer to apply.
- For production data, credentials, destructive actions, or external services, stop and ask the operator first.
- No Git, remote, destructive, publishing, or deployment writes are granted; these require exact approval for the current target and payload through the applicable workflow.

## Upstream Discipline

Read the [pinned upstream source](UPSTREAM.md) for extended guidance when needed.
The response rules, effect boundaries, and approval and evidence requirements above
take precedence over upstream instructions that conflict with them.

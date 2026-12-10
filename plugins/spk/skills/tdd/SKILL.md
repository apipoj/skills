---
name: tdd
description: Drive a change with red-green-refactor, watching each test fail for the right reason first. Use when asked for test-first or TDD work; use poteto-mode for ordinary fixes, debug for diagnosis.
---

# Test-Driven Development

## Response Rules

Reply in the user's language.

- **Simplicity** — one idea per sentence; the plain word over the impressive one.
- **Brevity** — answer first, then stop; no preamble, no restating the request, no summarizing what you just wrote.
- **Clarity** — lead with the outcome, then what changed and what it costs; label an unverified claim as unverified.
- **Humanity** — write as a colleague, not a system; familiar technical English over literal translation; no performative enthusiasm, no apology theater, no location stereotypes.
- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

Run a strict RED-GREEN-REFACTOR loop for the requested behavior. This is the strict
red-green-refactor loop; use the `poteto-mode` skill otherwise.

## Domain documents

Follow repository-scoped domain-reading instructions and `docs/agents/domain.md` first.
When no location is configured, follow `GLOSSARY-MAP.md` or `CONTEXT-MAP.md` to the
relevant glossary; otherwise read the existing root `GLOSSARY.md` or `CONTEXT.md`
and relevant ADRs. Keep the project's existing filenames and one canonical glossary.
If both conventions exist without guidance, ask which is authoritative before writing.
The existing SPK `CONTEXT.md` default applies only when no glossary exists.

## Test scope

List the public seams under test. For each seam, state what it catches and what it misses before writing tests; reuse seams agreed in the request or reviewed plan and ask only when a
material boundary remains unsettled.
Use [test examples](tests.md) for behavior assertions and [mocking guidance](mocking.md)
when an external dependency needs isolation.
Expected values come from the spec, a worked example, or a known-good literal,
never a copy of the implementation's calculation.
Mock system boundaries such as external APIs, time, or randomness rather than
internal collaborators; tests should survive an equivalent internal refactor.

## Workflow

Choose the project's focused test and regression commands from its configuration;
record their exact invocations rather than assuming a particular test runner.
A build worker is optional when delegation is available; the main conversation
remains responsible for checking the evidence.

1. **Choose one behavior**: Name one observable outcome at an agreed public seam, including the known input and independent expected result. State what the seam catches and misses and which behavior change would make the assertion fail.
2. **Write RED**: Add one minimal test through that public interface without writing implementation for the new behavior. Derive the expectation from the specification; do not assert on private methods or internal call order.
3. **Observe RED**: Run the focused test before implementing and inspect its complete output. It must fail because the intended behavior is missing or broken, not because of a typo, import failure, or harness error.
4. **Implement GREEN**: Write only the code needed for the observed failing behavior, without speculative features or unrelated cleanup. Write only the code the current RED assertion needs at its agreed seam.
5. **Observe GREEN**: Run the same focused command against the new implementation.
6. **Check regression**: Run the relevant existing suite and any repository-required checks before treating the slice as stable. When the slice changes user-visible behavior, also start the documented local app and walk its acceptance flows in a browser on localhost with disposable fixtures, capturing a screenshot; unit tests do not show what the user sees. Use the available browser tool rather than installing Playwright or browser binaries, never run destructive flows against production, repair valid in-scope failures at most twice, and record `NOT_APPLICABLE` with the reason for non-UI work.
7. **Refactor after GREEN**: Remove duplication or clarify names only while preserving the now-proven behavior. For a user-visible slice, walk the acceptance flows again on the refactored build, because a refactor can change what the user sees without failing a unit test.
8. **Record the cycle**: Return changed files, each behavior's RED/GREEN evidence, regression result, and uncovered behavior.

Repeat vertically: one behavior, one failing test, one minimal implementation.
Do not write a batch of speculative tests followed by a batch of implementation.
If code for this slice was written before RED, set aside only your own premature
in-scope changes and rewrite the implementation after observing the correct failure;
preserve pre-existing user changes and unrelated work.

## Done when

- Every requested behavior has an observed, correctly failing RED command before its implementation.
- The same focused commands pass on the final code with fresh output from this turn.
- Relevant regression and required checks pass; any unrun gate keeps its coverage claim open.
- Any refactor preserves behavior through fresh focused and regression results.
- For user-visible behavior, browser acceptance flows and a screenshot come from the final build (after any refactor), within the same two repair rounds; non-UI work records `NOT_APPLICABLE` with the reason.
- The receipt names changed artifacts, seam limits, and remaining risks without inventing test results.

## Recovery

| Failure | Recovery |
| --- | --- |
| The first test passes immediately | Check whether it reaches the real public path and tighten the input or expectation to expose the missing behavior before writing code. |
| RED is an import, syntax, or setup error | Fix only the test setup and run the focused command until the intended behavioral assertion fails; record that assertion as RED evidence. |
| No practical test harness exists | Return `NEEDS_TEST_HARNESS` with the smallest harness and exact command needed; do not replace the requested test-first loop with untested implementation. |
| The test requires mocking internal collaborators | Move the assertion to the agreed public interface and isolate only external boundaries; use `codebase-design` as a reference if the interface itself needs a decision. |
| Implementation was written before its failing test | Set aside only the current slice's premature changes, observe the test fail correctly, and rewrite the minimal implementation from that evidence. |
| GREEN or a regression check fails | Use its actual diagnostic to repair the current slice within budget without weakening the assertion or hiding another failing test. |
| Refactoring makes a passing test fail | Undo only the current refactor, confirm the previous GREEN state, and shrink the next behavior-preserving edit. |
| Repair needs scope expansion or exceeds the repair budget | Record the current phase, commands, failures, assumptions, and smallest resumable step; surface the material decision rather than silently abandoning TDD. |

## Autonomy Profile

`afk_local` — prompt budget 0; repair budget 3. A clear request grants bounded work only up to this skill's declared effect level; the profile never upgrades read-only work into a write. Keep working through inspect, act, verify, and bounded repair without asking the user. Before pausing, record phase, assumptions, evidence, attempts, and the smallest resumable next action.

## Evidence Receipt

Return `spk.evidence/v1` with each behavior, exact RED/GREEN commands and outcomes,
changed artifacts, regression result, uncovered behavior, risks, and next action.

## Guardrails

- If the first test passes immediately, fix the test before coding.
- If no practical test harness exists, return `NEEDS_TEST_HARNESS` with the smallest harness to add.
- If fixing a bug, include a regression test that fails before the fix.
- Do not commit, push, create a PR, deploy, or perform any Git, remote, or destructive write without exact approval for the current target and payload; commit only when separately authorized.

## Upstream Discipline

Read the [pinned upstream source](UPSTREAM.md) for extended guidance when needed.
The response rules, effect boundaries, and approval and evidence requirements above
take precedence over upstream instructions that conflict with them.
The local contract includes refactoring after GREEN; do not import the upstream prohibition on refactoring into this workflow.

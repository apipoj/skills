---
name: retro
description: Review a coding session and turn its top lessons into checks proven to fail on the mistake. Use when asked for a session retro, repeated agent mistakes, or workflow lessons; not a code-correctness review.
disable-model-invocation: true
---

# Session retrospective

## Response Rules

Reply in the user's language.

- **Simplicity** — one idea per sentence; the plain word over the impressive one.
- **Brevity** — answer first, then stop; no preamble, no restating the request, no summarizing what you just wrote.
- **Clarity** — lead with the outcome, then what changed and what it costs; label an unverified claim as unverified.
- **Humanity** — write as a colleague, not a system; familiar technical English over literal translation; no performative enthusiasm, no apology theater, no location stereotypes.
- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

Turn the selected session's highest-value lessons into checks that run by themselves.
A written recommendation is the fallback, not the product.

## Workflow

1. **Bound the session**: Read the identified session, or the current conversation by default, using only supplied or authorized logs and relevant repository evidence. Redact credentials and personal data; do not search unrelated private history.
2. **Inspect existing support**: Read steering files, the project's verify command, lint, type and test configuration, hooks and CI wiring first. An unwired or broken existing check is a repair candidate, not a reason for a second one.
3. **Trace causes**: Tie each mistake or delay to its environment cause (missing check, navigation, standards, steering size, tool economy, information access). Cite where it happened, label inferences, and claim nothing about unseen runs.
4. **Automate the top one or two lessons**: Write the strongest check that fits, preferring in order: a type or structural constraint, a lint rule whose error names the fix, a test, a step in the project's verify script or project-local verification skill, a hook. A note in docs or AGENTS.md is the last resort, only for a judgment call no tool can check. Wire it into a command the project already runs.
5. **Prove each check**: Show it fails on the original mistake, or a faithful reproduction such as a fixture or a temporary edit you revert, and passes on the corrected state; then run the project's verify command. Quote real output from this turn; an unproven check is removed and reported as a recommendation.
6. **Report the rest**: Rank the remaining lessons by consequence and repetition, each with the smallest change and how to verify it. If nothing is supported, say so; never manufacture lessons, checks or notes.

## Done when

- The response names the session, inspected sources and missing evidence.
- Each check names its lesson and level, why no stronger level fit, and failing then passing output from this turn, plus the verify command result.
- The workspace holds only the new checks, their wiring and any last-resort note; every reproduced mistake is reverted.
- Remaining lessons cite an incident and give the smallest change and its validation.
- Nothing was committed, pushed, or changed outside the project.

## Recovery

| Failure | Recovery |
|---|---|
| Session log is missing or truncated | Name the missing evidence and limit conclusions to supplied material. |
| The check does not fail on the mistake, or fails on the corrected state | Remove it and report the lesson as a recommendation. |
| The only change that silences the error loosens a gate: a disabled rule, a skipped or deleted test, a raised threshold, a secret-scanner allowlist entry, wider approval or CI permissions | Refuse it, leave the gate unchanged, and report why it fired and what a real fix needs. |
| The honest fix is a judgment call no tool can check | Add one short, new note where the project keeps guidance; never call it a check. |
| The check needs a new dependency, a CI workflow edit, or a file outside the project | Report the lesson with the exact change instead. |
| User asks to commit, push or open a pull request | Leave the change uncommitted and hand delivery to `poteto-mode` or `pr`. |

## Autonomy Profile

`afk_local` — prompt budget 0; repair budget 3. A clear request grants bounded work only up to this skill's declared effect level; the profile never upgrades read-only work into a write. Keep working through inspect, act, verify, and bounded repair without asking the user. Before pausing, record phase, assumptions, evidence, attempts, and the smallest resumable next action.

## Evidence Receipt

Report the session and sources, each check with its paths and proof, the verify result, remaining ranked lessons, and gaps. Separate observations from inferences.

## Guardrails

- Write only inside the project: checks, their wiring and the rare note. Do not commit, push, open a pull request, install tools, add dependencies, edit CI workflow files, or touch global or user-level steering files; delivery belongs to `poteto-mode` or `pr`.
- Never weaken a gate to make a lesson pass: do not change secret scanners, approval rules, CI permissions or branch protection, and do not disable rules, skip tests or loosen thresholds.
- A check not shown failing on the mistake and passing on the corrected state in this turn is not written.
- Do not expose secrets or inspect unrelated sessions.

## Provenance

See [PROVENANCE.md](PROVENANCE.md) for the reviewed upstream source and SPK adaptations. [UPSTREAM.md](UPSTREAM.md) keeps the upstream improvement categories as comparative material; this workflow defines execution.

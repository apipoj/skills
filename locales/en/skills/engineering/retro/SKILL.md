---
name: retro
description: Review a coding session and rank evidence-backed environment improvements without editing files. Use when asked for a session retro, repeated agent mistakes, or workflow lessons; not a code-correctness review.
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

Recommend changes to the coding agent's environment that would improve future runs.
This is a read-only review of the selected session, not a code-correctness review or permission to apply recommendations.

## Workflow

1. **Bound the session** — Read the identified session or default to the current conversation using only supplied or authorized logs and relevant repository evidence. Verify: the response names the selected session, redacts credentials/personal data, and records missing transcript segments without searching unrelated private history.
2. **Inspect existing support** — Read actual steering files, navigation pointers, coding standards, tool usage, check commands, pre-commit wiring, and CI configuration before proposing additions. Verify: each inspected file has a concrete path, and an existing but unwired or broken check is identified as a repair candidate rather than reinvented.
3. **Trace environmental causes** — Connect observed mistakes or delays to navigation, checks, standards, oversized steering files, tool economy, ineffective instructions, or missing information access. Verify: every candidate cites an incident and file/transcript location, labels inferred causes, and avoids claims about unseen runs.
4. **Choose the intervention** — Classify fixed syntactic mistakes as deterministic check opportunities using existing lint/types/tests/CI, reserving standards for judgment calls and navigation pointers for detailed existing references. Verify: each proposal states the smallest change and explains why current coverage failed or why applicable check wiring is absent.
5. **Specify validation** — Read the actual check command before recommending it and run a check only when it is known not to write project files. Verify: the response gives an exact command or observable outcome, distinguishes fresh results from unrun suggestions, and claims no implementation of a recommendation.
6. **Rank supported recommendations** — Present a short set ordered by consequence and observed repetition, with the failure addressed, existing coverage, and remaining uncertainty. Verify: each recommendation has cited evidence and a smallest next action; if none is supported, say so without manufacturing lessons or writing files.

Use only supplied or authorized session logs and relevant repository evidence. Redact credentials and personal data; do not search unrelated private history. Do not manufacture lessons or write files to make the retrospective look productive.

Read [UPSTREAM.md](UPSTREAM.md) for the reviewed improvement categories and [PROVENANCE.md](PROVENANCE.md) for SPK's read-only adaptation. Keep detailed references outside always-loaded steering files; a recommendation to change the environment is not authorization to apply it.

## Done when

- The response identifies the selected session, inspected sources, and any missing evidence.
- Each recommendation cites an observed incident, labels inferred causes, and describes the smallest proposed change with a validation method.
- Existing checks and wiring have been inspected before proposing new checks or prose standards.
- Any success claim about a check cites a command run in this turn; no files or configuration have been changed and no recommendation is claimed implemented.

## Recovery

| Failure | Recovery |
|---|---|
| Requested session log is missing or truncated | State exactly which evidence is unavailable and limit conclusions to supplied material or the current conversation. |
| Proposed rule duplicates an existing check | Inspect the check's wiring and prior output; recommend repairing its invocation or coverage only when the session evidence supports that gap. |
| A recommended check may rewrite files or update snapshots | Do not execute it; give the exact recommended command and mark it unrun with the side effect noted. |
| An environmental cause cannot be tied to a recorded incident | Label it as an inference with uncertainty, or omit it if no useful supporting evidence exists. |
| User asks to apply a recommendation during the review | Keep this retrospective read-only and identify the exact scope needed for a separate implementation request; retain Git, remote, destructive, and global approval boundaries. |

## Autonomy Profile

`afk_local` — prompt budget 0; repair budget 3. A clear request grants bounded work only up to this skill's declared effect level; the profile never upgrades read-only work into a write. Keep working through inspect, act, verify, and bounded repair without asking the user. Before pausing, record phase, assumptions, evidence, attempts, and the smallest resumable next action.

## Evidence Receipt

Report the selected session and inspected sources, ranked recommendations, evidence and coverage gaps. Distinguish observed events from inferred causes. Suggest the smallest next action; do not claim a recommendation has been implemented or verified.

## Guardrails

- Read only. Do not create reports, modify files, install tools, change hooks or CI, update skills, or edit repository or global steering instructions.
- Run a check only when it is known not to write project files. Otherwise give the exact recommended command and mark it unrun.
- Applying a recommendation requires a separate implementation request with its exact scope. Git, remote, destructive and global changes retain their own approval boundaries.
- Do not expose secrets or inspect unrelated sessions. Missing evidence stays a gap.

## Provenance

See [PROVENANCE.md](PROVENANCE.md) for the reviewed upstream source and SPK adaptations. The retained UPSTREAM.md is comparative material; this workflow defines execution.

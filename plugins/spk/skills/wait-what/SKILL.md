---
name: wait-what
description: Re-explain the last unclear message using missing context and project vocabulary. Use when the user says "wait, what?", "you lost me" or "say that again"; eli5 fits a new beginner lesson.
disable-model-invocation: true
---
# Wait What

## Response Rules

Reply in the user's language.

- **Simplicity** — one idea per sentence; the plain word over the impressive one.
- **Brevity** — answer first, then stop; no preamble, no restating the request, no summarizing what you just wrote.
- **Clarity** — lead with the outcome, then what changed and what it costs; label an unverified claim as unverified.
- **Humanity** — write as a colleague, not a system; familiar technical English over literal translation; no performative enthusiasm, no apology theater, no location stereotypes.
- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

The last message did not land. Say it again, better.

## Domain documents

Follow repository-scoped domain-reading instructions and `docs/agents/domain.md` first.
When no location is configured, follow `GLOSSARY-MAP.md` or `CONTEXT-MAP.md` to the relevant glossary; otherwise read the existing root `GLOSSARY.md` or `CONTEXT.md` and relevant ADRs.
Keep the project's existing filenames and one canonical glossary.
If both conventions exist without guidance, ask which is authoritative before writing.
The existing SPK `CONTEXT.md` default applies only when no glossary exists.

## Workflow

1. **Locate the confusion** — Identify the last message that did not land and the knowledge it assumed. Verify: the conversation supplies the exact claim, term or missing transition to explain rather than a new topic.
2. **Resolve project vocabulary** — Read the authoritative domain documents for this scope using the map precedence above. Verify: `CONTEXT-MAP.md` or `GLOSSARY-MAP.md`, when present, points to the vocabulary actually used in the explanation; missing documents remain an explicit gap.
3. **Check the premise** — Compare the confusing claim with the conversation and available project evidence before deciding that wording alone caused the problem. Verify: a mistaken assumption is identified and corrected plainly, while an unsupported claim remains uncertain.
4. **Re-pitch the message** — Put the missing context first and explain the same point with short sentences and the project's own terms, glossing an unfamiliar term once. Verify: the explanation connects the user's current situation to the original conclusion without relying on the opaque phrase it replaces.
5. **Deliver only the clarification** — Return the clearer explanation without a structured receipt or separate evidence report. Verify: every factual correction traces to evidence inspected in this turn and no file change, implementation step or new permission is implied.

## Done when

- The original confusing point is explained with its missing context supplied first.
- Project terms follow the scoped glossary when available; missing context is not invented.
- Any wrong premise is corrected explicitly rather than disguised with simpler wording.
- The reply contains only the clarification and leaves the workspace unchanged.

## Recovery

| Failure | Recovery |
| --- | --- |
| Several prior messages could be the target | Use the nearest message identified by the user's wording; ask which claim they mean only if that cannot resolve the ambiguity. |
| The mapped glossary is missing | State the missing context briefly and use terms already established in the conversation without creating a replacement file. |
| Glossary and context conventions conflict | Follow repository guidance first; if authority remains unresolved, avoid disputed vocabulary and ask which source governs before any future writing. |
| The earlier explanation rested on a wrong assumption | Name the mistaken premise, replace it with supported facts, and rebuild the conclusion from that correction. |
| The shorter explanation still depends on jargon | Replace the opaque term with one concrete project example and remove detail unrelated to the user's confusion. |

## Autonomy Profile

`afk_local` — prompt budget 0; repair budget 3. A clear request grants bounded work only up to this skill's declared effect level; the profile never upgrades read-only work into a write. Keep working through inspect, act, verify, and bounded repair without asking the user. Before pausing, record phase, assumptions, evidence, attempts, and the smallest resumable next action.

## Guardrails

- Explain again; never change the work or any file.
- Match the user's language with Thai cultural fit and the project's own vocabulary instead of borrowed jargon.
- Say plainly when the confusion came from a wrong assumption rather than from wording.

## Evidence discipline

For a claim about project state, run the smallest relevant read-only proving command in this turn and inspect its full output before calling that claim verified. If no command applies to a conversational clarification, give the explanation without claiming verified project state or completed work.

## Upstream Discipline

Read the [pinned upstream source](UPSTREAM.md) for the re-pitch intent and scoped project vocabulary. The response rules, read-only boundary, and authority rules above take precedence over conflicting upstream guidance.

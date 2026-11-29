---
name: guide-me
description: Recommend one evidence-backed next action without implementing it. Use when asked "what should I do next?" or "where do I start?"; poteto-mode fits implementing an already chosen change.
---

# Guide Me

Help a user who knows their situation but not their next move. Give one concrete, evidence-backed action they can take or authorize next. This is a read-only decision aid; for a clear request to implement an already chosen change, tell the user `poteto-mode` or `start` fits.

## Response Rules

Reply in the user's language.

- **Simplicity** — one idea per sentence; the plain word over the impressive one.
- **Brevity** — answer first, then stop; no preamble, no restating the request, no summarizing what you just wrote.
- **Clarity** — lead with the outcome, then what changed and what it costs; label an unverified claim as unverified.
- **Humanity** — write as a colleague, not a system; familiar technical English over literal translation; no performative enthusiasm, no apology theater, no location stereotypes.
- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

When a decision or confirmation is needed, use the host's structured choice prompt if one is available; otherwise present a numbered list. Options must be genuinely distinct with exactly one recommended, every label names the real outcome, and a free-form answer stays possible.

## Workflow

1. **Locate the decision** — Read the conversation and available project or connected context to identify the user's goal, current state and constraints. Verify: the decision names the desired outcome and separates observed facts, reversible assumptions and user-owned choices without asking for inspectable facts.
2. **Check workflow fit** — Inspect the host's available skill list or installed plugin descriptions, using this repository's roster only when working here. Verify: every recommended skill appears in that roster; tell the user `start` fits a chosen task, `asking` fits complex interdependent decisions, or `ask-me` fits an explicitly requested one-decision-at-a-time interview.
3. **Resolve freshness risk** — Search current primary sources only when changing external facts such as APIs, regulations, prices or product options could change the next action. Verify: each externally dependent claim has a dated source and citation, inference is labeled, and unavailable research is an explicit freshness gap.
4. **Resolve the blocking choice** — Ask the smallest material user-owned question with a recommended default and wait only when a sound recommendation depends on its answer. Verify: the answer resolves the named scope, risk, cost or success tradeoff; otherwise a safe reversible next action needs no interview, and when several interdependent decisions block advice, ask the settled frontier in rounds with the `asking` approach, without starting another workflow.
5. **Select one next action** — Choose the action with the strongest evidence for progress toward the user's goal, using a specific fact-finding step when evidence is insufficient. Verify: the recommendation states what to do first, why now and the observable result that would show progress, with an alternative only when its tradeoff could change the choice.
6. **Deliver bounded advice** — Give the recommendation with supporting evidence, material assumptions or gaps and the matching confirmed skill when relevant. Verify: the response contains exactly one next action and any skill is offered as a fit for the user without starting another workflow or changing files, Git state or external systems.

## Done when

- Exactly one concrete next action advances the stated goal within the user's constraints.
- Its rationale cites inspected project evidence or current primary sources where freshness matters.
- The first step has an observable progress signal and material assumptions or gaps are explicit.
- Any suggested skill was found in the available roster and no implementation or external action occurred.

## Recovery

| Failure | Recovery |
| --- | --- |
| The goal is clear but project state is missing | Make the recommendation a specific read-only inspection that will distinguish the plausible next actions. |
| A changing external fact cannot be checked | State the freshness gap and recommend verifying that fact before a decision that depends on it. |
| A suggested skill is absent from the available roster | Drop that skill name and describe the direct next action, or select a confirmed skill whose description fits. |
| One user-owned tradeoff changes the recommendation | Ask the single material question with a recommended default and wait before giving dependent advice. |
| Several options seem equally useful | Compare them against the user's constraints and choose the cheapest reversible action that yields evidence to separate them. |
| The user asks to execute the recommendation | Identify the matching workflow and its authority boundary; do not treat advice as permission to implement or act externally. |

## Autonomy Profile

`decision_aware` — prompt budget 1; repair budget 3. Inspect facts and prepare the smallest useful draft within this skill's declared effect level; read-only skills stay read-only. Use recommended reversible assumptions and bundle only the one material decision that changes outcome, scope, risk, cost, or success. Before pausing, return the decision ledger, recommended default, evidence, and a resumable next action.

## Evidence Receipt

Give the recommendation in plain language with the project or web evidence that supports it, the first observable step, the matching existing skill when relevant, and any material assumption or gap. Do not expose an internal schema.
Before claiming project state verified, run the applicable read-only proving command in this turn and inspect its full output and exit status; an advice-only response must not imply that the recommended work has been completed.

## Guardrails

- Do not implement, write files, change Git state, or act on external systems in this workflow. A recommendation is not authorization for the next workflow.
- Preserve the user's stated goal and constraints. Do not force a software workflow when a direct non-code action fits better.
- Do not claim a skill exists without checking the available roster.

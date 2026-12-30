---
name: design-principles
description: Write and maintain a project's durable decision principles, then score them against past decisions. Use when asked to /design-principles or to let agents decide alone; use project-goals for metrics.
---

# Write principles that settle decisions

## Response Rules

Reply in the user's language. Answer first, then stop.

- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

When a decision or confirmation is needed, use the host's structured choice prompt if one is available; otherwise present a numbered list. Options must be genuinely distinct with exactly one recommended, every label names the real outcome, and a free-form answer stays possible.

A principle here is a project-specific rule that picks a side when two good options compete. If no reasonable project would choose the opposite, it settles nothing: leave it out. General engineering principles already live in `poteto-mode`, measurable targets belong to `project-goals`, and an idea that needs a test belongs to `empirical-research`.

## Canonical file

Follow `docs/agents/artifacts.md` when it names a destination. Otherwise use `docs/PRINCIPLES.md`. If `DESIGN.md` or `PRODUCT.md`, in `docs/` or at the root, already holds design principles, maintain them there and link to that section instead of writing a second copy.

## Workflow

1. **Read what exists**: Find the canonical file and the agent instructions. List recent merged pull requests, commits and ADRs by ID, date and link only. Do not open them yet, because a title, diff or ADR can give away the outcome.
2. **Split before reading outcomes**: Divide the last 5 to 10 entries into a drafting set and a held-out set by ID and date alone, for example every other one. A decision whose outcome this session has already seen goes into the drafting set. Use fewer when the history is short, and say so.
3. **Draft from evidence**: Open only the drafting set and collect the choices where the project gave something up, with a link to each. Write three to seven principles in the format below, each backed by a past decision or the owner's own words. Mark each new one `proposed`. A changed wording or scope of an accepted principle is also `proposed`; follow "Revise an accepted principle" below.
4. **Ask the owner about the gaps**: Where evidence conflicts or is missing, show two concrete options from this project and ask which one wins. Only the owner's answer turns `proposed` into `accepted`.
5. **Run the eval**: Score the principles with the loop below. A fresh blind scorer predicts the held-out set first, and you record that result before editing any principle. This first pass is the held-out score. If this session or the scorer had already read those outcomes, label the score an in-sample check instead.
6. **Refine from the misses**: Sharpen a vague principle, add a missing one, or narrow a scope. Drop a proposed principle that settles nothing. Scoring decisions you have already seen again is an in-sample recheck. To get a held-out score for the revised principles, use fresh decisions that shaped neither the draft nor the edits, again with a blind scorer.
7. **Record the boundary**: Write the "Who decides" table into the canonical file, adjusted to this project, and link the file from the agent instructions so later sessions load it.

### Principle format

```markdown
### P2. Prefer a slower import over a partial one

- Status: accepted by the owner, 2026-01-15
- Because: users reconcile totals by hand, and a partial import costs them a day.
- Settles: import runs in one transaction, even though streaming rows would be faster.
- Trades away: import speed. We do not optimize for files over 1 GB.
- Scope: customer data imports, not internal analytics loads.
```

Keep the number stable so pull requests can cite it. Leave out `Scope` when the principle applies everywhere.

### Revise an accepted principle

The owner accepted one specific wording and scope. A change to either that could change a decision needs a new answer from the owner. Keep the accepted text in force and add the revision under it:

```markdown
- Proposed revision (waiting for the owner, 2026-02-10): extend the scope to internal analytics loads.
- Reason for revision: two analytics loads were left half finished last month.
```

Agents decide only with the accepted text. When the two versions would give different answers, ask the owner. Once the owner accepts, replace the old text and record the new date. Dropping an accepted principle needs the owner's answer too. Fixing a typo or a link does not.

### Eval loop

For each past decision, write down the question and the options without the outcome. Predict the choice from the principles alone, then compare it with what the project did.

A held-out score needs a fresh blind scorer: a new session or subagent that has not seen the held-out outcomes.

1. A separate reader opens the held-out decisions, drops any that involved no real choice, writes the questions and options, and keeps the outcomes back.
2. The scorer receives only the principles, questions and options, and records every prediction.
3. Reveal the outcomes and score only after all predictions are recorded.

If no such scorer is available, or the session that drafted the principles had already read the outcomes, the result is an in-sample check, not a held-out score.

| Score | Meaning | Next step |
| --- | --- | --- |
| Predicted | An accepted or proposed principle picks the option the project chose. | Record the principle number. |
| Contradicted | A principle picks a different option. | Ask the owner whether the principle or the old decision was wrong. |
| Silent | No principle applies, or two readers could argue either way. | Add or sharpen a principle if this kind of decision will come back. |

Report counts, not just a percentage, in separate groups: the held-out first pass, the decisions used for drafting, and any in-sample check or recheck. An in-sample result never replaces the held-out score. Do not bend a principle to fit a decision the owner now regrets.

### Who decides

| The agent decides and cites the principle | The agent asks the human |
| --- | --- |
| One accepted principle clearly covers the choice, and the choice is reversible and inside the requested scope. | The choice changes scope, cost or a promise made to users. |
| The options differ only in ways the principles already rank. | It touches security, authentication, permissions, privacy or where data may go. |
| The eval has not contradicted that principle on a similar decision. | The effect is external or hard to undo, such as a deploy, publish, deletion or migration. |
| | Principles conflict, stay silent, or are still `proposed`, or a pending revision would change the answer. |

A principle never grants permission. Repository rules and approval boundaries still apply.

## Done when

- One canonical file holds the principles, and no second copy exists.
- Every principle has a statement, a reason, a decision it settles and what it trades away.
- Each `accepted` status traces to the owner's answer on the current wording and scope; everything else, including a pending revision, says `proposed`.
- The held-out set was split off before anyone drafting read its outcomes, and a fresh blind scorer predicted it; otherwise the score is labeled an in-sample check.
- The eval table lists each past decision with its link and score, keeps the held-out first pass as recorded and labels any recheck as in-sample, or explains why too little history exists.
- The file says which decisions an agent settles and which go to the human.

## Recovery

| Failure | Recovery |
| --- | --- |
| The project has no history to score | Mark the eval `NOT_RUN`, keep the principles `proposed`, and name the first decisions to score later. |
| The owner is not available | Finish the draft with evidence links, leave it `proposed`, and list the open questions. |
| This session already read the held-out outcomes, or no blind scorer is available | Label the score an in-sample check, report no held-out score, and name unseen decisions to score later. |
| Every decision scores as predicted | Check that the outcomes were hidden and that some decisions were set aside before trusting the result. |
| The list keeps growing | Merge or drop proposed principles that never settled a scored decision, and ask the owner before doing the same to accepted ones. |

## Autonomy Profile

`decision_aware` — prompt budget 1; repair budget 3. Inspect facts and prepare the smallest useful draft within this skill's declared effect level; read-only skills stay read-only. Use recommended reversible assumptions and bundle only the one material decision that changes outcome, scope, risk, cost, or success. Before pausing, return the decision ledger, recommended default, evidence, and a resumable next action.

## Evidence Receipt

Report the canonical file, principles added, changed or dropped, the held-out predicted, contradicted and silent counts with links and who scored them blind, any in-sample check or recheck under its own label, and the questions and revisions still waiting for the owner.

## Guardrails

- Never mark a principle `accepted`, or change the wording or scope of an accepted one, without the owner's answer. Never invent a past decision or its reason.
- Never call a score held-out when its decisions were used to draft or edit the principles, or when the drafting session or the scorer saw the outcomes before the predictions were recorded.
- Keep one canonical file. Link to it instead of copying it.
- Never use a principle to skip a security rule, a gate or an approval.
- Git, destructive and external effects require their own approval.

## Source

Inspired by [Lauren Tan (@poteto), author of pstack, 2026-12-28](https://x.com/poteto/status/2137630422595231887). The workflow is SPK's own; no pstack skill text is copied.

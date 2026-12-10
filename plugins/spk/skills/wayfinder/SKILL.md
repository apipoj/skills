---
name: wayfinder
description: Map a large unclear effort into decision tickets. Use when work spans sessions, the route is foggy, or an existing map needs its next decision resolved; not for splitting a settled spec into build tasks.
disable-model-invocation: true
---

# Chart a Large Foggy Effort

## Response Rules

Reply in the user's language.

- **Simplicity** — one idea per sentence; the plain word over the impressive one.
- **Brevity** — answer first, then stop; no preamble, no restating the request, no summarizing what you just wrote.
- **Clarity** — lead with the outcome, then what changed and what it costs; label an unverified claim as unverified.
- **Humanity** — write as a colleague, not a system; familiar technical English over literal translation; no performative enthusiasm, no apology theater, no location stereotypes.
- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

## Decision tickets

Maps and their child tickets carry only `wayfinder:` labels, never implementation triage labels such as `ready-for-agent`: they are decisions, not implementation work. Resolve each ticket as the type its `wayfinder:<type>` label names; read the type label, not just the body, because the body never states the type. The `prototype` skill defines what a prototype ticket produces, and the ticket links the prototype as an asset. Create tickets first; wire cross-references and blocking edges in a second pass using real identifiers, because placeholders such as `#<n>` can link to unrelated issues. Each research ticket runs in a subagent that starts with a fresh context window. Research branches remain references and are never merged; push only with exact approval, and open no PR for them. UPSTREAM.md is reference text: where it says to push a branch, open a PR, or write to a tracker, these approval rules apply first, so an unapproved push stays a pending draft.

Read [UPSTREAM.md](UPSTREAM.md) for map and question templates, ticket types, and fog handling. Follow the repository's tracker instructions and Wayfinding operations; use its local-markdown tracker when no external tracker is configured. The map is an index with Destination, Notes, Decisions so far, Not yet specified, and Out of scope; resolution details live once in their tickets. Refer to every map and ticket by its linked title in human-facing output.

Planning is the default: stop at decisions rather than delivering the destination unless the effort's Notes explicitly include execution within current authority. Never resolve more than one non-research ticket per session. HITL tickets require the live human exchange; the agent never supplies the human's answer.

## Workflow

Choose **Chart** for a loose idea or **Resolve** for an existing map URL or identifier. External tracker changes and Git writes require exact approval for the current target and payload; prepare reviewable drafts until that approval exists.

### Chart the map

1. **Name the destination**: Use `asking` and `domain-modeling` to establish what this effort must decide and the boundary beyond which work is out of scope. State a concrete end condition, and record the relevant skills and standing preferences in Notes.
2. **Survey the frontier**: Explore decisions breadth-first, distinguishing precise questions from in-scope fog that cannot yet be phrased and work beyond the destination. If the route is already clear within one session, explain that no map is needed and return the next decision. Give each proposed ticket one session-sized question.
3. **Establish the map**: Create the canonical `wayfinder:map` issue with the upstream sections within approved authority, or return its reviewable draft. Decisions so far starts empty, Not yet specified holds only unformulated in-scope questions, and Out of scope records excluded work.
4. **Create decision tickets**: Create child issues only within current authority, assigning each a `wayfinder:research`, `wayfinder:prototype`, `wayfinder:asking`, or `wayfinder:task` label; otherwise return their reviewable drafts. Each child has a real identifier, an existing parent map, and a Question; unapproved writes stay visibly pending.
5. **Wire dependencies**: After identifiers exist, add cross-references and native blocking relationships, using a body convention only if the tracker lacks native blocking. The frontier query returns exactly the open, unblocked, unclaimed children.
6. **Dispatch research**: Assign each eligible research ticket to a background subagent with a fresh context window that uses `research`, with findings and context pointers on a disposable research branch only when its Git effects are approved; an approved push publishes that branch, and it gets no PR. Each brief names its ticket, question, artifact, and authority limits; charting hand-resolves no HITL ticket and ends with the map and frontier.

### Resolve one decision

1. **Orient to the map**: Load its Destination, Notes, Decisions so far, and frontier without preloading every child body.
2. **Claim the next ticket**: Take the user-named eligible ticket or first frontier ticket and assign it to the developer driving the map, within approved tracker authority. Before starting work, re-read the ticket and confirm it shows the intended assignee and no competing claim; if another session holds it, take the next frontier ticket instead, because two sessions resolving one decision produce conflicting answers. Without approval, return the claim draft and the resumable next action.
3. **Resolve by type**: Resolve the ticket as the type its `wayfinder:<type>` label names, reading Notes too: `research` for external facts, the `prototype` skill for a concrete HITL reaction, or `asking` plus `domain-modeling` for conversation; a task only performs authorized prerequisites that unblock a decision. Resolve one non-research ticket at a time, with linked evidence or the live human decision its type requires.
4. **Record the resolution**: Within approved authority, post the answer as a resolution comment, close the ticket, and add only a linked title and one-line gist to Decisions so far. Keep detailed rationale in the ticket.
5. **Advance the frontier**: Draft or create newly specifiable questions before wiring their real identifiers, removing the corresponding graduated fog from Not yet specified. Each question lives in one ticket, and the refreshed frontier excludes blocked or claimed children.
6. **Reconcile scope and hand off**: Update invalidated tickets within authority, closing those beyond the destination with a linked reason in Out of scope rather than Decisions so far.

## Focus

Chart decision tickets for a large foggy effort and resolve them one by one until the path is clear.

## Done when

- Chart mode has a verified map and correctly wired frontier, or clearly marked drafts pending exact write approval; these are distinct outcomes.
- Resolve mode records at most one non-research decision with evidence, closed state, and a linked map index entry after authorized writes.
- Precise questions, unformulated fog, and out-of-scope work occupy their correct locations without duplicated resolution bodies.
- Fresh tracker or local-artifact inspection commands run in this turn support reported states; a route is clear only when no in-scope open decisions or fog remain.

## Recovery

| Failure | Recovery |
| --- | --- |
| Tracker writes or research Git effects lack exact approval. | Prepare the precise map, ticket, dependency, or branch payload for review and return the unapproved effect as pending; do not report it as created. |
| Cross-references still use placeholders or point to the wrong issue. | Read actual created identifiers and titles, correct only the authorized edges in a second pass, and inspect the frontier again. |
| Another session has claimed or blocked the selected ticket. | Refresh the assignee and blocking relationships, leave that claim untouched, and select the next eligible frontier ticket. |
| A HITL ticket has no live human answer. | Keep it unresolved and present the one material question or prototype reaction needed from the human. |
| A question lies beyond the destination. | Within approved authority, close its ticket with the scope reason and link it under Out of scope, excluding it from Decisions so far. |
| Research workers or approved research branches are unavailable. | Keep the research ticket pending with its bounded question and dispatch requirements; do not invent a branch, source finding, or resolution. |
| A resolved ticket reveals more precise questions. | Create their child tickets before wiring real dependencies, and remove only the fog those new tickets actually replace. |

## Autonomy Profile

`decision_aware` — prompt budget 1; repair budget 3. Inspect facts and prepare the smallest useful draft within this skill's declared effect level; read-only skills stay read-only. Use recommended reversible assumptions and bundle only the one material decision that changes outcome, scope, risk, cost, or success. Before pausing, return the decision ledger, recommended default, evidence, and a resumable next action.

## Evidence Receipt

Report artifacts, verification commands, observed results, risks, and the smallest next action.

Run a fresh tracker-query or local-artifact inspection command in this turn and read its full output before claiming a map, claim, dependency, or resolution exists; report pending drafts and unverified tracker state explicitly.

## Guardrails

- Do not expand scope on your own.
- Do not commit, push, publish, or change external systems without exact approval for the target.
- If evidence is incomplete, report the gap instead of guessing.

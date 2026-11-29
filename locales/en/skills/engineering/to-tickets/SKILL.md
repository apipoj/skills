---
name: to-tickets
description: Split a spec or plan into independently verifiable tickets with blocking edges. Use when asked to break this into tickets or tracer bullets; to-spec for requirements, implement-spec to execute.
disable-model-invocation: true
---

# Split Work into Tickets

## Response Rules

Reply in the user's language.

- **Simplicity** — one idea per sentence; the plain word over the impressive one.
- **Brevity** — answer first, then stop; no preamble, no restating the request, no summarizing what you just wrote.
- **Clarity** — lead with the outcome, then what changed and what it costs; label an unverified claim as unverified.
- **Humanity** — write as a colleague, not a system; familiar technical English over literal translation; no performative enthusiasm, no apology theater, no location stereotypes.
- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

## Tracker relationships

Treat parent/sub-issue links and blocking dependencies as separate relationships.
When an existing issue is the source, make each published ticket its sub-issue using
the configured tracker operation. Publish only after exact target and payload approval.
When native blocking edges were verified, omit a duplicate "Blocked by" body section;
otherwise retain explicit blocker references. Local tickets always keep blocker references.

## Workflow

1. **Resolve the source** — read the complete supplied spec, plan, or conversation, including comments on a referenced issue and repository instructions. Verify: the draft identifies one source reference and accounts for its acceptance criteria without inventing missing requirements.
2. **Inspect implementation boundaries** — examine relevant modules, glossary, ADRs, and existing tests using the slicing rules in [UPSTREAM.md](UPSTREAM.md). Verify: each proposed slice names its behavioral boundary and any prefactoring that genuinely gates it.
3. **Draft complete slices** — give each ticket a narrow end-to-end deliverable through every applicable layer, sized for one fresh worker context. Verify: each ticket has its own demo or observable acceptance result rather than delivering only a schema, API, or UI layer.
4. **Declare real blockers** — assign stable draft IDs and add only dependencies whose missing behavior prevents a ticket from starting. Verify: every blocker resolves to a ticket, no cycle exists, and each edge states the prerequisite it supplies.
5. **Review the breakdown** — present titles, blockers, and delivered behavior using reversible defaults for granularity. Verify: each source requirement maps to a ticket, genuine prefactoring precedes its consumers, and any material merge, split, or scope question has one recommended resolution.
6. **Prepare durable ticket bodies** — use the local or tracker template from [UPSTREAM.md](UPSTREAM.md), with behavioral acceptance criteria, parent reference, and blockers. Verify: each body is independently understandable without brittle file paths or code, except a trimmed, attributed prototype decision snippet.
7. **Prepare publication order** — resolve the configured destination and list the exact ticket bodies, labels, parent links, and blocking edges in dependency order. Verify: every blocker precedes its consumer and the explicit tracker selector and full batch payload are ready for approval before any remote write.
8. **Materialize authorized tickets** — write one local file per ticket or execute only the approved tracker batch. Verify: a fresh `cat <ticket-path>` or tracker read in this turn confirms each body's acceptance criteria, real blocker IDs, and parent relationship against the draft.

## Slicing exceptions and output

For a wide mechanical refactor that cannot land as green vertical slices, use
expand–contract: add the compatible form, migrate callers in independently verifiable
batches, and remove the old form only after every migration ticket completes.
When batches cannot stay green alone, explicitly share an integration branch and block
a final integrate-and-verify ticket on every batch; promise green only at that final boundary.
This describes ticket dependencies and grants no Git authority.

For local output, follow the configured artifact policy or the retained default
`.scratch/<feature-slug>/issues/<NN>-<slug>.md`, numbered from `01` with blockers first.
Keep one ticket per file, explicit blocker references, status, and acceptance checkboxes.
For a real tracker, create one issue per ticket; use its native blocking links when
supported and verified, otherwise keep body references.
Apply the configured `ready-for-agent` label only within the approved publication payload.
Do not close or modify the parent issue beyond the approved child relationship operation.
If a batch payload changes, obtain approval for the revised exact batch before continuing.

## Done when

- Every source requirement maps to a ticket with a standalone observable acceptance result.
- All blocker IDs resolve, the graph has no cycles, and the initial ready frontier is explicit.
- Local output has one file per ticket; published output has verified parent and blocker relationships.
- A fresh command in this turn reads the resulting tickets; unpublished or partially published items remain explicit gaps.

## Recovery

| Failure | Recovery |
| --- | --- |
| Tickets divide work only by technical layer | Replace the layer tickets with narrow end-to-end behaviors and attach each layer's work to its owning behavior. |
| A dependency cycle or unknown blocker appears | Trace the prerequisite required by each edge and repair the graph before numbering files or publishing issues. |
| Wide refactor cannot keep migration batches green | Use compatible expand–contract batches or declare a shared integration boundary with a final verification ticket. |
| Source acceptance criterion has no owning ticket | Add it to the slice that delivers that behavior, or create a missing slice without silently broadening scope. |
| Tracker lacks native blocking relationships | Retain explicit real blocker references in each body and verify them with a tracker read after publication. |
| Publication stops after creating some tickets | Read back the created IDs and relationships, record the remaining payload, and obtain revised exact approval if the batch changes rather than duplicating issues. |
| Tracker destination or approval is missing | Keep the reviewable breakdown local and report the missing setup or exact publication approval needed. |

## Autonomy Profile

`afk_local` — prompt budget 0; repair budget 3. A clear request grants bounded work only up to this skill's declared effect level; the profile never upgrades read-only work into a write. Keep working through inspect, act, verify, and bounded repair without asking the user. Before pausing, record phase, assumptions, evidence, attempts, and the smallest resumable next action.

## Evidence Receipt

Report artifacts, verification commands, observed results, risks, and the smallest next action.
Include source-to-ticket coverage, the ready frontier, and any incomplete relationship writes.

## Guardrails

- Do not expand scope on your own.
- Do not commit, push, publish, or change external systems without exact approval for the target.
- If evidence is incomplete, report the gap instead of guessing.
- Never invent test results or claim ticket verification without a fresh command in this turn.
- PR creation and deployment require exact approval for the current target and payload.

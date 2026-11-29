---
name: to-spec
description: Turn a conversation or idea into a written spec with acceptance criteria. Use when asked to write up a spec or PRD; use to-tickets to split it, plan to schedule it.
disable-model-invocation: true
---

# Collapse Work into a Spec

## Response Rules

Reply in the user's language.

- **Simplicity** — one idea per sentence; the plain word over the impressive one.
- **Brevity** — answer first, then stop; no preamble, no restating the request, no summarizing what you just wrote.
- **Clarity** — lead with the outcome, then what changed and what it costs; label an unverified claim as unverified.
- **Humanity** — write as a colleague, not a system; familiar technical English over literal translation; no performative enthusiasm, no apology theater, no location stereotypes.
- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

## Workflow

1. **Recover agreed requirements** — synthesize the conversation, supplied artifacts, and prototype decisions without starting another interview. Verify: a requirement ledger distinguishes explicit decisions, reversible assumptions, and unresolved scope questions.
2. **Ground the domain** — inspect repository instructions, relevant code, glossary, ADRs, and the spec template in [UPSTREAM.md](UPSTREAM.md). Verify: each proposed capability is marked existing or new using inspected code, and no decision contradicts an applicable ADR.
3. **Choose the canonical destination** — read the project's artifact and tracker policies when present. Verify: `docs/agents/artifacts.md` and `docs/agents/issue-tracker.md`, or their recorded absence, identify one destination and any publication boundary.
4. **Define acceptance seams** — prefer the highest existing public seam that can prove the user-visible behavior, with as few seams as practical. Verify: each requirement names an observable expected result and a test seam, with prior-art tests or an explicit proposal for a missing seam.
5. **Write the local spec** — use the linked template's Problem Statement, Solution, User Stories, Implementation Decisions, Testing Decisions, Out of Scope, and Further Notes sections. Verify: `ai_context/work/specs/YYYY-MM-DD-spec-<slug>.md` or the configured draft contains testable stories covering normal, error, and boundary behavior supported by the evidence.
6. **Check decision durability** — describe modules and contracts without implementation paths or code, except a trimmed prototype snippet that preserves a decision more precisely than prose. Verify: every requirement in the ledger appears in the draft or is explicitly out of scope, and assumptions are not presented as user decisions.
7. **Verify the draft** — run a fresh read of the actual draft with `cat <draft-path>` and compare it against the requirement ledger. Verify: the full output contains every required section and acceptance result, with unresolved decisions named rather than guessed.
8. **Promote within authority** — prepare the exact canonical target, body, and any configured label before an authorized promotion. Verify: the returned tracker body or canonical file matches the reviewed draft; without publication approval, report the local draft and the pending action.

## Artifact Destination

Write the reviewable draft to `ai_context/work/specs/YYYY-MM-DD-spec-<slug>.md` by
default. Promote it to exactly one canonical backend selected by
`docs/agents/artifacts.md`: the configured issue tracker, or `docs/specs/` for a
file-based project. Keep the draft local when external publication is not authorized.
Never maintain the tracker issue and a Markdown file as two editable sources of truth.

The template in [UPSTREAM.md](UPSTREAM.md) supplies the detailed writing format;
its automatic publication and label instructions remain subject to this skill's approval gate.
Use reversible defaults for minor gaps and record them in Further Notes; ask only one
material question with a recommendation when scope, risk, or success depends on it.

## Done when

- A fresh command in this turn has read the actual draft; the receipt names that command and its result.
- Every agreed requirement maps to a user story and observable acceptance result, or an explicit exclusion.
- Testing decisions identify public seams and existing test examples or clearly marked proposals.
- Exactly one canonical backend is selected; publication is verified or explicitly pending approval.

## Recovery

| Failure | Recovery |
| --- | --- |
| Conversation contains contradictory requirements | Preserve both statements in Further Notes and ask one material question with a recommended resolution before fixing the affected scope. |
| Requested behavior already exists | Cite the inspected implementation in the evidence ledger and limit the proposed solution to the remaining gap. |
| No suitable public test seam exists | Propose the highest viable seam in Testing Decisions and mark its acceptance proof as pending rather than inventing an existing test. |
| Tracker configuration or publication approval is missing | Keep the draft local, record the missing destination or exact approval payload, and avoid creating an external issue. |
| Tracker and Markdown copies both look canonical | Follow the artifact policy to select one backend and identify the other as a draft or pointer without silently overwriting either. |
| Fresh draft read exposes missing requirements | Repair the missing stories or exclusions within scope and repeat the full draft read before claiming the spec is ready. |

## Autonomy Profile

`afk_local` — prompt budget 0; repair budget 3. A clear request grants bounded work only up to this skill's declared effect level; the profile never upgrades read-only work into a write. Keep working through inspect, act, verify, and bounded repair without asking the user. Before pausing, record phase, assumptions, evidence, attempts, and the smallest resumable next action.

## Evidence Receipt

Report artifacts, verification commands, observed results, risks, and the smallest next action.
Separate spec coverage from implementation proof; a completed spec does not mean its feature passes tests.

## Guardrails

- Do not expand scope on your own.
- Do not commit, push, publish, or change external systems without exact approval for the target.
- If evidence is incomplete, report the gap instead of guessing.
- Never invent test results or claim readiness without fresh verification in this turn.
- PR creation and deployment require exact approval for the current target and payload.

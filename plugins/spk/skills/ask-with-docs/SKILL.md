---
name: ask-with-docs
description: Interview one decision at a time and capture glossary terms and ADR rationale. Use when asked to sharpen a plan while keeping project docs current; not for a questionnaire someone else will answer.
disable-model-invocation: true
---

# Interview with Project Memory

## Response Rules

Reply in the user's language.

- **Simplicity** — one idea per sentence; the plain word over the impressive one.
- **Brevity** — answer first, then stop; no preamble, no restating the request, no summarizing what you just wrote.
- **Clarity** — lead with the outcome, then what changed and what it costs; label an unverified claim as unverified.
- **Humanity** — write as a colleague, not a system; familiar technical English over literal translation; no performative enthusiasm, no apology theater, no location stereotypes.
- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

## Domain documents

Follow repository-scoped domain-reading instructions and `docs/agents/domain.md` first. When no location is configured, follow `GLOSSARY-MAP.md` or `CONTEXT-MAP.md` to the relevant glossary; otherwise read the existing root `GLOSSARY.md` or `CONTEXT.md` and relevant ADRs. Keep the project's existing filenames and one canonical glossary. If both conventions exist without guidance, ask which is authoritative before writing. The existing SPK `CONTEXT.md` default applies only when no glossary exists.

## Workflow

1. **Load the interview context** — Read the request, repository instructions, `docs/agents/artifacts.md` when present, Domain documents, and [UPSTREAM.md](UPSTREAM.md), composing [asking](../asking/SKILL.md) with [domain-modeling](../domain-modeling/SKILL.md). Verify: the decision ledger names the plan's intended outcome, authoritative glossary, relevant ADRs, and unresolved dependencies.
2. **Establish the facts** — Inspect code and existing documents for facts needed by the next decision rather than asking the user to retrieve them. Verify: each factual premise has a file or source pointer, and a missing fact remains an unsettled prerequisite instead of becoming an assumed answer.
3. **Ask one material decision** — Select the next decision whose prerequisites are settled and give distinct outcomes with one recommendation, using reversible defaults only for low-risk choices. Verify: exactly one user-owned scope, risk, cost, or success decision is presented, with its consequence and an open response path.
4. **Record the live answer** — Wait for the user's answer to the material question and update the decision ledger without answering on their behalf. Verify: the ledger distinguishes confirmed decisions, reversible assumptions, and open questions; dependent questions remain open until their prerequisites settle.
5. **Persist resolved vocabulary** — Apply domain-modeling to each newly resolved term immediately in the canonical glossary using its [context format](../domain-modeling/CONTEXT-FORMAT.md). Verify: the saved entry is domain-only, agrees with the user's answer, and records precise definitions and rejected synonyms without a duplicate wiki body.
6. **Capture durable rationale** — Offer a decision record using the [ADR format](../domain-modeling/ADR-FORMAT.md) only when the choice is hard to reverse, surprising without context, and a real trade-off. Verify: any ADR in `docs/adr/` uses the next available number and records the actual decision and rationale rather than tentative interview options.
7. **Reconcile the interview** — Recompute the unresolved decision tree and continue from the next settled prerequisite, or return the sharpened plan when no material question remains. Verify: a fresh artifact read and `git diff --check` in this turn agree with the decision ledger, and the handoff identifies any pending shared-understanding confirmation before implementation.

## Focus

Ask one material decision at a time to sharpen a plan or design while updating project vocabulary and durable rationale.

Keep resolved vocabulary in `CONTEXT.md` (or the mapped context glossary) and durable architecture rationale in `docs/adr/`. These are canonical team artifacts, not local wiki bodies. The wiki may store only a summary and pointer.

Use asking's prerequisite tree and domain-modeling's terminology checks together, while preserving this skill's one-material-decision prompt budget. A confirmed vocabulary entry can be saved during the interview; it does not authorize implementing the plan.

## Done when

- The decision ledger separates confirmed answers, assumptions, open questions, and their prerequisites.
- Resolved vocabulary is saved in the authoritative glossary as it settles, with no duplicate wiki body.
- Only qualifying durable choices become ADRs, and their rationale matches the user’s actual answer.
- A fresh command run in this turn verifies the saved documents; the remaining decision or confirmation is explicit before any implementation handoff.

## Recovery

| Failure | Recovery |
| --- | --- |
| The next question depends on an answer not yet received. | Keep it blocked in the ledger and ask one question whose prerequisites are settled instead. |
| The user is asked for a fact available in code or docs. | Inspect the relevant source and cite its location before presenting the decision that depends on it. |
| The user’s answer introduces an overloaded domain term. | Compare it with the canonical glossary and code, and clarify the one material meaning before persisting a definition. |
| Canonical glossary authority is ambiguous. | Inspect domain instructions and maps; if still unresolved, ask which document owns the vocabulary before writing. |
| A tentative recommendation was recorded as a decision. | Restore its tentative status in the ledger and draft docs, and wait for the actual user answer before marking it accepted. |
| The user wants questions for a third party to answer asynchronously. | Tell the user (do not invoke it) that `to-questionnaire` fits this and list the known decisions and glossary pointers to carry into it. |

## Autonomy Profile

`decision_aware` — prompt budget 1; repair budget 3. Inspect facts and prepare the smallest useful draft within this skill's declared effect level; read-only skills stay read-only. Use recommended reversible assumptions and bundle only the one material decision that changes outcome, scope, risk, cost, or success. Before pausing, return the decision ledger, recommended default, evidence, and a resumable next action.

## Evidence Receipt

Report artifacts, verification commands, observed results, risks, and the smallest next action.

Run a fresh command that reads the changed glossary and ADRs in this turn, inspect its full output, and report the unresolved decision separately from verified document persistence.

## Guardrails

- Do not expand scope on your own.
- Do not commit, push, publish, or change external systems without exact approval for the target.
- If evidence is incomplete, report the gap instead of guessing.

---
name: domain-modeling
description: Sharpen domain terms and record durable decisions. Use when terminology conflicts, CONTEXT.md needs refining, or an ADR needs rationale; not for merely reading the glossary or implementing a rename.
---

# Sharpen Domain Language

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

1. **Locate the vocabulary owner** — Read repository instructions, `docs/agents/artifacts.md` when present, the Domain documents, and [UPSTREAM.md](UPSTREAM.md) to select the relevant context. Verify: the session notes identify one authoritative glossary path and its context boundary, or explicitly record unresolved authority without writing.
2. **Expose conflicting terms** — Compare the user's terminology with glossary definitions and actual code usage, proposing precise canonical terms for overloaded words. Verify: each mismatch includes the existing definition or code location and the competing meaning rather than an unsupported assertion.
3. **Probe the boundaries** — Stress-test relationships with concrete edge cases such as partial cancellation, shared ownership, or one actor holding multiple roles. Verify: each relevant scenario has a stated expected interpretation, and any material user-owned ambiguity is recorded as a question instead of silently resolved.
4. **Capture a resolved term** — Update the authoritative glossary as each meaning settles, following [CONTEXT-FORMAT.md](CONTEXT-FORMAT.md) while preserving existing filename conventions. Verify: each entry defines a project-specific concept in one or two sentences, lists rejected synonyms, bolds related glossary terms, and excludes implementation detail.
5. **Record qualifying rationale** — Offer an ADR only when the decision is hard to reverse, surprising without context, and the result of a real trade-off, using [ADR-FORMAT.md](ADR-FORMAT.md). Verify: any new ADR uses the next available number in the relevant `docs/adr/`, states the decision and why, and names the alternatives that made the trade-off real.
6. **Review the model changes** — Inspect the glossary and ADR changes without implementing code renames or treating the glossary as a specification. Verify: a fresh `git diff --check` and targeted artifact read in this turn support the reported edits, while code disagreements and unresolved definitions remain explicit.

## Focus

Build and refine the project's shared domain language, stress-test terms on edge cases, and record decisions worth keeping.

`CONTEXT.md` (or its mapped context file) is the canonical glossary. `docs/adr/` is the canonical home for qualifying architecture decisions. Never duplicate either body in `ai_context/wiki/`; store a summary and pointer there when useful. Create a glossary only when the first term is resolved and an ADR directory only when the first qualifying decision needs recording.

## Done when

- The authoritative context and glossary are identified before edits; existing filenames and mapped boundaries are preserved.
- Resolved terms have concise domain-only definitions, rejected synonyms, and checked relationships to relevant code.
- Each ADR meets all three qualification criteria and uses the correct context and next available number.
- A fresh command run in this turn supports the reported document changes; unresolved meanings and code contradictions are listed.

## Recovery

| Failure | Recovery |
| --- | --- |
| Both `GLOSSARY.md` and `CONTEXT.md` exist without authority guidance. | Inspect `docs/agents/domain.md` and the maps; if authority remains ambiguous, ask which is canonical before editing either file. |
| The user’s term conflicts with the glossary or code. | Present the conflicting definition and code location, propose a precise distinction, and leave a material disputed meaning unresolved for the user. |
| One term has different meanings in two contexts. | Follow the context map and define the term within each owning context without forcing an artificial global synonym. |
| A glossary entry contains database tables, algorithms, or implementation plans. | Keep only the resolved domain definition in the glossary and place qualifying durable rationale in the relevant ADR rather than turning the glossary into a spec. |
| A proposed ADR lacks a costly reversal, surprising choice, or real alternative. | Skip the ADR and retain any resolved vocabulary in the glossary; do not create an empty decision directory. |
| Another change has taken the proposed ADR number. | Rescan the relevant `docs/adr/` and choose the next unused sequence number without overwriting an existing decision. |

## Autonomy Profile

`afk_local` — prompt budget 0; repair budget 3. A clear request grants bounded work only up to this skill's declared effect level; the profile never upgrades read-only work into a write. Keep working through inspect, act, verify, and bounded repair without asking the user. Before pausing, record phase, assumptions, evidence, attempts, and the smallest resumable next action.

## Evidence Receipt

Report artifacts, verification commands, observed results, risks, and the smallest next action.

Run the command that proves the document changes in this turn and read its full output before claiming completion; a glossary edit does not prove the code now follows that model.

## Guardrails

- Do not expand scope on your own.
- Do not commit, push, publish, or change external systems without exact approval for the target.
- If evidence is incomplete, report the gap instead of guessing.

---
name: codebase-design
description: Judge module depth, seams and testability in a design question or diff. Use when asked about architecture, where a boundary belongs, or whether to split or merge modules; use improve-codebase for a repo-wide hunt.
---

# Design Deep Modules

## Response Rules

Reply in the user's language.

- **Simplicity** — one idea per sentence; the plain word over the impressive one.
- **Brevity** — answer first, then stop; no preamble, no restating the request, no summarizing what you just wrote.
- **Clarity** — lead with the outcome, then what changed and what it costs; label an unverified claim as unverified.
- **Humanity** — write as a colleague, not a system; familiar technical English over literal translation; no performative enthusiasm, no apology theater, no location stereotypes.
- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

## Domain documents

Follow repository-scoped domain-reading instructions and `docs/agents/domain.md` first.
When no location is configured, follow `GLOSSARY-MAP.md` or `CONTEXT-MAP.md` to the
relevant glossary; otherwise read the existing root `GLOSSARY.md` or `CONTEXT.md`
and relevant ADRs. Keep the project's existing filenames and one canonical glossary.
If both conventions exist without guidance, ask which is authoritative before writing.
The existing SPK `CONTEXT.md` default applies only when no glossary exists.

## Workflow

1. **Frame the module** — Read repository instructions, the domain documents above, and [UPSTREAM.md](UPSTREAM.md) to identify the chosen module, its callers, and relevant ADR constraints. Verify: the design names actual source paths and concrete behavior the module must preserve.
2. **Inventory the interface** — List everything callers must know, including ordering, invariants, errors, configuration, and performance assumptions rather than only method signatures. Verify: representative call sites account for every listed obligation and reveal which implementation facts currently leak to callers.
3. **Apply the deletion test** — Assess depth by how much behavior a small interface makes available, not by implementation size or file count. Verify: the proposal shows where complexity would reappear across callers if the module vanished and removes pass-through indirection that hides nothing.
4. **Place justified seams** — Classify dependencies with [DEEPENING.md](DEEPENING.md), keeping private test seams internal and injecting dependencies where behavior actually varies. Verify: each proposed port names two justified adapters, usually production and test, or is deferred as a hypothetical seam.
5. **Compare distinct interfaces** — For requested alternatives, follow [DESIGN-IT-TWICE.md](DESIGN-IT-TWICE.md) with authorized parallel reviewers when available, or separate design passes otherwise. Verify: each candidate includes caller usage, hidden complexity, dependency strategy, invariants, error behavior, and trade-offs in depth, leverage, locality, and seam placement.
6. **Define the test surface** — Map required behavior to checks crossing the same interface as callers, accepting dependencies and returning explicit results where that clarifies the contract. Verify: every retained behavior has an observable outcome and a feasible dependency strategy; replace redundant shallow tests only after equivalent interface coverage is proven during authorized implementation.
7. **Deliver the scoped design** — Recommend an interface with exact affected paths, caller migration implications, and a concrete proving command for any requested implementation. Verify: `git diff --stat` matches the authorized scope, and the receipt separates proposed checks from commands actually run this turn.

Use the shared terms precisely: a **module** exposes an **interface**; **depth** is leverage at that interface; a **seam** locates it; an **adapter** satisfies it; **locality** concentrates change and verification. The interface includes every fact needed for correct use, not just a language-level interface declaration. Internal composition can remain small and swappable without widening the caller's interface.

A design-only request ends at the recommendation. For an explicitly requested implementation, stay inside that scope, test through the chosen interface, and remove obsolete shallow tests only after replacement coverage passes; do not treat architectural vocabulary as approval to refactor unrelated modules.

## Done when

- The interface accounts for real callers, domain terms, invariants, errors, and relevant ADRs.
- The deletion test demonstrates hidden complexity and leverage rather than a line-count ratio.
- Each proposed seam has justified adapters, with private implementation seams kept internal.
- The recommendation has usage examples and an observable test strategy; requested alternatives receive a comparison.
- Fresh scope evidence and any executed checks are recorded, with proposed checks and implementation work clearly labeled.

## Recovery

| Failure | Recovery |
| --- | --- |
| The proposed module only forwards calls | Apply the deletion test and remove or collapse the indirection instead of adding another interface. |
| A port has only one justified adapter | Keep the dependency concrete or private until real production/test variation justifies the seam. |
| Tests require reaching past the interface | Reconsider module shape and expose the required behavior through the caller's interface without exporting internal test hooks. |
| Consolidation would lose behavior covered by shallow tests | Map those behaviors to equivalent interface checks and retain existing coverage until replacements pass. |
| Alternative designs differ only in names | Redesign around opposing constraints such as minimal entry points versus flexibility, and compare actual caller obligations. |
| A design conflicts with a glossary or ADR | Read its rationale and show the concrete conflict; do not silently rename domain concepts or overturn an established decision. |
| A dependency stand-in cannot model the required behavior | Reclassify the dependency and identify an appropriate adapter or explicit verification gap instead of claiming testability. |

## Autonomy Profile

`afk_local` — prompt budget 0; repair budget 3. A clear request grants bounded work only up to this skill's declared effect level; the profile never upgrades read-only work into a write. Keep working through inspect, act, verify, and bounded repair without asking the user. Before pausing, record phase, assumptions, evidence, attempts, and the smallest resumable next action.

## Evidence Receipt

Report artifacts, verification commands, observed results, risks, and the smallest next action.

## Guardrails

- Do not expand scope on your own.
- Do not commit, push, publish, or change external systems without exact approval for the target.
- If evidence is incomplete, report the gap instead of guessing.

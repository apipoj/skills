---
name: improve-codebase
description: Explore a codebase for architectural friction and propose deepening refactors, writing only a local report. Use when asked to improve the codebase or find refactor candidates; poteto-mode implements a chosen one.
disable-model-invocation: true
---

# Improve Codebase Shape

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

1. **Choose the scan area** — Read repository instructions, the domain documents above, and [UPSTREAM.md](UPSTREAM.md), using the named pain point or recent change hotspots. Verify: `git log --oneline --name-only -30` supports the chosen paths or the receipt cites the user's explicit scope.
2. **Map architectural friction** — Use [codebase-design](../codebase-design/SKILL.md) vocabulary to trace callers, modules, and tests in the chosen area, using an authorized read-only explorer or a separate inspection pass. Verify: each candidate cites actual files showing scattered knowledge, a shallow interface, leakage across a seam, or tests reaching into implementation.
3. **Test the deepening case** — Apply the deletion test and dependency categories in [DEEPENING.md](../codebase-design/DEEPENING.md) to reject abstractions that merely relocate complexity. Verify: each retained candidate names complexity currently repeated across callers, the proposed concentration of behavior, and how tests could cross the resulting interface.
4. **Rank supported candidates** — Assess leverage, locality, testability, and relevant ADR constraints without inventing an interface yet. Verify: each candidate has a Strong, Worth exploring, or Speculative rating with source evidence, and any ADR conflict explains why observed friction warrants revisiting it.
5. **Render the report** — Follow [HTML-REPORT.md](HTML-REPORT.md) to write a fresh architecture-review HTML file under the OS temporary directory. Verify: the artifact contains files, problem, solution, benefits, a before/after visual, dependency category, recommendation strength, and a top recommendation.
6. **Inspect the artifact** — Open the report when local tools allow, checking the candidate cards and diagrams rather than assuming a successful write means a readable report. Verify: a fresh file-existence command confirms the reported absolute path and observed rendering is recorded, with missing browser or CDN access marked as a gap.
7. **Explore the selected candidate** — Present the report with one recommended candidate and use [asking](../asking/SKILL.md) to explore only the candidate the user selects. Verify: the decision ledger records constraints, dependencies, seam contents, and surviving tests; an unselected report ends with a choice pending rather than an invented decision.

Use the project's domain nouns alongside module, interface, implementation, depth, seam, adapter, leverage, and locality. A small interface hiding substantial behavior is the goal; file count or implementation line count is not a depth metric.

As a selected design clarifies domain terms, use [domain-modeling](../domain-modeling/SKILL.md) within the requested workspace scope and existing glossary conventions. Offer an ADR for a durable rejection reason; do not record an ephemeral “not now” as an architectural rule. Use [DESIGN-IT-TWICE.md](../codebase-design/DESIGN-IT-TWICE.md) for requested alternative interfaces after selection, not during the initial scan.

## Done when

- The scan scope is justified by the request or recent change history.
- Every retained candidate cites real files, the deletion test, and a viable test strategy.
- A fresh temporary HTML report includes before/after visuals and a supported top recommendation.
- File existence and any rendering check have fresh evidence; unavailable checks are labeled.
- The report phase ends at candidate selection; further design or implementation follows the user's requested scope.

## Recovery

| Failure | Recovery |
| --- | --- |
| Change history has no clear hotspot | Use the named pain point or document a bounded wider scan; do not rank arbitrary files as urgent. |
| Deleting a suspected shallow module would spread complexity to callers | Reject or downgrade that candidate and identify the behavior the module already hides. |
| A candidate contradicts an ADR | Read its rationale and surface the candidate only with concrete friction that justifies reconsideration. |
| A needed dependency has no usable local stand-in | Classify it with DEEPENING.md and identify justified production/test adapters; downgrade claims that remain unproven. |
| CDN access or a browser is unavailable | Keep the temporary HTML artifact and its absolute path, check its contents locally, and report rendering as unverified. |
| No candidate has evidence of worthwhile deepening | Report the inspected paths and why candidates were rejected instead of manufacturing refactor work. |

## Autonomy Profile

`afk_local` — prompt budget 0; repair budget 3. A clear request grants bounded work only up to this skill's declared effect level; the profile never upgrades read-only work into a write. Keep working through inspect, act, verify, and bounded repair without asking the user. Before pausing, record phase, assumptions, evidence, attempts, and the smallest resumable next action.

## Evidence Receipt

Report artifacts, verification commands, observed results, risks, and the smallest next action.

## Guardrails

- Do not expand scope on your own.
- Do not commit, push, publish, or change external systems without exact approval for the target.
- If evidence is incomplete, report the gap instead of guessing.

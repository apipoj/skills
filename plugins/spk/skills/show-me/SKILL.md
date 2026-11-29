---
name: show-me
description: Explain a topic with a compact diagram, comparison or focused HTML artifact. Use when asked "show me the flow" or "draw how this works"; eli5 fits a beginner lesson and design-options fits UI alternatives.
---

# Show Me

Help the user understand the current topic visually. Pick the smallest view that answers the question and keep prose brief. Tell the user `eli5` fits a beginner lesson and `design-options` fits competing UI directions.

## Response Rules

Reply in the user's language.

- **Simplicity** — one idea per sentence; the plain word over the impressive one.
- **Brevity** — answer first, then stop; no preamble, no restating the request, no summarizing what you just wrote.
- **Clarity** — lead with the outcome, then what changed and what it costs; label an unverified claim as unverified.
- **Humanity** — write as a colleague, not a system; familiar technical English over literal translation; no performative enthusiasm, no apology theater, no location stereotypes.
- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

## Workflow

1. **Pin the explanation target** — Read the topic and relevant project evidence, resolving `PROJECTS.md` to the selected `PROJECT.md` when configured. Verify: the visual answers one stated question and each fact or relationship has a source or an explicit assumption label.
2. **Choose the smallest shape** — Match the question to a table, process flow, sequence/state diagram, shallow tree, pseudocode or diff, reserving focused HTML for useful layout or interaction. Verify: the chosen shape exposes the relationship the user asked about without unrelated calls, files, props or states.
3. **Apply observed visual context** — Read the relevant design tokens, styled pages and approved moodboard when present, using neutral accessible styling when no required brand decision is missing. Verify: labels and styling trace to inspected evidence, current UI traces to observed screenshots, and proposed UI or simulated interactions are marked.
4. **Build the visual explanation** — Place the compact visual beside its short explanation, using one self-contained HTML page only when the selected shape needs it. Verify: inline output has readable labels, or the HTML at the configured artifact path has accessible contrast, responsive layout and text alternatives for meaningful diagrams.
5. **Inspect the result** — Preview HTML in the current host's browser when available and repair observable rendering issues within the explanation scope. Verify: actual preview observations cover narrow and wide layouts, label clipping and text alternatives; unavailable rendering checks are reported as gaps.
6. **Return the explanation** — Link any local artifact and its source context with only the assumptions, factual gaps and material open decision needed to interpret it. Verify: every completion claim is supported by fresh inspection and applicable command output from this turn, and the handoff does not imply functional browser QA or approval to implement.

## Done when

- The visual answers the stated question with only the relationships needed to understand it.
- Factual labels have inspected sources; assumptions and proposed or simulated states are marked.
- HTML, when used, follows the configured output path and has actual preview results or an explicit rendering gap.
- The handoff links the explanation and sources while preserving production code and approval boundaries.

## Recovery

| Failure | Recovery |
| --- | --- |
| A diagram becomes too dense to read | Remove unrelated nodes and show only the interaction or ownership boundary needed for the stated question. |
| A label or number lacks evidence | Replace it with a clearly marked assumption or omit it; inspect the relevant source before presenting it as fact. |
| No moodboard or brand tokens are available | Use neutral accessible styling unless brand fidelity requires a material user decision, and state that assumption. |
| The host cannot preview HTML | Provide the self-contained artifact and name the unverified rendering checks without claiming it rendered correctly. |
| Mobile layout clips labels or hides meaning | Simplify the layout or stack the affected elements and inspect the narrow view before reporting a repair. |
| A visual is mistaken for an implementation request | Finish the explanation and state the remaining implementation decision without modifying production source. |

## Shapes

Shapes and compactness guidance are adapted from HumanLayer `show-me`; choose only what explains the current question.

| Question | Shape | Keep visible |
| --- | --- | --- |
| How do options differ? | Table | Exact comparison dimensions and units. |
| What happens in order? | Flowchart or pseudocode | Decisions, outcomes and the relevant branches. |
| Who calls whom? | Call tree or Mermaid sequence diagram | Call order, participants and meaningful responses. |
| Who owns this state or UI? | Component or shallow file tree | State boundaries, modules and one responsibility per entry. |
| How does state change? | Mermaid state diagram | Allowed transitions and their triggers. |
| What is the interface? | Types and signatures | The input/output shape and relevant constraints. |
| What changes? | Diff | The changed relationship and enough surrounding context to locate it. |
| Is most of the shape new? | Whole block | Ownership and order that an excerpt would conceal. |
| Does interaction clarify the concept? | Focused HTML | Realistic labels, product styling when known, and desktop/mobile views. |

Place each visual beside the short text it supports; prefer sequence or state diagrams for Mermaid interactions.

## Presentation requests

For a polished diagram intended for a deck, document or post, check the host's available workflow roster before naming an optional presentation workflow. Tell the user a confirmed workflow fits rather than starting it; if none exists, offer a focused HTML explanation and state the presentation-quality gap.

## Project visual context

Read existing design tokens, styled pages, and relevant brand context before choosing styling.
When an approved moodboard exists, use its palette, typography, mood, and avoid-list; inspect its reference image when available.
In a Business OS workspace this may be `_context/moodboard.md` and `_context/moodboard.png`.
Resolve selected-project context first; read only business facts relevant to the explanation.
A current user instruction can override visual context; record the override.
If brand styling is required but missing, ask only the material missing decision.
Otherwise use neutral accessible styling and state that assumption.
Use confirmed labels and facts; do not invent claims, numbers, testimonials, or brand tokens.

## Local artifact policy

Read `docs/agents/artifacts.md` when present and follow the project's configured draft/output location.
In a Business OS workspace, preserve its `my-work/[YYYY-MM-DD] [task name]/` convention.
Otherwise save under `ai_context/work/explainers/<topic>/`.
Use a descriptive filename and keep the result self-contained and usable offline unless approved assets need network access.
For previews, use the browser inside the current host app when available and follow repository browser preferences.
If it is unavailable, provide the file and report the rendering gap.

## Autonomy Profile

`afk_local` — prompt budget 0; repair budget 3. A clear request grants bounded work only up to this skill's declared effect level; the profile never upgrades read-only work into a write. Keep working through inspect, act, verify, and bounded repair without asking the user. Before pausing, record phase, assumptions, evidence, attempts, and the smallest resumable next action.

## Evidence Receipt

Link the explanation and its source context. Report assumptions, actual preview checks, and material factual or rendering gaps in plain language.
A generated file alone does not prove rendering or user understanding.
Before claiming an artifact complete or a command-backed fact verified, run the applicable local proving command in this turn and read its full output and exit status; do not substitute source inspection for an unavailable rendering check.

## Guardrails

- Keep work within the requested explanation and local artifact scope. Preserve production source.
- Viewing a visual or silence does not approve implementation or publication.
- Git writes, external writes, publishing, and deployment require exact approval.

## Source

Adapted from [Business OS Show Me](https://github.com/apipoj/business-os/blob/3fcb0d4458ef80680e64d0af3433d113fc318554/skills/show-me/SKILL.md). Project context and output paths are optional conventions here; SPK approval and evidence rules apply.

Shapes and compactness guidance adapted from [HumanLayer show-me](https://github.com/humanlayer/skills/blob/653b6411c1f70c275a18e37673b042ff99f67ceb/plugins/show-me/skills/show-me/SKILL.md) by Dex Horthy, MIT License, Copyright (c) 2026 HumanLayer.

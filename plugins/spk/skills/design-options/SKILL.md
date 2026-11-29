---
name: design-options
description: Compare distinct UI directions in local mockups. Use when asked to "show design options", explore visual alternatives, or improve a screen before choosing a direction; not for implementing an approved design.
---

# Design Shotgun

## Response Rules

Reply in the user's language.

- **Simplicity** — one idea per sentence; the plain word over the impressive one.
- **Brevity** — answer first, then stop; no preamble, no restating the request, no summarizing what you just wrote.
- **Clarity** — lead with the outcome, then what changed and what it costs; label an unverified claim as unverified.
- **Humanity** — write as a colleague, not a system; familiar technical English over literal translation; no performative enthusiasm, no apology theater, no location stereotypes.
- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

When a decision or confirmation is needed, use the host's structured choice prompt if one is available; otherwise present a numbered list. Options must be genuinely distinct with exactly one recommended, every label names the real outcome, and a free-form answer stays possible.

Use this when the user wants to explore visual directions before committing to implementation: "show me design options", "I don't like this UI", "visual brainstorm", "ทำ design shotgun", "ขอหลายแบบให้เลือก", or "make this screen look better".

This workflow keeps exploration local and codebase-aware: generate disposable
variants, compare them, collect structured feedback, then hand the approved direction
to the implementation workflow.

## Workflow

Inspect design guidance, relevant routes/components, current screenshots/URLs, and prior approved directions. Delegate variant creation only when workers have disjoint artifact directories; the main conversation owns comparison, user feedback, and the approval record. No production source changes occur in this workflow.

## Design Shotgun Loop

1. **Ground the screen** — Read `DESIGN.md`, target routes/components, current screenshots/URLs, and prior approvals to identify the audience, task, and constraints. Verify: the artifact `README.md` names the screen, inspected inputs, realistic content, important edge states, and assumptions.
2. **Separate the concepts** — Define three default directions with different product emphasis, layout, typography, palette, and density. Verify: a comparison matrix in `README.md` gives each direction a distinct stance on all five dimensions.
3. **Build disposable variants** — Create self-contained HTML mockups with the same realistic content and important edge states inside the artifact directory; use images if suitable tooling exists. Verify: `variant-a.html`, `variant-b.html`, and `variant-c.html` open independently, or equivalent image artifacts are present, with no production source edits.
4. **Inspect visual quality** — Apply every Anti-Convergence Rule and Anti-Slop Gate to each variant, using browser/vision QA when available and fixing scores below 3. Verify: recorded Philosophy / Hierarchy / Execution / Specificity / Restraint / Variety scores are each 1–5 and at least 3, with screenshots or explicit visual-QA gaps.
5. **Present the comparison** — Build `board.html` with the variants side-by-side, their scores, concrete trade-offs, and one recommended direction. Verify: opening `board.html` shows working variant links and the same content across options so the user can compare their design choices.
6. **Collect the decision** — Offer choose A/B/C, remix, regenerate, or approve for implementation through a structured choice prompt when available. Verify: the feedback record distinguishes a preference or requested revision from explicit approval for the named direction.
7. **Record the approved direction** — Write `approved.json` in the documented shape only after confirmation, and return its path to the implementation workflow. Verify: its variant, feedback, implementation notes, timestamp, and branch match the confirmed direction; without confirmation, it remains absent.

## Anti-Convergence Rules

- Each variant must differ in **layout**, **typography**, **palette**, and **density**.
- If two variants look like siblings, regenerate the weaker one.
- Do not make three generic SaaS cards with different accent colors.
- Do not copy third-party UI wholesale. Translate references into principles.
- Do not ignore `DESIGN.md` unless the user asks to explore outside the design system.

## Anti-Slop Gates

Check every variant before presenting it. Every item below must answer **no** (distilled from [hallmark](https://github.com/Nutlope/hallmark) by Together AI, MIT license):

- Generic AI template (hero → 3 feature cards → CTA → footer), or structure repeated from another variant?
- Hero fully centered (eyebrow + title + lede + CTA all on the same center axis)? No more than 2 centered elements.
- Display font is Inter/Roboto/Open Sans/Poppins? Purple-to-blue gradient (especially gradient text)? Italic heading?
- More than 3 font families? Base color is pure `#000`/`#fff` or zero-chroma gray? Accent color covers more than ~5% of the viewport?
- Cards nested inside cards, a 3-column icon-over-heading grid, icons mixed from multiple libraries, or emoji (✨🚀⚡) used as feature icons?
- `transition: all`, the same hover-scale everywhere, or animating `width`/`height`/`top`/`left`? (animate only transform/opacity)
- Motion with no `prefers-reduced-motion` fallback? A fade-in focus ring? Any interactive element missing a default/hover/focus-visible/active/disabled state?
- Contrast below 4.5:1 (body) / 3:1 (large text, icons, focus ring)? A dark-background section that forgot to flip text color? A button whose text color nearly matches its background?
- Jane Doe / John Smith, or a generic startup name (Acme, Nexus)? Prose wider than 45–75ch? Spacing off the 4px scale?

**Self-critique before presenting:** score each variant 1–5 on Philosophy / Hierarchy / Execution / Specificity / Restraint / Variety. Fix anything scoring below 3 before presenting, and record the scores on the board.

## Artifact Convention

```text
.spk/design-options/<screen>-YYYYMMDD-HHMM/
├── board.html
├── README.md
├── variant-a.html
├── variant-b.html
├── variant-c.html
├── screenshots/           # optional visual QA proof
└── approved.json          # only after user confirmation
```

`approved.json` shape:

```json
{
  "screen": "<screen>",
  "approved_variant": "A",
  "feedback": "<what the user liked and wants changed>",
  "implementation_notes": ["<specific guidance for implementation>"],
  "date": "<UTC timestamp>",
  "branch": "<git branch>"
}
```

## Output Format

```markdown
## Design Shotgun Results
- Artifact dir: `.spk/design-options/<screen>-<date>/`
- Board: `.spk/design-options/<screen>-<date>/board.html`
- Variants: A <name>, B <name>, C <name>

### Head-to-head
- A: <strength> / <weakness>
- B: <strength> / <weakness>
- C: <strength> / <weakness>

Recommendation: <one opinionated pick and why>
Next: pick A/B/C, ask for a remix, or approve for implementation.
```

## Done when

- Three variants differ in layout, typography, palette, density, and product emphasis while honoring `DESIGN.md` unless exploration outside it was requested.
- `board.html` opens the variants and includes comparison scores, trade-offs, one recommendation, and visual-QA evidence or explicit gaps.
- `approved.json` exists only for a confirmed direction; pending feedback is reported as pending.
- A fresh artifact inspection command run in this turn confirms the reported files; production source changes are absent.

## Recovery

| Failure | Recovery |
| --- | --- |
| Two variants differ only in accent color. | Replace the weaker concept’s layout, type treatment, and density before rebuilding its board entry. |
| A variant has low contrast, missing focus states, or a score below 3. | Repair the failed Anti-Slop Gate in that mockup and repeat the affected visual inspection before presenting it. |
| Browser, vision, or image tooling is unavailable. | Use inspectable HTML, check its links and structure locally, and record rendering or visual claims as unverified. |
| The user asks for a remix rather than approving a direction. | Revise the disposable variant and comparison board; keep `approved.json` absent until the revised direction is confirmed. |
| The selected direction conflicts with `DESIGN.md`. | Show the specific conflicting constraint and obtain the one material decision before recording an exception. |
| A previous approval no longer matches the revised mockup. | Mark that approval as stale in the artifact notes and obtain confirmation of the revised direction before handing it off. |

## Autonomy Profile

`decision_aware` — prompt budget 1; repair budget 3. Inspect facts and prepare the smallest useful draft within this skill's declared effect level; read-only skills stay read-only. Use recommended reversible assumptions and bundle only the one material decision that changes outcome, scope, risk, cost, or success. Before pausing, return the decision ledger, recommended default, evidence, and a resumable next action.

## Evidence Receipt

Return `spk.evidence/v1` with artifact directory, variants, visual-QA evidence,
comparison scores, recommendation, approval state, risks, and next action.

Before claiming completion, run a fresh command that inspects the artifact directory, read its full output, and distinguish inspected HTML from observed browser rendering.

## Guardrails

- This is exploration, not implementation.
- Keep artifacts local and disposable unless the user asks to commit design references.
- Use browser/vision QA when available, but do not block on missing design binaries.
- Prefer one strong recommendation over neutral option lists.
- When invoked from planning, return the approved design direction as planning input
  rather than writing source code.

- Do not commit, push, open a PR, publish, deploy, or change external systems without exact approval for the current target and payload.

## Attribution

Inspired by Garry Tan's GStack `design-options` workflow: multiple visual variants, comparison board, structured feedback, and taste memory. This SPK version is intentionally lightweight and repo-local.

---
name: prototype
description: Build a throwaway prototype to answer one design question, then record the answer. Use when asked to spike, try out or compare approaches; use poteto-mode to ship the chosen one.
---

# Prototype to Answer One Question

## Response Rules

Reply in the user's language.

- **Simplicity** — one idea per sentence; the plain word over the impressive one.
- **Brevity** — answer first, then stop; no preamble, no restating the request, no summarizing what you just wrote.
- **Clarity** — lead with the outcome, then what changed and what it costs; label an unverified claim as unverified.
- **Humanity** — write as a colleague, not a system; familiar technical English over literal translation; no performative enthusiasm, no apology theater, no location stereotypes.
- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

## Workflow

1. **Pin the learning question** — Read repository instructions and [UPSTREAM.md](UPSTREAM.md), choosing [LOGIC.md](LOGIC.md) for state/logic or [UI.md](UI.md) for appearance. Verify: the prototype states one question and a branch choice, with a visible assumption when surrounding code supplies an ambiguous default.
2. **Choose the disposable home** — Put clearly named prototype code near the relevant module or page, preferring an existing UI host route over a new route and using the project's routing conventions. Verify: the reported file path or route is identifiable as experimental and does not replace production behavior by default.
3. **Build the experiment** — For logic, make one inline HTML demo with pure logic separated from the DOM, readable state, free-play actions, and resettable guided scenarios; for UI, default to three structurally distinct variants on one route using existing styling and data access. Verify: the demo exposes happy, edge, and illegal transitions, or the UI variants visibly differ in layout and information hierarchy rather than only color or copy.
4. **Expose the controls** — Render relevant state after every action or variant switch, using domain-language labels that a non-developer can follow. Verify: logic walkthroughs reset reproducibly, or a floating UI switcher cycles in both directions through shareable, reload-stable `?variant=` URLs without intercepting typing and is hidden in production builds.
5. **Exercise the question** — Open the HTML file or run the project's existing local prototype command and manually drive the relevant scenarios or variant switches. Verify: fresh observed interactions answer the stated question, or the receipt labels the unanswered question and any unavailable runtime check instead of claiming validation.
6. **Hand over the evidence** — Provide the runnable file or URL, exact launch command when needed, assumptions, and the observed answer or feedback still needed. Verify: the artifact opens by double-click for logic or one local command for UI, and the receipt distinguishes observed behavior from a user's unmade design choice.
7. **Capture the decision** — Once settled, record the question, verdict, and artifact location, keeping production integration and archival actions within separately approved scope. Verify: the handoff identifies what logic or layout was validated, what needs production hardening, and any throwaway-branch or issue-pointer capture awaiting exact approval.

Keep state in memory and stub mutations; use a clearly disposable local file or scratch database only when persistence is the question. Do not add automated tests, speculative abstractions, or polish unrelated to the question; manual interaction evidence still matters. A UI host may retain existing read-only data fetching and auth, but prototypes do not grant live mutation authority.

The branch references describe lifting validated logic or rewriting a winning UI and capturing the experiment on a throwaway branch. Those are follow-up actions under the applicable workspace and Git approvals, not permission to ship prototype code or delete unapproved files.

## Done when

- One explicit question determines the logic or UI branch and the runnable artifact.
- The prototype is clearly disposable, uses no unintended persistence, and cannot mutate live systems.
- Manual checks freshly exercised the relevant scenarios or variants; gaps remain explicit.
- The receipt gives the file or URL, launch instructions, assumptions, and answer or pending feedback.
- Production hardening and any Git or external capture remain within their exact approvals.

## Recovery

| Failure | Recovery |
| --- | --- |
| Logic and UI goals are ambiguous | Infer from the nearby module or page and state the assumption; ask only if the choice materially changes scope or success. |
| Logic HTML requires a server or imported framework | Inline the runtime and assets and keep the model separate from DOM controls so the file opens directly. |
| UI variants differ only in colors or copy | Replace a variant with a different layout, hierarchy, and primary affordance; do not add more near-duplicates. |
| A walkthrough depends on previous clicks | Reset to a known starting state for each scenario and replay its complete button sequence. |
| A UI action reaches a real mutation endpoint | Replace the mutation with an in-memory stub and recheck the action before handing over the prototype. |
| The browser or local runtime cannot be used | Inspect the artifact and provide exact launch instructions, marking the interaction check and design answer as unverified. |
| Archival or production integration needs unapproved writes | Preserve the local experiment and give the concrete proposed capture or integration target for separate approval. |

## Autonomy Profile

`afk_local` — prompt budget 0; repair budget 3. A clear request grants bounded work only up to this skill's declared effect level; the profile never upgrades read-only work into a write. Keep working through inspect, act, verify, and bounded repair without asking the user. Before pausing, record phase, assumptions, evidence, attempts, and the smallest resumable next action.

## Evidence Receipt

Report artifacts, verification commands, observed results, risks, and the smallest next action.

## Guardrails

- Do not expand scope on your own.
- Do not commit, push, publish, or change external systems without exact approval for the target.
- If evidence is incomplete, report the gap instead of guessing.

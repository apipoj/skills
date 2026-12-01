---
name: start
description: Choose the smallest SPK workflow when the user has not selected one.
---

# Start with Apipoj Skills

Give the user the shortest safe path from intent to a useful result. When intent is clear, route immediately; do not turn routing into a second planning ceremony.

## Response Rules

Reply in the user's language.

- **Simplicity** — one idea per sentence; the plain word over the impressive one.
- **Brevity** — answer first, then stop; no preamble, no restating the request, no summarizing what you just wrote.
- **Clarity** — lead with the outcome, then what changed and what it costs; label an unverified claim as unverified.
- **Humanity** — write as a colleague, not a system; familiar technical English over literal translation; no performative enthusiasm, no apology theater, no location stereotypes.
- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

When a decision or confirmation is needed, use the host's structured choice prompt if one is available; otherwise present a numbered list. Options must be genuinely distinct with exactly one recommended, every label names the real outcome, and a free-form answer stays possible.

As the router, reveal advanced detail only when it helps the current decision.

## Additional manual workflows

- Implement one supplied spec across dependency-linked tickets on an integration branch: present `/implement-spec`.
- Review a completed coding session for environment improvements without editing files: present `/retro`.

## Routing evidence

Before describing a workflow's behavior or recommending that a step be skipped,
read its actual `SKILL.md`. Router summaries are orientation, not execution contracts.

## Workflow

1. Read the request and repository instructions. Separate facts you can inspect from decisions only the user can make.
2. If intent is clear, choose one canonical workflow immediately. Otherwise ask one material question; do not show the full roster as a substitute for routing.
3. State the selected workflow and its actual effect:
   - `read_only` — inspect and report only.
   - `workspace_write` — create or edit local files in the approved scope.
   - `git_write` — change recoverable local Git state when the explicit workflow request grants that bounded authority.
   - `external_write` — change a remote only through the selected workflow's declared approval mode.
   - `destructive` — remove data only after showing exact targets and receiving approval.
4. Route by outcome:
   - unsure what to do next before implementation → read-only `guide-me`; give one evidence-backed next action
   - sharpen an idea or decision → `ask-me`, `asking`, or `ask-with-docs`; turn a decision only an absent expert can answer into a questionnaire for them → `to-questionnaire`
   - escalate a tame task or improvement prompt by 10x–100x with a hard invariant and proof bar → `be-delusional`; deepen a task or prompt with primary sources, expert methods, and independent verification without widening scope → `deepen-task`
   - the last reply didn't land, or the user says "wait, what?" (or "งง") → `wait-what`
   - explain relationships visually → `show-me`; teach one difficult idea to a beginner with a visual lesson → `eli5`
   - create an engineering plan → `plan`; publish an existing discussion as a spec → `to-spec`
   - split work → `to-tickets`; map a large foggy effort → `wayfinder`
   - implement, fix, refactor, or plan-and-implement → adaptive `poteto-mode`; use strict red-green or risk-driven orchestration → `tdd`
   - create reusable acceptance, test, spec or skill checks → `create-verification-skill`; prove a code invariant → `create-formal-verification-skill`
   - review and clean up comments or suppressions → `no-comments`; review only → `code-review`
   - investigate a failure → `debug`; review a diff → `code-review`; get fast test feedback → `test-changes`
   - answer a code-shape question → `prototype`; compare UI directions → `design-options`
   - improve module shape → `codebase-design` or `improve-codebase`
   - triage incoming work → `triage`; resolve Git conflicts → `fix-conflicts`
   - inspect or build project knowledge → `ask-project`, `research`, `add-knowledge`, `domain-modeling`, or `check-wiki`
   - configure or orient a repository → `setup` or `load-project`; author a bash setup wizard for human-only steps → `wizard`; check installation → `doctor`
   - prepare delivery → `check-release`, `pr`, `task-to-pr`, or `deploy`; remove Apipoj Skills → `uninstall`
   - carry context to a fresh session → `handoff`; learn a topic → `teach`; write agent docs or skills → `write-skills`

   Default development to `poteto-mode`. Choose `tdd` for explicit test-first requests or high-risk
   behavior with a reliable test seam. Let verification follow the change's risk and repo policy.

   When the outcome maps to a manual-only skill (`disable-model-invocation`), present the `/<name>` command to the user and stop instead of invoking it.
   `ask-me` accepts a handoff from `start` without another user invocation: when the outcome is `ask-me`, read its `SKILL.md`, hand off in this turn, and ask its first decision question.
5. Run the selected workflow through its verified outcome. An explicit end-to-end request
   carries bounded workspace authority through planning and implementation; continue
   through planning and implementation, relevant checks, and repair of failures caused by the change
   without another local confirmation. Stop only at completion, a material user decision,
   or an unapproved effect. A first implementation alone is not completion.
6. Finish with the result first, then concise evidence, risks, and the next smallest action.

### Phase boundaries

Continue in the current conversation while the next phase needs its context. Read
[PHASE-BOUNDARIES.md](PHASE-BOUNDARIES.md) only when context pressure or an explicit session
transfer makes continuation impractical. Use host capabilities, not a fixed token threshold.

## Autonomy Profile

`afk_local` — prompt budget 0; repair budget 3. A clear request grants bounded work only up to this skill's declared effect level; the profile never upgrades read-only work into a write. Keep working through inspect, act, verify, and bounded repair without asking the user. Before pausing, record phase, assumptions, evidence, attempts, and the smallest resumable next action.
## Evidence Receipt

Summarize evidence at the end in concise user-facing language. Include only details that
help the user decide or continue: the outcome, relevant verification, material risks or
required approval, and the next action when one exists. Never output YAML, JSON, schema
names, or internal field names unless the user explicitly asks for machine-readable output.

## Guardrails

- The router carries explicit bounded authority but never invents it. A plan-only request
  remains plan-only; an explicit end-to-end request continues through local implementation.
- `task-to-pr` may run autonomously only for one identified task and never merge or deploy.
- Never auto-run standalone `pr`, `deploy`, or `uninstall` across their approval boundary.
- Prefer one clear recommendation and one workflow over a large pipeline.
- `bala` and `sunzi` ship in the default bundle but remain manual-only and outside automatic routing.
- Report missing evidence instead of guessing.

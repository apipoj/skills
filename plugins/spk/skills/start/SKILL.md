---
name: start
description: Route a request to the smallest SPK workflow. Use when asked which skill fits or where to start; follow an explicitly selected skill directly.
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

Before describing a workflow's behavior or recommending that a step be skipped, read its actual `SKILL.md`. Router summaries are orientation, not execution contracts.

## Workflow

1. **Identify the outcome**: Read the request and repository instructions to separate inspectable facts from user-owned decisions. Verify: the request states a concrete result or identifies exactly one material unknown.
2. **Select one workflow**: Choose one canonical skill using the outcome map, asking one material question only when intent is unclear. Verify: the recommendation names one existing skill rather than a roster.
3. **Read the execution contract**: Read the selected skill's actual `SKILL.md` before describing its behavior or skipping a phase. Verify: its declared effects, approval mode, and completion checks match the requested result.
4. **State the authority boundary**: Describe the selected effect using the effect vocabulary below without expanding the request. Verify: a plan-only request remains plan-only and each proposed write has declared authority.
5. **Apply invocation rules**: Present the command and stop for a manual-only skill, using the declared `ask-me` handoff exception when applicable. Verify: the selected frontmatter and the invocation rules below permit the handoff.
6. **Carry authorized work through**: Run the selected workflow through its verified outcome, including relevant checks and repair of failures caused by the change. Verify: fresh proving commands run in this turn have complete output and exit statuses before any success claim.
7. **Return the useful result**: Report the observed result with concise evidence, material risks, and any remaining next action. Verify: each completion claim matches fresh evidence and any material decision or unapproved effect is explicit.

## Effect vocabulary

- `read_only` — inspect and report only.
- `workspace_write` — create or edit local files in the approved scope.
- `git_write` — change recoverable local Git state when the explicit workflow request grants that bounded authority.
- `external_write` — change a remote only through the selected workflow's declared approval mode.
- `destructive` — remove data only after showing exact targets and receiving approval.

## Outcome map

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
- make a mistake agents keep repeating impossible → `correct`; replace agent-facing prose with checks and prune the rest → `no-prose`
- investigate a failure → `debug`; review a diff → `code-review`; get fast test feedback → `test-changes`
- answer a code-shape question → `prototype`; compare UI directions → `design-options`
- improve module shape → `codebase-design` or `improve-codebase`
- triage incoming work → `triage`; resolve Git conflicts → `fix-conflicts`
- inspect or build project knowledge → `ask-project`, `research`, `add-knowledge`, `domain-modeling`, or `check-wiki`
- configure or orient a repository → `setup` or `load-project`; author a bash setup wizard for human-only steps → `wizard`; check installation → `doctor`
- prepare delivery → `check-release`, `pr`, `task-to-pr`, or `deploy`; remove Apipoj Skills → `uninstall`
- carry context to a fresh session → `handoff`; learn a topic → `teach`; write agent docs or skills → `write-skills`

Default development to `poteto-mode`. Choose `tdd` for explicit test-first requests or high-risk behavior with a reliable test seam. Let verification follow the change's risk and repo policy.

When the outcome maps to a manual-only skill (`disable-model-invocation`), present the `/<name>` command to the user and stop instead of invoking it. `ask-me` accepts a handoff from `start` without another user invocation: when the outcome is `ask-me`, read its `SKILL.md`, hand off in this turn, and ask its first decision question.

An explicit end-to-end request carries bounded workspace authority through planning and implementation; continue through planning and implementation, relevant checks, and repair of failures caused by the change without another local confirmation. Stop only at completion, a material user decision, or an unapproved effect. A first implementation alone is not completion.

### Phase boundaries

Continue in the current conversation while the next phase needs its context. Read [PHASE-BOUNDARIES.md](PHASE-BOUNDARIES.md) only when context pressure or an explicit session transfer makes continuation impractical. Use host capabilities, not a fixed token threshold.

## Done when

- The selected skill and its actual effect were checked against its current `SKILL.md`.
- A manual-only route stops at its command; an allowed handoff follows its declared exception.
- Authorized work reaches its verified outcome or names the precise material decision or unapproved effect.
- Any completion claim is supported by a proving command run in this turn; missing evidence is explicit.

## Recovery

| Failure | Recovery |
| --- | --- |
| Two workflows appear to fit | Compare their actual triggers, effects, and outputs against the requested outcome; ask one material question only if that comparison cannot select one. |
| The user selected a workflow explicitly | Follow that skill's actual instructions instead of substituting an automatic route. |
| A suggested skill is absent | Report the missing skill and inspect an existing candidate before recommending its behavior. |
| A route reaches a manual-only workflow | Present its command and stop; do not invoke it or treat routing as approval. |
| Context pressure threatens continuity | Read PHASE-BOUNDARIES.md and preserve scope, decisions, evidence, pending work, and authority in the supported transition. |
| A selected workflow lacks fresh proof | Report the missing command or output and keep its completion claim open rather than inferring success from routing. |

## Autonomy Profile

`afk_local` — prompt budget 0; repair budget 3. A clear request grants bounded work only up to this skill's declared effect level; the profile never upgrades read-only work into a write. Keep working through inspect, act, verify, and bounded repair without asking the user. Before pausing, record phase, assumptions, evidence, attempts, and the smallest resumable next action.
## Evidence Receipt

Summarize evidence at the end in concise user-facing language. Include only details that help the user decide or continue: the outcome, relevant verification, material risks or required approval, and the next action when one exists. Never output YAML, JSON, schema names, or internal field names unless the user explicitly asks for machine-readable output.

## Guardrails

- The router carries explicit bounded authority but never invents it. A plan-only request remains plan-only; an explicit end-to-end request continues through local implementation.
- `task-to-pr` may run autonomously only for one identified task and never merge or deploy.
- Never auto-run standalone `pr`, `deploy`, or `uninstall` across their approval boundary.
- Prefer one clear recommendation and one workflow over a large pipeline.
- `bala` and `sunzi` ship in the default bundle but remain manual-only and outside automatic routing.
- Report missing evidence instead of guessing.

## Upstream Discipline

Read the [pinned routing source](UPSTREAM.md) for extended flow context when needed; the current skill contracts, invocation rules, and authority boundaries take precedence over conflicting upstream guidance.

# Unhobbling audit of the spk plugin

Date: 2026-12-10. Standard: Anthropic, "Unhobbling agent harnesses"
(https://claude.dev/blog/unhobbling-agent-harnesses/), plus the `prompt-audit` guide in the
`claude-api` skill. Target models: Opus 5.5 and Sonnet 5.5 (what the agents already pinned).

## What the article asks, and what we found

| Checklist item | Finding in spk before this change | Action |
|---|---|---|
| Verification | Every orchestrator ended with a mandatory `verifier` node, and 33 skills had a `Verify:` clause on every step (added in 7.3.0) on top of a `## Done when` list. The 7.3.0 ablation (`docs/quality/2026-11-29-skill-quality.md`) found no behavior gain from the per-step rewrite and about 12% more tokens. | One completion check per skill: `## Done when`. Per-step `Verify:` clauses removed from 25 skills. A clause that carried a real requirement (a rating scale, an approval boundary, a file path, a "do not" rule) was rewritten as an instruction in the same step; only the "run X again now" rituals and restatements of Done when were dropped. |
| Effort | No effort settings. Orchestrators set fixed `**Budget:**` lines and fan-out caps. | Removed with the orchestrators. Researcher keeps `maxTurns: 10` as a resource boundary. |
| Process guidance | Orchestrators ran fixed pipelines (plan: PRD writer → analyst → architect → planner → verifier; build: implementer → tester → docs with a review loop after every step). Specialists repeated NEVER/ALWAYS rules and step lists. | Pipelines removed. Skill step lists stay as numbered outlines without per-step checks; see "Left as is" below. |
| Tool design | Specialists split one job across agents with narrower tool lists, then re-granted the same tools to the orchestrator. | Main agent runs the skill with its own tools. Researcher keeps a read-only tool list because that boundary is real. |
| Multi-agent | 21 agents; 4 orchestrators said "NEVER write code yourself" and had to delegate. Discriminator used: keep an agent only if it enforces a tool/permission boundary, isolates heavy context, or enables parallel work. | Only `researcher` passes (read-only + context isolation). Parallel patterns inside skills (`implement-spec` ticket frontier, `codebase-design` design-it-twice, `code-review` two axes in upstream notes) stay, because they are real parallel work. |
| Resource signals | Budgets and turn caps in orchestrators; repair budgets in skill Autonomy Profiles. | Orchestrator budgets gone with the agents. Autonomy Profile repair budgets stay (they are contract-checked and bound review-fix loops). |

`prompt-audit` pattern scan (Opus 5.5 target):

- **Boosters (1a):** uppercase NEVER/ALWAYS/MUST lived only in the agent files; all removed with them. No shouty boosters remain in skills.
- **Scaffolds and over-specification (1b, 1c):** fixed step choreography in every orchestrator; removed. Skill step lists kept as numbered outlines without per-step checks.
- **Fossils (1d):** delegation mandates (orchestrators; `research` step 2 "Delegate the reading"; `asking` "dispatch a sub-agent") rewritten to "do it locally; delegate when it would crowd the conversation". Verification rituals (per-step `Verify:`, verifier nodes) replaced by one done check.
- **Brittle config (2):** approval envelopes, bound tokens and `NEEDS_USER_INPUT` gates were flagged, not rewritten. They stay exactly as they were.
- **Redundant specialist sub-agents (4):** 19 of 20 non-researcher agents loaded guidance the matching skill already gives the main agent.

## Kept on purpose

- Every human approval gate: merge, deploy, publish and send still need the owner's explicit word (`spk.approval/v1` envelopes in `deploy`, `pr`, `task-to-pr`, `uninstall`, tracker writes in `triage`, `to-tickets`, `to-spec`, `wayfinder`, `implement-spec`). SPK has no store-submission workflow; a store submission falls under the repository rule in `CLAUDE.md` that all remote writes, publishing, deployment and destructive effects need exact approval for the current target and payload.
- Secret handling: `wizard` (hidden entry, values never printed), `retro` redaction, release secret scanners. No scanner or envelope was weakened.
- Review-fix loop caps: skills keep their contract-checked repair budgets (`poteto-mode` 3, others as declared in `contracts/workflows.json`), all at or below the 4-round cap.
- Real-screenshot proof for UI work: moved from `browser-tester` into `poteto-mode`'s `## Done when` as a completion check (a description, mock or test log is not proof; an unavailable browser is a named gap). `design-options` still needs screenshots or an explicit visual-QA gap.
- Gate procedures where every step is a safety check: `deploy`, `pr`, `task-to-pr`, `fix-conflicts`, `check-release`, `implement-spec`, `wizard`, `create-formal-verification-skill`, plus the pstack imports `correct` and `no-prose` (their per-step checks are the method being taught).

## Decision table

Counts across 73 items (21 agents + 52 skills): **kept 24 · merged 15 · removed 5 · rewritten 29**.

### Agents (21)

| Agent | Decision | Reason |
|---|---|---|
| `researcher` | rewrite (kept) | Real boundary: read-only tools and keeps wide reading out of the caller's context. Now goal + done criteria; absorbs `business-analyst`. |
| `business-analyst` | merge → `researcher` | Market/UX research is the same read-only reading job. |
| `plan-orchestrator` | remove | Fixed PRD → analyst → architect → planner → verifier pipeline; the `plan` skill already asks the main agent for the same outcome. |
| `prd-writer` | merge → `plan` / `to-spec` | Requirements questions are part of those skills. |
| `architect` | merge → `plan` / `codebase-design` | Design choice is a plan step, not a separate context. |
| `planner` | merge → `plan` | Same job as the skill. |
| `build-orchestrator` | remove | Fixed implementer → tester → docs pipeline with a review loop after every step. |
| `implementer` | merge → `poteto-mode` | Same agent loading the same guidance. |
| `tester` | merge → `tdd` / `test-changes` | Scoped-test guidance already lives in `test-changes`. |
| `docs` | merge → `poteto-mode` | "Align documentation" step covers it. |
| `browser-tester` | merge → `poteto-mode` | Screenshot proof became a done criterion. |
| `audit-orchestrator` | remove | Fan-out plus mandatory verifier around `code-review`. |
| `code-auditor` | merge → `code-review` | Same multi-pass review. |
| `verifier` | remove | Verification ritual; each skill now has its own done check, and `check-release` keeps the release gate. |
| `deploy-orchestrator` | remove | The `deploy` skill already owns the bound-token approval and runs sequentially. |
| `devops` | merge → `deploy` | Deploy step is in the skill. |
| `deployment-smoke` | merge → `deploy` | Smoke probes are deploy step 8. |
| `pr-manager` | merge → `pr` | The skill owns the confirm gate and the PR steps. |
| `debugger` | merge → `debug` | Same 4-phase guidance. |
| `designer` | merge → `design-options` / `prototype` | Same variant and board work. |
| `primer` | merge → `load-project` | Template moved to `load-project/context-files.md` with its grounding and Corrections rules. |

### Skills (52)

| Skill | Decision | Reason |
|---|---|---|
| `add-knowledge` | keep | No per-step ritual. |
| `ask-me` | keep | No per-step ritual. |
| `ask-project` | keep | Still targets `researcher`. |
| `ask-with-docs` | rewrite | Per-step `Verify:` checks removed; their rules kept as step text. |
| `asking` | rewrite | "Dispatch a sub-agent" mandate → look the fact up yourself. |
| `bala` | keep | No per-step ritual. |
| `be-delusional` | keep | No per-step ritual. |
| `check-release` | keep | Release gate procedure; steps are the gate. |
| `check-wiki` | keep | No per-step ritual. |
| `code-review` | rewrite | Per-step `Verify:` checks removed, rules kept as step text; HOLD verdict kept as a done criterion. |
| `codebase-design` | rewrite | Per-step `Verify:` checks removed, rules kept as step text; seam and test-replacement rules kept in steps. |
| `correct` | keep | Just imported (pstack 0.15.51); "prove each check bites" is the method. |
| `create-formal-verification-skill` | keep | Proof procedure; each check distinguishes proof from timeout or sampling. |
| `create-verification-skill` | rewrite | Per-step `Verify:` checks removed, rules kept as step text; readiness, seed-data and stand-in rules kept in steps. |
| `debug` | rewrite | Per-step `Verify:` checks removed, rules kept as step text; `NEEDS_REPRO` and intermittent-failure rules kept in steps. |
| `deepen-task` | keep | No per-step ritual. |
| `deploy` | rewrite (wording) | "Verifier node" → one final check; approval gate and per-step checks unchanged. |
| `design-options` | rewrite | Per-step `Verify:` checks removed, rules kept as step text; score floor and screenshot rule kept. |
| `doctor` | keep | No per-step ritual. |
| `domain-modeling` | rewrite | Per-step `Verify:` checks removed; their rules kept as step text. |
| `eli5` | keep | No per-step ritual. |
| `fix-conflicts` | keep | Git conflict procedure; order and checks are safety. |
| `guide-me` | rewrite | Per-step `Verify:` checks removed, rules kept as step text; roster and interdependent-decision rules kept. |
| `handoff` | keep | No per-step ritual. |
| `implement-spec` | keep | Parallel ticket frontier with integration and approval gates; order matters. |
| `improve-codebase` | rewrite | Per-step `Verify:` checks removed; their rules kept as step text. |
| `load-project` | rewrite (merge target) | Absorbs `primer`; reference file `context-files.md`. |
| `no-comments` | rewrite | Per-step `Verify:` checks removed, rules kept as step text; empty-scope and directive-restore rules kept. |
| `no-prose` | keep | Just imported; ablation procedure needs its checks. |
| `plan` | rewrite | Per-step `Verify:` checks removed, rules kept as step text; full-suite rule kept. |
| `poteto-mode` | rewrite | Per-step `Verify:` checks removed, rules kept as step text; screenshot proof and `git diff --check` added to Done when. |
| `pr` | keep | Approval-gated PR procedure. |
| `prototype` | rewrite | Per-step `Verify:` checks removed, rules kept as step text; variant-switcher spec kept. |
| `research` | rewrite | "Delegate the reading" mandate → read locally by default. |
| `retro` | rewrite | Per-step `Verify:` checks removed, rules kept as step text; redaction rule kept. |
| `setup` | rewrite | Per-step `Verify:` checks removed, rules kept as step text; write-after-confirmation kept. |
| `show-me` | rewrite | Per-step `Verify:` checks removed; their rules kept as step text. |
| `start` | rewrite | Per-step `Verify:` checks removed, rules kept as step text; plan-only boundary kept. |
| `sunzi` | keep | No per-step ritual. |
| `task-to-pr` | keep | Approval-gated delivery procedure. |
| `tdd` | rewrite | Per-step `Verify:` checks removed, rules kept as step text; RED-for-the-right-reason rule kept; order kept. |
| `teach` | keep | No per-step ritual. |
| `test-changes` | rewrite | Per-step `Verify:` checks removed, rules kept as step text; unmapped-path rule kept. |
| `to-questionnaire` | keep | No per-step ritual. |
| `to-spec` | rewrite | Per-step `Verify:` checks removed, rules kept as step text; publication approval kept. |
| `to-tickets` | rewrite | Per-step `Verify:` checks removed, rules kept as step text; publication approval kept. |
| `triage` | rewrite | Per-step `Verify:` checks removed, rules kept as step text; Git approval and AI disclaimer kept. |
| `uninstall` | keep | Destructive, approval-gated. |
| `wait-what` | rewrite | Per-step `Verify:` checks removed; their rules kept as step text. |
| `wayfinder` | rewrite | Per-step `Verify:` checks removed, rules kept as step text; claim-approval rule kept. |
| `wizard` | keep | Secret handling and consequential-stage gates. |
| `write-skills` | keep | No per-step ritual. |

## Left as is

- **Wayfinder claim race (pre-existing, follow-up).** `wayfinder` now re-reads a ticket to confirm its own claim before work starts, but on tracker backends without a conditional claim (compare-and-set or assign-if-unassigned) two sessions can still claim the same ticket between read and write. This predates this PR and is left as a follow-up.
- **Step lists were not rewritten into goal + why + done prose.** Most of these skills are real sequences (inspect → decide → write → check, RED → GREEN, approval → effect), and many step sentences are pinned by contract tests that caught paraphrase regressions in 7.3.0. Removing the per-step checks and the agent pipelines was the larger, measurable change. Facet-style skills that could become prose next: `wait-what`, `show-me`, `guide-me`, `retro`, `start`.
- **No version bump.** Removing 20 agent types breaks anyone who calls a removed agent (for example `planner`) directly (none found locally). Whether that ships as 8.0.0 is the owner's call; the change sits under `## Unreleased` in the CHANGELOG.
- **Thai native sources** (`skills/<bucket>/`) were already prose without per-step `Verify:` clauses, except the pstack imports `correct` and `no-prose`. Only the `deploy` "final verifier node" sentence changed there.

## Dependencies checked, so nothing breaks silently

- **Slash commands:** all 52 stay with the same names in Claude Code (`/spk:<name>`) and Codex (`$spk:<name>`). Commands that pointed at a removed agent (`/debug`, `/tdd`, `/prototype`, `/design-options`, `/code-review`, `/check-wiki`, `/plan`, `/deploy`, `/pr`, `/load-project`, `/check-release`) now run directly. `/research` and `/ask-project` still use `researcher`.
- **Removed agent names (for example `planner`):** searched Orca bot configs, Hermes, `~/.claude`, `~/.codex` and other local checkouts. The only hits were session transcripts and copies of this repository; no workflow calls a removed agent by name. In this repository the only remaining mentions are test fixtures for uninstall and invariants.
- **Codex payload:** never shipped agents. It is regenerated from the Claude sources, so it carries the same skill edits (29 skill directories, including the new `load-project/context-files.md`), the empty orchestrator roster in its `manifest.json`, and the `spk-doctor` fix.
- **Old installs:** `uninstall` reads the legacy project `.spk/manifest.json`, so a project installed with the old roster still removes its old agent files.
- **Pinned upstream text:** `UPSTREAM.md` files are hash-pinned and untouched. Some still describe parallel sub-agents (two review axes, design-it-twice); those are real parallel work.
- **Advisory scorer:** `npm run quality:skills` (Uber rubric, not part of `verify:release`) rewards a verifying command on every step, which is the pattern this change removes. Its mean drops from 89.9 to 85.4 (fully passing 32 → 10). The 7.3.0 ablation is the reason to trust behavior over this score.

## Evidence

The before/after runs, plugin load checks and gate output are attached to the pull request.

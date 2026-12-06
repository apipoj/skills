# Apipoj Skills

Thai-first, ready-to-use engineering skills for Claude Code, Codex, and Agent Skills-compatible tools.

Apipoj Skills builds on the small, composable workflows from `mattpocock/skills` and adds SPK's stronger approval gates, evidence receipts, project memory, security hooks, Claude/Codex generation, and natural Thai defaults.

For step-by-step onboarding, read the **[English user guide](USER_GUIDE-EN.md)** or the canonical [Thai guide](USER_GUIDE.md).

## Instant start

Install the plugin, then use one entry point:

```text
/spk:start
```

Describe the outcome normally. The router chooses the smallest fitting workflow, applies safe smart defaults, and asks one material question only when the answer changes scope or risk.

Start coding work with `/spk:poteto-mode` or `$spk:poteto-mode` in Codex. The start router selects it for features, fixes and refactors. For example, if a retry creates duplicate records, inspect write ownership and replay the operation. [24 engineering principles](locales/en/skills/engineering/poteto-mode/references/principles.md) · [22 playbooks](locales/en/skills/engineering/poteto-mode/references/playbooks.md) · [Required checklist for UI changes](locales/en/skills/engineering/poteto-mode/references/ui-exceptional-states.md)

Local work follows the requested outcome through implementation, relevant checks, and repair
of failures caused by the change. Plan-only requests still stop at the plan. Verification
scales to risk: strict TDD is for explicit requests or high-risk reliable seams; full suites
remain required by repository/release policy or uncertain test mapping. Code reviews return
one ranked findings list and disclose missing specs and unrun checks.

SkillLab corpus validation checks scenario structure, not model performance. Its outcome
cases include standalone review, a small plan-only change, bounded local completion, and
focused-test completion. Live Claude/Codex trials remain opt-in and outside the release gate.

## Install

### Claude Code

```text
/plugin marketplace add apipoj/skills
/plugin install spk@spk
```

Works immediately after install with no configuration. It only needs Node.js 20+ on your `PATH` (check with `node --version`).

### Codex

```bash
codex plugin marketplace add apipoj/skills
codex plugin add spk@spk
```

### skills.sh

```bash
npx skills@latest add apipoj/skills
```

Use one installation method per project to avoid duplicate skills.

## Product principles

- **Thai-first:** reply in the user's language with Thai cultural fit, while preserving exact technical identifiers and keeping technical terms in English rather than respelling or translating them.
- **Ready to use:** users do not need to memorize the roster; `/spk:start` routes the work.
- **Safe:** creating files never silently authorizes commit, push, deployment, or publication.
- **Evidence-backed:** important work reports tests, diff scope, risks, and a verifiable next action.
- **Selective orchestration:** independent agents are used only when a separate pass improves confidence.

## Inventory

<!-- SPK-COUNTS:start -->
**21 subagents** (4 orchestrators + 17 specialists) · **52 skills**
<!-- SPK-COUNTS:end -->

### Agents

<!-- SPK-AGENTS:start -->
| Name | Role | Model | Color | Phase |
|---|---|---|---|---|
| `plan-orchestrator` | orchestrator | claude-opus-5-5 | green | planning |
| `build-orchestrator` | orchestrator | claude-opus-5-5 | blue | building |
| `audit-orchestrator` | orchestrator | claude-opus-5-5 | purple | auditing |
| `deploy-orchestrator` | orchestrator | claude-opus-5-5 | orange | shipping |
| `prd-writer` | specialist | claude-opus-5-5 | green | planning |
| `business-analyst` | specialist | claude-opus-5-5 | green | planning |
| `architect` | specialist | claude-opus-5-5 | green | planning |
| `planner` | specialist | claude-opus-5-5 | green | planning |
| `designer` | specialist | claude-sonnet-5-5 | green | planning |
| `primer` | specialist | claude-sonnet-5-5 | green | planning |
| `debugger` | specialist | claude-opus-5-5 | purple | auditing |
| `code-auditor` | specialist | claude-opus-5-5 | purple | auditing |
| `implementer` | specialist | claude-sonnet-5-5 | blue | building |
| `tester` | specialist | claude-sonnet-5-5 | blue | building |
| `docs` | specialist | claude-sonnet-5-5 | blue | building |
| `researcher` | specialist | claude-sonnet-5-5 | blue | building |
| `verifier` | specialist | claude-sonnet-5-5 | purple | auditing |
| `pr-manager` | specialist | claude-sonnet-5-5 | orange | shipping |
| `devops` | specialist | claude-sonnet-5-5 | orange | shipping |
| `deployment-smoke` | specialist | claude-sonnet-5-5 | orange | shipping |
| `browser-tester` | specialist | claude-sonnet-5-5 | orange | shipping |
<!-- SPK-AGENTS:end -->

### Skills

<!-- SPK-COMMANDS:start -->
`typed only` = the agent cannot see it; you must type the command yourself.

| Skill | Dispatches to | Invocation |
|---|---|---|
| `/spk:start` | direct main-thread workflow | model or typed |
| `/spk:debug` | debugger | model or typed |
| `/spk:ask-with-docs` | direct main-thread workflow | typed only |
| `/spk:triage` | direct main-thread workflow | typed only |
| `/spk:improve-codebase` | direct main-thread workflow | typed only |
| `/spk:setup` | direct main-thread workflow | typed only |
| `/spk:tdd` | build-orchestrator | model or typed |
| `/spk:to-spec` | direct main-thread workflow | typed only |
| `/spk:to-tickets` | direct main-thread workflow | typed only |
| `/spk:to-questionnaire` | direct main-thread workflow | typed only |
| `/spk:wayfinder` | direct main-thread workflow | typed only |
| `/spk:poteto-mode` | direct main-thread workflow | model or typed |
| `/spk:prototype` | designer | model or typed |
| `/spk:research` | researcher | model or typed |
| `/spk:domain-modeling` | direct main-thread workflow | model or typed |
| `/spk:codebase-design` | direct main-thread workflow | model or typed |
| `/spk:code-review` | audit-orchestrator | model or typed |
| `/spk:fix-conflicts` | direct main-thread workflow | model or typed |
| `/spk:asking` | direct main-thread workflow | model or typed |
| `/spk:guide-me` | direct main-thread workflow | model or typed |
| `/spk:eli5` | direct main-thread workflow | model or typed |
| `/spk:show-me` | direct main-thread workflow | model or typed |
| `/spk:handoff` | direct main-thread workflow | typed only |
| `/spk:teach` | direct main-thread workflow | typed only |
| `/spk:write-skills` | direct main-thread workflow | typed only |
| `/spk:ask-me` | direct main-thread workflow | model or typed |
| `/spk:wait-what` | direct main-thread workflow | typed only |
| `/spk:plan` | plan-orchestrator | model or typed |
| `/spk:design-options` | designer | model or typed |
| `/spk:deploy` | deploy-orchestrator | typed only |
| `/spk:wizard` | direct main-thread workflow | model or typed |
| `/spk:pr` | pr-manager | typed only |
| `/spk:task-to-pr` | direct main-thread workflow | typed only |
| `/spk:add-knowledge` | direct main-thread workflow | typed only |
| `/spk:load-project` | primer | model or typed |
| `/spk:ask-project` | researcher | model or typed |
| `/spk:check-wiki` | audit-orchestrator | model or typed |
| `/spk:doctor` | direct main-thread workflow | model or typed |
| `/spk:check-release` | verifier | typed only |
| `/spk:test-changes` | direct main-thread workflow | model or typed |
| `/spk:uninstall` | direct main-thread workflow | typed only |
| `/spk:bala` | direct main-thread workflow | typed only |
| `/spk:sunzi` | direct main-thread workflow | typed only |
| `/spk:create-verification-skill` | direct main-thread workflow | model or typed |
| `/spk:implement-spec` | direct main-thread workflow | typed only |
| `/spk:retro` | direct main-thread workflow | typed only |
| `/spk:no-comments` | direct main-thread workflow | model or typed |
| `/spk:create-formal-verification-skill` | direct main-thread workflow | model or typed |
| `/spk:be-delusional` | direct main-thread workflow | model or typed |
| `/spk:deepen-task` | direct main-thread workflow | model or typed |
| `/spk:correct` | direct main-thread workflow | model or typed |
| `/spk:no-prose` | direct main-thread workflow | model or typed |
<!-- SPK-COMMANDS:end -->

## Source layout

- `skills/` — bucketed Thai canonical experience
- `locales/en/skills/` — English mirror and upstream comparison source
- `plugins/spk/` — Claude payload
- `plugins/spk-codex/` — generated Codex payload; never hand-edit
- `contracts/workflows.json` — activation, effects, evidence, origin, and locale mapping
- `docs/upstream/` — pinned upstream commit and reviewed-sync policy

## Development

```bash
npm test
npm run verify:release
```

`manifest.json` is the version and roster source of truth. Run `npm run generate:platforms` after contract or source changes.

## Upstream and license

The pinned base is `mattpocock/skills@6654f6b60cd9d5be8b54c6fafe44346dabeb3b76`, licensed under MIT. Future updates are reviewed and localized before release. See `NOTICE` and `docs/upstream/`.

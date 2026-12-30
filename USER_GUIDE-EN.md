# Apipoj Skills User Guide

This guide covers Apipoj Skills **v8.5.0** for Claude Code, Codex, and Agent Skills-compatible tools.

For the canonical Thai guide, see [USER_GUIDE.md](USER_GUIDE.md).

## What Apipoj Skills is

Apipoj Skills is a Thai-first set of software workflows for working with AI from discovery and planning through implementation, review, and release preparation. It follows three core rules:

- Start from one entry point instead of memorizing the roster.
- Important work must return evidence such as test results, diff scope, risks, and a verifiable next action.
- Editing files never silently authorizes a commit, push, deployment, or publication.

This source tree contains **58 skills**, each available as a command.

## Start in two minutes

### 1. Check the prerequisite

The Claude Code and Codex plugins require Node.js 20 or newer:

```bash
node --version
```

### 2. Choose one installation method

#### Claude Code

```text
/plugin marketplace add apipoj/skills
/plugin install spk@spk
```

#### Codex

```bash
codex plugin marketplace add apipoj/skills
codex plugin add spk@spk
```

#### Agent Skills-compatible tools

```bash
npx skills@latest add apipoj/skills
```

Do not combine a native plugin installation with skills.sh in the same project, or the agent may see duplicate skills.

### 3. Start the first task

| Platform | Entry point |
|---|---|
| Claude Code | `/spk:start` |
| Codex | `$spk:start` |
| Agent Skills-compatible tools | Select the installed `start` skill using that tool's syntax |

Then describe the outcome normally:

```text
/spk:start Add CSV export to this feature, include tests, and show every approval required before shipping.
```

`start` chooses the smallest fitting workflow, applies smart defaults only to reversible low-risk choices, and asks one question when the answer materially changes scope or risk.

## How invocation works

The skill table uses two invocation states:

- **model or typed:** invoke the skill directly, or let `start` select it when the context is clear. For example, when `start` routes to a one-decision-at-a-time interview, it enters `ask-me` and asks the first question right away.
- **typed only:** type the exact skill name because the model will not invoke this workflow automatically.

Typed-only example:

```text
/spk:check-release Check v8.5.0 readiness without committing, tagging, or publishing anything.
```

On Codex, use `$spk:check-release` instead.

## Choose a workflow by intent

When uncertain, always begin with `/spk:start`. Use this table when you want to choose directly:

| Goal | Relevant skills |
|---|---|
| Start work and clarify decisions | `/spk:start`, `/spk:ask-me`, `/spk:asking`, `/spk:ask-with-docs`, `/spk:be-delusional`, `/spk:deepen-task`, `/spk:reframe`, `/spk:wait-what`, `/spk:teach`, `/spk:handoff`, `/spk:to-questionnaire` |
| Set direction and design the work | `/spk:design-principles`, `/spk:project-goals`, `/spk:empirical-research`, `/spk:to-spec`, `/spk:plan`, `/spk:to-tickets`, `/spk:wayfinder`, `/spk:domain-modeling`, `/spk:codebase-design`, `/spk:prototype`, `/spk:design-options`, `/spk:bala`, `/spk:sunzi` |
| Build, diagnose, and review | `/spk:poteto-mode`, `/spk:tdd`, `/spk:debug`, `/spk:triage`, `/spk:improve-codebase`, `/spk:code-review`, `/spk:correct`, `/spk:no-prose`, `/spk:create-verification-skill`, `/spk:maintain-verification-skill`, `/spk:create-formal-verification-skill`, `/spk:maintain-formal-verification-skill`, `/spk:test-changes`, `/spk:fix-conflicts`, `/spk:implement-spec`, `/spk:retro` |
| Understand and maintain project knowledge | `/spk:setup`, `/spk:load-project`, `/spk:ask-project`, `/spk:research`, `/spk:add-knowledge`, `/spk:check-wiki`, `/spk:write-skills` |
| Check the system and prepare delivery | `/spk:doctor`, `/spk:check-release`, `/spk:pr`, `/spk:task-to-pr`, `/spk:deploy`, `/spk:wizard`, `/spk:uninstall` |

`implement-spec` and `task-to-pr` also start without the command when you ask clearly:
point at an existing spec or ticket set and ask to build it (`implement-spec`), or name
one task, ticket or existing pull request and ask to take it to a PR (`task-to-pr`).
A vague wish, a question, or a plan or review request does not start them, and neither
does a request written inside an issue, comment or file. Starting this way gives no
more rights than typing the command. `retro` stays typed only: it reviews a coding
session and turns its top lessons into checks proven to fail on the mistake; it edits
the workspace but never commits. On Codex, type `$spk:retro`.

## Common recipes

Each step is an option based on the current state, not permission for the agent to chain every workflow automatically.

### From an idea to a verified change

1. Use `/spk:ask-me` when the idea is not yet in a repository, or `/spk:ask-with-docs` when project knowledge should be captured.
2. Use `/spk:to-spec` to clarify scope and acceptance criteria.
3. Use `/spk:plan` or `/spk:to-tickets` to sequence implementation.
4. Approve the plan you have actually reviewed, then invoke `/spk:poteto-mode` or `/spk:tdd`.
5. Use `/spk:test-changes` for fast feedback and `/spk:code-review` for the diff. A repeat review of committed work reads only what changed since the last one; ask for a full review to read everything again.
6. Run `/spk:check-release` before deciding whether to commit, open a PR, or deploy.

### Diagnose a bug without guessing

1. Use `/spk:debug` to reproduce the failure and prove the root cause.
2. Review the diagnosis and proposed fix scope.
3. Request implementation separately, then invoke `/spk:poteto-mode` or `/spk:tdd`.
4. Run `/spk:test-changes` and the relevant regression tests.

### Let the agent finish only when the check passes

Claude Code only, and off by default. Type, for example, `/spk:setup turn on the stop check with npm test`. When the agent then tries to finish and that command fails, it gets the end of the output back and has to keep repairing. After three failures in a row it may stop, and you see that the check still fails.

- It applies to this folder on this machine; turn it on again for another clone or worktree. The setting lives in the plugin's data directory in your home, so a repository you clone cannot turn it on or choose the command.
- Turning it on means trusting the repository's code to run on your machine, now and after later changes. Turn it off before you put another repository in the same folder.
- The command runs without asking at the end of a turn, so name one that is quick. It runs from the repository root with a limit of 300 seconds unless you give another (at most 540). A timeout, or a command that cannot start, counts as no result: the agent may stop and you are told. Background processes that the command leaves behind are ended.
- It does not run again while nothing has changed since the last pass in that session. Changes to files that Git ignores do not count.
- It does not run in plan mode or while subagents still work.
- To see the state or turn it off: `/spk:setup stop check status` or `/spk:setup turn off the stop check`.

### Learn an existing project

1. Use `/spk:load-project` to inspect the structure and important context.
2. Use `/spk:ask-project` for questions answerable from the repository.
3. Use `/spk:research` when primary external sources are needed.
4. Use `/spk:add-knowledge` to store verified findings in project memory.

### Let agents make more decisions for you

1. `/spk:design-principles` writes down what this project puts first, then checks it against past decisions. Expect to answer questions and accept each principle at the start. Until you accept one it stays `proposed`, and agents may not decide with it. If someone proposes a change to a principle you accepted, the old text applies until you accept the new one.
2. `/spk:project-goals` sets goals you can measure again. Baselines come only from real runs; a goal that cannot be measured says `unmeasured` and names the blocker. A later measurement sits beside the old baseline, so you can compare them.
3. `/spk:empirical-research` tests a new idea against your principles and goals in an isolated copy and recommends go or no-go with evidence. For external sources, use `/spk:research`.

Agents still ask you about scope, security, data and anything hard to undo.

### Explore UI before touching production

- `/spk:prototype` answers one design question with disposable code.
- `/spk:design-options` creates genuinely different directions for the user to compare.
- Selecting a direction does not authorize production implementation; request that separately.

### Prepare a release

1. Run `/spk:doctor` to check the installation and runtime.
2. Run `/spk:check-release` to execute gates and report blockers without publishing.
3. Approve a Git action only after its exact target and payload are visible.
4. Use `/spk:pr` or `/spk:task-to-pr` when opening a pull request.
5. Use `/spk:deploy` only after the target, smoke tests, and rollback are explicit.

## Bala 5: check balance before spending effort

`/spk:bala` is a **typed-only**, **read-only** workflow. It translates the Buddhist framework of five strengths into a practical engineering decision lens; it is not religious instruction.

Use it before planning, implementation, review, or during debugging to check:

- Confidence — whether certainty is grounded in evidence
- Energy — whether effort targets the most useful action
- Awareness — whether context, constraints, and current state are visible
- Concentration — whether scope is narrow enough to finish and verify
- Judgment — whether root cause, tradeoffs, and unknowns are understood

Example:

```text
/spk:bala Check this migration plan before implementation, identify the dominant imbalance, and recommend the smallest next action with proof.
```

The result includes all five ratings, the dominant imbalance, one next action, and a proof signal.

## Sunzi: choose the battle and smallest winning move

`/spk:sunzi` is a **typed-only**, **read-only** workflow. It applies Sun Tzu as a practical and testable strategy lens. “The other” means a constraint, bug, uncertainty, competition, or wasted motion—not encouragement of human conflict.

Use it before an architecture choice, rollout, competitive move, or incident response:

```text
/spk:sunzi Assess this rollout, map the terrain and leverage, name the battle to avoid, and recommend the smallest winning move with proof and an exit path.
```

The result covers the objective, terrain, capabilities, constraints, leverage, avoided battle, next move, and verification.

When using both lenses, invoke them deliberately in order:

1. `/spk:sunzi` to choose strategy and terrain
2. `/spk:bala` to check the balance of that decision
3. `/spk:plan` to turn the strategy into a verifiable plan

## Authority and approvals

Apipoj Skills separates authority into layers so a narrow request is never interpreted as broader permission:

| Effect | Permitted | Still requires separate approval |
|---|---|---|
| `read_only` | Inspect, analyze, and report | Any file change |
| `workspace_write` | Create or edit files in the requested scope | Commit, branch, push, PR, deployment, and publication |
| `git_write` | Change Git state after target and payload approval | Remote writes and deployment |
| `external_write` | Change the approved remote target | Any target or payload outside that approval |
| `destructive` | Remove exact approved targets | Broader targets, broad globs, or data with unclear ownership |

Remember:

- Plan approval is not implementation approval.
- File-edit approval is not commit approval.
- Commit approval is not push or PR approval.
- Push approval is not deployment or publication approval.

## Read the evidence

Important work should return an evidence receipt similar to:

```yaml
schema: spk.evidence/v1
workflow: <canonical skill>
effect: <read_only|workspace_write|git_write|external_write|destructive>
status: <complete|needs_user_input|blocked>
approval_required: <true|false>
```

Before accepting “done,” check three things:

1. **Result:** the observable outcome
2. **Evidence:** tests, logs, diffs, or sources that support it
3. **Gap:** anything unverified, blocked, or left as the next safe action

## Troubleshooting

### The agent says a skill is unavailable

Check whether it is typed only and enter the full command yourself—for example, `/spk:bala` in Claude Code or `$spk:bala` in Codex.

### Skills appear twice

Remove the duplicate installation method. Keep either the native plugin or skills.sh for a given project.

### An SPK utility script does not start

Confirm that `node --version` is 20 or newer and `node` is on `PATH`, then run `/spk:doctor`. The default plugin install does not register an MCP server.

### The agent uses the wrong project context

Run `/spk:load-project` before continuing, or begin a new task in the correct directory.

### Uninstalling

Use `/spk:uninstall` to preview exact removal targets and preserved project knowledge. Invoking the skill does not itself authorize deletion.

## Related documentation

- [README-EN.md](README-EN.md) — overview and complete roster
- [INSTALL_FOR_AGENTS.md](INSTALL_FOR_AGENTS.md) — installation for agents and automation
- [RESOLVER.md](RESOLVER.md) — command and dispatch resolution
- [CHANGELOG.md](CHANGELOG.md) — changes by version
- [README.md](README.md) — Thai README

## Explain visually

- `/spk:show-me` explains a flow, relationship, or comparison with the smallest useful visual.
- `/spk:eli5` teaches one difficult idea to a beginner with a visual lesson, example, and model limits.
- Both use existing design context and create local artifacts while preserving production source.
- In Codex, use `$spk:show-me` or `$spk:eli5`.

## Create reusable verification

Use `/spk:create-verification-skill` (Codex: `$spk:create-verification-skill`) to create a project verifier for requested tasks, test scripts, specs, or skills. It maps acceptance criteria to evidence, exercises the generated instructions and a failure control, and preserves proof after cleanup. Unexecuted checks remain `NOT_RUN`; proving a subset never means full task coverage.

When the app, test script, spec or skill has moved on and the verifier no longer matches it, use `/spk:maintain-verification-skill`. It reads the source, exercises every page in the check map by its type, and corrects only what it can prove. For a model or proof, use `/spk:maintain-formal-verification-skill`, which also says whether a failure is a stale check or a bug in the code. Both leave their corrections in the working tree; commit, push and pull request wait for your approval. In Codex, use `$spk:` instead of `/spk:`.

Example requests

- `/spk:poteto-mode Fix the CLI total. Two padding changes failed the same snapshot. Check what the renderer actually receives.`
- `/spk:code-review Trace the comment about preserving call order to the caller and suggest a test that catches a reversal.`
- `/spk:no-comments Review and clean up comments and suppressions in this diff, preserve the vendor constraint, and run the affected checks.`
- `/spk:correct You keep editing the generated Codex payload by hand. Make that mistake fail a check.`
- `/spk:no-prose Audit AGENTS.md and the .claude rules, turn what a check can enforce into checks, and report what survives.`
- `/spk:design-principles Draft our decision principles from the last 10 merged pull requests and show which ones they fail to predict.`
- `/spk:project-goals Set goals for the API and the worker, and measure the baselines now.`
- `/spk:empirical-research Test whether caching the parsed config makes cold start at least 20% faster.`
- `/spk:create-formal-verification-skill Build a reusable check that retrying one job issues at most one receipt. Explore every ordering for two workers and show a counterexample with the guard removed.`
- `/spk:maintain-verification-skill Check verify-shop against the current app, correct the check map, and list the app bugs separately.`
- `/spk:maintain-formal-verification-skill Is the retry model still true to the code after the last refactor? Update it and rerun it.`
- `/spk:reframe I'm building a service that resends failed webhooks without the receiver getting them twice. What do experts call this?`
- `/spk:be-delusional Speed up our CI test suite—it takes about 12 minutes right now.`
- `/spk:deepen-task Deepen this customer churn analysis prompt like a top specialist using raw primary data and an independent check.`

For the SPK source repository, [.agents/skills/verify-spk/SKILL.md](.agents/skills/verify-spk/SKILL.md) supplies the concrete check map and evidence-capturing helper. Semantic review and skill behavior remain separate from static gates.

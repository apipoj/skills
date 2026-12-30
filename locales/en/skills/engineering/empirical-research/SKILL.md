---
name: empirical-research
description: Test an idea or technical decision against a project's principles, goals and skills with the smallest local experiment. Use when asked to /empirical-research; use research for cited external sources.
---

# Test an idea before deciding

## Response Rules

Reply in the user's language. Answer first, then stop.

- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

Answer "should this project do X?" by running something here, not by arguing for it. The result is a recommendation backed by evidence, not a shipped change.

## Pick the right skill

| The question | Skill |
| --- | --- |
| What do official docs, papers or other projects say? | `research`, which cites external sources. |
| Does this idea work for this project's code, principles and goals? | `empirical-research`, which measures locally. |
| Which shape of logic or UI feels right to a person? | `prototype`, which a person tries out. |
| The decision is made and the change needs building. | `poteto-mode`. |

An external claim can supply the hypothesis. It does not count as a local result.

## Artifact destination

Follow `docs/agents/artifacts.md` or the project's own convention first. Otherwise write to `docs/research/YYYY-MM-DD-<slug>.md`.

## Workflow

1. **State the question**: Write the decision, who owns it, and a hypothesis that a result could prove wrong. "Caching parsed configs cuts cold start by at least 20%" can fail; "caching is better" cannot.
2. **Check alignment**: Find the principles and goals before judging the idea. Read `docs/agents/artifacts.md` first when it exists and open the destinations it names. Then look for principles in `docs/PRINCIPLES.md`, `docs/DESIGN.md` and `docs/PRODUCT.md`, and for goals in `docs/GOALS.md` and `docs/PRODUCT.md`, checking the same file names at the root. Read the project's existing skills too. Record which ones support the idea, which oppose it, and whether something in the repo already solves it. If principles or goals are in none of these places, say so and suggest `design-principles` or `project-goals`; do not make up its contents.
3. **Decide whether to experiment**: Stop with a recommendation when an accepted principle already settles the question, or when no affordable result would change the decision. Hand the question to `research` when only external facts are missing.
4. **Design the smallest experiment**: Pick the cheapest prototype, benchmark, probe or scratch change that could flip the decision. Before running it, fix the baseline, candidate, controlled variables, metric, number of runs and the result that means go or no-go. Use a measurement from the goals file when one fits, and apply the experiment controls below.
5. **Isolate it**: Settle the source state as described below, then work in a scratch clone under a temporary directory. Record the base commit SHA and which local changes each arm includes. Use a detached worktree or a temporary branch only when a clone will not do. Keep the user's working tree, index and branches as they were.
6. **Run baseline and candidate**: Change one thing at a time under the same conditions. Repeat when noise could flip the verdict. Keep failed and discarded runs with the reason.
7. **Record the evidence**: Save the exact commands, relevant raw output, deltas with their spread, failure modes and caveats. Label anything not run `NOT_RUN`, and remove secrets and private data.
8. **Recommend**: Apply the rule fixed in step 4 and choose one verdict from the table. State the confidence, the reason for it, and what new evidence would flip the verdict.
9. **Clean up**: Remove the scratch clone, worktree, branch and processes this run created. Keep the report and any patch it needs to be repeatable.

### Source state

A clone contains only committed work, so decide what the question is about before cloning.

1. Run `git status` and compare it with the question. The user may mean `HEAD`, another named revision, or the current working tree with its staged, unstaged or untracked changes.
2. When the question does not say and local changes touch the code under test, include them and record that assumption.
3. Sort the local changes into two groups. The candidate change is the idea being tested. Shared changes are every other local change the code under test needs.
4. Apply the shared changes to both the baseline and the candidate arm. Take them from `git diff --binary HEAD`, or from `git diff --cached --binary` for staged changes only, and copy the relevant untracked files. Leave out secrets and unrelated files.
5. Apply the candidate change to the candidate arm only, whether it comes from the working tree or is written for this experiment. It must be the only difference between the arms. With no shared changes, the baseline is the base commit.
6. When both groups touch one file, split the patch by hunk. If they cannot be separated, say that the result measures the combined change, and do not credit the idea alone.
7. Record the base commit SHA and the patch status of each arm: clean, or dirty with the list of files copied in and which of them are shared.

### Experiment controls

For an experiment on code or engineering choices, use these controls from the [Evaluation playbook](../poteto-mode/playbooks/eval.md):

- Write the decision rule, metric and rule for excluding a run before the first run.
- Compare the candidate with a baseline arm that lacks only the candidate change, on the same input.
- Hold the environment steady: machine, versions, data, cache state and other load.
- Run each arm at least twice, independently, when noise could flip the verdict. Report the spread, and call a gap inside the noise inconclusive.
- Report totals over every run started, including failed and discarded ones, before showing any subset.

Reviewers from another vendor, blinded judging and transcript audits apply only when the experiment evaluates prompts or agent behavior. In that case, follow the whole playbook.

### Verdicts

| Verdict | Use it when |
| --- | --- |
| Go | The result met the rule, and no accepted principle or guardrail is broken. |
| No-go | The result missed the rule, or the idea breaks an accepted principle. |
| Conditional | It works only within limits you can name, such as a data size or a platform. |
| Defer | The result is inconclusive or blocked. Name the next cheapest test. |

Confidence is high when repeated runs on realistic input agree, medium when one important condition was simulated, and low when the evidence is a single run or a proxy.

### Report format

```markdown
# <question>

- Verdict: go, no-go, conditional or defer
- Confidence: high, medium or low, and why
- Would flip it: <specific new evidence>

## Hypothesis and decision rule
## Alignment with principles, goals and existing skills
## Setup: base commit SHA, clean or dirty patch status of each arm, shared local changes, environment, baseline, candidate, controlled variables
## Results: commands, raw output, deltas, spread, totals over all runs
## Failure modes and caveats
```

## Done when

- The report states a hypothesis that could fail and a decision rule fixed before the results.
- Baseline and candidate ran under the same conditions with the same shared local changes and differed only by the candidate change, or the report explains why no experiment was needed or possible.
- The report names the source state it tested, with the base commit SHA and any local changes included, and that state matches the question.
- Every number traces to a command and output in the report.
- The verdict names its confidence and what would flip it.
- The user's working tree holds no experimental change, only the report.

## Recovery

| Failure | Recovery |
| --- | --- |
| The baseline already fails | Stop the comparison, report the broken baseline and suggest `debug`. |
| The difference is inside the noise | Add runs once if they are cheap. If it stays unclear, choose defer. |
| The real target is not available | Use a stand-in, name what it cannot show, and lower the confidence. |
| The result contradicts an accepted principle | Report the conflict and let the owner decide. Do not rewrite the principle to fit. |
| The decision rule looks wrong after the results | Keep the original verdict, explain the problem, and run a new experiment with a new rule. |

## Autonomy Profile

`afk_local` — prompt budget 0; repair budget 3. A clear request grants bounded work only up to this skill's declared effect level; the profile never upgrades read-only work into a write. Keep working through inspect, act, verify, and bounded repair without asking the user. Before pausing, record phase, assumptions, evidence, attempts, and the smallest resumable next action.

## Evidence Receipt

Report the verdict first, then its confidence, the deciding numbers with their commands, the source state tested, the report path, what was not run, and what would flip the decision.

## Guardrails

- Never report a result that was not observed, and never move the decision rule after seeing results.
- Do not ship the experiment or copy it into the main working tree unless the user explicitly asks.
- Do not run experiments against production, shared systems or paid services without approval for that target.
- Git writes in the user's repository, destructive and external effects require their own approval.

## Source

Inspired by [Lauren Tan (@poteto), author of pstack, 2026-12-28](https://x.com/poteto/status/2137630422595231887). The workflow is SPK's own; no pstack skill text is copied.

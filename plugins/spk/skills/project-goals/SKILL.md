---
name: project-goals
description: Define measurable goals for a project and each subsystem, with runnable measurements and real baselines. Use when asked to /project-goals or to define success metrics; use design-principles for decision rules.
---

# Set goals the project can measure

## Response Rules

Reply in the user's language. Answer first, then stop.

- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

When a decision or confirmation is needed, use the host's structured choice prompt if one is available; otherwise present a numbered list. Options must be genuinely distinct with exactly one recommended, every label names the real outcome, and a free-form answer stays possible.

A goal here is a number someone can measure again next month with the same command. Rules for choosing between options belong to `design-principles`, and testing whether an idea moves a goal belongs to `empirical-research`.

**Hard rule:** every number you add, whether a new baseline or a later measurement, comes from running its command now, in this session. If the command cannot run, write `unmeasured` and the exact blocker. A baseline already in the file stays there with its original date and commit SHA as the reference for later runs. Never estimate a number, copy one from memory or present someone else's figure as measured.

## Canonical file

Follow `docs/agents/artifacts.md` when it names a destination. Otherwise use `docs/GOALS.md`. If `PRODUCT.md`, in `docs/` or at the root, already holds product goals, maintain a Goals section there and do not create a second file.

## Workflow

1. **Map the project**: Read the repository instructions, product docs, existing goals, CI configuration, benchmarks and dashboards the repo names. List the subsystems that can succeed or fail on their own.
2. **Name what success means**: Write one to three goals for the whole project, then at most two per subsystem. Prefer an outcome users notice over activity such as lines changed. Say so when a subsystem has no goal worth tracking.
3. **Find the measurement**: Reuse a script, test, benchmark, query or harness from `create-verification-skill` before writing a new one. Record the exact command or query, including flags, dataset and environment.
4. **Check it is safe to run**: Read the command before running it. Without approval, run only commands that are both local and read-only. Ask first when one would write to production, load a shared system, cost money, expose private data or destroy local data, such as resetting a local database or overwriting local data.
5. **Measure the baseline**: When a goal already has a measured baseline, keep it and use the update loop. Otherwise run the command and copy the number from its output with the date and commit SHA. Note uncommitted changes. When runs vary, repeat at least three times and record the median and the range.
6. **Agree on targets**: Propose a target from the baseline and its reason. It stays `proposed` until the owner accepts it. Add a guardrail wherever chasing the metric could damage something else.
7. **Write and prove the file**: Save the goals in the format below, then rerun the recorded commands exactly as written to confirm a reader can repeat them. Skip every goal marked `unmeasured` or blocked. Before each rerun, repeat the check in step 4 and confirm that any approval still covers the current target and environment. If it does not, leave the command alone and report the rerun as `NOT_RUN` with the reason.

### Goal format

This example shows the shape. Its values are illustrative.

```markdown
### G3. Search answers quickly

- Scope: search API
- Metric: p95 latency for the 200-query fixture
- Target: under 250 ms (accepted by the owner, 2026-01-15)
- Measure: `npm run bench:search -- --fixture=queries-200`
- Baseline: 310 ms median of 3 runs, range 302 to 325 ms, 2026-01-15, commit `a1b2c3d`, CI runner
- Guardrail: recall on the same fixture stays at or above its baseline
- Non-goal: latency of the admin search page
```

An unmeasured goal keeps every field and states the blocker:

```markdown
- Baseline: unmeasured. `npm run bench:search` needs `SEARCH_URL`, which is not set here.
```

### Update loop

Measure again after a major change, before a release, or when the user asks.

1. Pick the commands that may run. Skip a goal whose blocker is still there and report it as `unmeasured`. For the rest, repeat the safety check in workflow step 4 and confirm that any approval still covers the current target and environment; ask again when it does not.
2. Run each remaining command in the same environment as its baseline. If the command, dataset or environment changed, or the old baseline has no date or commit SHA, start a new baseline instead of comparing the two numbers. Keep the old one as a dated line, or mark its date unknown. A goal whose blocker is gone gets its first baseline here.
3. Write the new measurement next to the historical baseline, as shown below. Keep earlier measurements as dated lines, so the trend stays visible.
4. Compare the new measurement with the baseline, the target and the guardrail.
5. Report each goal as met, improved, unchanged, regressed or unmeasured. A difference inside the recorded range counts as unchanged.
6. Flag every regression with the commit range that could explain it, and pass the diagnosis to `debug`. Do not lower a target or replace the baseline to hide a regression.
7. When a harness from `create-verification-skill` changes, update the goal command in the same change.

```markdown
- Baseline: 310 ms median of 3 runs, range 302 to 325 ms, 2026-01-15, commit `a1b2c3d`, CI runner
- Latest: 342 ms median of 3 runs, range 336 to 351 ms, 2026-02-12, commit `d4e5f6a`, CI runner (regressed)
```

## Done when

- One canonical file holds the project goals and the subsystem goals.
- Every goal has a scope, metric, target, exact measurement and baseline, plus a guardrail or non-goal where chasing the metric could do harm.
- Every new baseline or measurement matches command output from this session, with a date and commit SHA, or says `unmeasured` with its blocker.
- After an update, each historical baseline keeps its original number, date and commit SHA beside the new measurement.
- Targets the owner has not accepted say `proposed`.

## Recovery

| Failure | Recovery |
| --- | --- |
| No command can measure the goal | Keep it `unmeasured` and name the smallest harness that would, using `create-verification-skill` when the user wants it built. |
| The measurement needs access that is missing | Record the missing credential or system by name, never its value, and move on to the next goal. |
| Results swing between runs | Fix the dataset and environment, add runs, and report the range. Do not pick the best run. |
| Two files already state goals | Ask which one is canonical, then replace the other with a link. |

## Autonomy Profile

`decision_aware` — prompt budget 1; repair budget 3. Inspect facts and prepare the smallest useful draft within this skill's declared effect level; read-only skills stay read-only. Use recommended reversible assumptions and bundle only the one material decision that changes outcome, scope, risk, cost, or success. Before pausing, return the decision ledger, recommended default, evidence, and a resumable next action.

## Evidence Receipt

Report the canonical file, each goal with its command, result, date and commit SHA, the historical baseline it was compared with, the goals that regressed or stay unmeasured, any rerun that was `NOT_RUN`, and the targets waiting for the owner.

## Guardrails

- Never write a new baseline or measurement that did not come from a command run in this session, and never erase a historical baseline.
- Never rerun a blocked command, or one whose approval does not cover the current target and environment.
- Never invent a command. Record only what you ran, or the blocker that stopped it.
- Keep one canonical file. Link to it instead of copying it.
- Production writes, load on shared systems, paid runs, destructive local effects such as resetting a local database or overwriting local data, Git and external effects require their own approval.

## Source

Inspired by [Lauren Tan (@poteto), author of pstack, 2026-12-28](https://x.com/poteto/status/2137630422595231887). The workflow is SPK's own; no pstack skill text is copied.

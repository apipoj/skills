---
name: maintain-verification-skill
description: Bring a project verifier back in line with the app, test scripts, specs or skills it checks, running every mapped page. Use when asked to audit or refresh a verify skill; use create-verification-skill if none exists.
---

# Maintain a verification skill

A check map goes stale as soon as the app, test script, spec or skill it covers changes. This is the upkeep pass for a verifier that `create-verification-skill` generated, or for any project-local verification skill with a check or feature map. Work page by page: read the source behind every mapped page and exercise each one the way its check type requires, without turning every sentence of the map into its own check.

## Response Rules

Reply in the user's language. Answer first, then stop.

- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

When a decision or confirmation is needed, use the host's structured choice prompt if one is available; otherwise present a numbered list. Options must be genuinely distinct with exactly one recommended, every label names the real outcome, and a free-form answer stays possible.

For a verifier that runs a model checker, prover or other invariant check, select `maintain-formal-verification-skill`.

## Outcomes

End with exactly one, and say which:

| Outcome | Meaning |
| --- | --- |
| `clean` | Every mapped page was read from source and exercised, and nothing needs correcting. No files change. |
| `changed` | Proven corrections to the verifier's docs, map or harness are ready as one reviewable change. |
| `blocked` | Coverage could not finish, or a proven fix could not be made safely. Name the exact blocker. |

## Workflow

1. **Locate the target**: Find the project-local skill whose body says how to run, drive or review its checks and has a map, usually `verify-*` under `.agents/skills/`, `.claude/skills/` or `.cursor/skills/`. If several fit, ask which one. If none exists, stop and point to `create-verification-skill`. Read the verifier's scope and authority before running anything it describes.
2. **Fix the index**: Compare the map README (`checks/README.md` or `features/README.md`) with its sibling files, and note missing, extra, duplicate and dead entries.
3. **Read the source per page**: For each page, note its check type and work out from source how its subject works: the user-facing feature, the test script, the spec or the skill. Return a summary, source entry points, likely drift with citations or none, and one short recipe for exercising the page. When subagents are available and authorized, give each page to one read-only subagent and run them in parallel; they never drive the app or edit files. Otherwise read the pages yourself one at a time and write down each result before starting the next.
4. **Reconcile**: Confirm that every page has a result, and merge overlapping recipes into as few app states as practical. Spot-check cited drift. Search recent changes for user-facing surfaces, requirements or skill behavior that the verifier's scope covers and the map lacks, and cite a concrete source path before calling one missing.
5. **Exercise every page by its check type**: Do this even when the source looks clean. Use the type that the page or the verifier's scope declares; if neither declares one, infer it from what the page checks and say so. Follow the matching row in the table below, and launch the app only for pages that need it. One coordinator owns every run. For app pages, follow the launch model the verifier declares: one long-lived instance driven serially for servers and UIs, or a fresh isolated session per drive for short-lived CLIs. Hold the live pass rules below throughout; the health check applies only to pages that need a running process.
6. **Triage each finding**: A wrong or missing description is doc drift, so fix the map. Working behavior the harness cannot drive is a harness gap, so fix the harness, keep its scripts executable and document how to call them. A fault in what the page checks, whether app, test script, spec or skill, is a product gap, so report it and leave the map's expectation in place.
7. **Prove the corrections**: Exercise every harness fix again by its check type and reread every changed file. Tear down after the last run, then confirm the evidence still exists.
8. **Hand over**: For `changed`, leave the corrections in the working tree as one reviewable change and state its scope. Commit, push and pull request each wait for approval. For `clean` or `blocked`, report coverage without preparing a change.

### Method by check type

| Check type | How to exercise the page |
| --- | --- |
| Task acceptance | Drive the feature live through its user entry point, and check the literal result and side effects. |
| Test script | Run it on normal input and on an isolated wrong result, and check the exit status and output both times. |
| Spec review | Repeat the page's review steps against the current spec, and cite the lines behind each finding. |
| Skill validation | Check the metadata and references, then run the page's positive, near-miss and safety cases in a disposable context and judge what happened, not the wording. |

If the environment cannot run a page's method, mark the page `NOT_RUN` with the reason. Reading the source does not replace the run, and a page left `NOT_RUN` makes the outcome `blocked`.

### Live pass rules

- **Check health before driving.** Run the verifier's doctor before the first drive, on each fresh session, and after any failed drive. When doctor cannot see the failure, such as a wedged UI on a healthy process, reset to a known state or relaunch.
- **Keep the evidence.** Evidence captured so far survives every cleanup. Check it at its named location instead of assuming it is there.
- **Leave nothing behind.** Clean up what a drive started once it is no longer needed, including after a failed attempt. On a shared instance, clean up the residue and leave the instance running.
- **Repair doctor drift once.** When doctor fails because the verifier is out of date, fix it within the edit scope, restart only what the fix invalidated, and retry once before reporting `blocked`.
- **Prove unreachable.** Mark a page `verified-unreachable` only with the concrete prerequisite (auth, entitlement, OS or external state) and the route you tried. If the map omits that prerequisite, that is drift.

## Done when

- Every mapped page has a source result and a result from its check type's method, or is `verified-unreachable` with its prerequisite and attempted route.
- Every correction traces to a source citation or an observed run, and every harness fix was exercised again after the edit.
- Product gaps are reported separately and no product file changed.
- Owned processes are stopped, evidence exists at its named location, and the reply states one outcome.

## Recovery

| Failure | Recovery |
| --- | --- |
| Subagents are unavailable | Read the pages one at a time in map order; the coverage requirement stays the same. |
| The app does not build or start | Record the exact failure. Fix it only when the verifier's own steps are wrong; otherwise report `blocked` with the pages left unrun. |
| A check fails and it is unclear whether the map or its subject is wrong | Look for evidence that the behavior changed on purpose, such as tests, the changelog or a commit message. Without it, report a product gap and leave the check as it is. |
| A live drive needs production, real accounts or another unapproved effect | Leave it out of the run, mark it `NOT_RUN` with the approval it needs, and continue with the rest. |
| Time or tools run out partway | Report `blocked` with the covered and uncovered pages, so the next run can resume from there. |

## Autonomy Profile

`afk_local` — prompt budget 0; repair budget 3. A clear request grants bounded work only up to this skill's declared effect level; the profile never upgrades read-only work into a write. Keep working through inspect, act, verify, and bounded repair without asking the user. Before pausing, record phase, assumptions, evidence, attempts, and the smallest resumable next action.

## Evidence Receipt

Report the outcome, each page with its check type, source result and run result, unreachable pages with their prerequisites, confirmed drift with citations, corrections and their proof, product gaps, and anything not run. Keep run notes in a scratch location and out of any commit.

## Guardrails

- Edit only the verification skill's own directory: its `SKILL.md`, its map and the harness scripts it owns. Product code stays unchanged.
- Never weaken or delete a check to hide a regression.
- For an audit-only request, report drift and proposed corrections without editing the verifier.
- A maintenance run gives the verifier no new authority; its generated commands keep their approval boundaries.
- Git, destructive and external effects require their own approval; never open a pull request, push, merge or deploy without it.

## Source

Adapted from [Cursor pstack](https://github.com/cursor/plugins/blob/aa9d1dfec8a1e0a24e6cd71fb4f85d8ce66e75cb/pstack/skills/maintain-verification-skill/SKILL.md).

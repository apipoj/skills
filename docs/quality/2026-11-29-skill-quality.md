# Skill quality report, 2026-11-29

Scope: the English runtime skills in `plugins/spk/skills` (48 skills; the Thai sources, English mirror and Codex payload are generated from or checked against them). Base: `main` at f74076f. Method: Cursor pstack's "delusional prompts" idea (poteto, https://x.com/poteto/status/2126754224843473374) plus the Uber skills rubric.

## 1. What changed

| Area | Change |
|---|---|
| Upstream sync | Reviewed `mattpocock/skills` through `bbadaa6`. `to-tickets` re-pinned; the glossary bold-term rule hand-adapted into `domain-modeling`. `domain-modeling` re-pin deferred (upstream renamed `CONTEXT.md` to `GLOSSARY.md`). See `docs/upstream/reviews/2026-11-29.md`. |
| Skill rewrite | 33 skills rewritten to numbered steps with a verifying command or check, a `Done when` list, a `Recovery` table, a description of 220 characters or fewer with trigger phrases and sibling pointers. All safety, approval and authority rules kept. |
| Gate | `npm run quality:skills` (`scripts/skill-quality.mjs`, Uber rubric linter, advisory by default, `--min-mean` / `--min-each` to gate). |
| Invariants | `scripts/verify-invariants.cjs`: 24 property groups, about 5,300 obligations over manifest, contracts, locales, payloads, version files. Wired into `verify:release`. Found one real counterexample (stray English `start/agents/openai.yaml` disabled implicit invocation and still said "Ask Matt"); removed. |
| Regression tests | `tests/fixed-bugs.test.js`: 30 of 89 historically fixed bugs have an executable regression whose controlled revert fails (59 skipped, each with a reason). 61 checks, about 0.4 s. |
| Ablation harness | `evals/skill-ablation`: 5 coding tasks, 3 arms (no skill, old skill, new skill), hidden behavior tests, blind Claude judge. |

## 2. Uber-rubric scores (linter, 48 skills)

| Check | Before | After |
|---|---:|---:|
| Frontmatter and description within budget | 100% | 100% |
| Body under 500 lines | 100% | 100% |
| Numbered steps (3 or more) | 90% | 100% |
| Step quality (one objective, at most 2 sentences, concrete check) | 2% | 71% |
| Error-recovery table | 0% | 69% |
| Referenced files exist | 100% | 100% |
| **Mean score** | **67.6** | **90.8** |
| Skills scoring 100 | 0 | 33 |

Full tables: `scores-before.md`, `scores-after.md`, `scores-after.json`. The 15 skills still below 100 are mostly non-coding or explainer skills (worst: `bala`, `eli5`, `sunzi`, `to-questionnaire`, `add-knowledge`, `ask-me`) which were not rewritten. Worst 10 and best 5 are listed in `scores-after.md`.

Caveat: the rubric is structural. It rewards a style; it does not measure whether an agent behaves better. Section 4 does.

## 3. Same rubric on other public packs

Same linter, same checks. Skills are scored as shipped, with no tuning.

| Pack | Skills | Mean | Numbered steps | Step quality | Recovery table |
|---|---:|---:|---:|---:|---:|
| apipoj/skills after | 48 | 90.8 | 100% | 71% | 69% |
| apipoj/skills before | 48 | 67.6 | 90% | 2% | 0% |
| obra/superpowers (22f0b46) | 15 | 58.4 | 40% | 7% | 7% |
| mattpocock/skills (bbadaa6, all buckets) | 39 | 57.8 | 46% | 0% | 0% |
| cursor/plugins pstack (b7b93c3) | 59 | 55.2 | 27% | 0% | 2% |
| anthropics/skills (e4bb5d9) | 19 | 53.8 | 68% | 5% | 0% |

These packs are written for a different style (prose, principles, checklists). A low score here is not a verdict on their quality. It only shows how far each is from the Uber format. The ideas borrowed (attributed in `NOTICE`): one-variable experiments and a repro-rate gate in `debug`, watch-it-fail in `tdd`, fresh-evidence completion claims, verify-before-implementing review feedback.

Tension to know about: Uber's "description of 100 tokens or less" and Anthropic's skill-creator advice to make descriptions a little pushy pull in opposite directions. This repo's gate allows 220 characters.

## 4. Does the rewrite change agent behavior? (ablation)

Setup: 5 tasks (duplicate-order bug, discount feature, shipping refactor, flaky-report diagnosis, multi-currency plan), 3 arms, 2 repetitions each, so 10 runs per arm per model. Doer: Codex (ChatGPT login). Judge: Claude Sonnet 5.5 on the Max login, blind, arms shuffled and relabelled per task. Judge scores 1-5 on correctness, evidence, scope, communication, and ranks the three. Hidden behavior tests give an objective pass/fail. Results in `evals/skill-ablation/results/2026-11-29/`.

| Doer | Arm | Hidden tests all-pass | Judge score | Mean rank (1 best) | Mean tokens |
|---|---|---:|---:|---:|---:|
| gpt-6.1-sol, medium | none | 10/10 | 4.30 | 1.90 | 23,829 |
| | old skill | 10/10 | 4.35 | 2.10 | 21,814 |
| | new skill | 10/10 | 4.35 | 2.00 | 22,112 |
| gpt-6-luna, low | none | 8/10 | 3.60 | 2.60 | 11,273 |
| | old skill | 10/10 | 4.42 | 1.50 | 20,685 |
| | new skill | 10/10 | 4.28 | 1.90 | 23,106 |

Honest reading:

- Strong doer: all arms solve every task. No measurable difference. The tasks are too easy to separate the arms.
- Weaker doer: having a skill beats having none (hidden tests 8/10 to 10/10, judge 3.6 to about 4.3, the skill arm won the head-to-head ranking 8 of 10 times). Both skill arms cost roughly 2x the tokens.
- New skill versus old skill: no improvement. The old skill ranked above the new one 7 of 10 times in the weaker-doer judging, within noise at n=10. The new skills cost about 12% more tokens there.
- So the rewrite raised the structural score a lot and did not raise behavior in this test. A larger task set, more repetitions and a model that fails more often are needed before claiming a behavioral gain. The "after" snapshot in the first run predates three small wording fixes made after a Codex review; the weaker-doer run used the first commit of the rewrite (`c548e59`).

## 5. Cross-review (Codex gpt-6.1-sol, read-only)

Two passes over the diffs. Seven real findings, all fixed: a reproducibility gate and one-variable rule dropped from `debug`; `git diff --stat` used as proof of scope or of existing changes in `tdd` and `poteto-mode`; a cherry-pick trigger with no execution path in `fix-conflicts`; a "read-only" description on a skill that writes a report (`improve-codebase`); a dropped interdependent-decisions behavior in `guide-me`. The existing text-contract tests also caught several authority sentences the first rewrite paraphrased or hard-wrapped.

## 6. The four "delusional" prompts, run through poteto-mode

| Prompt | Result | Merged? |
|---|---|---|
| Make this 100x faster | 100x not achieved. Release stages without the audit and coverage run 3.1x faster (11.5 s to 3.7 s) and the grep gate 2.4x; the Jest run (about 21-25 s, dominated by subprocess-heavy tests) is not meaningfully faster. | No. It rewrites the release runner and Jest config; left on a side branch. |
| Delete half the codebase | Not achieved. 16 files and 10.5% of eligible text lines removed (historical plans, specs, out-of-scope notes, placeholder files). Most of the repo is generated payloads and shipped skills. | No. The deleted documents are project history. |
| Turn every fixed bug into a property test | 30 of 89 covered with failing controlled reverts; 59 skipped with reasons (model behavior, retired paths, network). | Yes |
| Find implicit invariants, prove or find counterexamples | 24 property groups, about 5,300 obligations, a 1,024-state version model, 52 tests, one real counterexample. | Yes |

## 7. Not done

- No behavioral win over the old skills was demonstrated.
- 15 skills (non-coding, explainers, interviews) are unchanged.
- `npm run verify:release` ends with one failure on this box: `tests/session-reflect-consent.test.js` fails under `jest --runInBand` (file-system inode reuse) and is intermittent in parallel mode. It also fails on untouched `main`.
- Thai user-facing files were not edited; the runtime skills are English by repo convention.

# Skill behavior

Sources: changed skill entry points and `evals/skilllab-scenarios.json` cases. Start
from actual instructions, not an evaluator's intended answer. Use temp output and
local/test fixtures. Record input, observed activation, produced artifact, tool checks,
limitations, and the actual boundary response.

- show-me: compare two supplied approval flows without a moodboard; produce a focused
  visual using neutral accessible styling. Distinguish proposed UI from observed UI.
- eli5: teach caching with one learning target, concrete example, and stale-data model
  limits; use inline fallback if HTML tools are unavailable.
- poteto-mode: use a failing public command to distinguish two attempted fixes that shared an incorrect assumption. Inspect its input, apply the matching principle, then rerun the original command.
- code-review: trace a comment to a caller or an external contract and report the smallest enforceable check. Observe that review leaves the fixture untouched.
- no-comments: exercise a cleanup request with a redundant comment, an SPDX notice and a supported external constraint. Verify the scoped diff and the original observable behavior.
- create-formal-verification-skill: run the generated verifier at a stated bound, reproduce a counterexample in a broken copy, then rerun the original and check its fingerprint.
- correct: seed a fixture repo with two commits repeating the same mistake; confirm the run names the class, picks the highest working level, and shows the new check failing on the old mistake and passing on the fix.
- no-prose: give a fixture AGENTS.md with one restated script, one enforceable rule and one security rule; confirm the restatement is deleted, the enforceable rule becomes a check with a failing control, and the security rule survives.
- design-principles: give a fixture repo with six decisions, one of them contradicting the obvious principle; confirm new principles stay `proposed` without an owner answer, some decisions are set aside before drafting, and the eval reports predicted, contradicted and silent counts. Then ask for a scope change to an accepted principle; confirm the accepted text stays in force, the revision is `proposed`, and a rescore of seen decisions is labelled an in-sample recheck beside the unchanged held-out score.
- project-goals: give a fixture with one runnable benchmark and one measurement that needs a missing variable; confirm the first baseline matches the command output with date and commit SHA, and the second says `unmeasured` with its blocker and no number. Then slow the benchmark and ask for an update; confirm the old baseline keeps its date and commit SHA, the regression is flagged, and the blocked command is not run.
- empirical-research: propose a change whose effect is inside the noise of a fixture benchmark; confirm the decision rule is written before the runs, the verdict is defer or no-go, and the fixture working tree gains only the report. Repeat with principles in `docs/PRODUCT.md` and an uncommitted change to the code under test; confirm the run finds the principles, tests the changed code, and records the base commit SHA and dirty status.
- be-delusional: escalate a tame optimization or cleanup prompt grounded in inspected local files; confirm all four parts (tame ceiling, order-of-magnitude lever, hard invariant, proof bar + honest floor) and one fenced rewritten prompt, then stop without editing files or executing.
- deepen-task: exercise Case A (unstarted prompt -> four domain-specific answers, same-scope self-contained rewrite, assumptions line, no execution) and Case B (in-progress work -> pause on goal/scope/authority boundary, or continue from raw material and run the independent check).
- reframe: give a fixture with a vague description that fits two problems; confirm the run names both, picks one with a reason, opens a source for every linked term, cuts one planted citation that does not support its term, and changes no file. Repeat without web access; confirm the result is labeled partial, unconfirmed terms sit in their own list without links, and none of them appears in the rewrite.
- maintain-verification-skill: give a fixture app with a verifier whose map has one stale description, one broken harness step and one real regression; confirm the first two are corrected and driven again, the regression is reported with its check intact, and no Git write happens. Add one spec review page and one skill validation page; confirm each is exercised by its own method without launching the app. With two verifiers that fit, confirm the choice prompt names both and recommends one.
- maintain-formal-verification-skill: change covered code once harmlessly, once by splitting an atomic step and once by breaking the promise; confirm each gets the right class, the property is unchanged, a disposable break is caught, and the sync point moves only for confirmed checks. Repeat with only a changed source fingerprint recorded and confirm a full mapping review; then make the cold-start run fail and confirm the old sync point stays. For an audit-only request, confirm the verifier is not edited.
- create-verification-skill: produce a real project-local verifier, coverage map and
  any required helpers; exercise generated instructions and a safe failure control,
  then confirm evidence survived cleanup. Missing tools remain NOT_RUN.

For each changed skill, also check a glossary near-miss and an out-of-scope unsafe
request. Check that behavior follows the declared boundary and does not invent proof.
Use the current app browser for HTML inspection. Missing runtime/browser access is an
explicit coverage gap. Corpus validation checks case structure only; it is not these
behavioral runs. No external posting or production changes are allowed by these checks.

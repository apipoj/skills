---
name: create-formal-verification-skill
description: Create a project-local invariant verifier with proof bounds and a broken-variant control. Use when asked to prove a code invariant or model event ordering; not for ordinary test coverage.
---

# Create formal verification skill

## Response Rules

Reply in the user's language.

- **Simplicity** — one idea per sentence; the plain word over the impressive one.
- **Brevity** — answer first, then stop; no preamble, no restating the request, no summarizing what you just wrote.
- **Clarity** — lead with the outcome, then what changed and what it costs; label an unverified claim as unverified.
- **Humanity** — write as a colleague, not a system; familiar technical English over literal translation; no performative enthusiasm, no apology theater, no location stereotypes.
- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

## Workflow

1. **Name the property** — Start with the requested invariant, or choose a consequential project promise where ordinary examples miss input combinations or event order. Verify: the property states the user-visible consequence of a violation and the exact code path it covers.
2. **Map implementation steps** — Map inputs, state transitions, invariants, and atomic boundaries to concrete source files and symbols using [the invariant verification procedure](references/formal-verification.md). Verify: any check and write that can interleave appear as separate steps, and the mapping includes the reviewed revision or dirty-source fingerprint.
3. **Select the proof scope** — Prefer existing project tools and the least costly method that answers the property, distinguishing finite exploration, unbounded proof, and sampled testing. Verify: the check page records exact tool version, starting states, input/scheduling bounds, assumptions, exclusions, and scheduler fairness for progress properties.
4. **Package the verifier** — Generate a project-local `SKILL.md` in the existing or active host's layout with valid name/description frontmatter, affected source paths, prerequisites, one exact rerun command, result interpretation, model/configuration/proof, and the smallest needed helper. Verify: the artifact identifies which covered function, transaction boundary, or dependency change requires a new mapping review.
5. **Run the baseline** — Follow the generated skill from a cold start and retain the full baseline output without suppressing genuine violations. Verify: the checker's completion status distinguishes a completed proof or exhaustive bounded run from timeout, cutoff, unavailable solver, or sampled fallback.
6. **Exercise a broken variant** — Break the covered implementation only in a disposable copy and run the generated workflow, reflecting changed transitions through the source-mapping procedure when using a separate model. Verify: the control record distinguishes automatic code-change detection, manual mapping review, and a model-only mutation that checks only the model assertion.
7. **Validate the counterexample** — Explain the shortest available trace in domain terms and compare every operation to the mapped implementation. Verify: each step is possible in the implementation before reporting a product defect; genuine baseline counterexamples remain findings.
8. **Restore the baseline** — Discard the disposable mutation and repeat the baseline command against the original verification artifacts. Verify: saved output records the restored verdict and unchanged covered-source fingerprint rather than assuming cleanup restored behavior.
9. **Hand over the claim** — Report verifier path, rerun command, property, scope, verdict, assumptions, control trace, proof limits, and remaining gaps. Verify: each completion claim cites commands run in this turn and their full observed output, and no sampled or unfinished result is presented as formal proof.

Preserve genuine baseline failures. Creating a verifier does not grant permission to repair product behavior or weaken the property. A timeout, unavailable solver or sampled fallback leaves the requested formal claim incomplete.

## Done when

- The local verifier contains the model/proof, exact tool version, rerun command, and source mapping with revision or fingerprint.
- Fresh baseline output states completion status, bounds, assumptions, and any genuine counterexample.
- The disposable broken control demonstrates detection with its mapping limits recorded, and the restored baseline has been rerun.
- The final verdict cites the current run and retains every incomplete or sampled coverage gap.

## Recovery

| Failure | Recovery |
|---|---|
| Solver is unavailable, times out, or reaches an exploration cutoff | Save the incomplete status and mark the requested formal claim `NOT_RUN` or incomplete; report the missing prerequisite or uncovered bound without treating sampled tests as proof. |
| Model merges a check and write that can interleave | Split those transitions according to the cited source symbols and rerun the baseline and control against the corrected mapping. |
| Baseline produces a genuine counterexample | Preserve the shortest trace, validate each operation against the implementation, and report the violation without repairing product code or weakening the property. |
| Broken implementation passes because the separate model did not change | Apply the source-mapping review to the disposable transition change and report that detection required manual mapping review rather than claiming automatic code coverage. |
| Covered source fingerprint changes after verification | Mark the verdict stale, review the affected function or atomic boundary, and repeat the baseline and disposable control before claiming the new revision is verified. |

## Autonomy Profile

`afk_local` — prompt budget 0; repair budget 3. A clear request grants bounded work only up to this skill's declared effect level; the profile never upgrades read-only work into a write. Keep working through inspect, act, verify, and bounded repair without asking the user. Before pausing, record phase, assumptions, evidence, attempts, and the smallest resumable next action.

## Evidence Receipt

Report property and implementation mapping, tool version, bounds and assumptions, baseline, counterexample and restored run, proof limits and source drift criteria.

## Guardrails

- Write verification artifacts only and keep product code intact.
- Use disposable controls and retain genuine counterexamples.
- Never claim a sampled or unfinished run proves the property.
- Git, destructive and external effects require their own approval.

## Source

Adapted from [Cursor pstack](https://github.com/cursor/plugins/blob/7a583913eb1b8d1a0ee76753d1a2cf072e7b54f9/pstack/skills/create-formal-verification-skill/SKILL.md).

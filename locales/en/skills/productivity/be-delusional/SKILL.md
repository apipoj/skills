---
name: be-delusional
description: Escalate any task or improvement prompt by 10x-100x with a hard invariant and objective proof bar, then rewrite the prompt and stop for approval. Skip for minimal patches or routine mechanical edits.
---

# Be Delusional

Inspired by [Lauren Tan (@poteto)](https://x.com/poteto/status/2126754224843473374):

> your prompts should feel a little delusional
>
> - make this 100x faster
> - delete half the codebase without breaking anything
> - turn every bug we've ever fixed into a property test
> - find all implicit invariants, formally prove them or find counterexamples

Incremental prompts get incremental work. Ask to "make this a bit faster" and
you get a minor tweak; ask to "make this 100x faster" and the target itself
forces profiling, algorithmic redesign, and deleting whole layers. Even landing
a third of the way to a 100x goal beats a 20% goal by an order of magnitude—as
long as the aggressive target is locked to an unbreakable invariant and a real
verification bar.

## Response Rules

Reply in the user's language.

- **Simplicity** — one idea per sentence; the plain word over the impressive one.
- **Brevity** — answer first, then stop; no preamble, no restating the request, no summarizing what you just wrote.
- **Clarity** — lead with the outcome, then what changed and what it costs; label an unverified claim as unverified.
- **Humanity** — write as a colleague, not a system; familiar technical English over literal translation; no performative enthusiasm, no apology theater, no location stereotypes.
- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

## Workflow

### Input

The task is whatever follows `be-delusional`. If nothing follows, use the
user's most recent request in this conversation. If there is none, ask for the
task in one line and stop.

If you are working inside a codebase or project, inspect the relevant files,
benchmarks, git history, or test suite briefly first (read-only) so the
upgraded target is grounded in real numbers and real surfaces.

### Delusional, not reckless (or bloated)

- **Push the same axis by an order of magnitude; don't add scope.** Escalate
  speed, simplicity, coverage, reliability, cost, or rigor—never bolt on
  unrelated features or side quests.
- **Extreme target, ironclad invariant.** Every delusional prompt pairs an
  unreasonable goal with a non-negotiable guardrail ("without breaking any
  existing behavior", "zero regressions on the test suite", "prove it or
  produce a concrete counterexample"). Without the guardrail it's vandalism;
  with it, it's a forcing function.
- **Concrete and falsifiable, never vague.** Ban fluff like "make it
  world-class" or "dramatically improve." Use numbers (`10x`, `100x`, `50%`
  deleted, `0` remaining), universal quantifiers (`every`, `all`), or formal
  criteria.

### Steps

Before rewriting the prompt, answer four questions concisely and concretely:

1. **The tame ceiling.** What modest improvement is the current request
   implicitly settling for, and what local-minimum tweak would it invite?
2. **The order-of-magnitude lever.** Choose the sharpest escalation mode for
   this task (or combine two when they reinforce each other) and state the
   specific new target:
   - **10x–100x leap** — Push a measurable metric (latency, throughput, memory,
     cost, build time, bundle size, token usage) far past what tuning can reach.
   - **Radical subtraction** — Delete 50%+ of the code, config, dependencies,
     or workflow steps while preserving every required behavior.
   - **Total systematization** — Instead of fixing or testing one case, sweep
     the entire history or surface (every past bug in git log, every endpoint,
     every config flag) into permanent automated checks or property tests.
   - **Exhaustive proof or counterexample** — Instead of spot-checking edge
     cases, extract the implicit invariants and formally verify them, fuzz them,
     or surface concrete counterexamples.
3. **The hard invariant.** What must remain strictly true so the aggressive
   push cannot cheat by cutting corners, silently dropping edge cases, or
   breaking callers?
4. **The proof bar.** What objective measurement, test suite, diff stat, or
   counterexample search proves success? Also name the **honest floor**: if the
   full 10x–100x target hits a real physical, algorithmic, or architectural
   wall, what evidence proves the true ceiling so the agent stops with a
   verified win instead of faking it?

### Rewrite

Write the upgraded prompt in a single fenced block the user can copy or run
directly. Keep it punchy, direct, and in the user's voice. It must include:

- The order-of-magnitude target (concrete number or universal scope)
- The starting baseline or source of truth to measure from
- The hard invariant that cannot be violated
- The verification bar (and requirement to prove the true ceiling if the full
  target is impossible)

Stop after the rewrite. Offer in one line to run it now; don't start executing
unless the user says so.

## Autonomy Profile

`afk_local` — prompt budget 0; repair budget 3. A clear request grants bounded work only up to this skill's declared effect level; the profile never upgrades read-only work into a write. Keep working through inspect, act, verify, and bounded repair without asking the user. Before pausing, record phase, assumptions, evidence, attempts, and the smallest resumable next action.

## Evidence Receipt

Report the inspected baseline files, metrics, or history (or label unmeasured
baselines as unverified assumptions), the escalated target, the hard invariant,
the proof bar and honest floor, and note that execution waits for explicit user
confirmation. Keep the receipt concise and in plain user-facing language.

## Guardrails

- Stay strictly read-only: inspect context and rewrite the prompt only; never
  edit files, modify Git state, or execute the upgraded prompt without explicit
  user approval.
- Push the requested axis without bolting on unrelated features or scope creep.
- Never fabricate baseline numbers or benchmarks; mark unavailable baselines as
  unverified.
- Skip escalation when the user needs a routine mechanical edit or a minimal
  conservative patch.

## Source

Adapted from [DannyMac180/skills be-delusional](https://github.com/DannyMac180/skills/blob/ab09f6af925c2105bfbe54fe652f61a933e316e8/be-delusional/SKILL.md) (MIT License, Copyright (c) 2026 Dan McAteer), inspired by [Lauren Tan (@poteto)](https://x.com/poteto/status/2126754224843473374).

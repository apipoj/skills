---
name: triage
description: Classify and verify incoming issues or PRs and prepare a disposition or agent brief. Use when asked what needs attention or to triage an issue; debug to diagnose, code-review for diffs.
disable-model-invocation: true
---

# Triage Incoming Work

## Response Rules

Reply in the user's language.

- **Simplicity** — one idea per sentence; the plain word over the impressive one.
- **Brevity** — answer first, then stop; no preamble, no restating the request, no summarizing what you just wrote.
- **Clarity** — lead with the outcome, then what changed and what it costs; label an unverified claim as unverified.
- **Humanity** — write as a colleague, not a system; familiar technical English over literal translation; no performative enthusiasm, no apology theater, no location stereotypes.
- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

## Domain documents

Follow repository-scoped domain-reading instructions and `docs/agents/domain.md` first.
When no location is configured, follow `GLOSSARY-MAP.md` or `CONTEXT-MAP.md` to the
relevant glossary; otherwise read the existing root `GLOSSARY.md` or `CONTEXT.md`
and relevant ADRs. Keep the project's existing filenames and one canonical glossary.
If both conventions exist without guidance, ask which is authoritative before writing.
The existing SPK `CONTEXT.md` default applies only when no glossary exists.

## Workflow

1. **Resolve the request surface** — read repository instructions, tracker configuration, role mappings, and [UPSTREAM.md](UPSTREAM.md). Verify: the explicit repository or tracker selector resolves the requested identifier to an issue or PR, and discovery includes external PRs only when configured.
2. **Recover the discussion** — read the full body, comments, labels, author, dates, prior triage notes, and attached PR diff. Verify: the evidence ledger lists answered questions and remaining gaps, with exactly one category and one state role or an explicit role-conflict pause.
3. **Check redundancy and rejection** — search code by domain concept and inspect existing `.out-of-scope/` records using the domain documents above. Verify: the ledger identifies the searched concepts and code locations, plus any matching rejection reason without treating prior rejection as a new maintainer decision.
4. **Verify the claim** — reproduce a reported bug or run the relevant PR checks in an authorized isolated checkout before asking for more detail. Verify: the exact command, full output, and exit status establish confirmed behavior, a contradicted claim, or insufficient evidence; checkout setup still requires Git approval.
5. **Recommend a disposition** — propose the category and state with code evidence, respecting maintainer overrides without inventing support for them. Verify: the recommendation maps to the role table below and identifies any unusual transition or single material decision needing maintainer direction.
6. **Resolve only consequential gaps** — use the `asking` and `domain-modeling` disciplines for unresolved behavior or terminology, preserving the project's canonical glossary convention. Verify: the updated triage ledger retains resolved answers and states one actionable question with a recommended default when a decision blocks disposition.
7. **Draft the handoff** — prepare the appropriate brief, needs-info notes, or closure explanation using [AGENT-BRIEF.md](AGENT-BRIEF.md) and [OUT-OF-SCOPE.md](OUT-OF-SCOPE.md). Verify: the draft contains behavioral acceptance criteria or specific missing evidence, explicit scope, and the required AI disclaimer before any tracker publication.
8. **Apply the approved outcome** — execute only the exact labels, comments, assignments, or state changes covered by the approval gate below. Verify: a fresh tracker read in this turn matches the approved payload and leaves exactly one category and one state role, with partial failures reported individually.

## Discovery and roles

For an attention query, return counts and one-line summaries, oldest first, in three
buckets: unlabeled, `needs-triage`, and `needs-info` with reporter activity since the
last notes; tag each item `[issue]` or `[PR]` and let the maintainer select an item.
An explicitly named PR is in scope regardless of author; the external-author filter
applies only to discovery.

Categories are `bug` for broken behavior and `enhancement` for new or improved behavior.
Use the configured label mapping; if absent, report the setup gap rather than invent labels.

| State role | Meaning and disposition |
| --- | --- |
| `needs-triage` | Initial evaluation; normally the first state for unlabeled work. |
| `needs-info` | Record established facts and specific unanswered questions; new reporter answers return it to `needs-triage`. |
| `ready-for-agent` | Attach a durable brief with current and desired behavior, key interfaces, acceptance criteria, and exclusions; for a PR, describe work remaining on its diff. |
| `ready-for-human` | Use the brief structure and explain the human judgment, access, or manual checks needed; for a PR, identify merge readiness without merging it. |
| `wontfix` | Explain why the request is already implemented or rejected; closing remains gated by exact approval. |

Conflicting state roles block further triage actions until the maintainer resolves them.
Flag unusual transitions for direction; an explicit maintainer override skips further
grilling but never skips the exact-payload write approval.
For `ready-for-agent` without a prior requirements discussion, include the brief choice
in the disposition decision rather than posting an assumed contract.

Keep briefs behavioral and durable: describe contracts and interfaces without file paths
or line numbers, and preserve specific verification results separately as evidence.
Every posted issue or comment must start with:

```markdown
> *This was generated by AI during triage.*
```

Only rejected enhancements belong in `.out-of-scope/`, grouped by concept with reason
and prior request links; reuse a matching concept record within authorized local scope.
Already-implemented requests get a code reference, and rejected bugs get an explanation;
neither creates a rejection record.
Reconsidering a rejection requires the maintainer's decision before changing the record.
Prepare glossary or ADR updates only within authorized workspace scope.

## Done when

- Each selected item has one evidence-backed category and state, or a named unresolved decision.
- The disposition records reproduction results, searched code concepts, and applicable prior rejections.
- Briefs have testable acceptance criteria and exclusions; needs-info notes retain answered questions.
- A fresh command in this turn verifies the prepared artifact or reads back approved tracker changes; withheld and partial writes are explicit.

## Recovery

| Failure | Recovery |
| --- | --- |
| Issue carries conflicting state labels | Pause further triage actions and ask the maintainer which state is authoritative before preparing a transition. |
| Tracker label mapping or identifier is ambiguous | Read the configured tracker policy and request the missing mapping or issue/PR identity without guessing labels or changing either item. |
| Bug cannot be reproduced from the report | Record the exact attempted command and environment, recommend `needs-info`, and ask for the smallest missing reproduction input. |
| PR checkout would overwrite unrelated work | Preserve the current checkout and prepare an isolated target with exact Git setup approval before running PR checks. |
| Requested feature already exists | Draft an already-implemented explanation pointing to the observed behavior and omit a rejection knowledge-base entry. |
| A matching prior rejection may no longer apply | Surface its reason and new evidence for one maintainer decision before changing the concept record or closing the request. |
| Tracker batch succeeds only in part | Read back each target, record completed and pending operations, and obtain approval for any revised batch before further writes. |

## Approval for Tracker Writes

Reads (search, list, view an issue or PR) stay free — no approval needed.

Before any tracker or remote write — a label, comment, assignment, or state change — show the exact target and the exact payload, then get a plain affirmative for that exact set. This gate is `confirm`: a click on the approving option or a plain affirmative both count; a question, a change request, an affirmative inside a quote or code block, and any answer given before the payload was shown do not.

A batch approval covers only the exact batch just displayed — adding, removing, or changing any item invalidates it and requires a new approval. The repository or tracker selector must always be explicit, such as `GH_REPO=<owner/repo>` or `--repo <owner/repo>`; never let a CLI infer it.

## Autonomy Profile

`decision_aware` — prompt budget 1; repair budget 3. Inspect facts and prepare the smallest useful draft within this skill's declared effect level; read-only skills stay read-only. Use recommended reversible assumptions and bundle only the one material decision that changes outcome, scope, risk, cost, or success. Before pausing, return the decision ledger, recommended default, evidence, and a resumable next action.

## Evidence Receipt

Report artifacts, verification commands, observed results, risks, and the smallest next action.
Distinguish reporter claims from observed results and include unperformed reproduction or manual checks as gaps.

## Guardrails

- Do not expand scope on your own.
- Do not commit, push, publish, or change external systems without exact approval for the target.
- If evidence is incomplete, report the gap instead of guessing.
- Never invent test results or claim verification without a fresh command in this turn.
- Git setup writes, PR creation, and deployment require exact approval for the current target and payload.

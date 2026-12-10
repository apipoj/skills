---
name: deploy
description: Deploy an approved revision to a named environment with smoke checks and rollback readiness. Use when asked to release to staging or production; use check-release for readiness only.
disable-model-invocation: true
---

# Deployment

## Response Rules

Reply in the user's language.

- **Simplicity** — one idea per sentence; the plain word over the impressive one.
- **Brevity** — answer first, then stop; no preamble, no restating the request, no summarizing what you just wrote.
- **Clarity** — lead with the outcome, then what changed and what it costs; label an unverified claim as unverified.
- **Humanity** — write as a colleague, not a system; familiar technical English over literal translation; no performative enthusiasm, no apology theater, no location stereotypes.
- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

This skill is manual-only. Invocation starts a read-only preflight; it is not approval
to perform a network write.

## Gather Context

- In a git worktree, run `git log -1 --format='%H %s'` and `git branch --show-current`; outside a git repo, report no git context and continue with other smoke/deploy context.
- Verify the working tree is clean (no uncommitted changes).

## Workflow

1. **Resolve immutable target**: Inspect environment, revision, provider/project, deploy command, URL, gates, probes, rollback command, dirty state, and auth without mutation. Verify: `git log -1 --format='%H %s'` and `git branch --show-current` identify available Git context, or missing Git context is explicit.
2. **Prove readiness**: Run required local gates against the resolved revision while requiring a clean working tree. Verify: fresh command output and exit statuses in this turn prove passing gates, or deployment is blocked absent a documented exception in a new request.
3. **Bind deployment intent**: Canonicalize the complete object listed below with stable key ordering. Verify: `intent_digest` is its complete 64-character lowercase SHA-256 hex digest and binds the exact environment and rollback command.
4. **Obtain bound approval**: Show the exact intent and apply the bound-token protocol below. Verify: the consenting message carries a qualifying digest after intent display, or `NEEDS_USER_INPUT` stops execution without delegation.
5. **Revalidate before writing**: Repeat preflight and recompute the full digest immediately before any write. Verify: revision, environment, commands, scope, provider, and dirty state match the approved envelope; any drift requires a new envelope.
6. **Deploy once**: Pass the full approved intent and token to the bounded deployment worker or execute sequentially. Verify: the single deployment attempt targets only the listed revision, provider/project, and environment with actual exit status recorded.
7. **Probe deployed health**: Run the approved health/API smoke probes only after deploy success. Probes are read-only against production (no writes, sign-ups, or payments); time-box each one (about 5 seconds) and stop at the first failure rather than piling more traffic on a broken release. Verify: the single smoke pass records actual results and any failed probe halts the workflow before UI checks.
8. **Check visible behavior**: Run optional approved UI checks only after smoke passes. Use only approved non-destructive flows on production; anything that submits, deletes, or charges belongs on local fixtures or an explicitly authorized staging URL. Verify: the single UI pass records observed behavior at the expected URL without expanding scope.
9. **Verify final state**: Check revision, URL, probes, and rollback readiness against the live target. Verify: fresh output identifies the deployed revision and evidence for each required probe and rollback path.
10. **Prepare separate rollback intent**: If rollback is needed, return a new envelope bound to its command and deployed revision without executing it. Verify: the receipt identifies the halted deployment state and separate approval requirement; no automatic rollback or retry occurred.

## Execution details

### Preflight without mutation

Resolve the exact environment, immutable revision, provider/project, deployment command, expected URL, quality gates, smoke probes, and rollback command. Inspect dirty state and authentication without exposing secrets.

### Verify readiness

Run required local gates. A failing or unknown gate blocks deployment unless the user supplies a documented exception in a new request.

### Build immutable intent

Canonicalize this object with stable key ordering: `operation`, `environment`, `revision`, `provider`, `project`, `commands`, `verification`, and `rollback`. Use its complete 64-character lowercase SHA-256 hex digest as `intent_digest`.

### Request approval

Show the deployment and rollback intent, then ask through the host's structured choice prompt if one is available; otherwise present a numbered list. Label the approving option with the real target and a 12-character digest prefix, such as `Deploy → production (a1b2c3d4e5f6)`. Never label it only `Approve`. This gate is `bound_token`: a plain affirmative is never sufficient. Without a consenting message carrying the digest, return the `NEEDS_USER_INPUT` envelope below and stop. Do not delegate or deploy.

### Resume safely

Repeat preflight, recompute the full 64-character digest, and compare it immediately before any write. Any change to revision, environment, commands, scope, provider, or dirty state invalidates approval and requires a new envelope.

### Execute bounded deployment

Delegate to an available deployment worker or run sequentially in the main conversation. Pass the full approved intent and token. The worker must not ask the user questions or expand scope.

### Verify explicitly

On deploy success, run read-only health/API smoke probes, then optional non-destructive UI checks. Never perform destructive writes against production during verification. A failed smoke test halts the workflow. Finish with one check of revision, URL, probes, and rollback readiness.

### Handle rollback separately

Never auto-rollback. Return a new approval envelope bound to the rollback command and deployed revision.

Budget: one deploy attempt, one smoke pass, one UI pass, and no automatic retries.

## Approval Protocol

```json
{
  "schema": "spk.approval/v1",
  "status": "NEEDS_USER_INPUT",
  "operation": "deploy",
  "approval_mode": "bound_token",
  "intent_digest": "<64 lowercase hex>",
  "approval_token": "spk-approve:<intent_digest>",
  "choices": [{"label": "Deploy → <env> (<12-char digest prefix>)", "approves": true}, {"label": "Cancel", "approves": false}],
  "target": {"environment": "<env>", "revision": "<sha>", "project": "<project>"},
  "commands": ["<exact command and argv>"],
  "verification": ["<gate or probe>"],
  "rollback": "<exact rollback command>",
  "resume_instruction": "Choose the option labeled with the target and digest prefix, or reply with spk-approve:<intent_digest>"
}
```

Match the token anywhere in the consenting message, ignore hex case, strip surrounding backticks and quotes, and accept a prefix of at least 12 hex characters that uniquely matches the current digest. A token or affirmative inside a quote or code block does not count, a question does not count, and any reply given before the deployment intent was shown does not count. Approval is valid only when the recomputed 64-character digest matches freshly inspected state; one approval authorizes one intent and never carries to a retry after any change.

## Done when

- The deployed revision, environment, provider/project, and URL match the approved freshly revalidated intent.
- Fresh commands from this turn prove required gates, smoke results, applicable UI results, and final verifier results; gaps remain explicit.
- The receipt records approval digest, actual commands and timings, artifacts, risks, and rollback readiness.
- At most one deploy attempt, smoke pass, and UI pass occurred; rollback, promotion, and redeployment remain separately gated.

## Recovery

| Failure | Recovery |
| --- | --- |
| Revision or working-tree state is unidentified or dirty | Stop before deployment and report the exact revision/dirty-state gap; do not conceal it or infer a deployable artifact. |
| A required local gate fails or is unknown | Block deployment with its command and output unless the user supplies a documented exception in a new request. |
| The reply is a plain yes or a token for another intent | Keep NEEDS_USER_INPUT and show the current target and digest; do not delegate or deploy. |
| Revision, environment, commands, provider, scope, or dirty state drifts | Discard the approval and build a new envelope from fresh preflight evidence. |
| The deployment attempt fails or its outcome is uncertain | Record the command, exit state, and observed deployment state without an automatic retry; any redeploy needs separate bound approval. |
| A smoke probe fails | Halt before UI checks and return probe output with a new rollback approval envelope when rollback is needed; never roll back automatically. |
| The deployed URL reports an unexpected revision | Record the mismatch and halt the success claim; prepare a separate recovery intent instead of implicitly promoting or redeploying. |

## Autonomy Profile

`boundary_gated` — prompt budget 1; repair budget 2. Prepare and verify the exact boundary intent without mutation, then request one approval for the declared operation. After approval, complete every stage and allowed retry inside the stable envelope without another prompt. Before pausing, persist the approved envelope digest, current phase, evidence, attempts, and rollback or recovery path.

## Evidence Receipt

Return `spk.evidence/v1` with deployment revision/URL, approval digest, commands, verification results, timings, artifacts, risks, and next action.

## Guardrails

- Never deploy from an unidentified revision or hide dirty working-tree state.
- Never pass credentials in prompts, commands, logs, or receipts.
- Approval covers only the listed intent; no inferred extra environment or command.
- Never continue to UI tests after a failed smoke probe.
- Never roll back, promote, or redeploy without a separate bound approval.

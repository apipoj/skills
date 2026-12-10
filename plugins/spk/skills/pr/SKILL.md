---
name: pr
description: Prepare a reviewed diff for a pull request with exact write approval. Use when asked to prepare, open, or update a PR; use task-to-pr to implement a ticket through CI.
disable-model-invocation: true
---

# Pull Request Workflow

## Response Rules

Reply in the user's language.

- **Simplicity** — one idea per sentence; the plain word over the impressive one.
- **Brevity** — answer first, then stop; no preamble, no restating the request, no summarizing what you just wrote.
- **Clarity** — lead with the outcome, then what changed and what it costs; label an unverified claim as unverified.
- **Humanity** — write as a colleague, not a system; familiar technical English over literal translation; no performative enthusiasm, no apology theater, no location stereotypes.
- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

Prepare a GitHub pull request for the current branch or reviewed local changes. Default mode is **prepare-only**: produce the PR body/checklist and safety report without staging, committing, pushing, or creating/updating a PR.

This skill is manual-only. Use it after review passes, or when the user explicitly asks
to prepare or open a pull request.

## PR body

Write this body during prepare-only and again when opening a PR after approval. Skip preambles. Keep prose brief. Use the user's domain language from `CONTEXT.md` when that file exists.

```markdown
## Summary

<diagram, diff-sketch, or tree>

## Evidence

- **Before:** <screenshot/output/failing test run>
  **After:** <screenshot/output/passing test run>

## Merge Danger

**Door:** <one-way or two-way>

<optional: description>

**Blast Radius:** <one-word description>

<optional: potential ramifications of merge>
```

### Summary

Pick the smallest view that makes the key point clear.

- Show logic or an algorithm as pseudocode:

```text
on(save)
  if content is unchanged
    return cached result
  write new content
  return fresh result
```

- Show runtime control flow as a call tree:

```text
submitForm
  createSession
    persistPrompt
    launchAgent
  navigateToSession
```

- Show UI structure as a component tree, including state and module boundaries that matter:

```tsx
<SessionPage>(apps / example / src / routes / session.tsx);
useSessionEvents() < SessionToolbar > <RunSkillButton>(packages / ui);
```

- Show file responsibility or a broad refactor as a shallow file tree:

```text
src/
├── commands/       # parses user actions
├── sessions/       # owns session state
└── transport/      # sends API requests
```

- Show component interaction, control flow, or data flow with Mermaid:

```mermaid
sequenceDiagram
    participant User
    participant UI
    participant Daemon
    User->>UI: choose command
    UI->>Daemon: send expanded prompt
    Daemon-->>UI: stream result
```

- Use `diff` when the point is what changes and the surrounding shape already exists. Match the diff shape to the topic.

For a component change:

```diff
 <SessionPage>
   useSessionEvents()
   <SessionToolbar>
+    <RunSkillButton />
   <SessionTimeline>
+    <SkillResultCard />
```

For a file-layout change:

```diff
 src/
 ├── commands/
+│   └── show-me.ts       # expands the slash command
 ├── sessions/
-└── transport.ts
+└── transport/
+    ├── client.ts
+    └── stream.ts
```

For a call-tree or call-stack change:

```diff
 submitForm
   createSession
     persistPrompt
+    expandSkillMention
     launchAgent
-  navigateToSession
+  navigateToSession
+    subscribeToEvents
```

For a state or control-flow change:

```diff
 on(save)
-  write content
+  if content is unchanged
+    return cached result
+  write new content
+  invalidate cache
```

- Show the whole block when most of it is new, when omitted context would hide ownership or order, or when the user needs a copyable target shape:

```ts
function expandSkill(command: string): string {
  const skillName = command.slice(1);
  return `use the ${skillName} skill`;
}
```

Place each visual next to the short text it supports. Keep only the calls, files, props, states, and boundaries needed to answer the current question. You may use one of these, you may use several, it is unlikely you will use all of them.

### Evidence

Concrete evidence that the change works. Show a before and after.

Screenshots are S-tier when the environment is set up for it and the change is visual.

Execution-based evidence is A-tier. Test results, console output. Show the exact test that now fails and passes, using pseudocode.

### Merge Danger

Describe whether it is a one-way or two-way door. You can walk back through two-way doors, but not one-way doors. A PR that is cheap to roll back is lower risk. Changes that involve destructive actions or hard-to-reverse decisions are one-way doors.

The blast radius is the potential impact or scope of the changes introduced by this PR. Consider all possibilities. Examples are layout shift, breakages for consumers, mobile responsiveness.

## Workflow

1. **Inspect the candidate**: Inspect branch, remote, dirty/untracked paths, outgoing commits, review, gates, and auth in prepare-only mode. Verify: the candidate paths and returned repository match the explicit selector without staging or writing.
2. **Draft the PR**: Produce the conventional title and Summary, Evidence, and Merge Danger body for the reviewed change. Verify: the body shows actual before/after proof and describes reversibility and blast radius.
3. **Enumerate requested effects**: List only requested paths, message, outgoing commits, remote/ref, API operations, title/body digest, and force mode. Verify: the proposed write object contains every effect and prepare-only still performs none.
4. **Prove readiness**: Secret-scan the exact proposed staged diff and run required gates before claiming readiness. Verify: fresh command output and exit statuses in this turn show passing required gates and a clean scan, or status is `BLOCKED`.
5. **Bind the payload**: Canonicalize the complete proposed write object with stable key ordering. Verify: `intent_digest` is the complete 64-character lowercase SHA-256 hex digest of that object.
6. **Obtain exact approval**: Apply the confirm protocol below only after displaying the target, paths, commits, and commands. Verify: a qualifying approving response follows the shown intent or the workflow stops with `NEEDS_USER_INPUT`.
7. **Revalidate the envelope**: Reinspect branch state, paths, outgoing commits, title/body, commands, auth, and digest immediately before writing. Verify: the recomputed intent matches the approved envelope exactly; any drift requires a new approval.
8. **Execute the envelope**: Perform only the approved staging, optional commit, push, and API writes through the bounded worker or sequential execution. After staging and before committing, secret-scan the staged index (`git diff --cached`), because a later `git add` or partial staging can make it differ from the reviewed diff. Before pushing, secret-scan the exact outgoing commits with merge patches included (`git log -p --diff-merges=separate <remote>/<ref>..HEAD`, or from the merge base with the base branch when the ref is new) and confirm they are the approved commits, because commit hooks and earlier commits can add content the index scan never saw, and plain `git log -p` prints no patch for a merge commit. Treat a failed git command, or empty output while outgoing commits exist, as `BLOCKED` rather than a clean scan. Any finding stops with `BLOCKED` before anything leaves the machine. Verify: the staged paths, resulting commit/ref, and PR body match the approved intent.
9. **Read publication state**: Inspect the returned commit, remote ref, PR URL, and CI state. Verify: the URL belongs to the explicitly selected repository and CI results refer to the published head.

## Execution details

### Prepare-only by default

Inspect branch, remote, dirty/untracked files, diff, outgoing commits, review result, gates, and repository authentication. Resolve the exact GitHub repository from the selected remote URL and repository guidance. In a fork, never let a CLI infer the fork parent as the PR target: bind an explicit repository selector such as `GH_REPO=<owner/repo>` or `--repo <owner/repo>` to every GitHub read and write, then verify the returned repository. Produce a conventional title, the PR body template above, exact candidate paths, and safety findings. Do not stage or write locally/remotely in this mode.

### Resolve requested writes

If the user asked to commit, push, open, or update a pull request, enumerate exact paths, commit message, outgoing commits, remote/ref, repository API operations, title/body digest, and force mode.

### Verify

Secret-scan the exact proposed staged diff and run required gates. Missing auth or failed gates produces `BLOCKED`, not a reduced-safety workflow.

### Bind intent

Canonicalize the proposed write object with stable key ordering and use its complete 64-character lowercase SHA-256 hex digest as `intent_digest`.

### Request approval

Show the intent — target, paths, commits, commands — then ask through the host's structured choice prompt if one is available; otherwise present a numbered list. Label the approving option with the real target, such as `Push → origin/feat-x, open PR`; never label it only `Approve`. This gate is `confirm`: a click on that option or a plain affirmative both count. A question, a change request, an affirmative inside a quote or code block, and any answer given before the intent was shown do not. Without approval, return the envelope below and stop. Do not delegate a mutating step.

### Resume and revalidate

Recompute branch state, file list, outgoing commits, title/body, commands, auth, and digest immediately before writing. Any drift invalidates the approval; show the new intent and ask again. One approval authorizes one intent and never carries to the next gate or to a retry after any change.

### Execute exact intent

Delegate to an available PR worker or run sequentially. Pass the approved intent and token. Stage only listed paths, secret-scan the staged index (`git diff --cached`) before committing, commit only if listed, secret-scan the exact outgoing commits including merge patches (`--diff-merges=separate`) and confirm they match the approved list before pushing, push only the approved ref, then perform only listed API writes. After approval, write the same PR body template used in prepare-only.

### Verify outcome

Report commit SHA, remote ref, pull-request URL, and CI state. CI repairs are a new change and require a new approval if they write or push.

## Approval Protocol

```json
{
  "schema": "spk.approval/v1",
  "status": "NEEDS_USER_INPUT",
  "operation": "pull_request_write",
  "approval_mode": "confirm",
  "intent_digest": "<64 lowercase hex>",
  "target": {"remote": "<remote>", "branch": "<branch>", "repository": "<owner/repo>"},
  "paths": ["<reviewed path>"],
  "commits": ["<outgoing or proposed commit>"],
  "commands": ["<exact git/API command and environment + argv, including GH_REPO=<owner/repo>>"],
  "choices": [{"label": "<target-naming approval label>", "approves": true}, {"label": "Cancel", "approves": false}],
  "resume_instruction": "Choose the approving option, or reply with a plain affirmative"
}
```

`intent_digest` stays in the envelope as the drift detector: recompute and compare it before writing, not as something the user has to type.

## Done when

- Prepare-only has a conventional title, complete PR body, exact candidate paths, and safety findings without mutation.
- Required gates and the secret scan have fresh commands, full output, and exit statuses from this turn before readiness is claimed.
- Any requested write has exact approval for the freshly revalidated intent; unapproved effects remain pending.
- After approved execution, observed commit/ref, repository-bound PR URL, and head-specific CI state are reported with deliberately unstaged paths.

## Recovery

| Failure | Recovery |
| --- | --- |
| The fork target differs from the returned repository | Stop before writing and resolve the selected remote and repository guidance; bind the corrected explicit selector to all reads and writes. |
| Authentication is missing or a required gate fails | Return BLOCKED with the failing command and evidence; do not weaken the scan, gate, or approval protocol. |
| Files, outgoing commits, title/body, or commands drift after approval | Invalidate the approval and show the complete updated intent before obtaining a new confirmation. |
| A candidate path contains unrelated user changes | Leave it unstaged and narrow the proposed path set; do not include unrelated content in the PR. |
| CI fails after publication | Report the failing head and check; any repair that writes or pushes needs a new exact approval. |
| A push or API write has an uncertain result | Inspect the actual remote ref and PR before proposing another operation; bind any changed retry intent to new approval. |

## Autonomy Profile

`boundary_gated` — prompt budget 1; repair budget 2. Prepare and verify the exact boundary intent without mutation, then request one approval for the declared operation. After approval, complete every stage and allowed retry inside the stable envelope without another prompt. Before pausing, persist the approved envelope digest, current phase, evidence, attempts, and rollback or recovery path.

## Evidence Receipt

Return `spk.evidence/v1` with mode, approval digest, paths, commit/ref, pull-request URL, commands and gate results, deliberately unstaged files, risks, and next action.

## Guardrails

- Prepare-only never stages, commits, pushes, or calls a write API.
- Never use `git add .`; stage only the approved explicit path list.
- Never force-push unless the bound intent says `--force-with-lease`.
- Never merge, deploy, or modify unrelated files.
- Never expose credentials or include raw private sources.
- Never push from dirty `main` without listing every outgoing commit.

## Credits

PR body template is a selective port of mattpocock/skills `skills/in-progress/pr` at `c55ee46073ed923f86ce59a5eb3b6d895095d1b7` (2026-09-18). That skill credits Dex Horthy and HumanLayer `show-me` (https://github.com/humanlayer/skills/blob/main/plugins/show-me/skills/show-me/SKILL.md). This is not a wholesale merge of upstream `in-progress`. Prepare-only, approval, secret-scan, and dirty-main rules in this file stay in force.

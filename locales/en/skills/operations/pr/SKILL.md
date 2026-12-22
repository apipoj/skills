---
name: pr
description: Open or update a pull request from a reviewed diff, committing on a non-default branch when repository rules allow. Use for an existing reviewed change; task-to-pr implements a ticket.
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

Open or update a GitHub pull request for the current branch or reviewed local changes. A request only to prepare or draft the PR is **prepare-only**: produce the PR body and safety report without staging, committing, pushing, or writing to a PR.

This skill is manual-only. Use it after review passes, or when the user explicitly asks
to prepare or open a pull request.

## Authority

Read the repository's applicable instructions (such as `AGENTS.md`, `CLAUDE.md`, or
`CONTRIBUTING.md`) before you treat them as silent. Unless a rule there forbids the
action, a clear request to open or update a pull request also lets you:

- **Commit** the reviewed change on a non-default branch.
- **Push** that branch. Pushed content counts as published, even after the branch and pull request are deleted.
- **Open or update its pull request**, once the verified head is on the intended remote.

When the user asks to keep the change local, or only to prepare, do none of the three,
including updates to an existing pull request.

Merging, deploying, publishing, force-pushing, writing to the default or a protected
branch, any other remote write, and any destructive or irreversible effect need the
owner's explicit approval for the exact current target and payload, through the
Approval Protocol below, because they change what other people run or rely on. Recheck
the target and payload immediately before the effect; approval for one revision,
environment, or payload does not carry over to another.

## PR body

Write this body during prepare-only and again when opening the PR. Skip preambles. Keep prose brief. Use the user's domain language from `CONTEXT.md` when that file exists.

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

Outcome: the reviewed change sits on one non-default branch of the intended repository with a pull request that shows what changed, its risk, and its proof; prepare-only returns the same body and safety report with nothing written.

1. **Inspect the candidate**: Inspect branch, remote, dirty/untracked paths, outgoing commits, review, gates, auth, and repository instructions. Verify: the candidate paths and the returned repository match the explicit repository selector, with nothing staged yet.
2. **Draft the PR**: Write the conventional title and the Summary, Evidence, and Merge Danger body for the reviewed change. Verify: the body shows actual before/after proof and states reversibility and blast radius.
3. **Prove readiness**: Secret-scan the exact proposed diff and run the required gates before claiming readiness. Verify: fresh output and exit statuses from this turn show passing gates and a clean scan, or the status is `BLOCKED`.
4. **Deliver within Authority**: Commit only the reviewed change, judged by the staged patch rather than the path list and secret-scanned again from the staged index (`git diff --cached`) right before the commit; the exact outgoing commit patches, merges included, contain nothing foreign and no secrets, and the push lands on exactly one non-default branch of the one intended repository and sends no tags. Verify: the pull request opens on that repository, named explicitly, stops before merge, and follows the [Opening a PR](playbooks/opening-a-pr.md) playbook, read before the first commit.
5. **Gate everything else**: Show the Approval Protocol envelope for any effect Authority does not cover, such as a force-push. Verify: the approved intent is recomputed immediately before the write and still matches `intent_digest`.
6. **Read publication state**: Inspect the returned commit, remote ref, PR URL, and CI state. Verify: the URL belongs to the explicitly selected repository and CI results refer to the published head.

## Execution details

Resolve the exact GitHub repository from the selected remote URL and repository guidance. In a fork, never let a CLI infer the fork parent as the PR target: bind an explicit repository selector such as `GH_REPO=<owner/repo>` or `--repo <owner/repo>` to every GitHub read and write, then verify the returned repository.

Missing auth, a failed gate, or a scan finding returns `BLOCKED`, never a reduced-safety path. A failed scan command, or empty output while outgoing commits exist, is `BLOCKED`, not clean. Any finding stops before anything leaves the machine.

CI repair is a new change under the same Authority: rerun the gates and the outgoing-patch scan before pushing again.

## Approval Protocol

Use this envelope only for an effect Authority leaves gated. Show the intent — target, paths, commits, commands — then ask through the host's structured choice prompt if one is available; otherwise present a numbered list. Label the approving option with the real target, such as `Force-push → origin/feat-x`; never label it only `Approve`. This gate is `confirm`: a click on that option or a plain affirmative both count. A question, a change request, an affirmative inside a quote or code block, and any answer given before the intent was shown do not. Without approval, return the envelope and stop. Do not delegate a gated step.

An approved force-push names the destination tip it replaces in `expected_remote_tip` and must fail if the remote tip differs at push time; the playbook has the lease command. Canonicalize the write object with stable key ordering; its complete 64-character lowercase SHA-256 hex digest is `intent_digest`. Recompute it immediately before writing: any drift invalidates the approval, and one approval never carries to the next gate or to a retry after any change.

```json
{
  "schema": "spk.approval/v1",
  "status": "NEEDS_USER_INPUT",
  "operation": "gated_remote_write",
  "approval_mode": "confirm",
  "intent_digest": "<64 lowercase hex>",
  "target": {"remote": "<remote>", "branch": "<branch>", "repository": "<owner/repo>"},
  "expected_remote_tip": "<destination SHA a force-push replaces, or null>",
  "paths": ["<reviewed path>"],
  "commits": ["<outgoing or proposed commit>"],
  "commands": ["<exact git/API command and environment + argv, including GH_REPO=<owner/repo>>"],
  "choices": [{"label": "<target-naming approval label>", "approves": true}, {"label": "Cancel", "approves": false}],
  "resume_instruction": "Choose the approving option, or reply with a plain affirmative"
}
```

## Done when

- Prepare-only has a conventional title, complete PR body, exact candidate paths, and safety findings without mutation.
- Required gates and the secret scan have fresh commands, full output, and exit statuses from this turn before readiness is claimed.
- The commit, pushed branch, and repository-bound PR URL are observed, or the reason each stayed local is reported.
- Every gated effect has exact approval for the freshly revalidated intent; unapproved effects remain pending.

## Recovery

| Failure | Recovery |
| --- | --- |
| The fork target differs from the returned repository | Stop before writing and resolve the selected remote and repository guidance; bind the corrected explicit selector to all reads and writes. |
| Authentication is missing or a required gate fails | Return BLOCKED with the failing command and evidence; do not weaken the scan, gate, or approval protocol. |
| A repository rule forbids agent commits, pushes, or pull requests | Skip that action, keep the work local, and report the rule. |
| A candidate path contains unrelated user changes | Stage only the reviewed hunks; if that is not possible, leave the file unstaged and report it. |
| A push or API write has an uncertain result | Inspect the actual remote ref and PR before another write. |

## Autonomy Profile

`afk_local` — prompt budget 0; repair budget 3. A clear request grants bounded work only up to this skill's declared effect level; the profile never upgrades read-only work into a write. Keep working through inspect, act, verify, and bounded repair without asking the user. Before pausing, record phase, assumptions, evidence, attempts, and the smallest resumable next action.

## Evidence Receipt

Return `spk.evidence/v1` with mode, paths, commit/ref, pull-request URL or why the change stayed local, commands and gate results, deliberately unstaged files, any approval digest, risks, and next action.

## Guardrails

- Prepare-only and keep-local requests never stage, commit, push, or call a write API.
- Never use `git add .`; stage only the reviewed change.
- Never merge, deploy, force-push, or write the default or a protected branch without approval through the envelope; an approved force-push fails if the destination tip moved.
- Never push from dirty `main`; the push goes to one non-default branch.
- Never expose credentials or include raw private sources.

## Credits

PR body template is a selective port of mattpocock/skills `skills/in-progress/pr` at `c55ee46073ed923f86ce59a5eb3b6d895095d1b7` (2026-09-18). That skill credits Dex Horthy and HumanLayer `show-me` (https://github.com/humanlayer/skills/blob/main/plugins/show-me/skills/show-me/SKILL.md). This is not a wholesale merge of upstream `in-progress`. Prepare-only, approval, secret-scan, and dirty-main rules in this file stay in force.

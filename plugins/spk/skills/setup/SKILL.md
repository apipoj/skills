---
name: setup
description: Configure repository tracker, triage labels, domain docs, and artifact routing. Use when setting up engineering skills or changing repo policy; use doctor for installation checks.
disable-model-invocation: true
---
# Setup Apipoj Skills

## Response Rules

Reply in the user's language.

- **Simplicity** — one idea per sentence; the plain word over the impressive one.
- **Brevity** — answer first, then stop; no preamble, no restating the request, no summarizing what you just wrote.
- **Clarity** — lead with the outcome, then what changed and what it costs; label an unverified claim as unverified.
- **Humanity** — write as a colleague, not a system; familiar technical English over literal translation; no performative enthusiasm, no apology theater, no location stereotypes.
- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

When a decision or confirmation is needed, use the host's structured choice prompt if one is available; otherwise present a numbered list. Options must be genuinely distinct with exactly one recommended, every label names the real outcome, and a free-form answer stays possible.

Scaffold the per-repo configuration that the engineering skills assume:

- **Issue tracker** — where issues live (GitHub by default; local markdown is also supported out of the box)
- **Triage labels** — the strings used for the five canonical triage roles
- **Domain docs** — where `CONTEXT.md` and ADRs live, and the consumer rules for reading them
- **Artifact routing** — where local drafts, team records, and external deliverables live,
  plus the promotion and retention rules between them

This is a prompt-driven skill, not a deterministic script. Explore, present what you found, confirm with the user, then write.

## Process

### 1. Explore

Look at the current repo to understand its starting state. Read whatever exists; don't assume:

- `git remote -v` and `.git/config` — is this a GitHub repo? Which one?
- `AGENTS.md` and `CLAUDE.md` at the repo root — does either exist? Is there already an `## Agent skills` section in either?
- `CONTEXT.md` and `CONTEXT-MAP.md` at the repo root
- `docs/adr/` and any `src/*/docs/adr/` directories
- `docs/agents/` — does this skill's prior output already exist, especially `docs/agents/artifacts.md`?
- `.scratch/` — sign that a local-markdown issue tracker convention is already in use
- Is the `triage` skill installed? (a `triage` skill folder alongside this one, or `triage` in your available skills.) This decides whether Section B runs at all.
- Monorepo signals — a `pnpm-workspace.yaml`, a `workspaces` field in `package.json`, or a populated `packages/*` with its own `src/`. Present only in a genuinely large multi-package repo; their absence means single-context, which is almost every repo.

### 2. Present findings and ask

Summarise what's present and what's missing. Then take the sections in order — one section, one answer, then the next.

Lead each section with the recommended answer so the user can accept it in a word. Give a one-line explainer only when the choice genuinely branches; skip the section entirely when exploration already settled it (Section B when `triage` isn't installed, Section C when there's no monorepo).

**Section A — Issue tracker.**

> Explainer: The "issue tracker" is where issues live for this repo. Skills like `to-tickets`, `triage`, `to-spec`, and `check-release` read from and write to it — they need to know whether to call `gh issue create`, write a markdown file under `.scratch/`, or follow some other workflow you describe. Pick the place you actually track work for this repo.

Default posture: these skills were designed for GitHub. If a `git remote` points at GitHub, propose that. If a `git remote` points at GitLab (`gitlab.com` or a self-hosted host), propose GitLab. Otherwise (or if the user prefers), offer:

- **GitHub** — issues live in the repo's GitHub Issues (uses the `gh` CLI)
- **GitLab** — issues live in the repo's GitLab Issues (uses the [`glab`](https://gitlab.com/gitlab-org/cli) CLI)
- **Local markdown** — issues live as files under `.scratch/<feature>/` in this repo (good for solo projects or repos without a remote)
- **Other** (Jira, Linear, etc.) — ask the user to describe the workflow in one paragraph; the skill will record it as freeform prose

Record the choice in `docs/agents/issue-tracker.md`. The GitHub and GitLab templates carry a "PRs as a request surface" flag, defaulted **off** — leave it off and don't raise it; a user who wants external PRs in the triage queue can flip the flag in the file later.

**Section B — Triage label vocabulary.** Skip this section entirely if the `triage` skill isn't installed (exploration told you) — an uninstalled skill needs no labels.

If it is installed, ask exactly one question:

> Do you want to keep the default triage labels? (recommended: **yes**)

The defaults are the five canonical roles, each label string equal to its name: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. On **yes**, write them as-is. Only if the user says no — usually because their tracker already uses other names (e.g. `bug:triage` for `needs-triage`) — collect the overrides so `triage` applies existing labels instead of creating duplicates.

**Section C — Domain docs.** Default to **single-context** — one `CONTEXT.md` + `docs/adr/` at the repo root. This fits almost every repo; write it without asking.

Offer **multi-context** — a root `CONTEXT-MAP.md` pointing to per-context `CONTEXT.md` files — only when exploration found monorepo signals. Then confirm which layout they want.

**Section D — Artifact routing.** Use the split-zone default without another question:

- `ai_context/` is optional local working state. Verify ignore policy before storing private content; no startup hook creates it or changes Git exclusions.
- `CONTEXT.md`, `docs/`, or the configured issue/document system hold canonical records.
- local plans, specs, research, questionnaires, and handoffs start under `ai_context/work/` and are promoted only when policy or an explicit request calls for it.
- Project knowledge goes directly into existing docs, CONTEXT.md, and ADRs. Preserve legacy wiki data without creating or maintaining a parallel copy.

If an existing policy selects different destinations, preserve it and show the material differences instead of replacing it. Leave customer delivery unconfigured when the repo does not reveal a deliberate repo-backed or external document system; do not guess a recipient-facing backend.

### 3. Confirm and edit

Show the user a draft of:

- The `## Agent skills` block to add to whichever of `CLAUDE.md` / `AGENTS.md` is being edited (see step 4 for selection rules)
- The contents of `docs/agents/issue-tracker.md`, `docs/agents/domain.md`, `docs/agents/artifacts.md`, and `docs/agents/triage-labels.md` (the last only when `triage` is installed)

Let them edit before writing.

### 4. Write

**Pick the file to edit:**

- If `CLAUDE.md` exists, edit it.
- Else if `AGENTS.md` exists, edit it.
- If neither exists, ask the user which one to create — don't pick for them.

Never create `AGENTS.md` when `CLAUDE.md` already exists (or vice versa) — always edit the one that's already there.

If an `## Agent skills` block already exists in the chosen file, update its contents in-place rather than appending a duplicate. Don't overwrite user edits to the surrounding sections.

The block:

```markdown
## Agent skills

### Issue tracker

[one-line summary of where issues are tracked]. See `docs/agents/issue-tracker.md`.

### Triage labels

[one-line summary of the label vocabulary]. See `docs/agents/triage-labels.md`.

### Domain docs

[one-line summary of layout — "single-context" or "multi-context"]. See `docs/agents/domain.md`.

### Artifacts

Local drafts stay under `ai_context/`; canonical team artifacts use `docs/` or the configured backend. See `docs/agents/artifacts.md`.
```

Include the `### Triage labels` sub-block, and write `docs/agents/triage-labels.md`, only when `triage` is installed and Section B ran. When it isn't, both are omitted.

Then write the docs files using the seed templates in this skill folder as a starting point:

- [issue-tracker-github.md](./issue-tracker-github.md) — GitHub issue tracker
- [issue-tracker-gitlab.md](./issue-tracker-gitlab.md) — GitLab issue tracker
- [issue-tracker-local.md](./issue-tracker-local.md) — local-markdown issue tracker
- [triage-labels.md](./triage-labels.md) — label mapping (only if `triage` is installed)
- [domain.md](./domain.md) — domain doc consumer rules + layout
- [artifacts.md](./artifacts.md) — artifact routing, promotion, visibility, and retention

For "other" issue trackers, write `docs/agents/issue-tracker.md` from scratch using the user's description.

### 5. Done

After a fresh local read command verifies the written draft, tell the user which engineering skills will now read from these files. Mention that artifact-writing skills read `docs/agents/artifacts.md`, and that the user can edit `docs/agents/*.md` directly later. Re-running this skill is only necessary when they want to change routing policy, switch issue trackers, or restart from scratch.


## Domain documents

Follow repository-scoped domain-reading instructions and `docs/agents/domain.md` first. When no location is configured, follow `GLOSSARY-MAP.md` or `CONTEXT-MAP.md` to the relevant glossary; otherwise read the existing root `GLOSSARY.md` or `CONTEXT.md` and relevant ADRs. Keep the project's existing filenames and one canonical glossary. If both conventions exist without guidance, ask which is authoritative before writing. The existing SPK `CONTEXT.md` default applies only when no glossary exists.

## Workflow

1. **Inspect existing policy** — Read repository instructions, docs/agents/, domain files, tracker conventions, and monorepo signals. Verify: git remote inspection and the inspected paths establish tracker candidates, existing policy, and whether triage is installed.
2. **Resolve the tracker** — Present Section A with a recommendation grounded in the selected remote and collect the actual tracker workflow. Verify: the draft `docs/agents/issue-tracker.md` names the chosen system with PR/MR triage defaulted off.
3. **Resolve triage vocabulary** — Run Section B only when triage is installed, asking its exact default-label question before collecting overrides. Verify: the proposed mapping resolves all five roles to agreed label strings, or both triage outputs are omitted.
4. **Resolve domain layout** — Apply single-context by default and offer multi-context only for an evidenced monorepo while preserving the canonical glossary. Verify: the proposed `docs/agents/domain.md` matches existing domain-reading instructions and any confirmed layout.
5. **Resolve artifact routing** — Apply split-zone defaults while preserving existing policy and leaving unevidenced customer delivery unconfigured. Verify: `docs/agents/artifacts.md` names one canonical destination per artifact and retains promotion, visibility, and retention boundaries.
6. **Confirm the exact draft** — Show the complete Agent skills block and configuration drafts for user edits before writing. Verify: the user has confirmed the displayed payload and selected the instruction filename if neither root file exists.
7. **Write confirmed configuration** — Update the chosen instruction file in place and write only the confirmed docs using the linked seed templates. Verify: the diff contains one Agent skills block, preserves surrounding edits, and includes triage outputs only when Section B ran.
8. **Check consumer links** — Inspect the written configuration before reporting which skills consume it. Verify: a fresh local read command in this turn confirms the selected root file and `docs/agents/*.md` match the confirmed draft.

## Done when

- The confirmed draft matches the written instruction block and docs, verified by a fresh local read command in this turn.
- The selected instruction file has exactly one Agent skills block and unrelated content is preserved.
- Triage output matches installation status; domain and artifact policies preserve existing canonical destinations.
- The receipt identifies configuration consumers, inspected paths, and evidence gaps without implying external setup.

## Recovery

| Failure | Recovery |
| --- | --- |
| Neither root instruction file exists | Ask which of CLAUDE.md or AGENTS.md to create before finalizing the write target; do not choose for the user. |
| An Agent skills block already exists | Update that block in place and compare surrounding sections with the original to preserve user edits. |
| Triage is not installed | Skip Section B and omit both the Triage labels sub-block and docs/agents/triage-labels.md. |
| Both glossary conventions exist without guidance | Ask which is authoritative before writing domain policy; preserve both existing sources until resolved. |
| Existing artifact routing differs from defaults | Keep that policy and show material differences instead of replacing it with split-zone defaults. |
| Private local storage has no verified ignore policy | Keep private content out of ai_context/ until ignore status is verified; do not change Git exclusions implicitly. |

## Autonomy Profile

`decision_aware` — prompt budget 1; repair budget 3. Inspect facts and prepare the smallest useful draft within this skill's declared effect level; read-only skills stay read-only. Use recommended reversible assumptions and bundle only the one material decision that changes outcome, scope, risk, cost, or success. Before pausing, return the decision ledger, recommended default, evidence, and a resumable next action.

## Evidence Receipt

Return `spk.evidence/v1` with inputs, artifacts, verification, risks, and next action.


## Guardrails

- Preserve user scope and unrelated changes.
- Do not commit, push, publish, or mutate external systems without separate exact approval.
- Report missing evidence instead of guessing.

## Upstream Discipline

Read the [pinned setup source](UPSTREAM.md) for extended setup context when needed; current artifact policy, confirmation rules, and authority boundaries take precedence over conflicting upstream guidance.

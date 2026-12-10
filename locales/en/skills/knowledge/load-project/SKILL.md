---
name: load-project
description: Orient agents to a repository by creating concise scoped guidance from verified source structure, commands, conventions, and code-navigation paths.
---

# Repository Priming

## Response Rules

Reply in the user's language.

- **Simplicity** — one idea per sentence; the plain word over the impressive one.
- **Brevity** — answer first, then stop; no preamble, no restating the request, no summarizing what you just wrote.
- **Clarity** — lead with the outcome, then what changed and what it costs; label an unverified claim as unverified.
- **Humanity** — write as a colleague, not a system; familiar technical English over literal translation; no performative enthusiasm, no apology theater, no location stereotypes.
- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

Prime this repository for downstream subagents. Use this before large multi-agent work, onboarding a new repo, or after major folder/architecture changes.

## Domain documents

Follow repository-scoped domain-reading instructions and `docs/agents/domain.md` first.
When no location is configured, follow `GLOSSARY-MAP.md` or `CONTEXT-MAP.md` to the
relevant glossary; otherwise read the existing root `GLOSSARY.md` or `CONTEXT.md`
and relevant ADRs. Keep the project's existing filenames and one canonical glossary.
If both conventions exist without guidance, ask which is authoritative before writing.
The existing SPK `CONTEXT.md` default applies only when no glossary exists.

## Workflow

1. Inspect manifests and source roots, excluding generated, vendor, ignored, private, and
   credential paths.
2. Re-derive repository facts from source; treat existing context prose as an
   unverified hint, and report each correction. [context-files.md](context-files.md)
   has the template, the Corrections format, and why volatile facts stay out of prose.
3. Create or update concise `AGENTS.md` files only at meaningful ownership boundaries.
   Include scoped commands, code-navigation guidance using the host's search tools,
   source paths to search, generated/vendor paths to skip, conventions, guardrails,
   and a staleness note.
4. Keep `CLAUDE.md` as a one-line `@AGENTS.md` pointer when both formats are needed.
5. Create or update a root `.claudeignore` for high-volume generated/vendor paths.
6. Re-read changes and verify that no product source, secrets, or private inputs were
   written.

For very large monorepos, delegate at most three non-overlapping source roots in
parallel. Fall back to a sequential main-thread scan when delegation is unavailable.

Expect: a source map, list of context files created/updated (each carrying `## Scoped Commands` + `## Code Navigation`), a root `.claudeignore`, ignored folders, and verification that no source code or secrets were changed.

## Autonomy Profile

`afk_local` — prompt budget 0; repair budget 3. A clear request grants bounded work only up to this skill's declared effect level; the profile never upgrades read-only work into a write. Keep working through inspect, act, verify, and bounded repair without asking the user. Before pausing, record phase, assumptions, evidence, attempts, and the smallest resumable next action.

## Evidence Receipt

Return `spk.evidence/v1` with scanned roots, context artifacts, corrections to stale
claims, exclusions, verification, risks, and next action.

## Guardrails

- Do not change product source or scan private/generated/vendor paths.
- Preserve human-authored intent while re-verifying factual claims from source.
- Keep guidance scoped, concise, and free of secrets or volatile duplicated facts.

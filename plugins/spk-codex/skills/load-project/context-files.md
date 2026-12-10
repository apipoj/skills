# Context files

Read this when you create or update `AGENTS.md` files for `load-project`.

## What the files are for

An `AGENTS.md` tells the next agent how to work safely in one subtree without re-scanning
the whole repository: what the subtree owns, where to start, which commands apply, and
which boundaries matter. `CLAUDE.md` in the same folder holds only the line `@AGENTS.md`,
because one source of truth cannot drift and every major coding agent reads `AGENTS.md`.

## Ground every claim in code you actually read

Treat an existing `AGENTS.md`, `CLAUDE.md`, README or doc as an unverified hint: it may be
stale. Re-derive each factual or structural claim from the source, the manifests and the
directory tree in this run. When an existing claim and the source disagree, the source wins.
Drop a claim you cannot verify rather than carry it forward. Keep human-written intent
(rationale, design notes, gotchas) while still checking the facts inside it.

Report every correction so stale-doc drift is visible instead of silently overwritten:

- `corrected <topic>: file said "<A>", source shows "<B>"`
- `dropped <claim>: could not verify against source`
- or `Corrections: none — existing claims matched source`

## Keep volatile facts out of prose

Do not bake volatile facts into prose. Never hardcode version numbers, release dates or
counts (skills, agents, commands, files, tests) that a source-of-truth file already owns;
they go stale on the next release and then contradict that file. Name the source instead:
"see `manifest.json` for the version and roster". State durable facts: architecture,
ownership, conventions, commands.

## Where to write

Write context only at meaningful ownership boundaries (a package, an app, a service), not
in every folder. Skip generated, vendor, ignored, private and credential paths
(`.git/`, `node_modules/`, `dist/`, `build/`, `coverage/`, `.venv/`, `vendor/`,
`ai_context/sources/`, `.env*`). If a folder has a substantive `CLAUDE.md` whose content
`AGENTS.md` lacks, move that content into `AGENTS.md` first, then reduce `CLAUDE.md` to the
pointer. Preserve `AGENT.md` and lowercase variants and point them at `AGENTS.md`.

Context files are committed and read by every agent, so never write secrets, credentials,
PII, raw `.env` values or private source excerpts into them. Do not overwrite
human-authored memory or identity sections (personal notes, persona, team agreements); edit
around them, because they record decisions the source cannot show.

Keep each file short and operational, roughly 80 to 150 lines. Fill `## Scoped Commands`
with the commands for that subtree (for example `npm test -- packages/api`), so an agent
editing there runs only what is relevant. End each file with a one-line note to re-run
`/spk:load-project <scope>` after a structural change.

Also create or update a root `.claudeignore` listing the high-volume generated and vendor
paths that add search noise. Search tools already honor `.gitignore`, so list only what
hurts search, not every ignored path.

## Template

Use this shape unless the existing file already has a better structure:

```markdown
# <Folder> Agent Context

## Purpose
<What this subtree owns in 2-4 bullets.>

## Entry Points
- `<path>` — <why it matters>

## Scoped Commands
- Test (this subtree): `<exact scoped command>`
- Build (this subtree): `<exact scoped command if any>`
- Lint/typecheck (this subtree): `<exact scoped command if any>`

## Code Navigation
Use the host's file search and Grep/Glob tools; scope searches to this subtree.
- Hot paths: `<key files/dirs to search first>`
- Generated/vendor paths to skip: `<paths>`

## Conventions
- <Naming, framework, data, routing, or component rules.>

## Guardrails
- <Security/data/auth boundaries.>
- <Files/folders agents should not edit casually, and why.>

## When Editing Here
- <The checks that prove a change here works.>

Re-run the SPK `load-project` skill for this scope after a structural change so this file does not rot.
```

## Done when

- Every written claim was checked against source in this run, and the report carries the
  Corrections list (or says none).
- No product source, secrets, PII, raw env values or private source excerpts were written, and
  human-authored memory or identity sections are unchanged.
- Each `CLAUDE.md` next to an `AGENTS.md` contains only `@AGENTS.md`.
- Each `AGENTS.md` has filled `## Scoped Commands` and `## Code Navigation` sections and the
  staleness note, and a root `.claudeignore` exists.
- If the repository is too large for one pass, the report names the source roots to prime
  first instead of a partial claim of coverage.

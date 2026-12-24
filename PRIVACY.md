# Apipoj Skills Privacy Notice

Effective: 2026-09-14

Apipoj Skills (plugin namespace `spk`) runs inside the user's Claude Code or Codex
environment. SPK operates no hosted backend, analytics service, or telemetry collector.

## Data processing

SPK registers one runtime hook, on Claude Code only: the stop check. It is off until
you turn it on for a repository and name a command. Until then it only looks for its
setting when a turn ends. While it is on, it runs your command on your machine at the
end of a turn that changed something, and gives the end of a failing command's output
to the agent, so that text reaches your model provider like other tool output. Codex
gets no hook. Starting or ending a session does not automatically
create project files, modify Git exclusions, cache WebFetch responses, inject
orientation or ingestion reminders, or launch background reflection.

Invoked skills can read authorized code and documentation and write requested
workflow artifacts. Knowledge workflows use existing project documentation,
`CONTEXT.md`, and ADRs. They do not require a separate wiki or raw-source store.

SPK does not register a local MCP server on installation. Its optional codebase-search
server can be configured separately and runs locally over standard input/output.
It does not persist an index or send search results to an SPK-operated service.
Host permissions and the user's authorization govern network tools and external services.

Legacy utility scripts remain available for compatibility and explicit use.
Manually running a scaffold or cache utility can write local files. Manually
running the reflection utility requires user-local consent bound to the project;
it may send bounded, redacted changes and agent instructions through a trusted
Claude CLI. Project configuration alone cannot grant that consent. The selected
provider's privacy terms apply. No plugin hook invokes these utilities.

## Storage and retention

Existing wiki pages, raw sources, caches, consent records, and Git exclusions from
earlier installations are preserved. Removing hook registrations does not delete
user data or revoke existing manual reflection consent. The uninstall workflow can
remove recognized legacy runtime state while preserving user-owned wiki and sources.

`code-review` keeps a review ledger for each reviewed branch in the repository's own
Git directory (`spk/review-ledger/`): commit hashes, findings with their file paths,
and who declined them. Git does not commit it and SPK does not send it anywhere. It goes away
with the clone, or when you delete that folder.

The stop check keeps its command and timeout per repository, and a failure count per
session, in the plugin's data directory on your machine (`~/.claude/plugins/data/`, folder
`stop-check/` of this plugin). It does not store the command's output. Turning it off
deletes that repository's setting. Counts are deleted when you turn a check on or off,
or after 30 days, and Claude Code deletes the whole directory by default when you
uninstall the plugin.

New document updates follow project conventions and the user's requested scope.
Users should review files before committing or sending them to external services.
SPK does not receive or retain copies of local project files.

## Security

Secret scanners remain available for explicit workflow checks and release gates.
They are not automatically enforced on every tool call. Skill instructions guide
behavior and do not replace host permissions, repository access controls, dedicated
secret scanning, or review of outgoing changes.

## Questions

Report concerns without confidential information through the repository's private
security-reporting channel when available, or its issue tracker:

https://github.com/apipoj/skills/issues

Material changes are recorded in repository history and the changelog.

---
name: wizard
description: Author and statically check a human-run bash wizard. Use when setup, credentials, CI secrets or cutovers need manual dashboard steps; not for work the agent can perform itself.
---
# Wizard

## Response Rules

Reply in the user's language.

- **Simplicity** — one idea per sentence; the plain word over the impressive one.
- **Brevity** — answer first, then stop; no preamble, no restating the request, no summarizing what you just wrote.
- **Clarity** — lead with the outcome, then what changed and what it costs; label an unverified claim as unverified.
- **Humanity** — write as a colleague, not a system; familiar technical English over literal translation; no performative enthusiasm, no apology theater, no location stereotypes.
- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

When a decision or confirmation is needed, use the host's structured choice prompt if one is available; otherwise present a numbered list. Options must be genuinely distinct with exactly one recommended, every label names the real outcome, and a free-form answer stays possible.

A wizard is a bash script that walks a human, step by step, through a manual procedure that is tedious to do by hand and tedious to re-explain to an AI every time. It opens each URL, says exactly what to click and copy, captures the values, writes them where they belong (`.env`, GitHub secrets), confirms at every stage, and shows how many stages are left.

Use it when provisioning infrastructure, setting up credentials or CI secrets, clicking through an unfamiliar third-party dashboard, or running a one-off migration or cutover.

**If the agent can do it itself, it should.** This skill is only for steps where a human is genuinely in the loop.

The delightful UX is already solved by [template.sh](template.sh) — stage-by-stage progress, confirmation gates, cross-platform URL opening (including WSL), hidden secret entry, idempotent `.env` upserts, `gh secret`/`gh variable` writes, and a closing summary. **Your job is only to scope the procedure and author its stages.** The library above the STAGES marker is identical in every wizard; that consistency is the point. Never hand-edit it.

A wizard is ephemeral by default — built for one run, saved to a scratch or `scripts/` path, deleted when the job is done. Commit it only when the user wants a repeatable setup path that should live in the repo.

## Complete script parsing

Keep every authored stage and `finish` inside `run_wizard`. Preserve the final `run_wizard "$@"; exit` line so Bash parses the entire procedure before its first prompt.
The library fails on empty EOF, preserves literal saved values, and creates new `.env` files with mode 0600 while preserving existing modes and symlink targets.

## Workflow

1. **Inventory manual work** — Read existing setup declarations and CI references, or the migration's current and target states, without exposing saved credentials. Verify: every `secrets.*` and `vars.*` reference has a source, destination and secret/public classification, and each migration action has an irreversible/reversible classification.
2. **Confirm the stage contract** — Show the ordered stages and value names to the user for confirmation before authoring. Verify: their confirmed map names each value's origin, `.env` or CI destination, hidden-entry requirement and any stage that produces no value.
3. **Map the human journey** — Describe the URL and exact clicks that produce each value, marking any unverified dashboard instruction as a gap. Verify: every confirmed stage has a concrete route from its starting page to its value or observable action result.
4. **Copy the template** — Copy the sibling [template.sh](template.sh) to the chosen scratch or repository script path without changing the library above the STAGES marker. Verify: the copied library matches the template and its final `run_wizard "$@"; exit` line remains intact.
5. **Author focused stages** — Replace the example inside `run_wizard` with one focused `stage` per confirmed task, keeping `finish` inside that function and setting `TOTAL_STAGES`. Verify: the stage count matches the ordered map and every URL opens before its value prompt without scrolling away instructions needed for that stage.
6. **Trace captured values** — Use `ask_secret` for secrets, `write_env` for persisted environment values, and `set_secret` or `set_var` only for required CI names. Verify: every captured value reaches its mapped destination, secret values never appear in output, and each CI name matches the corresponding `secrets.*` or `vars.*` reference.
7. **Gate consequential stages** — Put `confirm` before every irreversible action and require exact approval for any Git, remote, deployment or destructive effect represented by a stage. Verify: a declined confirmation cannot reach its action, and the human can identify the exact target and payload without printing secret values.
8. **Check the script statically** — Run `bash -n <script>` without executing the wizard, adding `shellcheck <script>` when available. Verify: fresh command output and exit statuses show the actual syntax/lint result, with unavailable tooling reported as NOT_RUN and no claim of successful setup.
9. **Hand off the script** — Set `chmod +x <script>` and tell the user its path and run command, keeping it ephemeral unless they requested a repeatable setup path. Verify: the handoff includes static-check results and remaining manual stages; committing a repeatable script or adding its README link stays within separately approved scope.

## Done when

- The user confirmed the ordered stage-to-value map and each secret uses hidden entry.
- The library is unchanged, all stages and `finish` remain inside `run_wizard`, and `TOTAL_STAGES` matches.
- `bash -n <script>` ran in this turn with exit 0; `shellcheck` has an actual result or an explicit NOT_RUN gap.
- The executable script and run instructions are handed to the human without executing it or claiming provisioning succeeded.

## Recovery

| Failure | Recovery |
| --- | --- |
| The dashboard journey is unknown or no longer matches | Mark the affected stage unverified and obtain current documentation or the user's exact navigation before writing its clicks. |
| A CI value has no known origin or destination | Trace its `secrets.*` or `vars.*` consumer and resolve the missing mapping before authoring its capture stage. |
| Syntax or lint fails | Repair only authored stages using the reported diagnostic and rerun the failing static check without launching the wizard. |
| The copied library differs from the template | Restore the library from the sibling template and reapply only stage edits below the STAGES marker. |
| `shellcheck` is unavailable | Report lint as NOT_RUN and hand off only the syntax and value-flow evidence actually obtained. |
| A stage would reveal a secret or perform an unapproved effect | Remove the value from output, use hidden entry, and withhold the consequential action until exact approval covers its target and payload. |

## Autonomy Profile

`afk_local` — prompt budget 0; repair budget 3. A clear request grants bounded work only up to this skill's declared effect level; the profile never upgrades read-only work into a write. Keep working through inspect, act, verify, and bounded repair without asking the user. Before pausing, record phase, assumptions, evidence, attempts, and the smallest resumable next action.

## Evidence Receipt

Return `spk.evidence/v1` with the stage-to-value map, the script path, the `bash -n` and `shellcheck` results, what was verified statically, risks, and next action.
Read the complete fresh static-check output and exit statuses before claiming script validation; static checks do not prove that a human completed the procedure.

## Guardrails

- Never execute the generated wizard; the human runs it.
- Never echo a captured value into the transcript. If a secret surfaces while authoring, write `<REDACTED>` in its place.
- Never hand-edit the library above the STAGES marker.
- Confirm before every irreversible stage in the generated script.
- Report evidence gaps instead of guessing at a dashboard's current UI.
- Do not commit, push, create a PR, deploy, or perform another Git, remote, or destructive write without separate exact approval for the current target and payload of that effect.

## Upstream Discipline

Read the [pinned upstream source](UPSTREAM.md) for the manual-stage design and helper contract. The response rules, effect boundaries, and approval and evidence requirements above take precedence over upstream instructions that conflict with them.

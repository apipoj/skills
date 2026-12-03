# UI Exceptional States

Mandatory gate for user-facing UI changes: pages, forms, dialogs, drawers, tables, banners, async actions, and user flows. Design, handle, and verify all five states, or state explicitly why a state does not apply. Exercise each applicable state on the real surface, not only through unit seams.

| State | Cover |
| --- | --- |
| Loading | Initial fetch, in-flight submission or action, and partial refresh. Prevent duplicate submits and avoid jarring layout jumps. |
| Empty | No data yet versus an empty search or filter result. Say why it is empty and give the next action; never ship a blank void. |
| Warning | Partial or degraded data, destructive or irreversible confirmation, constraint and validation warnings, and unsaved-change protection. |
| Error | Network or timeout, 4xx/5xx, expired session or permission denial, and inline validation. Show a plain user-facing message; never a raw stack trace or a silent failure. |
| Recovery | Explicit retry or next step, user input preserved across failures, a safe back or fallback path, and idempotent retry where applicable. |

Before reporting completion, give each of the five states its own receipt entry. Mark it verified with the observed check and result, not applicable with a reason, or open if handling or verification is missing. A missing entry or any open state keeps the UI change incomplete, including when a check was skipped by request.

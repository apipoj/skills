---
name: research
description: Investigate external primary sources and save cited findings. Use when asked to research API facts, verify current docs, or compare external evidence; not for answers already in the repo or wiki.
---

# Research from Primary Sources

## Response Rules

Reply in the user's language.

- **Simplicity** — one idea per sentence; the plain word over the impressive one.
- **Brevity** — answer first, then stop; no preamble, no restating the request, no summarizing what you just wrote.
- **Clarity** — lead with the outcome, then what changed and what it costs; label an unverified claim as unverified.
- **Humanity** — write as a colleague, not a system; familiar technical English over literal translation; no performative enthusiasm, no apology theater, no location stereotypes.
- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

## Workflow

1. **Bound the investigation** — Read the request, repository instructions, `docs/agents/artifacts.md` when present, and [UPSTREAM.md](UPSTREAM.md) to state the question, applicable version/date, and required evidence. Verify: the research outline identifies the claims to establish and excludes questions already answered by the repository or wiki.
2. **Delegate the reading** — Give a background research agent the bounded question, primary-source standard, and one canonical draft destination while continuing independent work. Verify: its brief names the question, output path, and citation requirements; if workers are unavailable, record that limitation and perform the same bounded investigation locally.
3. **Trace primary evidence** — Follow each material claim to official documentation, source code, a specification, or a first-party API rather than relying on a search snippet or secondary summary. Verify: the source ledger records the owning source URL, inspected section, applicable version/date, and supported claim.
4. **Resolve evidence conflicts** — Compare conflicting claims against their versions, dates, and stated conditions, separating source facts from inference. Verify: each conflict is either resolved by a directly inspected source or retained as an explicit uncertainty with its effect on the answer.
5. **Write the cited draft** — Save one Markdown document at the Artifact Destination with the answer, claim-level citations, limitations, and any decision the evidence supports. Verify: opening that file shows a source beside every material factual claim and no duplicate research body in the wiki.
6. **Audit the result** — Inspect the finished document and each citation target in this turn before reporting findings, including any delegated work. Verify: a fresh local read command confirms the saved draft and inspected source passages support its claims; inaccessible sources and unrun checks are reported as gaps.

## Artifact Destination

Write the cited draft to `ai_context/work/research/YYYY-MM-DD-research-<slug>.md` by default. Promote it to `docs/research/YYYY-MM-DD-research-<slug>.md` only when the artifact policy or explicit request makes the findings reusable or team-shared. Promotion records the canonical path; the wiki may link to it but must not duplicate the research body.

## Focus

Research a question from primary sources and store findings with citations that can be verified.

## Done when

- The saved draft answers the bounded external question using sources that own the relevant facts.
- Every material factual claim has an inspected citation, with applicability by version/date recorded where relevant.
- Conflicts, unavailable sources, and inferences are labeled; a worker report alone is not treated as verified evidence.
- A fresh local read command run in this turn confirms the canonical artifact and its citations before any completion claim.

## Recovery

| Failure | Recovery |
| --- | --- |
| A result cites a blog or search snippet for a technical fact. | Follow its reference to the official documentation, source, or specification; omit or qualify the claim if no primary support is available. |
| The primary source cannot be opened or network access is unavailable. | Record the inaccessible URL and affected claim, use accessible primary evidence within current authority, and label remaining findings unverified. |
| Two official sources disagree. | Compare version, publication date, and applicability; quote only the necessary distinction and retain the unresolved conflict explicitly. |
| A background agent returns uncited conclusions. | Inspect its artifact and add source support for each retained claim; exclude conclusions whose evidence cannot be established. |
| Reuse is suggested without an artifact policy or explicit promotion request. | Keep the cited draft under `ai_context/work/research/` until policy or an explicit request calls for team-shared findings; link the canonical artifact instead of duplicating its body. |
| The requested answer already lives in the repo or wiki. | Route the local knowledge question to `ask-project` rather than starting an unnecessary external investigation. |

## Autonomy Profile

`afk_local` — prompt budget 0; repair budget 3. A clear request grants bounded work only up to this skill's declared effect level; the profile never upgrades read-only work into a write. Keep working through inspect, act, verify, and bounded repair without asking the user. Before pausing, record phase, assumptions, evidence, attempts, and the smallest resumable next action.

## Evidence Receipt

Report artifacts, verification commands, observed results, risks, and the smallest next action.

Name the command proving the saved draft, run it in this turn, and read its full output before claiming completion; report citation inspection separately from local file checks.

## Guardrails

- Do not expand scope on your own.
- Do not commit, push, publish, or change external systems without exact approval for the target.
- If evidence is incomplete, report the gap instead of guessing.

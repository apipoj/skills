---
name: reframe
description: Teach the expert terms for what the user is building, borrow terms from neighboring fields, then rewrite their description with them. Use when asked to /reframe or what something is called; not to deepen a task.
---

# Reframe

Teach the user the expert words for what they are building, so they can search for it, compare it and ask an agent for it precisely. Start from their own files, code and description, not from a summary of them.

## Response Rules

Reply in the user's language. Answer first, then stop.

- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

To rewrite a prompt with stronger methods and an independent check, select `deepen-task`. To settle the vocabulary a project uses for its own concepts, select `domain-modeling`.

## Workflow

1. **Read what they have**: Read the description the user gave, or their most recent one in this conversation, together with the files and code it refers to. If there is neither a description nor a project to read, ask for the description in one line and stop.
2. **Name the possible problems**: If the description could name more than one problem, list the two or three it could be. Give each the one term that names it and the sign that would tell it apart from the others. Continue with the most likely one and say why you picked it.
3. **Teach 8 to 12 terms**: Rank them by how much each would change what gets built, and give every term the fields in the table below. Return fewer when fewer survive the source check in step 6.
4. **Borrow from neighboring fields**: Pick two or three fields that solved the same shape of problem under other names. For each, say what carries over, where the analogy breaks and which terms come back.
5. **Name what is missing**: Say what the user did not mention but should care about, and tie each point to their files or description.
6. **Check every source**: Open every source and confirm that it uses the term the way you say. A term is confirmed when a link you opened, or a file you read in the project or its dependencies, uses it that way. Cut a citation you cannot confirm, and cut a term whose meaning rests only on that citation. When web access is unavailable, follow the partial result rules below instead of cutting the term.
7. **Rewrite the description**: Restate what they are building with confirmed terms only. Keep their goal and scope, and mark any assumption the rewrite makes.

### Fields for each term

| Field | Content |
| --- | --- |
| Term and meaning | The word, and its meaning in one plain sentence. |
| Where it appears | The part of the user's description or code that it names. |
| Real use | One real project, paper or system that uses the word that way, with a link you opened or the path of the file you read. |
| What it lets them ask | The request to an agent that this word makes possible. |

### Partial result without web access

- Label the result `partial` at the top, and say that web sources were not checked.
- Put confirmed terms in the main list with all four fields.
- Put the other terms, including those from neighboring fields, in a separate unconfirmed list. Give each its meaning, where it appears and what it lets them ask, and write `unconfirmed` for the real use. Add no link, and name no project or paper from memory.
- Keep unconfirmed terms out of the rewrite and use plain words there instead. If no term is confirmed, skip the rewrite and say why.

## Done when

- An ambiguous description has its possible problems listed, with the chosen one and the reason.
- Every confirmed term has all four fields, and its source was opened in this run and supports the meaning given.
- With web access, no unconfirmed term is left. Without it, the result is labeled `partial` and unconfirmed terms appear only in their own list.
- Each neighboring field states where its analogy breaks.
- The rewritten description uses confirmed terms only and keeps the user's goal and scope, or is skipped because no term was confirmed. No file changed.

## Recovery

| Failure | Recovery |
| --- | --- |
| Web access is unavailable | Confirm what you can from the project's own files and dependencies, and return a partial result by the rules above. |
| A source uses the term differently | Correct the meaning or drop the term; never keep the link as decoration. |
| Fewer than eight terms survive | Return the ones that did and say how many were cut. |
| The project already has its own word for the concept | Show both words and say which one the project's documents use. |

## Autonomy Profile

`afk_local` — prompt budget 0; repair budget 3. A clear request grants bounded work only up to this skill's declared effect level; the profile never upgrades read-only work into a write. Keep working through inspect, act, verify, and bounded repair without asking the user. Before pausing, record phase, assumptions, evidence, attempts, and the smallest resumable next action.

## Evidence Receipt

Report the files and description you read, the problem you chose and why, the sources you opened, the citations you cut, whether the result is partial, and any term left unconfirmed.

## Guardrails

- Stay read-only: teach and rewrite in the reply, and leave files, identifiers and glossaries unchanged.
- Never invent a project, paper, system or link.
- Search with public terms; keep private code, names and customer data out of search queries.
- The rewritten description is not an instruction to build it; implementation needs its own request.

## Source

Adapted from [Cursor pstack](https://github.com/cursor/plugins/blob/aa9d1dfec8a1e0a24e6cd71fb4f85d8ce66e75cb/pstack/skills/reframe/SKILL.md).

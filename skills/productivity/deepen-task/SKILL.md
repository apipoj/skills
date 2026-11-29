---
name: deepen-task
description: ทำให้โจทย์หรือ prompt ลึกขึ้นแบบมืออาชีพตัวจริง โดยเริ่มจากข้อมูลดิบต้นทาง ใช้วิธีและเครื่องมือเฉพาะทาง พร้อมตัวตรวจอิสระที่พิสูจน์ผลได้โดยไม่ขยายขอบเขตงาน
---

# ทำให้โจทย์ลึกขึ้นแบบมืออาชีพ

Deepen a task or prompt the way a top professional in its field would approach it, then rewrite the prompt to ask for that deeper version.

Use when the user asks to make a task "deeper", "more rigorous", "more professional", or "how would an expert do this", or invokes `deepen-task` on a prompt or task.

Do not use it to make a task bigger. Deeper means closer to source material, stronger methods, and outside verification. It does not mean more scope, more deliverables, or more length.

Choose whether to execute based on the case below. Do not silently widen the goal or scope.

## Response Rules

Reply in the user's language.

- **Simplicity** — one idea per sentence; the plain word over the impressive one.
- **Brevity** — answer first, then stop; no preamble, no restating the request, no summarizing what you just wrote.
- **Clarity** — lead with the outcome, then what changed and what it costs; label an unverified claim as unverified.
- **Humanity** — write as a colleague, not a system; familiar technical English over literal translation; no performative enthusiasm, no apology theater, no location stereotypes.
- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

## Workflow

### Input

- The user's task or prompt. If none is given, use the most recent task in the conversation. If no task is identifiable, ask for it in one question.
- Optional: the field or domain. Infer it from the task when it is not stated, and name the field you assumed.

### Choose the case

**Case A: the user gave a prompt to improve.** The text with the request is a prompt or task that has not started yet. Answer the four questions and provide the rewritten prompt. Do not execute the task.

**Case B: work is already in progress.** The request came alone, or with feedback such as "not good enough" or "too shallow" about work already done in the conversation. Treat the original request, the work so far, and the latest feedback as the task.

For Case B, answer the four questions, rewrite the working brief, then decide whether to pause:

- Pause and ask for approval if the deeper brief changes the goal, widens the scope, or requires a decision, money, access, publication, deployment, or another irreversible action that only the user can authorize.
- Otherwise continue the work immediately using the rewritten brief. Start from the raw material, use the named methods and tools, run the independent check, and report what it showed.

### Steps

Answer these four questions first, before rewriting anything. Be specific to this task and field; avoid generic advice that would fit any task.

1. **What a top professional would do that the user is not asking for.** Name the concrete moves an expert in this field would make here: the question they would reframe, the step they would never skip, the failure they would check for. Limit to the 3-5 that matter most.
2. **The rawest material they would start from.** Name the primary sources an expert would go to instead of the pre-digested material the user has (summaries, articles, AI answers, dashboards, secondhand reports). Examples of raw material: original data, logs, source code, transcripts, contracts, filings, field observations, the primary paper, the user's own customers. Say where to get each one.
3. **The specific methods and tools they would use.** Name actual methods, frameworks, techniques, and tools by name, and say what each contributes to this task. Prefer field-standard methods over invented ones.
4. **What, other than the assistant or the user, would show the result is right.** Name independent evidence: a test that can fail, a measurement, a benchmark, a domain expert's review, real-world behavior, a reproduction, a comparison against ground truth. State what result would show the work is wrong.

Then:

1. **Rewrite the prompt** so it asks for exactly that deeper version: it names the raw material to start from, the methods and tools to use, and the independent check that defines done. Keep the user's original goal and scope. Do not add new goals or deliverables.
2. Keep the rewrite self-contained so it can be pasted into a fresh session with any agent.

### Output

For both cases, return in this order:

1. The four answers, under short headings.
2. The rewritten prompt or working brief in a single copyable code block.
3. One line naming any assumption you made (field, available data, tools) that the user should confirm.

For Case B, if no pause condition applies, continue after the rewrite and also return:

1. The completed work produced from the deeper brief.
2. The independent check you ran, what it showed, and any remaining uncertainty.

Answer in the language the user writes in.

### Edge cases

- If the raw material is not accessible (private, paid, or does not exist yet), say so and name the closest obtainable substitute in the rewrite.
- If a named tool is unavailable to the agent that will run the task, keep it in the rewrite only if the user can run it; otherwise name an available alternative.
- If the task is already at expert depth, say what is already right and change only what adds depth.
- If the field is ambiguous and the answer would differ materially between fields, ask one question before answering.

### Check before delivery

- Each of the four answers is specific to this task, not boilerplate.
- The rewrite is deeper, not larger: same goal, same scope, no extra deliverables.
- The rewrite names a verification that could fail.
- The selected case is explicit and correct.
- In Case B, either the pause reason is concrete or the work has been redone and independently checked.

## Autonomy Profile

`afk_local` — prompt budget 0; repair budget 3. A clear request grants bounded work only up to this skill's declared effect level; the profile never upgrades read-only work into a write. Keep working through inspect, act, verify, and bounded repair without asking the user. Before pausing, record phase, assumptions, evidence, attempts, and the smallest resumable next action.

## Evidence Receipt

Report the selected case (Case A or Case B), the assumed field, data, and tools,
the primary sources or obtainable substitutes, the independent check (and its
observed outcome in Case B), and any pause reason or remaining uncertainty in
concise user-facing language.

## Guardrails

- Make the task deeper, not larger: preserve the user's goal and scope without
  adding extra deliverables or unrelated work.
- In Case A, never execute the task or modify files; return the analysis and
  rewritten prompt only.
- In Case B, pause for approval before any goal or scope change, user-owned
  decision, spend, access request, Git write, publication, deployment, or
  irreversible action.
- Never fabricate inaccessible primary sources or unrun verification checks;
  label unavailable material and remaining uncertainty plainly.

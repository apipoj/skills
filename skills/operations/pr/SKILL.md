---
name: pr
description: เปิดหรืออัปเดต pull request จากงานที่ตรวจทานแล้ว commit บน branch ที่ไม่ใช่ default และ push เองเมื่อกติกาของ repo ไม่ห้าม ส่วน merge และ remote write อื่นต้องขออนุมัติ
disable-model-invocation: true
---
# pr

Skill นี้เป็น manual-only ใช้เปิดหรืออัปเดต pull request จากงานที่ review แล้ว ถ้าผู้ใช้ขอแค่เตรียมหรือร่าง PR ให้ทำแบบ **prepare-only**: สร้าง PR body และ safety report โดยไม่ stage, commit, push หรือเขียนลง PR

## Authority

อ่าน repository instructions ที่เกี่ยวข้อง (เช่น `AGENTS.md`, `CLAUDE.md` หรือ `CONTRIBUTING.md`)
ก่อนจะถือว่าไม่ได้พูดถึง ถ้าไม่มี rule ห้าม action นั้น คำขอที่ชัดให้เปิดหรืออัปเดต pull request ให้ทำต่อได้

- **Commit** งานที่ review แล้วบน branch ที่ไม่ใช่ default branch
- **Push** branch นั้น ให้ถือว่าสิ่งที่ push แล้วเผยแพร่ไปแล้ว แม้จะลบ branch และ PR ทีหลังก็ตาม
- **เปิดหรืออัปเดต pull request** ของ branch นั้น เมื่อ head ที่ตรวจแล้วอยู่บน remote ที่ตั้งใจแล้ว

ถ้าผู้ใช้ขอให้เก็บไว้ในเครื่อง หรือขอแค่เตรียม ห้ามทำทั้งสามอย่าง รวมถึงอัปเดต pull request ที่มีอยู่แล้ว

ส่วน merge, deploy, publish, force-push, เขียนลง default branch หรือ protected branch, remote write อื่น
และ effect ที่ทำลายข้อมูลหรือย้อนกลับไม่ได้ ต้องได้การอนุมัติจากเจ้าของสำหรับ target และ payload ปัจจุบันนั้นก่อน
ผ่าน Approval Protocol ด้านล่าง เพราะสิ่งเหล่านี้เปลี่ยนสิ่งที่คนอื่นใช้งานหรือพึ่งพาอยู่ ตรวจ target และ payload
ซ้ำทันทีก่อนทำ การอนุมัติ revision, environment หรือ payload หนึ่ง ใช้กับอีกอันไม่ได้

## รวบรวม Context

- ถ้าอยู่ใน git worktree ให้รัน `git status --short --branch --untracked-files=all`
- ถ้าอยู่ใน git worktree ให้รัน `git remote get-url origin` และ `git rev-list --left-right --count HEAD...origin/main`; ถ้า remote/main ไม่มี ให้บันทึกว่าไม่มีข้อมูลเปรียบเทียบ
- ถ้าอยู่ใน git worktree ให้รัน `git log --oneline --decorate -8` และ `git diff --stat`; ถ้าไม่ใช่ git repo ให้รายงานว่า PR context ไม่พร้อมแทนการหยุดด้วย error
- เช็ค `gh auth status`

## PR body

เขียน body นี้ตอน prepare-only และตอนเปิด PR ตัด preamble ทิ้ง ใช้ภาษาโดเมนจาก `CONTEXT.md` ถ้ามี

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

เลือกภาพที่เล็กที่สุดที่ทำให้จุดหลักชัด

- logic หรือ algorithm ใช้ pseudocode:

```text
on(save)
  if content is unchanged
    return cached result
  write new content
  return fresh result
```

- runtime control flow ใช้ call tree:

```text
submitForm
  createSession
    persistPrompt
    launchAgent
  navigateToSession
```

- โครง UI ใช้ component tree รวม state และขอบเขตโมดูลที่สำคัญ:

```tsx
<SessionPage>(apps / example / src / routes / session.tsx);
useSessionEvents() < SessionToolbar > <RunSkillButton>(packages / ui);
```

- ความรับผิดชอบของไฟล์หรือ refactor กว้างใช้ shallow file tree:

```text
src/
├── commands/       # parses user actions
├── sessions/       # owns session state
└── transport/      # sends API requests
```

- interaction, control flow หรือ data flow ใช้ Mermaid:

```mermaid
sequenceDiagram
    participant User
    participant UI
    participant Daemon
    User->>UI: choose command
    UI->>Daemon: send expanded prompt
    Daemon-->>UI: stream result
```

- ใช้ `diff` เมื่อประเด็นคือสิ่งที่เปลี่ยน และโครงรอบข้างมีอยู่แล้ว ให้รูป `diff` ตรงกับหัวข้อ

component:

```diff
 <SessionPage>
   useSessionEvents()
   <SessionToolbar>
+    <RunSkillButton />
   <SessionTimeline>
+    <SkillResultCard />
```

file-layout:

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

call-tree:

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

state หรือ control-flow:

```diff
 on(save)
-  write content
+  if content is unchanged
+    return cached result
+  write new content
+  invalidate cache
```

- โชว์ทั้งบล็อกเมื่อของใหม่เป็นส่วนใหญ่ เมื่อตัดบริบทแล้วซ่อน ownership/ลำดับ หรือเมื่อผู้ใช้ต้องได้รูปที่ copy ได้

```ts
function expandSkill(command: string): string {
  const skillName = command.slice(1);
  return `use the ${skillName} skill`;
}
```

วางภาพไว้ข้างข้อความสั้นที่มันรองรับ เก็บเฉพาะ call, ไฟล์, prop, state และขอบเขตที่ตอบคำถามรอบนี้ ใช้อันเดียวก็ได้ หลายอันก็ได้ ไม่ต้องใช้ครบ

### Evidence

หลักฐานที่จับต้องได้ว่าของใหม่ทำงาน โชว์ before และ after

screenshot เป็น S-tier เมื่อ environment พร้อมและงานเป็นเรื่องภาพ

หลักฐานจากการรันเป็น A-tier เช่นผล test, console output โชว์ test ที่ fail แล้ว pass ด้วย pseudocode

### Merge Danger

บอกว่าเป็น one-way หรือ two-way door เดินกลับสองทางได้ เดินกลับทางเดียวไม่ได้ PR ที่ rollback ถูกมีความเสี่ยงต่ำกว่า งานทำลายของหรือตัดสินใจที่ย้อนยากเป็น one-way door

Blast Radius คือผลกระทบหรือขอบเขตที่ PR นี้อาจแตะ ดูให้ครบ ตัวอย่างเช่น layout shift, พังฝั่ง consumer, mobile responsiveness

## Workflow

1. **ตรวจงาน** ตรวจ branch, remote, dirty/untracked files, diff, outgoing commits, review, gates, auth และ repository instructions ระบุ GitHub repository จาก selected remote URL และคำสั่งของ repo ให้ชัดเจน ใน fork ห้ามปล่อยให้ CLI infer fork parent เป็น PR target ให้ bind explicit repository selector เช่น `GH_REPO=<owner/repo>` หรือ `--repo <owner/repo>` กับทุก GitHub read/write แล้วตรวจ repository ที่ตอบกลับมา
2. **ร่าง PR** สร้าง title และ PR body ตามเทมเพลตด้านบน พร้อม exact paths และ safety findings ถ้าเป็น prepare-only ให้หยุดตรงนี้โดยไม่ write อะไรเลย
3. **Verify** secret-scan diff ที่จะส่งจริงและรัน gates ถ้า auth หาย, gate fail หรือ scan เจอปัญหา ให้ `BLOCKED` ถ้าคำสั่ง scan fail หรือได้ output ว่างทั้งที่มี outgoing commits ก็ถือว่า `BLOCKED` ไม่ใช่ผ่าน
4. **ส่งงานภายใน Authority** commit เฉพาะงานที่ review แล้ว โดยดูจาก staged patch ไม่ใช่แค่รายชื่อ path และ secret-scan staged index (`git diff --cached`) ซ้ำทันทีก่อน commit ก่อน push ทุกครั้ง patch ของ commit ที่จะส่งออกจริง รวม merge commit ต้องไม่มีของคนอื่นและไม่มี secret และ push ต้องลงบน branch ที่ไม่ใช่ default เพียง branch เดียวของ repository ที่ตั้งใจเท่านั้น โดยไม่ส่ง tag pull request ต้องเปิดบน repository นั้นโดยระบุชื่อชัด แล้วหยุดก่อน merge อ่าน playbook [Opening a PR](playbooks/opening-a-pr.md) ก่อน commit ครั้งแรก วิธีทำด้วย Git อยู่ในนั้น
5. **Gate ที่เหลือ** effect ที่ Authority ไม่ครอบคลุม เช่น force-push ให้แสดง envelope ใน Approval Protocol แล้วรออนุมัติ force-push ที่อนุมัติแล้วต้องระบุ tip ปลายทางที่จะถูกแทนใน `expected_remote_tip` และต้อง fail ถ้า tip บน remote ไม่ตรงตอน push คำสั่ง lease อยู่ใน playbook
6. **อ่านผลจริง** รายงาน commit SHA, remote ref, PR URL และ CI state ของ head ที่ push แล้ว การแก้ CI คือการเปลี่ยนแปลงใหม่ภายใต้ Authority เดิม ต้องรัน gates และ scan outgoing patch ใหม่ก่อน push

## Approval Protocol

ใช้ envelope นี้เฉพาะ effect ที่ Authority ยัง gate ไว้ แสดง intent — target, paths, commits, commands — แล้วถามผ่าน structured choice prompt ของ host ถ้ามี ถ้าไม่มีให้ใช้ numbered list ตั้ง label ของตัวเลือกที่อนุมัติด้วย target จริง เช่น `Force-push → origin/feat-x` ห้าม label ว่า `Approve` เฉย ๆ gate นี้เป็น `confirm` กดตัวเลือกนั้นหรือตอบรับธรรมดาก็นับทั้งคู่ แต่คำถาม การขอแก้ คำตอบรับที่อยู่ใน quote หรือ code block และคำตอบที่มาก่อนแสดง intent ไม่นับ ถ้ายังไม่อนุมัติให้คืน envelope และหยุด ห้าม delegate step ที่ต้อง gate

canonicalize write object แบบ stable key ordering แล้วใช้ SHA-256 lowercase hex ครบ 64 ตัวเป็น `intent_digest` คำนวณใหม่ทันทีก่อน write drift ใด ๆ ล้ม approval และหนึ่ง approval ไม่ยกไป gate ถัดไปหรือ retry หลังมีอะไรเปลี่ยน

```json
{
  "schema": "spk.approval/v1",
  "status": "NEEDS_USER_INPUT",
  "operation": "gated_remote_write",
  "approval_mode": "confirm",
  "intent_digest": "<64 lowercase hex>",
  "target": {"remote": "<remote>", "branch": "<branch>", "repository": "<owner/repo>"},
  "expected_remote_tip": "<SHA ปลายทางที่ force-push จะแทน หรือ null>",
  "paths": ["<reviewed path>"],
  "commits": ["<outgoing หรือ proposed commit>"],
  "commands": ["<exact git/API command + environment + argv รวม GH_REPO=<owner/repo>>"],
  "choices": [{"label": "<label ที่ระบุ target จริง>", "approves": true}, {"label": "ยกเลิก", "approves": false}],
  "resume_instruction": "Choose the approving option, or reply with a plain affirmative"
}
```

## Autonomy Profile

`afk_local` — prompt budget 0, repair budget 3 รอบ ทำต่อผ่าน inspect, act, verify และ repair ภายในขอบเขตโดยไม่ถามผู้ใช้ ก่อนหยุดต้องบันทึก phase, assumption, evidence, attempts และ next action ที่ทำต่อได้

## Evidence Receipt

คืน `spk.evidence/v1` ที่มี mode, paths, commit/ref, PR URL หรือเหตุผลที่งานยังอยู่ในเครื่อง, commands/gates, files ที่ตั้งใจไม่ stage, approval digest ถ้ามี, risks และ next action

## Safety Rules

- prepare-only และคำขอให้เก็บไว้ในเครื่อง ห้าม stage, commit, push หรือเรียก write API
- ห้าม merge, deploy, force-push หรือเขียน default/protected branch โดยไม่ได้อนุมัติผ่าน envelope และ force-push ที่อนุมัติแล้วต้อง fail ถ้า tip ปลายทางขยับไปจากที่อนุมัติ
- อย่า push จาก dirty `main` push ไปได้แค่ branch ที่ไม่ใช่ default หนึ่ง branch
- Stage เฉพาะงานที่ review แล้ว อย่า `git add .` เมื่อมี untracked/generated/operator files
- Secret-scan staged diff ก่อน commit และ outgoing patch ก่อน push
- ถ้า GitHub auth ไม่มี ให้เตรียม PR body ไว้ที่เครื่องแล้วรายงาน setup steps

## Credits

เทมเพลต PR body เป็นการ port เฉพาะส่วนจาก mattpocock/skills `skills/in-progress/pr`
ที่ `c55ee46073ed923f86ce59a5eb3b6d895095d1b7` (2026-09-18) skill นั้นเครดิต Dex Horthy
และ HumanLayer `show-me`
(https://github.com/humanlayer/skills/blob/main/plugins/show-me/skills/show-me/SKILL.md)
นี่ไม่ใช่การ merge upstream `in-progress` ทั้งก้อน กติกา prepare-only, approval,
secret-scan และ dirty-main ในไฟล์นี้ยังใช้ตามเดิม

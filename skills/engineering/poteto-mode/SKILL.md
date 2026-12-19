---
name: poteto-mode
description: พัฒนา feature แก้บั๊ก หรือ refactor ด้วย poteto-mode เลือกหลักการตามปัญหาในโค้ด แล้วตรวจการเปลี่ยนแปลงผ่านทางที่ผู้ใช้เรียกจริง
---
# เขียนโค้ดแบบ poteto-mode

นี่คือ default loop สำหรับงาน development เลือกรูปทรงงานครั้งเดียว (Quick patch, Feature, Bug fix
หรือ Refactor) แล้วใช้ workflow ที่เล็กที่สุดแต่ยังพิสูจน์ผลลัพธ์ได้ ถ้าผู้ใช้ขอ strict test-first
โดยตรง หรือจุดเปลี่ยนมีความเสี่ยงสูงจน RED/GREEN ช่วยลดความเสี่ยงจริง ให้ใช้ `tdd`

ถ้าต้องใช้ plan ให้อ่าน `docs/agents/artifacts.md` ก่อน แล้วค้น path ที่ระบุ,
`ai_context/work/plans/`, `docs/plans/` ตามลำดับ อ่าน `ai_context/wiki/plans/` เฉพาะ
legacy compatibility fallback และห้ามถือว่าเป็น canonical

## Select the playbook and principles

For a quick patch, make the smallest justified change and verify the real surface. For a larger task, use the [playbook index](references/playbooks.md) to select the requested outcome and open the matching file. Use the [principle index](references/principles.md) to identify the decision at hand and open the relevant guidance. For stateful work, inspect the data shape, retry boundary and write ownership. Subagents are optional for independent scopes. Investigation, plan, status and pause requests stop at their own requested outcome, and a request for one playbook does not start the next.

For a scoped comment cleanup, select `no-comments`. For reusable proof of a code invariant, select `create-formal-verification-skill`.

## Ticket input

If the user supplies a ticket reference, resolve it through the configured tracker
and state its title and acceptance criteria before implementation. Ask when the
reference is ambiguous.

## Authority

คำขอที่ชัดให้ implement, fix, update, refactor, test หรือ plan-and-implement ถือเป็น bounded
workspace authority ถ้าไม่มี plan file ให้สร้าง internal micro-plan แล้วทำต่อ คำขอแบบ plan-only
หรือสรุปจากการสัมภาษณ์ยังเป็น read-only อ่าน repository instructions ที่เกี่ยวข้อง (เช่น `AGENTS.md`,
`CLAUDE.md` หรือ `CONTRIBUTING.md`) ก่อนจะถือว่าไม่ได้พูดถึง แล้วตัดสินแต่ละ action แยกกัน

- **Commit** บน branch ที่ไม่ใช่ default branch เว้นแต่ repository rule ห้าม agent commit หรือผู้ใช้ขอให้เก็บไว้ในเครื่อง กรณีนั้นให้ปล่อยการเปลี่ยนแปลงไว้โดยไม่ commit
- **Push** branch นั้น เว้นแต่ rule ห้าม agent push หรือผู้ใช้ขอ local อย่างเดียว ให้ถือว่าสิ่งที่ push แล้วเผยแพร่ไปแล้ว ปิด PR และลบ branch ได้ แต่คนอื่นอาจ fetch ไปแล้ว
- **เปิดหรืออัปเดต pull request** ของ branch นั้น เว้นแต่ rule ห้าม agent เปิด PR หรือผู้ใช้ไม่ต้องการ

ส่วน merge, deploy, publish, force-push, เขียนลง default branch หรือ protected branch, remote write อื่น
และ effect ที่ทำลายข้อมูลหรือย้อนกลับไม่ได้ ต้องได้การอนุมัติจากเจ้าของสำหรับ target และ payload ปัจจุบันนั้นก่อน
เว้นแต่ repository instructions ให้สิทธิ์ไว้แล้ว เพราะสิ่งเหล่านี้เปลี่ยนสิ่งที่คนอื่นใช้งานหรือพึ่งพาอยู่ ตรวจ target
และ payload ซ้ำทันทีก่อนทำ การอนุมัติ revision, environment หรือ payload หนึ่ง ใช้กับอีกอันไม่ได้

## Workflow

เป้าหมายคือการเปลี่ยนแปลงทำงานจริงบน real surface (CLI, endpoint, UI หรือ artifact ที่ผู้ใช้เรียกจริง)
พิสูจน์บน build ที่แก้แล้ว และส่งเป็น pull request ที่ review ได้เมื่อ Authority อนุญาต ขั้นที่มีข้อกำหนดจริงคือ

1. **Pin baseline บน real surface** ก่อนแก้: bug ให้ reproduce failure บน surface ที่ถูกรายงาน แล้วพิสูจน์
   root cause; refactor ให้เก็บ input, output และ side effect สาธารณะ แม้ quick refactor ก็ต้องพิสูจน์ว่ายังเหมือนเดิม; feature ให้ระบุ user action
   และผลที่คาดไว้ ถ้างานแตะ user-facing UI ให้ออกแบบ slice ด้วย gate
   [UI Exceptional States](references/ui-exceptional-states.md) ก่อน
2. **แก้หนึ่ง slice ผ่าน owner เดิม**: ทำ smallest justified change ไล่ caller ไปหาโค้ดที่เป็นเจ้าของ decision เลือก reuse หรือลบ
   path ที่ไม่จำเป็นก่อนสร้าง abstraction ใหม่ ถ้า bug มี test seam ที่ถูกและ reliable ให้เก็บ failing
   regression test ก่อน
3. **รัน checks ที่จำเป็น**: ใช้ check map ของ verification skill ในโปรเจกต์ถ้ามี รัน focused checks
   ระหว่างแก้ และเพิ่ม regression, type, lint, build, browser หรือ release gates ตาม blast radius กับ
   repository instructions ถ้างานแตะ user-facing UI ให้รัน gate
   [UI Exceptional States](references/ui-exceptional-states.md) และบันทึกผลทุกสถานะ อัปเดต docs เมื่อ
   public behavior, command, API, data หรือ operation เปลี่ยน
4. **ส่งงานภายใน authority**: ผลที่ต้องได้คือ pull request บน repository และ branch ที่ตั้งใจ ซึ่ง commit
   ใหม่ทั้งหมดเป็นของงานนี้ แตะเฉพาะ path ของงานนี้ และไม่มี secret ให้ stage path ของงานทีละ path
   ห้าม stage ทั้งหมด ก่อน push ให้เทียบ commit และ path ที่จะส่งออกจริงกับ remote branch (หรือ base branch
   ถ้าเป็น branch ใหม่) เพราะ commit เก่าในเครื่องหรือ commit hook อาจเพิ่มสิ่งที่ staged diff ไม่เคยแสดง
   ถ้าเจอสิ่งที่ไม่ใช่ของงานนี้ให้หยุด push ไป branch ที่ไม่ใช่ default และไม่ protected ด้วย remote และ
   destination ref ที่ระบุชัดหนึ่งตัว (`git push <remote> HEAD:refs/heads/<branch>`) ห้ามใช้ `git push`
   เปล่าที่ไปตาม upstream หรือ push-URL config ระบุ repository ชัดในทุก hosting write
   (`--repo <owner/repo>`) ตรวจ base repository และ head branch ก่อนสร้าง pull request และตรวจจาก URL
   ที่ได้หลังสร้าง แล้วหยุดก่อน merge

ยกระดับเมื่อหลักฐานและความเสี่ยงสมควรเท่านั้น งาน cross-boundary, security, concurrency, migration,
architecture ที่ยังเห็นต่าง หรือ diff ใหญ่ อาจต้องใช้ `plan`, `codebase-design`, strict `tdd` หรือ
independent verifier ถ้าผู้ใช้ขอวิธีตรวจที่ใช้ซ้ำได้และยังไม่มี ให้ใช้ `create-verification-skill`

## Done when

- รัน public action หรือ artifact ที่ขอบน build ที่แก้แล้วใน turn นี้
- checks ที่จำเป็นมีคำสั่ง ผลลัพธ์ และ exit status ล่าสุด ส่วนที่ไม่ได้รันระบุชื่อไว้
- diff อยู่ใน scope รักษา unrelated changes, `git diff --check` ผ่าน และ docs ตรงกับพฤติกรรมจริง
- งาน user-facing UI มี receipt ของ [UI Exceptional States](references/ui-exceptional-states.md) ครบห้าสถานะ
  ไม่มีสถานะเปิดค้าง และมี screenshot จริงของทุกหน้าจอที่แก้ ถ่ายจาก build ที่รันอยู่ใน turn นี้
  คำบรรยาย mock หรือ test log ไม่นับเป็นหลักฐาน ถ้าเปิด browser ไม่ได้ให้ระบุเป็น gap
- งาน commit อยู่บน branch ที่ไม่ใช่ default branch และ pull request เปิดแล้ว หรือ receipt บอกว่า
  repository rule, remote ที่ไม่มี หรือคำขอของผู้ใช้ข้อไหนทำให้ต้องเก็บไว้ในเครื่อง

## Recovery

| ปัญหา | วิธีแก้ |
| --- | --- |
| fix สองครั้งพังที่ check เดียวกัน | ทดสอบ assumption ที่ทั้งสองใช้ร่วมกันก่อนแก้รอบต่อไป |
| bug ไม่มี regression seam ที่ reliable | เก็บคำสั่ง runtime ที่พังและ output เดิมไว้เป็น RED evidence พิสูจน์ root cause แล้วรันคำสั่งเดิมนั้นบน build ที่แก้แล้ว |
| tool หรือ dependency ที่ต้องใช้ตรวจหายไป | บันทึกคำสั่งนั้นเป็น NOT_RUN ระบุขั้น setup ที่เล็กที่สุด และยังไม่อ้างว่าส่วนนั้นเสร็จ |
| commit หรือ path ที่จะส่งออกมีงานที่ไม่ใช่ของงานนี้ | ไม่ push รายงาน commit หรือ path ส่วนเกินแล้วปล่อยให้เจ้าของตัดสิน |
| push หรือเปิด PR ไม่ได้ | เก็บ branch กับ commit ไว้ในเครื่อง รายงาน error จริง และระบุ push หรือ PR เป็น next action |

## Autonomy Profile

`afk_local` — ทำงานต่อเองได้ถึง effect level ที่ skill นี้ประกาศเท่านั้น และห้ามยกระดับ read-only เป็น write; prompt budget 0, repair budget 3 รอบ ก่อนหยุดต้องบันทึก phase, assumption, evidence, attempts และ next action ที่ทำต่อได้

## Evidence Receipt

รายงาน outcome ด้วยภาษาที่ผู้ใช้อ่านเข้าใจ ใส่เฉพาะ artifact ที่เปลี่ยน, verification ที่เกี่ยวข้อง,
branch, commit และ URL ของ pull request เมื่อมี, risk ที่สำคัญ และสิ่งที่เหลือให้เจ้าของตัดสิน เช่น merge
หรือ deploy ห้ามบังคับให้ผู้ใช้อ่าน internal format

## ข้อควรระวัง

- อยู่ใน scope ที่ขอและรักษา unrelated user changes
- Decline review findings outside the assigned unit, list them as follow-ups in the report, and keep the production diff to the smallest complete change.
- เก็บ temporary และ scratch files ไว้ใน workspace ของตัวเอง และลบทิ้งเมื่อจบงาน
- ห้ามข้าม failing gate ที่จำเป็น แต่งผล test หรือบอกว่างานเสร็จทั้งที่ยังไม่ได้ตรวจ
- ห้าม publish secret หรือสิ่งที่งานนี้ไม่ได้ทำ

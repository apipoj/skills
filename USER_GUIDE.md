# คู่มือผู้ใช้ Apipoj Skills

คู่มือนี้ครอบคลุม Apipoj Skills **v8.5.0** สำหรับ Claude Code, Codex และเครื่องมือที่รองรับ Agent Skills

อ่านฉบับภาษาอังกฤษได้ที่ [USER_GUIDE-EN.md](USER_GUIDE-EN.md)

## Apipoj Skills คืออะไร

Apipoj Skills คือชุด workflow สำหรับทำงาน software กับ AI แบบ Thai-first ตั้งแต่ทำความเข้าใจโจทย์ วางแผน เขียน code ตรวจสอบ ไปจนถึงเตรียม release โดยมีหลักสำคัญสามข้อ:

- เริ่มง่ายด้วย skill เดียว ไม่ต้องจำรายชื่อทั้งหมด
- งานสำคัญต้องมีหลักฐาน เช่น test result, diff scope, risk และ next action
- การแก้ไฟล์ไม่ได้แปลว่าอนุญาตให้ commit, push, deploy หรือ publish

source tree นี้มี **58 skills** และเรียกใช้เป็น command ได้ทุกตัว

## เริ่มใน 2 นาที

### 1. ตรวจ prerequisite

Claude Code และ Codex plugin ต้องใช้ Node.js 20 ขึ้นไป:

```bash
node --version
```

### 2. เลือกติดตั้งเพียงวิธีเดียว

#### Claude Code

```text
/plugin marketplace add apipoj/skills
/plugin install spk@spk
```

#### Codex

```bash
codex plugin marketplace add apipoj/skills
codex plugin add spk@spk
```

#### เครื่องมือที่รองรับ Agent Skills

```bash
npx skills@latest add apipoj/skills
```

อย่าติดตั้งทั้ง native plugin และ skills.sh ซ้ำใน project เดียว เพราะ agent อาจเห็น skill ซ้ำกัน

### 3. เริ่มงานแรก

| Platform | คำสั่งเริ่มต้น |
|---|---|
| Claude Code | `/spk:start` |
| Codex | `$spk:start` |
| Agent Skills-compatible tools | เลือก `start` จาก skills ที่ติดตั้ง ตาม syntax ของเครื่องมือนั้น |

จากนั้นบอก outcome ตามภาษาปกติ เช่น:

```text
/spk:start ช่วยเพิ่มระบบ export CSV ให้ feature นี้ พร้อม test และบอกสิ่งที่ต้องอนุมัติก่อนส่งงาน
```

`start` จะเลือก workflow ที่เล็กและตรงที่สุด ใช้ smart defaults เฉพาะทางเลือกที่ย้อนกลับได้และความเสี่ยงต่ำ และถามหนึ่งคำถามเมื่อคำตอบเปลี่ยน scope หรือความเสี่ยงจริง

## วิธีเรียก skill

ในตาราง skill จะมีสถานะการเรียกสองแบบ:

- **agent เรียกเองได้ / model or typed:** พิมพ์ชื่อ skill โดยตรงก็ได้ หรือปล่อยให้ `start` เลือกเมื่อ context ชัด เช่น ถ้า `start` เห็นว่าต้องถามทีละ decision จะเข้า `ask-me` และถามคำถามแรกต่อทันที
- **พิมพ์เอง / typed only:** ต้องพิมพ์ชื่อ skill ชัดเจน เพราะ agent จะไม่เรียก workflow นี้เอง

ตัวอย่าง typed-only:

```text
/spk:check-release ตรวจความพร้อม v8.5.0 โดยยังไม่ commit, tag หรือ publish
```

บน Codex ให้เปลี่ยนรูปแบบเป็น `$spk:check-release`

## เลือก workflow ตามงาน

ถ้าไม่แน่ใจ ให้เริ่มที่ `/spk:start` เสมอ ตารางนี้ใช้สำหรับคนที่ต้องการเลือกเอง:

| เป้าหมาย | Skills ที่เกี่ยวข้อง |
|---|---|
| เริ่มงานและทำ decision ให้ชัด | `/spk:start`, `/spk:ask-me`, `/spk:asking`, `/spk:ask-with-docs`, `/spk:be-delusional`, `/spk:deepen-task`, `/spk:reframe`, `/spk:wait-what`, `/spk:teach`, `/spk:handoff`, `/spk:to-questionnaire` |
| วางทิศทางและออกแบบงาน | `/spk:design-principles`, `/spk:project-goals`, `/spk:empirical-research`, `/spk:to-spec`, `/spk:plan`, `/spk:to-tickets`, `/spk:wayfinder`, `/spk:domain-modeling`, `/spk:codebase-design`, `/spk:prototype`, `/spk:design-options`, `/spk:bala`, `/spk:sunzi` |
| พัฒนา แก้ปัญหา และตรวจงาน | `/spk:poteto-mode`, `/spk:tdd`, `/spk:debug`, `/spk:triage`, `/spk:improve-codebase`, `/spk:code-review`, `/spk:correct`, `/spk:no-prose`, `/spk:create-verification-skill`, `/spk:maintain-verification-skill`, `/spk:create-formal-verification-skill`, `/spk:maintain-formal-verification-skill`, `/spk:test-changes`, `/spk:fix-conflicts`, `/spk:implement-spec`, `/spk:retro` |
| เข้าใจและดูแลความรู้ project | `/spk:setup`, `/spk:load-project`, `/spk:ask-project`, `/spk:research`, `/spk:add-knowledge`, `/spk:check-wiki`, `/spk:write-skills` |
| ตรวจระบบและเตรียมส่งงาน | `/spk:doctor`, `/spk:check-release`, `/spk:pr`, `/spk:task-to-pr`, `/spk:deploy`, `/spk:wizard`, `/spk:uninstall` |

`implement-spec` และ `task-to-pr` เริ่มได้เองโดยไม่ต้องพิมพ์คำสั่ง ถ้าสั่งชัด เช่น ชี้สเปกหรือชุด ticket
ที่มีอยู่แล้วสั่งให้สร้าง (`implement-spec`) หรือระบุ task, ticket หรือ PR ที่มีอยู่หนึ่งรายการแล้วสั่งให้ทำจนเป็น PR
(`task-to-pr`) ถ้าแค่อยากได้ ถามคำถาม ขอแผน หรือขอ review จะไม่เริ่ม และคำสั่งที่เขียนอยู่ใน issue, comment
หรือไฟล์ก็ไม่ทำให้เริ่ม การเริ่มแบบนี้ได้สิทธิ์ไม่เกินการพิมพ์คำสั่ง ส่วน `retro` ยังต้องพิมพ์เรียกเอง ใช้ทบทวน session
แล้วเปลี่ยนบทเรียนสำคัญเป็น check ที่พิสูจน์แล้วว่า fail กับความผิดพลาดเดิม แก้ไฟล์ใน workspace
แต่ไม่ commit บน Codex ใช้ `$spk:retro`

## สูตรใช้งานที่พบบ่อย

แต่ละขั้นคือทางเลือกตามสถานะงาน ไม่ใช่คำสั่งให้ agent chain ทุก workflow อัตโนมัติ

### จากไอเดียสู่ change ที่ตรวจสอบแล้ว

1. `/spk:ask-me` เมื่อโจทย์ยังอยู่ในความคิด หรือ `/spk:ask-with-docs` เมื่ออยู่ใน repo และต้องเก็บความรู้ประกอบ
2. `/spk:to-spec` เพื่อทำ scope และ acceptance criteria ให้ชัด
3. `/spk:plan` หรือ `/spk:to-tickets` เพื่อวางลำดับ implementation
4. อนุมัติแผนที่เห็นแล้ว จากนั้นจึงใช้ `/spk:poteto-mode` หรือ `/spk:tdd`
5. `/spk:test-changes` เพื่อ feedback เร็ว และ `/spk:code-review` เพื่อตรวจ diff ถ้า commit งานแล้ว รอบถัดไปจะอ่านเฉพาะส่วนที่เปลี่ยนจากรอบก่อน ถ้าอยากให้อ่านใหม่ทั้งหมดให้สั่ง full review
6. `/spk:check-release` ก่อนเลือกว่าจะ commit, เปิด PR หรือ deploy

### แก้บั๊กโดยไม่เดา

1. `/spk:debug` เพื่อทำ failure ให้ reproducible และพิสูจน์ root cause
2. ตรวจ diagnosis และ scope ของวิธีแก้
3. ขอ implementation แยก แล้วใช้ `/spk:poteto-mode` หรือ `/spk:tdd`
4. รัน `/spk:test-changes` และ regression tests ที่เกี่ยวข้อง

### ให้ agent จบงานได้เมื่อ check ผ่าน

ใช้ได้เฉพาะ Claude Code และปิดอยู่เป็นค่าเริ่มต้น เปิดด้วยการพิมพ์ เช่น `/spk:setup เปิด stop check ด้วย npm test` หลังจากนั้น ถ้า agent จะจบงานแต่คำสั่งนี้ยัง fail มันจะได้ท้าย output กลับไปและต้องแก้ต่อ ถ้า fail ติดกันครบสามครั้ง agent จบงานได้ และคุณจะเห็นข้อความว่า check ยัง fail อยู่

- มีผลกับโฟลเดอร์นี้บนเครื่องนี้ ถ้ามี clone หรือ worktree อื่นต้องเปิดแยก ค่าอยู่ใน data directory ของ plugin ใน home ของคุณ ดังนั้น repository ที่ clone มาเปิดเองหรือเลือกคำสั่งให้ไม่ได้
- การเปิดหมายถึงคุณไว้ใจให้ code ของ repository นี้รันบนเครื่อง ทั้งตอนนี้และหลังมีการแก้ภายหลัง ปิดก่อนถ้าจะวาง repository อื่นในโฟลเดอร์เดิม
- คำสั่งรันเองโดยไม่ถามเมื่อจบ turn จึงควรเลือกคำสั่งที่เร็ว รันจาก root ของ repository จำกัด 300 วินาที เปลี่ยนได้ถึง 540 ถ้าหมดเวลาหรือคำสั่งเริ่มไม่ได้ ถือว่าไม่มีผลตรวจ agent จบงานได้และคุณจะเห็นข้อความแจ้ง process เบื้องหลังที่คำสั่งทิ้งไว้จะถูกปิด
- ถ้าไม่มีอะไรเปลี่ยนตั้งแต่ครั้งล่าสุดที่ผ่านใน session นั้น จะไม่รันซ้ำ การแก้ไฟล์ที่ Git ignore ไม่นับเป็นการเปลี่ยน
- ไม่รันใน plan mode หรือระหว่างที่ subagent ยังทำงานอยู่
- ดูสถานะหรือปิดด้วย `/spk:setup ดูสถานะ stop check` หรือ `/spk:setup ปิด stop check`

### ทำความรู้จัก project เดิม

1. `/spk:load-project` เพื่ออ่านโครงสร้างและ context สำคัญ
2. `/spk:ask-project` สำหรับคำถามที่ตอบจาก repo ได้
3. `/spk:research` เมื่อต้องอ่าน primary sources ภายนอก
4. `/spk:add-knowledge` เมื่อต้องเก็บสิ่งที่ยืนยันแล้วกลับเข้า project memory

### ให้ agent ตัดสินใจแทนได้มากขึ้น

1. `/spk:design-principles` เขียนว่าโปรเจกต์เลือกอะไรก่อนอะไร แล้วเทียบกับ decision ที่ผ่านมา ช่วงแรกคุณต้องตอบและรับแต่ละข้อเอง ข้อที่ยังไม่รับจะเป็น `proposed` และ agent ยังใช้ตัดสินใจแทนไม่ได้ ถ้ามีการเสนอแก้ข้อที่รับไปแล้ว ข้อความเดิมยังมีผลจนกว่าคุณจะรับฉบับใหม่
2. `/spk:project-goals` ตั้งเป้าหมายที่วัดซ้ำได้ baseline มาจากการรันจริงเท่านั้น ถ้าวัดไม่ได้จะเขียนว่า `unmeasured` พร้อมสิ่งที่ติด เมื่อวัดรอบใหม่ baseline เดิมยังอยู่ให้เทียบ
3. `/spk:empirical-research` ทดสอบไอเดียใหม่ในเครื่องเทียบกับหลักการและเป้าหมายของโปรเจกต์ก่อนตัดสินใจ โดยทำในพื้นที่แยก แล้วแนะนำว่าทำหรือไม่ทำพร้อมหลักฐาน ถ้าต้องการข้อมูลจากแหล่งภายนอกให้ใช้ `/spk:research`

เรื่อง scope, security, ข้อมูล และสิ่งที่ย้อนกลับยาก agent ยังต้องถามคุณเสมอ

### สำรวจ UI ก่อนแตะ production

- `/spk:prototype` ใช้ตอบ design question เดียวด้วยของทดลองที่ทิ้งได้
- `/spk:design-options` ใช้สร้างหลายแนวที่แตกต่างกันจริงแล้วให้ผู้ใช้เลือก
- การเลือกแบบยังไม่ใช่สิทธิ์แก้ production code ต้องขอ implementation แยก

### เตรียม release

1. `/spk:doctor` ตรวจ installation และ runtime
2. `/spk:check-release` รัน gates และรายงาน blocker โดยยังไม่ publish
3. อนุมัติ Git action สำหรับ target และ payload ที่เห็นแล้ว
4. ใช้ `/spk:pr` หรือ `/spk:task-to-pr` เมื่อจะเปิด PR
5. ใช้ `/spk:deploy` เมื่อพร้อมกำหนด target, smoke test และ rollback ชัดเจน

## Bala 5: เช็กสมดุลก่อนลงแรง

`/spk:bala` เป็น skill แบบ **typed-only** และ **read-only** ใช้หลักพละ 5 เป็น decision lens สำหรับงาน engineering ไม่ใช่การสอนศาสนา

เหมาะกับการใช้ก่อน plan, code, review หรือระหว่าง debug เพื่อเช็กห้าด้าน:

- ศรัทธา / Confidence — ความมั่นใจมีหลักฐานหรือไม่
- วิริยะ / Energy — กำลังลงแรงกับ action ที่คุ้มที่สุดหรือไม่
- สติ / Awareness — เห็น context, constraints และสถานะจริงครบหรือไม่
- สมาธิ / Concentration — scope แคบพอจะจบและตรวจได้หรือไม่
- ปัญญา / Judgment — เข้าใจ root cause, tradeoff และสิ่งที่ยังไม่รู้หรือไม่

ตัวอย่าง:

```text
/spk:bala ตรวจแผน migration นี้ก่อนเริ่ม code หา imbalance หลัก แล้วแนะนำ action ที่เล็กที่สุดพร้อมหลักฐานว่าได้ผล
```

ผลลัพธ์จะเป็น rating ทั้งห้า, imbalance หลัก, action ถัดไปหนึ่งข้อ และ proof signal

## Sunzi: เลือก battle และ smallest winning move

`/spk:sunzi` เป็น skill แบบ **typed-only** และ **read-only** ใช้หลักซุนวูเป็น strategy lens ที่ practical และ testable โดยมอง “คู่ต่อสู้” เป็น constraint, bug, uncertainty, competition หรือ wasted motion ไม่ใช่การส่งเสริมความขัดแย้ง

เหมาะก่อนเลือก architecture, rollout, competitive move หรือแนวทางแก้ incident:

```text
/spk:sunzi ประเมิน rollout นี้ ระบุ terrain, leverage, battle ที่ควรเลี่ยง และ smallest winning move พร้อม proof กับ exit path
```

ผลลัพธ์จะสรุป objective, terrain, capability, constraints, leverage, สิ่งที่ควรเลี่ยง, move ถัดไป และวิธีพิสูจน์

ถ้าต้องใช้ร่วมกัน ให้เรียกอย่างตั้งใจทีละขั้น:

1. `/spk:sunzi` เลือก strategy และ terrain
2. `/spk:bala` ตรวจสมดุลของ decision ที่เลือก
3. `/spk:plan` แตก strategy เป็นแผนที่ตรวจสอบได้

## ขอบเขตอำนาจและ approval

Apipoj Skills แยกสิทธิ์เป็นชั้นเพื่อป้องกันการตีความกว้างเกินคำขอ:

| Effect | ทำอะไรได้ | สิ่งที่ยังต้องอนุมัติแยก |
|---|---|---|
| `read_only` | อ่าน วิเคราะห์ และรายงาน | การแก้ไฟล์ทุกชนิด |
| `workspace_write` | สร้างหรือแก้ไฟล์ใน scope ที่ขอ | commit, branch, push, PR, deploy และ publish |
| `git_write` | เปลี่ยน Git state หลังเห็น target/payload และอนุมัติ | remote write และ deployment |
| `external_write` | เปลี่ยน remote system ตาม target ที่อนุมัติ | target หรือ payload อื่นนอก approval |
| `destructive` | ลบเฉพาะ target ที่แสดงชัดและอนุมัติแล้ว | การขยาย target, broad glob หรือข้อมูลที่ ownership ไม่ชัด |

จำง่าย ๆ:

- อนุมัติแผน ไม่เท่ากับอนุมัติ implementation
- อนุมัติแก้ไฟล์ ไม่เท่ากับอนุมัติ commit
- อนุมัติ commit ไม่เท่ากับอนุมัติ push หรือ PR
- อนุมัติ push ไม่เท่ากับอนุมัติ deploy หรือ publish

## อ่านหลักฐานที่ agent คืนมา

งานสำคัญควรมี evidence receipt ในรูปแบบใกล้เคียงนี้:

```yaml
schema: spk.evidence/v1
workflow: <canonical skill>
effect: <read_only|workspace_write|git_write|external_write|destructive>
status: <complete|needs_user_input|blocked>
approval_required: <true|false>
```

ให้ดูสามอย่างก่อนเชื่อคำว่าเสร็จ:

1. **Result:** outcome ที่เกิดขึ้นจริง
2. **Evidence:** test, log, diff หรือ source ที่ตรวจได้
3. **Gap:** สิ่งที่ยังไม่ได้ตรวจ blocker และ next safe action

## แก้ปัญหาเบื้องต้น

### พิมพ์ชื่อ skill แล้ว agent บอกว่ามองไม่เห็น

ตรวจว่าสกิลเป็น typed-only หรือไม่ แล้วพิมพ์คำสั่งเต็มด้วยตัวเอง เช่น `/spk:bala` บน Claude Code หรือ `$spk:bala` บน Codex

### เห็น skill ซ้ำ

ถอนวิธีติดตั้งที่ซ้ำ เหลือเพียง native plugin หรือ skills.sh อย่างใดอย่างหนึ่งต่อ project

### Utility script ของ SPK เริ่มไม่ได้

ตรวจว่า `node --version` เป็น 20 ขึ้นไปและ `node` อยู่ใน `PATH` จากนั้นรัน `/spk:doctor` การติดตั้ง plugin ตามปกติไม่ลงทะเบียน MCP server

### Agent ตอบกว้างหรือใช้ context ผิด project

รัน `/spk:load-project` ก่อนถามต่อ หรือเริ่ม task ใหม่ใน directory ที่ถูกต้อง

### ต้องการถอนการติดตั้ง

ใช้ `/spk:uninstall` เพื่อให้ระบบแสดงรายการ target และข้อมูลที่จะรักษาไว้ก่อนลบ การเรียก skill ยังไม่อนุญาตให้ลบทันที

## เอกสารที่เกี่ยวข้อง

- [README.md](README.md) — ภาพรวมและ roster เต็ม
- [INSTALL_FOR_AGENTS.md](INSTALL_FOR_AGENTS.md) — วิธีติดตั้งสำหรับ agent และระบบอัตโนมัติ
- [RESOLVER.md](RESOLVER.md) — ตาราง resolve command และ dispatch
- [CHANGELOG.md](CHANGELOG.md) — สิ่งที่เปลี่ยนในแต่ละเวอร์ชัน
- [README-EN.md](README-EN.md) — README ภาษาอังกฤษ

## อธิบายด้วยภาพ

- `/spk:show-me` แสดง flow, ความสัมพันธ์ หรือการเปรียบเทียบด้วยภาพที่ตรงคำถาม
- `/spk:eli5` สอนแนวคิดยากให้มือใหม่ด้วยบทเรียนภาพ ตัวอย่าง และข้อจำกัดของแบบจำลอง
- ทั้งสองใช้ design system หรือ moodboard ที่มีอยู่ และสร้างผลลัพธ์ในเครื่องโดยไม่แก้ production
- ใน Codex ใช้ `$spk:show-me` หรือ `$spk:eli5`

## สร้างวิธีตรวจงานที่ใช้ซ้ำได้

ใช้ `/spk:create-verification-skill` หรือ `$spk:create-verification-skill` ใน Codex เพื่อสร้าง verifier ในโปรเจกต์สำหรับ task, test script, spec และ skill ตาม scope ที่ต้องการ ผูก acceptance criteria กับ checks และหลักฐาน ลองใช้ verifier พร้อม failing control และเก็บหลักฐานหลัง cleanup สิ่งที่ยังไม่ได้รันต้องรายงานเป็น `NOT_RUN` การลองบาง checks ไม่ได้แปลว่าตรวจงานครบทุกข้อ

เมื่อแอป, test script, spec หรือ skill เปลี่ยนไปจนตัวตรวจเดิมไม่ตรง ใช้ `/spk:maintain-verification-skill` เพื่ออ่าน source และลองตรวจจริงทุกหน้าใน check map ด้วยวิธีที่ตรงกับประเภทของหน้านั้น แล้วแก้เฉพาะจุดที่พิสูจน์ได้ ถ้าเป็นแบบจำลองหรือ proof ใช้ `/spk:maintain-formal-verification-skill` ซึ่งจะบอกด้วยว่าจุดที่ fail มาจากตัวตรวจล้าสมัยหรือเป็นบั๊กในโค้ด ทั้งสองตัวแก้ไว้ใน working tree เท่านั้น จะ commit, push หรือเปิด PR เมื่อคุณอนุมัติ ใน Codex ให้ใช้ `$spk:` แทน `/spk:`

ลองกับงานจริงด้วยคำขอเหล่านี้

- `/spk:poteto-mode แก้ CLI แสดงยอดเงิน ลองแก้ padding สองครั้งแล้วยังพัง ช่วยตรวจว่า renderer ได้ค่าอะไรจริง`
- `/spk:code-review ตรวจ comment ที่บอกว่าห้ามเปลี่ยนลำดับนี้ ไล่ดูว่า caller ไหนพึ่งมัน และเสนอ test ที่จับกรณีสลับลำดับได้`
- `/spk:no-comments ตรวจและแก้ comment กับ suppression ใน diff นี้ เก็บข้อกำหนดของ vendor แล้วรัน checks ที่เกี่ยวข้อง`
- `/spk:create-formal-verification-skill สร้างตัวตรวจว่า retry งานเดียวกันแล้วออกใบเสร็จได้อย่างมากหนึ่งใบ ลองทุกลำดับภายใต้ขอบเขต worker สองตัว พร้อมแสดงลำดับที่ทำให้พังเมื่อเอา guard ออก`
- `/spk:correct agent ชอบแก้ไฟล์ Codex payload ที่ generate แล้วด้วยมือ ทำให้ทำแบบนี้แล้ว check fail`
- `/spk:no-prose ตรวจ AGENTS.md กับ rules ใน .claude เปลี่ยนส่วนที่ check บังคับได้เป็น check แล้วรายงานสิ่งที่เหลือ`
- `/spk:maintain-verification-skill ตรวจ skill verify-shop เทียบกับแอปปัจจุบัน แก้ check map ที่ไม่ตรง แล้วแยกบั๊กของแอปออกมาให้เห็น`
- `/spk:maintain-formal-verification-skill หลัง refactor รอบล่าสุด แบบจำลองของ retry ยังตรงกับโค้ดไหม ปรับให้ตรงแล้วรันใหม่`
- `/spk:reframe กำลังทำระบบส่ง webhook ที่ fail ซ้ำโดยไม่ให้ปลายทางได้รับสองครั้ง ในวงการเรียกว่าอะไร`
- `/spk:design-principles ร่างหลักการตัดสินใจจาก PR ที่ merge ล่าสุด 10 รายการ แล้วบอกว่าข้อไหนทำนายไม่ตรง`
- `/spk:project-goals ตั้งเป้าหมายของ API กับ worker แล้ววัด baseline ตอนนี้`
- `/spk:empirical-research ลองว่าถ้า cache config ที่ parse แล้ว cold start จะเร็วขึ้นถึง 20% ไหม`
- `/spk:be-delusional เร่ง CI test suite ของเราให้เร็วขึ้น ตอนนี้รันประมาณ 12 นาที`
- `/spk:deepen-task ทำให้โจทย์วิเคราะห์ churn ลูกค้านี้ลึกขึ้นแบบมืออาชีพ โดยเริ่มจากข้อมูลดิบและมีตัวตรวจอิสระ`

สำหรับ source repo ของ SPK มี verifier ใน [.agents/skills/verify-spk/SKILL.md](.agents/skills/verify-spk/SKILL.md) พร้อม check map และ helper ที่เก็บหลักฐาน โดยแยก spec review และ behavioral skill checks ออกจาก static gates

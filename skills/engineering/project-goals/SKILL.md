---
name: project-goals
description: กำหนดและดูแลเป้าหมายที่วัดผลได้ของโปรเจกต์และแต่ละ subsystem พร้อมคำสั่งวัดที่รันซ้ำได้ และ baseline ที่มาจากการรันจริงเท่านั้น
---

# ตั้งเป้าหมายที่โปรเจกต์วัดได้จริง

## Response Rules

Reply in the user's language. Answer first, then stop.

- **Terminology** — reach for the precise domain term and keep it in its English form; never respell it phonetically in the reply's script (`ผลเทสท์` for `test`) or translate it literally (`หูจับ` for `handle`). Gloss an unfamiliar term once — `CPA (ต้นทุนต่อการได้ลูกค้าหนึ่งราย)` — then anchor it with one concrete example.

Keep working without user input while the requested outcome remains inside current authority. Use a reversible smart default and record assumptions. Ask only when one material user-owned decision changes scope, risk, cost, or success, or when a required effect crosses an unapproved boundary.

When a decision or confirmation is needed, use the host's structured choice prompt if one is available; otherwise present a numbered list. Options must be genuinely distinct with exactly one recommended, every label names the real outcome, and a free-form answer stays possible.

เป้าหมายในที่นี้คือตัวเลขที่เดือนหน้ากลับมาวัดใหม่ด้วยคำสั่งเดิมได้ กฎสำหรับเลือกระหว่างทางเลือกอยู่ใน `design-principles` ส่วนการลองว่าไอเดียหนึ่งขยับตัวเลขได้ไหมให้ใช้ `empirical-research`

**กฎที่ไม่มีข้อยกเว้น:** ตัวเลขทุกตัวที่เพิ่ม ทั้ง baseline ใหม่และผลวัดรอบหลัง ต้องมาจากการรันคำสั่งวัดใน session นี้ ถ้ารันไม่ได้ให้เขียน `unmeasured` พร้อมสาเหตุที่ติดจริง ส่วน baseline ที่มีในไฟล์อยู่แล้วให้คงไว้พร้อมวันที่และ commit SHA เดิม เพื่อใช้เทียบกับรอบต่อไป ห้ามประมาณ ห้ามเขียนจากความจำ และห้ามเอาตัวเลขของคนอื่นมาใส่เหมือนวัดเอง

## ไฟล์หลัก

ทำตาม `docs/agents/artifacts.md` ถ้าระบุปลายทางไว้ ถ้าไม่มีให้ใช้ `docs/GOALS.md` แต่ถ้า `PRODUCT.md` ใน `docs/` หรือที่ root เก็บเป้าหมายของ product อยู่แล้ว ให้ดูแลเป็นหัวข้อ Goals ในไฟล์นั้น ไม่ต้องสร้างไฟล์ที่สอง

## Workflow

1. **ดูว่าโปรเจกต์มีอะไรบ้าง**: อ่านคำสั่งของ repository, เอกสาร product, เป้าหมายเดิม, CI, benchmark และ dashboard ที่ repo อ้างถึง แล้วแยก subsystem ที่สำเร็จหรือล้มเหลวได้ด้วยตัวเอง
2. **บอกว่าสำเร็จคืออะไร**: เขียนเป้าหมายของทั้งโปรเจกต์ 1 ถึง 3 ข้อ แล้วตามด้วย subsystem ละไม่เกิน 2 ข้อ เลือกผลที่ผู้ใช้รู้สึกได้ก่อนตัวเลขกิจกรรม เช่น จำนวนบรรทัดที่แก้ ถ้า subsystem ไหนไม่มีอะไรควรวัดก็บอกตรง ๆ
3. **หาวิธีวัด**: ใช้ script, test, benchmark, query หรือ harness จาก `create-verification-skill` ที่มีอยู่ก่อนเขียนใหม่ จดคำสั่งหรือ query แบบเต็ม รวม flag, dataset และ environment
4. **ดูว่ารันได้ปลอดภัยไหม**: อ่านคำสั่งก่อนรัน ถ้ายังไม่ได้ approval ให้รันเฉพาะคำสั่งที่ทำงานในเครื่องและเป็น read-only เท่านั้น ถ้าจะเขียนลง production, เพิ่มภาระให้ระบบที่ใช้ร่วมกัน, มีค่าใช้จ่าย, เปิดเผยข้อมูลส่วนตัว หรือทำลายข้อมูลในเครื่อง เช่น reset database ในเครื่องหรือเขียนทับข้อมูลในเครื่อง ให้ขอ approval ก่อน
5. **วัด baseline**: ถ้าเป้าหมายมี baseline ที่วัดไว้แล้ว ให้คงไว้และทำตามหัวข้อ "วัดซ้ำและอัปเดต" ถ้ายังไม่มีให้รันคำสั่งแล้วคัดตัวเลขจาก output พร้อมวันที่และ commit SHA ถ้ามีงานที่ยังไม่ commit ให้จดไว้ ถ้าแต่ละรอบได้ไม่เท่ากันให้รันอย่างน้อย 3 รอบ แล้วบันทึก median กับช่วงต่ำสุดถึงสูงสุด
6. **ตกลงเรื่อง target**: เสนอ target จาก baseline พร้อมเหตุผล สถานะเป็น `proposed` จนกว่าเจ้าของจะรับ และใส่ guardrail ทุกที่ที่การไล่ตัวเลขอาจทำให้อย่างอื่นแย่ลง
7. **เขียนไฟล์แล้วลองตาม**: บันทึกเป้าหมายตามรูปแบบด้านล่าง จากนั้นรันคำสั่งซ้ำตามที่เขียนไว้ทุกตัวอักษร เพื่อยืนยันว่าคนอื่นทำซ้ำได้ ข้ามเป้าหมายที่เป็น `unmeasured` หรือยังติดอยู่ ก่อนรันซ้ำแต่ละคำสั่งให้ตรวจตามข้อ 4 อีกครั้ง และดูว่า approval ที่ได้มายังครอบคลุม target และ environment ปัจจุบัน ถ้าไม่ครอบคลุมห้ามรัน ให้รายงานรอบนี้เป็น `NOT_RUN` พร้อมเหตุผล

### รูปแบบของแต่ละเป้าหมาย

ตัวอย่างนี้แสดงรูปแบบเท่านั้น ตัวเลขเป็นค่าสมมติ

```markdown
### G3. ค้นหาแล้วได้คำตอบเร็ว

- Scope: search API
- Metric: p95 latency ของ fixture 200 query
- Target: ต่ำกว่า 250 ms (accepted โดยเจ้าของโปรเจกต์ 2026-01-15)
- Measure: `npm run bench:search -- --fixture=queries-200`
- Baseline: median 310 ms จาก 3 รอบ ช่วง 302 ถึง 325 ms, 2026-01-15, commit `a1b2c3d`, CI runner
- Guardrail: recall บน fixture เดิมไม่ต่ำกว่า baseline
- Non-goal: latency ของหน้าค้นหาฝั่ง admin
```

เป้าหมายที่ยังวัดไม่ได้ต้องมีครบทุก field และบอกสิ่งที่ติด

```markdown
- Baseline: unmeasured เพราะ `npm run bench:search` ต้องใช้ `SEARCH_URL` ซึ่งเครื่องนี้ไม่ได้ตั้งไว้
```

### วัดซ้ำและอัปเดต

วัดใหม่หลังการเปลี่ยนแปลงใหญ่ ก่อน release หรือเมื่อผู้ใช้ขอ

1. เลือกคำสั่งที่รันได้ ข้ามเป้าหมายที่ยังติดปัญหาเดิมและรายงานว่า `unmeasured` ที่เหลือให้ตรวจความปลอดภัยตามข้อ 4 ของ workflow อีกครั้ง และดูว่า approval ที่ได้มายังครอบคลุม target และ environment ปัจจุบัน ถ้าไม่ครอบคลุมให้ขอใหม่
2. รันคำสั่งที่เหลือใน environment เดียวกับ baseline ถ้าคำสั่ง, dataset หรือ environment เปลี่ยน หรือ baseline เดิมไม่มีวันที่หรือ commit SHA ให้เริ่ม baseline ใหม่ ไม่เอาตัวเลขสองชุดมาเทียบกัน เก็บของเดิมไว้เป็นบรรทัดพร้อมวันที่ หรือระบุว่าไม่ทราบวันที่ เป้าหมายที่เคยวัดไม่ได้แต่ตอนนี้รันได้แล้ว ให้วัด baseline ครั้งแรกในขั้นนี้
3. เขียนผลรอบใหม่ไว้คู่กับ baseline เดิมตามตัวอย่างด้านล่าง และเก็บผลเก่าเป็นบรรทัดพร้อมวันที่ เพื่อให้เห็นแนวโน้ม
4. เทียบผลรอบใหม่กับ baseline, target และ guardrail
5. รายงานแต่ละข้อว่าถึงเป้า ดีขึ้น เท่าเดิม แย่ลง หรือยังวัดไม่ได้ ถ้าต่างกันไม่เกินช่วงที่บันทึกไว้ถือว่าเท่าเดิม
6. แจ้งทุกข้อที่แย่ลงพร้อมช่วง commit ที่อาจเป็นสาเหตุ แล้วส่งต่อให้ `debug` หาต้นเหตุ ห้ามลด target หรือเปลี่ยน baseline เพื่อกลบผลที่แย่ลง
7. เมื่อ harness จาก `create-verification-skill` เปลี่ยน ให้แก้คำสั่งในเป้าหมายไปพร้อมกัน

```markdown
- Baseline: median 310 ms จาก 3 รอบ ช่วง 302 ถึง 325 ms, 2026-01-15, commit `a1b2c3d`, CI runner
- Latest: median 342 ms จาก 3 รอบ ช่วง 336 ถึง 351 ms, 2026-02-12, commit `d4e5f6a`, CI runner (แย่ลง)
```

## Done when

- เป้าหมายของโปรเจกต์และ subsystem อยู่ในไฟล์หลักไฟล์เดียว
- ทุกข้อมี scope, metric, target, คำสั่งวัดแบบเต็ม และ baseline พร้อม guardrail หรือ non-goal เมื่อการไล่ตัวเลขอาจสร้างผลเสีย
- baseline ใหม่และผลวัดรอบใหม่ทุกตัวตรงกับ output ใน session นี้ มีวันที่และ commit SHA หรือเขียน `unmeasured` พร้อมสิ่งที่ติด
- หลังวัดซ้ำ baseline เดิมยังมีตัวเลข วันที่ และ commit SHA เดิมอยู่คู่กับผลรอบใหม่
- target ที่เจ้าของยังไม่รับมีสถานะ `proposed`

## Recovery

| ปัญหา | วิธีแก้ |
| --- | --- |
| ไม่มีคำสั่งไหนวัดเป้าหมายนี้ได้ | คง `unmeasured` แล้วระบุ harness ที่เล็กที่สุดที่จะวัดได้ ใช้ `create-verification-skill` เมื่อผู้ใช้ต้องการให้สร้าง |
| ไม่มีสิทธิ์เข้าถึงสิ่งที่ต้องใช้วัด | จดชื่อ credential หรือระบบที่ขาด ห้ามจดค่า แล้วทำข้อถัดไป |
| ผลแต่ละรอบแกว่ง | ตรึง dataset กับ environment เพิ่มจำนวนรอบ และรายงานเป็นช่วง ห้ามเลือกเฉพาะรอบที่ดีที่สุด |
| มีเป้าหมายอยู่สองไฟล์แล้ว | ถามว่าไฟล์ไหนเป็นไฟล์หลัก แล้วเปลี่ยนอีกไฟล์เป็นลิงก์ |

## Autonomy Profile

`decision_aware`: prompt budget 1, repair budget 3 รอบ ตรวจ fact และเตรียมร่างที่เล็กที่สุดแต่ใช้ได้ภายใน effect level ที่ skill นี้ประกาศ ใช้สมมติฐานที่ย้อนกลับได้ และรวมคำถามให้เหลือ decision สำคัญเรื่องเดียว ก่อนหยุดให้ส่งรายการ decision, ค่าที่แนะนำ, หลักฐาน และ next action ที่ทำต่อได้

## Evidence Receipt

รายงานไฟล์หลัก เป้าหมายแต่ละข้อพร้อมคำสั่ง ผล วันที่ และ commit SHA, baseline เดิมที่ใช้เทียบ ข้อที่แย่ลงหรือยังวัดไม่ได้ คำสั่งที่เป็น `NOT_RUN` ตอนรันซ้ำ และ target ที่รอเจ้าของรับ

## Guardrails

- ห้ามเขียน baseline ใหม่หรือผลวัดรอบใหม่ที่ไม่ได้มาจากคำสั่งที่รันใน session นี้ และห้ามลบ baseline เดิมทิ้ง
- ห้ามรันซ้ำคำสั่งที่ยังติดอยู่ หรือคำสั่งที่ approval ไม่ครอบคลุม target และ environment ปัจจุบัน
- ห้ามแต่งคำสั่ง จดเฉพาะคำสั่งที่รันแล้ว หรือสิ่งที่ทำให้รันไม่ได้
- มีไฟล์หลักไฟล์เดียว ที่อื่นให้ลิงก์มา ไม่คัดลอก
- การเขียนลง production, การเพิ่มภาระให้ระบบที่ใช้ร่วมกัน, การรันที่มีค่าใช้จ่าย, การทำลายข้อมูลในเครื่อง เช่น reset database ในเครื่องหรือเขียนทับข้อมูลในเครื่อง, Git และ effect ภายนอกต้องได้รับอนุมัติแยก

## Source

ได้แนวคิดจาก [Lauren Tan (@poteto) ผู้สร้าง pstack, 2026-12-28](https://x.com/poteto/status/2137630422595231887) ส่วน workflow เป็นของ SPK เอง ไม่ได้คัดลอกข้อความจาก skill ของ pstack

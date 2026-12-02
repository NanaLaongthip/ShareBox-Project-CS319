# ShareBox: สรุปความคืบหน้า

อัปเดต 23 พ.ย. 2569 · อ้างอิง `main` commit `aaf254d`

## สรุปสั้น

- เว็บขึ้น Vercel แล้วทั้ง frontend และ backend หน้าคลังของโหลดรายการจากฐานข้อมูลจริงได้
- ฐานข้อมูลมี field นัดรับ, field รูปภาพ และตาราง Notification แล้ว **แต่ API และหน้าเว็บยังไม่ได้ใช้**
- งานที่ควรทำก่อน: **หน้าเว็บให้ Admin ตรวจรับของ** เพราะตอนนี้ของที่ผู้บริจาคเพิ่มใหม่จะค้างที่ "รอตรวจรับ" และไม่ขึ้นคลัง

| ระบบ | ลิงก์ |
|---|---|
| หน้าเว็บ | https://share-box-project-cs-319-qd4h.vercel.app |
| API | https://share-box-project-cs-319.vercel.app/api |
| เช็กว่า API ยังทำงาน | https://share-box-project-cs-319.vercel.app/api/health |

## ทำแล้ว

### ฐานข้อมูล (Supabase + Prisma 7)

- 5 ตาราง: User, Category, Item, Request, Notification
- migration 2 ตัว รันบนฐานข้อมูลร่วมแล้ว
- เพิ่มใน Request: `pickupScheduledAt`, `pickupAt`, `pickupLocation`, `pickupNote`
- เพิ่มใน Item: `imageData`, `imageMime`
- Notification พร้อม enum, relation, `onDelete` และ index
- ข้อมูลตัวอย่างจาก seed: 6 หมวด, 19 ผู้ใช้, 40 สิ่งของ, 20 คำขอ (มีข้อมูลนัดรับ 12), 40 แจ้งเตือน (ยังไม่อ่าน 24)

### Backend

- สมัคร, login, ดูข้อมูลตัวเอง (JWT 1 วัน, bcrypt) และตรวจสิทธิ์ตาม role
- สิ่งของ: ดู, ค้นหา, กรองหมวด, เพิ่ม, แก้, ลบ
- คำขอรับของ: ส่งคำขอ, ยกเลิก, ยืนยันรับ, กันขอซ้ำ, อนุมัติพร้อมตัด stock ใน transaction
- Admin: ดูผู้ใช้/ของ/คำขอ, ตรวจรับของ, เปลี่ยนสถานะคำขอ
- ตอบ error เป็นรูปแบบเดียวกัน (400/401/403/404/409/500)

### Frontend

- คลังของ, รายละเอียดของ, login และเมนูแยกตาม role
- ผู้บริจาค: เพิ่ม/ยกเลิกของ และดูสถานะรายชิ้น
- ผู้รับ: ส่งคำขอ, ติดตามพัสดุ, ยืนยันรับของ
- Admin: ดูผู้ใช้และคำขอ, อนุมัติ/ปฏิเสธ/เริ่มจัดส่งผ่าน popup

### Deploy

- แยกเป็น 2 project บน Vercel จาก repo เดียวกัน
- แก้ import, TypeScript 7 และการรีเฟรชหน้าแล้วขึ้น 404

## ทดสอบถึงไหน

| ส่วน | สถานะ |
|---|---|
| backend typecheck, frontend build | ผ่าน |
| เว็บจริง: `/items`, หมวดหมู่, `/api/health`, CORS | ผ่าน |
| เว็บจริง: login, เพิ่มของ, ขอรับของ, หน้า Admin | ยังไม่ได้ไล่ทดสอบเป็นทางการ |
| หน้าจอ 375 / 768 / 1280 px | ยังไม่ได้ทดสอบ |
| automated test | ยังไม่มี |

## ยังไม่ได้ทำ

### เร่งด่วน

| งาน | ฝั่ง | คนทำ |
|---|---|---|
| หน้า Admin ตรวจรับของ (API มีแล้ว ยังไม่มีหน้าเว็บ) | Frontend | |
| เปลี่ยนรหัสบัญชีตัวอย่างบนระบบจริง และเช็กว่า `JWT_SECRET` เป็นค่าสุ่ม | DB / Deploy | |
| Reset รหัสฐานข้อมูล แล้วอัปเดต env ใน Vercel และ `.env` ของทุกคน | DB / Deploy | |
| จำกัดลำดับสถานะคำขอ: ตอนนี้ปฏิเสธคำขอที่อนุมัติหรือส่งไปแล้วได้ และไม่คืน stock | Backend | |
| ไล่ทดสอบทุก role บนเว็บจริง | ทุกคน | |

### ฟีเจอร์ที่เหลือ

| งาน | ฝั่ง | คนทำ |
|---|---|---|
| บันทึกวันนัดและหมายเหตุจาก popup ลง field ที่มีแล้ว | Backend + Frontend | |
| `GET /api/notifications`, สร้างแจ้งเตือนเมื่อขอ/อนุมัติ/จัดส่ง, badge | Backend + Frontend | |
| อัปโหลดรูปจริง (จำกัดราว 4 MB เพราะ Vercel รับ body ได้ราว 4.5 MB) | Backend + Frontend | |
| ProtectedRoute ตาม role และเช็ก token ตอนเปิดเว็บ | Frontend | |
| หน้า Signup (API มีแล้ว) | Frontend | |
| หน้าแก้ไขของบริจาค (API มีแล้ว) | Frontend | |
| ปุ่มยกเลิกคำขอของผู้รับ (API มีแล้ว) | Frontend | |
| เหตุผลเมื่อ Admin ปฏิเสธ | DB + Backend + Frontend | |

### คุณภาพและเก็บงาน

| งาน | ฝั่ง | คนทำ |
|---|---|---|
| ตรวจ id และ query ด้วย Zod (ตอนนี้ `/api/items/abc` ได้ 500 ควรเป็น 400) | Backend | |
| ไม่ส่ง `imageData` ในหน้า list ก่อนเริ่มเก็บรูปจริง | Backend | |
| ตัด stock ให้กันการกดอนุมัติพร้อมกัน | Backend | |
| รูปสินค้า: 11 ชิ้นยังเป็นรูปสุ่ม, 10 ชิ้นรูปไม่ตรงกับของ | DB | |
| เขียน test: auth, item, request, transaction | Backend | |
| ลบ TODO ใน `schema.prisma` ที่ทำเสร็จแล้ว | DB | |
| แก้ลิงก์เว็บในหน้า GitHub (ยังเป็นโดเมนเก่าที่ลบไปแล้ว) | เจ้าของ repo | |

**รูปสินค้าที่ต้องหาใหม่**

- ยังเป็นรูปสุ่ม: พัดลม, เลโก้, จานชาม, กาต้มน้ำ, รถบังคับ, ถังน้ำ, ลูกบอล, โคมไฟ, กล่องพลาสติก, นิตยสาร, ไมโครเวฟ
- รูปไม่ตรง: หนังสือคณิต, หม้อหุงข้าว, ตุ๊กตาหมี, ชุดนักเรียนหญิง, ไม้บรรทัด, หลอดไฟ, สีเทียน, วิทยุ, ไม้กวาด, ปืนฉีดน้ำ

## สิ่งที่ทุกคนต้องรู้ก่อนทำต่อ

1. ดึงโค้ดล่าสุดแล้วรัน `npm install` ใน `backend` (จะ generate Prisma Client ให้) ต้องมี `backend/.env` ก่อน
2. **ห้ามรัน `migrate` หรือ `seed` เอง** เพราะใช้ฐานข้อมูลร่วมกับเว็บจริง และ seed ลบข้อมูลทุกตาราง ถ้าต้องแก้ schema ให้คุยกับ DB master
3. import ไฟล์ใน backend ต้องลงท้ายด้วย `.js` เช่น `"../lib/prisma.js"` ไม่งั้นอาจรันในเครื่องได้แต่ล้มบน Vercel
4. ใช้ Prisma 7 เท่านั้น ห้ามอัปเกรดเป็น 8
5. push ขึ้น `main` แล้ว Vercel จะ deploy เอง ให้รัน `npm run typecheck` (backend) และ `npm run build` (frontend) ก่อน
6. ห้าม commit `.env` และห้ามใส่ค่าลับในตัวแปรที่ขึ้นต้นด้วย `VITE_`

## ตัวแปรบน Vercel

| Project | ตัวแปร |
|---|---|
| `share-box-project-cs-319` (backend) | `DATABASE_URL`, `DIRECT_URL`, `CLIENT_URL`, `JWT_SECRET` |
| `share-box-project-cs-319-qd4h` (frontend) | `VITE_API_URL` |

แก้ค่าแล้วต้อง Redeploy ทุกครั้ง ถ้าโดเมน frontend เปลี่ยน ต้องแก้ `CLIENT_URL` ตาม

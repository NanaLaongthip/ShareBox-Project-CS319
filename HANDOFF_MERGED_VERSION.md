# ShareBox CS319 — Handoff เวอร์ชันผสานระบบ

อัปเดตวันที่ 29 พฤศจิกายน 2569

เอกสารนี้จัดทำเพื่อส่งต่อให้ผู้ดูแล Database และผู้ดูแล Git หลัก หลังจากผสานระบบปัจจุบันเข้ากับไฟล์อัปเดตจาก `319.zip` และ `ShareBox-Project-CS319.zip`

## สรุปเวอร์ชัน

ใช้โค้ดจาก `ShareBox-Project-CS319.zip` เป็นฐานหลัก เนื่องจากมี commit ใหม่กว่าระบบเดิม และนำหน้า Admin ผู้ใช้จาก `319.zip` มารวมเพิ่มเติม

การผสานครั้งนี้ไม่ได้ทับไฟล์ลับ `.env`, `node_modules` หรือไฟล์ build เดิม

## สิ่งที่อัปเดต

### Database / Prisma

- เพิ่มข้อมูลนัดรับใน `Request`
  - `pickupScheduledAt`
  - `pickupAt`
  - `pickupLocation`
  - `pickupNote`
- เพิ่มข้อมูลรูปภาพใน `Item`
  - `imageData`
  - `imageMime`
- เพิ่มตาราง `Notification` และ `NotificationType`
- เปลี่ยน enum บทบาทจาก `DONOR/RECIPIENT/ADMIN` เป็น:
  - `USER` — ผู้ใช้ทั่วไป สามารถบริจาคและขอรับของได้
  - `ADMIN` — ผู้ดูแลระบบ
- ปรับ seed ให้ใช้บทบาท `USER` สำหรับบัญชีผู้บริจาคและองค์กรผู้รับตัวอย่าง

### Backend

- ปรับ Authentication และ JWT ให้ใช้บทบาท `USER/ADMIN`
- ปรับ route สิ่งของและคำขอให้รองรับ `USER`
- คง API สำหรับ Admin ตรวจสอบผู้ใช้ สิ่งของ และคำขอ
- คงการใช้ Prisma 7 และ import แบบลงท้าย `.js` สำหรับ deploy บน Vercel

### Frontend

- ปรับ TypeScript types และเมนูให้รองรับ `USER/ADMIN`
- ผู้ใช้ `USER` เห็นทั้งเมนูบริจาคและเมนูขอรับของ
- เพิ่มหน้า Admin ผู้ใช้ที่ `/admin/users`
- เพิ่มเมนู `ผู้ใช้ในระบบ` สำหรับ Admin
- เพิ่มไฟล์ `frontend/src/pages/AdminUsersPage.tsx`

## Migration ที่เพิ่ม

มี migration ใหม่ใน:

```text
backend/prisma/migrations/20261122144604_add_pickup_image_notification/
backend/prisma/migrations/20261123152914_merge_donor_recipient_into_user/
```

ผู้ดูแล Database ต้องตรวจสอบ migration history บนฐานข้อมูลจริงก่อน deploy โดยเฉพาะ migration ที่เปลี่ยนค่า role จาก `DONOR/RECIPIENT` เป็น `USER`

ห้ามรัน `prisma db seed` บนฐานข้อมูลจริง เพราะ seed จะลบข้อมูลเดิมก่อนสร้างข้อมูลตัวอย่างใหม่

## การตรวจสอบที่ทำแล้ว

คำสั่งต่อไปนี้ผ่านแล้ว:

```bash
cd backend
npm run typecheck

cd ../frontend
npm run build
```

ยังไม่มี automated test และยังไม่ได้ทำ end-to-end test กับระบบ production

## ขั้นตอนสำหรับผู้ดูแล Database

1. สำรองฐานข้อมูลก่อนดำเนินการ
2. ตรวจสอบสถานะ migration ปัจจุบัน
3. ตรวจสอบว่า migration ทั้งสองชุดเป็นลำดับถัดไปของฐานข้อมูลจริง
4. ใช้คำสั่ง deploy migration ตามขั้นตอนของทีม เช่น `prisma migrate deploy`
5. ตรวจสอบข้อมูล role เดิมให้เป็น `USER` หรือ `ADMIN` ให้ถูกต้อง
6. ห้ามใช้ `migrate reset` หรือ `db seed` กับฐานข้อมูล production
7. ตรวจสอบค่า `DATABASE_URL`, `DIRECT_URL` และ `JWT_SECRET` ใน environment

## ขั้นตอนสำหรับผู้ดูแล Git หลัก

1. ตรวจสอบ diff ของ backend, frontend และ migration ก่อน commit
2. ตรวจสอบว่าไม่มี `.env`, password, JWT secret หรือ connection string ถูกเพิ่มเข้า Git
3. ตรวจสอบไฟล์ migration ทั้งสองชุดให้ครบถ้วน
4. รัน typecheck และ frontend build อีกครั้งก่อน merge
5. Commit แนะนำ:

```text
chore: merge latest ShareBox backend frontend and database updates
```

6. Push เข้า branch หลักตาม workflow ของทีม
7. หลัง deploy ให้ตรวจ `/api/health`, login, เพิ่มรายการบริจาค, ขอรับของ และหน้า Admin

## ไฟล์สำคัญ

- `backend/prisma/schema.prisma`
- `backend/prisma/migrations/20261122144604_add_pickup_image_notification/`
- `backend/prisma/migrations/20261123152914_merge_donor_recipient_into_user/`
- `backend/src/routes/auth.ts`
- `backend/src/routes/items.ts`
- `backend/src/routes/requests.ts`
- `backend/src/routes/admin.ts`
- `frontend/src/router.tsx`
- `frontend/src/pages/AdminUsersPage.tsx`
- `frontend/src/types.ts`

## ข้อควรระวังสำหรับงานต่อไป

- Frontend และ Backend ต้องใช้บทบาท `USER/ADMIN` ให้ตรงกัน ห้ามนำ `DONOR/RECIPIENT` กลับมาใช้เฉพาะฝั่งใดฝั่งหนึ่ง
- ฟิลด์รูปภาพใน Database ถูกเพิ่มแล้ว แต่ flow อัปโหลดรูปจริงยังต้องพัฒนาต่อ
- Notification model ถูกเพิ่มแล้ว แต่ endpoint และ badge แจ้งเตือนยังต้องพัฒนาต่อ
- ช่องวันนัดและหมายเหตุในหน้า Admin ยังเป็นส่วนเตรียมไว้ และต้องเชื่อมกับ API เพื่อบันทึกจริง
- ควรเพิ่ม ProtectedRoute, validation ของ id/params และ automated tests ในรอบถัดไป

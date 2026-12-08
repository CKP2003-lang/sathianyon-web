# เปิดใช้ระบบหลังบ้าน (ทำครั้งเดียว ประมาณ 15 นาที)

1. สมัครที่ https://supabase.com แล้วกด **New project** (เลือก Region: Southeast Asia (Singapore))
2. เมนู **SQL Editor** วางเนื้อหาไฟล์ `schema.sql` ทั้งหมด แล้วกด **Run**
3. เมนู **Authentication > Users > Add user > Create new user** ใส่อีเมลกับรหัสผ่านของเจ้าของร้าน และติ๊ก **Auto Confirm User**
4. กลับไปที่ **SQL Editor** รันคำสั่งนี้ (แก้อีเมลให้ตรงกับข้อ 3)

   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';
   ```

5. เมนู **Authentication > Sign In / Providers** ปิด **Allow new users to sign up**
6. เมนู **Project Settings** คัดลอก **Project URL** และ **Publishable key** (หรือ anon key) ไปใส่ใน `config.js`
   - ห้ามใช้ secret / service_role key
7. อัปไฟล์ขึ้น GitHub แล้วเปิด `.../admin.html` เพื่อเข้าหลังบ้าน

## การใช้งาน

| สถานะ | ลูกค้าเห็นบนเว็บ |
|---|---|
| กำลังเตรียมรถ | ไม่เห็น |
| พร้อมขาย | เห็น |
| จองแล้ว | เห็น พร้อมป้าย "จองแล้ว" |
| ขายแล้ว | ไม่เห็น (ข้อมูลยังอยู่ในหลังบ้าน) |

ทุน กำไร ทะเบียน และข้อมูลลูกค้า เก็บแยกในตารางที่เปิดอ่านได้เฉพาะแอดมิน

## ข้อควรรู้

- แพ็กเกจฟรีของ Supabase จะพักโปรเจกต์เมื่อไม่มีการใช้งานราวหนึ่งสัปดาห์ ถ้าพัก หน้าเว็บจะแสดงรถชุดสำรองใน `script.js` (อาจเป็นรถที่ขายไปแล้ว)
- ควรกดปุ่ม **โหลด Excel (CSV)** เก็บสำรองเป็นระยะ

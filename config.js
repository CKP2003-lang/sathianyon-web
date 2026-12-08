// เชื่อมระบบหลังบ้าน (Supabase > Project Settings > API) — เว้นว่างไว้ = โหมดทดลอง
// ใส่ได้เฉพาะ Publishable key (หรือ anon key) เท่านั้น
// ห้ามใส่ secret / service_role key เด็ดขาด เพราะไฟล์นี้ทุกคนเปิดอ่านได้
const SUPABASE_URL = ''.replace(/\/+$/, ''); // วาง URL ในเครื่องหมายคำพูด
const SUPABASE_KEY = '';

-- ระบบหลังบ้านเสถียรยนต์: วางทั้งไฟล์ใน Supabase > SQL Editor แล้วกด Run (ครั้งเดียว)

-- รายชื่อคนที่เข้าหลังบ้านได้ (แค่สมัครบัญชีได้ ยังไม่ถือว่าเป็นแอดมิน)
create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.admins enable row level security;

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.admins where user_id = (select auth.uid())) $$;

-- ข้อมูลที่ลูกค้าเห็นได้
create table public.cars (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type text not null default 'pickup' check (type in ('pickup', 'sedan', 'suv')),
  year int not null check (year between 1980 and 2100),
  price int not null check (price >= 0),
  old_price int check (old_price >= 0),
  mileage int check (mileage >= 0),
  gear text,
  fuel text,
  engine text,
  color text,
  detail text,
  stock text not null default 'preparing' check (stock in ('preparing', 'available', 'reserved', 'sold')),
  badge text not null default '' check (badge in ('', 'new', 'sale', 'free')),
  photos text[] not null default '{}',
  fit text not null default '',
  created_at timestamptz not null default now()
);

-- ข้อมูลลับของร้าน: ทุน ลูกค้า ทะเบียน (ลูกค้าหน้าเว็บอ่านไม่ได้)
create table public.car_private (
  car_id uuid primary key references public.cars(id) on delete cascade,
  plate text,
  cost int check (cost >= 0),
  repair int check (repair >= 0),
  sold_price int check (sold_price >= 0),
  sold_date date,
  customer_name text,
  customer_phone text,
  note text
);

alter table public.cars enable row level security;
alter table public.car_private enable row level security;

revoke all on public.cars, public.car_private from anon;
grant select on public.cars to anon;
grant select, insert, update, delete on public.cars, public.car_private to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- ทุกคนเห็นเฉพาะรถที่พร้อมขายหรือจองแล้ว
create policy "public reads listed cars" on public.cars
  for select to anon, authenticated using (stock in ('available', 'reserved'));
create policy "admin manages cars" on public.cars
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin manages private data" on public.car_private
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ที่เก็บรูปรถ: ใครก็ดูได้ แต่อัปโหลด/ลบได้เฉพาะแอดมิน
insert into storage.buckets (id, name, public) values ('car-photos', 'car-photos', true)
  on conflict (id) do nothing;
create policy "admin manages car photos" on storage.objects
  for all to authenticated
  using (bucket_id = 'car-photos' and public.is_admin())
  with check (bucket_id = 'car-photos' and public.is_admin());

-- รถ 3 คันที่อยู่บนเว็บตอนนี้
insert into public.cars (name, year, price, old_price, gear, fuel, engine, color, detail, stock, badge, photos, fit) values
  ('Isuzu D-Max 1.9 Ddi Blue Power', 2018, 349000, null, 'ธรรมดา 6 สปีด', 'ดีเซล', 'ดีเซล 1.9 ลิตร 150 แรงม้า', 'เทา',
   'กระบะประหยัดน้ำมัน อะไหล่หาง่าย เหมาะกับงานและการเดินทางทุกวัน', 'available', 'new', array['images/dmax-2018.jpg'], 'contain'),
  ('Toyota Hilux Revo 2.4', 2017, 369000, null, null, 'ดีเซล', 'ดีเซล 2.4 ลิตร', 'เทา',
   'รถทำมาหากิน ขนของ ค้าขาย เดินทางไกลได้ครบ อะไหล่หาง่าย', 'available', 'new',
   array['images/revo-2017-1.jpg', 'images/revo-2017-2.jpg', 'images/revo-2017-3.jpg', 'images/revo-2017-4.jpg', 'images/revo-2017-5.jpg'], ''),
  ('Isuzu D-Max 1.9 Ddi', 2016, 259000, 279000, 'ธรรมดา', 'ดีเซล', 'ดีเซล 1.9 ลิตร ใส่เทอร์โบเพิ่ม', 'ขาว',
   'กระบะแต่งทรงโหลด บอดี้สวย ประหยัดน้ำมัน ใช้งานได้ทุกวัน', 'available', 'sale', array['images/dmax-2016.jpg'], '');

-- ขั้นต่อไป: สร้างผู้ใช้ที่ Authentication > Users แล้วรันคำสั่งนี้ (แก้อีเมลเป็นของคุณ)
-- insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';

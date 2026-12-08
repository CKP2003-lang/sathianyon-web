const STOCK = {
  preparing: { name: 'กำลังเตรียมรถ', color: 'bg-amber-100 text-amber-800' },
  available: { name: 'พร้อมขาย', color: 'bg-green-100 text-green-800' },
  reserved: { name: 'จองแล้ว', color: 'bg-blue-100 text-blue-800' },
  sold: { name: 'ขายแล้ว', color: 'bg-slate-200 text-slate-600' }
};
const PUBLIC_FIELDS = ['name', 'type', 'year', 'price', 'old_price', 'mileage', 'gear', 'fuel', 'engine', 'color', 'detail', 'stock', 'badge'];
const PRIVATE_FIELDS = ['plate', 'cost', 'repair', 'sold_price', 'sold_date', 'customer_name', 'customer_phone', 'note'];
const NUMBER_FIELDS = ['year', 'price', 'old_price', 'mileage', 'cost', 'repair', 'sold_price'];

const $ = (selector) => document.querySelector(selector);
const money = (n) => Math.round(n).toLocaleString('th-TH');
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok' }).format(new Date());

/* =========================================================
   ที่เก็บข้อมูล: Supabase ถ้าตั้งค่าแล้ว ไม่งั้นเป็นโหมดทดลองในหน่วยความจำ
   ========================================================= */
function demoStore() {
  const base = { type: 'pickup', fuel: 'ดีเซล', mileage: null, old_price: null, gear: null, engine: '', color: '', detail: '', fit: '' };
  let cars = [
    { ...base, id: '1', name: 'Isuzu D-Max 1.9 Ddi Blue Power', year: 2018, price: 349000, gear: 'ธรรมดา 6 สปีด', stock: 'available', badge: 'new', photos: ['images/dmax-2018.jpg'], private: {} },
    { ...base, id: '2', name: 'Toyota Hilux Revo 2.4', year: 2017, price: 369000, stock: 'available', badge: 'new', photos: [1, 2, 3, 4, 5].map((n) => `images/revo-2017-${n}.jpg`), private: {} },
    { ...base, id: '3', name: 'Isuzu D-Max 1.9 Ddi', year: 2016, price: 259000, old_price: 279000, gear: 'ธรรมดา', stock: 'available', badge: 'sale', photos: ['images/dmax-2016.jpg'], private: {} }
  ];
  return {
    isDemo: true,
    isSignedIn: async () => true,
    list: async () => structuredClone(cars),
    save: async (car) => {
      const index = cars.findIndex((c) => c.id === car.id);
      if (index < 0) cars.unshift(structuredClone(car));
      else cars[index] = structuredClone(car);
    },
    remove: async (car) => { cars = cars.filter((c) => c.id !== car.id); },
    uploadPhoto: async (carId, blob) => URL.createObjectURL(blob),
    removePhotos: async () => {}
  };
}

function supabaseStore() {
  const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  const bucket = () => db.storage.from('car-photos');
  const check = ({ data, error }) => { if (error) throw error; return data; };

  async function requireAdmin() {
    if (check(await db.rpc('is_admin'))) return;
    await db.auth.signOut();
    throw new Error('บัญชีนี้ไม่มีสิทธิ์เข้าหลังบ้าน');
  }

  return {
    isDemo: false,
    isSignedIn: async () => {
      if (!check(await db.auth.getSession()).session) return false;
      await requireAdmin();
      return true;
    },
    login: async (email, password) => {
      const { error } = await db.auth.signInWithPassword({ email, password });
      if (error) throw new Error('อีเมลหรือรหัสผ่านไม่ถูกต้อง');
      await requireAdmin();
    },
    logout: async () => { await db.auth.signOut(); },
    list: async () => check(await db.from('cars').select('*, car_private(*)').order('created_at', { ascending: false }))
      .map(({ car_private, ...car }) => ({ ...car, private: (Array.isArray(car_private) ? car_private[0] : car_private) ?? {} })),
    save: async ({ private: secret, created_at, ...car }) => {
      check(await db.from('cars').upsert(car));
      check(await db.from('car_private').upsert({ ...secret, car_id: car.id }));
    },
    remove: async (car) => { check(await db.from('cars').delete().eq('id', car.id)); },
    uploadPhoto: async (carId, blob) => {
      const path = `${carId}/${crypto.randomUUID()}.jpg`;
      check(await bucket().upload(path, blob, { contentType: 'image/jpeg' }));
      return bucket().getPublicUrl(path).data.publicUrl;
    },
    removePhotos: async (urls) => {
      const paths = urls.filter((url) => url.includes('/car-photos/')).map((url) => url.split('/car-photos/')[1]);
      if (paths.length) check(await bucket().remove(paths));
    }
  };
}

const store = SUPABASE_URL && SUPABASE_KEY ? supabaseStore() : demoStore();
let cars = [];
let editing = null;   // รถที่กำลังแก้
let photos = [];      // { url } รูปเดิม หรือ { url, blob } รูปใหม่ที่ยังไม่อัปโหลด

/* =========================================================
   แสดงผล
   ========================================================= */
const totalCost = (car) => (car.private.cost ?? 0) + (car.private.repair ?? 0);
// คิดกำไรเฉพาะคันที่กรอกทั้งทุนและราคาขายจริง
const profit = (car) => car.private.cost != null && car.private.sold_price != null ? car.private.sold_price - totalCost(car) : null;

function filteredCars() {
  const keyword = $('#search').value.trim().toLowerCase().replace(/[\s-]/g, '');
  const stock = $('#stockFilter').value;
  return cars.filter((car) =>
    (!stock || car.stock === stock) &&
    [car.name, car.year, car.private.plate, car.private.customer_name, car.private.customer_phone]
      .join(' ').toLowerCase().replace(/[\s-]/g, '').includes(keyword));
}

function render() {
  const active = $('#stockFilter').value;
  $('#stats').innerHTML = Object.entries(STOCK).map(([key, { name }]) => `
    <button type="button" data-stock="${key}" aria-pressed="${active === key}" class="rounded-xl bg-white p-4 text-left shadow-sm ring-red-600 aria-pressed:ring-2">
      <span class="block text-sm text-slate-500">${name}</span>
      <span class="text-3xl font-bold">${cars.filter((c) => c.stock === key).length}</span>
    </button>`).join('');

  const unsold = cars.filter((c) => c.stock !== 'sold');
  const sold = cars.filter((c) => c.stock === 'sold');
  const counted = sold.filter((c) => profit(c) != null);
  $('#money').innerHTML = [
    ['มูลค่ารถในสต๊อก (ราคาขาย)', unsold.reduce((sum, c) => sum + c.price, 0), `${unsold.length} คัน`],
    ['ทุนที่จมในสต๊อก', unsold.reduce((sum, c) => sum + totalCost(c), 0), `กรอกทุนแล้ว ${unsold.filter((c) => c.private.cost != null).length}/${unsold.length} คัน`],
    ['กำไรจากรถที่ขายแล้ว', counted.reduce((sum, c) => sum + profit(c), 0), `คิดจาก ${counted.length}/${sold.length} คันที่กรอกครบ`]
  ].map(([label, value, hint]) => `
    <div class="rounded-xl bg-white p-4 shadow-sm">
      <p class="text-sm text-slate-500">${label}</p>
      <p class="text-2xl font-bold text-[#C8101A]">฿${money(value)}</p>
      <p class="text-xs text-slate-400">${hint}</p>
    </div>`).join('');

  const list = filteredCars();
  $('#list').innerHTML = list.map((car) => `
    <article data-id="${esc(car.id)}" class="flex flex-wrap items-center gap-3 rounded-xl bg-white p-3 shadow-sm">
      ${car.photos[0] ? `<img src="${esc(car.photos[0])}" alt="" class="h-16 w-24 rounded-lg object-cover">` : '<span class="grid h-16 w-24 place-items-center rounded-lg bg-slate-100 text-xs text-slate-400">ไม่มีรูป</span>'}
      <div class="min-w-[10rem] flex-1">
        <p class="font-semibold">${esc(car.name)} <span class="font-normal text-slate-500">ปี ${car.year}</span></p>
        <p class="text-sm"><strong class="text-[#C8101A]">฿${money(car.price)}</strong>
          <span class="text-slate-500">${[car.private.plate, car.private.customer_name, car.private.customer_phone].filter(Boolean).map(esc).join(' · ')}</span></p>
        ${car.stock === 'sold' && profit(car) != null ? `<p class="text-sm text-slate-500">กำไร ฿${money(profit(car))}</p>` : ''}
      </div>
      <select data-action="stock" aria-label="สถานะของ ${esc(car.name)}" class="rounded-full border-0 px-3 py-1.5 text-sm font-medium ${STOCK[car.stock].color}">
        ${Object.entries(STOCK).map(([key, { name }]) => `<option value="${key}" ${key === car.stock ? 'selected' : ''}>${name}</option>`).join('')}
      </select>
      <button type="button" data-action="edit" class="btn-plain text-sm">แก้ไข</button>
    </article>`).join('') || '<p class="rounded-xl bg-white p-8 text-center text-slate-500">ไม่พบรถ</p>';
}

async function refresh() {
  cars = await store.list();
  render();
}

// แสดงข้อความผิดพลาดแทนการเงียบหายไป
async function attempt(task, target = '#message') {
  $(target).textContent = '';
  try { await task(); return true; }
  catch (error) { $(target).textContent = `ไม่สำเร็จ: ${error.message}`; return false; }
}

/* =========================================================
   ฟอร์มเพิ่ม/แก้
   ========================================================= */
const editor = $('#editor');
const form = $('#carForm');

function renderPhotos() {
  $('#photoList').innerHTML = photos.map((p, i) => `
    <span class="relative">
      <img src="${esc(p.url)}" alt="รูปที่ ${i + 1}" class="h-20 w-28 rounded-lg object-cover">
      <button type="button" data-remove="${i}" aria-label="ลบรูปที่ ${i + 1}" class="absolute -right-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-black/75 text-white">&times;</button>
    </span>`).join('');
}

function openEditor(car) {
  editing = car ?? { id: crypto.randomUUID(), type: 'pickup', fuel: 'ดีเซล', stock: 'preparing', badge: '', fit: '', photos: [], private: {} };
  form.reset();
  for (const key of PUBLIC_FIELDS) form.elements[key].value = editing[key] ?? '';
  for (const key of PRIVATE_FIELDS) form.elements[key].value = editing.private[key] ?? '';
  photos = editing.photos.map((url) => ({ url }));
  renderPhotos();
  $('#editorTitle').textContent = car ? 'แก้ไขข้อมูลรถ' : 'เพิ่มรถเข้าสต๊อก';
  $('#deleteButton').classList.toggle('hidden', !car);
  $('#formError').textContent = '';
  editor.showModal();
  editor.scrollTop = 0;
}

function readFields(keys) {
  return Object.fromEntries(keys.map((key) => {
    const value = form.elements[key].value.trim();
    if (key === 'badge') return [key, value];
    return [key, value === '' ? null : NUMBER_FIELDS.includes(key) ? Number(value) : value];
  }));
}

// ย่อรูปก่อนอัปโหลด ประหยัดพื้นที่และเว็บโหลดเร็ว
async function shrink(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1280 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.82));
}

$('#photoInput').addEventListener('change', async (event) => {
  const input = event.target;
  await attempt(async () => {
    for (const file of input.files) {
      const blob = await shrink(file);
      photos.push({ url: URL.createObjectURL(blob), blob });
      renderPhotos();
    }
  }, '#formError');
  input.value = '';
});

$('#photoList').addEventListener('click', (event) => {
  const index = event.target.closest('[data-remove]')?.dataset.remove;
  if (index === undefined) return;
  photos.splice(Number(index), 1);
  renderPhotos();
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  $('#saveButton').disabled = true;
  const saved = await attempt(async () => {
    for (const p of photos) {
      if (!p.blob) continue;
      p.url = await store.uploadPhoto(editing.id, p.blob);
      delete p.blob;
    }
    const urls = photos.map((p) => p.url);
    const car = { ...editing, ...readFields(PUBLIC_FIELDS), photos: urls, private: readFields(PRIVATE_FIELDS) };
    if (urls[0] !== editing.photos[0]) car.fit = '';
    await store.save(car);
    await store.removePhotos(editing.photos.filter((url) => !urls.includes(url)));
    await refresh();
  }, '#formError');
  $('#saveButton').disabled = false;
  if (saved) editor.close();
});

$('#deleteButton').addEventListener('click', async () => {
  if (!confirm(`ลบ "${editing.name}" ออกจากระบบถาวร? (ถ้าขายแล้ว ให้เปลี่ยนสถานะเป็น "ขายแล้ว" แทน)`)) return;
  const removed = await attempt(async () => {
    await store.remove(editing);
    await store.removePhotos(editing.photos);
    await refresh();
  }, '#formError');
  if (removed) editor.close();
});

$('#cancelButton').addEventListener('click', () => editor.close());
$('#addButton').addEventListener('click', () => openEditor());

/* =========================================================
   รายการรถ ตัวกรอง และส่งออก
   ========================================================= */
$('#list').addEventListener('click', (event) => {
  if (!event.target.closest('[data-action="edit"]')) return;
  const id = event.target.closest('[data-id]').dataset.id;
  openEditor(cars.find((c) => c.id === id));
});

$('#list').addEventListener('change', async (event) => {
  if (event.target.dataset.action !== 'stock') return;
  const id = event.target.closest('[data-id]').dataset.id;
  const car = structuredClone(cars.find((c) => c.id === id));
  car.stock = event.target.value;
  if (car.stock === 'sold') car.private.sold_date ??= today();
  const saved = await attempt(async () => { await store.save(car); await refresh(); });
  if (!saved) return render();
  // จองหรือขายแล้ว เปิดฟอร์มให้กรอกชื่อลูกค้า/ราคาขายต่อเลย
  if (car.stock === 'reserved' || car.stock === 'sold') openEditor(cars.find((c) => c.id === id));
});

$('#stats').addEventListener('click', (event) => {
  const key = event.target.closest('[data-stock]')?.dataset.stock;
  if (!key) return;
  $('#stockFilter').value = $('#stockFilter').value === key ? '' : key;
  render();
});

$('#search').addEventListener('input', render);
$('#stockFilter').addEventListener('change', render);

$('#csvButton').addEventListener('click', () => {
  const header = ['รุ่น', 'ปี', 'สถานะ', 'ราคาขาย', 'ทะเบียน', 'ทุน', 'ค่าซ่อม', 'ขายได้', 'วันที่ขาย', 'ลูกค้า', 'เบอร์', 'กำไร', 'บันทึก'];
  const rows = filteredCars().map((c) => [c.name, c.year, STOCK[c.stock].name, c.price, c.private.plate, c.private.cost, c.private.repair,
    c.private.sold_price, c.private.sold_date, c.private.customer_name, c.private.customer_phone, profit(c), c.private.note]);
  // ข้อความที่ขึ้นต้นด้วย = + - @ ใส่ ' นำหน้า กัน Excel มองเป็นสูตร
  const cell = (v) => `"${String(v ?? '').replace(typeof v === 'string' ? /^(?=[=+\-@])/ : /(?!)/, "'").replace(/"/g, '""')}"`;
  const csv = [header, ...rows].map((row) => row.map(cell).join(',')).join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
  link.download = `stock-${today()}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
});

/* =========================================================
   เข้าสู่ระบบ
   ========================================================= */
function show(view) {
  $('#loginView').classList.toggle('hidden', view !== 'login');
  $('#appView').classList.toggle('hidden', view !== 'app');
}

async function enter() {
  show('app');
  await attempt(refresh);
}

$('#loginForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const { email, password } = event.target.elements;
  if (await attempt(() => store.login(email.value, password.value), '#loginError')) {
    password.value = '';
    await enter();
  }
});

$('#logoutButton').addEventListener('click', async () => {
  await store.logout();
  cars = [];
  $('#list').innerHTML = '';
  show('login');
});

$('#stockFilter').innerHTML = '<option value="">ทุกสถานะ</option>' +
  Object.entries(STOCK).map(([key, { name }]) => `<option value="${key}">${name}</option>`).join('');
form.elements.stock.innerHTML = Object.entries(STOCK).map(([key, { name }]) => `<option value="${key}">${name}</option>`).join('');
$('#demoBanner').classList.toggle('hidden', !store.isDemo);
$('#logoutButton').classList.toggle('hidden', store.isDemo);

(async () => {
  let signedIn = false;
  await attempt(async () => { signedIn = await store.isSignedIn(); }, '#loginError');
  if (signedIn) await enter();
  else show('login');
})();

/* =========================================================
   ตั้งค่าร้าน — แก้ตรงนี้
   ========================================================= */
// ใส่ LINE ID ของร้าน เช่น '@sathianyon' (ขึ้นต้น @ = LINE Official) หรือ 'myid' (ไอดีส่วนตัว)
const LINE_ID = '';
// ระหว่างที่ LINE_ID ยังว่าง ปุ่มแชทจะพาไป Inbox ของเพจ Facebook แทน
const MESSENGER_URL = 'https://m.me/100057195620228';
const DEFAULT_RATE = 5.5;   // ดอกเบี้ยคงที่ต่อปี (%) ใช้คิดค่างวดเริ่มต้น
const DEFAULT_MONTHS = 84;

/* =========================================================
   ข้อมูลรถ จากโพสต์ Facebook ของร้าน (7–8 ธ.ค. 2569) — เพิ่ม/ลบ/แก้ได้
   type: pickup | sedan | suv      status: new | sale | free | reserved | '' (ไม่มีป้าย)
   ข้อมูลที่ยังไม่รู้ให้ใส่ null เว็บจะแสดงว่า "สอบถาม"
   img: พาธรูปรถจริง (รูปปก) · photos: รูปเพิ่มเติม · fit: 'contain' สำหรับรูปแนวตั้ง
   ========================================================= */
let CARS = [
  { id: 'dmax-2018', fuel: 'ดีเซล', name: 'Isuzu D-Max 1.9 Ddi Blue Power', type: 'pickup', year: 2018, mileage: null, gear: 'ธรรมดา 6 สปีด', price: 349000, status: 'new',
    img: 'images/dmax-2018.jpg', fit: 'contain', engine: 'ดีเซล 1.9 ลิตร 150 แรงม้า', color: 'เทา',
    detail: 'กระบะประหยัดน้ำมัน อะไหล่หาง่าย เหมาะกับงานและการเดินทางทุกวัน' },
  { id: 'revo-2017', fuel: 'ดีเซล', name: 'Toyota Hilux Revo 2.4', type: 'pickup', year: 2017, mileage: null, gear: null, price: 369000, status: 'new',
    img: 'images/revo-2017-1.jpg', photos: [1, 2, 3, 4, 5].map((n) => `images/revo-2017-${n}.jpg`), engine: 'ดีเซล 2.4 ลิตร', color: 'เทา',
    detail: 'รถทำมาหากิน ขนของ ค้าขาย เดินทางไกลได้ครบ อะไหล่หาง่าย' },
  { id: 'dmax-2016', fuel: 'ดีเซล', name: 'Isuzu D-Max 1.9 Ddi', type: 'pickup', year: 2016, mileage: null, gear: 'ธรรมดา', price: 259000, oldPrice: 279000, status: 'sale',
    img: 'images/dmax-2016.jpg', engine: 'ดีเซล 1.9 ลิตร ใส่เทอร์โบเพิ่ม', color: 'ขาว',
    detail: 'กระบะแต่งทรงโหลด บอดี้สวย ประหยัดน้ำมัน ใช้งานได้ทุกวัน' }
];

const CHAT_NAME = LINE_ID ? 'LINE' : 'Facebook';
const TYPE_NAMES = { pickup: 'รถกระบะ', sedan: 'รถเก๋ง', suv: 'รถ SUV/PPV' };
const STATUS_NAMES = { new: 'เข้าใหม่', sale: 'ลดราคา', free: 'ฟรีดาวน์', reserved: 'จองแล้ว' };

/* =========================================================
   ฟังก์ชันช่วย
   ========================================================= */
const $ = (selector) => document.querySelector(selector);
const money = (n) => Math.round(n).toLocaleString('th-TH');
const isLocal = (img) => img.includes('/');
const photo = (id, width) => isLocal(id) ? id : `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&h=${Math.round(width * 0.625)}&q=75`;

// ดอกเบี้ยแบบคงที่ (Flat Rate) ตามที่ใช้กับเช่าซื้อรถ
function calculateLoan(price, down, ratePerYear, months) {
  const finance = Math.max(price - down, 0);
  const interest = finance * (ratePerYear / 100) * (months / 12);
  const total = finance + interest;
  return { finance, interest, total, monthly: Math.ceil(total / months) };
}

const mileageText = (car) => car.mileage == null ? 'สอบถาม' : `${money(car.mileage)} กม.`;
const oldPriceText = (car) => car.oldPrice ? `<s class="ml-2 text-sm font-normal opacity-60">฿${money(car.oldPrice)}</s>` : '';

const startingMonthly = (car) => calculateLoan(car.price, 0, DEFAULT_RATE, DEFAULT_MONTHS).monthly;

// รูปโหลดไม่ได้จะซ่อนรูป แล้วเห็นชื่อรุ่นบนพื้นน้ำเงินแทน
const photoBlock = (car, width) => `
  <div class="car-photo">
    <span class="fallback">${car.name}</span>
    ${car.img ? `<img src="${photo(car.img, width)}" class="${car.fit === 'contain' ? 'is-contain' : ''}" alt="${car.name}" loading="lazy" onerror="this.remove()">` : ''}
    ${car.status ? `<span class="badge badge-${car.status}">${STATUS_NAMES[car.status]}</span>` : ''}
    ${!car.img || isLocal(car.img) ? '' : '<span class="photo-note">ภาพประกอบ</span>'}
  </div>`;

/* =========================================================
   แคตตาล็อกและตัวกรอง
   ========================================================= */
function renderCars() {
  const keyword = $('#searchInput').value.trim().toLowerCase().replace(/[\s-]/g, '');
  const type = $('#typeFilter').value;
  const [min, max] = ($('#priceFilter').value || '0-99999999').split('-').map(Number);

  const list = CARS.filter((car) =>
    car.name.toLowerCase().replace(/[\s-]/g, '').includes(keyword) &&
    (type === 'all' || car.type === type) &&
    car.price >= min && car.price <= max
  );

  $('#carGrid').innerHTML = list.map((car) => `
    <button type="button" class="car-card ${car.status === 'reserved' ? 'is-reserved' : ''}" data-id="${car.id}">
      ${photoBlock(car, 640)}
      <span class="flex flex-1 flex-col p-5">
        <span class="text-[0.7rem] font-semibold uppercase tracking-widest text-slate-400">${TYPE_NAMES[car.type]}</span>
        <span class="mt-1 text-lg font-semibold leading-snug text-midnight">${car.name}</span>
        <span class="specs">
          <span><i class="fa-regular fa-calendar" aria-hidden="true"></i>ปี ${car.year}</span>
          <span><i class="fa-solid fa-gauge-high" aria-hidden="true"></i>ไมล์ ${mileageText(car)}</span>
          <span><i class="fa-solid fa-gears" aria-hidden="true"></i>${car.gear ?? 'เกียร์ สอบถาม'}</span>
          <span><i class="fa-solid fa-gas-pump" aria-hidden="true"></i>${car.fuel ?? 'สอบถาม'}</span>
        </span>
        <span class="mt-auto flex items-end justify-between gap-3 pt-4">
          <span>
            <span class="block text-2xl font-bold text-brandred">฿${money(car.price)}${oldPriceText(car)}</span>
            <span class="block text-sm text-slate-500">ผ่อนเริ่มต้น <strong class="text-brandred">${money(startingMonthly(car))}</strong> บ./เดือน*</span>
          </span>
          <span class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brandred text-white" aria-hidden="true"><i class="fa-solid fa-arrow-right"></i></span>
        </span>
      </span>
    </button>`).join('');

  $('#resultCount').textContent = `พบรถ ${list.length} คัน · *ค่างวดคิดที่ดาวน์ 0% ผ่อน ${DEFAULT_MONTHS} งวด ดอกเบี้ย ${DEFAULT_RATE}% ต่อปี`;
  $('#emptyState').classList.toggle('hidden', list.length > 0);
}

/* =========================================================
   Modal รายละเอียดรถ
   ========================================================= */
const modal = $('#carModal');

function openModal(car) {
  const specs = [
    ['ปีรถ', car.year], ['เลขไมล์', mileageText(car)], ['เกียร์', car.gear ?? 'สอบถาม'],
    ['เชื้อเพลิง', car.fuel ?? 'สอบถาม'], ['เครื่องยนต์', car.engine ?? 'สอบถาม'], ['สี', car.color ?? 'สอบถาม'], ['ประเภท', TYPE_NAMES[car.type]]
  ];
  const reserved = car.status === 'reserved';

  $('#modalContent').innerHTML = `
    <div class="relative">
      ${photoBlock(car, 1200)}
      <button type="button" data-action="close" class="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-midnight/80 text-2xl text-white" aria-label="ปิด">&times;</button>
    </div>
    ${car.photos ? `<div class="thumbs">${car.photos.map((src, i) => `<button type="button" data-action="photo" data-src="${src}" aria-label="รูปที่ ${i + 1}" aria-pressed="${i === 0}"><img src="${src}" alt=""></button>`).join('')}</div>` : ''}
    <div class="p-5 md:p-7">
      <h3 id="modalTitle" class="text-2xl font-bold text-midnight">${car.name}</h3>
      <p class="mt-1 text-slate-500">${car.detail}</p>
      ${reserved ? '<p class="mt-3 rounded-lg bg-slate-100 px-4 py-2 text-sm">คันนี้มีผู้จองแล้ว ติดต่อร้านเพื่อหาคันใกล้เคียงได้ครับ</p>' : ''}
      <div class="mt-4 flex flex-wrap items-end justify-between gap-2 rounded-2xl bg-brandred p-5 text-white">
        <p><span class="block text-xs text-red-100">ราคาเงินสด</span><span class="text-3xl font-bold text-white">฿${money(car.price)}</span>${oldPriceText(car)}</p>
        <p class="text-sm">ผ่อนเริ่มต้น <strong class="text-xl">${money(startingMonthly(car))}</strong> บ./เดือน*</p>
      </div>
      <dl class="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
        ${specs.map(([label, value]) => `<div class="rounded-xl bg-cream p-3"><dt class="text-xs text-slate-400">${label}</dt><dd class="text-sm font-medium">${value}</dd></div>`).join('')}
      </dl>
      <p class="mt-3 text-xs text-slate-400">*ประมาณการที่ดาวน์ 0% ผ่อน ${DEFAULT_MONTHS} งวด ดอกเบี้ย ${DEFAULT_RATE}% ต่อปี ยังไม่รวม VAT</p>
      <div class="mt-5 grid gap-3 sm:grid-cols-3">
        <button type="button" data-action="line" class="btn-line ${LINE_ID ? '' : 'is-facebook'} px-4 py-3 sm:col-span-3">สนใจคันนี้ / สอบถามผ่าน ${CHAT_NAME}</button>
        <a href="tel:0818721283" class="btn-cta px-4 py-3">โทร 081-872-1283</a>
        <button type="button" data-action="calc" class="rounded-xl border border-midnight px-4 py-3 font-semibold text-midnight hover:bg-slate-100 sm:col-span-2">คำนวณค่างวดคันนี้</button>
      </div>
    </div>`;

  modal.dataset.carId = car.id;
  modal.showModal();
  modal.scrollTop = 0;
}

modal.addEventListener('click', (event) => {
  if (event.target === modal) return modal.close(); // คลิกพื้นหลัง
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (!action) return;
  const car = CARS.find((c) => c.id === modal.dataset.carId);

  if (action === 'close') modal.close();
  if (action === 'photo') {
    const button = event.target.closest('[data-action]');
    modal.querySelector('.car-photo img').src = button.dataset.src;
    modal.querySelectorAll('.thumbs button').forEach((b) => b.setAttribute('aria-pressed', b === button));
  }
  if (action === 'line') openLine(`สนใจรถ ${car.name} ปี ${car.year} ราคา ${money(car.price)} บาท`);
  if (action === 'calc') {
    modal.close();
    $('#loanCar').value = car.id;
    $('#loanCar').dispatchEvent(new Event('change'));
    $('#calculator').scrollIntoView();
  }
});

/* =========================================================
   ปุ่มแชท (LINE ถ้าตั้งค่าแล้ว ไม่งั้นใช้ Facebook)
   ========================================================= */
function openLine(message) {
  let url = MESSENGER_URL;
  if (LINE_ID) {
    const id = encodeURIComponent(LINE_ID);
    if (!LINE_ID.startsWith('@')) url = `https://line.me/ti/p/~${id}`;
    else if (message) url = `https://line.me/R/oaMessage/${id}/?${encodeURIComponent(message)}`; // เติมข้อความให้อัตโนมัติ
    else url = `https://line.me/R/ti/p/${id}`;
  }
  window.open(url, '_blank', 'noopener');
}

document.querySelectorAll('.js-line').forEach((button) => {
  button.addEventListener('click', () => openLine());
  if (LINE_ID) return;
  button.classList.add('is-facebook');
  button.querySelector('.js-chat-icon')?.classList.replace('fa-line', 'fa-facebook-messenger');
  const label = button.querySelector('.js-chat-label');
  if (label) label.textContent = 'ทักแชท Facebook';
  else button.setAttribute('aria-label', 'ทักแชท Facebook');
});

/* =========================================================
   เครื่องคำนวณค่างวด
   ========================================================= */
const loanPrice = $('#loanPrice');
const downRange = $('#downRange');
const downAmount = $('#downAmount');
const loanRate = $('#loanRate');
const priceRange = $('#priceRange');
const rateRange = $('#rateRange');

// ระบายสีแถบเลื่อนตามตำแหน่งปัจจุบัน
function paintRange(input) {
  const percent = (input.value - input.min) / (input.max - input.min) * 100;
  input.style.setProperty('--fill', `${percent}%`);
}
let downMode = 'percent'; // จำว่าผู้ใช้ปรับดาวน์แบบ % หรือกรอกเป็นบาทล่าสุด

function updateLoan() {
  const price = Math.max(Number(loanPrice.value) || 0, 0);
  let down;

  if (downMode === 'percent') {
    down = Math.round(price * downRange.value / 100);
    downAmount.value = down;
  } else {
    down = Math.min(Math.max(Number(downAmount.value) || 0, 0), price);
    downRange.value = price ? Math.round(down / price * 100) : 0;
  }

  const percent = price ? down / price * 100 : Number(downRange.value);
  $('#downPercentLabel').textContent = `${Number(percent.toFixed(1))}%`;

  const rate = Math.min(Math.max(Number(loanRate.value) || 0, 0), 30);
  const months = Number($('input[name="months"]:checked').value);
  const result = calculateLoan(price, down, rate, months);

  $('#resultFinance').textContent = money(result.finance);
  $('#resultMonthly').textContent = money(result.monthly);
  $('#resultInterest').textContent = `${money(result.interest)} บาท`;
  $('#resultTotal').textContent = `${money(result.total)} บาท`;
  $('#resultDown').textContent = `${money(down)} บาท`;
  $('#resultMonths').textContent = months;

  priceRange.value = price;
  rateRange.value = rate;
  [priceRange, downRange, rateRange].forEach(paintRange);
}

$('#loanCar').addEventListener('change', (event) => {
  const car = CARS.find((c) => c.id === event.target.value);
  if (car) loanPrice.value = car.price;
  else { loanPrice.value = ''; loanPrice.focus(); }
  // เปลี่ยนรถแล้วเงินดาวน์ที่กรอกเป็นบาทของคันเดิมจะไม่ตามมา
  if (downMode === 'amount') { downMode = 'percent'; downRange.value = 0; }
  updateLoan();
});

loanPrice.addEventListener('input', () => { $('#loanCar').value = ''; updateLoan(); });
downRange.addEventListener('input', () => { downMode = 'percent'; updateLoan(); });
downAmount.addEventListener('input', () => { downMode = 'amount'; updateLoan(); });
// ออกจากช่องแล้วปรับตัวเลขให้ไม่เกินราคารถ
downAmount.addEventListener('change', () => {
  downAmount.value = Math.min(Math.max(Number(downAmount.value) || 0, 0), Number(loanPrice.value) || 0);
});
loanRate.addEventListener('input', updateLoan);
priceRange.addEventListener('input', () => {
  loanPrice.value = priceRange.value;
  loanPrice.dispatchEvent(new Event('input'));
});
rateRange.addEventListener('input', () => { loanRate.value = rateRange.value; updateLoan(); });
document.querySelectorAll('input[name="months"]').forEach((radio) => radio.addEventListener('change', updateLoan));
$('#loanForm').addEventListener('submit', (event) => event.preventDefault());

/* =========================================================
   เมนู ตัวกรอง และอื่น ๆ
   ========================================================= */
const menuButton = $('#menuButton');
const mobileMenu = $('#mobileMenu');

function setMenu(open) {
  $('#siteHeader').classList.toggle('is-open', open);
  mobileMenu.classList.toggle('hidden', !open);
  menuButton.setAttribute('aria-expanded', open);
}
menuButton.addEventListener('click', () => setMenu(mobileMenu.classList.contains('hidden')));
mobileMenu.addEventListener('click', (event) => { if (event.target.closest('a')) setMenu(false); });

$('#filterForm').addEventListener('input', renderCars);
$('#filterForm').addEventListener('change', renderCars);
$('#filterForm').addEventListener('submit', (event) => event.preventDefault());
$('#filterForm').addEventListener('reset', () => setTimeout(renderCars));

$('#carGrid').addEventListener('click', (event) => {
  const card = event.target.closest('[data-id]');
  if (card) openModal(CARS.find((c) => c.id === card.dataset.id));
});

// สถานะเปิด/ปิดร้านตามเวลาประเทศไทย
const bangkokHour = Number(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Bangkok' }).format(new Date()));
const isOpen = bangkokHour >= 8 && bangkokHour < 17;
$('#openStatus').textContent = isOpen ? 'เปิดอยู่' : 'ปิดแล้ว';
$('#openStatus').classList.add(...(isOpen ? ['bg-green-500/20', 'text-green-300'] : ['bg-red-500/20', 'text-red-300']));

$('#year').textContent = new Date().getFullYear() + 543;

/* =========================================================
   โหลดรถจากระบบหลังบ้าน (ถ้าตั้งค่าใน config.js) แล้วค่อยแสดงผล
   ========================================================= */
// ตัดอักขระที่ทำให้ HTML เพี้ยนออกจากข้อความที่กรอกในหลังบ้าน
const clean = (text) => text == null ? null : String(text).replace(/[<>]/g, '').replace(/"/g, '”');

function fromDatabase(row) {
  const photos = row.photos.map(clean);
  return {
    id: row.id, name: clean(row.name), type: row.type, year: row.year, price: row.price, oldPrice: row.old_price,
    mileage: row.mileage, gear: clean(row.gear), fuel: clean(row.fuel), engine: clean(row.engine), color: clean(row.color),
    detail: clean(row.detail) ?? '', status: row.stock === 'reserved' ? 'reserved' : row.badge,
    img: photos[0], photos: photos.length > 1 ? photos : null, fit: row.fit
  };
}

async function loadCars() {
  if (!SUPABASE_URL || !SUPABASE_KEY) return;
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/cars?select=*&stock=in.(available,reserved)&order=created_at.desc`,
      { headers: { apikey: SUPABASE_KEY }, signal: AbortSignal.timeout(6000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    CARS = (await response.json()).map(fromDatabase);
    $('#priceNote')?.remove();
  } catch (error) {
    console.warn('โหลดข้อมูลรถไม่ได้ ใช้ข้อมูลสำรองในไฟล์แทน', error);
  }
}

loanRate.value = DEFAULT_RATE;
loadCars().then(() => {
  $('#loanCar').insertAdjacentHTML('beforeend',
    CARS.map((car) => `<option value="${car.id}">${car.name} (${car.year}) — ฿${money(car.price)}</option>`).join(''));
  $('#loanCar').value = CARS[0]?.id ?? '';
  loanPrice.value = CARS[0]?.price ?? 300000;
  updateLoan();
  renderCars();
});

// Navbar เบลอพื้นหลังเมื่อเลื่อนลง
const onScroll = () => $('#siteHeader').classList.toggle('is-scrolled', window.scrollY > 20);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Fade-in เมื่อเลื่อนถึงแต่ละส่วน
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.reveal').forEach((section) => observer.observe(section));
  document.documentElement.classList.add('js-reveal');
}

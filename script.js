/* =========================================================
   ตั้งค่าร้าน — แก้ตรงนี้
   ========================================================= */
// ใส่ LINE ID ของร้าน เช่น '@sathianyon' (ขึ้นต้น @ = LINE Official) หรือ 'myid' (ไอดีส่วนตัว)
const LINE_ID = '';
const DEFAULT_RATE = 5.5;   // ดอกเบี้ยคงที่ต่อปี (%) ใช้คิดค่างวดเริ่มต้น
const DEFAULT_MONTHS = 84;

/* =========================================================
   ข้อมูลรถ (ตัวอย่าง) — เพิ่ม/ลบ/แก้ได้
   type: pickup | sedan | suv      status: new | free | reserved
   ========================================================= */
const CARS = [
  { id: 'dmax', name: 'Isuzu D-Max 1.9 Z Cab4', type: 'pickup', year: 2020, mileage: 68000, gear: 'ธรรมดา', price: 559000, status: 'free',
    img: '1772375969885-5bdf9d12ab9a', engine: 'ดีเซล 1.9 ลิตร เทอร์โบ', fuel: 'ดีเซล', color: 'ดำ', drive: 'ขับเคลื่อนล้อหลัง', seats: 5,
    detail: 'กระบะ 4 ประตู ประหยัดน้ำมัน เหมาะทั้งใช้งานและครอบครัว' },
  { id: 'revo', name: 'Toyota Hilux Revo 2.4 Prerunner', type: 'pickup', year: 2019, mileage: 85000, gear: 'อัตโนมัติ', price: 589000, status: 'new',
    img: '1631377875413-b1e3e660bfa2', engine: 'ดีเซล 2.4 ลิตร เทอร์โบ', fuel: 'ดีเซล', color: 'เทาเงิน', drive: 'ยกสูง ขับเคลื่อนล้อหลัง', seats: 5,
    detail: 'ตัวยกสูง ช่วงล่างแน่น ลุยงานสวนงานไร่ได้สบาย' },
  { id: 'triton', name: 'Mitsubishi Triton 2.4 Double Cab', type: 'pickup', year: 2018, mileage: 102000, gear: 'ธรรมดา', price: 389000, status: 'free',
    img: '1767566342233-93f6ca49eb90', engine: 'ดีเซล 2.4 ลิตร เทอร์โบ', fuel: 'ดีเซล', color: 'ขาว', drive: 'ขับเคลื่อน 4 ล้อ', seats: 5,
    detail: 'กระบะแกร่ง ราคาเบา เหมาะกับงานบรรทุกและทางลูกรัง' },
  { id: 'city', name: 'Honda City 1.0 Turbo SV', type: 'sedan', year: 2021, mileage: 42000, gear: 'อัตโนมัติ', price: 439000, status: 'new',
    img: '1594070319944-7c0cbebb6f58', engine: 'เบนซิน 1.0 ลิตร เทอร์โบ', fuel: 'เบนซิน / E20', color: 'ดำ', drive: 'ขับเคลื่อนล้อหน้า', seats: 5,
    detail: 'เก๋งซีดานยอดนิยม ห้องโดยสารกว้าง ขับสนุกและประหยัด' },
  { id: 'mazda2', name: 'Mazda 2 1.3 Skyactiv Sports', type: 'sedan', year: 2020, mileage: 55000, gear: 'อัตโนมัติ', price: 369000, status: 'free',
    img: '1684734184331-439ade2d8f84', engine: 'เบนซิน 1.3 ลิตร', fuel: 'เบนซิน / E20', color: 'แดง', drive: 'ขับเคลื่อนล้อหน้า', seats: 5,
    detail: 'แฮทช์แบ็กดีไซน์สวย คล่องตัว เหมาะกับขับในเมือง' },
  { id: 'ativ', name: 'Toyota Yaris Ativ 1.2 G', type: 'sedan', year: 2019, mileage: 61000, gear: 'อัตโนมัติ', price: 329000, status: 'reserved',
    img: '1596429916858-6f97b5b9cf48', engine: 'เบนซิน 1.2 ลิตร', fuel: 'เบนซิน / E20', color: 'ขาว', drive: 'ขับเคลื่อนล้อหน้า', seats: 5,
    detail: 'อีโคคาร์ ดูแลง่าย ค่าบำรุงรักษาไม่แพง' },
  { id: 'fortuner', name: 'Toyota Fortuner 2.4 V', type: 'suv', year: 2020, mileage: 73000, gear: 'อัตโนมัติ', price: 929000, status: 'new',
    img: '1670054953044-2605dbd0d747', engine: 'ดีเซล 2.4 ลิตร เทอร์โบ', fuel: 'ดีเซล', color: 'ขาวมุก', drive: 'ขับเคลื่อนล้อหลัง', seats: 7,
    detail: 'PPV 7 ที่นั่ง นั่งสบายทั้งครอบครัว เดินทางไกลมั่นใจ' },
  { id: 'fortuner-trd', name: 'Toyota Fortuner 2.8 TRD', type: 'suv', year: 2018, mileage: 96000, gear: 'อัตโนมัติ', price: 789000, status: 'free',
    img: '1664783856972-ac9922d7b2d3', engine: 'ดีเซล 2.8 ลิตร เทอร์โบ', fuel: 'ดีเซล', color: 'ขาว', drive: 'ขับเคลื่อน 4 ล้อ', seats: 7,
    detail: 'เครื่องใหญ่ แรงบิดดี พร้อมชุดแต่งสปอร์ต' }
];

const TYPE_NAMES = { pickup: 'รถกระบะ', sedan: 'รถเก๋ง', suv: 'รถ SUV/PPV' };
const STATUS_NAMES = { new: 'เข้าใหม่', free: 'ฟรีดาวน์', reserved: 'จองแล้ว' };

/* =========================================================
   ฟังก์ชันช่วย
   ========================================================= */
const $ = (selector) => document.querySelector(selector);
const money = (n) => Math.round(n).toLocaleString('th-TH');
const photo = (id, width) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&h=${Math.round(width * 0.625)}&q=75`;

// ดอกเบี้ยแบบคงที่ (Flat Rate) ตามที่ใช้กับเช่าซื้อรถ
function calculateLoan(price, down, ratePerYear, months) {
  const finance = Math.max(price - down, 0);
  const interest = finance * (ratePerYear / 100) * (months / 12);
  const total = finance + interest;
  return { finance, interest, total, monthly: Math.ceil(total / months) };
}

const startingMonthly = (car) => calculateLoan(car.price, 0, DEFAULT_RATE, DEFAULT_MONTHS).monthly;

// รูปโหลดไม่ได้จะซ่อนรูป แล้วเห็นชื่อรุ่นบนพื้นน้ำเงินแทน
const photoBlock = (car, width) => `
  <div class="car-photo">
    <span class="fallback">${car.name}</span>
    <img src="${photo(car.img, width)}" alt="${car.name}" loading="lazy" onerror="this.remove()">
    <span class="badge badge-${car.status}">${STATUS_NAMES[car.status]}</span>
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
      <span class="flex flex-1 flex-col p-4">
        <span class="text-xs text-slate-400">${TYPE_NAMES[car.type]}</span>
        <span class="font-semibold text-brand-900">${car.name}</span>
        <span class="mt-2 flex flex-wrap gap-1.5 text-xs text-slate-600">
          <span class="rounded bg-slate-100 px-2 py-0.5">ปี ${car.year}</span>
          <span class="rounded bg-slate-100 px-2 py-0.5">${money(car.mileage)} กม.</span>
          <span class="rounded bg-slate-100 px-2 py-0.5">เกียร์${car.gear}</span>
        </span>
        <span class="mt-auto block pt-4">
          <span class="block text-2xl font-bold text-cta-600">฿${money(car.price)}</span>
          <span class="block text-sm text-slate-500">ผ่อนเริ่มต้น <strong class="text-brand-800">${money(startingMonthly(car))}</strong> บ./เดือน*</span>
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
    ['ปีรถ', car.year], ['เลขไมล์', `${money(car.mileage)} กม.`], ['เกียร์', car.gear],
    ['เครื่องยนต์', car.engine], ['เชื้อเพลิง', car.fuel], ['ระบบขับเคลื่อน', car.drive],
    ['สี', car.color], ['ที่นั่ง', `${car.seats} ที่นั่ง`], ['ประเภท', TYPE_NAMES[car.type]]
  ];
  const reserved = car.status === 'reserved';

  $('#modalContent').innerHTML = `
    <div class="relative">
      ${photoBlock(car, 1200)}
      <button type="button" data-action="close" class="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-brand-950/80 text-2xl text-white" aria-label="ปิด">&times;</button>
    </div>
    <div class="p-5 md:p-7">
      <h3 id="modalTitle" class="text-2xl font-bold text-brand-900">${car.name}</h3>
      <p class="mt-1 text-slate-500">${car.detail}</p>
      ${reserved ? '<p class="mt-3 rounded-lg bg-slate-100 px-4 py-2 text-sm">คันนี้มีผู้จองแล้ว ติดต่อร้านเพื่อหาคันใกล้เคียงได้ครับ</p>' : ''}
      <div class="mt-4 flex flex-wrap items-end justify-between gap-2 rounded-xl bg-brand-900 p-4 text-white">
        <p><span class="block text-xs text-red-100">ราคาเงินสด</span><span class="text-3xl font-bold text-gold-400">฿${money(car.price)}</span></p>
        <p class="text-sm">ผ่อนเริ่มต้น <strong class="text-xl">${money(startingMonthly(car))}</strong> บ./เดือน*</p>
      </div>
      <dl class="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
        ${specs.map(([label, value]) => `<div class="rounded-lg border border-slate-200 p-3"><dt class="text-xs text-slate-400">${label}</dt><dd class="text-sm font-medium">${value}</dd></div>`).join('')}
      </dl>
      <p class="mt-3 text-xs text-slate-400">*ประมาณการที่ดาวน์ 0% ผ่อน ${DEFAULT_MONTHS} งวด ดอกเบี้ย ${DEFAULT_RATE}% ต่อปี ยังไม่รวม VAT</p>
      <div class="mt-5 grid gap-3 sm:grid-cols-3">
        <button type="button" data-action="line" class="btn-line px-4 py-3 sm:col-span-3">สนใจคันนี้ / สอบถามผ่าน LINE</button>
        <a href="tel:0818721283" class="btn-cta px-4 py-3">โทร 081-872-1283</a>
        <button type="button" data-action="calc" class="rounded-lg border border-brand-900 px-4 py-3 font-semibold text-brand-900 hover:bg-slate-100 sm:col-span-2">คำนวณค่างวดคันนี้</button>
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
  if (action === 'line') openLine(`สนใจรถ ${car.name} ปี ${car.year} ราคา ${money(car.price)} บาท`);
  if (action === 'calc') {
    modal.close();
    $('#loanCar').value = car.id;
    $('#loanCar').dispatchEvent(new Event('change'));
    $('#calculator').scrollIntoView();
  }
});

/* =========================================================
   LINE
   ========================================================= */
let toastTimer;
function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  if (toast.matches(':popover-open')) toast.hidePopover(); // เปิดใหม่ให้อยู่ชั้นบนสุด
  toast.showPopover();
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.hidePopover(), 4000);
}

function openLine(message) {
  if (!LINE_ID) return showToast('ยังไม่เปิดใช้ LINE กรุณาโทร 081-872-1283');

  const id = encodeURIComponent(LINE_ID);
  let url;
  if (!LINE_ID.startsWith('@')) url = `https://line.me/ti/p/~${id}`;
  else if (message) url = `https://line.me/R/oaMessage/${id}/?${encodeURIComponent(message)}`; // เติมข้อความให้อัตโนมัติ
  else url = `https://line.me/R/ti/p/${id}`;
  window.open(url, '_blank', 'noopener');
}

document.querySelectorAll('.js-line').forEach((button) => button.addEventListener('click', () => openLine()));

/* =========================================================
   เครื่องคำนวณค่างวด
   ========================================================= */
const loanPrice = $('#loanPrice');
const downRange = $('#downRange');
const downAmount = $('#downAmount');
const loanRate = $('#loanRate');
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
}

$('#loanCar').insertAdjacentHTML('beforeend',
  CARS.map((car) => `<option value="${car.id}">${car.name} (${car.year}) — ฿${money(car.price)}</option>`).join(''));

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
document.querySelectorAll('input[name="months"]').forEach((radio) => radio.addEventListener('change', updateLoan));
$('#loanForm').addEventListener('submit', (event) => event.preventDefault());

/* =========================================================
   เมนู ตัวกรอง และอื่น ๆ
   ========================================================= */
const menuButton = $('#menuButton');
const mobileMenu = $('#mobileMenu');

function setMenu(open) {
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

// ค่าเริ่มต้น
loanRate.value = DEFAULT_RATE;
$('#loanCar').value = CARS[0].id;
loanPrice.value = CARS[0].price;
updateLoan();
renderCars();

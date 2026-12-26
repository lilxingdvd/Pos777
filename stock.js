document.querySelector('nav').insertAdjacentHTML('beforeend',
  '<a href="#/stock">สต็อก</a><a href="#/purchases">รับเข้า</a>');
document.body.insertAdjacentHTML('beforeend', `
<section id="stock" hidden>
  <input id="sCode" placeholder="บาร์โค้ด">
  <input id="sQty" type="number" placeholder="จำนวนที่นับได้จริง">
  <button id="sSave">ปรับสต็อก</button>
  <ul id="sList"></ul>
</section>
<section id="purchases" hidden>
  <input id="bCode" placeholder="บาร์โค้ด">
  <input id="bQty" type="number" placeholder="จำนวนชิ้นที่รับ">
  <input id="bCost" type="number" placeholder="ต้นทุนต่อชิ้น">
  <button id="bSave">รับสินค้าเข้า</button>
</section>`);

let buyId = null;

function drawStock(items) {
  $('sList').replaceChildren(...items.map(x =>
    row(`${x.name}: ${x.qty}${x.qty <= 5 ? ' (ใกล้หมด)' : ''}`, 'เลือก',
      () => { $('sCode').value = x.barcode; })));
}

const baseFound = found;
found = code => {
  const p = products.find(x => x.barcode === code);
  if (location.hash === '#/stock') $('sCode').value = code;
  else if (location.hash === '#/purchases') {
    $('bCode').value = code; buyId = null;
    $('bCost').value = p ? p.cost : '';
    say(p ? p.name : 'ไม่พบสินค้า ให้เพิ่มที่หน้าสินค้าก่อน');
  } else baseFound(code);
};

async function extraRoute() {
  const page = location.hash.slice(2);
  $('stock').hidden = page !== 'stock';
  $('purchases').hidden = page !== 'purchases';
  if (page !== 'stock' && page !== 'purchases') return;
  $('pos').hidden = true;
  if (page === 'stock' && localStorage.url) {
    try { drawStock(await api('stock')); } catch (e) { say('ผิดพลาด: ' + e.message); }
  }
}

$('sSave').onclick = () => run(async () => {
  if ($('sQty').value === '') return say('กรอกจำนวนก่อน');
  drawStock(await api('adjust', { barcode: $('sCode').value.trim(), counted: $('sQty').value }));
  $('sCode').value = $('sQty').value = '';
  say('ปรับแล้ว');
});

for (const id of ['bCode', 'bQty', 'bCost']) $(id).oninput = () => { buyId = null; };

$('bSave').onclick = () => run(async () => {
  if ($('bCost').value === '') return say('กรอกต้นทุนก่อน');
  buyId = buyId || 'b' + Date.now().toString(36);
  await api('buy', { id: buyId, barcode: $('bCode').value.trim(), qty: $('bQty').value, cost: $('bCost').value });
  buyId = null;
  $('bCode').value = $('bQty').value = $('bCost').value = '';
  products = await api('list'); draw();
  say('รับเข้าแล้ว');
});

addEventListener('hashchange', extraRoute);
extraRoute();
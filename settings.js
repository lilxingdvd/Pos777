$('settings').insertAdjacentHTML('beforeend', `
  <hr>
  <input id="shopName" placeholder="ชื่อร้าน">
  <input id="lowStock" type="number" placeholder="เตือนเมื่อเหลือไม่เกิน (ชิ้น)">
  <button id="shopSave">บันทึกข้อมูลร้าน</button>`);

let lowStock = 5;

function applySettings(s) {
  lowStock = s.lowStock;
  document.title = s.shopName;
  $('shopName').value = s.shopName;
  $('lowStock').value = s.lowStock;
}

drawStock = items => {
  $('sList').replaceChildren(...items.map(x =>
    row(`${x.name}: ${x.qty}${x.qty <= lowStock ? ' (ใกล้หมด)' : ''}`, 'เลือก',
      () => { $('sCode').value = x.barcode; })));
};

async function loadSettings() {
  if (!localStorage.url) return;
  try {
    applySettings(await api('getSettings'));
    if (location.hash === '#/stock') drawStock(await api('stock'));
  } catch (e) { say('ผิดพลาด: ' + e.message); }
}

$('shopSave').onclick = () => run(async () => {
  applySettings(await api('saveSettings', {
    shopName: $('shopName').value, lowStock: $('lowStock').value
  }));
  say('บันทึกแล้ว');
});

$('connect').addEventListener('click', loadSettings);
loadSettings();
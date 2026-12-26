document.querySelector('nav').insertAdjacentHTML('beforeend',
  '<a href="#/expenses">รายจ่าย</a><a href="#/reports">รายงาน</a>');
document.querySelector('nav').style.flexWrap = 'wrap';
document.body.insertAdjacentHTML('beforeend', `
<section id="expenses" hidden>
  <input id="eName" placeholder="รายการ เช่น ค่าไฟ">
  <input id="eAmount" type="number" placeholder="จำนวนเงิน">
  <button id="eSave">บันทึกรายจ่าย</button>
</section>
<section id="reports" hidden>
  <label>ตั้งแต่ <input id="rFrom" type="date"></label>
  <label>ถึง <input id="rTo" type="date"></label>
  <button id="rShow">ดูรายงาน</button>
  <pre id="rOut"></pre>
</section>`);

let expenseId = null;
$('rFrom').value = $('rTo').value = new Date().toLocaleDateString('sv');
$('eName').oninput = $('eAmount').oninput = () => { expenseId = null; };

$('eSave').onclick = () => run(async () => {
  expenseId = expenseId || 'e' + Date.now().toString(36);
  await api('expense', { id: expenseId, name: $('eName').value, amount: $('eAmount').value });
  expenseId = null;
  $('eName').value = $('eAmount').value = '';
  say('บันทึกรายจ่ายแล้ว');
});

$('rShow').onclick = () => run(async () => {
  const r = await api('report', { from: $('rFrom').value, to: $('rTo').value });
  $('rOut').textContent =
    `จำนวนบิล: ${r.bills}\nยอดขาย: ${r.sales}\nต้นทุนสินค้าที่ขาย: ${r.cost}\n` +
    `กำไรขั้นต้น: ${r.gross}\nรายจ่าย: ${r.expenses}\nกำไรสุทธิ: ${r.net}`;
  say();
});

function reportRoute() {
  const page = location.hash.slice(2);
  const mine = page === 'expenses' || page === 'reports';
  $('expenses').hidden = page !== 'expenses';
  $('reports').hidden = page !== 'reports';
  if (mine) { $('pos').hidden = true; $('scan').hidden = true; }
}
addEventListener('hashchange', reportRoute);
reportRoute();
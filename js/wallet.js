/* =========================================================
   SWEET GACHA — Wallet / เติมเงิน
   เรียก SG.api.wallet.topup() → Payment adapter (mock)
   ========================================================= */
SG.app.ready(async function (user) {
  const U = SG.util, app = SG.app;
  const METHODS = [
    { id: 'promptpay', label: 'PromptPay', color: '#1b4d89', short: 'PP' },
    { id: 'card', label: 'บัตรเครดิต', color: '#c48a96', short: 'VISA' },
    { id: 'truemoney', label: 'TrueMoney', color: '#e07a2f', short: 'TM' }
  ];
  let amount = Number(new URLSearchParams(location.search).get('amount')) || 500;
  let method = 'promptpay';

  const amountGrid = document.getElementById('amountGrid');
  const custom = document.getElementById('customAmount');
  const hint = document.getElementById('amountHint');

  function renderAmounts() {
    amountGrid.innerHTML = SG.config.topupOptions.map(a => `
      <button type="button" class="amount-opt ${a === amount ? 'active' : ''}" data-amt="${a}">${U.money(a)}<small>= ${Math.floor(a / 100)} Spin</small></button>`).join('');
    if (!SG.config.topupOptions.includes(amount)) custom.value = amount;
    hint.textContent = 'ขั้นต่ำ ' + U.money(SG.config.topupMin) + ' · สูงสุด ' + U.money(SG.config.topupMax) + ' ต่อครั้ง';
    document.getElementById('topupBtn').textContent = 'เติมเงิน ' + U.money(amount);
  }
  amountGrid.addEventListener('click', e => {
    const b = e.target.closest('[data-amt]'); if (!b) return;
    amount = Number(b.dataset.amt); custom.value = ''; renderAmounts();
  });
  custom.addEventListener('input', () => {
    const v = Number(custom.value);
    if (v > 0) { amount = v; amountGrid.querySelectorAll('.amount-opt').forEach(x => x.classList.remove('active')); document.getElementById('topupBtn').textContent = 'เติมเงิน ' + U.money(v); }
  });

  const methodGrid = document.getElementById('methodGrid');
  methodGrid.innerHTML = METHODS.map(m => `
    <button type="button" class="method-opt ${m.id === method ? 'active' : ''}" data-m="${m.id}">
      <span class="m-ic" style="background:${m.color}">${m.short}</span>${m.label}</button>`).join('');
  methodGrid.addEventListener('click', e => {
    const b = e.target.closest('[data-m]'); if (!b) return;
    method = b.dataset.m;
    methodGrid.querySelectorAll('.method-opt').forEach(x => x.classList.toggle('active', x === b));
  });

  /* QR จำลอง (ลายตาราง deterministic จาก reference) — ไม่ใช่ QR จริง */
  function fakeQR(seed) {
    let h = 0; for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const n = 25; let cells = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const finder = (x < 7 && y < 7) || (x > n - 8 && y < 7) || (x < 7 && y > n - 8);
      let on;
      if (finder) { const fx = x > n - 8 ? x - (n - 7) : x, fy = y > n - 8 ? y - (n - 7) : y; on = fx === 0 || fy === 0 || fx === 6 || fy === 6 || (fx > 1 && fx < 5 && fy > 1 && fy < 5); }
      else { h = (h * 1103515245 + 12345) >>> 0; on = (h >>> 16) % 2 === 0; }
      if (on) cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
    }
    return `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" xmlns="http://www.w3.org/2000/svg"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><g fill="#4a3b3f">${cells}</g></svg>`;
  }

  function payDialog() {
    return new Promise(resolve => {
      const m = METHODS.find(x => x.id === method);
      const ref = 'SG' + Date.now().toString(36).toUpperCase();
      let body = '';
      if (method === 'promptpay') {
        body = `<div class="qr-box">${fakeQR(ref)}<b>${U.money(amount)}</b><span class="small muted">สแกนเพื่อชำระ (QR จำลองสำหรับ Demo) · Ref ${ref}</span></div>`;
      } else if (method === 'card') {
        body = `<div class="field"><label>หมายเลขบัตร</label><input class="input" value="4242 4242 4242 4242" inputmode="numeric"></div>
          <div class="grid grid-2" style="gap:0 14px"><div class="field"><label>วันหมดอายุ</label><input class="input" value="12/30"></div><div class="field"><label>CVV</label><input class="input" value="123" type="password"></div></div>
          <p class="small muted">Demo: ไม่มีการส่งข้อมูลบัตรไปที่ใด</p>`;
      } else {
        body = `<div class="field"><label>เบอร์ TrueMoney Wallet</label><input class="input" value="0812345678" inputmode="tel"></div><p class="small muted">Demo: ระบบจะจำลองการอนุมัติการชำระเงิน</p>`;
      }
      let settled = false;
      app.modal({
        title: 'ชำระเงินผ่าน ' + m.label,
        body: `<p>ยอดชำระ <b style="font-size:1.3rem;color:var(--rose-700)">${U.money(amount)}</b></p>${body}`,
        actions: `<button class="btn btn-ghost" data-close>ยกเลิก</button><button class="btn" data-pay>${method === 'promptpay' ? 'ฉันชำระเงินแล้ว' : 'ชำระเงิน'}</button>`,
        onOpen(el, close) {
          const pay = el.querySelector('[data-pay]');
          pay.addEventListener('click', () => app.withLoading(pay, async () => {
            try {
              const r = await SG.api.wallet.topup({ amount, method });
              settled = true; close(); resolve(r);
            } catch (ex) { app.handleError(ex); }
          }));
          el.addEventListener('click', e => {
            if (!settled && (e.target === el || e.target.closest('[data-close]') || e.target.closest('.modal-close'))) resolve(null);
          });
        }
      });
    });
  }

  document.getElementById('topupForm').addEventListener('submit', async e => {
    e.preventDefault();
    const err = document.getElementById('topupError'); err.textContent = '';
    if (!(amount >= SG.config.topupMin)) { err.textContent = 'เติมเงินขั้นต่ำ ' + U.money(SG.config.topupMin); return; }
    if (amount > SG.config.topupMax) { err.textContent = 'เติมเงินสูงสุดครั้งละ ' + U.money(SG.config.topupMax); return; }
    const r = await payDialog();
    if (!r) return;
    await app.refreshUser();
    app.toast('เติมเงินสำเร็จ ' + U.money(r.transaction.amount), 'success');
    app.modal({
      title: 'เติมเงินสำเร็จ',
      body: `<div class="center"><div style="width:110px;margin:0 auto 12px">${SG.icons.get('giftcard')}</div>
        <p>เติมเงิน <b>${U.money(r.transaction.amount)}</b> เรียบร้อยแล้ว<br>ยอดคงเหลือ <b>${U.money(r.balance)}</b></p>
        <p class="small muted">เลขอ้างอิง ${U.esc(r.transaction.reference)}</p></div>`,
      actions: `<button class="btn btn-ghost" data-close>ปิด</button><a class="btn" href="buy-spin.html">ซื้อ Spin เลย</a>`
    });
    renderTx();
  });

  const TYPE = { topup: 'เติมเงิน', purchase: 'ซื้อ Spin', adjust: 'ปรับโดยแอดมิน' };
  async function renderTx() {
    const rows = await SG.api.wallet.transactions();
    document.getElementById('sumTopup').textContent = U.money(rows.filter(t => t.type === 'topup').reduce((s, t) => s + t.amount, 0));
    document.getElementById('sumSpent').textContent = U.money(rows.filter(t => t.type === 'purchase').reduce((s, t) => s - t.amount, 0));
    const el = document.getElementById('walletTx');
    if (!rows.length) { el.innerHTML = app.empty('giftcard', 'ยังไม่มีรายการ', 'เติมเงินครั้งแรกเพื่อเริ่มต้นเลยค่ะ'); return; }
    el.innerHTML = '<div class="feed">' + rows.slice(0, 8).map(t => `
      <div class="feed-item">
        <div class="fi-img">${SG.icons.get(t.type === 'topup' ? 'giftcard' : t.type === 'purchase' ? 'capsule' : 'mirror')}</div>
        <div class="fi-text"><b>${TYPE[t.type] || t.type}${t.packageName ? ' · ' + U.esc(t.packageName) : ''}</b><span class="muted">${U.date(t.createdAt)}${t.spins ? ' · ' + (t.spins > 0 ? '+' : '') + t.spins + ' Spin' : ''}</span></div>
        <span class="${t.amount >= 0 ? 'amount-pos' : 'amount-neg'}">${t.amount >= 0 ? '+' : '−'}${U.money(Math.abs(t.amount))}</span>
      </div>`).join('') + '</div>';
  }

  renderAmounts();
  renderTx();
});

/* SWEET GACHA — Buy Spin page */
SG.app.ready(async function (user) {
  const U = SG.util, app = SG.app, ic = SG.icons.get;
  const list = document.getElementById('packageList');
  if (!user) {
    document.getElementById('buyStatus').innerHTML = `<div><b style="color:var(--rose-700)">กรุณาเข้าสู่ระบบ</b><p class="small muted" style="margin:0">เพื่อซื้อ Spin และหมุน Gacha</p></div><a href="login.html?next=buy-spin.html" class="btn">เข้าสู่ระบบ</a>`;
  }
  const pkgs = await SG.api.shop.packages();
  const icons = ['teacup', 'teaset', 'tiered', 'luxurybox', 'teapot'];
  const basePer = pkgs.length ? pkgs[0].price / pkgs[0].spins : 100;

  list.innerHTML = pkgs.map((p, i) => {
    const per = p.price / p.spins;
    const save = basePer > per ? Math.round((1 - per / basePer) * 100) : 0;
    return `
    <div class="card framed package card-hover ${p.badge === 'ยอดนิยม' ? 'featured' : ''}">
      ${p.badge ? `<span class="pk-badge">${U.esc(p.badge)}</span>` : ''}
      <div class="pk-ic">${ic(icons[i] || 'teapot')}</div>
      <div class="pk-name">${U.esc(p.name)}</div>
      <div class="pk-spins">${p.spins} <small>SPIN${p.spins > 1 ? 'S' : ''}</small></div>
      <div class="pk-price">${U.money(p.price)}</div>
      <div class="pk-unit">เฉลี่ย ${U.money(per)} / Spin${save ? ` · ประหยัด ${save}%` : ''}</div>
      <button class="btn ${p.badge === 'ยอดนิยม' ? 'btn-gold' : ''}" data-buy="${p.id}">ซื้อแพ็กเกจนี้</button>
    </div>`;
  }).join('') || app.empty('teapot', 'ยังไม่มีแพ็กเกจ', 'ผู้ดูแลระบบยังไม่ได้เปิดขายแพ็กเกจ');

  list.addEventListener('click', e => {
    const b = e.target.closest('[data-buy]');
    if (!b) return;
    if (!app.user) return app.go('login.html?next=buy-spin.html');
    const p = pkgs.find(x => x.id === b.dataset.buy);
    const bal = app.user.balance;
    const enough = bal >= p.price;
    app.modal({
      title: 'ยืนยันการซื้อ ' + U.esc(p.name),
      body: `
        <div style="display:flex;gap:18px;align-items:center;margin-bottom:12px">
          <div style="width:84px;flex-shrink:0">${ic('teaset')}</div>
          <div><div style="font-family:var(--font-display);font-size:2rem;color:var(--rose-700);line-height:1">${p.spins} Spins</div><div class="muted">ราคา ${U.money(p.price)}</div></div>
        </div>
        <div class="table-wrap"><table class="table" style="min-width:0"><tbody>
          <tr><td>ยอดเงินปัจจุบัน</td><td class="num">${U.money(bal)}</td></tr>
          <tr><td>ชำระ</td><td class="num amount-neg">− ${U.money(p.price)}</td></tr>
          <tr><td><b>คงเหลือหลังซื้อ</b></td><td class="num"><b>${U.money(bal - p.price)}</b></td></tr>
        </tbody></table></div>
        ${enough ? '' : '<p class="form-error" style="margin-top:12px">ยอดเงินไม่พอ กรุณาเติมเงินก่อน</p>'}`,
      actions: enough
        ? `<button class="btn btn-ghost" data-close>ยกเลิก</button><button class="btn" data-confirm>ยืนยันการซื้อ</button>`
        : `<button class="btn btn-ghost" data-close>ปิด</button><a class="btn" href="wallet.html?amount=${Math.ceil(p.price - bal)}">ไปเติมเงิน</a>`,
      onOpen(el, close) {
        const c = el.querySelector('[data-confirm]');
        if (c) c.addEventListener('click', () => app.withLoading(c, async () => {
          try {
            const r = await SG.api.shop.buy({ packageId: p.id });
            await app.refreshUser();
            close();
            app.modal({
              title: 'ซื้อ Spin สำเร็จ',
              body: `<div class="center"><div style="width:120px;margin:0 auto 10px">${ic('luxurybox')}</div><p>ได้รับ <b>${p.spins} Spins</b> แล้ว · Spin คงเหลือ <b>${r.spins}</b></p></div>`,
              actions: `<button class="btn btn-ghost" data-close>ซื้อเพิ่ม</button><a class="btn" href="gacha.html">ไปหมุน Gacha</a>`
            });
          } catch (ex) { app.handleError(ex); }
        }));
      }
    });
  });
});

/* SWEET GACHA — History page */
SG.app.ready(async function () {
  const U = SG.util, app = SG.app, ic = SG.icons.get, tiers = SG.config.tiers;
  const TYPE = { topup: 'เติมเงิน', purchase: 'ซื้อ Spin', adjust: 'ปรับโดยแอดมิน' };
  let tab = location.hash === '#transactions' ? 'transactions' : 'spins';
  let filter = 'ALL';
  const [spins, txs, stats] = await Promise.all([SG.api.history.spins(), SG.api.history.transactions(), SG.api.history.stats()]);

  document.getElementById('historyStats').innerHTML = [
    ['จำนวนครั้งที่หมุน', U.num(stats.totalSpins), 'teacup'],
    ['Legendary / Epic', stats.byTier.LEGENDARY + ' / ' + stats.byTier.EPIC, 'luxurybox'],
    ['เติมเงินสะสม', U.money(stats.totalTopup), 'giftcard'],
    ['มูลค่ารางวัลรวม', U.money(stats.prizeValue), 'pearl']
  ].map(([l, v, i]) => `<div class="card framed stat-tile"><span class="st-ic">${ic(i)}</span><span>${l}</span><strong>${v}</strong></div>`).join('');

  const tabBtns = document.querySelectorAll('#historyTabs button');
  tabBtns.forEach(b => b.addEventListener('click', () => { tab = b.dataset.tab; filter = 'ALL'; history.replaceState(null, '', '#' + tab); render(); }));
  const fEl = document.getElementById('historyFilter');
  fEl.addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; filter = b.dataset.f; render(); });

  function render() {
    tabBtns.forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    const opts = tab === 'spins'
      ? [['ALL', 'ทั้งหมด']].concat(Object.keys(tiers).reverse().map(t => [t, tiers[t].label]))
      : [['ALL', 'ทั้งหมด'], ['topup', 'เติมเงิน'], ['purchase', 'ซื้อ Spin'], ['adjust', 'ปรับยอด']];
    fEl.innerHTML = opts.map(([k, l]) => `<button class="chip ${filter === k ? 'active' : ''}" data-f="${k}">${l}</button>`).join('');
    const box = document.getElementById('historyTable');

    if (tab === 'spins') {
      const rows = spins.filter(s => filter === 'ALL' || s.tier === filter);
      document.getElementById('historyCount').textContent = rows.length + ' รายการ';
      box.innerHTML = rows.length ? `<div class="table-wrap"><table class="table"><thead><tr><th></th><th>รางวัล</th><th>ระดับ</th><th class="num">มูลค่า</th><th>สถานะ</th><th>วันเวลา</th></tr></thead><tbody>
        ${rows.map(s => `<tr><td><div class="thumb">${ic(s.icon)}</div></td><td><b>${U.esc(s.prizeName)}</b></td><td>${app.tierBadge(s.tier)}</td>
          <td class="num">${U.money(s.value)}</td>
          <td>${s.status === 'owned' ? '<span class="pill pill-rose">ในคลัง</span>' : s.status === 'claimed' ? '<span class="pill pill-warn">รอจัดส่ง</span>' : '<span class="pill pill-success">จัดส่งแล้ว</span>'}</td>
          <td class="small">${U.date(s.createdAt)}</td></tr>`).join('')}</tbody></table></div>`
        : app.empty('teacup', 'ยังไม่มีประวัติการสุ่ม', '', '<a href="gacha.html" class="btn btn-sm">ไปหมุน Gacha</a>');
    } else {
      const rows = txs.filter(t => filter === 'ALL' || t.type === filter);
      document.getElementById('historyCount').textContent = rows.length + ' รายการ';
      box.innerHTML = rows.length ? `<div class="table-wrap"><table class="table"><thead><tr><th>ประเภท</th><th>รายละเอียด</th><th class="num">จำนวนเงิน</th><th class="num">Spin</th><th class="num">คงเหลือ</th><th>วันเวลา</th></tr></thead><tbody>
        ${rows.map(t => `<tr><td><span class="pill ${t.type === 'topup' ? 'pill-success' : t.type === 'purchase' ? 'pill-rose' : 'pill-warn'}">${TYPE[t.type] || t.type}</span></td>
          <td class="small">${U.esc(t.packageName || t.note || (t.method ? t.method.toUpperCase() : ''))}${t.reference ? '<br><span class="muted">' + U.esc(t.reference) + '</span>' : ''}</td>
          <td class="num ${t.amount >= 0 ? 'amount-pos' : 'amount-neg'}">${t.amount >= 0 ? '+' : '−'}${U.money(Math.abs(t.amount))}</td>
          <td class="num">${t.spins ? (t.spins > 0 ? '+' : '') + t.spins : '-'}</td>
          <td class="num">${U.money(t.balanceAfter)}</td>
          <td class="small">${U.date(t.createdAt)}</td></tr>`).join('')}</tbody></table></div>`
        : app.empty('giftcard', 'ยังไม่มีธุรกรรม', '', '<a href="wallet.html" class="btn btn-sm">เติมเงิน</a>');
    }
  }
  render();
});

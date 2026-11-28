/* SWEET GACHA — Prize page (catalog / rates / my rewards) */
SG.app.ready(async function (user) {
  const U = SG.util, app = SG.app, ic = SG.icons.get, tiers = SG.config.tiers;
  const tabs = document.querySelectorAll('#prizeTabs button');
  const panels = document.querySelectorAll('[data-panel]');
  let rates = await SG.api.prizes.list();
  let filter = 'ALL';

  function show(tab) {
    tabs.forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    panels.forEach(p => p.classList.toggle('hidden', p.dataset.panel !== tab));
    if (tab === 'mine') renderMine();
  }
  tabs.forEach(b => b.addEventListener('click', () => { show(b.dataset.tab); history.replaceState(null, '', '#' + b.dataset.tab); }));

  /* ---------- Catalog ---------- */
  const tf = document.getElementById('tierFilter');
  tf.innerHTML = ['ALL'].concat(Object.keys(tiers).reverse()).map(t =>
    `<button class="chip ${t === 'ALL' ? 'active' : ''}" data-f="${t}">${t === 'ALL' ? 'ทั้งหมด' : tiers[t].label}</button>`).join('');
  tf.addEventListener('click', e => {
    const b = e.target.closest('[data-f]'); if (!b) return;
    filter = b.dataset.f;
    tf.querySelectorAll('.chip').forEach(c => c.classList.toggle('active', c === b));
    renderGrid();
  });
  function renderGrid() {
    const list = rates.filter(p => filter === 'ALL' || p.tier === filter);
    document.getElementById('prizeCount').textContent = list.length + ' รายการ';
    document.getElementById('prizeGrid').innerHTML = list.map(p => app.prizeCard(p)).join('') ||
      app.empty('teacup', 'ไม่มีรางวัลในระดับนี้', '');
  }

  /* ---------- Rates ---------- */
  function renderRates() {
    const sum = {}; Object.keys(tiers).forEach(t => { sum[t] = 0; });
    rates.forEach(p => { sum[p.tier] += p.rate; });
    document.getElementById('tierSummary').innerHTML = Object.keys(tiers).reverse().map(t => `
      <div class="card" style="padding:16px 18px;text-align:center">${app.tierBadge(t)}
        <div style="font-family:var(--font-display);font-size:2rem;color:var(--rose-700);font-weight:600;margin-top:6px">${sum[t].toFixed(2)}%</div></div>`).join('');
    document.getElementById('rateTable').innerHTML = rates.map(p => `
      <tr style="${p.soldOut ? 'opacity:.5' : ''}">
        <td><div class="thumb">${ic(p.icon)}</div></td>
        <td><b>${U.esc(p.name)}</b><div class="small muted">${U.esc(p.description || '')}</div></td>
        <td>${app.tierBadge(p.tier)}</td>
        <td class="num">${U.money(p.value)}</td>
        <td class="num">${p.stock === null || p.stock === undefined ? '∞' : U.num(p.stock)}</td>
        <td class="num"><b>${p.soldOut ? 'หมด' : p.rate.toFixed(3) + '%'}</b></td>
      </tr>`).join('');
  }

  /* ---------- My rewards ---------- */
  async function renderMine() {
    const wrap = document.getElementById('mineWrap');
    if (!app.user) {
      wrap.innerHTML = `<div class="card framed">${app.empty('mirror', 'กรุณาเข้าสู่ระบบ', 'เพื่อดูคอลเลกชันรางวัลของคุณ', '<a href="login.html?next=prize.html" class="btn">เข้าสู่ระบบ</a>')}</div>`;
      return;
    }
    wrap.innerHTML = '<div class="page-loader"><div class="teaspin"></div></div>';
    const inv = await SG.api.prizes.inventory();
    if (!inv.length) {
      wrap.innerHTML = `<div class="card framed">${app.empty('teacup', 'ยังไม่มีรางวัล', 'หมุนตู้ Tea Cabinet เพื่อเริ่มสะสมคอลเลกชันของคุณ', '<a href="gacha.html" class="btn">ไปหมุน Gacha</a>')}</div>`;
      return;
    }
    const statusPill = s => s === 'owned' ? '<span class="pill pill-rose">ในคลัง</span>'
      : s === 'claimed' ? '<span class="pill pill-warn">รอจัดส่ง</span>' : '<span class="pill pill-success">จัดส่งแล้ว</span>';
    wrap.innerHTML = `
      <div class="toolbar"><span class="muted">ทั้งหมด ${inv.length} ชิ้น · มูลค่ารวม ${U.money(inv.reduce((s, x) => s + (x.value || 0), 0))}</span>
      <a href="profile.html" class="small">แก้ไขที่อยู่จัดส่ง</a></div>
      <div class="prize-grid">${inv.map(s => `
        <article class="card prize-card t-${s.tier}">
          <div class="pc-img">${app.tierBadge(s.tier)}${ic(s.icon)}</div>
          <h4>${U.esc(s.prizeName)}</h4>
          <p class="small">${U.date(s.createdAt)}</p>
          <div class="pc-meta" style="align-items:center">${statusPill(s.status)}
            ${s.status === 'owned' ? `<button class="btn btn-sm" data-claim="${s.id}">ขอรับรางวัล</button>` : `<span class="small muted">${U.money(s.value)}</span>`}</div>
        </article>`).join('')}</div>`;
  }
  document.getElementById('mineWrap').addEventListener('click', async e => {
    const b = e.target.closest('[data-claim]'); if (!b) return;
    const ok = await app.confirm('ส่งคำขอรับรางวัลนี้ไปยังที่อยู่ในโปรไฟล์ของคุณ?', 'ขอรับรางวัล');
    if (!ok) return;
    try {
      await SG.api.prizes.claim({ spinId: b.dataset.claim });
      app.toast('ส่งคำขอรับรางวัลแล้ว ทีมงานจะจัดส่งโดยเร็วค่ะ', 'success');
      renderMine();
    } catch (ex) {
      app.handleError(ex);
      if (ex.code === 'PROFILE_INCOMPLETE') setTimeout(() => app.go('profile.html'), 1200);
    }
  });

  renderGrid(); renderRates();
  const h = location.hash.replace('#', '');
  if (['rates', 'mine', 'all'].includes(h)) show(h);
});

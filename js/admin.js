/* =========================================================
   SWEET GACHA — Admin Dashboard
   จัดการ Prize / Probability / Stock / Packages / Users / Claims
   ========================================================= */
SG.app.ready(async function (user) {
  const U = SG.util, app = SG.app, ic = SG.icons.get, tiers = SG.config.tiers;
  const root = document.getElementById('adminRoot');

  if (!user || user.role !== 'admin') {
    root.innerHTML = `<div class="card framed container-narrow">${app.empty('mirror', 'สำหรับผู้ดูแลระบบเท่านั้น',
      'บัญชีของคุณไม่มีสิทธิ์เข้าถึงหน้านี้ (Demo: เข้าสู่ระบบด้วย admin / admin1234)',
      '<button class="btn" id="switchAdmin">เข้าสู่ระบบด้วยบัญชี Admin</button>')}</div>`;
    document.getElementById('switchAdmin').addEventListener('click', async () => { await SG.api.auth.logout(); app.go('login.html?next=admin.html'); });
    return;
  }

  const SECTIONS = [
    ['overview', 'ภาพรวม'], ['prizes', 'ของรางวัล & Probability'], ['packages', 'แพ็กเกจ Spin'],
    ['users', 'ผู้ใช้งาน'], ['claims', 'คำขอรับรางวัล'], ['transactions', 'ธุรกรรม'], ['settings', 'ตั้งค่า Demo']
  ];
  root.innerHTML = `
    <div class="admin-layout">
      <nav class="card framed admin-nav" id="adminNav">
        <div class="an-title">Maison de Thé · Admin</div>
        ${SECTIONS.map(([k, l], i) => `<button data-sec="${k}" class="${i ? '' : 'active'}">${l}<span class="pill" data-count="${k}" style="margin-left:auto;display:none"></span></button>`).join('')}
      </nav>
      <div>${SECTIONS.map(([k], i) => `<section class="admin-section ${i ? '' : 'active'}" id="sec-${k}"></section>`).join('')}</div>
    </div>`;

  const RENDER = { overview, prizes, packages, users, claims, transactions, settings };
  let current = 'overview';
  document.getElementById('adminNav').addEventListener('click', e => {
    const b = e.target.closest('[data-sec]'); if (!b) return;
    show(b.dataset.sec);
  });
  function show(sec) {
    current = sec;
    document.querySelectorAll('#adminNav [data-sec]').forEach(b => b.classList.toggle('active', b.dataset.sec === sec));
    document.querySelectorAll('.admin-section').forEach(s => s.classList.toggle('active', s.id === 'sec-' + sec));
    history.replaceState(null, '', '#' + sec);
    RENDER[sec]().catch(app.handleError);
  }
  const $ = id => document.getElementById(id);
  const val = (form, name) => form.querySelector(`[name="${name}"]`).value;

  /* ---------- Overview ---------- */
  async function overview() {
    const s = await SG.api.admin.stats();
    const pc = document.querySelector('[data-count="claims"]');
    pc.textContent = s.pendingClaims; pc.style.display = s.pendingClaims ? '' : 'none';
    const max = Math.max(1, ...s.days.map(d => d.topup));
    const tierTotal = Object.values(s.byTier).reduce((a, b) => a + b, 0) || 1;
    $('sec-overview').innerHTML = `
      <div class="stat-tiles">
        ${[['ผู้ใช้งาน', U.num(s.users), 'teacup'], ['ยอดเติมเงินรวม', U.money(s.revenue), 'giftcard'],
           ['ยอดขาย Spin', U.money(s.spinSales), 'teaset'], ['จำนวนการหมุน', U.num(s.totalSpins), 'luxurybox']]
          .map(([l, v, i]) => `<div class="card framed stat-tile"><span class="st-ic">${ic(i)}</span><span>${l}</span><strong>${v}</strong></div>`).join('')}
      </div>
      ${Math.abs(s.probabilityTotal - 100) > .001 ? `<div class="prob-meter warn"><strong>${s.probabilityTotal.toFixed(2)}%</strong><span class="grow">ผลรวม Probability ของรางวัลที่เปิดใช้งานไม่เท่ากับ 100% — ระบบจะคำนวณสัดส่วนให้อัตโนมัติ แต่แนะนำให้ปรับให้ครบ 100%</span><button class="btn btn-sm" data-goto="prizes">จัดการ</button></div>` : ''}
      <div class="grid grid-2" style="align-items:start">
        <div class="card framed">
          <div class="card-title"><h3>ยอดเติมเงิน 7 วัน</h3></div>
          <div class="chart-bars">${s.days.map(d => `<div class="cb"><i style="height:${d.topup / max * 100}%"><span>${d.topup ? U.money(d.topup) : ''}</span></i></div>`).join('')}</div>
          <div class="chart-labels">${s.days.map(d => `<span>${new Date(d.date).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })}</span>`).join('')}</div>
        </div>
        <div class="card framed">
          <div class="card-title"><h3>รางวัลที่ออกตามระดับ</h3><span class="small muted">${U.num(s.totalSpins)} ครั้ง</span></div>
          ${Object.keys(tiers).reverse().map(t => `
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px">${app.tierBadge(t)}<span class="small"><b>${s.byTier[t]}</b> (${(s.byTier[t] / tierTotal * 100).toFixed(1)}%)</span></div>
            <div class="tier-bar" style="margin:6px 0 0"><span style="width:${s.byTier[t] / tierTotal * 100}%;background:var(--tier-${t.toLowerCase()})"></span></div>`).join('')}
          <p class="small muted" style="margin-top:16px">คำขอรับรางวัลที่รอจัดส่ง: <b>${s.pendingClaims}</b> ${s.pendingClaims ? '<button class="link-btn" data-goto="claims">ดูรายการ</button>' : ''}</p>
        </div>
      </div>`;
    $('sec-overview').querySelectorAll('[data-goto]').forEach(b => b.addEventListener('click', () => show(b.dataset.goto)));
  }

  /* ---------- Prizes ---------- */
  async function prizes() {
    const list = await SG.api.admin.prizes();
    const active = list.filter(p => p.active !== false);
    const total = active.reduce((s, p) => s + Number(p.probability), 0);
    const ok = Math.abs(total - 100) < .001;
    const sorted = list.slice().sort((a, b) => tiers[b.tier].order - tiers[a.tier].order || b.probability - a.probability);
    $('sec-prizes').innerHTML = `
      <div class="card framed">
        <div class="card-title"><h3>ของรางวัล & Probability</h3><button class="btn btn-sm" id="addPrize">+ เพิ่มรางวัล</button></div>
        <div class="prob-meter ${ok ? 'ok' : 'warn'}">
          <strong>${total.toFixed(3)}%</strong>
          <span class="grow">${ok ? 'ผลรวม Probability ของรางวัลที่เปิดใช้งานครบ 100% แล้ว' : 'ผลรวมยังไม่เท่ากับ 100% — ระบบจะสุ่มตามสัดส่วนน้ำหนัก (weight) แต่ประกาศอัตราจะคลาดเคลื่อนจากค่าที่ตั้ง'}</span>
          ${ok ? '' : '<button class="btn btn-sm btn-gold" id="normalize">ปรับให้รวม 100%</button>'}
        </div>
        <p class="small muted">แก้ไข Probability / Stock ในตารางได้ทันที แล้วกด “บันทึกการแก้ไข” · Stock เว้นว่าง = ไม่จำกัด · รางวัลที่ Stock = 0 จะไม่ถูกสุ่ม และน้ำหนักจะถูกกระจายให้รางวัลอื่นตามสัดส่วน</p>
        <div class="table-wrap"><table class="table" style="min-width:820px"><thead><tr>
          <th></th><th>รางวัล</th><th>ระดับ</th><th class="num">มูลค่า</th><th class="num">Probability %</th><th class="num">Stock</th><th>เปิดใช้</th><th></th></tr></thead>
          <tbody>${sorted.map(p => `
            <tr data-id="${p.id}">
              <td><div class="thumb">${ic(p.icon)}</div></td>
              <td style="min-width:220px"><b>${U.esc(p.name)}</b><div class="small muted" style="max-width:280px">${U.esc(p.description)}</div></td>
              <td>${app.tierBadge(p.tier)}</td>
              <td class="num">${U.money(p.value)}</td>
              <td class="num"><input class="inline-input" type="number" min="0" max="100" step="0.001" data-f="probability" value="${p.probability}"></td>
              <td class="num"><input class="inline-input" type="number" min="0" step="1" data-f="stock" value="${p.stock === null || p.stock === undefined ? '' : p.stock}" placeholder="∞"></td>
              <td><label class="switch"><input type="checkbox" data-f="active" ${p.active !== false ? 'checked' : ''}></label></td>
              <td><div class="row-actions"><button class="btn btn-ghost btn-sm" data-edit="${p.id}">แก้ไข</button><button class="btn btn-ghost btn-sm" data-del="${p.id}" aria-label="ลบ">ลบ</button></div></td>
            </tr>`).join('')}</tbody></table></div>
        <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:16px;flex-wrap:wrap">
          <span class="small muted" id="liveTotal" style="align-self:center"></span>
          <button class="btn" id="saveInline">บันทึกการแก้ไข</button>
        </div>
      </div>`;

    const tbody = $('sec-prizes').querySelector('tbody');
    const liveTotal = () => {
      let t = 0;
      tbody.querySelectorAll('tr').forEach(tr => { if (tr.querySelector('[data-f="active"]').checked) t += Number(tr.querySelector('[data-f="probability"]').value) || 0; });
      $('liveTotal').textContent = 'ผลรวมใหม่: ' + t.toFixed(3) + '%';
    };
    tbody.addEventListener('input', liveTotal); liveTotal();

    $('addPrize').addEventListener('click', () => prizeForm(null));
    if ($('normalize')) $('normalize').addEventListener('click', async () => {
      try { await SG.api.admin.normalizeProbabilities(); app.toast('ปรับ Probability ให้รวม 100% แล้ว', 'success'); prizes(); } catch (e) { app.handleError(e); }
    });
    $('saveInline').addEventListener('click', e => app.withLoading(e.currentTarget, async () => {
      try {
        for (const tr of tbody.querySelectorAll('tr')) {
          const p = list.find(x => x.id === tr.dataset.id);
          const probability = tr.querySelector('[data-f="probability"]').value;
          const stock = tr.querySelector('[data-f="stock"]').value;
          const activeV = tr.querySelector('[data-f="active"]').checked;
          const curStock = p.stock === null || p.stock === undefined ? '' : String(p.stock);
          if (Number(probability) !== Number(p.probability) || stock !== curStock || activeV !== (p.active !== false)) {
            await SG.api.admin.updatePrize(p.id, Object.assign({}, p, { probability, stock, active: activeV }));
          }
        }
        app.toast('บันทึกการแก้ไขแล้ว', 'success');
        prizes();
      } catch (ex) { app.handleError(ex); }
    }));
    tbody.addEventListener('click', async e => {
      const ed = e.target.closest('[data-edit]'), del = e.target.closest('[data-del]');
      if (ed) prizeForm(list.find(p => p.id === ed.dataset.edit));
      if (del) {
        const p = list.find(x => x.id === del.dataset.del);
        if (await app.confirm(`ลบรางวัล “${U.esc(p.name)}” ? (ประวัติที่ผู้ใช้ได้รับแล้วจะยังคงอยู่)`, 'ลบรางวัล')) {
          try { await SG.api.admin.deletePrize(p.id); app.toast('ลบรางวัลแล้ว'); prizes(); } catch (ex) { app.handleError(ex); }
        }
      }
    });
  }

  function prizeForm(p) {
    const isNew = !p;
    p = p || { name: '', tier: 'COMMON', probability: 5, stock: '', value: 0, icon: 'teacup', description: '', active: true };
    let icon = p.icon;
    app.modal({
      title: isNew ? 'เพิ่มรางวัลใหม่' : 'แก้ไขรางวัล',
      wide: true,
      body: `<form id="prizeForm" novalidate>
        <div class="grid grid-2" style="gap:0 18px">
          <div class="field"><label>ชื่อรางวัล</label><input class="input" name="name" value="${U.esc(p.name)}" maxlength="60" required></div>
          <div class="field"><label>ระดับ</label><select class="input" name="tier">${Object.keys(tiers).map(t => `<option value="${t}" ${p.tier === t ? 'selected' : ''}>${tiers[t].label}</option>`).join('')}</select></div>
          <div class="field"><label>Probability (%)</label><input class="input" name="probability" type="number" min="0" max="100" step="0.001" value="${p.probability}"></div>
          <div class="field"><label>Stock</label><input class="input" name="stock" type="number" min="0" step="1" value="${p.stock === null || p.stock === undefined ? '' : p.stock}" placeholder="เว้นว่าง = ไม่จำกัด"></div>
          <div class="field"><label>มูลค่า (บาท)</label><input class="input" name="value" type="number" min="0" value="${p.value || 0}"></div>
          <div class="field"><label>สถานะ</label><label class="switch"><input type="checkbox" name="active" ${p.active !== false ? 'checked' : ''}> เปิดให้สุ่ม</label></div>
        </div>
        <div class="field"><label>คำอธิบาย</label><textarea class="input" name="description" maxlength="200">${U.esc(p.description)}</textarea></div>
        <div class="field"><label>ภาพประกอบ</label><div class="icon-pick" id="iconPick"></div></div>
        <div class="form-error" id="prizeFormErr"></div>
      </form>`,
      actions: `<button class="btn btn-ghost" data-close>ยกเลิก</button><button class="btn" data-save>${isNew ? 'เพิ่มรางวัล' : 'บันทึก'}</button>`,
      onOpen(el, close) {
        const pick = el.querySelector('#iconPick');
        const draw = () => { pick.innerHTML = SG.icons.names.map(n => `<button type="button" data-ic="${n}" class="${n === icon ? 'active' : ''}" title="${n}">${ic(n)}</button>`).join(''); };
        draw();
        pick.addEventListener('click', e => { const b = e.target.closest('[data-ic]'); if (b) { icon = b.dataset.ic; draw(); } });
        const save = el.querySelector('[data-save]');
        save.addEventListener('click', () => app.withLoading(save, async () => {
          const f = el.querySelector('#prizeForm');
          const data = {
            name: val(f, 'name'), tier: val(f, 'tier'), probability: val(f, 'probability'), stock: val(f, 'stock'),
            value: val(f, 'value'), description: val(f, 'description'), icon, active: f.querySelector('[name="active"]').checked
          };
          try {
            if (isNew) await SG.api.admin.createPrize(data); else await SG.api.admin.updatePrize(p.id, data);
            close(); app.toast(isNew ? 'เพิ่มรางวัลแล้ว' : 'บันทึกแล้ว', 'success'); prizes();
          } catch (ex) { el.querySelector('#prizeFormErr').textContent = ex.message; }
        }));
      }
    });
  }

  /* ---------- Packages ---------- */
  async function packages() {
    const list = await SG.api.admin.packages();
    $('sec-packages').innerHTML = `
      <div class="card framed">
        <div class="card-title"><h3>แพ็กเกจ Spin</h3><button class="btn btn-sm" id="addPkg">+ เพิ่มแพ็กเกจ</button></div>
        <div class="table-wrap"><table class="table"><thead><tr><th>ชื่อ</th><th class="num">ราคา</th><th class="num">Spins</th><th class="num">ต่อ Spin</th><th>ป้าย</th><th>สถานะ</th><th></th></tr></thead><tbody>
        ${list.sort((a, b) => a.price - b.price).map(p => `<tr><td><b>${U.esc(p.name)}</b></td><td class="num">${U.money(p.price)}</td><td class="num">${p.spins}</td>
          <td class="num">${U.money(p.price / p.spins)}</td><td>${p.badge ? `<span class="pill pill-warn">${U.esc(p.badge)}</span>` : '-'}</td>
          <td>${p.active !== false ? '<span class="pill pill-success">เปิดขาย</span>' : '<span class="pill">ปิด</span>'}</td>
          <td><div class="row-actions"><button class="btn btn-ghost btn-sm" data-edit="${p.id}">แก้ไข</button><button class="btn btn-ghost btn-sm" data-del="${p.id}">ลบ</button></div></td></tr>`).join('')}
        </tbody></table></div>
      </div>`;
    $('addPkg').addEventListener('click', () => pkgForm(null));
    $('sec-packages').querySelector('tbody').addEventListener('click', async e => {
      const ed = e.target.closest('[data-edit]'), del = e.target.closest('[data-del]');
      if (ed) pkgForm(list.find(p => p.id === ed.dataset.edit));
      if (del && await app.confirm('ลบแพ็กเกจนี้?', 'ลบ')) { await SG.api.admin.deletePackage(del.dataset.del); packages(); }
    });
  }
  function pkgForm(p) {
    p = p || { name: '', price: 100, spins: 1, badge: '', active: true };
    app.modal({
      title: p.id ? 'แก้ไขแพ็กเกจ' : 'เพิ่มแพ็กเกจ',
      body: `<form id="pkgForm"><div class="field"><label>ชื่อแพ็กเกจ</label><input class="input" name="name" value="${U.esc(p.name)}"></div>
        <div class="grid grid-2" style="gap:0 14px"><div class="field"><label>ราคา (บาท)</label><input class="input" name="price" type="number" min="1" value="${p.price}"></div>
        <div class="field"><label>จำนวน Spin</label><input class="input" name="spins" type="number" min="1" value="${p.spins}"></div></div>
        <div class="field"><label>ป้าย (เช่น ยอดนิยม)</label><input class="input" name="badge" value="${U.esc(p.badge || '')}"></div>
        <label class="switch"><input type="checkbox" name="active" ${p.active !== false ? 'checked' : ''}> เปิดขาย</label>
        <div class="form-error" id="pkgErr" style="margin-top:10px"></div></form>`,
      actions: `<button class="btn btn-ghost" data-close>ยกเลิก</button><button class="btn" data-save>บันทึก</button>`,
      onOpen(el, close) {
        const s = el.querySelector('[data-save]');
        s.addEventListener('click', () => app.withLoading(s, async () => {
          const f = el.querySelector('#pkgForm');
          try {
            await SG.api.admin.savePackage({ id: p.id, name: val(f, 'name'), price: val(f, 'price'), spins: val(f, 'spins'), badge: val(f, 'badge'), active: f.querySelector('[name="active"]').checked });
            close(); app.toast('บันทึกแพ็กเกจแล้ว', 'success'); packages();
          } catch (ex) { el.querySelector('#pkgErr').textContent = ex.message; }
        }));
      }
    });
  }

  /* ---------- Users ---------- */
  async function users() {
    const list = await SG.api.admin.users();
    $('sec-users').innerHTML = `
      <div class="card framed">
        <div class="card-title"><h3>ผู้ใช้งาน (${list.length})</h3><input class="input" id="userSearch" placeholder="ค้นหาชื่อ / อีเมล" style="max-width:260px"></div>
        <div class="table-wrap"><table class="table" style="min-width:860px"><thead><tr><th>ผู้ใช้</th><th>อีเมล</th><th>สิทธิ์</th><th class="num">ยอดเงิน</th><th class="num">Spin</th><th class="num">หมุนแล้ว</th><th>สมัครเมื่อ</th><th></th></tr></thead>
        <tbody>${list.map(u => `<tr data-q="${U.esc((u.username + ' ' + u.displayName + ' ' + u.email).toLowerCase())}" style="${u.disabled ? 'opacity:.5' : ''}">
          <td><div style="display:flex;gap:10px;align-items:center"><div class="thumb">${ic(u.avatar || 'teacup')}</div><div><b>${U.esc(u.displayName)}</b><div class="small muted">@${U.esc(u.username)}</div></div></div></td>
          <td class="small">${U.esc(u.email)}</td>
          <td>${u.role === 'admin' ? '<span class="pill pill-warn">Admin</span>' : '<span class="pill">User</span>'}${u.disabled ? ' <span class="pill">ระงับ</span>' : ''}</td>
          <td class="num">${U.money(u.balance)}</td><td class="num">${u.spins}</td><td class="num">${u.pulls}</td>
          <td class="small">${U.date(u.createdAt)}</td>
          <td><div class="row-actions"><button class="btn btn-ghost btn-sm" data-edit="${u.id}">จัดการ</button></div></td></tr>`).join('')}</tbody></table></div>
      </div>`;
    $('userSearch').addEventListener('input', e => {
      const q = e.target.value.toLowerCase();
      $('sec-users').querySelectorAll('tbody tr').forEach(tr => { tr.style.display = tr.dataset.q.includes(q) ? '' : 'none'; });
    });
    $('sec-users').querySelector('tbody').addEventListener('click', e => {
      const b = e.target.closest('[data-edit]'); if (!b) return;
      const u = list.find(x => x.id === b.dataset.edit);
      app.modal({
        title: 'จัดการผู้ใช้ @' + U.esc(u.username),
        body: `<form id="userForm"><div class="grid grid-2" style="gap:0 14px">
          <div class="field"><label>ยอดเงิน (บาท)</label><input class="input" name="balance" type="number" min="0" value="${u.balance}"></div>
          <div class="field"><label>Spin</label><input class="input" name="spins" type="number" min="0" value="${u.spins}"></div>
          <div class="field"><label>สิทธิ์</label><select class="input" name="role"><option value="user" ${u.role !== 'admin' ? 'selected' : ''}>User</option><option value="admin" ${u.role === 'admin' ? 'selected' : ''}>Admin</option></select></div>
          <div class="field"><label>สถานะ</label><label class="switch"><input type="checkbox" name="disabled" ${u.disabled ? 'checked' : ''}> ระงับบัญชี</label></div>
          </div><p class="small muted">การปรับยอดเงิน/Spin จะถูกบันทึกเป็นธุรกรรมประเภท “ปรับโดยแอดมิน”</p><div class="form-error" id="userErr"></div></form>`,
        actions: `<button class="btn btn-ghost" data-close>ยกเลิก</button><button class="btn" data-save>บันทึก</button>`,
        onOpen(el, close) {
          const s = el.querySelector('[data-save]');
          s.addEventListener('click', () => app.withLoading(s, async () => {
            const f = el.querySelector('#userForm');
            try {
              await SG.api.admin.updateUser(u.id, { balance: val(f, 'balance'), spins: val(f, 'spins'), role: val(f, 'role'), disabled: f.querySelector('[name="disabled"]').checked });
              close(); app.toast('บันทึกแล้ว', 'success'); users(); app.refreshUser();
            } catch (ex) { el.querySelector('#userErr').textContent = ex.message; }
          }));
        }
      });
    });
  }

  /* ---------- Claims ---------- */
  async function claims() {
    const list = await SG.api.admin.claims();
    $('sec-claims').innerHTML = `
      <div class="card framed">
        <div class="card-title"><h3>คำขอรับรางวัล</h3><span class="small muted">${list.filter(c => c.status === 'claimed').length} รอจัดส่ง</span></div>
        ${list.length ? `<div class="table-wrap"><table class="table" style="min-width:820px"><thead><tr><th></th><th>รางวัล</th><th>ผู้รับ</th><th>ที่อยู่</th><th>ขอเมื่อ</th><th>สถานะ</th><th></th></tr></thead><tbody>
        ${list.map(c => `<tr><td><div class="thumb">${ic(c.icon)}</div></td><td><b>${U.esc(c.prizeName)}</b><br>${app.tierBadge(c.tier)}</td>
          <td><b>${U.esc(c.user ? c.user.displayName : '-')}</b><div class="small muted">${U.esc(c.phone || '')}</div></td>
          <td class="small" style="max-width:240px">${U.esc(c.shipTo || '')}</td><td class="small">${U.date(c.claimedAt)}</td>
          <td>${c.status === 'claimed' ? '<span class="pill pill-warn">รอจัดส่ง</span>' : '<span class="pill pill-success">จัดส่งแล้ว</span>'}</td>
          <td>${c.status === 'claimed' ? `<button class="btn btn-sm" data-ship="${c.id}">ทำเครื่องหมายจัดส่งแล้ว</button>` : `<button class="btn btn-ghost btn-sm" data-unship="${c.id}">ย้อนสถานะ</button>`}</td></tr>`).join('')}
        </tbody></table></div>` : app.empty('luxurybox', 'ยังไม่มีคำขอรับรางวัล', 'เมื่อผู้ใช้กด “ขอรับรางวัล” รายการจะแสดงที่นี่')}
      </div>`;
    const sec = $('sec-claims');
    if (!sec.dataset.bound) {
      sec.dataset.bound = '1';
      sec.addEventListener('click', async e => {
        const s = e.target.closest('[data-ship]'), u = e.target.closest('[data-unship]');
        if (!s && !u) return;
        try {
          await SG.api.admin.updateClaim(s ? s.dataset.ship : u.dataset.unship, s ? 'shipped' : 'claimed');
          app.toast('อัปเดตสถานะแล้ว', 'success'); claims(); overviewBadge();
        } catch (ex) { app.handleError(ex); }
      });
    }
  }
  async function overviewBadge() {
    const s = await SG.api.admin.stats();
    const pc = document.querySelector('[data-count="claims"]');
    pc.textContent = s.pendingClaims; pc.style.display = s.pendingClaims ? '' : 'none';
  }

  /* ---------- Transactions ---------- */
  async function transactions() {
    const list = await SG.api.admin.transactions();
    const TYPE = { topup: 'เติมเงิน', purchase: 'ซื้อ Spin', adjust: 'ปรับยอด' };
    $('sec-transactions').innerHTML = `
      <div class="card framed">
        <div class="card-title"><h3>ธุรกรรมทั้งหมด (${list.length})</h3><button class="btn btn-ghost btn-sm" id="exportCsv">Export CSV</button></div>
        ${list.length ? `<div class="table-wrap"><table class="table" style="min-width:780px"><thead><tr><th>วันเวลา</th><th>ผู้ใช้</th><th>ประเภท</th><th>ช่องทาง / อ้างอิง</th><th class="num">จำนวนเงิน</th><th class="num">Spin</th></tr></thead><tbody>
        ${list.map(t => `<tr><td class="small">${U.date(t.createdAt)}</td><td>@${U.esc(t.user)}</td><td><span class="pill ${t.type === 'topup' ? 'pill-success' : t.type === 'purchase' ? 'pill-rose' : 'pill-warn'}">${TYPE[t.type] || t.type}</span></td>
          <td class="small">${U.esc(t.packageName || t.note || t.method || '')}${t.reference ? '<br><span class="muted">' + U.esc(t.reference) + '</span>' : ''}</td>
          <td class="num ${t.amount >= 0 ? 'amount-pos' : 'amount-neg'}">${t.amount >= 0 ? '+' : '−'}${U.money(Math.abs(t.amount))}</td><td class="num">${t.spins || '-'}</td></tr>`).join('')}
        </tbody></table></div>` : app.empty('giftcard', 'ยังไม่มีธุรกรรม', '')}
      </div>`;
    $('exportCsv').addEventListener('click', () => {
      const head = ['createdAt', 'user', 'type', 'method', 'reference', 'amount', 'spins', 'balanceAfter'];
      const csv = [head.join(',')].concat(list.map(t => head.map(h => '"' + String(t[h] == null ? '' : t[h]).replace(/"/g, '""') + '"').join(','))).join('\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
      a.download = 'sweetgacha-transactions.csv'; a.click();
    });
  }

  /* ---------- Settings ---------- */
  async function settings() {
    $('sec-settings').innerHTML = `
      <div class="grid grid-2" style="align-items:start">
        <div class="card framed">
          <h3>โหมดข้อมูล</h3>
          <div class="table-wrap"><table class="table" style="min-width:0"><tbody>
            <tr><td>Data mode</td><td><code>${SG.config.dataMode}</code></td></tr>
            <tr><td>Payment provider</td><td><code>${SG.config.paymentProvider}</code></td></tr>
            <tr><td>LocalStorage</td><td>${SG.storage.persistent ? '<span class="pill pill-success">พร้อมใช้งาน</span>' : '<span class="pill pill-warn">ใช้หน่วยความจำชั่วคราว</span>'}</td></tr>
          </tbody></table></div>
          <p class="small muted" style="margin-top:14px">เปลี่ยนเป็น Backend จริงได้ที่ <code>js/config.js</code> (dataMode: 'remote') และ implement endpoint ตาม <code>SG.RemoteAPI</code> ใน <code>js/api.js</code></p>
        </div>
        <div class="card framed">
          <h3>รีเซ็ตข้อมูล Demo</h3>
          <p class="small muted">ล้างข้อมูลทั้งหมดใน LocalStorage (ผู้ใช้ ธุรกรรม ประวัติ รางวัล) แล้วสร้างข้อมูลตั้งต้นใหม่</p>
          <button class="btn btn-danger" id="resetDemo">รีเซ็ตข้อมูลทั้งหมด</button>
        </div>
      </div>`;
    $('resetDemo').addEventListener('click', async () => {
      if (!(await app.confirm('ข้อมูลทั้งหมดจะถูกลบและไม่สามารถกู้คืนได้ ต้องการดำเนินการต่อหรือไม่?', 'รีเซ็ต'))) return;
      await SG.api.admin.resetDemo();
      app.toast('รีเซ็ตแล้ว กรุณาเข้าสู่ระบบใหม่');
      setTimeout(() => app.go('login.html?next=admin.html'), 700);
    });
  }

  const h = location.hash.replace('#', '');
  show(RENDER[h] ? h : 'overview');
  overviewBadge();
});

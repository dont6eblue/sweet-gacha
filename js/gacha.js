/* =========================================================
   SWEET GACHA — Gacha page
   Flow: กดหมุน → API สุ่มรางวัล + หัก Spin → Animation ตู้
         → Capsule ตกลงช่อง → เปิด Capsule → แสดงรางวัล
   ========================================================= */
SG.app.ready(async function (user) {
  const U = SG.util, app = SG.app, ic = SG.icons.get;
  const TIER_ORDER = { COMMON: 1, RARE: 2, EPIC: 3, LEGENDARY: 4 };
  const CAP_COLOR = { COMMON: '#efe4d6', RARE: '#f3d3d9', EPIC: '#e3d0e6', LEGENDARY: '#efd9a6' };
  const RIBBON_COLORS = ['#f3d3d9', '#e9b9c3', '#c48a96', '#efe2c4', '#fffaf5', '#e3d0e6'];

  const mount = document.getElementById('cabinetMount');
  mount.innerHTML = SG.cabinet.html({ id: 'cabinet', interactive: true, spins: user ? user.spins : 0 });
  const cabinet = document.getElementById('cabinet');
  const knob = document.getElementById('knob');
  const drop = document.getElementById('dropCapsule');
  const reveal = document.getElementById('reveal');
  const revealInner = document.getElementById('revealInner');
  const sparkleLayer = document.getElementById('sparkleLayer');
  const btns = { 1: document.getElementById('spin1'), 5: document.getElementById('spin5'), 10: document.getElementById('spin10') };
  const hint = document.getElementById('spinHint');
  let busy = false;

  /* ---------- Side panels ---------- */
  async function renderRates() {
    const rates = await SG.api.gacha.rates();
    const tierTotals = { COMMON: 0, RARE: 0, EPIC: 0, LEGENDARY: 0 };
    rates.forEach(p => { tierTotals[p.tier] += p.rate; });
    document.getElementById('tierBar').innerHTML = Object.keys(tierTotals).reverse()
      .map(t => `<span title="${t} ${tierTotals[t].toFixed(2)}%" style="width:${tierTotals[t]}%;background:var(--tier-${t.toLowerCase()})"></span>`).join('');
    document.getElementById('rateList').innerHTML = rates.map(p => `
      <div class="rate-row ${p.soldOut ? 'sold' : ''}">
        <span class="rr-ic">${ic(p.icon)}</span>
        <span class="rr-name">${U.esc(p.name)}<br>${app.tierBadge(p.tier).replace('class="tier', 'style="font-size:.58rem;padding:0 6px" class="tier')}</span>
        <span class="rr-rate">${p.soldOut ? 'หมด' : p.rate.toFixed(2) + '%'}</span>
      </div>`).join('');
  }
  async function renderFeed() {
    const recent = await SG.api.gacha.recent({ limit: 5 });
    document.getElementById('gachaFeed').innerHTML = recent.length ? recent.map((s, i) => `
      <div class="feed-item" style="animation-delay:${i * .05}s">
        <div class="fi-img">${ic(s.icon)}</div>
        <div class="fi-text"><b>${U.esc(s.prizeName)}</b><span class="muted small">${U.esc(s.owner)} · ${s.tier}</span></div>
        <time>${app.timeAgo(s.createdAt)}</time>
      </div>`).join('') : '<p class="small muted center" style="margin:10px 0">ยังไม่มีการหมุน</p>';
  }
  function updateButtons() {
    const u = app.user;
    const spins = u ? u.spins : 0;
    Object.keys(btns).forEach(n => {
      btns[n].disabled = busy;
      btns[n].classList.toggle('btn-ghost', spins < n && n != 1);
    });
    knob.disabled = busy;
    if (!u) hint.innerHTML = 'ใส่รหัสออเดอร์ที่ได้รับการอนุมัติแล้ว หรือ <a href="index.html">ซื้อ Spin</a>';
    else if (spins <= 0) hint.innerHTML = 'Spin หมดแล้ว · <a href="index.html">ซื้อ Spin เพิ่ม</a>';
    else hint.textContent = 'คุณมี ' + U.num(spins) + ' Spin — แตะปุ่มทองบนตู้ หรือเลือกจำนวนครั้งด้านบน';
  }

  /* ---------- Effects ---------- */
  function sparkles(count, gold) {
    const cx = window.innerWidth / 2, cy = window.innerHeight * .42;
    for (let i = 0; i < count; i++) {
      const s = document.createElement('span');
      s.className = 'sparkle' + (gold || i % 3 === 0 ? ' star' : '');
      const ang = U.random() * Math.PI * 2, dist = 120 + U.random() * Math.min(window.innerWidth * .45, 380);
      s.style.left = cx + 'px'; s.style.top = cy + 'px';
      s.style.setProperty('--x', Math.cos(ang) * dist + 'px');
      s.style.setProperty('--y', Math.sin(ang) * dist + 'px');
      s.style.setProperty('--s', (.6 + U.random() * 1.2).toFixed(2));
      s.style.animationDelay = (U.random() * .25).toFixed(2) + 's';
      sparkleLayer.appendChild(s);
      setTimeout(() => s.remove(), 1900);
    }
  }
  function ribbons(count, gold) {
    for (let i = 0; i < count; i++) {
      const r = document.createElement('span');
      r.className = 'ribbon-fall';
      r.style.left = (U.random() * 100) + 'vw';
      r.style.background = gold && i % 2 ? '#e2cc9c' : RIBBON_COLORS[i % RIBBON_COLORS.length];
      r.style.width = (6 + U.random() * 6) + 'px';
      r.style.height = (18 + U.random() * 26) + 'px';
      r.style.borderRadius = i % 3 ? '3px' : '50%';
      r.style.setProperty('--rot', (360 + U.random() * 720) + 'deg');
      r.style.animationDuration = (2.6 + U.random() * 2.4) + 's';
      r.style.animationDelay = (U.random() * .6) + 's';
      sparkleLayer.appendChild(r);
      setTimeout(() => r.remove(), 6000);
    }
  }

  /* ---------- Reveal ---------- */
  function bestTier(results) {
    return results.reduce((b, r) => TIER_ORDER[r.tier] > TIER_ORDER[b] ? r.tier : b, 'COMMON');
  }
  function singleCard(r) {
    const t = SG.config.tiers[r.tier];
    return `
      <div class="card framed reward-card">
        <div class="congrats">${r.tier === 'LEGENDARY' ? '✦ Magnifique! ✦' : r.tier === 'EPIC' ? 'Merveilleux!' : 'Félicitations'}</div>
        <div class="rc-img">${ic(r.icon)}</div>
        ${app.tierBadge(r.tier)}
        <h2>${U.esc(r.prizeName)}</h2>
        <p>${U.esc(r.description || '')}</p>
        <p class="small" style="margin:0">ระดับ ${t.label} (${t.th}) · มูลค่าประมาณ <b>${U.money(r.value)}</b></p>
        <div class="rc-actions">${actionsHTML()}</div>
      </div>`;
  }
  function multiCard(results) {
    return `
      <div class="card framed reward-card reveal-wide">
        <div class="congrats">Félicitations · ${results.length} Capsules</div>
        <h2 style="margin-bottom:4px">รางวัลของคุณ</h2>
        <p class="small">มูลค่ารวมประมาณ <b>${U.money(results.reduce((s, r) => s + (r.value || 0), 0))}</b></p>
        <div class="multi-results">
          ${results.map((r, i) => `
            <div class="mr-item t-${r.tier}" style="animation-delay:${.25 + i * .12}s">
              <div class="mr-img">${ic(r.icon)}</div>
              <b>${U.esc(r.prizeName)}</b>
              ${app.tierBadge(r.tier)}
            </div>`).join('')}
        </div>
        <div class="rc-actions">${actionsHTML()}</div>
      </div>`;
  }
  function actionsHTML() {
    return `<button class="btn" data-again>หมุนอีกครั้ง</button>
            
            <button class="btn btn-ghost" data-close-reveal>ปิด</button>`;
  }

  function showReveal(data, count) {
    const results = data.results;
    const tier = bestTier(results);
    reveal.dataset.tier = tier;
    reveal.classList.remove('opened');
    revealInner.innerHTML = `
      <div class="capsule-stage" id="capsuleStage">
        <div class="big-capsule shake" id="bigCapsule" style="--c:${CAP_COLOR[tier]}" role="button" tabindex="0" aria-label="เปิดแคปซูล">
          <div class="half top"></div><div class="half bottom"></div><div class="band"></div>
          <div class="bow">${SG.cabinet.BOW}</div>
        </div>
        <span class="tap-hint">แตะเพื่อเปิดแคปซูล</span>
      </div>
      ${results.length === 1 ? singleCard(results[0]) : multiCard(results)}`;
    reveal.classList.add('open');
    reveal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    const cap = document.getElementById('bigCapsule');
    let opened = false;
    const open = () => {
      if (opened) return; opened = true;
      cap.classList.remove('shake'); cap.classList.add('open'); document.getElementById('capsuleStage').classList.add('open');
      setTimeout(() => {
        reveal.classList.add('opened');
        const gold = tier === 'LEGENDARY';
        sparkles(gold ? 70 : tier === 'EPIC' ? 46 : 28, gold);
        ribbons(gold ? 60 : tier === 'EPIC' ? 36 : 18, gold);
        if (gold) setTimeout(() => sparkles(40, true), 600);
      }, 280);
      setTimeout(() => { document.getElementById('capsuleStage').style.visibility = 'hidden'; }, 1000);
    };
    cap.addEventListener('click', open);
    cap.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    const auto = setTimeout(open, 2600);

    revealInner.querySelector('[data-close-reveal]').addEventListener('click', () => { clearTimeout(auto); closeReveal(); });
    revealInner.querySelector('[data-again]').addEventListener('click', () => {
      clearTimeout(auto); closeReveal();
      setTimeout(() => spin(app.user && app.user.spins >= count ? count : 1), 350);
    });
  }
  function closeReveal() {
    reveal.classList.remove('open', 'opened');
    reveal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && reveal.classList.contains('open')) closeReveal(); });

  /* ---------- Spin ---------- */
  async function spin(count) {
    if (busy) return;
    const u = app.user;
    if (!u) return app.toast('กรุณาใส่รหัสออเดอร์ที่อนุมัติแล้วก่อน', 'error');
    if (u.spins < count) {
      return app.modal({
        title: 'Spin ไม่พอ',
        body: `<div class="center"><div style="width:110px;margin:0 auto 10px">${ic('teacup')}</div><p>ต้องใช้ <b>${count} Spin</b> แต่คุณมี <b>${u.spins} Spin</b></p></div>`,
        actions: `<button class="btn btn-ghost" data-close>ปิด</button><a class="btn" href="index.html">ซื้อ Spin</a>`
      });
    }
    busy = true; updateButtons();
    cabinet.classList.add('spinning');
    drop.classList.remove('show');
    const started = Date.now();
    let data;
    try {
      data = await SG.api.gacha.spin({ count });
    } catch (err) {
      cabinet.classList.remove('spinning');
      busy = false; updateButtons();
      return app.handleError(err);
    }
    // ให้ animation หมุนอย่างน้อย 2.2 วินาที
    await U.sleep(Math.max(0, 2200 - (Date.now() - started)));
    cabinet.classList.remove('spinning');
    drop.style.setProperty('--c', CAP_COLOR[bestTier(data.results)]);
    void drop.offsetWidth;
    drop.classList.add('show');
    await app.refreshUser();
    await U.sleep(950);
    showReveal(data, count);
    busy = false; updateButtons();
    renderRates(); renderFeed();
  }

  Object.keys(btns).forEach(n => btns[n].addEventListener('click', () => spin(Number(n))));
  knob.addEventListener('click', () => spin(1));

  const codeIn = document.getElementById('orderCode'), info = document.getElementById('orderInfo');
  function showInfo() {
    const i = app.info;
    info.textContent = !app.order ? '' : !i ? 'ไม่พบออเดอร์นี้' : i.status === 'APPROVED' ? 'ออเดอร์ ' + i.id + ' · ' + i.name : i.status === 'PENDING' ? 'ออเดอร์ ' + i.id + ' รอตรวจสลิป' : i.status === 'REJECTED' ? 'สลิปไม่ผ่าน: ' + (i.note || 'กรุณาส่งใหม่') : 'ออเดอร์ ' + i.id + ' ยังไม่ได้ส่งสลิป';
  }
  document.getElementById('orderGo').addEventListener('click', async () => {
    const parts = codeIn.value.trim().toUpperCase();
    if (!app.order || app.order.id !== parts) return app.toast('ต้องเปิดจากลิงก์ที่ได้ตอนสั่งซื้อ (มีรหัสลับแนบ) ค่ะ', 'error');
    await app.refreshUser(); showInfo(); updateButtons();
  });
  if (app.order) codeIn.value = app.order.id;
  showInfo(); updateButtons();
  await Promise.all([renderRates(), renderFeed()]);
});

/* =========================================================
   SWEET GACHA — App Shell (ใช้ร่วมกันทุกหน้า)
   Header / Footer / Auth guard / Toast / Modal / Helpers
   ========================================================= */
window.SG = window.SG || {};

SG.app = (function () {
  const U = SG.util;
  const page = document.body.dataset.page || '';
  const authMode = document.body.dataset.auth || 'optional'; // optional | required | admin | guest
  let currentUser = null;
  const readyFns = [];

  const NAV = [
    { href: 'index.html', key: 'home', label: 'หน้าแรก' },
    { href: 'gacha.html', key: 'gacha', label: 'Gacha' },
    { href: 'prize.html', key: 'prize', label: 'ของรางวัล' },
    { href: 'buy-spin.html', key: 'buy-spin', label: 'ซื้อ Spin' },
    { href: 'wallet.html', key: 'wallet', label: 'กระเป๋าเงิน' },
    { href: 'history.html', key: 'history', label: 'ประวัติ' }
  ];

  const ic = n => SG.icons.get(n);

  /* ---------- Header ---------- */
  function renderHeader(user) {
    const el = document.getElementById('app-header');
    if (!el) return;
    const links = NAV.map(n => `<a href="${n.href}" class="${n.key === page ? 'active' : ''}">${n.label}</a>`).join('');
    const right = user ? `
      <div class="wallet-chip" aria-label="ยอดคงเหลือ">
        <a href="wallet.html" title="ยอดเงินในกระเป๋า"><span class="ic">${ic('giftcard')}</span><span data-bind="balance">${U.money(user.balance)}</span></a>
        <span class="sep"></span>
        <a href="buy-spin.html" title="Spin คงเหลือ"><span class="ic">${ic('capsule')}</span><span data-bind="spins">${U.num(user.spins)}</span>&nbsp;Spin</a>
      </div>
      <div class="user-menu">
        <button class="avatar-btn" id="avatarBtn" aria-haspopup="true" aria-expanded="false" aria-label="เมนูผู้ใช้">${ic(user.avatar || 'teacup')}</button>
        <div class="dropdown" id="userDropdown" role="menu">
          <div class="dd-head"><strong>${U.esc(user.displayName)}</strong><span class="small muted">@${U.esc(user.username)}${user.role === 'admin' ? ' · Admin' : ''}</span></div>
          <a href="profile.html">โปรไฟล์ของฉัน</a>
          <a href="prize.html#mine">รางวัลของฉัน</a>
          <a href="history.html">ประวัติการสุ่ม</a>
          ${user.role === 'admin' ? '<a href="admin.html">Admin Dashboard</a>' : ''}
          <button type="button" data-action="logout">ออกจากระบบ</button>
        </div>
      </div>` : `
      <a href="login.html" class="btn btn-ghost btn-sm">เข้าสู่ระบบ</a>
      <a href="login.html#register" class="btn btn-sm hide-sm">สมัครสมาชิก</a>`;

    el.outerHTML = `
    <header class="site-header" id="siteHeader">
      <div class="container nav-wrap">
        <a href="index.html" class="brand" aria-label="SWEET GACHA หน้าแรก">
          <span class="brand-mark">${ic('teacup')}</span>
          <span class="brand-text"><span class="brand-name">SWEET GACHA</span><span class="brand-sub">Salon de Thé · Private Tea Room</span></span>
        </a>
        <nav class="main-nav" aria-label="เมนูหลัก">${links}</nav>
        <div class="nav-actions">
          ${right}
          <button class="burger" id="burger" aria-label="เปิดเมนู" aria-expanded="false"><span></span></button>
        </div>
      </div>
      <div class="lace-strip"></div>
    </header>
    <div class="mobile-drawer" id="mobileDrawer">
      ${user ? `<div class="drawer-wallet">
        <a href="wallet.html" class="card" style="padding:14px;text-align:center"><span class="small muted">ยอดเงิน</span><br><b data-bind="balance">${U.money(user.balance)}</b></a>
        <a href="buy-spin.html" class="card" style="padding:14px;text-align:center"><span class="small muted">Spin</span><br><b data-bind="spins">${U.num(user.spins)}</b></a>
      </div>` : ''}
      <nav>
        ${NAV.map(n => `<a href="${n.href}" class="${n.key === page ? 'active' : ''}">${n.label}<span>›</span></a>`).join('')}
        ${user ? `<a href="profile.html" class="${page === 'profile' ? 'active' : ''}">โปรไฟล์<span>›</span></a>` : ''}
        ${user && user.role === 'admin' ? `<a href="admin.html" class="${page === 'admin' ? 'active' : ''}">Admin Dashboard<span>›</span></a>` : ''}
      </nav>
      <div style="margin-top:24px;display:grid;gap:10px">
        ${user ? '<button class="btn btn-ghost btn-block" data-action="logout">ออกจากระบบ</button>'
               : '<a href="login.html" class="btn btn-block">เข้าสู่ระบบ / สมัครสมาชิก</a>'}
      </div>
    </div>`;

    const burger = document.getElementById('burger');
    const drawer = document.getElementById('mobileDrawer');
    burger.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      burger.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });
    const avatarBtn = document.getElementById('avatarBtn');
    if (avatarBtn) {
      const dd = document.getElementById('userDropdown');
      avatarBtn.addEventListener('click', e => {
        e.stopPropagation();
        const open = dd.classList.toggle('open');
        avatarBtn.setAttribute('aria-expanded', open);
      });
      document.addEventListener('click', () => dd.classList.remove('open'));
    }
    document.querySelectorAll('[data-action="logout"]').forEach(b => b.addEventListener('click', logout));
  }

  /* ---------- Footer ---------- */
  function renderFooter() {
    const el = document.getElementById('app-footer');
    if (!el) return;
    el.outerHTML = `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div>
            <a href="index.html" class="brand" style="margin-bottom:14px">
              <span class="brand-mark">${ic('teacup')}</span>
              <span class="brand-text"><span class="brand-name">SWEET GACHA</span><span class="brand-sub">Salon de Thé</span></span>
            </a>
            <p class="small muted" style="max-width:320px">ห้องน้ำชาส่วนตัวของคุณหนู ที่ทุกการหมุนคือของขวัญเล็ก ๆ อันแสนละมุน</p>
            <div class="pearl-line" style="width:160px;margin:0"></div>
          </div>
          <div><h4>Salon</h4><a href="gacha.html">หมุน Gacha</a><a href="prize.html">ของรางวัล &amp; อัตราออก</a><a href="buy-spin.html">ซื้อ Spin</a></div>
          <div><h4>บัญชีของฉัน</h4><a href="wallet.html">กระเป๋าเงิน</a><a href="history.html">ประวัติ</a><a href="profile.html">โปรไฟล์</a></div>
          <div><h4>ข้อมูล</h4><a href="prize.html#rates">ประกาศอัตราการออกรางวัล</a><a href="login.html">เข้าสู่ระบบ</a><a href="admin.html">สำหรับผู้ดูแล</a></div>
        </div>
        <div class="footer-bottom">
          <span>© ${new Date().getFullYear()} SWEET GACHA · Demo Edition — ข้อมูลทั้งหมดเก็บในเบราว์เซอร์ของคุณ (LocalStorage)</span>
          <span>Made with ♡ &amp; Earl Grey</span>
        </div>
      </div>
    </footer>
    <div class="toast-stack" id="toastStack" aria-live="polite"></div>`;
  }

  /* ---------- Live bindings (ยอดเงิน/Spin ใน header) ---------- */
  function setUser(u) {
    currentUser = u;
    if (!u) return;
    document.querySelectorAll('[data-bind="balance"]').forEach(e => { e.textContent = U.money(u.balance); });
    document.querySelectorAll('[data-bind="spins"]').forEach(e => { e.textContent = U.num(u.spins); });
  }
  async function refreshUser() {
    const u = await SG.api.auth.me();
    setUser(u);
    return u;
  }

  /* ---------- Toast ---------- */
  function toast(message, type) {
    const stack = document.getElementById('toastStack');
    if (!stack) return alert(message);
    const t = document.createElement('div');
    t.className = 'toast ' + (type || '');
    t.innerHTML = `<span class="t-dot"></span><div>${U.esc(message)}</div>`;
    stack.appendChild(t);
    setTimeout(() => { t.classList.add('hide'); setTimeout(() => t.remove(), 320); }, 3600);
  }

  /* ---------- Modal ---------- */
  function modal({ title, body, actions, wide, onOpen }) {
    const bd = document.createElement('div');
    bd.className = 'modal-backdrop';
    bd.innerHTML = `
      <div class="modal card framed" role="dialog" aria-modal="true" style="${wide ? 'width:min(760px,100%)' : ''}">
        <button class="modal-close" aria-label="ปิด">×</button>
        ${title ? `<h3 style="margin-right:40px">${title}</h3><div class="ornament" style="margin:6px 0 18px;max-width:none"><span>❦</span></div>` : ''}
        <div class="modal-body">${body || ''}</div>
        ${actions ? `<div class="modal-actions">${actions}</div>` : ''}
      </div>`;
    document.body.appendChild(bd);
    requestAnimationFrame(() => bd.classList.add('open'));
    const close = () => { bd.classList.remove('open'); setTimeout(() => bd.remove(), 260); document.removeEventListener('keydown', esc); };
    const esc = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', esc);
    bd.addEventListener('click', e => { if (e.target === bd || e.target.closest('.modal-close') || e.target.closest('[data-close]')) close(); });
    if (onOpen) onOpen(bd, close);
    return { el: bd, close };
  }
  function confirmBox(message, okLabel) {
    return new Promise(resolve => {
      let done = false;
      const m = modal({
        title: 'ยืนยัน',
        body: `<p>${message}</p>`,
        actions: `<button class="btn btn-ghost" data-close>ยกเลิก</button><button class="btn" data-ok>${okLabel || 'ยืนยัน'}</button>`,
        onOpen(el, close) {
          el.querySelector('[data-ok]').addEventListener('click', () => { done = true; resolve(true); close(); });
          el.addEventListener('click', e => { if (!done && (e.target === el || e.target.closest('[data-close]') || e.target.closest('.modal-close'))) resolve(false); });
        }
      });
      return m;
    });
  }

  /* ---------- Button loading helper ---------- */
  async function withLoading(btn, fn) {
    if (!btn || btn.disabled) return;
    btn.disabled = true; btn.classList.add('is-loading');
    try { return await fn(); }
    finally { btn.disabled = false; btn.classList.remove('is-loading'); }
  }

  function handleError(err) {
    console.error(err);
    toast(err && err.message ? err.message : 'เกิดข้อผิดพลาด กรุณาลองใหม่', 'error');
    if (err && err.code === 'UNAUTHORIZED') setTimeout(() => go('login.html?next=' + encodeURIComponent(location.pathname.split('/').pop())), 900);
  }

  function go(url) { location.href = url; }

  async function logout() {
    await SG.api.auth.logout();
    toast('ออกจากระบบแล้ว แล้วพบกันใหม่ค่ะ');
    setTimeout(() => go('index.html'), 400);
  }

  /* ---------- Common renderers ---------- */
  function tierBadge(tier) {
    const t = SG.config.tiers[tier] || {};
    return `<span class="tier tier-${tier}">${t.label || tier}</span>`;
  }
  function prizeCard(p, opts) {
    opts = opts || {};
    const stock = p.stock === null || p.stock === undefined ? 'ไม่จำกัด' : U.num(p.stock);
    return `
      <article class="card prize-card card-hover t-${p.tier} ${p.soldOut ? 'sold-out' : ''}">
        <div class="pc-img">${tierBadge(p.tier)}${p.soldOut ? '<span class="sold-tag">หมดแล้ว</span>' : ''}${ic(p.icon)}</div>
        <h4>${U.esc(p.name)}</h4>
        <p>${U.esc(p.description || '')}</p>
        ${opts.meta === false ? '' : `<div class="pc-meta"><span>โอกาส <b>${(p.rate !== undefined ? p.rate : p.probability).toFixed(2)}%</b></span><span>คงเหลือ <b>${stock}</b></span></div>`}
      </article>`;
  }
  function empty(icon, title, text, action) {
    return `<div class="empty"><div class="empty-ic">${ic(icon)}</div><h4>${title}</h4><p class="small">${text || ''}</p>${action || ''}</div>`;
  }
  function timeAgo(iso) {
    const s = Math.floor((Date.now() - new Date(iso)) / 1000);
    if (s < 60) return 'เมื่อสักครู่';
    if (s < 3600) return Math.floor(s / 60) + ' นาทีที่แล้ว';
    if (s < 86400) return Math.floor(s / 3600) + ' ชม.ที่แล้ว';
    return Math.floor(s / 86400) + ' วันที่แล้ว';
  }

  function fillIcons(root) {
    (root || document).querySelectorAll('[data-icon]').forEach(e => { if (!e.firstChild) e.innerHTML = ic(e.dataset.icon); });
  }

  /* ---------- Scroll reveal ---------- */
  function initReveal() {
    const els = document.querySelectorAll('.reveal-up');
    if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }), { threshold: .12 });
    els.forEach(e => io.observe(e));
  }

  /* ---------- Boot ---------- */
  async function boot() {
    await SG.api.ensureSeed();
    const user = await SG.api.auth.me();
    currentUser = user;

    if (authMode === 'required' && !user) return go('login.html?next=' + encodeURIComponent(location.pathname.split('/').pop() || 'index.html'));
    if (authMode === 'admin' && (!user || user.role !== 'admin')) {
      if (!user) return go('login.html?next=admin.html');
    }
    if (authMode === 'guest' && user) {
      const next = new URLSearchParams(location.search).get('next');
      return go(next && /^[\w\-]+\.html(#.*)?$/.test(next) ? next : 'gacha.html');
    }

    renderHeader(user);
    renderFooter();
    fillIcons();
    setUser(user);
    document.body.classList.add('ready');
    initReveal();
    for (const fn of readyFns) {
      try { await fn(user); } catch (e) { handleError(e); }
    }
  }

  function ready(fn) { readyFns.push(fn); }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 0);

  return {
    ready, toast, modal, confirm: confirmBox, withLoading, handleError, go, logout,
    refreshUser, setUser, fillIcons, tierBadge, prizeCard, empty, timeAgo, initReveal,
    get user() { return currentUser; }
  };
})();

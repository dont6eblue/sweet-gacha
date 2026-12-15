/* SWEET GACHA — App shell (ไม่มีระบบสมาชิก: ระบุตัวตนด้วยรหัสออเดอร์ + token) */
window.SG = window.SG || {};
SG.app = (function () {
  const U = SG.util, page = document.body.dataset.page || '';
  const app = { user: null, order: null };
  const NAV = [['index.html', 'home', 'ซื้อ Spin'], ['gacha.html', 'gacha', 'หมุน Gacha']];

  app.saveOrder = o => localStorage.setItem('sg_order', JSON.stringify(o));
  app.loadOrder = function () {
    const q = new URLSearchParams(location.search);
    if (q.get('o') && q.get('t')) { const o = { id: q.get('o'), token: q.get('t') }; app.saveOrder(o); return o; }
    try { return JSON.parse(localStorage.getItem('sg_order')); } catch (e) { return null; }
  };
  app.go = u => { location.href = u; };
  app.tierBadge = t => `<span class="tier tier-${t.toLowerCase()}">${(SG.config.tiers[t] || {}).label || t}</span>`;
  app.timeAgo = iso => { const m = Math.max(0, (Date.now() - new Date(iso)) / 6e4); return m < 1 ? 'เมื่อสักครู่' : m < 60 ? Math.floor(m) + ' นาที' : m < 1440 ? Math.floor(m / 60) + ' ชม.' : Math.floor(m / 1440) + ' วัน'; };
  app.toast = (msg, type) => {
    const t = document.createElement('div'); t.textContent = msg;
    t.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:9999;padding:12px 20px;border-radius:14px;color:#fff;font-size:.95rem;max-width:90vw;background:' + (type === 'error' ? '#c0566a' : '#a96f7c');
    document.body.appendChild(t); setTimeout(() => t.remove(), 3500);
  };
  app.handleError = e => app.toast(e.message || 'เกิดข้อผิดพลาด', 'error');
  app.modal = ({ title, body, actions }) => {
    const m = document.createElement('div');
    m.style.cssText = 'position:fixed;inset:0;z-index:9998;background:rgba(74,59,63,.45);display:grid;place-items:center;padding:16px';
    m.innerHTML = `<div class="card framed" style="max-width:420px;width:100%"><h3>${title}</h3>${body}<div style="display:flex;gap:10px;justify-content:center;margin-top:16px">${actions || ''}</div></div>`;
    m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-close]')) m.remove(); });
    document.body.appendChild(m);
  };
  app.refreshUser = async function () {
    app.user = null;
    if (!app.order) return null;
    try {
      const o = await SG.api.order(app.order.id, app.order.token);
      app.info = o; app.user = { spins: o.spinsLeft, name: o.name };
    } catch (e) { app.user = null; }
    document.querySelectorAll('[data-bind="spins"]').forEach(el => { el.textContent = app.user ? app.user.spins : '—'; });
    return app.user;
  };
  function header() {
    const el = document.getElementById('app-header'); if (!el) return;
    el.outerHTML = `<header class="site-header"><div class="container nav-wrap">
      <a href="index.html" class="brand"><span class="brand-mark">${SG.icons.get('teacup')}</span>
      <span class="brand-text"><span class="brand-name">SWEET GACHA</span><span class="brand-sub">Salon de Thé · Private Tea Room</span></span></a>
      <nav class="main-nav" style="display:flex">${NAV.map(n => `<a href="${n[0]}" class="${n[1] === page ? 'active' : ''}">${n[2]}</a>`).join('')}</nav>
      </div><div class="lace-strip"></div></header>`;
    const f = document.getElementById('app-footer');
    if (f) f.outerHTML = '<footer style="text-align:center;padding:30px 12px;color:#918985;font-size:.85rem">© SWEET GACHA · Salon de Thé</footer>';
  }
  app.ready = fn => {
    const run = async () => { header(); app.order = app.loadOrder(); await app.refreshUser(); await fn(app.user); };
    document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', run) : run();
  };
  return app;
})();

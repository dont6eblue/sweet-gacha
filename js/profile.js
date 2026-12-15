/* SWEET GACHA — Profile page */
SG.app.ready(async function (user) {
  const U = SG.util, app = SG.app, ic = SG.icons.get;
  const AVATARS = ['teacup', 'teapot', 'cake', 'flower', 'ribbon', 'pearl', 'mirror', 'macaron', 'tiered', 'lace', 'luxurybox', 'teaset'];
  let avatar = user.avatar || 'teacup';

  async function renderCard() {
    const u = app.user;
    const st = await SG.api.history.stats();
    const total = st.totalSpins || 1;
    document.getElementById('profileCard').innerHTML = `
      <div class="pf-avatar">${ic(u.avatar || 'teacup')}</div>
      <h2>${U.esc(u.displayName)}</h2>
      <p class="muted small" style="margin-bottom:6px">@${U.esc(u.username)} ${u.role === 'admin' ? '· <span class="pill pill-warn">Admin</span>' : ''}</p>
      <p class="small muted">สมาชิกตั้งแต่ ${new Date(u.createdAt).toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
      <div class="ornament" style="margin:14px auto"><span>❦</span></div>
      <div class="grid grid-2" style="gap:10px">
        <div class="card" style="padding:12px"><span class="small muted">ยอดเงิน</span><br><b data-bind="balance">${U.money(u.balance)}</b></div>
        <div class="card" style="padding:12px"><span class="small muted">Spin</span><br><b data-bind="spins">${U.num(u.spins)}</b></div>
      </div>
      <div class="collection-bar">
        <b style="color:var(--rose-700);font-family:var(--font-display);font-size:1.15rem">คอลเลกชัน (${st.totalSpins})</b>
        ${Object.keys(SG.config.tiers).reverse().map(t => `
          <div><span>${app.tierBadge(t)}</span><span>${st.byTier[t]}</span></div>
          <div class="tier-bar" style="margin:0 0 4px;height:6px"><span style="width:${st.byTier[t] / total * 100}%;background:var(--tier-${t.toLowerCase()})"></span></div>`).join('')}
      </div>
      <div style="display:grid;gap:10px;margin-top:20px">
        ${u.role === 'admin' ? '<a href="admin.html" class="btn btn-gold btn-block">Admin Dashboard</a>' : ''}
        <button class="btn btn-ghost btn-block" data-action="logout2">ออกจากระบบ</button>
      </div>`;
    document.querySelector('[data-action="logout2"]').addEventListener('click', app.logout);
  }

  function fill() {
    const u = app.user;
    document.getElementById('pfName').value = u.displayName || '';
    document.getElementById('pfEmail').value = u.email || '';
    document.getElementById('pfUser').value = u.username;
    document.getElementById('pfPhone').value = u.phone || '';
    document.getElementById('pfAddress').value = u.address || '';
    renderAvatars();
  }
  function renderAvatars() {
    const el = document.getElementById('avatarPick');
    el.innerHTML = AVATARS.map(a => `<button type="button" class="${a === avatar ? 'active' : ''}" data-av="${a}" aria-label="${a}">${ic(a)}</button>`).join('');
  }
  document.getElementById('avatarPick').addEventListener('click', e => {
    const b = e.target.closest('[data-av]'); if (!b) return;
    avatar = b.dataset.av; renderAvatars();
  });

  document.getElementById('profileForm').addEventListener('submit', async e => {
    e.preventDefault();
    const err = document.getElementById('profileError'); err.textContent = '';
    await app.withLoading(document.getElementById('profileSave'), async () => {
      try {
        const u = await SG.api.auth.updateProfile({
          displayName: document.getElementById('pfName').value,
          email: document.getElementById('pfEmail').value,
          phone: document.getElementById('pfPhone').value,
          address: document.getElementById('pfAddress').value,
          avatar
        });
        app.setUser(u);
        document.querySelectorAll('.avatar-btn').forEach(b => { b.innerHTML = ic(u.avatar); });
        app.toast('บันทึกข้อมูลเรียบร้อยแล้ว', 'success');
        renderCard();
      } catch (ex) { err.textContent = ex.message; }
    });
  });

  document.getElementById('pwForm').addEventListener('submit', async e => {
    e.preventDefault();
    const err = document.getElementById('pwError'); err.textContent = '';
    const cur = document.getElementById('pwCur').value, n1 = document.getElementById('pwNew').value, n2 = document.getElementById('pwNew2').value;
    if (n1 !== n2) { err.textContent = 'รหัสผ่านใหม่ทั้งสองช่องไม่ตรงกัน'; return; }
    await app.withLoading(document.getElementById('pwSave'), async () => {
      try {
        await SG.api.auth.changePassword({ current: cur, next: n1 });
        e.target.reset();
        app.toast('เปลี่ยนรหัสผ่านสำเร็จ', 'success');
      } catch (ex) { err.textContent = ex.message; }
    });
  });

  fill();
  renderCard();
});

/* SWEET GACHA — Login / Register */
SG.app.ready(function () {
  const app = SG.app;
  const tabs = document.querySelectorAll('#authTabs button');
  const forms = { login: document.getElementById('loginForm'), register: document.getElementById('registerForm') };
  const next = new URLSearchParams(location.search).get('next');
  const dest = next && /^[\w\-]+\.html(#.*)?$/.test(next) ? next : 'gacha.html';

  function show(tab) {
    tabs.forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    Object.keys(forms).forEach(k => forms[k].classList.toggle('hidden', k !== tab));
  }
  tabs.forEach(b => b.addEventListener('click', () => { show(b.dataset.tab); history.replaceState(null, '', b.dataset.tab === 'register' ? '#register' : location.pathname + location.search); }));
  if (location.hash === '#register') show('register');

  document.querySelectorAll('[data-demo]').forEach(b => b.addEventListener('click', () => {
    const d = SG.config.seedAccounts.find(a => a.username === b.dataset.demo);
    document.getElementById('liId').value = d.username;
    document.getElementById('liPw').value = d.password;
  }));

  forms.login.addEventListener('submit', async e => {
    e.preventDefault();
    const err = document.getElementById('loginError'); err.textContent = '';
    const identifier = document.getElementById('liId').value;
    const password = document.getElementById('liPw').value;
    if (!identifier || !password) { err.textContent = 'กรุณากรอกชื่อผู้ใช้และรหัสผ่าน'; return; }
    await app.withLoading(document.getElementById('loginBtn'), async () => {
      try {
        const u = await SG.api.auth.login({ identifier, password });
        app.toast('ยินดีต้อนรับกลับมาค่ะ ' + u.displayName, 'success');
        setTimeout(() => app.go(u.role === 'admin' && !next ? 'admin.html' : dest), 500);
      } catch (ex) { err.textContent = ex.message; }
    });
  });

  forms.register.addEventListener('submit', async e => {
    e.preventDefault();
    const err = document.getElementById('registerError'); err.textContent = '';
    const v = id => document.getElementById(id).value;
    if (v('rgPw') !== v('rgPw2')) { err.textContent = 'รหัสผ่านทั้งสองช่องไม่ตรงกัน'; return; }
    if (!document.getElementById('rgAgree').checked) { err.textContent = 'กรุณายอมรับเงื่อนไขการใช้งาน'; return; }
    await app.withLoading(document.getElementById('registerBtn'), async () => {
      try {
        const u = await SG.api.auth.register({ username: v('rgUser'), email: v('rgEmail'), password: v('rgPw'), displayName: v('rgName') });
        app.toast('สมัครสมาชิกสำเร็จ ยินดีต้อนรับ ' + u.displayName, 'success');
        setTimeout(() => app.go(next ? dest : 'wallet.html'), 600);
      } catch (ex) { err.textContent = ex.message; }
    });
  });
});

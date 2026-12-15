/* =========================================================
   SWEET GACHA — Luxury Tea Cabinet (ตู้ Gacha)
   สร้าง markup ตู้ + capsule สำหรับใช้ในหน้า Home และ Gacha
   ========================================================= */
window.SG = window.SG || {};

SG.cabinet = (function () {
  const COLORS = ['#f3d3d9', '#e9b9c3', '#efe2c4', '#e8dcea', '#f6e6d6', '#d9e3dc', '#f9e6e9'];
  const BOW = `<svg viewBox="0 0 70 40" xmlns="http://www.w3.org/2000/svg"><path d="M35 20C25 6 6 4 6 16s16 14 29 4zm0 0c10-14 29-16 29-4S48 30 35 20z" fill="#e9b9c3" stroke="#c2a06a" stroke-width="1.5"/><path d="M31 22l-8 16 6-2 4 4 2-18zm8 0l8 16-6-2-4 4-2-18z" fill="#c48a96" stroke="#c2a06a" stroke-width="1.2"/><rect x="29" y="14" width="12" height="12" rx="4" fill="#a96f7c" stroke="#c2a06a" stroke-width="1.2"/></svg>`;

  function capsulesHTML(n) {
    // วาง capsule เป็นกองด้านล่างโดม แบบ pseudo-random แต่คงที่
    let html = '';
    const rows = [[6, 82], [5, 64], [4, 46], [3, 30]];
    let k = 0;
    rows.forEach(([count, top], ri) => {
      for (let i = 0; i < count && k < n; i++, k++) {
        const left = (100 - count * 18) / 2 + i * 18 + (ri % 2 ? 2 : 0) - 2;
        const pearl = k % 5 === 3;
        const r = (k * 47) % 360;
        const v = (a, b) => (((k * 9301 + a * 49297) % 233280) / 233280) * (b * 2) - b;
        html += `<span class="capsule${pearl ? ' pearl' : ''}" style="--c:${COLORS[k % COLORS.length]};left:${left}%;top:${top - 12}%;--r:${r}deg;--d:${(.45 + (k % 4) * .08).toFixed(2)}s;--tx1:${v(1, 18).toFixed(0)}px;--ty1:${(-20 - Math.abs(v(2, 50))).toFixed(0)}px;--tx2:${v(3, 22).toFixed(0)}px;--ty2:${(-10 - Math.abs(v(4, 40))).toFixed(0)}px;--tx3:${v(5, 16).toFixed(0)}px;--ty3:${(-30 - Math.abs(v(6, 60))).toFixed(0)}px"></span>`;
      }
    });
    return html;
  }

  function html(opts) {
    opts = opts || {};
    return `
      <div class="cabinet" id="${opts.id || 'cabinet'}" style="${opts.width ? '--w:' + opts.width : ''}">
        <div class="cab-crown">
          <div class="finial"></div>
          <div class="arch"></div>
          <span class="ribbon-l"></span><span class="ribbon-r"></span>
          <div class="plate">Maison de Thé</div>
        </div>
        <div class="cab-body">
          <div class="cab-glass">
            <div class="capsules">${capsulesHTML(18)}</div>
            <div class="shelf-lace"></div>
          </div>
          <div class="cab-panel">
            <div class="label">Spins<strong data-bind="spins">${opts.spins != null ? opts.spins : '—'}</strong></div>
            <button class="knob" id="${opts.knobId || 'knob'}" aria-label="หมุน Gacha" ${opts.interactive ? '' : 'tabindex="-1"'}></button>
            <div class="label">Pearl<strong>№ 01</strong></div>
          </div>
          <div class="cab-drawer"><span class="drop-capsule" id="${opts.dropId || 'dropCapsule'}"></span></div>
        </div>
        <div class="cab-base"></div>
        <div class="cab-legs"><span></span><span></span><span></span></div>
      </div>`;
  }

  return { html, COLORS, BOW };
})();

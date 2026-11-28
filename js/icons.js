/* =========================================================
   SWEET GACHA — SVG Illustration Library
   ภาพประกอบทั้งหมดเป็น inline SVG (ไม่ต้องโหลดไฟล์รูป)
   ========================================================= */
window.SG = window.SG || {};

SG.icons = (function () {
  const C = {
    pink: '#f6dfe3', pink2: '#efc6ce', rose: '#c98f9b', rose2: '#b47784',
    cream: '#fdf8f1', cream2: '#f3e9dc', gray: '#dcd7d4', gray2: '#a79f9d',
    gold: '#c9a86a', gold2: '#e6d3a8', white: '#ffffff', berry: '#d9677c', leaf: '#a9b89a'
  };
  const wrap = (body, label) =>
    `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label || ''}">${body}</svg>`;
  const shine = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".55"/>`;

  const lib = {
    teacup: () => wrap(`
      <ellipse cx="60" cy="92" rx="44" ry="10" fill="${C.cream2}" stroke="${C.gold}" stroke-width="2"/>
      <ellipse cx="60" cy="90" rx="30" ry="5" fill="${C.cream}"/>
      <path d="M83 52c13-2 18 6 15 13-3 8-12 10-19 9" fill="none" stroke="${C.gold}" stroke-width="5" stroke-linecap="round"/>
      <path d="M26 46h68c0 22-12 42-34 42S26 68 26 46z" fill="${C.pink}" stroke="${C.gold}" stroke-width="2"/>
      <ellipse cx="60" cy="46" rx="34" ry="7" fill="${C.cream}" stroke="${C.gold}" stroke-width="2"/>
      <ellipse cx="60" cy="47" rx="28" ry="4.5" fill="#d6b28f" opacity=".7"/>
      <circle cx="47" cy="66" r="5" fill="${C.rose}" opacity=".7"/><circle cx="60" cy="70" r="5" fill="${C.rose}" opacity=".55"/><circle cx="73" cy="66" r="5" fill="${C.rose}" opacity=".7"/>
      <path d="M50 34c-4-6 4-8 0-15M62 32c-4-6 4-8 0-15M74 34c-4-6 4-8 0-15" fill="none" stroke="${C.gray}" stroke-width="2.5" stroke-linecap="round"/>
      ${shine(38, 58, 4, 9)}`, 'Teacup'),

    teapot: () => wrap(`
      <path d="M86 58c14-6 20-14 22-24-8 2-16 10-22 18" fill="${C.pink}" stroke="${C.gold}" stroke-width="2"/>
      <path d="M30 56c-14-4-18 10-10 18 4 4 8 5 12 5" fill="none" stroke="${C.gold}" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="58" cy="68" rx="32" ry="26" fill="${C.pink}" stroke="${C.gold}" stroke-width="2"/>
      <path d="M30 62h56" stroke="${C.gold}" stroke-width="2"/>
      <ellipse cx="58" cy="44" rx="20" ry="6" fill="${C.cream}" stroke="${C.gold}" stroke-width="2"/>
      <path d="M44 44c2-8 26-8 28 0" fill="${C.cream}" stroke="${C.gold}" stroke-width="2"/>
      <circle cx="58" cy="32" r="5" fill="${C.gold}"/>
      <g transform="translate(58 76)"><circle r="7" fill="${C.rose}"/><circle r="3.5" fill="${C.rose2}"/>
      <path d="M-14 2c4-4 6-4 8 0M8 2c4-4 6-4 8 0" stroke="${C.leaf}" stroke-width="3" fill="none" stroke-linecap="round"/></g>
      <ellipse cx="58" cy="94" rx="22" ry="4" fill="${C.gold2}"/>
      ${shine(42, 62, 5, 10)}`, 'Teapot'),

    teaset: () => wrap(`
      <ellipse cx="60" cy="100" rx="52" ry="8" fill="${C.cream2}" stroke="${C.gold}" stroke-width="1.5"/>
      <g transform="translate(18 18) scale(.62)">
        <path d="M86 58c14-6 20-14 22-24-8 2-16 10-22 18" fill="${C.pink}" stroke="${C.gold}" stroke-width="3"/>
        <path d="M30 56c-14-4-18 10-10 18 4 4 8 5 12 5" fill="none" stroke="${C.gold}" stroke-width="6" stroke-linecap="round"/>
        <ellipse cx="58" cy="68" rx="32" ry="26" fill="${C.pink}" stroke="${C.gold}" stroke-width="3"/>
        <ellipse cx="58" cy="44" rx="20" ry="6" fill="${C.cream}" stroke="${C.gold}" stroke-width="3"/>
        <path d="M44 44c2-8 26-8 28 0" fill="${C.cream}" stroke="${C.gold}" stroke-width="3"/><circle cx="58" cy="32" r="6" fill="${C.gold}"/>
        <circle cx="58" cy="74" r="9" fill="${C.rose}"/>
      </g>
      <g transform="translate(56 52) scale(.5)">
        <ellipse cx="60" cy="92" rx="44" ry="10" fill="${C.cream}" stroke="${C.gold}" stroke-width="3"/>
        <path d="M83 52c13-2 18 6 15 13-3 8-12 10-19 9" fill="none" stroke="${C.gold}" stroke-width="7" stroke-linecap="round"/>
        <path d="M26 46h68c0 22-12 42-34 42S26 68 26 46z" fill="${C.cream}" stroke="${C.gold}" stroke-width="3"/>
        <ellipse cx="60" cy="46" rx="34" ry="7" fill="${C.pink}" stroke="${C.gold}" stroke-width="3"/>
        <circle cx="60" cy="68" r="8" fill="${C.rose}" opacity=".7"/>
      </g>
      <g transform="translate(74 70) scale(.38)">
        <ellipse cx="60" cy="92" rx="44" ry="10" fill="${C.cream}" stroke="${C.gold}" stroke-width="4"/>
        <path d="M26 46h68c0 22-12 42-34 42S26 68 26 46z" fill="${C.pink}" stroke="${C.gold}" stroke-width="4"/>
        <ellipse cx="60" cy="46" rx="34" ry="7" fill="${C.cream}" stroke="${C.gold}" stroke-width="4"/>
      </g>`, 'Tea Set'),

    cake: () => wrap(`
      <ellipse cx="60" cy="100" rx="46" ry="8" fill="${C.cream2}" stroke="${C.gold}" stroke-width="2"/>
      <path d="M60 100v-4" stroke="${C.gold}" stroke-width="3"/>
      <rect x="22" y="64" width="76" height="32" rx="6" fill="${C.pink}" stroke="${C.gold}" stroke-width="2"/>
      <path d="M22 70c6 8 10 0 15 6s10-2 15 4 10-2 15 4 10-4 15 2 10-2 16-6V64H22z" fill="${C.cream}"/>
      <rect x="36" y="40" width="48" height="26" rx="5" fill="${C.pink2}" stroke="${C.gold}" stroke-width="2"/>
      <path d="M36 46c5 6 8 0 12 4s8-2 12 3 8-2 12 2 8-4 12-6v-9H36z" fill="${C.cream}"/>
      <path d="M22 84h76" stroke="${C.gold2}" stroke-width="2" stroke-dasharray="2 4"/>
      <g transform="translate(60 33)">
        <path d="M0 6C-9 6-10-4-5-8c3-2 7-2 10 0 5 4 4 14-5 14z" fill="${C.berry}"/>
        <path d="M-4-8l4-5 4 5" fill="${C.leaf}"/>
        <circle cx="-2" cy="-2" r=".9" fill="#fbe3a6"/><circle cx="2" cy="1" r=".9" fill="#fbe3a6"/><circle cx="-1" cy="3" r=".9" fill="#fbe3a6"/>
      </g>
      <circle cx="32" cy="58" r="3" fill="${C.gold}"/><circle cx="88" cy="58" r="3" fill="${C.gold}"/>
      ${shine(30, 82, 3, 7)}`, 'Cake'),

    ribbon: () => wrap(`
      <path d="M60 58C42 36 18 30 16 46s10 30 44 14" fill="${C.pink2}" stroke="${C.gold}" stroke-width="2"/>
      <path d="M60 58c18-22 42-28 44-12s-10 30-44 14" fill="${C.pink2}" stroke="${C.gold}" stroke-width="2"/>
      <path d="M30 46c6-4 16-2 24 8M90 46c-6-4-16-2-24 8" fill="none" stroke="${C.rose}" stroke-width="2" opacity=".6"/>
      <path d="M54 62L36 102l12-4 6 10 8-44zM66 62l18 40-12-4-6 10-8-44z" fill="${C.rose}" stroke="${C.gold}" stroke-width="2" stroke-linejoin="round"/>
      <rect x="51" y="50" width="18" height="16" rx="6" fill="${C.rose2}" stroke="${C.gold}" stroke-width="2"/>
      ${shine(28, 44, 5, 3)}${shine(92, 44, 5, 3)}`, 'Ribbon'),

    giftcard: () => wrap(`
      <rect x="14" y="30" width="92" height="60" rx="8" fill="${C.cream}" stroke="${C.gold}" stroke-width="2"/>
      <rect x="20" y="36" width="80" height="48" rx="5" fill="none" stroke="${C.gold2}" stroke-width="1.5" stroke-dasharray="3 3"/>
      <rect x="40" y="30" width="10" height="60" fill="${C.pink2}"/>
      <path d="M45 46c-10-12-22-6-16 2 4 4 12 2 16-2zm0 0c10-12 22-6 16 2-4 4-12 2-16-2z" fill="${C.rose}" stroke="${C.gold}" stroke-width="1.5"/>
      <text x="62" y="58" font-family="Georgia,serif" font-size="11" fill="${C.rose2}" font-style="italic">Café</text>
      <text x="62" y="72" font-family="Georgia,serif" font-size="9" fill="${C.gold}" letter-spacing="1">GIFT</text>
      <g transform="translate(88 76) scale(.5)"><path d="M-10 0h20c0 9-4 14-10 14S-10 9-10 0z" fill="${C.pink}" stroke="${C.gold}" stroke-width="3"/></g>`, 'Gift Card'),

    lace: () => {
      let sc = '';
      for (let i = 0; i < 8; i++) {
        const p = 20 + i * 10 + 5;
        sc += `<circle cx="${p}" cy="20" r="5"/><circle cx="${p}" cy="100" r="5"/><circle cx="20" cy="${p}" r="5"/><circle cx="100" cy="${p}" r="5"/>`;
      }
      return wrap(`
        <g fill="${C.cream}" stroke="${C.gold2}" stroke-width="1.5">${sc}</g>
        <rect x="20" y="20" width="80" height="80" fill="${C.cream}" stroke="${C.gold2}" stroke-width="1.5"/>
        <rect x="28" y="28" width="64" height="64" fill="none" stroke="${C.pink2}" stroke-width="1.5" stroke-dasharray="1 3"/>
        <g transform="translate(76 76)">
          <circle r="9" fill="${C.pink2}"/><circle r="5.5" fill="${C.rose}"/><circle r="2.5" fill="${C.rose2}"/>
          <path d="M-8 6c-6 2-8 6-8 6s6 0 9-4M8 6c6 2 8 6 8 6s-6 0-9-4" fill="${C.leaf}"/>
        </g>
        <path d="M30 36q10-6 20 0t20 0" stroke="${C.pink2}" fill="none" stroke-width="1.5"/>`, 'Lace Handkerchief');
    },

    pearl: () => {
      let pearls = '';
      for (let i = 0; i <= 14; i++) {
        const a = Math.PI * (0.08 + i * 0.06);
        const x = 60 + Math.cos(a) * 30, y = 52 + Math.sin(a) * 24;
        pearls += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.2" fill="#fffaf5" stroke="${C.gray}" stroke-width=".8"/><circle cx="${(x - 1.3).toFixed(1)}" cy="${(y - 1.4).toFixed(1)}" r="1.2" fill="#fff"/>`;
      }
      return wrap(`
        <path d="M18 40l42-14 42 14-42 12z" fill="${C.rose}" stroke="${C.gold}" stroke-width="2"/>
        <path d="M18 40v44l42 14 42-14V40L60 52z" fill="${C.pink2}" stroke="${C.gold}" stroke-width="2"/>
        <path d="M24 46v34l36 12 36-12V46L60 56z" fill="${C.rose2}" opacity=".85"/>
        <g transform="translate(0 18)">${pearls}</g>
        <circle cx="60" cy="94" r="6" fill="#fffaf5" stroke="${C.gold}" stroke-width="1.5"/>
        <path d="M60 52v46" stroke="${C.gold}" stroke-width="1.5" opacity=".5"/>`, 'Pearl Gift Box');
    },

    mirror: () => wrap(`
      <path d="M44 98h32l-6-10H50z" fill="${C.gold2}" stroke="${C.gold}" stroke-width="2"/>
      <rect x="56" y="78" width="8" height="12" fill="${C.gold}"/>
      <ellipse cx="60" cy="48" rx="30" ry="36" fill="${C.gold2}" stroke="${C.gold}" stroke-width="2.5"/>
      <ellipse cx="60" cy="48" rx="23" ry="29" fill="#eef1f3" stroke="${C.gold}" stroke-width="1.5"/>
      <path d="M46 34c4-8 12-12 18-12" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/>
      <path d="M48 46l12-14" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>
      <g fill="${C.gold}"><circle cx="60" cy="10" r="5"/><circle cx="31" cy="34" r="3"/><circle cx="89" cy="34" r="3"/><circle cx="31" cy="62" r="3"/><circle cx="89" cy="62" r="3"/></g>
      <g transform="translate(60 12)"><circle r="6" fill="${C.pink2}"/><circle r="3" fill="${C.rose}"/></g>
      <path d="M40 82c8 4 32 4 40 0" fill="none" stroke="${C.gold}" stroke-width="2"/>`, 'Vintage Mirror'),

    tiered: () => wrap(`
      <path d="M60 10v94" stroke="${C.gold}" stroke-width="3"/>
      <circle cx="60" cy="10" r="4" fill="${C.gold}"/>
      <ellipse cx="60" cy="40" rx="20" ry="4" fill="${C.cream}" stroke="${C.gold}" stroke-width="2"/>
      <ellipse cx="60" cy="68" rx="32" ry="5" fill="${C.cream}" stroke="${C.gold}" stroke-width="2"/>
      <ellipse cx="60" cy="98" rx="44" ry="6" fill="${C.cream}" stroke="${C.gold}" stroke-width="2"/>
      <g><ellipse cx="52" cy="35" rx="6" ry="4" fill="${C.pink2}"/><ellipse cx="68" cy="35" rx="6" ry="4" fill="#d8c3e0"/>
      <path d="M44 63c0-8 12-8 12 0zM64 63c0-8 12-8 12 0z" fill="${C.berry}" opacity=".8"/>
      <rect x="34" y="88" width="16" height="9" rx="2" fill="${C.pink}" stroke="${C.gold}"/><rect x="52" y="86" width="16" height="11" rx="2" fill="#f3e3c3" stroke="${C.gold}"/><rect x="70" y="88" width="16" height="9" rx="2" fill="${C.pink2}" stroke="${C.gold}"/>
      <circle cx="42" cy="86" r="2.5" fill="${C.berry}"/><circle cx="78" cy="86" r="2.5" fill="${C.berry}"/></g>`, 'Afternoon Tea Set'),

    luxurybox: () => wrap(`
      <rect x="22" y="52" width="76" height="52" rx="4" fill="${C.pink2}" stroke="${C.gold}" stroke-width="2"/>
      <rect x="16" y="40" width="88" height="16" rx="3" fill="${C.rose}" stroke="${C.gold}" stroke-width="2"/>
      <rect x="54" y="40" width="12" height="64" fill="${C.gold2}" stroke="${C.gold}" stroke-width="1.5"/>
      <path d="M60 40C46 20 26 22 32 34c4 7 18 8 28 6zm0 0c14-20 34-18 28-6-4 7-18 8-28 6z" fill="${C.gold2}" stroke="${C.gold}" stroke-width="2"/>
      <circle cx="60" cy="40" r="5" fill="${C.gold}"/>
      <g fill="#fffaf5" stroke="${C.gold}" stroke-width=".8"><circle cx="34" cy="78" r="3"/><circle cx="42" cy="82" r="3"/><circle cx="78" cy="82" r="3"/><circle cx="86" cy="78" r="3"/></g>
      <path d="M8 18l3 6 6 3-6 3-3 6-3-6-6-3 6-3zM104 12l2 4 4 2-4 2-2 4-2-4-4-2 4-2z" fill="${C.gold}"/>
      ${shine(30, 70, 3, 10)}`, 'Luxury Gift Box'),

    flower: () => wrap(`
      <path d="M60 64v44" stroke="${C.leaf}" stroke-width="4"/>
      <path d="M60 88c-14-2-22-12-22-12s14-2 22 8M60 80c12-6 22-2 22-2s-8 10-22 8" fill="${C.leaf}"/>
      <circle cx="60" cy="44" r="24" fill="${C.pink2}"/><circle cx="60" cy="44" r="17" fill="${C.rose}"/>
      <path d="M60 30c10 0 14 10 6 16s-16-2-10-8 10 2 6 4" fill="none" stroke="${C.rose2}" stroke-width="3" stroke-linecap="round"/>`, 'Rose'),

    macaron: () => wrap(`
      <ellipse cx="60" cy="70" rx="38" ry="14" fill="${C.pink2}" stroke="${C.gold}" stroke-width="2"/>
      <rect x="24" y="56" width="72" height="10" rx="5" fill="${C.cream}"/>
      <ellipse cx="60" cy="52" rx="38" ry="14" fill="${C.pink2}" stroke="${C.gold}" stroke-width="2"/>
      ${shine(46, 47, 12, 4)}`, 'Macaron'),

    capsule: (color) => wrap(`
      <circle cx="60" cy="60" r="46" fill="${color || C.pink}" stroke="${C.gold}" stroke-width="2.5"/>
      <path d="M14 60a46 46 0 0 0 92 0z" fill="${C.cream}" stroke="${C.gold}" stroke-width="2.5"/>
      <path d="M14 60h92" stroke="${C.gold}" stroke-width="4"/>
      ${shine(42, 36, 12, 7)}`, 'Capsule')
  };

  function get(name, opt) { return (lib[name] || lib.teacup)(opt); }
  return { get, names: Object.keys(lib).filter(n => n !== 'capsule'), colors: C };
})();

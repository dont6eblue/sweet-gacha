/* SWEET GACHA — Home page */
SG.app.ready(async function (user) {
  const U = SG.util, app = SG.app, ic = SG.icons.get;

  document.getElementById('heroCabinet').innerHTML = SG.cabinet.html({ id: 'heroCab', width: 'min(330px, 74vw)', spins: user ? user.spins : '—' });
  document.querySelector('#heroCab .knob').addEventListener('click', () => app.go('gacha.html'));
  if (user) {
    const cta = document.getElementById('ctaJoin');
    cta.textContent = 'ไปที่ตู้ Gacha'; cta.href = 'gacha.html';
  }

  const rates = await SG.api.gacha.rates();
  const tiers = SG.config.tiers;
  const byTier = {};
  Object.keys(tiers).forEach(k => { byTier[k] = { rate: 0, items: [] }; });
  rates.forEach(p => { byTier[p.tier].rate += p.rate; byTier[p.tier].items.push(p); });

  document.getElementById('statPrizes').textContent = rates.length;
  document.getElementById('statLegend').textContent = byTier.LEGENDARY.rate.toFixed(1) + '%';

  const tierIcon = { COMMON: 'ribbon', RARE: 'teaset', EPIC: 'pearl', LEGENDARY: 'luxurybox' };
  document.getElementById('tierShowcase').innerHTML = Object.keys(tiers).map(k => `
    <div class="card framed tier-card card-hover reveal-up t-${k}">
      ${app.tierBadge(k)}
      <div class="tier-orb">${ic(tierIcon[k])}</div>
      <h3>${tiers[k].label}</h3>
      <div class="rate">${byTier[k].rate.toFixed(1)}%</div>
      <p class="small muted" style="margin:4px 0 0">${byTier[k].items.length} รางวัล · ${tiers[k].th}</p>
    </div>`).join('');

  const featured = ['LEGENDARY', 'EPIC', 'RARE', 'COMMON'].map(t => byTier[t].items[0]).filter(Boolean);
  document.getElementById('featuredPrizes').innerHTML = featured.map(p => app.prizeCard(p)).join('');

  const pkgs = await SG.api.shop.packages();
  document.getElementById('homePackages').innerHTML = pkgs.map((p, i) => `
    <div class="card framed package card-hover ${p.badge === 'ยอดนิยม' ? 'featured' : ''}">
      ${p.badge ? `<span class="pk-badge">${U.esc(p.badge)}</span>` : ''}
      <div class="pk-ic">${ic(['teacup', 'teaset', 'tiered'][i] || 'teapot')}</div>
      <div class="pk-name">${U.esc(p.name)}</div>
      <div class="pk-spins">${p.spins} <small>SPIN${p.spins > 1 ? 'S' : ''}</small></div>
      <div class="pk-price">${U.money(p.price)}</div>
      <div class="pk-unit">เฉลี่ย ${U.money(p.price / p.spins)} / Spin</div>
      <a href="buy-spin.html" class="btn ${p.badge === 'ยอดนิยม' ? 'btn-gold' : 'btn-ghost'}">เลือกแพ็กเกจนี้</a>
    </div>`).join('');

  const recent = await SG.api.gacha.recent({ limit: 6 });
  document.getElementById('recentFeed').innerHTML = recent.length ? recent.map(feedItem).join('')
    : app.empty('teacup', 'ยังไม่มีใครเปิดแคปซูล', 'มาเป็นคนแรกที่หมุนตู้ Tea Cabinet กันเถอะ', '<a href="gacha.html" class="btn btn-sm">หมุนเลย</a>');

  function feedItem(s, i) {
    return `<div class="feed-item" style="animation-delay:${i * .06}s">
      <div class="fi-img">${ic(s.icon)}</div>
      <div class="fi-text"><b>${U.esc(s.prizeName)}</b><span class="muted">${U.esc(s.owner)} · ${app.tierBadge(s.tier).replace('class="tier', 'style="font-size:.6rem;padding:0 6px" class="tier')}</span></div>
      <time>${app.timeAgo(s.createdAt)}</time></div>`;
  }
  SG.home = { feedItem };
  app.initReveal();
});

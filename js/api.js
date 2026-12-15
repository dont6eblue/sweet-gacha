/* SWEET GACHA — เรียก Google Apps Script (ไม่มี Content-Type header เพื่อเลี่ยง CORS preflight) */
window.SG = window.SG || {};
SG.net = {
  async get(params) {
    const r = await fetch(SG.config.gasUrl + '?' + new URLSearchParams(params));
    return SG.net.parse(r);
  },
  async post(body) {
    const r = await fetch(SG.config.gasUrl, { method: 'POST', body: JSON.stringify(body) });
    return SG.net.parse(r);
  },
  async parse(r) {
    const d = await r.json().catch(() => ({ ok: false, message: 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้' }));
    if (!d.ok) throw new Error(d.message || 'เกิดข้อผิดพลาด');
    return d;
  }
};
SG.api = {
  packages: () => SG.net.get({ action: 'init' }).then(d => d.packages),
  createOrder: (name, contact, packageId) => SG.net.post({ action: 'createOrder', name, contact, packageId }),
  sendSlip: (id, token, image) => SG.net.post({ action: 'slip', id, token, image }),
  order: (id, token) => SG.net.get({ action: 'order', id, token }).then(d => d.data),
  gacha: {
    rates: () => SG.net.get({ action: 'rates' }).then(d => d.data),
    recent: () => SG.net.get({ action: 'recent' }).then(d => d.data),
    spin: ({ count }) => SG.net.post({ action: 'spin', id: SG.app.order.id, token: SG.app.order.token, count })
  }
};

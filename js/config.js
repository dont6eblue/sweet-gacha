/* SWEET GACHA — ตั้งค่า (แก้ 3 อย่างนี้ก่อนใช้งาน) */
window.SG = window.SG || {};
SG.config = {
  appName: 'RUKA SWEET GACHA',
  gasUrl: 'https://script.google.com/macros/s/AKfycbwE_o6MdeJrNjv6RsoJj1k2bl7QlMno4zojy35lc1HrbRp9WmxXv_Mgw03o1ORXvzZR/exec', // URL ที่ได้จาก Deploy > Web app
  qrImage: 'img/qr.jpeg',                              // รูป QR รับเงินของคุณ (วางไฟล์ไว้ในโฟลเดอร์ img/)
  payeeName: 'นุศรา พลานนท์',
  tiers: {
    COMMON: { label: 'Common', th: 'ธรรมดา' }, RARE: { label: 'Rare', th: 'หายาก' },
    EPIC: { label: 'Epic', th: 'พิเศษ' }, LEGENDARY: { label: 'Legendary', th: 'ตำนาน' }
  }
};
SG.util = {
  esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); },
  money(n) { return '฿' + Number(n || 0).toLocaleString('th-TH'); },
  num(n) { return Number(n || 0).toLocaleString('th-TH'); },
  sleep(ms) { return new Promise(r => setTimeout(r, ms)); },
  random() { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] / 4294967296; }
};

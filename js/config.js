/* =========================================================
   SWEET GACHA — Global Configuration
   ---------------------------------------------------------
   เปลี่ยนค่าที่นี่เพื่อสลับจาก Demo (LocalStorage)
   ไปใช้ Backend จริงในอนาคต
   ========================================================= */
window.SG = window.SG || {};

SG.config = {
  appName: 'SWEET GACHA',
  currency: 'THB',

  /* 'local'  = เก็บข้อมูลใน LocalStorage (Demo)
     'remote' = เรียก REST API ที่ apiBaseUrl (ดู js/api.js > RemoteAdapter) */
  dataMode: 'local',
  apiBaseUrl: 'https://api.your-domain.com/v1',

  /* 'mock' = เติมเงินจำลอง  | อนาคต: 'omise', 'stripe', '2c2p', 'gbprimepay' */
  paymentProvider: 'mock',

  storagePrefix: 'sweetgacha.v1.',

  /* หน่วงเวลาจำลอง network (ms) เพื่อให้ UX เหมือนเรียก API จริง */
  simulatedLatency: 220,

  /* แพ็กเกจ Spin เริ่มต้น (Admin แก้ไขได้) */
  defaultPackages: [
    { id: 'pkg-1',  name: 'Petite Cup',   price: 100,  spins: 1,  badge: '' },
    { id: 'pkg-5',  name: 'Tea for Five', price: 500,  spins: 5,  badge: 'ยอดนิยม' },
    { id: 'pkg-10', name: 'Grand Afternoon', price: 1000, spins: 10, badge: 'คุ้มที่สุด' }
  ],

  /* ตัวเลือกเติมเงิน */
  topupOptions: [100, 300, 500, 1000, 2000, 5000],
  topupMin: 50,
  topupMax: 50000,

  tiers: {
    COMMON:    { label: 'Common',    th: 'ธรรมดา',  color: '#b9aeb0', order: 1 },
    RARE:      { label: 'Rare',      th: 'หายาก',   color: '#d79aa8', order: 2 },
    EPIC:      { label: 'Epic',      th: 'พิเศษ',   color: '#b48aa8', order: 3 },
    LEGENDARY: { label: 'Legendary', th: 'ตำนาน',  color: '#c9a86a', order: 4 }
  },

  /* บัญชี Demo ที่ถูกสร้างอัตโนมัติ */
  seedAccounts: [
    { username: 'admin', password: 'admin1234', displayName: 'Madame Admin', role: 'admin', balance: 0, spins: 0 },
    { username: 'demo',  password: 'demo1234',  displayName: 'Lady Demo',    role: 'user',  balance: 1000, spins: 3 }
  ]
};

/* =========================================================
   SWEET GACHA — Service Layer (API)
   ---------------------------------------------------------
   หน้าเว็บทุกหน้าเรียกใช้ข้อมูลผ่าน SG.api เท่านั้น
   ทุก method เป็น async (คืน Promise) เหมือนเรียก REST API จริง

   SG.api.auth     → register, login, logout, me, updateProfile, changePassword
   SG.api.wallet   → getBalance, topup, transactions
   SG.api.shop     → packages, buy
   SG.api.gacha    → rates, spin, recent
   SG.api.prizes   → list, inventory, claim
   SG.api.history  → spins, transactions, stats
   SG.api.admin    → stats, users, prizes CRUD, packages, claims, reset

   เมื่อมี Backend: ตั้ง SG.config.dataMode = 'remote'
   แล้ว implement endpoint ตาม RemoteAPI ด้านล่าง
   (สำคัญ: การสุ่มรางวัลต้องทำบน Server เท่านั้นใน Production)
   ========================================================= */
window.SG = window.SG || {};

SG.ApiError = class ApiError extends Error {
  constructor(message, code) { super(message); this.name = 'ApiError'; this.code = code || 'ERROR'; }
};

/* ---------------------------------------------------------
   Payment Gateway Adapters
   --------------------------------------------------------- */
SG.payments = {
  /* Demo: จำลองการชำระเงินสำเร็จเสมอ (ยกเว้นยอดผิดปกติ) */
  mock: {
    async charge({ amount, method }) {
      await SG.util.sleep(900);
      if (!(amount > 0)) throw new SG.ApiError('ยอดเงินไม่ถูกต้อง', 'INVALID_AMOUNT');
      return {
        status: 'success',
        provider: 'mock',
        method,
        reference: 'MOCK-' + Date.now().toString(36).toUpperCase(),
        paidAt: SG.util.now()
      };
    }
  }
  /* ตัวอย่างในอนาคต:
  omise: {
    async charge({ amount, method, token }) {
      // ส่ง token ไปให้ Backend สร้าง charge — ห้ามใช้ secret key ฝั่ง client
      return SG.http.post('/payments/omise/charge', { amount, method, token });
    }
  } */
};

/* ---------------------------------------------------------
   Seed ข้อมูลตั้งต้น
   --------------------------------------------------------- */
SG.seed = {
  prizes: [
    { name: 'Satin Ribbon Set',   tier: 'COMMON', probability: 22, stock: null, value: 190,  icon: 'ribbon',   description: 'ริบบิ้นผ้าซาตินสีชมพูหม่น 6 ม้วน พร้อมกล่องลูกไม้' },
    { name: 'Café Gift Card',     tier: 'COMMON', probability: 20, stock: null, value: 200,  icon: 'giftcard', description: 'บัตรของขวัญคาเฟ่มูลค่า 200 บาท' },
    { name: 'Lace Handkerchief',  tier: 'COMMON', probability: 18, stock: 500,  value: 250,  icon: 'lace',     description: 'ผ้าเช็ดหน้าลูกไม้ปักลายกุหลาบ' },
    { name: 'Porcelain Tea Set',  tier: 'RARE',   probability: 10, stock: 120,  value: 890,  icon: 'teaset',   description: 'ชุดถ้วยชาพอร์ซเลนลายดอกไม้ 2 ที่' },
    { name: 'Rose Teapot',        tier: 'RARE',   probability: 9,  stock: 100,  value: 1290, icon: 'teapot',   description: 'กาน้ำชาลายกุหลาบขอบทอง' },
    { name: 'Strawberry Cake Voucher', tier: 'RARE', probability: 8, stock: 150, value: 650, icon: 'cake', description: 'เค้กสตรอว์เบอร์รีชิฟฟอน 1 ปอนด์ จากร้านพาร์ทเนอร์' },
    { name: 'Pearl Gift Box',     tier: 'EPIC',   probability: 5,  stock: 40,   value: 2900, icon: 'pearl',    description: 'สร้อยไข่มุกน้ำจืดในกล่องกำมะหยี่' },
    { name: 'Vintage Mirror',     tier: 'EPIC',   probability: 5,  stock: 30,   value: 3500, icon: 'mirror',   description: 'กระจกตั้งโต๊ะวินเทจกรอบทองแชมเปญ' },
    { name: 'Afternoon Tea Set',  tier: 'LEGENDARY', probability: 2, stock: 10, value: 5900, icon: 'tiered',   description: 'Afternoon Tea สำหรับ 2 ท่าน ณ โรงแรมหรู' },
    { name: 'Luxury Gift Box',    tier: 'LEGENDARY', probability: 1, stock: 5,  value: 12000, icon: 'luxurybox', description: 'กล่องของขวัญสุดพิเศษ: ไข่มุก ชุดชา และกระจกวินเทจ' }
  ]
};

/* =========================================================
   Local implementation (ใช้ LocalStorage)
   ========================================================= */
SG.LocalAPI = (function () {
  const db = SG.storage;
  const U = SG.util;
  const T = { users: 'users', session: 'session', prizes: 'prizes', packages: 'packages', tx: 'transactions', spins: 'spins', meta: 'meta' };
  const SESSION_DAYS = 7;

  const latency = () => U.sleep(SG.config.simulatedLatency);
  const fail = (msg, code) => { throw new SG.ApiError(msg, code); };

  /* ---------- Boot / Seed ---------- */
  let seeded = null;
  async function ensureSeed() {
    if (seeded) return seeded;
    seeded = (async () => {
      const meta = db.read(T.meta, null);
      if (meta && meta.seeded) return;
      if (!db.all(T.prizes).length) {
        db.saveAll(T.prizes, SG.seed.prizes.map((p, i) => Object.assign({
          id: 'prz_' + (i + 1).toString().padStart(3, '0'), active: true, createdAt: U.now()
        }, p)));
      }
      if (!db.all(T.packages).length) {
        db.saveAll(T.packages, SG.config.defaultPackages.map(p => Object.assign({ active: true }, p)));
      }
      for (const acc of SG.config.seedAccounts) {
        if (!db.find(T.users, u => u.username === acc.username)) {
          db.insert(T.users, await makeUser(acc));
        }
      }
      db.write(T.meta, { seeded: true, version: 1, seededAt: U.now() });
    })();
    return seeded;
  }

  async function makeUser({ username, email, password, displayName, role, balance, spins }) {
    const salt = U.uid('salt');
    return {
      id: U.uid('usr'),
      username: username.toLowerCase(),
      email: (email || (username + '@sweetgacha.demo')).toLowerCase(),
      displayName: displayName || username,
      role: role || 'user',
      salt,
      passwordHash: await U.hash(salt + ':' + password),
      balance: balance || 0,
      spins: spins || 0,
      phone: '', address: '', avatar: 'teacup',
      createdAt: U.now()
    };
  }

  const publicUser = u => {
    if (!u) return null;
    const { passwordHash, salt, ...rest } = u;
    return rest;
  };

  /* ---------- Session ---------- */
  function sessionUser() {
    const s = db.read(T.session, null);
    if (!s) return null;
    if (new Date(s.expiresAt) < new Date()) { db.remove(T.session); return null; }
    return db.find(T.users, u => u.id === s.userId);
  }
  function requireUser() {
    const u = sessionUser();
    if (!u) fail('กรุณาเข้าสู่ระบบก่อน', 'UNAUTHORIZED');
    return u;
  }
  function requireAdmin() {
    const u = requireUser();
    if (u.role !== 'admin') fail('สำหรับผู้ดูแลระบบเท่านั้น', 'FORBIDDEN');
    return u;
  }

  /* =======================================================
     AUTH
     ======================================================= */
  const auth = {
    async register({ username, email, password, displayName }) {
      await ensureSeed(); await latency();
      username = String(username || '').trim().toLowerCase();
      email = String(email || '').trim().toLowerCase();
      if (!/^[a-z0-9_.]{3,20}$/.test(username)) fail('ชื่อผู้ใช้ต้องเป็น a-z, 0-9, _ หรือ . ความยาว 3–20 ตัว', 'VALIDATION');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail('รูปแบบอีเมลไม่ถูกต้อง', 'VALIDATION');
      if (String(password || '').length < 6) fail('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร', 'VALIDATION');
      if (db.find(T.users, u => u.username === username)) fail('ชื่อผู้ใช้นี้ถูกใช้แล้ว', 'DUPLICATE');
      if (db.find(T.users, u => u.email === email)) fail('อีเมลนี้ถูกใช้แล้ว', 'DUPLICATE');
      const user = await makeUser({ username, email, password, displayName: (displayName || '').trim() || username });
      db.insert(T.users, user);
      startSession(user);
      return publicUser(user);
    },

    async login({ identifier, password }) {
      await ensureSeed(); await latency();
      const id = String(identifier || '').trim().toLowerCase();
      const user = db.find(T.users, u => u.username === id || u.email === id);
      if (!user) fail('ไม่พบบัญชีผู้ใช้นี้', 'NOT_FOUND');
      if (user.disabled) fail('บัญชีนี้ถูกระงับการใช้งาน', 'DISABLED');
      const hash = await U.hash(user.salt + ':' + password);
      if (hash !== user.passwordHash) fail('รหัสผ่านไม่ถูกต้อง', 'INVALID_CREDENTIALS');
      startSession(user);
      db.update(T.users, user.id, { lastLoginAt: U.now() });
      return publicUser(user);
    },

    async logout() { db.remove(T.session); return true; },

    async me() { await ensureSeed(); return publicUser(sessionUser()); },

    async updateProfile(patch) {
      await latency();
      const u = requireUser();
      const allowed = {};
      ['displayName', 'phone', 'address', 'avatar'].forEach(k => {
        if (patch[k] !== undefined) allowed[k] = String(patch[k]).slice(0, 300);
      });
      if (patch.email !== undefined) {
        const email = String(patch.email).trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail('รูปแบบอีเมลไม่ถูกต้อง', 'VALIDATION');
        if (db.find(T.users, x => x.email === email && x.id !== u.id)) fail('อีเมลนี้ถูกใช้แล้ว', 'DUPLICATE');
        allowed.email = email;
      }
      if (allowed.displayName !== undefined && !allowed.displayName.trim()) fail('กรุณากรอกชื่อที่แสดง', 'VALIDATION');
      return publicUser(db.update(T.users, u.id, allowed));
    },

    async changePassword({ current, next }) {
      await latency();
      const u = requireUser();
      if ((await U.hash(u.salt + ':' + current)) !== u.passwordHash) fail('รหัสผ่านปัจจุบันไม่ถูกต้อง', 'INVALID_CREDENTIALS');
      if (String(next || '').length < 6) fail('รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร', 'VALIDATION');
      const salt = U.uid('salt');
      db.update(T.users, u.id, { salt, passwordHash: await U.hash(salt + ':' + next) });
      return true;
    }
  };

  function startSession(user) {
    db.write(T.session, {
      userId: user.id,
      token: U.uid('tok'),
      createdAt: U.now(),
      expiresAt: new Date(Date.now() + SESSION_DAYS * 864e5).toISOString()
    });
  }

  /* =======================================================
     WALLET
     ======================================================= */
  const wallet = {
    async getBalance() {
      await ensureSeed();
      const u = requireUser();
      return { balance: u.balance, spins: u.spins };
    },

    /* เติมเงิน → ผ่าน Payment Gateway adapter → เพิ่มยอดในกระเป๋า */
    async topup({ amount, method }) {
      await ensureSeed();
      const u = requireUser();
      amount = Math.round(Number(amount) * 100) / 100;
      const { topupMin, topupMax } = SG.config;
      if (!(amount >= topupMin)) fail('เติมเงินขั้นต่ำ ' + U.money(topupMin), 'VALIDATION');
      if (amount > topupMax) fail('เติมเงินสูงสุดครั้งละ ' + U.money(topupMax), 'VALIDATION');
      const gateway = SG.payments[SG.config.paymentProvider];
      if (!gateway) fail('ไม่พบช่องทางชำระเงิน', 'PAYMENT_PROVIDER');

      const payment = await gateway.charge({ amount, method, userId: u.id });
      if (payment.status !== 'success') fail('การชำระเงินไม่สำเร็จ', 'PAYMENT_FAILED');

      return db.transaction([T.users, T.tx], () => {
        const fresh = db.find(T.users, x => x.id === u.id);
        const balance = Math.round((fresh.balance + amount) * 100) / 100;
        db.update(T.users, u.id, { balance });
        const tx = db.insert(T.tx, {
          id: U.uid('txn'), userId: u.id, type: 'topup', amount, spins: 0,
          method, provider: payment.provider, reference: payment.reference,
          status: 'success', balanceAfter: balance, createdAt: U.now()
        });
        return { transaction: tx, balance };
      });
    },

    async transactions({ limit } = {}) {
      await ensureSeed(); await latency();
      const u = requireUser();
      const rows = db.filter(T.tx, t => t.userId === u.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      return limit ? rows.slice(0, limit) : rows;
    }
  };

  /* =======================================================
     SHOP (ซื้อ Spin)
     ======================================================= */
  const shop = {
    async packages() {
      await ensureSeed();
      return db.all(T.packages).filter(p => p.active !== false).sort((a, b) => a.price - b.price);
    },

    async buy({ packageId, quantity }) {
      await ensureSeed(); await latency();
      const u = requireUser();
      const qty = Math.max(1, Math.min(99, parseInt(quantity || 1, 10)));
      const pkg = db.find(T.packages, p => p.id === packageId && p.active !== false);
      if (!pkg) fail('ไม่พบแพ็กเกจนี้', 'NOT_FOUND');
      const price = pkg.price * qty;
      const spins = pkg.spins * qty;
      return db.transaction([T.users, T.tx], () => {
        const fresh = db.find(T.users, x => x.id === u.id);
        if (fresh.balance < price) fail('ยอดเงินในกระเป๋าไม่พอ กรุณาเติมเงิน', 'INSUFFICIENT_BALANCE');
        const balance = Math.round((fresh.balance - price) * 100) / 100;
        const totalSpins = fresh.spins + spins;
        db.update(T.users, u.id, { balance, spins: totalSpins });
        const tx = db.insert(T.tx, {
          id: U.uid('txn'), userId: u.id, type: 'purchase', amount: -price, spins,
          packageId: pkg.id, packageName: pkg.name + (qty > 1 ? ' ×' + qty : ''),
          method: 'wallet', status: 'success', balanceAfter: balance, createdAt: U.now()
        });
        return { transaction: tx, balance, spins: totalSpins };
      });
    }
  };

  /* =======================================================
     GACHA ENGINE
     ======================================================= */
  function eligiblePrizes() {
    return db.all(T.prizes).filter(p =>
      p.active !== false && Number(p.probability) > 0 && (p.stock === null || p.stock === undefined || p.stock > 0));
  }

  /* สุ่มแบบ Weighted Random ตาม probability
     ถ้ารางวัลใดหมด stock น้ำหนักจะถูกกระจายให้รางวัลที่เหลือตามสัดส่วน */
  function pickPrize(pool) {
    const total = pool.reduce((s, p) => s + Number(p.probability), 0);
    let r = U.random() * total;
    for (const p of pool) {
      r -= Number(p.probability);
      if (r < 0) return p;
    }
    return pool[pool.length - 1];
  }

  const gacha = {
    /* อัตราออกจริง ณ ตอนนี้ (normalized เป็น %) */
    async rates() {
      await ensureSeed();
      const pool = eligiblePrizes();
      const total = pool.reduce((s, p) => s + Number(p.probability), 0) || 1;
      const all = db.all(T.prizes).filter(p => p.active !== false);
      return all.map(p => {
        const inPool = pool.some(x => x.id === p.id);
        return Object.assign({}, p, { rate: inPool ? Number(p.probability) / total * 100 : 0, soldOut: !inPool });
      }).sort((a, b) => SG.config.tiers[b.tier].order - SG.config.tiers[a.tier].order || b.rate - a.rate);
    },

    async spin({ count } = {}) {
      await ensureSeed(); await latency();
      const u = requireUser();
      count = Math.max(1, Math.min(10, parseInt(count || 1, 10)));
      return db.transaction([T.users, T.prizes, T.spins], () => {
        const fresh = db.find(T.users, x => x.id === u.id);
        if (fresh.spins < count) fail('Spin ไม่พอ กรุณาซื้อ Spin เพิ่ม', 'INSUFFICIENT_SPINS');
        const batchId = U.uid('bat');
        const results = [];
        for (let i = 0; i < count; i++) {
          const pool = eligiblePrizes();
          if (!pool.length) fail('ขออภัย ของรางวัลหมดชั่วคราว ระบบไม่ได้หัก Spin', 'OUT_OF_STOCK');
          const prize = pickPrize(pool);
          if (prize.stock !== null && prize.stock !== undefined) {
            db.update(T.prizes, prize.id, { stock: prize.stock - 1 });
          }
          const rec = db.insert(T.spins, {
            id: U.uid('spn'), userId: u.id, batchId,
            prizeId: prize.id, prizeName: prize.name, tier: prize.tier, icon: prize.icon, value: prize.value,
            status: 'owned', createdAt: U.now()
          });
          results.push(Object.assign({}, rec, { description: prize.description }));
        }
        const spinsLeft = fresh.spins - count;
        db.update(T.users, u.id, { spins: spinsLeft, totalSpins: (fresh.totalSpins || 0) + count });
        return { results, spinsLeft, batchId };
      });
    },

    /* รางวัลล่าสุดของทุกคน (feed หน้าแรก/หน้า gacha) */
    async recent({ limit } = {}) {
      await ensureSeed();
      const users = db.all(T.users);
      return db.all(T.spins).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, limit || 8)
        .map(s => {
          const owner = users.find(x => x.id === s.userId);
          const name = owner ? owner.displayName : 'Guest';
          return Object.assign({}, s, { owner: name.length > 2 ? name.slice(0, 2) + '•••' : name });
        });
    }
  };

  /* =======================================================
     PRIZES / INVENTORY
     ======================================================= */
  const prizes = {
    async list() {
      await ensureSeed();
      return gacha.rates();
    },
    async inventory() {
      await ensureSeed(); await latency();
      const u = requireUser();
      return db.filter(T.spins, s => s.userId === u.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },
    /* ขอรับรางวัล (ส่งเรื่องให้ Admin จัดส่ง) */
    async claim({ spinId }) {
      await latency();
      const u = requireUser();
      const s = db.find(T.spins, x => x.id === spinId && x.userId === u.id);
      if (!s) fail('ไม่พบรางวัลนี้', 'NOT_FOUND');
      if (s.status !== 'owned') fail('รางวัลนี้ส่งคำขอแล้ว', 'ALREADY_CLAIMED');
      if (!u.address || !u.phone) fail('กรุณากรอกเบอร์โทรและที่อยู่ในหน้าโปรไฟล์ก่อนขอรับรางวัล', 'PROFILE_INCOMPLETE');
      return db.update(T.spins, s.id, { status: 'claimed', claimedAt: U.now(), shipTo: u.address, phone: u.phone });
    }
  };

  /* =======================================================
     HISTORY
     ======================================================= */
  const history = {
    async spins() { return prizes.inventory(); },
    async transactions() { return wallet.transactions(); },
    async stats() {
      await ensureSeed();
      const u = requireUser();
      const mine = db.filter(T.spins, s => s.userId === u.id);
      const tx = db.filter(T.tx, t => t.userId === u.id);
      const byTier = { COMMON: 0, RARE: 0, EPIC: 0, LEGENDARY: 0 };
      mine.forEach(s => { byTier[s.tier] = (byTier[s.tier] || 0) + 1; });
      return {
        totalSpins: mine.length,
        byTier,
        totalTopup: tx.filter(t => t.type === 'topup').reduce((s, t) => s + t.amount, 0),
        totalSpent: tx.filter(t => t.type === 'purchase').reduce((s, t) => s - t.amount, 0),
        prizeValue: mine.reduce((s, x) => s + (x.value || 0), 0)
      };
    }
  };

  /* =======================================================
     ADMIN
     ======================================================= */
  function validatePrize(p) {
    if (!String(p.name || '').trim()) fail('กรุณากรอกชื่อรางวัล', 'VALIDATION');
    if (!SG.config.tiers[p.tier]) fail('ระดับรางวัลไม่ถูกต้อง', 'VALIDATION');
    const prob = Number(p.probability);
    if (!(prob >= 0) || prob > 100) fail('Probability ต้องอยู่ระหว่าง 0–100', 'VALIDATION');
    if (p.stock !== null && p.stock !== '' && p.stock !== undefined && !(Number(p.stock) >= 0)) fail('Stock ต้องเป็นตัวเลข ≥ 0 หรือเว้นว่าง (ไม่จำกัด)', 'VALIDATION');
  }
  function cleanPrize(p) {
    return {
      name: String(p.name).trim(),
      tier: p.tier,
      probability: Math.round(Number(p.probability) * 1000) / 1000,
      stock: (p.stock === '' || p.stock === null || p.stock === undefined) ? null : parseInt(p.stock, 10),
      value: Number(p.value) || 0,
      icon: p.icon || 'teacup',
      description: String(p.description || '').trim(),
      active: p.active !== false
    };
  }

  const admin = {
    async stats() {
      await ensureSeed(); requireAdmin();
      const users = db.all(T.users), tx = db.all(T.tx), spins = db.all(T.spins);
      const byTier = { COMMON: 0, RARE: 0, EPIC: 0, LEGENDARY: 0 };
      spins.forEach(s => { byTier[s.tier]++; });
      const days = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10);
        days.push({
          date: d,
          topup: tx.filter(t => t.type === 'topup' && t.createdAt.slice(0, 10) === d).reduce((s, t) => s + t.amount, 0),
          spins: spins.filter(s => s.createdAt.slice(0, 10) === d).length
        });
      }
      return {
        users: users.filter(u => u.role !== 'admin').length,
        revenue: tx.filter(t => t.type === 'topup').reduce((s, t) => s + t.amount, 0),
        spinSales: tx.filter(t => t.type === 'purchase').reduce((s, t) => s - t.amount, 0),
        totalSpins: spins.length,
        pendingClaims: spins.filter(s => s.status === 'claimed').length,
        byTier, days,
        probabilityTotal: db.all(T.prizes).filter(p => p.active !== false).reduce((s, p) => s + Number(p.probability), 0)
      };
    },

    async prizes() { await ensureSeed(); requireAdmin(); return db.all(T.prizes); },

    async createPrize(p) {
      await latency(); requireAdmin(); validatePrize(p);
      return db.insert(T.prizes, Object.assign({ id: U.uid('prz'), createdAt: U.now() }, cleanPrize(p)));
    },
    async updatePrize(id, p) {
      await latency(); requireAdmin(); validatePrize(p);
      const row = db.update(T.prizes, id, cleanPrize(p));
      if (!row) fail('ไม่พบรางวัล', 'NOT_FOUND');
      return row;
    },
    async deletePrize(id) { await latency(); requireAdmin(); db.removeRow(T.prizes, id); return true; },

    /* ปรับ probability ของรางวัลที่เปิดใช้งานให้รวมกันได้ 100% */
    async normalizeProbabilities() {
      await latency(); requireAdmin();
      const rows = db.all(T.prizes);
      const active = rows.filter(p => p.active !== false);
      const total = active.reduce((s, p) => s + Number(p.probability), 0);
      if (!total) fail('ไม่มีรางวัลที่มี probability มากกว่า 0', 'VALIDATION');
      rows.forEach(p => { if (p.active !== false) p.probability = Math.round(Number(p.probability) / total * 100 * 1000) / 1000; });
      // เก็บเศษจากการปัดทศนิยมไว้ที่รางวัลที่มีน้ำหนักมากที่สุด ให้รวมได้ 100 พอดี
      const act = rows.filter(p => p.active !== false);
      const diff = Math.round((100 - act.reduce((s, p) => s + p.probability, 0)) * 1000) / 1000;
      if (diff) { const top = act.reduce((a, b) => b.probability > a.probability ? b : a); top.probability = Math.round((top.probability + diff) * 1000) / 1000; }
      db.saveAll(T.prizes, rows);
      return rows;
    },

    async packages() { await ensureSeed(); requireAdmin(); return db.all(T.packages); },
    async savePackage(pkg) {
      await latency(); requireAdmin();
      const price = Number(pkg.price), spins = parseInt(pkg.spins, 10);
      if (!String(pkg.name || '').trim() || !(price > 0) || !(spins > 0)) fail('กรอกชื่อ ราคา และจำนวน Spin ให้ถูกต้อง', 'VALIDATION');
      const row = { name: String(pkg.name).trim(), price, spins, badge: String(pkg.badge || ''), active: pkg.active !== false };
      if (pkg.id && db.find(T.packages, p => p.id === pkg.id)) return db.update(T.packages, pkg.id, row);
      return db.insert(T.packages, Object.assign({ id: U.uid('pkg') }, row));
    },
    async deletePackage(id) { await latency(); requireAdmin(); db.removeRow(T.packages, id); return true; },

    async users() {
      await ensureSeed(); requireAdmin();
      const spins = db.all(T.spins);
      return db.all(T.users).map(u => Object.assign(publicUser(u), { pulls: spins.filter(s => s.userId === u.id).length }));
    },
    async updateUser(id, patch) {
      await latency();
      const me = requireAdmin();
      const u = db.find(T.users, x => x.id === id);
      if (!u) fail('ไม่พบผู้ใช้', 'NOT_FOUND');
      const allowed = {};
      if (patch.balance !== undefined) { const b = Number(patch.balance); if (!(b >= 0)) fail('ยอดเงินต้อง ≥ 0', 'VALIDATION'); allowed.balance = b; }
      if (patch.spins !== undefined) { const s = parseInt(patch.spins, 10); if (!(s >= 0)) fail('Spin ต้อง ≥ 0', 'VALIDATION'); allowed.spins = s; }
      if (patch.role !== undefined) {
        if (id === me.id && patch.role !== 'admin') fail('ไม่สามารถลดสิทธิ์ตัวเองได้', 'VALIDATION');
        allowed.role = patch.role === 'admin' ? 'admin' : 'user';
      }
      if (patch.disabled !== undefined) {
        if (id === me.id) fail('ไม่สามารถระงับบัญชีตัวเองได้', 'VALIDATION');
        allowed.disabled = !!patch.disabled;
      }
      const row = db.update(T.users, id, allowed);
      if (allowed.balance !== undefined && allowed.balance !== u.balance || allowed.spins !== undefined && allowed.spins !== u.spins) {
        db.insert(T.tx, {
          id: U.uid('txn'), userId: id, type: 'adjust',
          amount: (allowed.balance !== undefined ? allowed.balance : u.balance) - u.balance,
          spins: (allowed.spins !== undefined ? allowed.spins : u.spins) - u.spins,
          method: 'admin', note: 'ปรับโดย ' + me.displayName, status: 'success',
          balanceAfter: row.balance, createdAt: U.now()
        });
      }
      return publicUser(row);
    },

    async claims() {
      await ensureSeed(); requireAdmin();
      const users = db.all(T.users);
      return db.all(T.spins).filter(s => s.status === 'claimed' || s.status === 'shipped')
        .sort((a, b) => (b.claimedAt || '').localeCompare(a.claimedAt || ''))
        .map(s => Object.assign({}, s, { user: publicUser(users.find(u => u.id === s.userId)) }));
    },
    async updateClaim(id, status) {
      await latency(); requireAdmin();
      if (!['claimed', 'shipped'].includes(status)) fail('สถานะไม่ถูกต้อง', 'VALIDATION');
      return db.update(T.spins, id, { status, shippedAt: status === 'shipped' ? U.now() : null });
    },

    async transactions() {
      await ensureSeed(); requireAdmin();
      const users = db.all(T.users);
      return db.all(T.tx).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map(t => Object.assign({}, t, { user: (users.find(u => u.id === t.userId) || {}).username || '-' }));
    },

    async resetDemo() {
      requireAdmin();
      db.clearAll();
      seeded = null;
      await ensureSeed();
      return true;
    }
  };

  return { auth, wallet, shop, gacha, prizes, history, admin, ensureSeed };
})();

/* =========================================================
   Remote implementation (โครงสำหรับต่อ Backend จริง)
   ---------------------------------------------------------
   ทุก method ส่ง request ไปยัง REST API ด้วย signature เดียวกับ LocalAPI
   Backend ต้อง: ตรวจ token, คำนวณยอดเงิน/Spin, สุ่มรางวัล,
   ตัด stock แบบ atomic และรับ webhook จาก Payment Gateway
   ========================================================= */
SG.http = {
  token() { return SG.storage.read('remote_token', null); },
  async request(method, path, body) {
    const res = await fetch(SG.config.apiBaseUrl + path, {
      method,
      headers: Object.assign({ 'Content-Type': 'application/json' },
        SG.http.token() ? { Authorization: 'Bearer ' + SG.http.token() } : {}),
      body: body ? JSON.stringify(body) : undefined
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new SG.ApiError(data.message || 'Server error', data.code || res.status);
    return data;
  },
  get(p) { return SG.http.request('GET', p); },
  post(p, b) { return SG.http.request('POST', p, b); },
  put(p, b) { return SG.http.request('PUT', p, b); },
  del(p) { return SG.http.request('DELETE', p); }
};

SG.RemoteAPI = (function () {
  const h = SG.http;
  const saveToken = r => { if (r && r.token) SG.storage.write('remote_token', r.token); return r.user || r; };
  return {
    ensureSeed: async () => {},
    auth: {
      register: d => h.post('/auth/register', d).then(saveToken),
      login: d => h.post('/auth/login', d).then(saveToken),
      logout: async () => { await h.post('/auth/logout').catch(() => {}); SG.storage.remove('remote_token'); return true; },
      me: () => h.token() ? h.get('/me').catch(() => null) : Promise.resolve(null),
      updateProfile: d => h.put('/me', d),
      changePassword: d => h.post('/me/password', d)
    },
    wallet: {
      getBalance: () => h.get('/wallet'),
      topup: d => h.post('/wallet/topup', d),            // คืน URL/QR จาก gateway ในระบบจริง
      transactions: () => h.get('/wallet/transactions')
    },
    shop: {
      packages: () => h.get('/packages'),
      buy: d => h.post('/packages/' + d.packageId + '/buy', d)
    },
    gacha: {
      rates: () => h.get('/gacha/rates'),
      spin: d => h.post('/gacha/spin', d),
      recent: () => h.get('/gacha/recent')
    },
    prizes: {
      list: () => h.get('/prizes'),
      inventory: () => h.get('/me/prizes'),
      claim: d => h.post('/me/prizes/' + d.spinId + '/claim')
    },
    history: {
      spins: () => h.get('/me/prizes'),
      transactions: () => h.get('/wallet/transactions'),
      stats: () => h.get('/me/stats')
    },
    admin: {
      stats: () => h.get('/admin/stats'),
      prizes: () => h.get('/admin/prizes'),
      createPrize: d => h.post('/admin/prizes', d),
      updatePrize: (id, d) => h.put('/admin/prizes/' + id, d),
      deletePrize: id => h.del('/admin/prizes/' + id),
      normalizeProbabilities: () => h.post('/admin/prizes/normalize'),
      packages: () => h.get('/admin/packages'),
      savePackage: d => d.id ? h.put('/admin/packages/' + d.id, d) : h.post('/admin/packages', d),
      deletePackage: id => h.del('/admin/packages/' + id),
      users: () => h.get('/admin/users'),
      updateUser: (id, d) => h.put('/admin/users/' + id, d),
      claims: () => h.get('/admin/claims'),
      updateClaim: (id, status) => h.put('/admin/claims/' + id, { status }),
      transactions: () => h.get('/admin/transactions'),
      resetDemo: async () => { throw new SG.ApiError('ไม่รองรับในโหมด remote'); }
    }
  };
})();

/* ตัวเลือก implementation ตาม config */
SG.api = SG.config.dataMode === 'remote' ? SG.RemoteAPI : SG.LocalAPI;

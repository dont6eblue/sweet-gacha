/* =========================================================
   SWEET GACHA — Storage Adapter (Data Layer ชั้นล่างสุด)
   ---------------------------------------------------------
   ทุกการอ่าน/เขียนข้อมูลผ่าน SG.storage เท่านั้น
   ถ้าเปลี่ยนเป็น IndexedDB / Firebase / Supabase
   ให้เขียน adapter ใหม่ที่มี method เดียวกัน
   ========================================================= */
window.SG = window.SG || {};

SG.LocalStorageAdapter = (function () {
  const prefix = SG.config.storagePrefix;
  const memory = {}; // fallback กรณี localStorage ใช้ไม่ได้ (private mode)

  function canUseLS() {
    try {
      const k = prefix + '__test';
      localStorage.setItem(k, '1');
      localStorage.removeItem(k);
      return true;
    } catch (e) { return false; }
  }
  const lsOK = canUseLS();

  function read(key, fallback) {
    try {
      const raw = lsOK ? localStorage.getItem(prefix + key) : memory[key];
      return raw == null ? fallback : JSON.parse(raw);
    } catch (e) {
      console.warn('[storage] read error', key, e);
      return fallback;
    }
  }
  function write(key, value) {
    const raw = JSON.stringify(value);
    if (lsOK) localStorage.setItem(prefix + key, raw);
    else memory[key] = raw;
    return value;
  }
  function remove(key) {
    if (lsOK) localStorage.removeItem(prefix + key);
    else delete memory[key];
  }

  /* --- Collection helpers (ทำตัวเหมือนตารางในฐานข้อมูล) --- */
  function all(table) { return read(table, []); }
  function saveAll(table, rows) { return write(table, rows); }
  function find(table, predicate) { return all(table).find(predicate) || null; }
  function filter(table, predicate) { return all(table).filter(predicate); }
  function insert(table, row) {
    const rows = all(table);
    rows.push(row);
    saveAll(table, rows);
    return row;
  }
  function update(table, id, patch) {
    const rows = all(table);
    const i = rows.findIndex(r => r.id === id);
    if (i === -1) return null;
    rows[i] = Object.assign({}, rows[i], patch, { updatedAt: new Date().toISOString() });
    saveAll(table, rows);
    return rows[i];
  }
  function removeRow(table, id) {
    saveAll(table, all(table).filter(r => r.id !== id));
  }

  /* --- Transaction จำลอง: ทำหลายคำสั่งแล้ว rollback ถ้า error --- */
  function transaction(tables, fn) {
    const snapshot = {};
    tables.forEach(t => { snapshot[t] = read(t, null); });
    try {
      return fn();
    } catch (err) {
      tables.forEach(t => {
        if (snapshot[t] === null) remove(t); else write(t, snapshot[t]);
      });
      throw err;
    }
  }

  function clearAll() {
    if (lsOK) {
      Object.keys(localStorage)
        .filter(k => k.indexOf(prefix) === 0)
        .forEach(k => localStorage.removeItem(k));
    } else {
      Object.keys(memory).forEach(k => delete memory[k]);
    }
  }

  return { read, write, remove, all, saveAll, find, filter, insert, update, removeRow, transaction, clearAll, persistent: lsOK };
})();

SG.storage = SG.LocalStorageAdapter;

/* ---------- Utilities ที่ใช้ร่วมกัน ---------- */
SG.util = {
  uid(prefix) {
    const rand = (window.crypto && crypto.getRandomValues)
      ? Array.from(crypto.getRandomValues(new Uint8Array(6))).map(b => b.toString(16).padStart(2, '0')).join('')
      : Math.random().toString(16).slice(2, 14);
    return (prefix || 'id') + '_' + Date.now().toString(36) + rand;
  },
  now() { return new Date().toISOString(); },
  /* สุ่มเลข 0..1 แบบ cryptographically secure (ถ้ามี) */
  random() {
    if (window.crypto && crypto.getRandomValues) {
      const a = new Uint32Array(1);
      crypto.getRandomValues(a);
      return a[0] / 4294967296;
    }
    return Math.random();
  },
  async hash(text) {
    try {
      if (window.crypto && crypto.subtle) {
        const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
        return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
      }
    } catch (e) { /* fallback ด้านล่าง */ }
    // Fallback (ไม่ปลอดภัย ใช้เฉพาะ Demo บน file:// บางเบราว์เซอร์)
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < text.length; i++) {
      const ch = text.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    return 'fb' + (h2 >>> 0).toString(16) + (h1 >>> 0).toString(16);
  },
  sleep(ms) { return new Promise(r => setTimeout(r, ms)); },
  money(n) {
    return '฿' + Number(n || 0).toLocaleString('th-TH', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  },
  num(n) { return Number(n || 0).toLocaleString('th-TH'); },
  date(iso) {
    if (!iso) return '-';
    const d = new Date(iso);
    return d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' }) + ' ' +
      d.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
  },
  esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
};

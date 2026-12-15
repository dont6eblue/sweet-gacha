/* SWEET GACHA backend — Google Apps Script (bound to a Google Sheet)
   Setup: Extensions > Apps Script > paste > Project Settings > Script properties: ADMIN_KEY = your secret
   Deploy > New deployment > Web app > Execute as: Me, Access: Anyone */
const PACKAGES = [
  { id: 'pkg-1', name: 'Petite Cup', price: 100, spins: 1, badge: '' },
  { id: 'pkg-5', name: 'Tea for Five', price: 500, spins: 5, badge: 'ยอดนิยม' },
  { id: 'pkg-10', name: 'Grand Afternoon', price: 1000, spins: 10, badge: 'คุ้มที่สุด' }];
const PRIZES = [ // id,name,tier,probability,stock(blank=unlimited),value,icon,description,active
  ['prz_1','Satin Ribbon Set','COMMON',22,'',190,'ribbon','ริบบิ้นผ้าซาติน 6 ม้วน',true],
  ['prz_2','Café Gift Card','COMMON',20,'',200,'giftcard','บัตรของขวัญคาเฟ่ 200 บาท',true],
  ['prz_3','Lace Handkerchief','COMMON',18,500,250,'lace','ผ้าเช็ดหน้าลูกไม้',true],
  ['prz_4','Porcelain Tea Set','RARE',10,120,890,'teaset','ชุดถ้วยชาพอร์ซเลน 2 ที่',true],
  ['prz_5','Rose Teapot','RARE',9,100,1290,'teapot','กาน้ำชาลายกุหลาบ',true],
  ['prz_6','Strawberry Cake Voucher','RARE',8,150,650,'cake','เค้กสตรอว์เบอร์รี 1 ปอนด์',true],
  ['prz_7','Pearl Gift Box','EPIC',5,40,2900,'pearl','สร้อยไข่มุกในกล่องกำมะหยี่',true],
  ['prz_8','Vintage Mirror','EPIC',5,30,3500,'mirror','กระจกตั้งโต๊ะวินเทจ',true],
  ['prz_9','Afternoon Tea Set','LEGENDARY',2,10,5900,'tiered','Afternoon Tea สำหรับ 2 ท่าน',true],
  ['prz_10','Luxury Gift Box','LEGENDARY',1,5,12000,'luxurybox','กล่องของขวัญสุดพิเศษ',true]];
const H = {
  Orders: ['id','token','createdAt','name','contact','packageId','packageName','amount','spins','spinsUsed','status','slipUrl','slipAt','note','slipHash'],
  Spins: ['id','orderId','createdAt','name','prizeId','prizeName','tier','icon','value','shipStatus'],
  Prizes: ['id','name','tier','probability','stock','value','icon','description','active']};
const AUTO_APPROVE = true; // true = หมุนได้ทันทีหลังอัปโหลดสลิป · false = รอแอดมินอนุมัติ
const TIERS = { COMMON: 1, RARE: 2, EPIC: 3, LEGENDARY: 4 };

function sh(n) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let s = ss.getSheetByName(n);
  if (!s) { s = ss.insertSheet(n); s.appendRow(H[n]); if (n === 'Prizes') PRIZES.forEach(r => s.appendRow(r)); }
  return s;
}
function all(n) {
  const v = sh(n).getDataRange().getValues(), h = v.shift();
  return v.map((r, i) => { const o = { _row: i + 2 }; h.forEach((k, j) => o[k] = r[j] instanceof Date ? r[j].toISOString() : r[j]); return o; });
}
function setCell(n, row, key, val) { sh(n).getRange(row, H[n].indexOf(key) + 1).setValue(val); }
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function fail(m) { throw new Error(m); }
function isAdmin(k) { const a = PropertiesService.getScriptProperties().getProperty('ADMIN_KEY'); return a && k === a; }
function findOrder(id, token) {
  const o = all('Orders').find(x => x.id === id && x.token === token);
  return o || fail('ไม่พบออเดอร์ หรือรหัสไม่ถูกต้อง');
}
function pool() { return all('Prizes').filter(p => p.active === true && Number(p.probability) > 0 && (p.stock === '' || Number(p.stock) > 0)); }
function mask(s) { s = String(s || 'Guest'); return s.length > 2 ? s.slice(0, 2) + '•••' : s; }

function doGet(e) {
  try {
    const p = e.parameter;
    if (p.action === 'init') return out({ ok: true, packages: PACKAGES });
    if (p.action === 'rates') {
      const pl = pool(), tot = pl.reduce((s, x) => s + Number(x.probability), 0) || 1;
      return out({ ok: true, data: all('Prizes').filter(x => x.active === true).map(x => {
        const inPool = pl.some(y => y.id === x.id);
        return { id: x.id, name: x.name, tier: x.tier, icon: x.icon, value: x.value, description: x.description, soldOut: !inPool, rate: inPool ? Number(x.probability) / tot * 100 : 0 };
      }).sort((a, b) => TIERS[b.tier] - TIERS[a.tier] || b.rate - a.rate) });
    }
    if (p.action === 'recent') return out({ ok: true, data: all('Spins').slice(-8).reverse().map(s => ({ prizeName: s.prizeName, tier: s.tier, icon: s.icon, createdAt: s.createdAt, owner: mask(s.name) })) });
    if (p.action === 'order') {
      const o = findOrder(p.id, p.token);
      return out({ ok: true, data: { id: o.id, name: o.name, packageName: o.packageName, amount: o.amount, status: o.status, note: o.note, spins: o.spins, spinsLeft: o.status === 'APPROVED' ? o.spins - o.spinsUsed : 0,
        results: all('Spins').filter(s => s.orderId === o.id).map(s => ({ prizeName: s.prizeName, tier: s.tier, createdAt: s.createdAt })) } });
    }
    if (p.action === 'admin') {
      if (!isAdmin(p.key)) fail('รหัสผู้ดูแลไม่ถูกต้อง');
      return out({ ok: true, orders: all('Orders').reverse(), spins: all('Spins').reverse() });
    }
    fail('unknown action');
  } catch (err) { return out({ ok: false, message: err.message }); }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const d = JSON.parse(e.postData.contents);
    if (d.action === 'createOrder') {
      const pk = PACKAGES.find(x => x.id === d.packageId) || fail('ไม่พบแพ็กเกจ');
      const name = String(d.name || '').trim().slice(0, 60) || fail('กรุณากรอกชื่อ');
      const id = 'SG' + Utilities.getUuid().replace(/-/g, '').slice(0, 6).toUpperCase(), token = Utilities.getUuid();
      sh('Orders').appendRow([id, token, new Date().toISOString(), name, String(d.contact || '').slice(0, 80), pk.id, pk.name, pk.price, pk.spins, 0, 'WAITING_SLIP', '', '', '']);
      return out({ ok: true, id, token, amount: pk.price, spins: pk.spins, packageName: pk.name });
    }
    if (d.action === 'slip') {
      const o = findOrder(d.id, d.token);
      if (['WAITING_SLIP', 'REJECTED'].indexOf(o.status) < 0) fail('ออเดอร์นี้ส่งสลิปแล้ว');
      if (!d.image || d.image.length > 4e6) fail('ไฟล์สลิปใหญ่เกินไป');
      const bytes = Utilities.base64Decode(d.image);
      const hash = Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, bytes).map(b => ('0' + (b & 255).toString(16)).slice(-2)).join('');
      if (bytes.length < 15000) fail('ไฟล์สลิปไม่ถูกต้อง');
      if (all('Orders').some(x => x.slipHash === hash)) fail('สลิปนี้ถูกใช้ไปแล้ว');
      const it = DriveApp.getFoldersByName('SweetGacha Slips'), folder = it.hasNext() ? it.next() : DriveApp.createFolder('SweetGacha Slips');
      const f = folder.createFile(Utilities.newBlob(bytes, 'image/jpeg', o.id + '_' + Date.now() + '.jpg'));
      f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      setCell('Orders', o._row, 'slipUrl', f.getUrl()); setCell('Orders', o._row, 'slipAt', new Date().toISOString());
      setCell('Orders', o._row, 'slipHash', hash); setCell('Orders', o._row, 'status', AUTO_APPROVE ? 'APPROVED' : 'PENDING'); setCell('Orders', o._row, 'note', '');
      return out({ ok: true, approved: AUTO_APPROVE });
    }
    if (d.action === 'spin') {
      const o = findOrder(d.id, d.token);
      if (o.status !== 'APPROVED') fail('ออเดอร์ยังไม่ได้รับการอนุมัติ');
      const left = o.spins - o.spinsUsed, count = Math.max(1, Math.min(10, parseInt(d.count, 10) || 1));
      if (left < count) fail('Spin ไม่พอ');
      const results = [];
      for (let i = 0; i < count; i++) {
        const pl = pool(); if (!pl.length) fail('ของรางวัลหมดชั่วคราว');
        let r = Math.random() * pl.reduce((s, x) => s + Number(x.probability), 0), pz = pl[pl.length - 1];
        for (const x of pl) { r -= Number(x.probability); if (r < 0) { pz = x; break; } }
        if (pz.stock !== '') setCell('Prizes', pz._row, 'stock', Number(pz.stock) - 1);
        const sid = 'SP' + Utilities.getUuid().slice(0, 8).toUpperCase();
        sh('Spins').appendRow([sid, o.id, new Date().toISOString(), o.name, pz.id, pz.name, pz.tier, pz.icon, pz.value, 'owned']);
        results.push({ id: sid, prizeName: pz.name, tier: pz.tier, icon: pz.icon, value: pz.value, description: pz.description });
      }
      setCell('Orders', o._row, 'spinsUsed', o.spinsUsed + count);
      return out({ ok: true, results, spinsLeft: left - count });
    }
    if (d.action === 'adminSet') {
      if (!isAdmin(d.key)) fail('รหัสผู้ดูแลไม่ถูกต้อง');
      const o = all('Orders').find(x => x.id === d.id) || fail('ไม่พบออเดอร์');
      if (['APPROVED', 'REJECTED'].indexOf(d.status) < 0) fail('สถานะไม่ถูกต้อง');
      setCell('Orders', o._row, 'status', d.status); setCell('Orders', o._row, 'note', String(d.note || ''));
      return out({ ok: true });
    }
    fail('unknown action');
  } catch (err) { return out({ ok: false, message: err.message }); }
  finally { lock.releaseLock(); }
}

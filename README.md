# 🫖 SWEET GACHA — Salon de Thé

เว็บสุ่มกาชาออนไลน์ธีม **Sweet Pastel Café / Afternoon Tea / Pearl / Lace**
ออกแบบเหมือน "ห้องน้ำชาส่วนตัวของคุณหนู" ที่มีตู้ Gacha สไตล์ Luxury Tea Cabinet อยู่ตรงกลาง

> HTML + CSS + JavaScript ล้วน (ไม่ต้อง build) ใช้ได้ 2 โหมด
> • **Supabase** — ฐานข้อมูลกลางฟรี ข้อมูลผู้ใช้ทุกเครื่องรวมที่เดียว แอดมินเห็นการเติมเงิน/การเล่นแบบเรียลไทม์ ✅ แนะนำสำหรับใช้งานจริง
> • **LocalStorage** — ข้อมูลอยู่ในเครื่องใครเครื่องมัน (ใช้อัตโนมัติถ้ายังไม่ได้ใส่ค่า Supabase)

---

## ✨ ฟีเจอร์

| ระบบ | รายละเอียด |
|---|---|
| Register / Login | สมัคร/เข้าสู่ระบบ รหัสผ่าน hash ด้วย SHA-256 + salt, session 7 วัน |
| Wallet | ยอดเงิน, เติมเงินแบบโอน/สแกน QR แล้วแนบสลิป → แอดมินอนุมัติ → เงินเข้าทันที (เรียลไทม์) |
| Buy Spin | 100 บาท = 1 Spin · 500 บาท = 5 Spins · 1,000 บาท = 10 Spins (Admin แก้ไขได้) |
| Gacha | หมุน 1 / 5 / 10 ครั้ง, สุ่มแบบ Weighted Random ตาม Probability, ตัด Stock, หัก Spin |
| Animation | Capsule หมุนในโดม, Soft Glow, ปุ่มทองหมุน, Capsule ตกลงช่อง, เปิด Capsule, Pearl Sparkle, Ribbon โปรย |
| Prize | แคตตาล็อก, ประกาศอัตราการออกจริง, คลังรางวัลของฉัน, ขอรับรางวัล (จัดส่ง) |
| History | ประวัติการสุ่ม + ธุรกรรม พร้อมตัวกรอง |
| Profile | แก้ไขข้อมูล ที่อยู่จัดส่ง Avatar เปลี่ยนรหัสผ่าน |
| Admin | คำขอเติมเงิน + ดูสลิป + อนุมัติ/ปฏิเสธ (เรียลไทม์), ตั้งค่าการชำระเงิน (อัปโหลดรูป QR, ธนาคาร, เลขบัญชี, ชื่อบัญชี, พร้อมเพย์), ภาพรวม/กราฟ, CRUD รางวัล, Probability + Stock (แก้ inline), ปรับให้รวม 100%, แพ็กเกจ, ผู้ใช้ (ปรับยอด/Spin/สิทธิ์/ระงับ), คำขอรับรางวัล, ธุรกรรม + Export CSV, รีเซ็ต Demo |
| Responsive | Desktop / Tablet / Mobile |

### บัญชีทดลอง (เฉพาะโหมด LocalStorage)
| บทบาท | Username | Password |
|---|---|---|
| Admin | `admin` | `admin1234` |
| User | `demo` | `demo1234` (มีเงิน ฿1,000 + 3 Spins) |

---

## 📁 โครงสร้างโปรเจกต์

```
sweet-gacha/
├── index.html        หน้าแรก (Home)
├── gacha.html        หน้าหมุน Gacha (ตู้ Tea Cabinet)
├── prize.html        ของรางวัล / อัตราการออก / รางวัลของฉัน
├── wallet.html       กระเป๋าเงิน / เติมเงิน
├── buy-spin.html     ซื้อ Spin
├── history.html      ประวัติ
├── profile.html      โปรไฟล์
├── login.html        Login / Register
├── admin.html        Admin Dashboard
├── 404.html          หน้า Not Found (GitHub Pages ใช้อัตโนมัติ)
├── .nojekyll         ปิด Jekyll บน GitHub Pages
├── supabase/
│   └── schema.sql    🗄️ ตาราง + ความปลอดภัย (RLS) + ฟังก์ชันฝั่ง server (สุ่มรางวัล, อนุมัติเติมเงิน)
├── css/
│   └── style.css     ธีมทั้งหมด + Animation + Responsive
└── js/
    ├── config.js     ⚙️ ตั้งค่า (dataMode, paymentProvider, แพ็กเกจ, ระดับรางวัล)
    ├── storage.js    🗄️ Storage Adapter (LocalStorage) + utilities
    ├── api.js        🔌 Service Layer: LocalAPI / RemoteAPI / Payment adapters / Gacha engine
    ├── supabase-api.js 🌐 Service Layer เวอร์ชันฐานข้อมูลกลาง (Supabase) + Realtime
    ├── vendor/supabase.js  ไลบรารี supabase-js v2 (MIT) ฝังไว้ ไม่ต้องพึ่ง CDN
    ├── icons.js      🎨 ภาพประกอบ SVG (ถ้วยชา กาน้ำชา เค้ก ไข่มุก กระจก ฯลฯ)
    ├── cabinet.js    🏛️ Component ตู้ Gacha
    ├── app.js        App shell: Header, Footer, Auth guard, Toast, Modal
    ├── home.js       หน้าแรก
    ├── gacha.js      หน้า Gacha + Animation
    ├── prize.js      หน้าของรางวัล
    ├── wallet.js     หน้ากระเป๋าเงิน
    ├── shop.js       หน้าซื้อ Spin
    ├── history.js    หน้าประวัติ
    ├── profile.js    หน้าโปรไฟล์
    ├── auth.js       Login / Register
    └── admin.js      Admin Dashboard
```

---

## 🚀 เปิดใช้งานบนเครื่อง

**วิธีที่ 1** ดับเบิลคลิก `index.html` ได้เลย

**วิธีที่ 2 (แนะนำ)** รัน local server เพื่อให้ทำงานเหมือนบนเว็บจริง
```bash
cd sweet-gacha
python3 -m http.server 8000
# เปิด http://localhost:8000
```
หรือใช้ VS Code extension "Live Server"

---

## 🌐 นำขึ้น GitHub Pages

### แบบใช้หน้าเว็บ GitHub (ไม่ต้องใช้ command line)
1. สมัคร/ล็อกอิน https://github.com แล้วกด **New repository**
2. ตั้งชื่อ เช่น `sweet-gacha` → เลือก **Public** → **Create repository**
3. กด **uploading an existing file** แล้วลากไฟล์และโฟลเดอร์ทั้งหมดในโปรเจกต์ (index.html, css/, js/ …) ขึ้นไป → **Commit changes**
   > ไฟล์ `.nojekyll` เป็นไฟล์ซ่อน หากลากไม่ขึ้นให้กด **Add file → Create new file** ตั้งชื่อ `.nojekyll` (เว้นเนื้อหาว่าง)
4. ไปที่ **Settings → Pages**
5. หัวข้อ **Build and deployment** → Source: **Deploy from a branch**
6. Branch: **main** / โฟลเดอร์ **/(root)** → **Save**
7. รอ 1–2 นาที เว็บจะออนไลน์ที่ `https://<username>.github.io/sweet-gacha/`

### แบบใช้ Git
```bash
cd sweet-gacha
git init
git add .
git commit -m "SWEET GACHA demo"
git branch -M main
git remote add origin https://github.com/<username>/sweet-gacha.git
git push -u origin main
```
แล้วทำข้อ 4–7 ด้านบน

> ทุกลิงก์ในเว็บเป็น relative path จึงทำงานได้ทั้งที่ root domain และใน sub-path ของ GitHub Pages
> ข้อมูลใน Demo เก็บใน LocalStorage ของเบราว์เซอร์แต่ละเครื่อง (ไม่แชร์ข้ามเครื่อง)

---

## 🌐 ตั้งค่า Supabase (ฐานข้อมูลกลาง + หลังบ้านเรียลไทม์) — ทำครั้งเดียว ~10 นาที

Supabase มีแพ็กเกจฟรี (ฐานข้อมูล 500MB, ไฟล์ 1GB) ใช้ร่วมกับ GitHub Pages ได้เลย ไม่ต้องมี server ของตัวเอง

**1. สร้างโปรเจกต์**
- สมัครที่ https://supabase.com → **New project** → ตั้งชื่อ (เช่น `sweet-gacha`), ตั้งรหัสผ่านฐานข้อมูล, Region เลือก **Southeast Asia (Singapore)** → Create

**2. สร้างตารางทั้งหมด**
- เมนูซ้าย **SQL Editor** → **New query** → เปิดไฟล์ `supabase/schema.sql` คัดลอกทั้งหมดมาวาง → กด **Run**
- ควรขึ้น `Success. No rows returned` (รันซ้ำได้ ไม่ลบข้อมูลเดิม)

**3. ตั้งค่าการสมัครสมาชิก**
- **Authentication → Sign In / Providers → Email**
  - ถ้าต้องการให้สมัครแล้วเล่นได้ทันที: ปิด **Confirm email**
  - ถ้าเปิดไว้: ผู้ใช้ต้องกดลิงก์ยืนยันในอีเมลก่อนเข้าสู่ระบบ
- **Authentication → URL Configuration** → Site URL ใส่ `https://<username>.github.io/sweet-gacha/`

**4. ใส่ค่าเชื่อมต่อในเว็บ**
- **Project Settings → API** (หรือ **Data API / API Keys**) คัดลอก **Project URL** และ **anon / public key**
- เปิด `js/config.js` แล้วใส่
  ```js
  dataMode: 'supabase',
  supabaseUrl: 'https://xxxxxxxx.supabase.co',
  supabaseAnonKey: 'eyJhbGciOi...',
  ```
  > anon key เป็นคีย์สาธารณะ ใส่ในหน้าเว็บได้ (ข้อมูลถูกป้องกันด้วย Row Level Security)
  > ⚠️ **ห้าม** ใส่ `service_role` key ในหน้าเว็บเด็ดขาด

**5. ตั้งแอดมินคนแรก**
- เปิดเว็บ → สมัครสมาชิกด้วยบัญชีที่จะใช้เป็นแอดมิน
- กลับไป **SQL Editor** แล้วรัน (เปลี่ยนเป็น username ของคุณ)
  ```sql
  update public.profiles set role = 'admin' where username = 'your_username';
  ```
- ออกจากระบบแล้วเข้าใหม่ จะเห็นเมนู **Admin Dashboard**

**6. ตั้งค่าบัญชีรับเงิน**
- Admin Dashboard → **ตั้งค่าการชำระเงิน** → ใส่ธนาคาร เลขบัญชี ชื่อบัญชี พร้อมเพย์ และอัปโหลดรูป QR รับเงินจากแอปธนาคาร → บันทึก
- ผู้ใช้จะเห็นข้อมูลนี้ทันทีในหน้า **กระเป๋าเงิน**

### การทำงานหลังเชื่อม Supabase
| ผู้ใช้ทำ | สิ่งที่เกิดขึ้น |
|---|---|
| โอนเงิน + แนบสลิป | สลิปเก็บใน Storage (ส่วนตัว), คำขอเด้งขึ้นที่ Admin → คำขอเติมเงิน ทันที พร้อมแจ้งเตือน |
| แอดมินกดอนุมัติ | ยอดเงินเข้ากระเป๋าผู้ใช้ทันที (หน้าเว็บผู้ใช้อัปเดตเองไม่ต้องรีเฟรช) + บันทึกธุรกรรม |
| ซื้อ Spin / หมุน Gacha | คำนวณบน server (ผู้ใช้โกงยอดเงินหรือผลสุ่มจากเบราว์เซอร์ไม่ได้) |
| ข้อมูลทั้งหมด | ดู/แก้/Export ได้ที่ Supabase → Table Editor |

ตารางในฐานข้อมูล: `profiles`, `prizes`, `packages`, `transactions`, `pulls` (ประวัติการสุ่ม), `topup_requests`, `settings`

> แพ็กเกจฟรีของ Supabase จะ **pause โปรเจกต์อัตโนมัติถ้าไม่มีการใช้งาน 7 วัน** (กด Restore ได้ใน Dashboard) ถ้าเปิดให้บริการจริงแนะนำอัปเกรดเป็น Pro

---

## 🎲 ระบบสุ่ม (Probability & Stock)

- แต่ละรางวัลมี `probability` (น้ำหนัก %) และ `stock` (`null` = ไม่จำกัด)
- รางวัลที่จะถูกสุ่ม = `active` และ `probability > 0` และ `stock > 0`
- อัตราออกจริง = `probability ÷ ผลรวม probability ของรางวัลที่ถูกสุ่มได้` × 100
  → เมื่อรางวัลใดหมด น้ำหนักจะกระจายให้รางวัลที่เหลือตามสัดส่วนอัตโนมัติ
- โหมด Supabase: สุ่มในฟังก์ชัน `spin_gacha()` บน Postgres พร้อม row lock กัน Stock ติดลบ · โหมด Local: ใช้ `crypto.getRandomValues()`
- การหมุน 1 ครั้ง = 1 transaction: ตรวจ Spin → สุ่ม → ตัด Stock → บันทึกประวัติ → หัก Spin (rollback ทั้งหมดถ้ามี error)
- Admin ปรับค่าได้ในหน้า **Admin → ของรางวัล & Probability** และกด **ปรับให้รวม 100%** ได้

---

## 🔄 เปลี่ยนเป็น Backend + Database + Payment Gateway

โค้ดแยกเป็นชั้น ๆ หน้าเว็บ **ไม่เคยแตะ LocalStorage โดยตรง** แต่เรียกผ่าน `SG.api.*` ซึ่งเป็น `async` ทั้งหมด

```
หน้าเว็บ (gacha.js, wallet.js, …)
      │  SG.api.gacha.spin({ count })
      ▼
Service Layer (js/api.js)
   ├── SG.LocalAPI   ← Demo: LocalStorage + mock payment
   └── SG.RemoteAPI  ← Production: fetch REST API
      ▼
Storage Adapter (js/storage.js) / Payment Adapter (SG.payments)
```

### ขั้นตอน
1. สร้าง Backend (Node/Express, NestJS, Laravel, Supabase Edge Functions ฯลฯ) ให้มี endpoint ตามที่ `SG.RemoteAPI` ใน `js/api.js` เรียก เช่น

   | Method | Endpoint | หน้าที่ |
   |---|---|---|
   | POST | `/auth/register`, `/auth/login` | คืน `{ token, user }` |
   | GET | `/me`, `/wallet`, `/me/prizes`, `/me/stats` | ข้อมูลผู้ใช้ |
   | POST | `/wallet/topup` | สร้าง charge กับ Payment Gateway |
   | GET/POST | `/packages`, `/packages/:id/buy` | ซื้อ Spin |
   | GET/POST | `/gacha/rates`, `/gacha/spin` | **สุ่มบน server** |
   | * | `/admin/...` | ฟังก์ชัน Admin |

2. ตารางฐานข้อมูลแนะนำ (ตรงกับ object ใน Demo): `users`, `prizes`, `packages`, `transactions`, `spins`
3. แก้ `js/config.js`
   ```js
   dataMode: 'remote',
   apiBaseUrl: 'https://api.your-domain.com/v1',
   paymentProvider: 'omise' // หรือ stripe / 2c2p / gbprimepay
   ```
4. เพิ่ม adapter ใน `SG.payments` (มีตัวอย่าง comment ไว้ใน `api.js`) — ฝั่ง client ส่งแค่ token ไปให้ Backend, **ห้ามใส่ secret key ในหน้าเว็บ**
5. เครดิตยอดเงินจาก **webhook** ของ Payment Gateway เท่านั้น

### ⚠️ ข้อควรทราบสำหรับ Production
- โหมด LocalStorage ผู้ใช้แก้ข้อมูลเองได้ — ใช้สาธิตเท่านั้น (โหมด Supabase ป้องกันส่วนนี้แล้ว)
- ระบบจริงต้อง: สุ่มรางวัล ตัด Stock และคำนวณยอดเงินบน Server แบบ atomic, ใช้ HTTPS, rate limit, เก็บ log
- ตรวจสอบกฎหมายที่เกี่ยวข้องกับการเสี่ยงโชค/ชิงโชคและการประกาศอัตราการออกรางวัลในประเทศที่ให้บริการ

---

## 🎨 Design Tokens

| สี | ค่า |
|---|---|
| ชมพูอ่อน | `#f9e6e9` / `#f3d3d9` |
| ขาวครีม | `#fffdf9` / `#fcf7f0` |
| เทาอ่อน | `#e3dfdc` |
| ชมพูหม่น | `#c48a96` / `#a96f7c` |
| Champagne Gold | `#d2b57e` / `#c2a06a` |

ฟอนต์: Cormorant Garamond (หัวข้อ), Noto Serif Thai (หัวข้อไทย), Sarabun (เนื้อหา)
ปรับสีทั้งเว็บได้ที่ `:root` ใน `css/style.css`

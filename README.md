# SWEET GACHA (ไม่มีระบบสมาชิก · ชำระด้วย QR · ฐานข้อมูลกลาง = Google Sheets)

Flow: เลือกแพ็กเกจ → ได้รหัสออเดอร์ + QR → แนบสลิป → (ค่าเริ่มต้น `AUTO_APPROVE = true` หมุนได้ทันที แอดมินตรวจ/ยกเลิกสิทธิ์ย้อนหลังที่ `admin.html`) → ลูกค้าเปิดลิงก์ออเดอร์ (`gacha.html?o=..&t=..`) แล้วหมุน → ผลบันทึกในชีต `Spins`

## ติดตั้ง
1. สร้าง Google Sheet ใหม่ → Extensions > Apps Script → วางโค้ดจาก `gas/Code.gs`
2. Project Settings > Script properties > เพิ่ม `ADMIN_KEY` = รหัสลับของคุณ
3. Deploy > New deployment > Web app > Execute as **Me** · Who has access **Anyone** → อนุญาตสิทธิ์ (Sheets + Drive) → คัดลอก URL
4. แก้ `js/config.js`: `gasUrl`, `payeeName` และวางรูป QR ที่ `img/qr.png`
5. อัปโหลดทุกไฟล์ขึ้น GitHub (ทับของเดิม) — ชีต Orders/Spins/Prizes ถูกสร้างอัตโนมัติ แก้รางวัล/stock/probability ได้ที่ชีต `Prizes`
- ราคา/แพ็กเกจแก้ที่ `PACKAGES` ใน Code.gs (ฝั่งเซิร์ฟเวอร์ ลูกค้าแก้ราคาเองไม่ได้) · แก้โค้ดแล้วต้อง Deploy เวอร์ชันใหม่

- ถ้าชีต Orders ถูกสร้างไว้แล้ว ให้เพิ่มหัวคอลัมน์ `slipHash` ที่คอลัมน์ O (คอลัมน์ที่ 15)

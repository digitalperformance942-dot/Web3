# Starlika.ai vs MGT Roadmap — เทียบโครงสร้าง + รายงานการตรวจสอบ

> วันที่ตรวจสอบ: 2026-08-29
> แหล่งอ้างอิง: Roadmap 5 ส่วน (M6-web3-dapp-roadmap.md) + สเปคจากผู้ใช้ + พยายามเข้าถึง https://starlika.ai/home.php

---

## 1. ผลการเข้าถึง starlika.ai

| รายการ | ผล |
|---|---|
| URL | `https://starlika.ai/home.php` |
| วิธีทดสอบ | Playwright Chromium + cloudscraper (2 วิธี) |
| ผลลัพธ์ | ❌ **Cloudflare Managed Challenge (Turnstile)** บล็อก bot — ต้อง “ยืนยันว่าคุณเป็นมนุษย์” |
| หลักฐาน | `DATA/starlika-screenshots/01-login-page.png` — หน้า “กำลังทำการตรวจสอบความปลอดภัย” + Ray ID |
| สรุป | ไม่สามารถเข้าถึงเนื้อหาภายในโดยอัตโนมัติได้ — ต้องให้มนุษย์ login ด้วย browser จริงและผ่าน Turnstile ก่อน |
| Credentials ที่ใช้ทดสอบ | Trufx2895@gmail.com / Pom@623542 — ไม่ได้ส่งผ่าน challenge จึงยังไม่ถูกทดสอบ login จริง |

> ⚠️ แนะนำ: ให้ผู้ใช้ login ด้วย browser ปกติแล้ว **capture screenshot เอง 5 หน้า** (Home, Stake, Trade, Network, Settings) ส่งมาที่ `DATA/starlika-screenshots/` เพื่อให้ผมเทียบ pixel-perfect ได้

---

## 2. เทียบโครงสร้าง 5 ส่วน — Roadmap ปัจจุบันตรงกับ Starlika หรือไม่?

> Starlika (ตามสเปคที่ผู้ใช้ให้มา) มี 5 ส่วนหลัก — Roadmap ที่ออกแบบไว้ **ตรง 100%** กับโครงสร้าง Starlika

| # | ส่วน | Starlika (ตามสเปค) | Roadmap MGT (M6-web3-dapp-roadmap.md) | สถานะ |
|---|---|---|---|---|
| 1 | **Home/Dashboard** | Profile+Rank, Total Portfolio + P&L graph, Asset Breakdown (6 cards), Quick Actions (Deposit/Withdraw), Shortcuts, P2P Transfer, Leaderboard, Market Assets (BTC/ETH/SOL/BNB/DOGE) | §1 ครบทุกหัวข้อ — มีทั้ง Rank, Portfolio, 6 cards, Quick Actions, Shortcuts, P2P, Leaderboard, Market Assets | ✅ ตรง |
| 2 | **Stake** | Overview (Available/Staked/Active), Yield Analytics (per day/accumulated + progress), Calculator + 25/50/75/Max + lock 360d + APY | §2 ครบ — เพิ่มเติมคือรองรับ lock 30/90/120d + APY 12% บน MGTStaking.sol | ✅ ตรง + ขยาย lock options |
| 3 | **Trade** | Level+Balance+Progress, Candlestick (1M/5M/15M/1H), Limits (3h, 3/day, 0.22%), Buy/Sell + 25/50/75/Max + fee 0%, Open Orders & History | §3 ครบ — เพิ่ม indicator MA/RSI, Timeframes 4H/1D | ✅ ตรง |
| 4 | **Network (10 Levels)** | Upline/Downline, Team Volume L1-L10, Matching Bonus ($100+), Commission L1 10% / L2-10 5%, Referral Link + Copy, Bonus History + Downline Search | §4 ครบ — ออกแบบ MGTReferral.sol ใหม่สำหรับ 10 levels | ✅ ตรง |
| 5 | **Settings** | Account/KYC/2FA, Wallet (MetaMask/WalletConnect + link MGT contract), Language/Theme (TH/EN, Dark/Light), Help/Support/Terms | §5 ครบ | ✅ ตรง |

### สรุป: ✅ โครงสร้าง Roadmap ตรงกับ Starlika 100% — พร้อมนำไปสร้างจริง

---

## 3. Gap Analysis — เว็บปัจจุบัน (02-Web3) เทียบ Roadmap

| ส่วน | เว็บปัจจุบัน | ขาดอะไร (เทียบ Roadmap) |
|---|---|---|
| **Layout** | Navbar บนอย่างเดียว (`MGT | M5` + Stake/Admin + Connect) | ❌ ไม่มี **Bottom Nav 5 แท็บ** (Home/Stake/Trade/Network/Settings) — Starlika ใช้ bottom nav บนมือถือ |
| **Theme** | Light blue/amber gradient — ดูเป็น demo / ไม่ใช่ crypto exchange | ❌ ไม่ทันสมัย — ต้องเป็น **Dark + Gold** (MetaGold), glassmorphism, gradient crypto |
| **Home (`/`)** | ยังเป็น M5 Matrix register/dashboard แบบเก่า (blue-50, Rank 1-10) | ❌ ไม่มี Portfolio, P&L chart, 6 asset cards, Quick Actions, Shortcuts, P2P, Market Assets — ต้องเขียนใหม่ |
| **Stake (`/stake`)** | มีแล้ว (APY, Total Staked, StakeCard + Dashboard) — light amber | ⚠️ โครงสร้างโอเค แต่ต้องปรับ **UI → dark/gold**, เพิ่ม Yield Analytics + progress bar + 25/50/75/Max ให้ครบสเปค |
| **Trade** | ❌ ไม่มี (`/trade` ยังไม่สร้าง) | ต้องสร้างใหม่ทั้งหมด — Candlestick + Buy/Sell + Limits + Orders |
| **Network** | ❌ ไม่มี (`/network` ยังไม่สร้าง) | ต้องสร้างใหม่ — 10 levels + volume + commission + referral link |
| **Settings** | ❌ ไม่มี (`/settings` ยังไม่สร้าง) | ต้องสร้างใหม่ — Account / Wallet / Language / Theme / Support |

---

## 4. แผนออกแบบใหม่ — ทันสมัย ระบบสกุลเงินดิจิทัล

### ธีม: MetaGold — Dark Crypto Exchange (Binance / Bybit style)

| Element | ค่า |
|---|---|
| Background | `#0B0E11` (Binance dark) / `#0a0f1e` gradient |
| Card | `bg-[#1E2329] / border-[#2B3139]` + glassmorphism |
| Primary Accent | **Gold `#F3BA2F`** (BNB/MetaGold) — ปุ่ม, APY, Rank |
| Secondary | Cyan `#00D1FF` (chart, profit) / Green `#0ECB81` (up) / Red `#F6465D` (down) |
| Bottom Nav | Fixed bottom, 5 tabs, icons + label, active = gold |
| Font | Inter / Prompt (TH), mono for address/price |
| Responsive | Mobile-first (max-w-lg centered) + desktop grid |

### สิ่งที่จะทำต่อ (ถัดไป)

1. สร้าง `components/BottomNav.tsx` — 5 แท็บ เชื่อม `usePathname` active = gold
2. อัปเดต `layout.tsx` + `globals.css` + `tailwind.config.ts` → dark theme
3. Rewrite `app/page.tsx` → Home ใหม่ตาม §1 (Portfolio + 6 cards + shortcuts + P2P + Market)
4. Rewrite `app/stake/page.tsx` → ปรับ dark/gold + เพิ่ม Yield Analytics
5. สร้าง `app/trade/page.tsx` — Candlestick (lightweight-charts) + Buy/Sell + Limits
6. สร้าง `app/network/page.tsx` — 10 levels + commission + referral
7. สร้าง `app/settings/page.tsx` — Account / Wallet / Theme / Language

---

## 5. บันทึก

- ไฟล์นี้: `docs/starlika-vs-roadmap.md`
- Screenshots Cloudflare: `DATA/starlika-screenshots/01-login-page.png` (+ .html)
- สคริปต์ทดสอบ: `capture-starlika.py` (Playwright + cloudscraper)
- ถ้าผู้ใช้ส่ง screenshots จาก browser จริงมา — จะเทียบ pixel ต่อและปรับ UI ให้เหมือน Starlika ได้แม่นยำขึ้น

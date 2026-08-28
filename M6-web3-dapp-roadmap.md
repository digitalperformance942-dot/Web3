# M6 — MetaGold (MGT) Platform Roadmap

> การวิเคราะห์และออกแบบโครงสร้างระบบแบบครบวงจร 5 ส่วนหลัก สำหรับแพลตฟอร์มคริปโตและเหรียญ **MetaGold (MGT)**
> เชื่อมโยงกับ Smart Contract บนเชน เพื่อให้ผู้ใช้งานสามารถทำธุรกรรม ฝาก ถอน สเตค เทรด และสร้างเครือข่าย ได้อย่างเสถียรและปลอดภัย

---

## สารบัญ

1. [หน้าแรก (Home / Dashboard)](#1-หน้าแรก-home--dashboard)
2. [สเตค (Staking Dashboard)](#2-สเตค-staking-dashboard)
3. [เทรด (Trading & Market)](#3-เทรด-trading--market)
4. [เครือข่าย (Network & Referral)](#4-เครือข่าย-network--referral---10-levels)
5. [การตั้งค่า (Settings & Profile)](#5-การตั้งค่า-settings--profile-management)
6. [Tech Stack & Architecture](#6-tech-stack--architecture)
7. [Smart Contract Integration](#7-smart-contract-integration)
8. [Development Phases](#8-development-phases)

---

## 1. หน้าแรก (Home / Dashboard)

### 1.1 ส่วนหัวและข้อมูลผู้ใช้งาน (User Profile & Rank)

| รายการ | รายละเอียด |
|---|---|
| Rank Display | แสดงระดับยศของผู้ใช้งาน (เช่น *UNRANKED*, *Starter Trade*) |
| Profile | รูปโปรไฟล์ + ชื่อบัญชี |
| Wallet Address | แสดง address ที่เชื่อมต่อ (ย่อ) |

### 1.2 กระเป๋าเงินรวมในพอร์ต (Total Asset Portfolio)

| รายการ | รายละเอียด |
|---|---|
| Total Balance | ยอดเงินรวมทั้งหมดแปลงเป็น USD |
| P&L Graph | กราฟแสดงแนวโน้มกำไร/ขาดทุน (% และตัวเลขจริง) |
| Real-time Update | อัปเดตแบบเรียลไทม์จาก Smart Contract + Backend |

### 1.3 การ์ดสรุปยอดสินทรัพย์แยกตามหมวดหมู่ (Asset Breakdown Cards)

| การ์ด | รายละเอียด |
|---|---|
| ยอดฝาก (Deposit) | เงินฝากที่ใช้งานอยู่ |
| ค่าคอมมิชชัน (Commission) | รายได้จากเครือข่าย Referral |
| Transaction Locks | ยอดล็อก 100 วัน |
| ยอดสเตค (Staked) | เงินที่ stake ไว้ในระบบ |
| ยอดเกม (Game) | เงินในระบบเกม (ถ้ามี) |
| MGT Token Balance | จำนวนเหรียญ MGT ที่ถืออยู่ |

### 1.4 ปุ่มดำเนินการด่วน (Quick Actions)

| ปุ่ม | หน้าที่ |
|---|---|
| เติมเงิน (Deposit) | ฝากเงินเข้าระบบ (USDT → Contract) |
| ถอนเงิน (Withdraw) | ถอนเงินจาก contract กลับ wallet |

### 1.5 สำรวจฟีเจอร์และเมนูลัด (Shortcuts & Features)

| ฟีเจอร์ | รายละเอียด |
|---|---|
| Visa Card | บัตร Visa เชื่อม crypto |
| Token | ข้อมูลเหรียญ MGT |
| StarZoomy | ฟีเจอร์พิเศษ |
| Daily Check-in | เช็คอินประจำวันรับรางวัล |
| Rewards | ของรางวัล/โบนัส |
| Wallet | กระเป๋าเงิน |
| Stake | ลิงก์ไปหน้า Staking |

### 1.6 ระบบ P2P Transfer & Leaderboard

| ฟีเจอร์ | รายละเอียด |
|---|---|
| P2P Transfer | โอนเหรียญหากันระหว่างสมาชิก (on-chain) |
| Top Traders | ตารางจัดอันดับเทรดเดอร์ยอดนิยม |
| Trading Volume | สถิติปริมาณการเทรด |

### 1.7 รายการสินทรัพย์ยอดนิยม (Market Assets)

| รายการ | รายละเอียด |
|---|---|
| Real-time Prices | ราคาแบบเรียลไทม์: BTC, ETH, SOL, BNB, DOGE ฯลฯ |
| 24h Change | เปอร์เซ็นต์การเปลี่ยนแปลงรายวัน |
| Market Cap | มูลค่าตลาด |
| Mini Chart | กราฟย่อ 24h |

---

## 2. สเตค (Staking Dashboard)

### 2.1 ภาพรวมบัญชีสเตค (Staking Overview)

| รายการ | รายละเอียด |
|---|---|
| Available | ยอดที่ใช้ได้ (ไม่ติดล็อก) |
| Staked | ยอดที่ล็อกไว้ในระบบ |
| Active Contracts | จำนวนสัญญาที่กำลังดำเนินการอยู่ |

### 2.2 แดชบอร์ดคำนวณกำไร (Yield Analytics)

| รายการ | รายละเอียด |
|---|---|
| Profit per Day | กำไรรายวัน |
| Accumulated Profit | กำไรสะสม |
| Progress Bar | แถบแสดงความคืบหน้า (เป้าหมาย) |
| APY Display | อัตราผลตอบแทนต่อปี (ปัจจุบัน 12%) |

### 2.3 เครื่องมือคำนวณและสร้างสัญญา Stake (Staking Calculator & Action)

| รายการ | รายละเอียด |
|---|---|
| Amount Input | ช่องกรอกจำนวนเงิน/เหรียญที่ต้องการสเตค |
| Quick Ratios | ปุ่มสัดส่วนด่วน: 25%, 50%, 75%, Max |
| Minimum Stake | สเตคขั้นต่ำ $1.00 |
| Lock Period | ระยะเวลาล็อก (30 / 90 / 120 วัน หรือตามเงื่อนไขสัญญา) |
| APY Rate | อัตราผลตอบแทนที่ชัดเจน (แสดงก่อน stake) |
| Estimated Returns | คำนวณกำไรโดยประมาณ |
| Confirm Stake | ปุ่มสร้างสัญญา Stake (write contract) |

### 2.4 รายการสัญญา Stake ที่ใช้งานอยู่

| รายการ | รายละเอียด |
|---|---|
| Stake ID | รหัสสัญญา |
| Amount | จำนวนเงินที่ stake |
| Lock Period | ระยะเวลาล็อก |
| APY | อัตราผลตอบแทน |
| Start Date | วันที่เริ่ม |
| End Date | วันที่สิ้นสุด |
| Pending Reward | กำไรที่รอรับ |
| Action | ปุ่ม Unstake / Claim |

---

## 3. เทรด (Trading & Market)

### 3.1 ส่วนหัวและการจัดการเลเวล (Trade Level & Status)

| รายการ | รายละเอียด |
|---|---|
| Trade Level | ระดับการเทรดปัจจุบัน (เช่น *Starter Trade*) |
| Trading Balance | ยอดเงินในพอร์ตเทรด |
| Progress Bar | แถบความคืบหน้าสู่เลเวลถัดไป |

### 3.2 กราฟราคาแบบเรียลไทม์ (Interactive Price Chart)

| รายการ | รายละเอียด |
|---|---|
| Chart Type | Candlestick Chart |
| Timeframes | 1M, 5M, 15M, 1H, 4H, 1D |
| Trading Pair | คู่เหรียญ (เช่น BTC/USDT) |
| Current Price | ราคาปัจจุบัน |
| Volume | ปริมาณการซื้อขาย |
| Indicators | MA, RSI, MACD (optional) |

### 3.3 เงื่อนไขและข้อจำกัดการเทรด (Trading Limits)

| รายการ | ค่าเริ่มต้น |
|---|---|
| Trade Duration | 3 ชั่วโมง |
| Daily Quota | 3 เทรด/วัน |
| Profit per Trade | 0.22% |
| Min Trade Size | กำหนดโดย contract |
| Max Trade Size | กำหนดโดย contract |

### 3.4 แผงคำสั่งซื้อขาย (Buy / Sell Execution Panel)

| รายการ | รายละเอียด |
|---|---|
| Tab Switch | สลับแท็บ ซื้อ (Buy) / ขาย (Sell) |
| Amount Input | ช่องกรอกจำนวนเหรียญหรือ USDT |
| Quick Ratios | ปุ่ม 25%, 50%, 75%, Max |
| Fee Display | ค่าธรรมเนียม (0%) |
| Estimated Profit | กำไรโดยประมาณ |
| Total Cost | ค่าใช้จ่ายทั้งหมด |
| Execute Button | ปุ่มดำเนินการ (write contract) |

### 3.5 ประวัติและคำสั่งที่เปิดอยู่ (Open Orders & History)

| แท็บ | รายละเอียด |
|---|---|
| Open Orders | คำสั่งซื้อซื้อขายที่กำลังดำเนินอยู่ |
| Trade History | ประวัติการเทรดที่ผ่านมา |
| P&L Summary | สรุปกำไร/ขาดทุน |

---

## 4. เครือข่าย (Network & Referral — 10 Levels)

### 4.1 ข้อมูลผู้แนะนำและทีม (Upline & Downline Overview)

| รายการ | รายละเอียด |
|---|---|
| My Account | ข้อมูลบัญชีของฉัน |
| Direct Referrals | จำนวนผู้แนะนำโดยตรง (L1) |
| Total Downline | จำนวนดาวน์ไลน์รวมทั้ง 10 ระดับ |
| Upline Info | ข้อมูลผู้แนะนำของฉัน |

### 4.2 มูลค่าการซื้อขายเครือข่าย (Team Trading Volume)

| ระดับ | รายละเอียด |
|---|---|
| L1 — L10 | ยอดซื้อขายแยกย่อยตามระดับ |
| Total Volume | ยอดซื้อขายรวมทั้งหมดของเครือข่าย |
| Per-level Stats | สถิติแต่ละระดับ (จำนวนคน, ยอดเทรด, คอมมิชชัน) |

### 4.3 โบนัสกำไรที่ตรงกัน (Matching Profit Bonus)

| รายการ | รายละเอียด |
|---|---|
| Unlock Condition | ข้อกำหนด: สมาชิกโดยตรงที่มีเงินคงเหลือ $100+ |
| Progress Bar | แถบแสดงความคืบหน้าคุณสมบัติ |
| Bonus Amount | จำนวนโบนัสที่ได้รับ |

### 4.4 โครงสร้างอัตราคอมมิชชัน (Commission Rates)

| ระดับ | อัตรา | ประเภท |
|---|---|---|
| Level 1 (Direct) | **10%** | Direct Referral |
| Level 2 — 10 | **5%** | Team Performance |

### 4.5 ลิงก์แนะนำส่วนตัว (Referral Link)

| รายการ | รายละเอียด |
|---|---|
| Referral URL | `https://<domain>/?ref=<address>` |
| Copy Button | ปุ่มคัดลอกลิงก์ |
| Referral Code | รหัสแนะนำส่วนตัว |
| QR Code | QR สำหรับแชร์ |

### 4.6 ประวัติโบนัสและผังองค์กร (Bonus History & Downline List)

| รายการ | รายละเอียด |
|---|---|
| Sponsor Bonus | โบนัสสปอนเซอร์ (Direct) |
| Rebate Bonus | โบนัสรีเบท (L2-L10) |
| Bonus History | ประวัติโบนัสทั้งหมด |
| Downline Tree | ผังองค์กรแบบ tree view |
| Search | เครื่องมือค้นหารายชื่อสมาชิกในแต่ละระดับ (L1-L10) |

---

## 5. การตั้งค่า (Settings & Profile Management)

### 5.1 ข้อมูลบัญชีและความปลอดภัย (Account & Security)

| รายการ | รายละเอียด |
|---|---|
| Email | จัดการอีเมล |
| Password | เปลี่ยนรหัสผ่าน |
| KYC | ยืนยันตัวตน (Know Your Customer) |
| 2FA | Two-Factor Authentication |

### 5.2 การเชื่อมต่อกระเป๋าเงิน (Wallet Connection)

| รายการ | รายละเอียด |
|---|---|
| Connected Wallets | จัดการ Web3 Wallet ที่เชื่อมต่อ |
| MetaMask | เชื่อมต่อ MetaMask |
| WalletConnect | เชื่อมต่อ WalletConnect |
| Smart Contract Link | ผูกกับ Smart Contract ของเหรียญ MGT |
| Switch Network | เปลี่ยนเครือข่าย (BSC/ETH/Polygon) |

### 5.3 การตั้งค่าภาษาและธีม (Language & Theme Preferences)

| รายการ | รายละเอียด |
|---|---|
| Language | ภาษาไทย / English |
| Theme | Dark Mode / Light Mode |
| Currency Display | แสดงยอดเป็น USD / THB |

### 5.4 ประกาศและการสนับสนุน (Support & Announcements)

| รายการ | รายละเอียด |
|---|---|
| Help Center | ศูนย์ช่วยเหลือ |
| Contact Support | ติดต่อทีมงาน |
| Terms of Service | เงื่อนไขข้อตกลงการใช้งาน |
| Privacy Policy | นโยบายความเป็นส่วนตัว |
| Announcements | ประกาศจากแพลตฟอร์ม |

---

## 6. Tech Stack & Architecture

### 6.1 Frontend

| รายการ | เทคโนโลยี |
|---|---|
| Framework | Next.js 14 (App Router) |
| UI Library | React 18 + TypeScript |
| Styling | Tailwind CSS |
| Web3 Hooks | wagmi v2 + viem v2 |
| Wallet UI | RainbowKit v2 |
| State Management | TanStack Query v5 |
| Charts | Recharts / Lightweight Charts (TradingView) |

### 6.2 Backend

| รายการ | เทคโนโลยี |
|---|---|
| Runtime | Node.js |
| Framework | Express.js |
| Database | MongoDB (Mongoose) |
| Blockchain Events | blockchainListener.js (live + backfill) |
| Price Feed | CoinGecko / CoinMarketCap API |
| WebSocket | Socket.io (real-time updates) |

### 6.3 Smart Contracts

| รายการ | เทคโนโลยี |
|---|---|
| Language | Solidity 0.8.24 |
| Framework | Hardhat |
| Security | OpenZeppelin (ReentrancyGuard, Ownable, Pausable) |
| Networks | BSC Testnet (97) → BSC Mainnet (56) |

---

## 7. Smart Contract Integration

### 7.1 Contracts ที่ใช้งาน

| Contract | หน้าที่ | หน้า Frontend |
|---|---|---|
| M5Matrix.sol | Matrix 1:2 Binary + Rank + Reborn | Home, Network |
| MGToken.sol | MGT ERC-20 (1B supply) | Home, Stake, Trade |
| MGTStaking.sol | Staking APY 12% + lock 30/90/120d | Stake |
| MGTTrading.sol *(ใหม่)* | Trading execution + limits | Trade |
| MGTReferral.sol *(ใหม่)* | 10-level referral + commission | Network |

### 7.2 ABI Sync Flow

```
Contract แก้ไข → npx hardhat compile → copy ABI → web/src/config/abis/
→ อัปเดต addresses.ts (ถ้า deploy ใหม่) → npm run build
```

---

## 8. Development Phases

### Phase 1: Foundation (✅ เสร็จ)
- [x] Smart Contracts: M5Matrix + MGToken + MGTStaking
- [x] Backend: Express + MongoDB + blockchainListener
- [x] Frontend: Next.js + wagmi + RainbowKit
- [x] Tests: 39/39 ผ่าน

### Phase 2: Home Dashboard (⏳)
- [ ] User Profile & Rank Component
- [ ] Total Asset Portfolio + P&L Chart
- [ ] Asset Breakdown Cards
- [ ] Quick Actions (Deposit/Withdraw)
- [ ] Market Assets (real-time prices)
- [ ] P2P Transfer
- [ ] Leaderboard

### Phase 3: Staking Dashboard (⏳)
- [ ] Staking Overview (Available/Staked/Active)
- [ ] Yield Analytics (per day + accumulated)
- [ ] Staking Calculator + Quick Ratios
- [ ] Active Stakes List + Unstake/Claim
- [ ] Sync with MGTStaking.sol

### Phase 4: Trading & Market (⏳)
- [ ] MGTTrading.sol (new contract)
- [ ] Candlestick Chart (TradingView)
- [ ] Buy/Sell Execution Panel
- [ ] Trading Limits enforcement
- [ ] Open Orders + Trade History
- [ ] Real-time price feed

### Phase 5: Network & Referral (⏳)
- [ ] MGTReferral.sol (new contract — 10 levels)
- [ ] Upline/Downline Overview
- [ ] Team Trading Volume per Level
- [ ] Matching Profit Bonus
- [ ] Commission calculation (L1: 10%, L2-10: 5%)
- [ ] Referral Link + QR Code
- [ ] Bonus History + Downline Tree

### Phase 6: Settings & Profile (⏳)
- [ ] Account Management (email, password, KYC)
- [ ] Wallet Connection Management
- [ ] Language & Theme Settings
- [ ] Help Center + Support
- [ ] Terms & Privacy

### Phase 7: Testnet Deploy + Audit (⏳)
- [ ] Deploy all contracts → BSC Testnet
- [ ] Verify on BscScan
- [ ] E2E testing (frontend ↔ contract)
- [ ] Security audit (manual + automated)
- [ ] Gas optimization

### Phase 8: Mainnet Launch (⏳)
- [ ] Deploy → BSC Mainnet
- [ ] Frontend → Vercel production
- [ ] Backend → production server
- [ ] Monitoring + alerting
- [ ] Go live

---

## บันทึกการเปลี่ยนแปลง

| วันที่ | รายการ |
|---|---|
| 2026-08-29 | สร้าง Roadmap ฉบับเต็ม — 5 ส่วนหลัก (Home, Stake, Trade, Network, Settings) + Tech Stack + Smart Contract Integration + 8 Development Phases |

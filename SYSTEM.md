# Web3 / dApp Project — โครงสร้างระบบทั้งหมด

> เอกสารฉบับนี้สรุปโครงสร้างระบบ Web3/dApp ทั้งหมด — Smart Contracts, Frontend, Tools, Deployment

---

## สารบัญ

1. [ภาพรวมระบบ](#1-ภาพรวมระบบ)
2. [โครงสร้างโปรเจกต์](#2-โครงสร้างโปรเจกต์)
3. [Smart Contracts](#3-smart-contracts)
4. [Frontend (Next.js)](#4-frontend-nextjs)
5. [Development Tools](#5-development-tools)
6. [Deployment](#6-deployment)
7. [Security](#7-security)
8. [บันทึกการเปลี่ยนแปลงโครงสร้าง](#8-บันทึกการเปลี่ยนแปลงโครงสร้าง)

---

## 1. ภาพรวมระบบ

| รายการ | รายละเอียด |
|---|---|
| **ชื่อโปรเจกต์** | Web3 dApp Development |
| **ประเภท** | Decentralized Application Platform |
| **Blockchain** | EVM Compatible (Ethereum/Polygon/BNB) + Solana |
| **Smart Contract** | Solidity 0.8.x + Hardhat + OpenZeppelin |
| **Frontend** | Next.js 14 + React 18 + TypeScript + Tailwind CSS |
| **Web3 Stack** | viem + wagmi + RainbowKit + TanStack Query |
| **Testing** | Hardhat (contracts) + Vitest (frontend) |
| **Test Network** | Sepolia / Amoy / BNB Testnet |

---

## 2. โครงสร้างโปรเจกต์

```
02-Web3/
├── contracts/                  # Smart Contracts (Solidity) — แยก M5 vs MGT ชัดเจน
│   ├── interfaces/  IM5.sol
│   ├── libraries/   M5RankLib.sol
│   ├── M5Matrix.sol            # 🔥 M5 Matrix 1:2 Binary + Rank + Reborn (USDT)
│   ├── MockERC20.sol           # Mock USDT (test)
│   ├── MGToken.sol             # 🪙 MGT (MetaGold Token) ERC20 1B + Ownable
│   └── MGTStaking.sol          # 🔒 MGT Staking — APY 12% + lock 30/90/120d
│
├── scripts/
│   ├── deploy.ts               # Deploy M5Matrix + Mock USDT
│   └── deploy-mgt.ts           # Deploy MGToken + MGTStaking (แยกจาก M5)
│
├── test/
│   ├── M5Matrix.test.ts        # M5 16 tests (lock-up + matrix)
│   └── MGT.test.ts             # MGT 23 tests (token + staking + APY)
│
├── backend/                    # 🖥️ Backend API (Node.js + Express + MongoDB)
│   ├── src/config/db.js                # Mongoose connect
│   ├── src/models/  StakeLog.js, User.js
│   ├── src/controllers/ stakeController.js, statsController.js
│   ├── src/routes/  stakeRoutes.js, statsRoutes.js
│   ├── src/services/blockchainListener.js  # Events → MongoDB
│   └── src/server.js            # Express :4000
│
├── web/                        # Frontend dApp (Next.js 14 + wagmi/viem/RainbowKit)
│   ├── src/app/
│   │   ├── page.tsx            # M5 Dashboard (คงเดิม)
│   │   ├── stake/page.tsx      # MGT Stake + Dashboard (ใหม่)
│   │   ├── admin/page.tsx      # MGT Admin setAPY (owner-only)
│   │   ├── providers.tsx       # wagmi + RainbowKit
│   │   └── layout.tsx
│   ├── src/components/ Navbar.tsx, Footer.tsx, StakeCard.tsx, Modal.tsx
│   ├── src/context/ Web3Context.tsx
│   ├── src/hooks/   useMGTContract.ts
│   ├── src/lib/     config.ts  # ABIs (M5 + MGT) + ADDRESSES (NEXT_PUBLIC_*)
│   └── src/config/abis/        # (สำรอง ABI json)
│
├── Data/  (gitignored — ห้าม upload)
├── docs/  m5-analysis.md, architecture.md
├── hardhat.config.ts  (BSC 97/56)
├── package.json  (scripts: test:m5, test:mgt, deploy:mgt:*, etc.)
└── SYSTEM.md / AGENTS.md / PROGRESS.md
```

---

## 3. Smart Contracts (M5 Matrix)

### 3.1 M5Matrix.sol — Main Contract

| ฟังก์ชัน | หน้าที่ |
|---|---|
| `register(referrer)` | สมัครสมาชิก + สร้าง Node Rank 1 |
| `joinNode(nodeId, isLeft)` | เติมตำแหน่ง left/right ใน Matrix (จ่าย 10 USDT) |
| `withdraw()` | ถอนรายได้ที่สะสม (pendingRewards) |
| `reborn()` | Reborn หลัง Rank 10满了 → กลับ Rank 1 |
| `pause()` / `unpause()` | Admin หยุด/เริ่มระบบ |
| `emergencyWithdraw(token, amount)` | Admin ถอนฉุกเฉิน |

### 3.2 IM5.sol — Interface

| Struct | รายละเอียด |
|---|---|
| `Node` | id, ownerId, rank, leftChildId, rightChildId, parentId, isActive, createdAt |
| `User` | wallet, activeNodeId, currentRank, totalNodes, totalEarned, referrerId, isRegistered |

### 3.3 M5RankLib.sol — Library

| Function | หน้าที่ |
|---|---|
| `getPrice(rank)` | คืนราคาเข้า Rank (10 USDT ตายตัว) |
| `getReward(rank)` | คืน Reward ของ Rank (10 USDT = 100%) |
| `getNextRank(rank)` | คืน Rank ถัดไป (10→1 = reborn) |
| `needsReborn(rank)` | ตรวจสอบว่าต้อง Reborn หรือไม่ |

---

## 4. Frontend (Next.js)

### 4.1 Tech Stack

| รายการ | เวอร์ชัน | หน้าที่ |
|---|---|---|
| Next.js | 14.x | React framework (App Router) |
| React | 18.x | UI library |
| TypeScript | 5.x | Type safety |
| Tailwind CSS | 3.x | Utility-first styling |
| viem | 2.x | Ethereum interaction (low-level) |
| wagmi | 2.x | React hooks for Ethereum |
| RainbowKit | 2.x | Wallet connection UI |
| TanStack Query | 5.x | Server state management |

### 4.2 Web3 Connection Flow

```
User คลิก "Connect Wallet"
  → RainbowKit modal (MetaMask, WalletConnect, Coinbase)
  → ผู้ใช้เลือก wallet
  → wagmi useAccount() hook ได้ address + chain
  → useContract() hook อ่านข้อมูลจาก blockchain
```

### 4.3 Key Hooks

| Hook | หน้าที่ |
|---|---|
| `useWeb3()` | เชื่อมต่อ wallet, อ่าน address/balance/chain |
| `useContract()` | เรียก read/write functions บน smart contract |
| `useTransaction()` | ติดตามสถานะ transaction (pending/confirmed/failed) |

---

## 5. Development Tools

### 5.1 Hardhat Configuration

```typescript
// hardhat.config.ts
import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.24",
    settings: {
      optimizer: { enabled: true, runs: 200 }
    }
  },
  networks: {
    sepolia: {
      url: process.env.SEPOLIA_RPC_URL,
      accounts: [process.env.PRIVATE_KEY!]
    },
    amoy: {
      url: process.env.AMOY_RPC_URL,
      accounts: [process.env.PRIVATE_KEY!]
    }
  },
  etherscan: {
    apiKey: process.env.ETHERSCAN_API_KEY
  }
};
```

### 5.2 Contract Verification

```bash
npx hardhat verify --network sepolia DEPLOYED_ADDRESS "Constructor Arg1"
```

---

## 6. Deployment

### 6.1 Smart Contract Deployment

```bash
# 1. Compile
npx hardhat compile

# 2. Test (ต้องผ่าน 100%)
npx hardhat test

# 3. Deploy บน Testnet
npx hardhat run scripts/deploy.ts --network sepolia

# 4. Verify บน Etherscan
npx hardhat verify --network sepolia <CONTRACT_ADDRESS>
```

### 6.2 Frontend Deployment

```bash
# Vercel (auto-deploy from main)
cd web
npm run build
git add . && git commit -m "..." && git push origin main
```

### 6.3 Environment Variables

| Variable | ตัวอย่าง | จำเป็น |
|---|---|---|
| `SEPOLIA_RPC_URL` | `https://rpc.sepolia.org` | ✅ |
| `AMOY_RPC_URL` | `https://rpc-amoy.polygon.technology` | Optional |
| `PRIVATE_KEY` | `0x...` (deployer wallet) | ✅ |
| `ETHERSCAN_API_KEY` | `...` | สำหรับ verify |
| `NEXT_PUBLIC_WALLETCONNECT_ID` | `...` | สำหรับ WalletConnect |

---

## 7. Security

### 7.1 Smart Contract Security

| รายการ | วิธีป้องกัน |
|---|---|
| Reentrancy | ใช้ OpenZeppelin ReentrancyGuard |
| Integer Overflow | Solidity 0.8+ built-in checks |
| Access Control | ใช้ Ownable / AccessControl |
| Flash Loan Attack | ใช้ oracle + time-weighted average price |
| Front-running | Commit-reveal scheme หรือ batch auction |

### 7.2 Frontend Security

| รายการ | วิธีป้องกัน |
|---|---|
| Private Key | ห้ามเก็บใน frontend — ใช้ wallet provider |
| RPC URL | ใช้ environment variables |
| Transaction Signing | ปล่อยให้ wallet provider จัดการ |
| Input Validation | validate ทุกค่าก่อนส่ง transaction |

### 7.3 Pre-Deploy Checklist

- [ ] Smart contract tests ผ่าน 100%
- [ ] Gas optimization เรียบร้อย
- [ ] Security audit (อย่างน้อย manual review)
- [ ] Contract verification บน Etherscan
- [ ] Testnet deployment สำเร็จ
- [ ] Frontend เชื่อมต่อ contract ได้ถูกต้อง
- [ ] Error handling ครอบคลุม

---

## 8. บันทึกการเปลี่ยนแปลงโครงสร้าง

> ทุกครั้งที่มีการ **เพิ่ม / ลบ / แก้ไขโครงสร้าง** ต้องบันทึก entry ใน section นี้

| วันที่ | ประเภท | สิ่งที่เปลี่ยน |
|---|---|---|
| 2026-08-27 | สร้างโปรเจกต์ใหม่ | สร้างโครงสร้าง Web3/dApp ทั้งหมด: contracts/, scripts/, test/, web/, docs/ + SYSTEM.md + AGENTS.md + README.md + PROGRESS.md + .gitignore |
| 2026-08-27 | แยกโปรเจกต์อิสระ | แยก 02-Web3 ออกจาก 000-ProjectTB5 — ไม่มี reference ถึง OANDA, CT5_DB_DRIVER, D:\003-Project\000-ProjectTB5 อีกต่อไป |
| 2026-08-27 | วิเคราะห์ M5 System | วิเคราะห์ข้อมูลจาก Data/ ทั้ง 17 ไฟล์ — สร้างเอกสาร `docs/m5-analysis.md` (สถาปัตยกรรม Smart Contract + Frontend + Payment Flow + Security) |
| 2026-08-27 | เปลี่ยนชื่อ Turbo10 → M5 | เปลี่ยนชื่อโปรเจกต์จาก Turbo10 เป็น M5 ทั้งหมด |
| 2026-08-27 | เขียน Smart Contract เสร็จ | สร้าง M5Matrix.sol (core) + IM5.sol (interface) + M5RankLib.sol (library) + hardhat.config.ts + deploy.ts + package.json + test 15+ cases |
| 2026-08-27 | Compile + Test ผ่าน | `npx hardhat compile` + `npx hardhat test` ผ่าน 20/20 tests — แก้ OpenZeppelin v5 imports, constant arrays, Ownable constructor, mock ERC20, test registration flow |
| 2026-08-27 | อัปเดต Lock-up Period System | เพิ่ม lock-up 30/90/120 วัน + Platform Fee 5% + Referral Commission 10% + Redemption Window 7 วัน + Auto Re-invest — `npx hardhat test` ผ่าน 16/16 |
| 2026-08-28 | เพิ่ม MGT System (แยกจาก M5) | สร้าง `MGToken.sol` (ERC20 1B, Ownable) + `MGTStaking.sol` (APY 12% 1200bps + lock 30/90/120d + stake/unstake/setAPY/pausable) — แยกสถาปัตยกรรมชัดเจน ไม่กระทบ M5 — `hardhat test` ผ่าน 39/39 (M5 16 + MGT 23) |
| 2026-08-28 | สร้าง Backend (MongoDB) | สร้าง `backend/` (Express+Mongoose) — `config/db.js`, `models/StakeLog.js+User.js`, `controllers/stakeController+statsController`, `routes/stakeRoutes+statsRoutes`, `services/blockchainListener.js` (backfill+live events), `server.js` — DB=MongoDB ผ่าน Mongoose |
| 2026-08-28 | ปรับ Frontend MGT | ปรับ `web/` — เพิ่ม `components/Navbar+Footer+StakeCard+Modal`, `context/Web3Context`, `hooks/useMGTContract`, `app/stake/page.tsx` (Stake+Dashboard+Unstake), `app/admin/page.tsx` (setAPY owner-only), `lib/config.ts` เพิ่ม MGT_TOKEN_ABI+MGT_STAKING_ABI+ADDRESSES (NEXT_PUBLIC_*), `deploy-mgt.ts` แยกจาก M5 |
| 2026-08-29 | สร้าง Roadmap ฉบับเต็ม | `M6-web3-dapp-roadmap.md` — 5 ส่วนหลัก: Home (Dashboard+Portfolio+P2P+Market), Stake (Yield+Calculator), Trade (Chart+Buy/Sell+Orders), Network (10-Level Referral+Commission), Settings (Account+Wallet+Theme) + Tech Stack + Smart Contract Integration Plan (MGTTrading.sol + MGTReferral.sol ใหม่) + 8 Development Phases |
| 2026-08-29 | วิเคราะห์ Starlika vs Roadmap | `docs/starlika-vs-roadmap.md` — Starlika.ai ถูก Cloudflare Turnstile บล็อก (หลักฐาน `DATA/starlika-screenshots/01-login-page.png`) — เทียบโครงสร้าง 5 ส่วนตรง 100%, Gap Analysis, แผน Dark Crypto — ต้องให้ผู้ใช้ capture manual 5 หน้าเพื่อเทียบ pixel-perfect |
| 2026-08-29 | Redesign Dark Crypto UI 5 หน้า | Theme `#0B0E11`/`#F3BA2F` (Binance style) + `tailwind.config.ts` + `globals.css` (crypto-card) + `components/BottomNav.tsx` (5 แท็บ) + `components/Navbar.tsx` (dark top + BSC badge) + `app/page.tsx` (Home: Portfolio+6 cards+P2P+Market) + `app/stake/page.tsx` (Yield+APY dark) + `components/StakeCard.tsx` dark + `app/trade/page.tsx` (Chart+Buy/Sell) + `app/network/page.tsx` (10 Levels) + `app/settings/page.tsx` + `tsconfig` typeRoots fix — `npm run build` 7 routes ผ่าน — Screenshots 12 ภาพ `DATA/mgt-newui-screenshots/` (desktop+mobile) |
| 2026-08-29 | เพิ่ม Login + Mobile Shell | `app/login/page.tsx` Dark Luxury ทอง-ดำ (email/user+pass, TH/MY/ID/KH/VN/LA switch, ปุ่มทอง-ชมพู gradient #F3BA2F→#e8a0c8, สมัคร/ลืมรหัส) + `components/LanguageSwitcher.tsx` (6 ภาษา) + `app/layout.tsx` Mobile Shell (`app-shell-outer` bg #06080a + `app-shell` max 430px กึ่งกลาง desktop/เต็มจอบน mobile, sticky BottomNav) + `app/globals.css` shell styles + `components/Navbar.tsx`/`BottomNav.tsx` hide ที่ /login — `npm run build` 11 routes ผ่าน |

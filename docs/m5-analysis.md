# M5 — วิเคราะห์ระบบ + สถาปัตยกรรม dApp

> อัปเดต: 2026-08-27 · วิเคราะห์จากภาพ Data ทั้ง 17 ไฟล์

---

## 1. สรุปภาพรวมระบบ M5

**M5** คือระบบสร้างรายได้ออนไลน์แบบ **Matrix 1:2 Binary Tree + Rank-based MLM** บน **Binance Smart Chain (BSC)** ใช้ **USDT (BEP-20)** เป็นสกุลเงินหลัก

| รายการ | รายละเอียด |
|---|---|
| **ชื่อระบบ** | M5 |
| **ประเภท** | Matrix MLM + Rank-based Referral + Auto-Run |
| **Blockchain** | BNB Smart Chain (BSC) — EVM-compatible |
| **สกุลเงิน** | USDT (BEP-20) |
| **โครงสร้าง Tree** | Binary Tree 1:2 (ลูก 2 ตำแหน่งต่อ Node) |
| **จำนวน Rank** | 10 Ranks |
| **ราคาเข้า Node** | 10 USDT ต่อ Node (เท่ากันทุก Rank) |
| **Return** | 100% (ได้ 10 USDT คืนเมื่อเติมครบ 2 ตำแหน่ง) |

---

## 2. โครงสร้าง Rank System (10 Ranks)

### 2.1 ตาราง Rank ทั้งหมด

| Rank | จำนวน USDT ที่ต้องเติม | จำนวน Downline ที่ต้องชวน | ผลลัพธ์เมื่อเติมครบ |
|------|------------------------|---------------------------|---------------------|
| **R1** | 10 USDT | 2 คน | ได้ 10$ คืน (100%) + เข้า Rank 2 |
| **R2** | 20 USDT | 4 คน | ได้ 20$ คืน + เข้า Rank 3 |
| **R3** | 40 USDT | 6 คน | ได้ 40$ คืน + เข้า Rank 4 |
| **R4** | 80 USDT | 8 คน | ได้ 80$ คืน + เข้า Rank 5 |
| **R5** | 160 USDT | 10 คน | ได้ 160$ คืน + Reborn Node 1 |
| **R6** | 320 USDT | ผ่าน Rank 5 แล้ว | ได้ 320$ คืน + สร้าง Node 6 |
| **R7** | 640 USDT | ผ่าน Rank 6 แล้ว | ได้ 640$ คืน + สร้าง Node 7 |
| **R8** | 1,280 USDT | ผ่าน Rank 7 แล้ว | ได้ 1,280$ คืน + สร้าง Node 8 |
| **R9** | 2,560 USDT | ผ่าน Rank 8 แล้ว | ได้ 2,560$ คืน + สร้าง Node 9 |
| **R10** | 5,120 USDT | ผ่าน Rank 9 แล้ว | ได้ 5,120$ คืน + สร้าง Node 10 + Reborn |

### 2.2 ลำดับการสมัคร Rank

```
Rank 1 → Rank 2 → Rank 3 → Rank 4 → Rank 5 → Rank 6 → Rank 7 → Rank 8 → Rank 9 → Rank 10
(บังคับตามลำดับ ห้ามข้าม)
```

---

## 3. โครงสร้าง Binary Tree (Matrix 1:2)

### 3.1 หลักการ

- ทุก Node มี **ลูก 2 ตำแหน่ง**: ซ้าย (Left) และ ขวา (Right)
- ผู้สมัครใหม่จะถูกจัดลงตำแหน่งว่างที่ "ลึกที่สุด ซ้ายก่อน" (spillover)
- ราคาเข้าทุก Node = **10 USDT**

### 3.2 ตัวอย่าง Flow (Rank 1)

```
         Node (10$) ← คุณ
        /          \
   Left (10$)   Right (10$)    ← Downline 2 คน
       ↓
   เติมครบ 2 ตำแหน่ง
       ↓
   ได้ 10$ คืน (100%)
   สร้าง Node ใหม่ → Rank 2
```

### 3.3 การคำนวณ Revenue ต่อ Rank

| Rank | Node ที่สร้างได้/Cycle | Revenue ต่อ Cycle |
|------|----------------------|-------------------|
| R1 | 1 Node | 10 USDT |
| R2 | 2 Node | 20 USDT |
| R3 | 4 Node | 40 USDT |
| R4 | 8 Node | 80 USDT |
| R5 | 16 Node | 160 USDT |
| R6 | 32 Node | 320 USDT |
| R7 | 64 Node | 640 USDT |
| R8 | 128 Node | 1,280 USDT |
| R9 | 256 Node | 2,560 USDT |
| R10 | 512 Node | 5,120 USDT |
| **รวม 1 Cycle** | **36 Node** | **9,920 USDT** |

---

## 4. ระบบ Node & Cycle

### 4.1 Cycle คืออะไร?

**1 Cycle** = สร้าง Rank 1 ถึง Rank 10 ครบ 10 รอบ

### 4.2 Node ที่สร้างได้ใน 1 Cycle

เมื่อสร้างครบทุก Rank ใน 1 Cycle → ระบบจะสร้าง **36 Node ใหม่** ให้เข้าไปอยู่ใน Matrix ของ Downline

### 4.3 Community Auto-Run

- เมื่อ Downline ทุกคนถึง Rank 10 → ระบบ Auto-run
- **เป้าหมาย:** รายได้ขั้นต่ำ **10 ล้านบาท/เดือน** (ตาม claim ของระบบ)
- ผลรวม Cycle ละ 9,920 USDT (≈ 320,000 บาท)

---

## 5. Reborn System

### 5.1 เมื่อไหร่ต้อง Reborn?

- เมื่อผู้ใช้ถึง **Rank 10** แล้ว → ระบบจะ Reborn กลับไป Rank 1 โดยอัตโนมัติ
- ทุกครั้งที่ Reborn → จะสร้าง **Node ใหม่** เข้าไปใน Downline ของตัวเอง

### 5.2 Reborn Flow

```
Rank 10 เติมครบ
    ↓
ได้ 5,120$ คืน
    ↓
Reborn → สร้าง Node ใหม่ที่ Rank 1 (10$)
    ↓
Node ใหม่จะถูกวางใน Matrix ของ Downline ที่ต่ำกว่า
    ↓
เริ่ม Cycle ใหม่
```

### 5.3 การคำนวณ Reborn

- Rank 5 Reborn: ได้ 160$ คืน + สร้าง Node 1 ใหม่
- Rank 10 Reborn: ได้ 5,120$ คืน + สร้าง Node 10 ใหม่

---

## 6. Smart Contract Architecture

### 6.1 โครงสร้าง Contracts

```
contracts/
├── interfaces/
│   ├── IM5.sol          # Interface หลัก
│   └── IERC20.sol            # ERC-20 (USDT)
├── libraries/
│   └── RankLib.sol           # Rank calculation helpers
├── M5.sol               # 🔥 Main Contract (Matrix + Rank + Reborn)
├── M5Factory.sol        # Factory สร้าง instances ใหม่
└── M5Treasury.sol       # Treasury จัดการ fee + reward
```

### 6.2 Data Structures

```solidity
// ===== Node Structure =====
struct Node {
    uint256 id;           // Node unique ID
    uint256 ownerId;      // User ID ของเจ้าของ
    uint8 rank;           // Rank 1-10
    uint256 leftChildId;  // ลูกซ้าย (0 = ว่าง)
    uint256 rightChildId; // ลูกขวา (0 = ว่าง)
    uint256 parentId;     // แม่
    bool isActive;        // สถานะ
    uint256 createdAt;    // เวลาสร้าง
}

// ===== User Structure =====
struct User {
    address wallet;        // Wallet address
    uint256 nodeId;        // Node ปัจจุบัน (Current active node)
    uint8 currentRank;     // Rank ปัจจุบัน (1-10)
    uint256 totalNodes;    // จำนวน Node ที่สร้างได้ทั้งหมด
    uint256 totalEarned;   // รายได้สะสม (USDT)
    uint256 sponsorId;     // ผู้แนะนำ (Referrer)
    bool isRegistered;     // สถานะสมัครแล้ว
}

// ===== Rank Configuration =====
struct RankConfig {
    uint8 rank;            // 1-10
    uint256 price;         // ราคาเข้า Node (USDT)
    uint256 requiredDown;  // จำนวน Downline ที่ต้องชวน
    uint256 reward;        // Reward เมื่อเติมครบ (USDT)
}
```

### 6.3 Core Functions

```solidity
// ===== Registration =====
function register(address _referrer) external payable;        // สมัคร + จ่าย 10 USDT
function registerWithAddress(address _user, address _referrer) external; // Admin register

// ===== Matrix Operations =====
function fillLeft(uint256 _nodeId) external payable;          // เติมตำแหน่งซ้าย
function fillRight(uint256 _nodeId) external payable;         // เติมตำแหน่งขวา
function spillover(uint256 _nodeId, address _newUser) internal; // Auto-assign

// ===== Rank Management =====
function completeRank(uint256 _nodeId) internal;              // เติมครบ → upgrade rank
function upgradeRank(uint256 _nodeId) internal;               // เลื่อน Rank ถัดไป

// ===== Reborn =====
function reborn(uint256 _nodeId) external;                    // Reborn หลัง Rank 10
function createRebornNode(uint256 _userId) internal;          // สร้าง Node ใหม่

// ===== Payment =====
function withdrawRewards() external;                          // ถอนรายได้
function claimRewards(uint256 _nodeId) external;              // รับ reward

// ===== View Functions =====
function getNode(uint256 _nodeId) external view returns (Node memory);
function getUser(address _wallet) external view returns (User memory);
function getRankConfig(uint8 _rank) external view returns (RankConfig memory);
function getUserTree(address _wallet) external view returns (Node[] memory);
function getAvailableSpots(uint256 _nodeId) external view returns (bool left, bool right);
```

### 6.4 Events

```solidity
event UserRegistered(address indexed wallet, address indexed referrer, uint256 nodeId);
event NodeFilled(uint256 indexed nodeId, address indexed newUser, bool isLeft);
event RankUpgraded(uint256 indexed nodeId, uint8 newRank);
event RewardClaimed(uint256 indexed nodeId, uint256 amount);
event RebornTriggered(uint256 indexed oldNodeId, uint256 newNodeId);
event CycleCompleted(uint256 indexed userId, uint256 totalEarned);
```

---

## 7. Payment Flow (On-chain)

### 7.1 สมัครสมาชิกใหม่ (Register)

```
User สมัคร + ส่ง 10 USDT
  → Register(referrer)
  → สร้าง Node ใหม่ (Rank 1)
  → วางใน Matrix ของ Referrer (spillover)
  → Emit UserRegistered
```

### 7.2 เติมตำแหน่ง (Fill Node)

```
User เติม 10 USDT เข้า Node ปัจจุบัน
  → FillLeft() หรือ FillRight()
  → ถ้าครบ 2 ตำแหน่ง → CompleteRank()
  → ได้ 10$ คืน (transfer USDT)
  → UpgradeRank() → สร้าง Node ใหม่ใน Rank ถัดไป
  → Emit RankUpgraded
```

### 7.3 Reborn

```
User ถึง Rank 10 + เติมครบ
  → Reborn()
  → ได้ 5,120$ คืน
  → สร้าง Node ใหม่ (Rank 1) + วางใน Matrix ของ Downline
  → Emit RebornTriggered
```

---

## 8. Security Considerations

| ภัยคุกคาม | วิธีป้องกัน |
|---|---|
| Reentrancy | OpenZeppelin ReentrancyGuard ทุก function ที่ transfer USDT |
| Flash Loan Attack | ไม่ใช้ price oracle — ใช้ fixed price 10 USDT ตายตัว |
| Double-spend | Nonce + ตรวจสอบสถานะ Node ก่อนทำรายการ |
| Front-running | ใช้ commit-reveal สำหรับ critical operations |
| Integer Overflow | Solidity 0.8+ built-in |
| Access Control | ใช้ Ownable + Role-based (Admin/Operator/User) |
| USDT Approval | ใช้ SafeERC20 ของ OpenZeppelin (USDT ไม่ approve อัตโนมัติ) |

---

## 9. Frontend dApp Architecture

### 9.1 Pages

| Route | หน้าที่ |
|---|---|
| `/` | Landing page — อธิบายระบบ M5 |
| `/register` | สมัครสมาชิกใหม่ (เชื่อม wallet + referrer code) |
| `/dashboard` | Dashboard ของผู้ใช้ — แสดง Rank ปัจจุบัน, Node, Revenue |
| `/matrix` | แสดง Matrix Tree แบบ visual (interactive) |
| `/rank` | แสดง Rank Progress (1-10) + ปุ่มเติมเงิน |
| `/rewards` | แสดงรายได้ + ประวัติ withdraw |
| `/referral` | แสดง referral link + downline tree |
| `/admin` | Admin panel — จัดการผู้ใช้ + ดูสถิติ |

### 9.2 Key Components

| Component | หน้าที่ |
|---|---|
| `ConnectWallet.tsx` | เชื่อมต่อ MetaMask / WalletConnect |
| `MatrixTree.tsx` | แสดง Binary Tree แบบ visual (d3.js หรือ react-tree-graph) |
| `RankProgress.tsx` | แสดง Progress Bar 1-10 Ranks |
| `NodeCard.tsx` | แสดงข้อมูล Node แต่ละตัว |
| `RewardPanel.tsx` | แสดงรายได้ + ปุ่ม withdraw |
| `ReferralLink.tsx` | แสดง + copy referral link |
| `TransactionStatus.tsx` | ติดตามสถานะ transaction |

### 9.3 UI Design Reference (จาก Screenshot จริง)

> **ไฟล์อ้างอิง:** `Data/Screenshot_1.png` (หน้าสมัคร) + `Data/Screenshot_2.png` (หน้าหลัก)

#### Screenshot 1 — หน้าสมัคร (Register Page)

| องค์ประกอบ | รายละเอียด |
|---|---|
| **โลโก้** | โลโก้ M5 (เดิม Turbo10) ตรงกลางด้านบน |
| **หัวข้อ** | "เข้าร่วมระบบของคุณ — ไม่ต้องมีคนกลาง ไม่เสีย gas" |
| **ช่องกรอก** | "รหัสผู้ชวนreferrer (ถ้ามี)" — ตัวอย่าง: `A7K2QP9X` |
| **ข้อความ** | "ใช้รหัสจากลิงก์แนะนำเพื่อรับสิทธิ์พิเศษ" |
| **ปุ่ม** | "เข้าร่วมเลย" (สีฟ้า) |
| **Footer** | "การเข้าร่วมถือว่าคุณยอมรับข้อตกลงและเงื่อนไข..." |
| **Theme** | พื้นหลังฟ้า-ขาว, สะอาด, มินิมอล |

#### Screenshot 2 — หน้าหลัก (Dashboard)

| องค์ประกอบ | รายละเอียด |
|---|---|
| **Top Nav** | "หน้าหลัก" + dropdown ภาษา "TH" + ปุ่ม "เข้าสู่ระบบ" |
| **Main Content** | ปุ่ม "เชื่อมต่อกระเป๋าเพื่อเริ่มใช้งาน" (สีฟ้า) |
| **Bottom Nav** | 5 tabs: หน้าหลัก 🏠 / อันดับ 📊 / + ➕ / แนะนำ 👥 / ภารกิจ 📋 |
| **Language** | รองรับ TH (ภาษาไทย) |
| **Theme** | สีฟ้า-ขาว, mobile-first, clean design |
| **Layout** | Bottom navigation bar (เหมือน mobile app) |

---

## 10. Deployment Plan

### Phase 1: Smart Contract (Week 1-2)
- [ ] เขียน M5.sol — Core Matrix Logic
- [ ] เขียน RankLib.sol — Rank calculation helpers
- [ ] เขียน test ครอบคลุมทุก scenario
- [ ] Deploy บน Local Hardhat
- [ ] Gas optimization

### Phase 2: Frontend dApp (Week 3-4)
- [ ] Setup Next.js + wagmi + RainbowKit
- [ ] เชื่อมต่อ Smart Contract
- [ ] สร้าง Dashboard + Matrix Tree UI
- [ ] สร้าง Registration flow

### Phase 3: Testnet (Week 5)
- [ ] Deploy บน BSC Testnet
- [ ] E2E testing
- [ ] Security audit (manual)

### Phase 4: Mainnet (Week 6)
- [ ] Deploy บน BSC Mainnet
- [ ] Verify บน BSCScan
- [ ] Launch!

---

## 11. USDT Token Considerations

| รายการ | รายละเอียด |
|---|---|
| **Token** | USDT (Tether USD) |
| **Network** | BNB Smart Chain (BEP-20) |
| **Contract Address** | `0x55d398326f99059fF775485246999027B3197955` (BSC USDT) |
| **Decimals** | 18 |
| **Approve Pattern** | ใช้ `SafeERC20.safeIncreaseAllowance()` หรือ `safeApprove()` |
| **Transfer Pattern** | `SafeERC20.safeTransferFrom()` สำหรับรับ, `safeTransfer()` สำหรับส่ง |

---

## 12. Key Formulas

### 12.1 Rank Price (เท่ากันทุก Rank)
```
RankPrice = 10 USDT (ตายตัว)
```

### 12.2 Reward per Complete Rank
```
Reward = RankPrice × 2 = 20 USDT
Wait... จากภาพ: Reward = 100% ของราคาเข้า
Reward(R1) = 10 USDT (ได้คืนเท่ากับที่จ่าย)
```

### 12.3 Revenue per Cycle
```
CycleRevenue = SUM(Reward[1..10])
            = 10 + 20 + 40 + 80 + 160 + 320 + 640 + 1280 + 2560 + 5120
            = 9,920 USDT
```

### 12.4 Total Nodes per Cycle
```
TotalNodes = 36 nodes (1+2+4+8+16 สำหรับ R1-R5, แล้ว R6-R10 สร้างจาก downline)
```

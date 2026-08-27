# AGENTS.md — กฎสำหรับ AI Agent (opencode)

กฎเหล่านี้ใช้สำหรับทุกงานในโปรเจกต์ **Web3 / dApp Development**

> **AI Agent ใหม่?** อ่าน `SYSTEM.md` ก่อน — โครงสร้างระบบ + เทคโนโลยีที่ใช้

---

## งานที่ต้องตรวจสอบก่อนเสมอ

1. **Smart Contract Security** — ห้ามเขียน contract ใหม่เองถ้ามี OpenZeppelin รองรับอยู่แล้ว (ReentrancyGuard, Ownable, AccessControl)
2. **Gas Optimization** — ทุก function ต้องเช็ค gas usage, ห้าม loop ไม่มีจุดจบ
3. **Integer Overflow** — Solidity 0.8+ มี built-in แต่ต้องเช็ค unchecked blocks
4. **Build ต้องผ่านเสมอ** — ก่อน commit ต้อง `npx hardhat compile` + `npx hardhat test`
5. **บันทึกการเปลี่ยนแปลงทุกครั้ง** — เพิ่ม entry ใน `PROGRESS.md` ทุกครั้งที่แก้/เพิ่มโค้ด
6. **ห้าม hardcode Private Key** — ใช้ environment variables เท่านั้น
7. **ห้าม deploy บน mainnet โดยไม่มี testnet test** — ต้อง test บน Sepolia/Amoy ก่อนเสมอ
8. **Security Audit ก่อน mainnet** — ต้องมีอย่างน้อย manual review ก่อน deploy จริง
9. **Contract Verification** — ทุกครั้งที่ deploy ต้อง verify บน Etherscan
10. **ABI Sync** — ทุกครั้งที่แก้ contract ต้อง copy ABI ไป `web/src/config/abis/`

---

## โครงสร้างโค้ด

```
contracts/              # Solidity Smart Contracts
├── interfaces/         # Interface definitions
├── libraries/          # Reusable libraries
├── Token.sol          # ERC-20
├── NFT.sol            # ERC-721
├── Marketplace.sol    # NFT Marketplace
└── Staking.sol        # Staking + Rewards

scripts/                # Hardhat Deployment
└── deploy.ts          # Deploy + verify

test/                   # Contract Tests
└── *.test.ts          # Unit tests (must pass 100%)

web/                    # Frontend (Next.js + wagmi)
├── src/app/           # App Router pages
├── src/components/    # React components
├── src/hooks/         # Custom hooks (useWeb3, useContract)
├── src/lib/           # Utilities (chains, wagmi config)
├── src/config/        # ABIs + deployed addresses
└── src/styles/        # Tailwind CSS
```

---

## คำสั่งที่ใช้บ่อย

```bash
# Smart Contract
npx hardhat compile                    # compile สัญญา
npx hardhat test                       # รัน tests
npx hardhat run scripts/deploy.ts --network sepolia  # deploy testnet
npx hardhat verify --network sepolia <ADDR>           # verify บน Etherscan

# Frontend
cd web && npm run dev                  # dev server :3000
cd web && npm run build                # production build

# Both
npm run build                          # root build (contracts + web)
```

---

## Smart Contract Rules

### 1. ห้ามเขียน contract ใหม่ถ้ามี OpenZeppelin

```solidity
// ✅ ถูก — ใช้ OpenZeppelin
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

// ❌ ผิด — เขียนเอง
bool private locked;
modifier noReentrant() { require(!locked); locked = true; ... }
```

### 2. ต้องมี Events ทุก state change

```solidity
// ✅ ถูก
event TokensStaked(address indexed user, uint256 amount);
function stake(uint256 amount) external {
    _stake(msg.sender, amount);
    emit TokensStaked(msg.sender, amount);
}

// ❌ ผิด — ไม่มี event
function stake(uint256 amount) external {
    _stake(msg.sender, amount);
}
```

### 3. ต้องมี NatSpec documentation

```solidity
/// @notice Stake tokens to earn rewards
/// @param amount Amount of tokens to stake
/// @dev Requires approval before calling
function stake(uint256 amount) external nonReentrant {
```

### 4. Gas Optimization Checklist

- [ ] `uint256` แทน `uint8/uint16/uint32` (เว้นว่าจำเป็น)
- [ ] `mapping` แทน `array` สำหรับ lookup
- [ ] `immutable` / `constant` สำหรับค่าที่ไม่เปลี่ยน
- [ ] `calldata` แทน `memory` สำหรับ read-only params
- [ ] ไม่มี loop ไม่มีจุดจบ (bounded loops เท่านั้น)

---

## Frontend Web3 Rules

### 1. ใช้ viem + wagmi (ห้ามใช้ ethers.js ตัวเก่า)

```typescript
// ✅ ถูก — viem + wagmi
import { useReadContract, useWriteContract } from 'wagmi';

// ❌ ผิด — ethers.js v5
import { ethers } from 'ethers';
```

### 2. RainbowKit สำหรับ Wallet Connection

```tsx
// ✅ ถูก
import { ConnectButton } from '@rainbow-me/rainbowkit';

export default function Home() {
  return <ConnectButton />;
}
```

### 3. ห้ามเก็บ Private Key ใน frontend

```typescript
// ❌ ผิด — ห้ามเด็ดขาด
const PRIVATE_KEY = "0x...";

// ✅ ถูก — ใช้ wallet provider
const { address } = useAccount(); // จาก wagmi
```

---

## Deployment Rules

### Smart Contract Deployment

1. **Testnet ก่อนเสมอ** — ห้าม deploy mainnet โดยไม่ผ่าน testnet
2. **Verify ทุกครั้ง** — `npx hardhat verify` หลัง deploy
3. **บันทึก address** — เก็บ deployed address ใน `web/src/config/addresses.ts`
4. **ABI sync** — copy ABI จาก `artifacts/` ไป `web/src/config/abis/`

### Frontend Deployment

1. **Build ต้องผ่าน** — `npm run build` ห้ามมี error
2. **Vercel auto-deploy** — push main → Vercel deploy อัตโนมัติ
3. **Environment Variables** — ตั้งใน Vercel Dashboard

---

## ปัญหาที่รู้จัก

| # | ปัญหา | สาเหตุ | วิธีแก้ |
|---|---|---|---|
| 1 | Transaction fails (gas) | Gas limit ต่ำเกินไป | เช็ค gas estimation ก่อน send |
| 2 | Wrong network error | Wallet เชื่อมต่อ chain ผิด | ใช้ wagmi useSwitchChain() |
| 3 | Contract not found | Address ผิดหรือ chain ผิด | ตรวจ `addresses.ts` + chain ID |
| 4 | ABI mismatch | Contract แก้แล้วไม่ sync ABI | re-compile + copy ABI ใหม่ |

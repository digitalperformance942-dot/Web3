# Web3 / dApp Development Project

> โปรเจกต์สำหรับพัฒนา Decentralized Application (dApp) บน Blockchain

---

## ภาพรวมโปรเจกต์

แพลตฟอร์ม Web3 สำหรับสร้างและ deploy dApp รองรับหลายเครือข่าย (EVM Compatible + Solana)

| รายการ | รายละเอียด |
|---|---|
| **ประเภท** | Web3 / dApp Development Platform |
| **Smart Contracts** | Solidity (EVM) / Rust (Solana) |
| **Frontend** | React 18 + Next.js 14 + TypeScript |
| **Web3 Library** | viem + wagmi + RainbowKit |
| **Contract Dev** | Hardhat + OpenZeppelin |
| **Test Network** | Sepolia (Ethereum) / Amoy (Polygon) |
| **Main Network** | Ethereum / Polygon / BNB Chain |

---

## โครงสร้างโปรเจกต์

```
02-Web3/
├── contracts/                  # Smart Contracts
│   ├── Token.sol              # ERC-20 Token
│   ├── NFT.sol                # ERC-721 NFT
│   ├── Marketplace.sol        # NFT Marketplace
│   └── Staking.sol            # Staking Contract
├── scripts/                    # Deploy Scripts
│   └── deploy.ts              # Hardhat deploy script
├── test/                       # Contract Tests
│   └── Token.test.ts          # Contract unit tests
├── web/                        # Frontend dApp
│   ├── src/
│   │   ├── app/               # Next.js App Router
│   │   ├── components/        # React Components
│   │   ├── hooks/             # Custom Hooks (useWeb3)
│   │   ├── lib/               # Utilities (chains, contracts)
│   │   ├── config/            # Contract ABIs + addresses
│   │   └── styles/            # Tailwind CSS
│   ├── public/                # Static Assets
│   ├── next.config.js
│   ├── tailwind.config.js
│   └── package.json
├── docs/                       # เอกสาร
│   ├── architecture.md        # สถาปัตยกรรมระบบ
│   └── smart-contract-spec.md # สัญญาอัจฉริยะ
├── hardhat.config.ts           # Hardhat Configuration
├── package.json                # Root Dependencies
├── .gitignore
├── SYSTEM.md                   # โครงสร้างระบบทั้งหมด
├── AGENTS.md                   # กฎสำหรับ AI Agent
├── PROGRESS.md                 # บันทึกการเปลี่ยนแปลง
└── M6-web3-dapp-roadmap.md     # Roadmap แผนงาน
```

---

## เริ่มต้นใช้งาน

### 1. Smart Contracts (Hardhat)

```bash
# ติดตั้ง dependencies
npm install

# compile สัญญา
npx hardhat compile

# รัน tests
npx hardhat test

# deploy บน testnet (Sepolia)
npx hardhat run scripts/deploy.ts --network sepolia
```

### 2. Frontend dApp (Next.js)

```bash
cd web
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
```

---

## เครือข่ายที่รองรับ

| เครือข่าย | Chain ID | RPC URL | Faucet |
|---|---|---|---|
| Ethereum Sepolia | 11155111 | `https://rpc.sepolia.org` | sepoliafaucet.com |
| Polygon Amoy | 80002 | `https://rpc-amoy.polygon.technology` | faucet.polygon.technology |
| BNB Testnet | 97 | `https://data-seed-prebsc-1-s1.binance.org:8545` | bnbchain.org/faucet-smart |
| Local (Hardhat) | 31337 | `http://127.0.0.1:8545` | อัตโนมัติ |

---

## ข้อบังคับ

1. **Smart Contract ต้องมี Test** — ทุก contract ต้องผ่าน test ก่อน deploy mainnet
2. **Security Audit** — ต้อง audit ก่อน deploy จริง (ห้าม deploy ตรง ๆ)
3. **Gas Optimization** — ต้องเช็ค gas usage ทุกครั้ง
4. **ใช้ OpenZeppelin** — ห้ามเขียน Reentrancy/Pausable/Ownable ใหม่เอง
5. **บันทึกงานใน PROGRESS.md** — ทุกครั้งที่แก้/เพิ่มโค้ด

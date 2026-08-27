# สถาปัตยกรรมระบบ Web3 / dApp

---

## 1. ภาพรวม Architecture

```
┌─────────────────────────────────────────────────────┐
│                   Frontend (Next.js)                 │
│  ┌───────────┐  ┌──────────┐  ┌──────────────────┐ │
│  │ RainbowKit│  │  wagmi   │  │  TanStack Query  │ │
│  │ (Wallet)  │  │ (Hooks)  │  │  (State Cache)   │ │
│  └─────┬─────┘  └────┬─────┘  └────────┬─────────┘ │
│        └──────────────┼────────────────┘            │
└───────────────────────┼─────────────────────────────┘
                        │
              ┌─────────v──────────┐
              │   Wallet Provider  │
              │ (MetaMask/WC/CB)   │
              └─────────┬──────────┘
                        │
              ┌─────────v──────────┐
              │     Blockchain     │
              │  (Ethereum/Polygon)│
              │                    │
              │  ┌──────────────┐  │
              │  │ Smart Contract│  │
              │  │ (Solidity)    │  │
              │  └──────────────┘  │
              └────────────────────┘
```

---

## 2. Tech Stack

| Layer | Technology | หน้าที่ |
|---|---|---|
| **UI Framework** | Next.js 14 (App Router) | SSR/SSG, routing, API routes |
| **Styling** | Tailwind CSS | Utility-first CSS |
| **Web3 SDK** | viem | Low-level Ethereum interaction |
| **React Hooks** | wagmi | React hooks for Ethereum |
| **Wallet UI** | RainbowKit | Wallet connection modal |
| **State Cache** | TanStack Query | Server state management |
| **Smart Contract** | Solidity 0.8.x | On-chain logic |
| **Dev Framework** | Hardhat | Compile, test, deploy |
| **Contract Lib** | OpenZeppelin | Audited contract patterns |

---

## 3. Data Flow

### 3.1 Read Flow (Blockchain → Frontend)

```
wagmi useReadContract()
  → viem publicClient.readContract()
    → JSON-RPC call to blockchain node
      → Smart contract view/pure function
        → Return data
          → TanStack Query cache
            → React component re-render
```

### 3.2 Write Flow (Frontend → Blockchain)

```
User action (e.g., "Stake Tokens")
  → wagmi useWriteContract()
    → Wallet provider (MetaMask) prompts user
      → User confirms transaction
        → Transaction sent to blockchain
          → Waiting for confirmation
            → Event emitted (TokensStaked)
              → Frontend updates via event listener
```

---

## 4. Contract Interaction Pattern

### 4.1 Read Operations (Free — No Gas)

```typescript
// ใช้ wagmi hook
const { data } = useReadContract({
  address: TOKEN_ADDRESS,
  abi: TOKEN_ABI,
  functionName: 'balanceOf',
  args: [userAddress],
});
```

### 4.2 Write Operations (Costs Gas)

```typescript
// ใช้ wagmi hook
const { writeContract } = useWriteContract();

const handleStake = () => {
  writeContract({
    address: STAKING_ADDRESS,
    abi: STAKING_ABI,
    functionName: 'stake',
    args: [parseEther('100')],
  });
};
```

### 4.3 Event Listening

```typescript
// ใช้ viem publicClient
const unwatch = publicClient.watchContractEvent({
  address: STAKING_ADDRESS,
  abi: STAKING_ABI,
  eventName: 'TokensStaked',
  onLogs(logs) {
    console.log('Staked:', logs);
  },
});
```

---

## 5. Security Architecture

### 5.1 Smart Contract Layer

| ภัยคุกคาม | วิธีป้องกัน |
|---|---|
| Reentrancy | OpenZeppelin ReentrancyGuard |
| Flash Loan | Oracle + TWAP |
| Access Control | Ownable / AccessControl |
| Integer Overflow | Solidity 0.8+ built-in |

### 5.2 Frontend Layer

| ภัยคุกคาม | วิธีป้องกัน |
|---|---|
| Private Key Leak | ห้ามเก็บใน frontend — ใช้ wallet provider |
| RPC Injection | ใช้ trusted RPC endpoints |
| Phishing | Verify contract addresses ทุกครั้ง |
| Front-running | Commit-reveal หรือ MEV protection |

---

## 6. Multi-Chain Support

| Chain | Chain ID | สถานะ |
|---|---|---|
| Ethereum Mainnet | 1 | Production |
| Polygon | 137 | Production |
| BNB Chain | 56 | Production |
| Sepolia (Testnet) | 11155111 | Development |
| Amoy (Testnet) | 80002 | Development |
| Local (Hardhat) | 31337 | Development |

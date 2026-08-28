# MGT Backend — Express + MongoDB + Blockchain Listener

แยกจาก M5Matrix โดยสิ้นเชิง

## Setup
```bash
cd backend
npm install
cp .env.example .env
# แก้ MONGODB_URI, RPC_URL, MGT_STAKING_ADDRESS
npm run dev      # API :4000
npm run listener # ดึง Events ลง MongoDB (รันแยก terminal)
```

## API
| Method | Path | Description |
|---|---|---|
| GET | /health | health check |
| GET | /api/stakes?wallet=0x...&status=ACTIVE | list stakes |
| GET | /api/stakes/user/:wallet | user stakes + profile |
| GET | /api/stakes/:stakeId | stake by id |
| GET | /api/stats/overview | ภาพรวม offChain+onChain |
| GET | /api/stats/apy | APY ปัจจุบัน |

## Models
- `StakeLog` — ทุก Event (Staked/Unstaked) + txHash, blockNumber
- `User` — wallet, totalStaked, stakeCount

## Listener
`src/services/blockchainListener.js` — backfill + live subscribe ผ่าน ethers v6
ต้องตั้ง `MGT_STAKING_ADDRESS` + `RPC_URL` + `MONGODB_URI` ก่อนรัน

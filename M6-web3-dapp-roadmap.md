# M6 — Web3 / dApp Development Roadmap

> สรุป Roadmap สำหรับการสร้าง Web3 หรือ Decentralized Application (dApp) ให้อยู่ในรูปแบบที่กระชับ อ่านง่าย และพร้อมนำไปใช้งาน

---

## 1. วางแผนแนวคิดและเลือกบล็อกเชน (Planning & Blockchain Selection)

- **กำหนดประเภท dApp:** เช่น DeFi, GameFi หรือ NFT Marketplace
- **เลือกเครือข่าย:**
  - **Ethereum:** ความปลอดภัยสูง แต่ค่าธรรมเนียมแพง
  - **Polygon / BNB / Arbitrum:** ค่าธรรมเนียมถูก ทำงานเร็ว (EVM compatible)
  - **Solana:** เด่นเรื่องความเร็วและต้นทุนต่ำ (ใช้ภาษา Rust)

## 2. พัฒนาสมาร์ทคอนแทรค - Backend (Smart Contract)

- **เลือกภาษา:** Solidity (สำหรับสาย EVM) หรือ Rust (สำหรับ Solana)
- **เครื่องมือที่ใช้:** Remix IDE, Hardhat, หรือ Foundry
- **หน้าที่:** เขียนกฎและระบบหลังบ้านทั้งหมดที่จะทำงานบนบล็อกเชนโดยอัตโนมัติ

## 3. เชื่อมต่อระบบหน้าบ้าน - Frontend & Web3 Integration

- **สร้างหน้าเว็บ:** ใช้ React.js, Next.js หรือ Vue.js
- **เชื่อมต่อบล็อกเชน:** ใช้ Ethers.js, Viem หรือ Web3.js
- **ระบบกระเป๋าเงิน (Wallet):** ใช้ RainbowKit หรือ Web3Modal เชื่อมต่อกับ MetaMask, Phantom และ WalletConnect

## 4. ทดสอบระบบและขึ้นสู่ระบบจริง (Testing & Deployment)

- **ทดสอบบน Testnet:** เช่น Sepolia หรือ Amoy โดยใช้เหรียญจำลองฟรี
- **Security Audit:** ตรวจสอบความปลอดภัยของโค้ดเพื่อป้องกันช่องโหว่ (สำคัญมากเพราะแก้ไขยากหลัง Deploy)
- **Deployment:** นำขึ้น Mainnet พร้อมใช้งานจริง

---

## หัวข้อที่สามารถเจาะลึกต่อได้

- แนะนำเครื่องมือฟรีและคอร์สเรียนสำหรับมือใหม่
- ดูตัวอย่างโค้ด Smart Contract (Solidity) แบบง่าย
- วิธีการเชื่อมต่อหน้าเว็บเข้ากับ MetaMask Wallet

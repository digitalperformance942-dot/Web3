import { ethers } from "hardhat";

async function main() {
  console.log("Deploying M5 Matrix...");

  // ได้ deployer address
  const [deployer] = await ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  // ===== STEP 1: Deploy Mock USDT (สำหรับ testnet) =====
  // สำหรับ mainnet ให้ใช้ USDT จริง: 0x55d398326f99059fF775485246999027B3197955
  const MockERC20Factory = await ethers.getContractFactory("MockERC20");
  const usdt = await MockERC20Factory.deploy("Mock USDT", "USDT");
  await usdt.waitForDeployment();
  const usdtAddress = await usdt.getAddress();
  console.log("Mock USDT deployed to:", usdtAddress);

  // ===== STEP 2: Deploy M5Matrix =====
  const M5Factory = await ethers.getContractFactory("M5Matrix");
  const m5 = await M5Factory.deploy(usdtAddress);
  await m5.waitForDeployment();
  const m5Address = await m5.getAddress();
  console.log("M5Matrix deployed to:", m5Address);

  // ===== STEP 3: Mint USDT ให้ test accounts =====
  const amount = ethers.parseEther("10000");
  const signers = await ethers.getSigners();
  for (let i = 1; i < Math.min(signers.length, 5); i++) {
    await usdt.mint(signers[i].address, amount);
    console.log(`Minted 10000 USDT to ${signers[i].address}`);
  }

  console.log("\nDeployment Complete!");
  console.log("==================");
  console.log("USDT:", usdtAddress);
  console.log("M5Matrix:", m5Address);
  console.log("==================");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

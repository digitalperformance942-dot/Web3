import { ethers } from "hardhat";

/**
 * Deploy MGT System — แยกจาก M5Matrix โดยสิ้นเชิง
 * - MGToken (MetaGold Token)
 * - MGTStaking (APY 12% + lock 30/90/120d)
 *
 * รัน: npx hardhat run scripts/deploy-mgt.ts --network bscTestnet
 */
async function main() {
  console.log("Deploying MGT System (MGToken + MGTStaking)...");

  const [deployer] = await ethers.getSigners();
  console.log("Deployer:", deployer.address);
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Balance:", ethers.formatEther(balance), "BNB");

  // STEP 1: Deploy MGToken
  const MGTokenFactory = await ethers.getContractFactory("MGToken");
  const mgt = await MGTokenFactory.deploy();
  await mgt.waitForDeployment();
  const mgtAddress = await mgt.getAddress();
  console.log("MGToken deployed to:", mgtAddress);

  // STEP 2: Deploy MGTStaking
  const StakingFactory = await ethers.getContractFactory("MGTStaking");
  const staking = await StakingFactory.deploy(mgtAddress);
  await staking.waitForDeployment();
  const stakingAddress = await staking.getAddress();
  console.log("MGTStaking deployed to:", stakingAddress);
  console.log("  APY:", (await staking.apyBps()).toString(), "bps (12%)");
  console.log("  MGT:", await staking.mgt());

  // STEP 3: Fund rewards pool (optional — mint + transfer)
  // เติม 100k MGT เข้า staking สำหรับจ่ายดอก
  const fundAmount = ethers.parseEther("100000");
  const tx = await mgt.transfer(stakingAddress, fundAmount);
  await tx.wait();
  console.log(`Funded staking with ${ethers.formatEther(fundAmount)} MGT`);

  // STEP 4: Distribute MGT ให้ test accounts (local/testnet)
  const network = await ethers.provider.getNetwork();
  if (network.chainId === 31337n || network.chainId === 97n) {
    const signers = await ethers.getSigners();
    const amount = ethers.parseEther("10000");
    for (let i = 1; i < Math.min(signers.length, 5); i++) {
      const t = await mgt.transfer(signers[i].address, amount);
      await t.wait();
      console.log(`Minted 10000 MGT to ${signers[i].address}`);
    }
  }

  console.log("\n=== MGT Deployment Complete ===");
  console.log("MGToken:", mgtAddress);
  console.log("MGTStaking:", stakingAddress);
  console.log("================================");
  console.log("\nNext steps:");
  console.log("  1. Copy addresses to web/src/config/addresses.ts + backend/.env");
  console.log("  2. Copy ABIs from artifacts/contracts/MGToken.sol + MGTStaking.sol to web/src/config/abis/");
  console.log("  3. Verify: npx hardhat verify --network bscTestnet", mgtAddress);
  console.log("  4. Verify: npx hardhat verify --network bscTestnet", stakingAddress, mgtAddress);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

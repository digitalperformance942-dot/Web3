import { ethers } from "hardhat";

/**
 * M5 Matrix — Demo Script
 * จำลองสถานการณ์จริง: สมัคร → spillover → rank upgrade → withdraw
 */
async function main() {
  console.log("🚀 M5 Matrix Demo เริ่มต้น...\n");

  // ===== SETUP =====
  const [deployer, alice, bob, charlie, dave, eve] = await ethers.getSigners();
  console.log("Accounts:");
  console.log(`  Deployer: ${deployer.address}`);
  console.log(`  Alice:    ${alice.address}`);
  console.log(`  Bob:      ${bob.address}`);
  console.log(`  Charlie:  ${charlie.address}`);
  console.log(`  Dave:     ${dave.address}`);
  console.log(`  Eve:      ${eve.address}`);
  console.log("");

  // Deploy Mock USDT
  const MockERC20 = await ethers.getContractFactory("MockERC20");
  const usdt = await MockERC20.deploy("Mock USDT", "USDT");
  await usdt.waitForDeployment();
  console.log("✅ Mock USDT deployed:", await usdt.getAddress());

  // Deploy M5Matrix
  const M5Matrix = await ethers.getContractFactory("M5Matrix");
  const m5 = await M5Matrix.deploy(await usdt.getAddress());
  await m5.waitForDeployment();
  console.log("✅ M5Matrix deployed:", await m5.getAddress());
  console.log("");

  // Mint USDT ให้ทุกคน + contract (สำหรับ rewards)
  const amount = ethers.parseEther("10000");
  for (const signer of [alice, bob, charlie, dave, eve]) {
    await usdt.mint(signer.address, amount);
  }
  // Mint เพิ่มเข้า contract สำหรับจ่าย rewards
  await usdt.mint(await m5.getAddress(), ethers.parseEther("1000"));
  console.log("💰 Minted 10,000 USDT ให้ทุกคน + 1,000 USDT เข้า contract (สำหรับ rewards)");
  console.log("");

  // ===== STEP 1: ALICE สมัคร (ไม่มี referrer) =====
  console.log("=".repeat(60));
  console.log("📌 STEP 1: Alice สมัครสมาชิก (ไม่มี referrer)");
  console.log("=".repeat(60));

  await m5.connect(alice).register(ethers.ZeroAddress);
  const aliceData = await m5.getUser(1);
  console.log(`  ✅ Alice สมัครสำเร็จ!`);
  console.log(`  - User ID: 1`);
  console.log(`  - Rank: ${aliceData.currentRank}`);
  console.log(`  - Active Node: ${aliceData.activeNodeId}`);
  console.log("");

  // ===== STEP 2: BOB สมัครมี ALICE เป็น referrer → Spillover =====
  console.log("=".repeat(60));
  console.log("📌 STEP 2: Bob สมัคร (Alice เป็น referrer)");
  console.log("  → Spillover จะวาง Bob ใน Node 1 LEFT ของ Alice");
  console.log("=".repeat(60));

  await m5.connect(bob).register(alice.address);

  const node1AfterBob = await m5.getNode(1);
  const bobData = await m5.getUserByWallet(bob.address);
  console.log(`  ✅ Bob สมัครสำเร็จ!`);
  console.log(`  - Bob User ID: ${bobData.wallet === bob.address ? "2" : "?"}`);
  console.log(`  - Node 1 LEFT: ${node1AfterBob.leftChildId} (Bob's node)`);
  console.log(`  - Node 1 RIGHT: ${node1AfterBob.rightChildId} (ว่าง)`);
  console.log("");

  // ===== STEP 3: CHARLIE สมัครมี ALICE เป็น referrer → Spillover =====
  console.log("=".repeat(60));
  console.log("📌 STEP 3: Charlie สมัคร (Alice เป็น referrer)");
  console.log("  → Spillover จะวาง Charlie ใน Node 1 RIGHT ของ Alice");
  console.log("=".repeat(60));

  await m5.connect(charlie).register(alice.address);

  const node1AfterCharlie = await m5.getNode(1);
  const charlieData = await m5.getUserByWallet(charlie.address);
  console.log(`  ✅ Charlie สมัครสำเร็จ!`);
  console.log(`  - Charlie User ID: ${charlieData.wallet === charlie.address ? "3" : "?"}`);
  console.log(`  - Node 1 LEFT: ${node1AfterCharlie.leftChildId} (Bob)`);
  console.log(`  - Node 1 RIGHT: ${node1AfterCharlie.rightChildId} (Charlie)`);
  console.log("");

  // ===== STEP 4: Node 1 满了 → ALICE Rank Upgrade! =====
  console.log("=".repeat(60));
  console.log("📌 STEP 4: Node 1 满了 → Alice Rank Upgrade + Reward!");
  console.log("=".repeat(60));

  const aliceDataAfter = await m5.getUser(1);
  const alicePending = await m5.pendingRewards(1);
  console.log(`  🎉 Alice ได้รับ Reward!`);
  console.log(`  - Rank ปัจจุบัน: ${aliceDataAfter.currentRank} (เดิม=1)`);
  console.log(`  - Total Nodes: ${aliceDataAfter.totalNodes}`);
  console.log(`  - Pending Rewards: ${ethers.formatEther(alicePending)} USDT`);
  console.log(`  - Active Node ใหม่: ${aliceDataAfter.activeNodeId} (Rank 2)`);
  console.log("");

  // ===== STEP 5: DAVE สมัครมี ALICE เป็น referrer → Spillover =====
  console.log("=".repeat(60));
  console.log("📌 STEP 5: Dave สมัคร (Alice เป็น referrer)");
  console.log("  → Spillover จะวาง Dave ใน Node ใหม่ LEFT ของ Alice (Rank 2)");
  console.log("=".repeat(60));

  await m5.connect(dave).register(alice.address);

  const nodeNew = await m5.getNode(aliceDataAfter.activeNodeId);
  const daveData = await m5.getUserByWallet(dave.address);
  console.log(`  ✅ Dave สมัครสำเร็จ!`);
  console.log(`  - Dave User ID: ${daveData.wallet === dave.address ? "4" : "?"}`);
  console.log(`  - Node ${aliceDataAfter.activeNodeId} LEFT: ${nodeNew.leftChildId} (Dave)`);
  console.log(`  - Node ${aliceDataAfter.activeNodeId} RIGHT: ${nodeNew.rightChildId} (ว่าง)`);
  console.log("");

  // ===== STEP 6: EVE สมัครมี ALICE เป็น referrer → Spillover =====
  console.log("=".repeat(60));
  console.log("📌 STEP 6: Eve สมัคร (Alice เป็น referrer)");
  console.log("  → Spillover จะวาง Eve ใน Node ใหม่ RIGHT ของ Alice");
  console.log("=".repeat(60));

  await m5.connect(eve).register(alice.address);

  const nodeNewUpdated = await m5.getNode(aliceDataAfter.activeNodeId);
  const eveData = await m5.getUserByWallet(eve.address);
  console.log(`  ✅ Eve สมัครสำเร็จ!`);
  console.log(`  - Eve User ID: ${eveData.wallet === eve.address ? "5" : "?"}`);
  console.log(`  - Node ${aliceDataAfter.activeNodeId} LEFT: ${nodeNewUpdated.leftChildId} (Dave)`);
  console.log(`  - Node ${aliceDataAfter.activeNodeId} RIGHT: ${nodeNewUpdated.rightChildId} (Eve)`);
  console.log("");

  // ===== STEP 7: Node ใหม่ 满了 → ALICE Rank 3! =====
  console.log("=".repeat(60));
  console.log("📌 STEP 7: Node ใหม่ 满了 → Alice Rank 3!");
  console.log("=".repeat(60));

  const aliceDataFinal = await m5.getUser(1);
  const alicePendingFinal = await m5.pendingRewards(1);
  console.log(`  🎉 Alice ได้รับ Reward อีกครั้ง!`);
  console.log(`  - Rank ปัจจุบัน: ${aliceDataFinal.currentRank} (เดิม=2)`);
  console.log(`  - Total Nodes: ${aliceDataFinal.totalNodes}`);
  console.log(`  - Pending Rewards: ${ethers.formatEther(alicePendingFinal)} USDT`);
  console.log("");

  // ===== STEP 8: ALICE ถอนเงิน =====
  console.log("=".repeat(60));
  console.log("📌 STEP 8: Alice ถอนเงิน");
  console.log("=".repeat(60));

  const aliceBalanceBefore = await usdt.balanceOf(alice.address);
  await m5.connect(alice).withdraw();
  const aliceBalanceAfter = await usdt.balanceOf(alice.address);

  console.log(`  ✅ Alice ถอน ${ethers.formatEther(aliceBalanceAfter - aliceBalanceBefore)} USDT สำเร็จ!`);
  console.log(`  - Balance ก่อน: ${ethers.formatEther(aliceBalanceBefore)} USDT`);
  console.log(`  - Balance หลัง: ${ethers.formatEther(aliceBalanceAfter)} USDT`);
  console.log("");

  // ===== SUMMARY =====
  console.log("=".repeat(60));
  console.log("📊 สรุปผลทั้งหมด");
  console.log("=".repeat(60));
  console.log(`  Users: ${await m5.getUserCount()}`);
  console.log(`  Nodes: ${await m5.getNodeCount()}`);
  console.log(`  Contract Balance: ${ethers.formatEther(await m5.getBalance())} USDT`);
  console.log(`  Alice Rank: ${aliceDataFinal.currentRank}`);
  console.log(`  Alice Total Earned: ${ethers.formatEther(aliceDataFinal.totalEarned)} USDT`);
  console.log("");
  console.log("✅ Demo เสร็จสิ้น!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

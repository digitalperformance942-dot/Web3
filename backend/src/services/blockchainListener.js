/**
 * Blockchain Listener — ดึง Events จาก MGTStaking มาเก็บลง MongoDB
 * - Staked / Unstaked / APYUpdated / RewardsFunded
 * - รันแยกจาก server.js: npm run listener
 * - ใช้ ethers v6 + polling (ไม่ต้องใช้ WebSocket)
 */
require("dotenv").config();
const { ethers } = require("ethers");
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const StakeLog = require("../models/StakeLog");
const User = require("../models/User");

// Minimal ABI สำหรับ events ที่ต้องฟัง
const STAKING_ABI = [
  "event Staked(uint256 indexed stakeId, address indexed user, uint256 amount, uint8 lockPeriod, uint256 lockEnd, uint256 apyBps)",
  "event Unstaked(uint256 indexed stakeId, address indexed user, uint256 principal, uint256 reward)",
  "event APYUpdated(uint256 oldApy, uint256 newApy)",
  "event RewardsFunded(address indexed from, uint256 amount)",
];

async function upsertUser(wallet) {
  const w = wallet.toLowerCase();
  await User.findOneAndUpdate(
    { wallet: w },
    { $setOnInsert: { wallet: w }, $set: { lastActiveAt: new Date() } },
    { upsert: true }
  );
}

async function handleStaked(log, parsed) {
  const [stakeId, user, amount, lockPeriod, lockEnd, apyBps] = parsed.args;
  await StakeLog.create({
    stakeId: Number(stakeId),
    user: user.toLowerCase(),
    amount: amount.toString(),
    lockPeriod: Number(lockPeriod),
    lockEnd: new Date(Number(lockEnd) * 1000),
    apyBps: Number(apyBps),
    txHash: log.transactionHash,
    blockNumber: log.blockNumber,
    eventName: "Staked",
    status: "ACTIVE",
  });
  await upsertUser(user);
  await User.findOneAndUpdate({ wallet: user.toLowerCase() }, { $inc: { stakeCount: 1 } });
  console.log(`[Staked] #${stakeId} ${user} ${ethers.formatEther(amount)} MGT lock=${lockPeriod}`);
}

async function handleUnstaked(log, parsed) {
  const [stakeId, user, principal, reward] = parsed.args;
  await StakeLog.create({
    stakeId: Number(stakeId),
    user: user.toLowerCase(),
    amount: principal.toString(),
    principal: principal.toString(),
    reward: reward.toString(),
    lockPeriod: 1, // dummy — จะ update จาก Staked log ถ้ามี
    txHash: log.transactionHash,
    blockNumber: log.blockNumber,
    eventName: "Unstaked",
    status: "UNSTAKED",
  });
  // update original stake status
  await StakeLog.findOneAndUpdate({ stakeId: Number(stakeId), eventName: "Staked" }, { status: "UNSTAKED" });
  console.log(`[Unstaked] #${stakeId} ${user} +${ethers.formatEther(reward)} reward`);
}

async function main() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI missing");
  if (!process.env.MGT_STAKING_ADDRESS) throw new Error("MGT_STAKING_ADDRESS missing");
  if (!process.env.RPC_URL) throw new Error("RPC_URL missing");

  await connectDB();

  const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
  const contract = new ethers.Contract(process.env.MGT_STAKING_ADDRESS, STAKING_ABI, provider);
  const startBlock = Number(process.env.LISTENER_START_BLOCK || 0);
  const currentBlock = await provider.getBlockNumber();
  console.log(`Listener start — staking=${process.env.MGT_STAKING_ADDRESS} chain=${(await provider.getNetwork()).chainId} blocks ${startBlock}..${currentBlock}`);

  // Backfill จากอดีต
  if (startBlock <= currentBlock) {
    const stakedLogs = await contract.queryFilter(contract.filters.Staked(), startBlock, currentBlock);
    for (const log of stakedLogs) {
      const exists = await StakeLog.findOne({ txHash: log.transactionHash });
      if (!exists) await handleStaked(log, contract.interface.parseLog(log));
    }
    const unstakedLogs = await contract.queryFilter(contract.filters.Unstaked(), startBlock, currentBlock);
    for (const log of unstakedLogs) {
      const exists = await StakeLog.findOne({ txHash: log.transactionHash });
      if (!exists) await handleUnstaked(log, contract.interface.parseLog(log));
    }
    console.log(`Backfill done: ${stakedLogs.length} Staked, ${unstakedLogs.length} Unstaked`);
  }

  // Live listener (polling fallback)
  contract.on("Staked", async (...args) => {
    const event = args[args.length - 1];
    try { await handleStaked(event.log, contract.interface.parseLog(event.log)); } catch (e) { console.error("Staked handler error:", e.message); }
  });
  contract.on("Unstaked", async (...args) => {
    const event = args[args.length - 1];
    try { await handleUnstaked(event.log, contract.interface.parseLog(event.log)); } catch (e) { console.error("Unstaked handler error:", e.message); }
  });
  contract.on("APYUpdated", (oldApy, newApy, event) => {
    console.log(`[APYUpdated] ${oldApy} -> ${newApy} tx=${event.log.transactionHash}`);
  });

  console.log("Listening for new events... (Ctrl+C to stop)");
}

if (require.main === module) {
  main().catch((e) => { console.error(e); process.exit(1); });
}

module.exports = { main };

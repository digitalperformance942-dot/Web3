const StakeLog = require("../models/StakeLog");
const { ethers } = require("ethers");

// GET /api/stats/overview — ภาพรวมจาก DB (off-chain) + on-chain ถ้ามี RPC
async function overview(req, res) {
  try {
    const totalStakedLogs = await StakeLog.aggregate([
      { $match: { eventName: "Staked" } },
      { $group: { _id: null, total: { $sum: { $toDouble: "$amount" } }, count: { $sum: 1 } } },
    ]);

    const totalUnstakedLogs = await StakeLog.aggregate([
      { $match: { eventName: "Unstaked" } },
      { $group: { _id: null, totalReward: { $sum: { $toDouble: "$reward" } }, count: { $sum: 1 } } },
    ]);

    const uniqueUsers = await StakeLog.distinct("user");

    // Try on-chain totalStaked if env set
    let onChainTotalStaked = null;
    if (process.env.MGT_STAKING_ADDRESS && process.env.RPC_URL) {
      try {
        const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
        const abi = ["function getTotalStaked() view returns (uint256)", "function apyBps() view returns (uint256)", "function getContractBalance() view returns (uint256)"];
        const c = new ethers.Contract(process.env.MGT_STAKING_ADDRESS, abi, provider);
        const [ts, apy, bal] = await Promise.all([c.getTotalStaked(), c.apyBps(), c.getContractBalance()]);
        onChainTotalStaked = { totalStaked: ts.toString(), apyBps: Number(apy), contractBalance: bal.toString() };
      } catch (_) {
        // ignore on-chain fetch errors (DB stats still returned)
      }
    }

    res.json({
      offChain: {
        totalStakedWei: totalStakedLogs[0]?.total?.toString() || "0",
        stakeCount: totalStakedLogs[0]?.count || 0,
        totalRewardsWei: totalUnstakedLogs[0]?.totalReward?.toString() || "0",
        unstakeCount: totalUnstakedLogs[0]?.count || 0,
        uniqueUsers: uniqueUsers.length,
      },
      onChain: onChainTotalStaked,
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

// GET /api/stats/apy — คืน APY ปัจจุบัน (on-chain ถ้ามี)
async function getApy(req, res) {
  try {
    if (process.env.MGT_STAKING_ADDRESS && process.env.RPC_URL) {
      const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
      const c = new ethers.Contract(process.env.MGT_STAKING_ADDRESS, ["function apyBps() view returns (uint256)"], provider);
      const apy = await c.apyBps();
      return res.json({ apyBps: Number(apy), apyPercent: Number(apy) / 100 });
    }
    res.json({ apyBps: 1200, apyPercent: 12 });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

module.exports = { overview, getApy };

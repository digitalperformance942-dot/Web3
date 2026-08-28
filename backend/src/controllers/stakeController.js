const StakeLog = require("../models/StakeLog");
const User = require("../models/User");

// GET /api/stakes?wallet=0x...&status=ACTIVE&page=1&limit=20
async function listStakes(req, res) {
  try {
    const { wallet, status, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (wallet) filter.user = wallet.toLowerCase();
    if (status) filter.status = status;

    const skip = (Number(page) - 1) * Number(limit);
    const [logs, total] = await Promise.all([
      StakeLog.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      StakeLog.countDocuments(filter),
    ]);

    res.json({ data: logs, total, page: Number(page), limit: Number(limit) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

// GET /api/stakes/:stakeId
async function getStake(req, res) {
  try {
    const log = await StakeLog.findOne({ stakeId: Number(req.params.stakeId) }).sort({ createdAt: -1 });
    if (!log) return res.status(404).json({ error: "Stake not found" });
    res.json(log);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

// GET /api/stakes/user/:wallet
async function getUserStakes(req, res) {
  try {
    const wallet = req.params.wallet.toLowerCase();
    const logs = await StakeLog.find({ user: wallet }).sort({ createdAt: -1 });
    const user = await User.findOne({ wallet });
    res.json({ user, stakes: logs });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

module.exports = { listStakes, getStake, getUserStakes };

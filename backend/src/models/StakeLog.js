const mongoose = require("mongoose");

/**
 * StakeLog — เก็บประวัติทุก Event จาก MGTStaking
 * ใช้โดย blockchainListener.js + API ส่งให้ Frontend
 */
const stakeLogSchema = new mongoose.Schema(
  {
    stakeId: { type: Number, required: true, index: true },
    user: { type: String, required: true, lowercase: true, index: true },
    amount: { type: String, required: true }, // wei
    lockPeriod: { type: Number, enum: [1, 2, 3], required: true }, // 1=30d,2=90d,3=120d
    lockEnd: { type: Date },
    apyBps: { type: Number },
    txHash: { type: String, required: true, unique: true },
    blockNumber: { type: Number },
    eventName: { type: String, enum: ["Staked", "Unstaked", "EmergencyWithdrawn", "APYUpdated", "RewardsFunded"], required: true },
    // สำหรับ Unstaked
    principal: { type: String },
    reward: { type: String },
    status: { type: String, enum: ["ACTIVE", "UNSTAKED", "EMERGENCY_WITHDRAWN"], default: "ACTIVE" },
  },
  { timestamps: true }
);

stakeLogSchema.index({ user: 1, createdAt: -1 });
stakeLogSchema.index({ stakeId: 1, eventName: 1 });

module.exports = mongoose.model("StakeLog", stakeLogSchema);

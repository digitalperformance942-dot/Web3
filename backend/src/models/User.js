const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    wallet: { type: String, required: true, unique: true, lowercase: true, index: true },
    totalStaked: { type: String, default: "0" }, // wei string (avoid JS number overflow)
    totalRewardsClaimed: { type: String, default: "0" },
    stakeCount: { type: Number, default: 0 },
    lastActiveAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);

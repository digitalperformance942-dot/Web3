// M5Matrix Contract ABI (เฉพาะ parts ที่ใช้)
export const M5_MATRIX_ABI = [
  // View
  { inputs: [], name: "getUserCount", outputs: [{ type: "uint256" }], stateMutability: "view", type: "function" },
  { inputs: [], name: "getNodeCount", outputs: [{ type: "uint256" }], stateMutability: "view", type: "function" },
  { inputs: [], name: "getBalance", outputs: [{ type: "uint256" }], stateMutability: "view", type: "function" },
  { inputs: [{ type: "uint8" }], name: "getRankPrice", outputs: [{ type: "uint256" }], stateMutability: "pure", type: "function" },
  { inputs: [{ type: "uint8" }], name: "getRankReward", outputs: [{ type: "uint256" }], stateMutability: "pure", type: "function" },
  { inputs: [{ type: "uint256" }], name: "getUser", outputs: [
    { type: "tuple", components: [
      { type: "address", name: "wallet" },
      { type: "uint256", name: "activeNodeId" },
      { type: "uint8", name: "currentRank" },
      { type: "uint256", name: "totalNodes" },
      { type: "uint256", name: "totalEarned" },
      { type: "uint256", name: "referrerId" },
      { type: "bool", name: "isRegistered" },
      { type: "uint256", name: "registeredAt" },
    ]}
  ], stateMutability: "view", type: "function" },
  { inputs: [{ type: "address" }], name: "getUserByWallet", outputs: [
    { type: "tuple", components: [
      { type: "address", name: "wallet" },
      { type: "uint256", name: "activeNodeId" },
      { type: "uint8", name: "currentRank" },
      { type: "uint256", name: "totalNodes" },
      { type: "uint256", name: "totalEarned" },
      { type: "uint256", name: "referrerId" },
      { type: "bool", name: "isRegistered" },
      { type: "uint256", name: "registeredAt" },
    ]}
  ], stateMutability: "view", type: "function" },
  { inputs: [{ type: "uint256" }], name: "getNode", outputs: [
    { type: "tuple", components: [
      { type: "uint256", name: "id" },
      { type: "uint256", name: "ownerId" },
      { type: "uint8", name: "rank" },
      { type: "uint256", name: "leftChildId" },
      { type: "uint256", name: "rightChildId" },
      { type: "uint256", name: "parentId" },
      { type: "bool", name: "isActive" },
      { type: "uint256", name: "createdAt" },
    ]}
  ], stateMutability: "view", type: "function" },
  { inputs: [{ type: "uint256" }], name: "pendingRewards", outputs: [{ type: "uint256" }], stateMutability: "view", type: "function" },
  // Write
  { inputs: [{ type: "address", name: "_referrer" }], name: "register", outputs: [], stateMutability: "nonpayable", type: "function" },
  { inputs: [{ type: "uint256", name: "_nodeId" }, { type: "bool", name: "_isLeft" }], name: "joinNode", outputs: [], stateMutability: "nonpayable", type: "function" },
  { inputs: [], name: "withdraw", outputs: [], stateMutability: "nonpayable", type: "function" },
  { inputs: [], name: "reborn", outputs: [], stateMutability: "nonpayable", type: "function" },
  // Events
  { anonymous: false, inputs: [{ indexed: true, type: "uint256", name: "userId" }, { indexed: true, type: "address", name: "wallet" }, { indexed: true, type: "uint256", name: "referrerId" }, { indexed: false, type: "uint256", name: "nodeId" }], name: "UserRegistered", type: "event" },
  { anonymous: false, inputs: [{ indexed: true, type: "uint256", name: "nodeId" }, { indexed: false, type: "uint256", name: "newNodeId" }, { indexed: false, type: "uint8", name: "newRank" }], name: "RankUpgraded", type: "event" },
  { anonymous: false, inputs: [{ indexed: true, type: "uint256", name: "userId" }, { indexed: false, type: "uint256", name: "nodeId" }, { indexed: false, type: "uint256", name: "amount" }], name: "RewardPaid", type: "event" },
] as const;

// Mock USDT ABI
export const MOCK_USDT_ABI = [
  { inputs: [{ type: "address" }], name: "balanceOf", outputs: [{ type: "uint256" }], stateMutability: "view", type: "function" },
  { inputs: [{ type: "address", name: "spender" }, { type: "uint256", name: "amount" }], name: "approve", outputs: [{ type: "bool" }], stateMutability: "nonpayable", type: "function" },
  { inputs: [], name: "decimals", outputs: [{ type: "uint8" }], stateMutability: "view", type: "function" },
] as const;

// MGT Token ABI
export const MGT_TOKEN_ABI = [
  { inputs: [{ type: "address" }], name: "balanceOf", outputs: [{ type: "uint256" }], stateMutability: "view", type: "function" },
  { inputs: [{ type: "address" }, { type: "address" }], name: "allowance", outputs: [{ type: "uint256" }], stateMutability: "view", type: "function" },
  { inputs: [{ type: "address", name: "spender" }, { type: "uint256", name: "amount" }], name: "approve", outputs: [{ type: "bool" }], stateMutability: "nonpayable", type: "function" },
  { inputs: [{ type: "address", name: "to" }, { type: "uint256", name: "amount" }], name: "transfer", outputs: [{ type: "bool" }], stateMutability: "nonpayable", type: "function" },
  { inputs: [], name: "totalSupply", outputs: [{ type: "uint256" }], stateMutability: "view", type: "function" },
  { inputs: [], name: "name", outputs: [{ type: "string" }], stateMutability: "view", type: "function" },
  { inputs: [], name: "symbol", outputs: [{ type: "string" }], stateMutability: "view", type: "function" },
] as const;

// MGTStaking ABI
export const MGT_STAKING_ABI = [
  { inputs: [{ type: "uint256" }, { type: "uint8" }], name: "stake", outputs: [], stateMutability: "nonpayable", type: "function" },
  { inputs: [{ type: "uint256" }], name: "unstake", outputs: [], stateMutability: "nonpayable", type: "function" },
  { inputs: [{ type: "uint256" }], name: "pendingReward", outputs: [{ type: "uint256" }], stateMutability: "view", type: "function" },
  { inputs: [{ type: "uint256" }], name: "getStake", outputs: [{ type: "tuple", components: [{ type: "uint256", name: "id" }, { type: "address", name: "user" }, { type: "uint256", name: "amount" }, { type: "uint8", name: "lockPeriod" }, { type: "uint256", name: "lockStart" }, { type: "uint256", name: "lockEnd" }, { type: "uint256", name: "apyAtStake" }, { type: "uint256", name: "rewardClaimed" }, { type: "uint8", name: "status" }, { type: "uint256", name: "createdAt" }] }], stateMutability: "view", type: "function" },
  { inputs: [{ type: "address" }], name: "getUserStakes", outputs: [{ type: "tuple[]", components: [{ type: "uint256", name: "id" }, { type: "address", name: "user" }, { type: "uint256", name: "amount" }, { type: "uint8", name: "lockPeriod" }, { type: "uint256", name: "lockStart" }, { type: "uint256", name: "lockEnd" }, { type: "uint256", name: "apyAtStake" }, { type: "uint256", name: "rewardClaimed" }, { type: "uint8", name: "status" }, { type: "uint256", name: "createdAt" }] }], stateMutability: "view", type: "function" },
  { inputs: [{ type: "address" }], name: "getUserStakeIds", outputs: [{ type: "uint256[]" }], stateMutability: "view", type: "function" },
  { inputs: [], name: "getTotalStaked", outputs: [{ type: "uint256" }], stateMutability: "view", type: "function" },
  { inputs: [], name: "getStakeCount", outputs: [{ type: "uint256" }], stateMutability: "view", type: "function" },
  { inputs: [], name: "apyBps", outputs: [{ type: "uint256" }], stateMutability: "view", type: "function" },
  { inputs: [{ type: "uint256" }], name: "setAPY", outputs: [], stateMutability: "nonpayable", type: "function" },
  { inputs: [], name: "owner", outputs: [{ type: "address" }], stateMutability: "view", type: "function" },
  { anonymous: false, inputs: [{ indexed: true, type: "uint256", name: "stakeId" }, { indexed: true, type: "address", name: "user" }, { type: "uint256", name: "amount" }, { type: "uint8", name: "lockPeriod" }, { type: "uint256", name: "lockEnd" }, { type: "uint256", name: "apyBps" }], name: "Staked", type: "event" },
  { anonymous: false, inputs: [{ indexed: true, type: "uint256", name: "stakeId" }, { indexed: true, type: "address", name: "user" }, { type: "uint256", name: "principal" }, { type: "uint256", name: "reward" }], name: "Unstaked", type: "event" },
] as const;

// Deployed Addresses (Local Hardhat — อัปเดตหลัง deploy-mgt.ts)
export const ADDRESSES = {
  M5_MATRIX: "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512" as `0x${string}`,
  MOCK_USDT: "0x5FbDB2315678afecb367f032d93F642f64180aa3" as `0x${string}`,
  // MGT System (แยกจาก M5 ชัดเจน)
  MGT_TOKEN: (process.env.NEXT_PUBLIC_MGT_TOKEN || "0x0000000000000000000000000000000000000000") as `0x${string}`,
  MGT_STAKING: (process.env.NEXT_PUBLIC_MGT_STAKING || "0x0000000000000000000000000000000000000000") as `0x${string}`,
};

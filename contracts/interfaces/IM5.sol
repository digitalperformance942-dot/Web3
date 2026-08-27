// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title IM5
 * @notice Interface สำหรับ M5 Matrix System
 */
interface IM5 {
    // ===== Structs =====
    struct Node {
        uint256 id;
        uint256 ownerId;       // userId ของเจ้าของ
        uint8 rank;            // Rank 1-10
        uint256 leftChildId;   // ลูกซ้าย (0 = ว่าง)
        uint256 rightChildId;  // ลูกขวา (0 = ว่าง)
        uint256 parentId;     // แม่ (0 = root)
        bool isActive;
        uint256 createdAt;
    }

    struct User {
        address wallet;
        uint256 activeNodeId;  // Node ปัจจุบันที่ active
        uint8 currentRank;     // Rank ปัจจุบัน (1-10)
        uint256 totalNodes;    // จำนวน Node ที่สร้างทั้งหมด
        uint256 totalEarned;   // รายได้สะสม (USDT)
        uint256 referrerId;    // userId ของผู้แนะนำ (0 = ไม่มี)
        bool isRegistered;
        uint256 registeredAt;
    }

    // ===== Events =====
    event UserRegistered(uint256 indexed userId, address indexed wallet, uint256 indexed referrerId, uint256 nodeId);
    event NodeCreated(uint256 indexed nodeId, uint256 indexed ownerId, uint8 rank, uint256 parentId);
    event NodeFilled(uint256 indexed nodeId, uint256 indexed fillerId, bool isLeft);
    event RankUpgraded(uint256 indexed userId, uint256 indexed oldNodeId, uint256 indexed newNodeId, uint8 newRank);
    event RewardPaid(uint256 indexed userId, uint256 indexed nodeId, uint256 amount);
    event RebornTriggered(uint256 indexed userId, uint256 oldNodeId, uint256 newNodeId);
    event Withdrawal(address indexed user, uint256 amount);

    // ===== Core Functions =====
    function register(address _referrer) external;
    function joinNode(uint256 _nodeId, bool _isLeft) external;
    function withdraw() external;
    function reborn() external;

    // ===== View Functions =====
    function getNode(uint256 _nodeId) external view returns (Node memory);
    function getUser(uint256 _userId) external view returns (User memory);
    function getUserByWallet(address _wallet) external view returns (User memory);
    function getUserCount() external view returns (uint256);
    function getNodeCount() external view returns (uint256);
    function getRankPrice(uint8 _rank) external pure returns (uint256);
    function getRankReward(uint8 _rank) external pure returns (uint256);
    function getBalance() external view returns (uint256);
    function pendingRewards(uint256 _userId) external view returns (uint256);

    // ===== Admin Functions =====
    function pause() external;
    function unpause() external;
    function setUSDT(address _usdt) external;
    function emergencyWithdraw(address _token, uint256 _amount) external;
}

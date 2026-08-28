// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

/**
 * @title MGTStaking
 * @notice Staking Contract สำหรับ MGT (MetaGold Token)
 * @dev แยกสถาปัตยกรรมชัดเจนจาก M5Matrix.sol — ไม่แชร์ state กัน
 *
 * Features:
 *  - Stake MGT + เลือกระยะเวลาล็อก 30/90/120 วัน
 *  - APY 12% (1200 bps) — owner ปรับได้ผ่าน setAPY()
 *  - Unstake หลังครบ lock → ได้ต้น + ดอกเบี้ย (คำนวณตามสัดส่วนวัน/365)
 *  - ถอนฉุกเฉินแบบไม่มีดอก (emergency) ไม่ได้ (ออกแบบให้ต้องรอครบกำหนด)
 *  - Events สำหรับ Backend blockchainListener ดึงไปลง MongoDB
 *  - Pausable + ReentrancyGuard + SafeERC20
 */
contract MGTStaking is ReentrancyGuard, Ownable, Pausable {
    using SafeERC20 for IERC20;

    // ===== Constants =====
    uint256 public constant BPS_DENOMINATOR = 10000;
    uint256 public constant DEFAULT_APY_BPS = 1200; // 12%
    uint256 public constant LOCK_30_DAYS = 30 days;
    uint256 public constant LOCK_90_DAYS = 90 days;
    uint256 public constant LOCK_120_DAYS = 120 days;

    // ===== Enums =====
    enum LockPeriod { NONE, DAYS_30, DAYS_90, DAYS_120 }
    enum StakeStatus { ACTIVE, UNSTAKED, EMERGENCY_WITHDRAWN }

    // ===== Structs =====
    struct StakeInfo {
        uint256 id;
        address user;
        uint256 amount;          // เงินต้น (MGT)
        LockPeriod lockPeriod;
        uint256 lockStart;
        uint256 lockEnd;
        uint256 apyAtStake;      // APY ตอน stake (bps)
        uint256 rewardClaimed;
        StakeStatus status;
        uint256 createdAt;
    }

    // ===== State =====
    IERC20 public immutable mgt;

    uint256 public apyBps; // ปัจจุบัน (bps) เริ่มต้น 1200
    uint256 private _stakeIdCounter;
    uint256 public totalStaked;
    uint256 public totalRewardsPaid;

    mapping(uint256 => StakeInfo) private _stakes;
    mapping(address => uint256[]) private _userStakeIds;

    // ===== Events (สำหรับ Backend Listener) =====
    event Staked(uint256 indexed stakeId, address indexed user, uint256 amount, LockPeriod lockPeriod, uint256 lockEnd, uint256 apyBps);
    event Unstaked(uint256 indexed stakeId, address indexed user, uint256 principal, uint256 reward);
    event EmergencyWithdrawn(uint256 indexed stakeId, address indexed user, uint256 principal);
    event APYUpdated(uint256 oldApy, uint256 newApy);
    event RewardsFunded(address indexed from, uint256 amount);

    // ===== Constructor =====
    constructor(address _mgt) Ownable(msg.sender) {
        require(_mgt != address(0), "MGTStaking: zero address");
        mgt = IERC20(_mgt);
        apyBps = DEFAULT_APY_BPS;
    }

    // ===== Core Functions =====

    /**
     * @notice Stake MGT + เลือกระยะเวลาล็อก
     * @param amount จำนวน MGT (wei)
     * @param lockPeriod 1=30d, 2=90d, 3=120d
     * @dev ต้อง approve MGT ให้ contract ก่อน
     */
    function stake(uint256 amount, LockPeriod lockPeriod) external nonReentrant whenNotPaused {
        require(amount > 0, "MGTStaking: zero amount");
        require(lockPeriod != LockPeriod.NONE, "MGTStaking: select lock period");
        mgt.safeTransferFrom(msg.sender, address(this), amount);

        uint256 lockDuration = _getLockDuration(lockPeriod);
        require(lockDuration > 0, "MGTStaking: invalid period");

        uint256 stakeId = ++_stakeIdCounter;
        uint256 lockEnd = block.timestamp + lockDuration;

        _stakes[stakeId] = StakeInfo({
            id: stakeId,
            user: msg.sender,
            amount: amount,
            lockPeriod: lockPeriod,
            lockStart: block.timestamp,
            lockEnd: lockEnd,
            apyAtStake: apyBps,
            rewardClaimed: 0,
            status: StakeStatus.ACTIVE,
            createdAt: block.timestamp
        });

        _userStakeIds[msg.sender].push(stakeId);
        totalStaked += amount;

        emit Staked(stakeId, msg.sender, amount, lockPeriod, lockEnd, apyBps);
    }

    /**
     * @notice Unstake หลังครบกำหนดล็อก → ได้ต้น + ดอกเบี้ย
     * @param stakeId ID ของ stake
     */
    function unstake(uint256 stakeId) external nonReentrant whenNotPaused {
        StakeInfo storage s = _stakes[stakeId];
        require(s.user == msg.sender, "MGTStaking: not owner");
        require(s.status == StakeStatus.ACTIVE, "MGTStaking: not active");
        require(block.timestamp >= s.lockEnd, "MGTStaking: lock not ended");

        uint256 reward = _calculateReward(s.amount, s.apyAtStake, s.lockPeriod);
        uint256 payout = s.amount + reward;

        require(mgt.balanceOf(address(this)) >= payout, "MGTStaking: insufficient rewards pool - fund first");

        s.status = StakeStatus.UNSTAKED;
        s.rewardClaimed = reward;
        totalStaked -= s.amount;
        totalRewardsPaid += reward;

        mgt.safeTransfer(msg.sender, payout);

        emit Unstaked(stakeId, msg.sender, s.amount, reward);
    }

    /**
     * @notice คำนวณ reward ที่จะได้ (view)
     * @dev reward = amount * apy * lockDays / 365 / 10000
     */
    function pendingReward(uint256 stakeId) external view returns (uint256) {
        StakeInfo memory s = _stakes[stakeId];
        if (s.status != StakeStatus.ACTIVE) return 0;
        return _calculateReward(s.amount, s.apyAtStake, s.lockPeriod);
    }

    // ===== Admin =====

    /**
     * @notice เปลี่ยน APY (เฉพาะ owner)
     * @param newApyBps ค่าใหม่ (bps, เช่น 1200 = 12%)
     */
    function setAPY(uint256 newApyBps) external onlyOwner {
        require(newApyBps <= 5000, "MGTStaking: apy too high (max 50%)");
        uint256 old = apyBps;
        apyBps = newApyBps;
        emit APYUpdated(old, newApyBps);
    }

    /**
     * @notice เติม rewards pool (owner หรือใครก็ได้โอน MGT มา)
     * @dev approve + fund จะเพิ่ม balance ให้จ่ายดอกได้
     */
    function fundRewards(uint256 amount) external nonReentrant {
        require(amount > 0, "MGTStaking: zero amount");
        mgt.safeTransferFrom(msg.sender, address(this), amount);
        emit RewardsFunded(msg.sender, amount);
    }

    function pause() external onlyOwner { _pause(); }
    function unpause() external onlyOwner { _unpause(); }

    function emergencyWithdrawToken(address token, uint256 amount) external onlyOwner {
        require(token != address(mgt) || totalStaked == 0, "MGTStaking: cannot withdraw staked MGT while active stakes");
        IERC20(token).safeTransfer(owner(), amount);
    }

    // ===== View =====
    function getStake(uint256 stakeId) external view returns (StakeInfo memory) {
        return _stakes[stakeId];
    }

    function getUserStakeIds(address user) external view returns (uint256[] memory) {
        return _userStakeIds[user];
    }

    function getUserStakes(address user) external view returns (StakeInfo[] memory) {
        uint256[] memory ids = _userStakeIds[user];
        StakeInfo[] memory result = new StakeInfo[](ids.length);
        for (uint256 i = 0; i < ids.length; i++) {
            result[i] = _stakes[ids[i]];
        }
        return result;
    }

    function getStakeCount() external view returns (uint256) { return _stakeIdCounter; }

    function getTotalStaked() external view returns (uint256) { return totalStaked; }

    function getLockDuration(LockPeriod period) external pure returns (uint256) {
        return _getLockDuration(period);
    }

    function getContractBalance() external view returns (uint256) {
        return mgt.balanceOf(address(this));
    }

    // ===== Internal =====
    function _getLockDuration(LockPeriod period) internal pure returns (uint256) {
        if (period == LockPeriod.DAYS_30) return LOCK_30_DAYS;
        if (period == LockPeriod.DAYS_90) return LOCK_90_DAYS;
        if (period == LockPeriod.DAYS_120) return LOCK_120_DAYS;
        return 0;
    }

    function _calculateReward(uint256 amount, uint256 apy, LockPeriod period) internal pure returns (uint256) {
        uint256 lockDays;
        if (period == LockPeriod.DAYS_30) lockDays = 30;
        else if (period == LockPeriod.DAYS_90) lockDays = 90;
        else if (period == LockPeriod.DAYS_120) lockDays = 120;
        else return 0;
        // reward = amount * apy * lockDays / 365 / 10000
        return (amount * apy * lockDays) / 365 / BPS_DENOMINATOR;
    }
}

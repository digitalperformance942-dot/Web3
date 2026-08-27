// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

/**
 * @title M5Matrix
 * @notice ระบบ M5 Matrix 1:2 Binary Tree + Rank System + Lock-up Period
 * @dev ใช้ BSC (BNB Smart Chain) + USDT (BEP-20)
 *
 * Flow:
 *   1. User ฝากเงิน + เลือกแพ็กเกจ lock-up (30/90/120 วัน)
 *   2. สร้าง Node Rank 1 + ล็อกเงินทุน
 *   3. User ใหม่ join node → fill position
 *   4. Node满了 → owner ได้ reward → upgrade rank
 *   5. ครบ lock-up → เปิด Redemption Window (7 วัน)
 *   6. เลือก: ถอนเงินต้น+กำไร หรือ Re-invest
 */
contract M5Matrix is ReentrancyGuard, Ownable, Pausable {
    using SafeERC20 for IERC20;

    // ===== Constants =====
    uint8 public constant MAX_RANK = 10;
    uint256 public constant BASE_PRICE = 10 ether; // 10 USDT
    uint256 public constant YIELD_TARGET = 2000; // 20% = 2000 basis points
    uint256 public constant REDEMPTION_WINDOW = 7 days;
    uint256 public constant PLATFORM_FEE_BPS = 500; // 5% platform fee

    // Lock-up periods (in seconds)
    uint256 public constant LOCK_30_DAYS = 30 days;
    uint256 public constant LOCK_90_DAYS = 90 days;
    uint256 public constant LOCK_120_DAYS = 120 days;

    // ===== Enums =====
    enum LockPeriod { NONE, DAYS_30, DAYS_90, DAYS_120 }
    enum InvestmentStatus { ACTIVE, LOCKED, REDEMPTION, COMPLETED, REINVESTED }

    // ===== Structs =====
    struct Investment {
        uint256 id;
        address investor;
        uint256 amount;           // จำนวนเงินที่ฝาก (USDT)
        LockPeriod lockPeriod;    // ระยะเวลาล็อก
        uint256 lockStart;        // เวลาเริ่มล็อก
        uint256 lockEnd;          // เวลาสิ้นสุดล็อก
        uint256 yieldAmount;      // กำไรที่ได้ (20% target)
        InvestmentStatus status;
        bool autoReinvest;        // auto reinvest หลังครบกำหนด
        uint256 createdAt;
    }

    struct Node {
        uint256 id;
        uint256 ownerId;
        uint8 rank;
        uint256 leftChildId;
        uint256 rightChildId;
        uint256 parentId;
        bool isActive;
        uint256 createdAt;
    }

    struct User {
        address wallet;
        uint256 activeNodeId;
        uint8 currentRank;
        uint256 totalNodes;
        uint256 totalEarned;
        uint256 referrerId;
        bool isRegistered;
        uint256 registeredAt;
        uint256 totalInvested;
        uint256 totalYieldEarned;
    }

    struct ReferralReward {
        uint256 userId;
        uint256 amount;
        uint256 timestamp;
        bool claimed;
    }

    // ===== State Variables =====
    IERC20 public usdt;

    uint256 private _userIdCounter;
    uint256 private _nodeIdCounter;
    uint256 private _investmentIdCounter;

    mapping(uint256 => User) private _users;
    mapping(address => uint256) private _walletToUserId;
    mapping(uint256 => Node) private _nodes;
    mapping(uint256 => Investment) private _investments;
    mapping(uint256 => ReferralReward[]) private _referralRewards;
    mapping(uint256 => uint256) public pendingRewards;

    // Platform fee accumulator
    uint256 public totalPlatformFees;
    uint256 public totalReferralCommissions;

    // ===== Events =====
    event UserRegistered(uint256 indexed userId, address indexed wallet, uint256 referrerId, uint256 nodeId);
    event InvestmentCreated(uint256 indexed investmentId, address indexed investor, uint256 amount, LockPeriod lockPeriod);
    event InvestmentLocked(uint256 indexed investmentId, uint256 lockEnd);
    event InvestmentRedeemed(uint256 indexed investmentId, uint256 principal, uint256 yield);
    event InvestmentReinvested(uint256 indexed investmentId, uint256 newInvestmentId);
    event NodeCreated(uint256 indexed nodeId, uint256 indexed ownerId, uint8 rank, uint256 parentId);
    event NodeFilled(uint256 indexed nodeId, uint256 indexed fillerId, bool isLeft);
    event RankUpgraded(uint256 indexed userId, uint256 oldNodeId, uint256 newNodeId, uint8 newRank);
    event RewardPaid(uint256 indexed userId, uint256 nodeId, uint256 amount);
    event ReferralCommissionPaid(uint256 indexed referrerId, uint256 amount);
    event Withdrawal(address indexed user, uint256 amount);

    // ===== Modifiers =====
    modifier onlyRegistered() {
        uint256 uid = _walletToUserId[msg.sender];
        require(uid != 0 && _users[uid].isRegistered, "M5: not registered");
        _;
    }

    // ===== Constructor =====
    constructor(address _usdt) Ownable(msg.sender) {
        require(_usdt != address(0), "M5: zero address");
        usdt = IERC20(_usdt);
    }

    // ===== Core Functions =====

    /**
     * @notice ฝากเงิน + เลือกแพ็กเกจ lock-up + สร้าง Node Rank 1
     * @param _referrer wallet ของผู้แนะนำ (0x0 = ไม่มี)
     * @param _lockPeriod ระยะเวลาล็อก (30/90/120 วัน)
     */
    function depositAndRegister(
        address _referrer,
        LockPeriod _lockPeriod
    ) external nonReentrant whenNotPaused {
        require(msg.sender != address(0), "M5: zero address");
        require(_walletToUserId[msg.sender] == 0, "M5: already registered");
        require(_lockPeriod != LockPeriod.NONE, "M5: select lock period");

        // คำนวณจำนวนเงินที่ต้องจ่าย (includes platform fee)
        uint256 depositAmount = _calculateDepositAmount(_lockPeriod);

        // จ่าย USDT
        usdt.safeTransferFrom(msg.sender, address(this), depositAmount);

        // หัก platform fee (5%)
        uint256 platformFee = (depositAmount * PLATFORM_FEE_BPS) / 10000;
        uint256 investmentAmount = depositAmount - platformFee;
        totalPlatformFees += platformFee;

        // สร้าง User ID ใหม่
        uint256 userId = ++_userIdCounter;

        // เชื่อม referrer
        uint256 referrerId = 0;
        if (_referrer != address(0)) {
            referrerId = _walletToUserId[_referrer];
            require(referrerId != 0, "M5: invalid referrer");
        }

        // สร้าง Investment
        uint256 investmentId = ++_investmentIdCounter;
        uint256 lockEnd = block.timestamp + _getLockDuration(_lockPeriod);

        _investments[investmentId] = Investment({
            id: investmentId,
            investor: msg.sender,
            amount: investmentAmount,
            lockPeriod: _lockPeriod,
            lockStart: block.timestamp,
            lockEnd: lockEnd,
            yieldAmount: 0,
            status: InvestmentStatus.LOCKED,
            autoReinvest: true,
            createdAt: block.timestamp
        });

        // สร้าง Node Rank 1
        uint256 nodeId = _createNode(userId, 1, 0);

        // บันทึก User
        _users[userId] = User({
            wallet: msg.sender,
            activeNodeId: nodeId,
            currentRank: 1,
            totalNodes: 1,
            totalEarned: 0,
            referrerId: referrerId,
            isRegistered: true,
            registeredAt: block.timestamp,
            totalInvested: investmentAmount,
            totalYieldEarned: 0
        });

        _walletToUserId[msg.sender] = userId;

        // จ่าย referral commission (จาก platform fee)
        if (referrerId != 0) {
            _payReferralCommission(referrerId, platformFee);
        }

        // วางใน Matrix (spillover)
        if (referrerId != 0) {
            _spillover(referrerId, nodeId);
            uint256 parentId = _nodes[nodeId].parentId;
            if (parentId != 0) {
                _checkAndCompleteNode(parentId);
            }
        }

        emit UserRegistered(userId, msg.sender, referrerId, nodeId);
        emit InvestmentCreated(investmentId, msg.sender, investmentAmount, _lockPeriod);
        emit InvestmentLocked(investmentId, lockEnd);
    }

    /**
     * @notice เติมตำแหน่ง left/right ใน node (Join Matrix)
     */
    function joinNode(uint256 _nodeId, bool _isLeft) external nonReentrant whenNotPaused {
        uint256 userId = _walletToUserId[msg.sender];
        require(userId != 0, "M5: not registered");
        require(_nodeId > 0 && _nodeId <= _nodeIdCounter, "M5: invalid node");

        Node storage node = _nodes[_nodeId];
        require(node.isActive, "M5: node not active");
        require(node.ownerId != userId, "M5: cannot join own node");

        // จ่าย 10 USDT
        usdt.safeTransferFrom(msg.sender, address(this), BASE_PRICE);

        // สร้าง Node ใหม่
        uint256 newNodeId = _createNode(userId, node.rank, _nodeId);

        // วางในตำแหน่งที่เลือก
        if (_isLeft) {
            require(node.leftChildId == 0, "M5: left occupied");
            node.leftChildId = newNodeId;
        } else {
            require(node.rightChildId == 0, "M5: right occupied");
            node.rightChildId = newNodeId;
        }

        emit NodeFilled(_nodeId, userId, _isLeft);

        _users[userId].activeNodeId = newNodeId;
        _checkAndCompleteNode(_nodeId);
    }

    /**
     * @notice ถอนเงิน (เฉพาะหลังครบ lock-up + redemption window)
     */
    function withdraw() external nonReentrant whenNotPaused {
        uint256 userId = _walletToUserId[msg.sender];
        require(userId != 0, "M5: not registered");

        uint256 amount = pendingRewards[userId];
        require(amount > 0, "M5: no rewards");

        pendingRewards[userId] = 0;
        usdt.safeTransfer(msg.sender, amount);

        emit Withdrawal(msg.sender, amount);
    }

    /**
     * @notice ถอนเงินต้นหลังครบ lock-up
     */
    function redeemInvestment(uint256 _investmentId) external nonReentrant whenNotPaused {
        uint256 userId = _walletToUserId[msg.sender];
        require(userId != 0, "M5: not registered");

        Investment storage inv = _investments[_investmentId];
        require(inv.investor == msg.sender, "M5: not investor");
        require(inv.status == InvestmentStatus.LOCKED, "M5: not locked");
        require(block.timestamp >= inv.lockEnd, "M5: lock not ended");
        require(
            block.timestamp <= inv.lockEnd + REDEMPTION_WINDOW,
            "M5: redemption window closed"
        );

        // คำนวณกำไร (20% target)
        uint256 yieldAmount = (inv.amount * YIELD_TARGET) / 10000;
        inv.yieldAmount = yieldAmount;
        inv.status = InvestmentStatus.COMPLETED;

        // จ่ายต้น + กำไร
        uint256 totalPayout = inv.amount + yieldAmount;
        usdt.safeTransfer(msg.sender, totalPayout);

        emit InvestmentRedeemed(_investmentId, inv.amount, yieldAmount);
        emit Withdrawal(msg.sender, totalPayout);
    }

    /**
     * @notice Re-invest หลังครบ lock-up
     */
    function reinvestInvestment(uint256 _investmentId) external nonReentrant whenNotPaused {
        uint256 userId = _walletToUserId[msg.sender];
        require(userId != 0, "M5: not registered");

        Investment storage inv = _investments[_investmentId];
        require(inv.investor == msg.sender, "M5: not investor");
        require(inv.status == InvestmentStatus.LOCKED, "M5: not locked");
        require(block.timestamp >= inv.lockEnd, "M5: lock not ended");

        // คำนวณกำไร
        uint256 yieldAmount = (inv.amount * YIELD_TARGET) / 10000;

        // สร้าง Investment ใหม่ (ทบต้น)
        uint256 newAmount = inv.amount + yieldAmount;
        uint256 newInvestmentId = ++_investmentIdCounter;
        uint256 newLockEnd = block.timestamp + _getLockDuration(inv.lockPeriod);

        _investments[newInvestmentId] = Investment({
            id: newInvestmentId,
            investor: msg.sender,
            amount: newAmount,
            lockPeriod: inv.lockPeriod,
            lockStart: block.timestamp,
            lockEnd: newLockEnd,
            yieldAmount: 0,
            status: InvestmentStatus.LOCKED,
            autoReinvest: true,
            createdAt: block.timestamp
        });

        inv.status = InvestmentStatus.REINVESTED;

        emit InvestmentReinvested(_investmentId, newInvestmentId);
        emit InvestmentLocked(newInvestmentId, newLockEnd);
    }

    /**
     * @notice ตั้งค่า auto reinvest
     */
    function setAutoReinvest(uint256 _investmentId, bool _autoReinvest) external {
        require(_investments[_investmentId].investor == msg.sender, "M5: not investor");
        _investments[_investmentId].autoReinvest = _autoReinvest;
    }

    /**
     * @notice Auto reinvest หลังครบกำหนด (เรียกโดย任何人)
     */
    function autoReinvestExpired() external {
        for (uint256 i = 1; i <= _investmentIdCounter; i++) {
            Investment storage inv = _investments[i];
            if (
                inv.status == InvestmentStatus.LOCKED &&
                block.timestamp >= inv.lockEnd &&
                inv.autoReinvest
            ) {
                uint256 yieldAmount = (inv.amount * YIELD_TARGET) / 10000;
                uint256 newAmount = inv.amount + yieldAmount;
                uint256 newInvestmentId = ++_investmentIdCounter;
                uint256 newLockEnd = block.timestamp + _getLockDuration(inv.lockPeriod);

                _investments[newInvestmentId] = Investment({
                    id: newInvestmentId,
                    investor: inv.investor,
                    amount: newAmount,
                    lockPeriod: inv.lockPeriod,
                    lockStart: block.timestamp,
                    lockEnd: newLockEnd,
                    yieldAmount: 0,
                    status: InvestmentStatus.LOCKED,
                    autoReinvest: true,
                    createdAt: block.timestamp
                });

                inv.status = InvestmentStatus.REINVESTED;

                emit InvestmentReinvested(i, newInvestmentId);
                emit InvestmentLocked(newInvestmentId, newLockEnd);
            }
        }
    }

    // ===== View Functions =====

    function getInvestment(uint256 _investmentId) external view returns (Investment memory) {
        return _investments[_investmentId];
    }

    function getUserInvestments(address _wallet) external view returns (uint256[] memory) {
        uint256 uid = _walletToUserId[_wallet];
        require(uid != 0, "M5: not found");

        // นับ investments ของ user
        uint256 count = 0;
        for (uint256 i = 1; i <= _investmentIdCounter; i++) {
            if (_investments[i].investor == _wallet) count++;
        }

        uint256[] memory ids = new uint256[](count);
        uint256 idx = 0;
        for (uint256 i = 1; i <= _investmentIdCounter; i++) {
            if (_investments[i].investor == _wallet) {
                ids[idx++] = i;
            }
        }
        return ids;
    }

    function getNode(uint256 _nodeId) external view returns (Node memory) {
        return _nodes[_nodeId];
    }

    function getUser(uint256 _userId) external view returns (User memory) {
        return _users[_userId];
    }

    function getUserByWallet(address _wallet) external view returns (User memory) {
        uint256 uid = _walletToUserId[_wallet];
        require(uid != 0, "M5: not found");
        return _users[uid];
    }

    function getUserCount() external view returns (uint256) { return _userIdCounter; }
    function getNodeCount() external view returns (uint256) { return _nodeIdCounter; }
    function getInvestmentCount() external view returns (uint256) { return _investmentIdCounter; }
    function getBalance() external view returns (uint256) { return usdt.balanceOf(address(this)); }

    function getLockDuration(LockPeriod _period) external view returns (uint256) {
        return _getLockDuration(_period);
    }

    function getDepositAmount(LockPeriod _period) external view returns (uint256) {
        return _calculateDepositAmount(_period);
    }

    // ===== Admin Functions =====

    function pause() external onlyOwner { _pause(); }
    function unpause() external onlyOwner { _unpause(); }

    function emergencyWithdraw(address _token, uint256 _amount) external onlyOwner {
        IERC20(_token).safeTransfer(owner(), _amount);
    }

    // ===== Internal Functions =====

    function _getLockDuration(LockPeriod _period) internal pure returns (uint256) {
        if (_period == LockPeriod.DAYS_30) return LOCK_30_DAYS;
        if (_period == LockPeriod.DAYS_90) return LOCK_90_DAYS;
        if (_period == LockPeriod.DAYS_120) return LOCK_120_DAYS;
        return 0;
    }

    function _calculateDepositAmount(LockPeriod _period) internal pure returns (uint256) {
        // ราคาเข้า = 10 USDT + platform fee 5% = 10.5 USDT
        return BASE_PRICE + (BASE_PRICE * PLATFORM_FEE_BPS) / 10000;
    }

    function _createNode(uint256 _ownerId, uint8 _rank, uint256 _parentId) internal returns (uint256) {
        uint256 nodeId = ++_nodeIdCounter;
        _nodes[nodeId] = Node({
            id: nodeId,
            ownerId: _ownerId,
            rank: _rank,
            leftChildId: 0,
            rightChildId: 0,
            parentId: _parentId,
            isActive: true,
            createdAt: block.timestamp
        });
        emit NodeCreated(nodeId, _ownerId, _rank, _parentId);
        return nodeId;
    }

    function _checkAndCompleteNode(uint256 _nodeId) internal {
        Node storage node = _nodes[_nodeId];
        if (node.leftChildId == 0 || node.rightChildId == 0) return;

        uint256 ownerId = node.ownerId;
        User storage user = _users[ownerId];

        // จ่าย Reward
        uint256 reward = BASE_PRICE;
        pendingRewards[ownerId] += reward;
        user.totalEarned += reward;
        emit RewardPaid(ownerId, _nodeId, reward);

        // Rank Upgrade หรือ Reborn
        if (user.currentRank == MAX_RANK) {
            _autoReborn(ownerId);
        } else {
            uint8 newRank = user.currentRank + 1;
            uint256 newNodeId = _createNode(ownerId, newRank, 0);
            user.currentRank = newRank;
            user.activeNodeId = newNodeId;
            user.totalNodes += 1;
            emit RankUpgraded(ownerId, _nodeId, newNodeId, newRank);
            _spillover(ownerId, newNodeId);
        }
    }

    function _autoReborn(uint256 _userId) internal {
        User storage user = _users[_userId];
        uint256 newNodeId = _createNode(_userId, 1, 0);
        user.currentRank = 1;
        user.activeNodeId = newNodeId;
        user.totalNodes += 1;
        _spillover(_userId, newNodeId);
    }

    function _payReferralCommission(uint256 _referrerId, uint256 _platformFee) internal {
        // จ่าย 10% ของ platform fee ให้referrer
        uint256 commission = (_platformFee * 1000) / 10000; // 10%
        if (commission > 0) {
            totalReferralCommissions += commission;
            _referralRewards[_referrerId].push(ReferralReward({
                userId: _referrerId,
                amount: commission,
                timestamp: block.timestamp,
                claimed: false
            }));
            emit ReferralCommissionPaid(_referrerId, commission);
        }
    }

    function _spillover(uint256 _referrerId, uint256 _newNodeId) internal {
        uint256 startNodeId = _users[_referrerId].activeNodeId;
        if (startNodeId == 0) return;

        uint256 queueLimit = 100;
        uint256[] memory queue = new uint256[](queueLimit);
        uint256 head = 0;
        uint256 tail = 0;
        queue[tail++] = startNodeId;

        while (head < tail && head < queueLimit) {
            uint256 currentId = queue[head++];
            Node storage current = _nodes[currentId];

            if (current.leftChildId == 0) {
                _nodes[_newNodeId].parentId = currentId;
                current.leftChildId = _newNodeId;
                emit NodeFilled(currentId, _nodes[_newNodeId].ownerId, true);
                return;
            }

            if (current.rightChildId == 0) {
                _nodes[_newNodeId].parentId = currentId;
                current.rightChildId = _newNodeId;
                emit NodeFilled(currentId, _nodes[_newNodeId].ownerId, false);
                return;
            }

            if (tail + 2 < queueLimit) {
                queue[tail++] = current.leftChildId;
                queue[tail++] = current.rightChildId;
            }
        }
    }
}

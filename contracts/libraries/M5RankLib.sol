// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title M5RankLib
 * @notice Library สำหรับคำนวณ Rank, Price, Reward ของระบบ M5 Matrix
 * @dev ใช้ function-based approach แทน constant arrays (Solidity ไม่รองรับ)
 */
library M5RankLib {
    uint8 public constant MAX_RANK = 10;
    uint256 public constant BASE_PRICE = 10 ether; // 10 USDT (18 decimals)

    /**
     * @notice ดึงราคาเข้า Rank ที่กำหนด
     * @dev ราคาเข้าเท่ากันทุก Rank = 10 USDT
     * @param rank Rank 1-10
     * @return ราคา USDT (wei)
     */
    function getPrice(uint8 rank) internal pure returns (uint256) {
        require(rank >= 1 && rank <= MAX_RANK, "M5: invalid rank");
        return BASE_PRICE; // 10 USDT ตายตัวทุก Rank
    }

    /**
     * @notice ดึง Reward ของ Rank ที่กำหนด
     * @dev Reward = 100% ของราคาเข้า = 10 USDT
     * @param rank Rank 1-10
     * @return reward USDT (wei)
     */
    function getReward(uint8 rank) internal pure returns (uint256) {
        require(rank >= 1 && rank <= MAX_RANK, "M5: invalid rank");
        return BASE_PRICE; // ได้คืน 10 USDT = 100%
    }

    /**
     * @notice คำนวณ Rank ถัดไป
     * @param currentRank Rank ปัจจุบัน (1-10)
     * @return nextRank Rank ถัดไป (1-10, 10→1 = reborn)
     */
    function getNextRank(uint8 currentRank) internal pure returns (uint8) {
        require(currentRank >= 1 && currentRank <= MAX_RANK, "M5: invalid rank");
        if (currentRank == MAX_RANK) {
            return 1; // Reborn → กลับ Rank 1
        }
        return currentRank + 1;
    }

    /**
     * @notice ตรวจสอบว่าต้อง Reborn หรือไม่
     * @param currentRank Rank ปัจจุบัน
     * @return true ถ้า Rank 10 (ต้อง Reborn)
     */
    function needsReborn(uint8 currentRank) internal pure returns (bool) {
        return currentRank == MAX_RANK;
    }

    /**
     * @notice คำนวณจำนวน Downline ที่ต้องชวนต่อ Rank
     * @param rank Rank 1-10
     * @return จำนวนคน = rank * 2
     */
    function getRequiredDownline(uint8 rank) internal pure returns (uint256) {
        require(rank >= 1 && rank <= MAX_RANK, "M5: invalid rank");
        return rank * 2;
    }
}

// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title MGToken
 * @notice MetaGold Token (MGT) — ERC20 หลักของระบบ MGT Web Application
 * @dev แยกจาก M5Matrix โดยสิ้นเชิง — เก็บ M5 ไว้คู่กันไม่ทับซ้อน
 *      ใช้ Ownable เพื่อให้ owner สามารถ mint/burn ได้ตามสเปก admin
 */
contract MGToken is ERC20, Ownable {
    uint256 public constant INITIAL_SUPPLY = 1_000_000_000 ether; // 1B MGT

    event Minted(address indexed to, uint256 amount);
    event Burned(address indexed from, uint256 amount);

    constructor() ERC20("MetaGold Token", "MGT") Ownable(msg.sender) {
        _mint(msg.sender, INITIAL_SUPPLY);
        emit Minted(msg.sender, INITIAL_SUPPLY);
    }

    /**
     * @notice Mint เพิ่ม (เฉพาะ owner)
     * @param to ผู้รับ
     * @param amount จำนวน (wei 18 decimals)
     */
    function mint(address to, uint256 amount) external onlyOwner {
        require(to != address(0), "MGT: zero address");
        require(amount > 0, "MGT: zero amount");
        _mint(to, amount);
        emit Minted(to, amount);
    }

    /**
     * @notice Burn เหรียญของตัวเอง
     * @param amount จำนวนที่ต้องการเผา
     */
    function burn(uint256 amount) external {
        require(amount > 0, "MGT: zero amount");
        _burn(msg.sender, amount);
        emit Burned(msg.sender, amount);
    }

    /**
     * @notice Burn จาก address อื่น (ต้อง approve ก่อน)
     */
    function burnFrom(address account, uint256 amount) external {
        require(amount > 0, "MGT: zero amount");
        uint256 currentAllowance = allowance(account, msg.sender);
        require(currentAllowance >= amount, "MGT: insufficient allowance");
        _approve(account, msg.sender, currentAllowance - amount);
        _burn(account, amount);
        emit Burned(account, amount);
    }
}

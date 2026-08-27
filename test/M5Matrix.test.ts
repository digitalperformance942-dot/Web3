import { expect } from "chai";
import { ethers } from "hardhat";

describe("M5Matrix — Lock-up Period System", function () {
  let m5: any;
  let usdt: any;
  let owner: any;
  let alice: any;
  let bob: any;
  let charlie: any;

  const LOCK_30_DAYS = 30 * 24 * 60 * 60;
  const LOCK_90_DAYS = 90 * 24 * 60 * 60;
  const LOCK_120_DAYS = 120 * 24 * 60 * 60;
  const DEPOSIT_AMOUNT = ethers.parseEther("10.5"); // 10 USDT + 5% fee

  beforeEach(async function () {
    [owner, alice, bob, charlie] = await ethers.getSigners();

    const MockERC20 = await ethers.getContractFactory("MockERC20");
    usdt = await MockERC20.deploy("Mock USDT", "USDT");
    await usdt.waitForDeployment();

    const M5 = await ethers.getContractFactory("M5Matrix");
    m5 = await M5.deploy(await usdt.getAddress());
    await m5.waitForDeployment();

    // Mint USDT
    const amount = ethers.parseEther("100000");
    await usdt.mint(alice.address, amount);
    await usdt.mint(bob.address, amount);
    await usdt.mint(charlie.address, amount);
    await usdt.mint(await m5.getAddress(), ethers.parseEther("10000")); // for rewards
  });

  describe("Lock-up Period Selection", function () {
    it("should accept 30-day lock-up", async function () {
      await usdt.connect(alice).approve(await m5.getAddress(), DEPOSIT_AMOUNT);
      await m5.connect(alice).depositAndRegister(ethers.ZeroAddress, 1); // DAYS_30

      const inv = await m5.getInvestment(1);
      expect(inv.lockPeriod).to.equal(1);
      expect(inv.status).to.equal(1); // LOCKED = 1
      // Investment amount = 10.5 - 5% fee = 10.5 - 0.525 = 9.975
      expect(inv.amount).to.equal(ethers.parseEther("9.975"));
    });

    it("should accept 90-day lock-up", async function () {
      await usdt.connect(alice).approve(await m5.getAddress(), DEPOSIT_AMOUNT);
      await m5.connect(alice).depositAndRegister(ethers.ZeroAddress, 2); // DAYS_90

      const inv = await m5.getInvestment(1);
      expect(inv.lockPeriod).to.equal(2);
    });

    it("should accept 120-day lock-up", async function () {
      await usdt.connect(alice).approve(await m5.getAddress(), DEPOSIT_AMOUNT);
      await m5.connect(alice).depositAndRegister(ethers.ZeroAddress, 3); // DAYS_120

      const inv = await m5.getInvestment(1);
      expect(inv.lockPeriod).to.equal(3);
    });

    it("should reject NONE lock period", async function () {
      await usdt.connect(alice).approve(await m5.getAddress(), DEPOSIT_AMOUNT);
      await expect(
        m5.connect(alice).depositAndRegister(ethers.ZeroAddress, 0)
      ).to.be.revertedWith("M5: select lock period");
    });
  });

  describe("Deposit & Platform Fee", function () {
    it("should charge 5% platform fee on BASE_PRICE", async function () {
      await usdt.connect(alice).approve(await m5.getAddress(), DEPOSIT_AMOUNT);
      await m5.connect(alice).depositAndRegister(ethers.ZeroAddress, 1);

      const inv = await m5.getInvestment(1);
      // Fee = 10 * 500 / 10000 = 0.5 USDT
      // Investment = 10.5 - 0.5 = 10 USDT... wait
      // Contract: depositAmount = 10.5, platformFee = depositAmount * 500 / 10000 = 0.525
      // investmentAmount = 10.5 - 0.525 = 9.975
      expect(inv.amount).to.equal(ethers.parseEther("9.975"));
    });

    it("should collect platform fees correctly", async function () {
      await usdt.connect(alice).approve(await m5.getAddress(), DEPOSIT_AMOUNT);
      await m5.connect(alice).depositAndRegister(ethers.ZeroAddress, 1);

      const fees = await m5.totalPlatformFees();
      // Fee = 10.5 * 500 / 10000 = 0.525
      expect(fees).to.equal(ethers.parseEther("0.525"));
    });

    it("should pay referral commission from platform fee", async function () {
      // Bob registers first (no referrer)
      await usdt.connect(bob).approve(await m5.getAddress(), DEPOSIT_AMOUNT);
      await m5.connect(bob).depositAndRegister(ethers.ZeroAddress, 1);

      // Alice registers with Bob as referrer
      await usdt.connect(alice).approve(await m5.getAddress(), DEPOSIT_AMOUNT);
      await m5.connect(alice).depositAndRegister(bob.address, 1);

      // Bob should get 10% of platform fee as commission
      const commission = await m5.totalReferralCommissions();
      // Commission = 0.525 * 10% = 0.0525
      expect(commission).to.equal(ethers.parseEther("0.0525"));
    });
  });

  describe("Lock-up Enforcement", function () {
    it("should not allow withdrawal during lock-up", async function () {
      await usdt.connect(alice).approve(await m5.getAddress(), DEPOSIT_AMOUNT);
      await m5.connect(alice).depositAndRegister(ethers.ZeroAddress, 1);

      await expect(m5.connect(alice).withdraw()).to.be.revertedWith("M5: no rewards");
    });

    it("should not allow redemption before lock ends", async function () {
      await usdt.connect(alice).approve(await m5.getAddress(), DEPOSIT_AMOUNT);
      await m5.connect(alice).depositAndRegister(ethers.ZeroAddress, 1);

      await expect(
        m5.connect(alice).redeemInvestment(1)
      ).to.be.revertedWith("M5: lock not ended");
    });
  });

  describe("Redemption Window", function () {
    it("should allow redemption after lock period", async function () {
      await usdt.connect(alice).approve(await m5.getAddress(), DEPOSIT_AMOUNT);
      await m5.connect(alice).depositAndRegister(ethers.ZeroAddress, 1);

      // Fast forward 30 days + 1 second
      await ethers.provider.send("evm_increaseTime", [LOCK_30_DAYS + 1]);
      await ethers.provider.send("evm_mine");

      const balanceBefore = await usdt.balanceOf(alice.address);
      await m5.connect(alice).redeemInvestment(1);
      const balanceAfter = await usdt.balanceOf(alice.address);

      // Investment = 9.975 USDT
      // Yield = 9.975 * 20% = 1.995 USDT
      // Total = 9.975 + 1.995 = 11.97 USDT
      expect(balanceAfter - balanceBefore).to.equal(ethers.parseEther("11.97"));
    });

    it("should not allow redemption after window closes", async function () {
      await usdt.connect(alice).approve(await m5.getAddress(), DEPOSIT_AMOUNT);
      await m5.connect(alice).depositAndRegister(ethers.ZeroAddress, 1);

      // Fast forward 30 days + 7 days (window) + 1 second
      await ethers.provider.send("evm_increaseTime", [LOCK_30_DAYS + 7 * 24 * 60 * 60 + 1]);
      await ethers.provider.send("evm_mine");

      await expect(
        m5.connect(alice).redeemInvestment(1)
      ).to.be.revertedWith("M5: redemption window closed");
    });
  });

  describe("Re-investment", function () {
    it("should allow reinvest after lock period", async function () {
      await usdt.connect(alice).approve(await m5.getAddress(), DEPOSIT_AMOUNT);
      await m5.connect(alice).depositAndRegister(ethers.ZeroAddress, 1);

      // Fast forward 30 days
      await ethers.provider.send("evm_increaseTime", [LOCK_30_DAYS + 1]);
      await ethers.provider.send("evm_mine");

      await m5.connect(alice).reinvestInvestment(1);

      const newInv = await m5.getInvestment(2);
      // New amount = 9.975 + 20% = 9.975 + 1.995 = 11.97
      expect(newInv.amount).to.equal(ethers.parseEther("11.97"));
      expect(newInv.status).to.equal(1); // LOCKED
    });

    it("should auto reinvest when enabled", async function () {
      await usdt.connect(alice).approve(await m5.getAddress(), DEPOSIT_AMOUNT);
      await m5.connect(alice).depositAndRegister(ethers.ZeroAddress, 1);

      // Fast forward 30 days
      await ethers.provider.send("evm_increaseTime", [LOCK_30_DAYS + 1]);
      await ethers.provider.send("evm_mine");

      // Anyone can call autoReinvestExpired
      await m5.autoReinvestExpired();

      const oldInv = await m5.getInvestment(1);
      expect(oldInv.status).to.equal(4); // REINVESTED

      const newInv = await m5.getInvestment(2);
      expect(newInv.amount).to.equal(ethers.parseEther("11.97"));
    });
  });

  describe("Matrix + Lock-up Integration", function () {
    it("should work with rank upgrade + lock-up", async function () {
      // Bob registers (no referrer)
      await usdt.connect(bob).approve(await m5.getAddress(), DEPOSIT_AMOUNT);
      await m5.connect(bob).depositAndRegister(ethers.ZeroAddress, 1);

      // Alice registers with Bob as referrer
      await usdt.connect(alice).approve(await m5.getAddress(), DEPOSIT_AMOUNT);
      await m5.connect(alice).depositAndRegister(bob.address, 1);

      // Charlie registers with Bob as referrer → fills Bob's node
      await usdt.connect(charlie).approve(await m5.getAddress(), DEPOSIT_AMOUNT);
      await m5.connect(charlie).depositAndRegister(bob.address, 1);

      // Bob's node should be full → rank upgrade
      const bobData = await m5.getUserByWallet(bob.address);
      expect(bobData.currentRank).to.equal(2);
    });
  });

  describe("View Functions", function () {
    it("should return correct lock duration", async function () {
      const lock30 = await m5.getLockDuration(1);
      expect(lock30).to.equal(LOCK_30_DAYS);

      const lock90 = await m5.getLockDuration(2);
      expect(lock90).to.equal(LOCK_90_DAYS);

      const lock120 = await m5.getLockDuration(3);
      expect(lock120).to.equal(LOCK_120_DAYS);
    });

    it("should return correct deposit amount", async function () {
      const amount = await m5.getDepositAmount(1);
      expect(amount).to.equal(DEPOSIT_AMOUNT);
    });
  });
});

import { expect } from "chai";
import { ethers } from "hardhat";

describe("MGT System — MGToken + MGTStaking (APY 12% + Lock 30/90/120d)", function () {
  let mgt: any;
  let staking: any;
  let owner: any;
  let alice: any;
  let bob: any;

  const LOCK_30_DAYS = 30 * 24 * 60 * 60;
  const LOCK_90_DAYS = 90 * 24 * 60 * 60;
  const LOCK_120_DAYS = 120 * 24 * 60 * 60;

  beforeEach(async function () {
    [owner, alice, bob] = await ethers.getSigners();

    const MGToken = await ethers.getContractFactory("MGToken");
    mgt = await MGToken.deploy();
    await mgt.waitForDeployment();

    const MGTStaking = await ethers.getContractFactory("MGTStaking");
    staking = await MGTStaking.deploy(await mgt.getAddress());
    await staking.waitForDeployment();

    // Fund staking pool for rewards
    await mgt.transfer(await staking.getAddress(), ethers.parseEther("100000"));

    // Give Alice/Bob MGT
    await mgt.transfer(alice.address, ethers.parseEther("10000"));
    await mgt.transfer(bob.address, ethers.parseEther("10000"));
  });

  describe("MGToken", function () {
    it("should have correct name/symbol and initial supply 1B", async function () {
      expect(await mgt.name()).to.equal("MetaGold Token");
      expect(await mgt.symbol()).to.equal("MGT");
      expect(await mgt.totalSupply()).to.equal(ethers.parseEther("1000000000"));
      // 1B - 100k (staking pool) - 10k alice - 10k bob = 999880000
      expect(await mgt.balanceOf(owner.address)).to.equal(ethers.parseEther("999880000"));
    });

    it("should allow owner to mint", async function () {
      await mgt.mint(alice.address, ethers.parseEther("500"));
      expect(await mgt.balanceOf(alice.address)).to.equal(ethers.parseEther("10500"));
    });

    it("should not allow non-owner to mint", async function () {
      await expect(mgt.connect(alice).mint(alice.address, 100)).to.be.reverted;
    });

    it("should allow burn", async function () {
      await mgt.connect(alice).burn(ethers.parseEther("100"));
      expect(await mgt.balanceOf(alice.address)).to.equal(ethers.parseEther("9900"));
    });
  });

  describe("MGTStaking — Stake", function () {
    it("should stake with 30-day lock", async function () {
      const amount = ethers.parseEther("1000");
      await mgt.connect(alice).approve(await staking.getAddress(), amount);
      await staking.connect(alice).stake(amount, 1); // DAYS_30

      const s = await staking.getStake(1);
      expect(s.amount).to.equal(amount);
      expect(s.lockPeriod).to.equal(1);
      expect(s.status).to.equal(0); // ACTIVE
      expect(s.apyAtStake).to.equal(1200);
    });

    it("should stake with 90 and 120 day locks", async function () {
      const amount = ethers.parseEther("500");
      await mgt.connect(alice).approve(await staking.getAddress(), amount * 2n);
      await staking.connect(alice).stake(amount, 2); // 90
      await staking.connect(alice).stake(amount, 3); // 120

      expect((await staking.getStake(1)).lockPeriod).to.equal(2);
      expect((await staking.getStake(2)).lockPeriod).to.equal(3);
    });

    it("should reject NONE lock period", async function () {
      await mgt.connect(alice).approve(await staking.getAddress(), 100);
      await expect(staking.connect(alice).stake(100, 0)).to.be.revertedWith("MGTStaking: select lock period");
    });

    it("should reject zero amount", async function () {
      await expect(staking.connect(alice).stake(0, 1)).to.be.revertedWith("MGTStaking: zero amount");
    });

    it("should track totalStaked and user stakes", async function () {
      await mgt.connect(alice).approve(await staking.getAddress(), ethers.parseEther("1000"));
      await staking.connect(alice).stake(ethers.parseEther("1000"), 1);
      expect(await staking.getTotalStaked()).to.equal(ethers.parseEther("1000"));
      expect((await staking.getUserStakeIds(alice.address)).length).to.equal(1);
      expect((await staking.getUserStakes(alice.address)).length).to.equal(1);
    });
  });

  describe("MGTStaking — Rewards (APY 12%)", function () {
    it("should calculate pending reward correctly (30d)", async function () {
      const amount = ethers.parseEther("1000");
      await mgt.connect(alice).approve(await staking.getAddress(), amount);
      await staking.connect(alice).stake(amount, 1);

      // reward = 1000 * 1200 * 30 / 365 / 10000 = 9.863... => 9863013698630136 wei
      const pending = await staking.pendingReward(1);
      const expected = (amount * 1200n * 30n) / 365n / 10000n;
      expect(pending).to.equal(expected);
    });

    it("should calculate pending reward for 90d and 120d", async function () {
      const amount = ethers.parseEther("1000");
      await mgt.connect(alice).approve(await staking.getAddress(), amount * 2n);
      await staking.connect(alice).stake(amount, 2);
      await staking.connect(alice).stake(amount, 3);

      const r90 = await staking.pendingReward(1);
      const r120 = await staking.pendingReward(2);
      expect(r90).to.equal((amount * 1200n * 90n) / 365n / 10000n);
      expect(r120).to.equal((amount * 1200n * 120n) / 365n / 10000n);
    });
  });

  describe("MGTStaking — Unstake", function () {
    it("should not allow unstake before lock ends", async function () {
      await mgt.connect(alice).approve(await staking.getAddress(), ethers.parseEther("1000"));
      await staking.connect(alice).stake(ethers.parseEther("1000"), 1);
      await expect(staking.connect(alice).unstake(1)).to.be.revertedWith("MGTStaking: lock not ended");
    });

    it("should allow unstake after lock and pay principal + reward", async function () {
      const amount = ethers.parseEther("1000");
      await mgt.connect(alice).approve(await staking.getAddress(), amount);
      await staking.connect(alice).stake(amount, 1);

      await ethers.provider.send("evm_increaseTime", [LOCK_30_DAYS + 1]);
      await ethers.provider.send("evm_mine");

      const balBefore = await mgt.balanceOf(alice.address);
      await staking.connect(alice).unstake(1);
      const balAfter = await mgt.balanceOf(alice.address);

      const expectedReward = (amount * 1200n * 30n) / 365n / 10000n;
      expect(balAfter - balBefore).to.equal(amount + expectedReward);

      const s = await staking.getStake(1);
      expect(s.status).to.equal(1); // UNSTAKED
    });

    it("should not allow unstake by non-owner", async function () {
      await mgt.connect(alice).approve(await staking.getAddress(), ethers.parseEther("1000"));
      await staking.connect(alice).stake(ethers.parseEther("1000"), 1);
      await ethers.provider.send("evm_increaseTime", [LOCK_30_DAYS + 1]);
      await ethers.provider.send("evm_mine");
      await expect(staking.connect(bob).unstake(1)).to.be.revertedWith("MGTStaking: not owner");
    });

    it("should not allow double unstake", async function () {
      await mgt.connect(alice).approve(await staking.getAddress(), ethers.parseEther("1000"));
      await staking.connect(alice).stake(ethers.parseEther("1000"), 1);
      await ethers.provider.send("evm_increaseTime", [LOCK_30_DAYS + 1]);
      await ethers.provider.send("evm_mine");
      await staking.connect(alice).unstake(1);
      await expect(staking.connect(alice).unstake(1)).to.be.revertedWith("MGTStaking: not active");
    });
  });

  describe("MGTStaking — Admin", function () {
    it("should allow owner to set APY", async function () {
      await staking.setAPY(1500); // 15%
      expect(await staking.apyBps()).to.equal(1500);
    });

    it("should not allow non-owner to set APY", async function () {
      await expect(staking.connect(alice).setAPY(1500)).to.be.reverted;
    });

    it("should reject APY > 50%", async function () {
      await expect(staking.setAPY(6000)).to.be.revertedWith("MGTStaking: apy too high (max 50%)");
    });

    it("should emit APYUpdated", async function () {
      await expect(staking.setAPY(2000)).to.emit(staking, "APYUpdated").withArgs(1200, 2000);
    });

    it("should allow owner to pause and block stakes", async function () {
      await staking.pause();
      await mgt.connect(alice).approve(await staking.getAddress(), 100);
      await expect(staking.connect(alice).stake(100, 1)).to.be.reverted;
      await staking.unpause();
      await staking.connect(alice).stake(100, 1);
      expect((await staking.getStake(1)).amount).to.equal(100);
    });
  });

  describe("MGTStaking — Isolation from M5", function () {
    it("should not interfere with M5Matrix (separate contracts)", async function () {
      // MGT staking should work independently even if M5 exists
      expect(await mgt.name()).to.equal("MetaGold Token");
      expect(await staking.mgt()).to.equal(await mgt.getAddress());
      expect(await staking.apyBps()).to.equal(1200);
    });
  });

  describe("View Functions", function () {
    it("should return lock durations", async function () {
      expect(await staking.getLockDuration(1)).to.equal(LOCK_30_DAYS);
      expect(await staking.getLockDuration(2)).to.equal(LOCK_90_DAYS);
      expect(await staking.getLockDuration(3)).to.equal(LOCK_120_DAYS);
    });

    it("should return contract balance", async function () {
      const bal = await staking.getContractBalance();
      expect(bal).to.equal(ethers.parseEther("100000"));
    });
  });
});

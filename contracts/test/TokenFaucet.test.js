const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("ERC20 Token Faucet", function () {
  let token, faucet;
  let owner, user1, user2;

  const FAUCET_AMOUNT = ethers.parseEther("100");
  const MAX_CLAIM_AMOUNT = ethers.parseEther("1000");
  const COOLDOWN = 24 * 60 * 60;

  beforeEach(async () => {
    [owner, user1, user2] = await ethers.getSigners();

    const Faucet = await ethers.getContractFactory("TokenFaucet");
    faucet = await Faucet.deploy(ethers.ZeroAddress);
    await faucet.waitForDeployment();

    const Token = await ethers.getContractFactory("FaucetToken");
    token = await Token.deploy(await faucet.getAddress());
    await token.waitForDeployment();
  });

  /* -------------------------------------------------- */
  /* Deployment                                         */
  /* -------------------------------------------------- */

  it("Should deploy with correct admin", async () => {
    expect(await faucet.admin()).to.equal(owner.address);
  });

  it("Token should start with zero supply", async () => {
    expect(await token.totalSupply()).to.equal(0n);
  });

  /* -------------------------------------------------- */
  /* Successful Claim                                   */
  /* -------------------------------------------------- */

  it("User can successfully claim tokens", async () => {
    await faucet.connect(user1).requestTokens();

    expect(await token.balanceOf(user1.address))
      .to.equal(FAUCET_AMOUNT);

    expect(await faucet.totalClaimed(user1.address))
      .to.equal(FAUCET_AMOUNT);
  });

  /* -------------------------------------------------- */
  /* Cooldown Enforcement                               */
  /* -------------------------------------------------- */

  it("Should revert if user claims before cooldown", async () => {
    await faucet.connect(user1).requestTokens();

    await expect(
      faucet.connect(user1).requestTokens()
    ).to.be.revertedWith("Cooldown period not elapsed");
  });

  it("User can claim again after cooldown", async () => {
    await faucet.connect(user1).requestTokens();

    await ethers.provider.send("evm_increaseTime", [COOLDOWN + 1]);
    await ethers.provider.send("evm_mine");

    await faucet.connect(user1).requestTokens();

    expect(await token.balanceOf(user1.address))
      .to.equal(FAUCET_AMOUNT * 2n);
  });

  /* -------------------------------------------------- */
  /* Lifetime Limit Enforcement                         */
  /* -------------------------------------------------- */

  it("Should revert when lifetime limit exceeded", async () => {
    for (let i = 0; i < 10; i++) {
      await faucet.connect(user1).requestTokens();
      await ethers.provider.send("evm_increaseTime", [COOLDOWN + 1]);
      await ethers.provider.send("evm_mine");
    }

    await expect(
      faucet.connect(user1).requestTokens()
    ).to.be.revertedWith("Lifetime claim limit reached");
  });

  /* -------------------------------------------------- */
  /* Pause Mechanism                                    */
  /* -------------------------------------------------- */

  it("Admin can pause the faucet", async () => {
    await faucet.setPaused(true);
    expect(await faucet.isPaused()).to.equal(true);
  });

  it("Non-admin cannot pause the faucet", async () => {
    await expect(
      faucet.connect(user1).setPaused(true)
    ).to.be.revertedWith("Only admin");
  });

  it("Should revert claims when paused", async () => {
    await faucet.setPaused(true);

    await expect(
      faucet.connect(user1).requestTokens()
    ).to.be.revertedWith("Faucet is paused");
  });

  /* -------------------------------------------------- */
  /* Multiple Users                                     */
  /* -------------------------------------------------- */

  it("Multiple users can claim independently", async () => {
    await faucet.connect(user1).requestTokens();
    await faucet.connect(user2).requestTokens();

    expect(await token.balanceOf(user1.address))
      .to.equal(FAUCET_AMOUNT);

    expect(await token.balanceOf(user2.address))
      .to.equal(FAUCET_AMOUNT);
  });

  /* -------------------------------------------------- */
  /* Events                                             */
  /* -------------------------------------------------- */

  it("Emits TokensClaimed event", async () => {
    await expect(
      faucet.connect(user1).requestTokens()
    )
      .to.emit(faucet, "TokensClaimed")
      .withArgs(user1.address, FAUCET_AMOUNT, await anyValue);
  });
});

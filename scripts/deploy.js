async function main() {
  const Faucet = await ethers.getContractFactory("TokenFaucet");
  const Token = await ethers.getContractFactory("FaucetToken");

  const faucet = await Faucet.deploy(ethers.ZeroAddress);
  await faucet.waitForDeployment();

  const token = await Token.deploy(await faucet.getAddress());
  await token.waitForDeployment();

  console.log("Token:", await token.getAddress());
  console.log("Faucet:", await faucet.getAddress());
}

main().catch(console.error);

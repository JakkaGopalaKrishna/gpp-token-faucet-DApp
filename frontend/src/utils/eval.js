import { ethers } from "ethers";
import TokenABI from "../abi/FaucetToken.json";
import FaucetABI from "../abi/TokenFaucet.json";

const provider = new ethers.BrowserProvider(window.ethereum);

const getSigner = async () => provider.getSigner();

const getToken = async () =>
  new ethers.Contract(
    import.meta.env.VITE_TOKEN_ADDRESS,
    TokenABI,
    await getSigner()
  );

const getFaucet = async () =>
  new ethers.Contract(
    import.meta.env.VITE_FAUCET_ADDRESS,
    FaucetABI,
    await getSigner()
  );

window.__EVAL__ = {
  connectWallet: async () => {
    const [addr] = await window.ethereum.request({
      method: "eth_requestAccounts"
    });
    return addr;
  },

  requestTokens: async () => {
    const faucet = await getFaucet();
    const tx = await faucet.requestTokens();
    await tx.wait();
    return tx.hash;
  },

  getBalance: async (address) => {
    const token = await getToken();
    return (await token.balanceOf(address)).toString();
  },

  canClaim: async (address) => {
    const faucet = await getFaucet();
    return await faucet.canClaim(address);
  },

  getRemainingAllowance: async (address) => {
    const faucet = await getFaucet();
    return (await faucet.remainingAllowance(address)).toString();
  },

  getContractAddresses: async () => ({
    token: import.meta.env.VITE_TOKEN_ADDRESS,
    faucet: import.meta.env.VITE_FAUCET_ADDRESS
  })
};

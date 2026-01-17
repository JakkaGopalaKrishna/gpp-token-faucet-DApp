import { useEffect, useState } from "react";
import { formatSeconds } from "../utils/format";

const COOLDOWN = 24 * 60 * 60; // seconds

export default function FaucetPanel({ address }) {
  const [canClaim, setCanClaim] = useState(false);
  const [remaining, setRemaining] = useState(0);
  const [cooldown, setCooldown] = useState(0);
  const [loading, setLoading] = useState(false);

  const refresh = async () => {
    const faucet = await window.__EVAL__;
    const can = await faucet.canClaim(address);
    const allowance = await faucet.getRemainingAllowance(address);

    // Read lastClaimAt directly from chain
    const provider = new window.ethers.BrowserProvider(window.ethereum);
    const faucetContract = new window.ethers.Contract(
      (await faucet.getContractAddresses()).faucet,
      window.FaucetABI,
      provider
    );

    const last = await faucetContract.lastClaimAt(address);
    const now = Math.floor(Date.now() / 1000);

    const remainingCooldown = Math.max(
      0,
      Number(last) + COOLDOWN - now
    );

    setCooldown(remainingCooldown);
    setRemaining(allowance);
    setCanClaim(can);
  };

  useEffect(() => {
    refresh();
    const i = setInterval(refresh, 1000);
    return () => clearInterval(i);
  }, []);

  const claim = async () => {
    setLoading(true);
    try {
      await window.__EVAL__.requestTokens();
      await refresh();
    } catch (err) {
      alert(err.message);
    }
    setLoading(false);
  };

  return (
    <div style={{ marginTop: 20 }}>
      <p>Remaining Allowance: {remaining}</p>
      <p>Cooldown: {formatSeconds(cooldown)}</p>

      <button
        onClick={claim}
        disabled={!canClaim || loading}
      >
        {loading ? "Processing..." : "Request Tokens"}
      </button>
    </div>
  );
}

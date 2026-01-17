import { useState } from "react";
import FaucetPanel from "./components/FaucetPanel";
import "./utils/eval";

function App() {
  const [address, setAddress] = useState(null);

  const connect = async () => {
    const addr = await window.__EVAL__.connectWallet();
    setAddress(addr);
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>ERC-20 Faucet</h2>

      {!address ? (
        <button onClick={connect}>Connect Wallet</button>
      ) : (
        <>
          <p>Connected: {address}</p>
          <FaucetPanel address={address} />
        </>
      )}
    </div>
  );
}

export default App;

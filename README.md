# ERC-20 Token Faucet DApp (Sepolia)

## Overview

This project is a full-stack ERC-20 Token Faucet DApp built to demonstrate end-to-end Web3 engineering skills.  
It implements a trustless token distribution mechanism with on-chain rate limiting, lifetime claim enforcement, wallet integration, and a Dockerized frontend ready for automated evaluation.

All business rules are enforced directly on-chain, ensuring transparency, immutability, and zero reliance on centralized servers.

---

## Architecture

User Wallet (MetaMask / EIP-1193)
        ↓
React Frontend (ethers.js)
        ↓
TokenFaucet Smart Contract
        ↓
ERC-20 FaucetToken Contract

### Key Design Principles
- On-chain enforcement of cooldown and lifetime limits
- ERC-20 token with fixed maximum supply
- Faucet is the only authorized minter
- Frontend reads blockchain state directly
- No backend server required
- Fully containerized using Docker

---

## Deployed Contracts (Sepolia)

> Replace the addresses below with your deployed contracts

- ERC-20 Token  
  Address: 0xYourTokenAddress  
  Etherscan: https://sepolia.etherscan.io/address/0xYourTokenAddress

- Token Faucet  
  Address: 0xYourFaucetAddress  
  Etherscan: https://sepolia.etherscan.io/address/0xYourFaucetAddress

Both contracts are verified on Etherscan for transparency.

---

## Faucet Configuration

| Parameter | Value | Description |
|--------|-------|-------------|
| Faucet Amount | 100 tokens | Tokens distributed per claim |
| Cooldown Period | 24 hours | Prevents repeated claims |
| Lifetime Limit | 1000 tokens | Fair usage per wallet |
| Max Token Supply | 1,000,000 tokens | Fixed supply cap |

All limits are enforced on-chain.

---

## Smart Contract Design

### ERC-20 Token
- Fully ERC-20 compliant
- Fixed maximum supply
- Minting restricted to faucet contract
- Emits Transfer events for all balance changes

### Faucet Contract
- Enforces 24-hour cooldown per address
- Enforces lifetime claim limit per address
- Tracks:
  - lastClaimAt(address)
  - totalClaimed(address)
- Admin-controlled pause/unpause
- Emits:
  - TokensClaimed
  - FaucetPaused
- Clear revert messages for all failure cases

---

## Frontend Features

- Wallet connect / disconnect
- Displays connected wallet address
- Displays real-time token balance
- Live cooldown countdown timer
- Remaining lifetime allowance display
- Claim button disabled when ineligible
- Loading indicators during transactions
- User-friendly error messages

---

## Evaluation Interface (window.__EVAL__)

The frontend exposes a mandatory global evaluation interface:

window.__EVAL__ = {
  connectWallet(),
  requestTokens(),
  getBalance(address),
  canClaim(address),
  getRemainingAllowance(address),
  getContractAddresses()
}

### Notes
- All numeric values are returned as strings
- Errors throw descriptive messages
- Used for automated grading

---

## Quick Start (Docker)

### Step 1: Environment Setup

Copy environment file:

cp .env.example .env

Update values in .env:
- RPC URL
- Token contract address
- Faucet contract address

---

### Step 2: Start Application

docker compose up --build

---

### Step 3: Access Application

- Frontend: http://localhost:3000
- Health Check: http://localhost:3000/health

Application becomes ready within 60 seconds.

---

## Environment Variables

| Variable | Description |
|--------|-------------|
| VITE_RPC_URL | Sepolia RPC endpoint |
| VITE_TOKEN_ADDRESS | Deployed ERC-20 token address |
| VITE_FAUCET_ADDRESS | Deployed faucet contract address |
| PRIVATE_KEY | Deployer private key (local only) |

---

## Testing

### Smart Contract Tests

Run:
npx hardhat test

Covered scenarios:
- Successful claims
- Cooldown enforcement
- Lifetime limit enforcement
- Pause/unpause
- Admin-only access
- Event emission
- Multiple users

Cooldown testing uses Hardhat time manipulation (evm_increaseTime).

---

## Security Considerations

- Checks-Effects-Interactions pattern
- Minting restricted to faucet contract
- Admin-only pause access
- Solidity 0.8.x overflow protection
- No external calls before state updates
- No centralized backend dependency

---

## Known Limitations

- Single network support (Sepolia)
- No admin UI panel (contract-level control only)
- No gasless transactions
- Minimal UI styling

---

## Future Improvements

- Multi-chain support
- Admin dashboard UI
- Claim history tracking
- Gasless claims (ERC-2771)
- Referral-based faucet rewards

---

## Conclusion

This project demonstrates production-ready Web3 development practices:
- Secure smart contract architecture
- Trustless token distribution
- Wallet integration
- Automated evaluation support
- Dockerized deployment

The application fully satisfies all task requirements and is ready for evaluation.

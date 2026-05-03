# VEIL — FHE Privacy Wallet

## Shield Everything. Trust Nothing.

---

### The Problem

Every Ethereum wallet is a glass box. MetaMask has over 100 million users. Every one has their complete financial history permanently exposed. Balances are public. Transactions are indexed. Amounts are visible. Every payment, every token, every wallet interaction archived forever on a public ledger anyone can query.

This is not theoretical. MEV bots extract over $900 million annually from visible pending transactions. Employees receiving on-chain salaries have compensation exposed to colleagues. Companies reveal vendor relationships to anyone with a block explorer. ZK mixers face OFAC sanctions. MPC requires all parties online. TEE shifts trust to hardware. Banks provide balance privacy as a default. Crypto does not.

VEIL closes this gap.

---

### What VEIL Does

VEIL is a Chrome extension wallet built on **Fhenix CoFHE** — Fully Homomorphic Encryption on EVM. FHE lets the blockchain compute on ciphertext without decrypting it. Adding two encrypted balances produces an encrypted sum. The contract never knows what value it processes. Every balance, every transfer, every participant stays hidden at the contract layer.

**Shield.** Deposit ETH or USDC into FHERC20 wrapper contracts. Your balance becomes a `euint64` ciphertext in contract state. Block explorers show `0.7984` — never your real number.

**Send privately.** Transfers route through VeilPool. On-chain `msg.sender` is the pool contract, not your wallet. The recipient is a one-time ERC-5564 stealth address. The amount is ciphertext. Sender hidden. Receiver hidden. Amount hidden. All three simultaneously.

**Reveal to yourself only.** Click the eye icon. VEIL calls `decryptForView` with your personal view key off-chain. Nothing touches the blockchain. Only you hold the key. The result auto-clears after thirty seconds.

**Unshield.** Recover original tokens in three steps: `unshield()` burns the position, `decryptForTx()` produces a CoFHE-signed proof, `claimUnshielded()` releases tokens. The wallet handles all three automatically.

---

### Three Privacy Layers

**Amount privacy** — FHE `euint64` on-chain state. The CoFHE network processes arithmetic on encrypted values. No node, no contract, no block explorer ever sees a plaintext number.

**Sender privacy** — VeilPool. The pool is `msg.sender` on the FHERC20 transfer call, so on-chain records show the pool address. The real originator is never recorded.

**Receiver privacy** — ERC-5564 stealth addresses. Every send derives a one-time address from the recipient's published stealth meta-address (ERC-6538). Funds arrive at an address the recipient has never published anywhere.

---

### Security

Keys are encrypted with AES-256-GCM via the Web Crypto API. The encryption key is derived from your password using PBKDF2 with 100,000 iterations. Encrypted vault lives in `chrome.storage.local`. Session keys live only in `chrome.storage.session`, which Chrome wipes when the browser closes. VEIL never transmits key material to any server. All signing, FHE operations, and decryption happen inside the extension service worker. Non-custodial by code.

---

### Wallet Features

- 12-word BIP-39 seed phrase with mandatory backup confirmation before first use
- Import via seed phrase (12 or 24 words) or raw private key
- Portfolio home screen with ETH, sETH, and sUSDC balances
- Privacy mode that masks all balances until you choose to reveal
- Gas fee estimation shown in every confirm modal before any transaction
- Transaction history with filter pills: All, Encrypt, Decrypt, Send
- Real-time pending-to-confirmed tracking, polling every five seconds when transactions are in flight
- Side panel mode — persistent browser sidebar identical to MetaMask
- Export seed phrase from Settings with password re-authentication
- Auto-lock after 15 minutes of inactivity using the Chrome Alarms API

---

### On-Chain Contracts (Ethereum Sepolia)

**ShieldedETH** (`0x67Bd74B10FB700d81546721612ddf9b8b9c3c286`) — FHERC20NativeWrapper. Accepts native ETH via `shieldNative()`, mints encrypted equivalents at 1:1,000,000 ratio. Unshield returns ETH via the three-step claim flow.

**ShieldedUSDC** (`0x1bc67523a6eB6048352454ca049cd5bfF576e1E1`) — FHERC20ERC20Wrapper. Wraps any ERC-20 using approve-and-shield, producing encrypted token equivalents.

**VeilPool** (`0x12AC68ED62B2028D23A8E55B3D4d555dB492C668`) — Privacy pool. Routes sends where on-chain sender is the pool, not the user. Insufficient funds silently transfer zero — no revert, no information leak.

**StealthAnnouncer** (`0x548D421F18A871cC78De8121474E6577Fa69fd86`) — ERC-5564. Emits announcements so recipients scan for funds using their private scan key.

**VeilRegistry** (`0xee6bd31483a0A263c530c87076C15526A92f954D`) — ERC-6538. On-chain registry where users publish stealth meta-addresses.

All five inherit from official Fhenix protocol libraries. No custom cryptographic implementations.

---

### Market

The total crypto market exceeds $3.1 trillion. Every participant is fully exposed. Railgun showed demand with $100 million TVL. Tornado Cash reached $7.6 billion. MetaMask has 100 million users with zero balance privacy. VEIL is the only FHE wallet extension on any EVM chain. The category is empty.

---

### Roadmap

**Wave 2 — Shipped.** Chrome extension with Shield, Private Send, stealth addresses, seed phrase backup, side panel, transaction history, gas estimation, pending tracking.

**Wave 3 — In progress.** Chrome Web Store public listing, full unshield flow, multi-token support.

**Wave 4 — Planned.** dApp bridge with EIP-1193 provider, cross-chain shielding.

**Wave 5 — Planned.** Mobile wallet, portfolio analytics, DAO governance for VeilPool.

---

Built on Fhenix CoFHE · ERC-7984 · ERC-5564 · ERC-6538 · Chrome MV3 · React 19 · viem 2.48.8

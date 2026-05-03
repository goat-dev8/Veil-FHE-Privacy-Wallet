<div align="center">
  <img src="extension/public/icons/icon128.png" width="80" alt="VEIL logo" />
  <h1>VEIL — FHE Privacy Wallet</h1>
  <p><strong>Shield Everything. Trust Nothing.</strong></p>
  <p>The first FHE-powered Chrome extension wallet for EVM. Encrypted balances. Anonymous transfers. Stealth addresses.</p>

  <p>
    <a href="https://chrome.google.com/webstore/detail/veil-privacy-wallet/ncibadieapfimgomiamfilejkbakkknm"><img src="https://img.shields.io/badge/Chrome_Web_Store-Pending_Review-7C3AED?style=flat-square&logo=googlechrome&logoColor=white" /></a>
    <a href="https://github.com/goat-dev8/Veil-FHE-Privacy-Wallet/releases"><img src="https://img.shields.io/github/v/release/goat-dev8/Veil-FHE-Privacy-Wallet?style=flat-square&color=7C3AED" /></a>
    <img src="https://img.shields.io/badge/Built_on-Fhenix_CoFHE-9333EA?style=flat-square" />
    <img src="https://img.shields.io/badge/Chrome-MV3-4527C8?style=flat-square&logo=googlechrome" />
    <img src="https://img.shields.io/badge/Network-Ethereum_Sepolia-627EEA?style=flat-square" />
  </p>
</div>

---

## What is VEIL?

VEIL is a Chrome browser extension wallet that brings full on-chain privacy to Ethereum using **Fully Homomorphic Encryption (FHE)**. Your token balances are stored as `euint64` ciphertext on-chain. Block explorers, analytics tools, and MEV bots see nothing real.

Unlike mixers (which pool funds and face sanctions) or ZK systems (which require trusted setups), VEIL uses **Fhenix CoFHE** to compute directly on ciphertext. No pooling. No trusted setup. Standard EVM accounts.

---

## Privacy Layers

| Layer | How | Result |
|---|---|---|
| **Amount** | FHE `euint64` on-chain balance | Block explorer sees `0.7984`, not your real balance |
| **Sender** | VeilPool routes transfers | On-chain sender = `VeilPool`, never your address |
| **Receiver** | ERC-5564 stealth addresses | Receiver = one-time stealth key, not your real wallet |

All three active simultaneously per transaction.

---

## Features

- **Create wallet** — generates 12-word BIP-39 seed phrase, shows backup screen
- **Import wallet** — import via seed phrase (12/24 words) or raw private key
- **Shield ETH / USDC** — wrap into FHE-encrypted `euint64` on-chain balance
- **Private Send** — route through VeilPool with stealth recipient address
- **Balance Reveal** — off-chain `decryptForView` with your view key; only you see the number
- **Unshield ETH** — 3-step on-chain claim: `unshield()` → `decryptForTx()` → `claimUnshielded()`
- **Gas estimation** — live fee preview before every confirm modal
- **Transaction history** — filter by type, real-time pending → confirmed tracking
- **Side panel mode** — open as persistent sidebar (MetaMask-style)
- **Export seed phrase** — password-protected reveal from Settings
- **Auto-lock** — clears session keys after 15 minutes of inactivity
- **AES-256-GCM vault** — all keys encrypted locally, never transmitted

---

## Install (Testnet — Right Now)

### Option A — Chrome Web Store (coming soon)
Extension is pending review. Once approved, install at:
`https://chrome.google.com/webstore/detail/veil-privacy-wallet/ncibadieapfimgomiamfilejkbakkknm`

### Option B — Manual Load (available today)

1. Go to [Releases](https://github.com/goat-dev8/Veil-FHE-Privacy-Wallet/releases) → download `veil-extension.zip`
2. Unzip the file
3. Open Chrome → `chrome://extensions` → enable **Developer mode**
4. Click **Load unpacked** → select the unzipped folder
5. Click the puzzle icon → pin **VEIL**

---

## Testing the Wallet — Step by Step

### Prerequisites
- Chrome browser
- Free Sepolia ETH from [sepoliafaucet.com](https://sepoliafaucet.com) or [Alchemy faucet](https://www.alchemy.com/faucets/ethereum-sepolia)

### Step 1 — Create Your Wallet
1. Open VEIL → click **Create New Wallet**
2. Set a strong password
3. Write down your **12-word seed phrase** → check the confirmation box
4. Home tab shows your ETH balance

### Step 2 — Get Testnet ETH
1. Copy your address from the VEIL header
2. Paste it at [sepoliafaucet.com](https://sepoliafaucet.com) and request ETH
3. Wait ~30 seconds → click Refresh in VEIL

### Step 3 — Shield ETH
1. Click **Shield** tab → enter amount (e.g. `0.01`)
2. Review the confirm modal — gas fee is shown
3. Click **Confirm**
4. Go to **History** tab — watch `Pending` → `Confirmed`
5. Click the **eye icon** next to sETH → enter password → see your encrypted balance

### Step 4 — Private Send
1. Click **Send** tab → switch to **Private Send**
2. Enter a destination address and amount
3. Confirm — routes through VeilPool
4. On Etherscan, sender shows as `VeilPool`, not your address

### Step 5 — Unshield
1. Click **Shield** tab → switch to **Unshield**
2. Enter amount → Confirm
3. 3-step process runs: `unshield()` → `decryptForTx()` → `claimUnshielded()`
4. ETH restored to your balance in ~30 seconds

### Step 6 — Backup Seed Phrase
1. Click the **gear icon** → Security → **Backup Seed Phrase**
2. Enter your password → 12 words revealed
3. Copy and store securely

---

## Deployed Contracts (Ethereum Sepolia)

| Contract | Address |
|---|---|
| ShieldedETH | [`0x67Bd74B10FB700d81546721612ddf9b8b9c3c286`](https://sepolia.etherscan.io/address/0x67Bd74B10FB700d81546721612ddf9b8b9c3c286) |
| ShieldedUSDC | [`0x1bc67523a6eB6048352454ca049cd5bfF576e1E1`](https://sepolia.etherscan.io/address/0x1bc67523a6eB6048352454ca049cd5bfF576e1E1) |
| VeilPool | [`0x12AC68ED62B2028D23A8E55B3D4d555dB492C668`](https://sepolia.etherscan.io/address/0x12AC68ED62B2028D23A8E55B3D4d555dB492C668) |
| StealthAnnouncer | [`0x548D421F18A871cC78De8121474E6577Fa69fd86`](https://sepolia.etherscan.io/address/0x548D421F18A871cC78De8121474E6577Fa69fd86) |
| VeilRegistry | [`0xee6bd31483a0A263c530c87076C15526A92f954D`](https://sepolia.etherscan.io/address/0xee6bd31483a0A263c530c87076C15526A92f954D) |

---

## Architecture

```
Browser Extension (Chrome MV3)
├── popup.html            React 19 UI — Shield, Send, Receive, History, Settings
├── service-worker.ts     All wallet logic — key management, CoFHE, signing
└── content-script.ts     window.veil EIP-1193 provider for dApps

Smart Contracts (Solidity 0.8.25)
├── ShieldedETH.sol       FHERC20NativeWrapper — wraps native ETH
├── ShieldedUSDC.sol      FHERC20ERC20Wrapper  — wraps ERC20 tokens
├── VeilPool.sol          Privacy pool — breaks sender-receiver link
├── StealthAnnouncer.sol  ERC-5564 stealth announcements
└── VeilRegistry.sol      ERC-6538 stealth meta-address registry

Key Technologies
├── Fhenix CoFHE SDK 0.5.2   — FHE encryption engine
├── viem 2.48.8               — EVM client + key derivation
├── React 19 + Vite           — Extension UI
├── Web Crypto API (AES-256)  — Local key encryption
└── chrome.storage.session    — Session key storage (auto-cleared)
```

---

## Build from Source

```bash
# Extension
cd extension && npm install && npx vite build

# Frontend (marketing site)
cd frontend && npm install && npm run dev

# Contracts
npm install && npx hardhat compile
```

---

## Security

- Keys encrypted with **AES-256-GCM** via Web Crypto API
- Session keys in `chrome.storage.session` — **wiped on browser close**
- All signing happens locally — no external servers
- `decryptForView` is off-chain — balance reveal never touches the blockchain

---

## Roadmap

| Wave | Status | Scope |
|---|---|---|
| Wave 2 | ✅ Shipped | Extension · Shield · Private Send · Stealth · Side panel · Seed phrase |
| Wave 3 | 🔄 In progress | Chrome Web Store · Gas estimation · Pending TX tracking · Unshield |
| Wave 4 | 📋 Planned | dApp Bridge (EIP-1193) · Cross-chain shielding |
| Wave 5 | 📋 Planned | Mobile · Portfolio analytics · DAO governance |

---

## License

MIT · Built on [Fhenix CoFHE](https://fhenix.io) · [ERC-7984](https://eips.ethereum.org/EIPS/eip-7984) · [ERC-5564](https://eips.ethereum.org/EIPS/eip-5564) · [ERC-6538](https://eips.ethereum.org/EIPS/eip-6538)

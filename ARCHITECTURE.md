# VEIL — System Architecture

---

## Overview

VEIL is a Chrome Manifest V3 browser extension that wraps standard EVM tokens into FHERC20 encrypted equivalents using Fhenix CoFHE, then routes transfers through a **VeilPool** (hides sender) to **stealth addresses** (hides receiver) with **encrypted amounts** (hides amount). Three-layer architecture: Extension (popup + service worker + content script), Smart Contracts (official FHERC20 wrappers + privacy pool + stealth announcer on 3 chains), and CoFHE Coprocessor.

---

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                   VEIL BROWSER EXTENSION                     │
│                  (Chrome Manifest V3)                         │
│                                                               │
│  ┌────────────┐   ┌──────────────┐   ┌───────────────────┐  │
│  │  Popup UI   │   │ Service Worker│   │  Content Script    │  │
│  │  React 18   │   │ (Background)  │   │  (Page Injector)   │  │
│  │             │   │               │   │                    │  │
│  │ Shield/Send │   │ Key Store     │   │ window.veil        │  │
│  │ Receive/    │   │ @cofhe/sdk    │   │ EIP-1193 provider  │  │
│  │ Unshield    │   │ TX Signing    │   │ dApp bridge        │  │
│  │ Portfolio   │   │ Encrypt/      │   │                    │  │
│  │ Activity    │   │ Decrypt ops   │   │                    │  │
│  └──────┬──────┘   └──────┬───────┘   └────────┬───────────┘  │
│         └─────────────────┴────────────────────┘               │
└────────────────────────────┬───────────────────────────────────┘
                             │
          ┌──────────────────┼──────────────────┐
          ▼                  ▼                  ▼
   ┌────────────┐   ┌────────────┐   ┌────────────┐
   │ ARB SEPOLIA │   │ ETH SEPOLIA│   │BASE SEPOLIA│
   │   421614   │   │  11155111  │   │   84532    │
   │            │   │            │   │            │
   │ShieldedETH │   │ShieldedETH │   │ShieldedETH │
   │ShieldedUSDC│   │ShieldedUSDC│   │ShieldedUSDC│
   │VeilPool    │   │VeilPool    │   │VeilPool    │
   │StealthAnnc │   │StealthAnnc │   │StealthAnnc │
   │VeilRegistry│   │VeilRegistry│   │VeilRegistry│
   └─────┬──────┘   └─────┬─────┘   └─────┬──────┘
         └─────────────────┴───────────────┘
                           │
              ┌────────────┴────────────┐
              │   FHENIX CoFHE           │
              │   Threshold Decryption   │
              │   5-MPC Network          │
              └──────────────────────────┘
```

---

## Extension Architecture (Manifest V3)

### Service Worker (background.ts)
The persistent background context. Handles all sensitive operations.

**Responsibilities:**
- Key management: Private key stored AES-encrypted in `chrome.storage.local`, decrypted with user password in-memory
- `@cofhe/sdk` client initialization per chain
- Transaction signing via viem
- Encryption: `cofhe.encryptInputs([Encryptable.uint64(amount)]).execute()`
- Decryption: `cofhe.decryptForView(ctHash).withPermit().execute()`
- Chain management: switching between Arb/Eth/Base Sepolia
- State: balances, pending claims, contacts, activity log

### Popup UI (React 18 + Vite)
The user-facing interface rendered when clicking the extension icon.

**Views:**
1. **Lock Screen** — Password entry to decrypt keystore
2. **Home** — Shielded balance per token, chain selector, quick actions
3. **Shield** — Token selector + amount → wrap into FHERC20
4. **Send** — Recipient + amount → encrypted confidentialTransfer
5. **Receive** — Address display + QR code
6. **Unshield** — 3-step claim flow with progress stepper
7. **Activity** — Transaction history (ciphertext hashes, timestamps)
8. **Settings** — Network, security, backup, auto-lock timer

### Content Script (inject.ts)
Injected into web pages for dApp integration.

**Provides:** `window.veil` — EIP-1193 compatible provider
- `veil.request({ method: 'eth_requestAccounts' })`
- `veil.request({ method: 'veil_shieldedTransfer', params: [...] })`
- Permission popup for every sensitive operation

---

## Smart Contracts (Official FHERC20 Wrappers)

### ShieldedETH.sol
```solidity
import { FHERC20NativeWrapper } from
    "@fhenixprotocol/confidential-contracts/contracts/FHERC20/extensions/FHERC20NativeWrapper.sol";

contract ShieldedETH is FHERC20NativeWrapper {
    constructor(address wethAddress)
        FHERC20NativeWrapper(wethAddress, "Shielded ETH", "sETH")
    {}
}
```

**Inherited functions:**
- `shieldNative(to)` payable — ETH → sETH
- `confidentialTransfer(to, InEuint64)` — encrypted send
- `unshield(from, to, amount)` — burn + create claim
- `claimUnshielded(requestId, plaintext, proof)` — claim ETH
- `confidentialBalanceOf(account)` — returns euint64

### ShieldedUSDC.sol
```solidity
import { FHERC20ERC20Wrapper } from
    "@fhenixprotocol/confidential-contracts/contracts/FHERC20/extensions/FHERC20ERC20Wrapper.sol";

contract ShieldedUSDC is FHERC20ERC20Wrapper {
    constructor(IERC20 usdc)
        FHERC20ERC20Wrapper(usdc, "Shielded USDC", "sUSDC")
    {}
}
```

**Inherited functions:**
- `shield(to, amount)` — USDC → sUSDC (requires approve)
- Same confidentialTransfer, unshield, claim as ShieldedETH

### VeilPool.sol — Privacy Pool (SENDER PRIVACY)
- `deposit(InEuint64)` — move FHERC20 into pool
- `privateSend(stealthAddr, InEuint64)` — send from pool (sender = pool, not user)
- `withdraw(InEuint64)` — withdraw from pool back to user
- `poolBalanceOf(user)` — encrypted pool balance

### StealthAnnouncer.sol — ERC-5564 Stealth (RECEIVER PRIVACY)
- `announce(schemeId, stealthAddr, ephemeralPubKey, metadata)` — emit announcement
- Receiver scans Announcement events with viewing key to detect incoming

### VeilRegistry.sol — Contact Registry + Stealth Meta
- `setNickname(string)` — set own display name
- `setStealthMetaAddress(bytes)` — store stealth meta-address (ERC-6538)
- `addContact(address, string)` — add labeled contact
- `getContacts(address)` — get contact list

---

## Data Flows

### Shield Flow
```
User → "Shield 1 ETH"
  → Extension signs shieldNative(userAddress, { value: 1e18 })
  → Contract: _mint(user, adjustedAmount)
    → FHE.asEuint64(value)
    → FHE.allowThis(balance)
    → FHE.allow(balance, user)
  → Balance: euint64 ciphertext (only user can decrypt)
  → Indicator: 0.7984 (block explorer sees this, NOT 1 ETH)
```

### Send Flow (FULL PRIVACY: sender + receiver + amount ALL hidden)
```
User → "Send 0.5 sETH to Bob privately"
  → Extension: looks up Bob's stealth meta-address from VeilRegistry
  → Extension: generates one-time stealth address + ephemeral keypair
  → Extension: cofhe.encryptInputs([Encryptable.uint64(500000n)]).execute()
  → Extension: signs VeilPool.privateSend(stealthAddr, encryptedAmount)
    → Pool calls token.confidentialTransfer(stealthAddr, encAmount)
    → On-chain msg.sender = VeilPool (NOT Alice)
  → Extension: signs StealthAnnouncer.announce(schemeId, stealthAddr, ephemeralPubKey)
  → Block explorer: FROM=VeilPool(0xPP), TO=0x7f3a...(stealth), VALUE=[ciphertext]
  → SENDER: hidden (pool). RECEIVER: hidden (stealth). AMOUNT: hidden (FHE).
```

### Unshield Flow (3-step)
```
Step 1: unshield(user, user, 500000)
  → Burns 500000 sETH (FHERC20)
  → FHE.allowPublic(burnedAmount) — allows public decrypt
  → Creates Claim { to, ctHash, requestedAmount }

Step 2: decryptForTx(ctHash).withoutPermit().execute()
  → CoFHE threshold network decrypts
  → Returns { decryptedValue: 500000, signature: 0x... }

Step 3: claimUnshielded(ctHash, 500000, signature)
  → Contract: FHE.verifyDecryptResult()
  → Transfers 0.5 ETH to user
  → Claim marked as completed
```

### Balance Reveal Flow
```
User clicks "Reveal Balance"
  → Extension: cofhe.decryptForView(ctHash, FheTypes.Uint64).withPermit().execute()
  → CoFHE returns plaintext to extension ONLY (off-chain)
  → Popup shows "0.5 sETH" with animation
  → Auto-locks after 30 seconds
  → NEVER touches blockchain
```

---

## FHE Operations Used

| Operation | Contract | Purpose |
|-----------|----------|---------|
| `FHE.asEuint64(InEuint64)` | Wrapper | Convert encrypted client input |
| `FHE.asEuint64(uint64)` | Wrapper | Trivially encrypt on mint |
| `FHE.add(a, b)` | _update | Add to recipient balance |
| `FHE.sub(a, b)` | _update | Subtract from sender |
| `FHE.select(c, a, b)` | _update | Privacy-preserving balance check |
| `FHE.lte(a, b)` | _update | Sufficient balance? (ebool) |
| `FHE.allowThis(h)` | _update | Contract retains compute |
| `FHE.allow(h, addr)` | _update | Grant user decrypt on own balance |
| `FHE.allowPublic(h)` | unshield | Allow public decrypt for claim |

**Decrypt flow:** `decryptForView` (balance reveal) + `decryptForTx` (unshield claim)

---

## Security Model

| Layer | Protection |
|-------|-----------|
| **Key Storage** | AES-256 encrypted in chrome.storage.local with user password |
| **Memory** | Service worker lifecycle — keys cleared on idle/lock |
| **Transport** | Direct RPC to chain nodes, no proxy |
| **Content Script** | Isolated world, CSP headers, sanitized messages |
| **dApp Permissions** | Approval popup for every sensitive operation |
| **Backup** | Encrypted JSON keystore export |
| **Auto-lock** | Configurable timer (default 5 min) |
| **On-chain** | Official Fhenix contracts (audited FHERC20 standard) |

---

## Why FHE, Not Alternatives

| Alternative | Why It Fails for Wallet Privacy |
|-------------|-------------------------------|
| **ZK (Railgun)** | Requires trusted setup. Compliance concerns. Complex circuits per token. |
| **Mixers** | OFAC sanctions precedent (Tornado Cash). Regulatory risk. |
| **MPC** | All parties online simultaneously. Not practical for async transfers. |
| **TEE** | Hardware trust assumption. Side-channel attacks. |
| **FHE** | Computes on ciphertext. Async. No trusted setup. Standard EVM. ✅ |

---

## Deployment Matrix

| Chain | RPC | Explorer | WETH Address |
|-------|-----|----------|-------------|
| Arbitrum Sepolia | https://sepolia-rollup.arbitrum.io/rpc | arbiscan.io | Deploy or use existing |
| Ethereum Sepolia | https://rpc.sepolia.org | sepolia.etherscan.io | Deploy or use existing |
| Base Sepolia | https://sepolia.base.org | sepolia.basescan.org | Deploy or use existing |

**Deploy order per chain:** WETH (if needed) → ShieldedETH(weth) → ShieldedUSDC(usdc) → VeilRegistry

---

## Vision

VEIL makes FHE privacy as simple as MetaMask makes transactions. Shield any token. Send any amount. Reveal nothing. Every EVM user deserves a wallet that keeps their financial life private. VEIL is that wallet.

Shield Everything. Trust Nothing.

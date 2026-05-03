# 🎯 MASTER PROMPT — Build VEIL: FHE Privacy Wallet Browser Extension (Full Production)

> **CRITICAL: This is a PRODUCTION build. NO mock data. REAL wallet, REAL FHE encryption, REAL contract deployment to 3 chains, REAL Chrome extension. Use @cofhe/sdk (NOT cofhejs). Use decryptForView and decryptForTx (FHE.decrypt() is DEPRECATED).**

---

## STEP 0 — READ ALL RESOURCES BEFORE WRITING CODE

### Required Fhenix Docs (fetch ALL):
```
1.  https://cofhe-docs.fhenix.zone/fhe-library/introduction/quick-start
2.  https://cofhe-docs.fhenix.zone/fhe-library/core-concepts/access-control
3.  https://cofhe-docs.fhenix.zone/fhe-library/confidential-contracts/fherc20/overview
4.  https://cofhe-docs.fhenix.zone/fhe-library/confidential-contracts/fherc20/core-features
5.  https://cofhe-docs.fhenix.zone/fhe-library/confidential-contracts/fherc20/fherc20-wrapper
6.  https://cofhe-docs.fhenix.zone/fhe-library/confidential-contracts/fherc20/operators
7.  https://cofhe-docs.fhenix.zone/fhe-library/confidential-contracts/fherc20/best-practices
8.  https://cofhe-docs.fhenix.zone/client-sdk/guides/initialize
9.  https://cofhe-docs.fhenix.zone/client-sdk/guides/encrypt
10. https://cofhe-docs.fhenix.zone/client-sdk/guides/permits
11. https://cofhe-docs.fhenix.zone/client-sdk/examples/end-to-end
12. https://cofhe-docs.fhenix.zone/client-sdk/introduction/migrating-from-cofhejs
13. https://cofhe-docs.fhenix.zone/fhe-library/core-concepts/decryption-operations
14. https://cofhe-docs.fhenix.zone/fhe-library/introduction/best-practices
15. https://cofhe-docs.fhenix.zone/fhe-library/core-concepts/common-errors
16. https://github.com/FhenixProtocol/cofhe-hardhat-starter
```

### Design Resources:
```
1. Read d:\route\f\SKILL.md
2. https://www.ui-layouts.com/llms.txt
3. https://reactbits.dev/
```

### Project Docs (read ALL):
```
1. README.md
2.ARCHITECTURE.md
3. about.md
4. prompt_front.md
```

---

## STEP 1 — PROJECT IDENTITY

| Field | Value |
|-------|-------|
| **Name** | VEIL |
| **Tagline** | "Shield Everything. Trust Nothing." |
| **Chains** | Arbitrum Sepolia (421614), Ethereum Sepolia (11155111), Base Sepolia (84532) |
| **Tokens** | sETH (FHERC20NativeWrapper), sUSDC (FHERC20ERC20Wrapper) |
| **Privacy** | Full: sender hidden (VeilPool) + receiver hidden (Stealth) + amount hidden (FHE) |

---

## STEP 2 — PROJECT STRUCTURE

```
VEIL/
├── contracts/                          # Hardhat (Solidity 0.8.25)
│   ├── ShieldedETH.sol                # FHERC20NativeWrapper
│   ├── ShieldedUSDC.sol               # FHERC20ERC20Wrapper
│   ├── VeilPool.sol                   # Privacy pool (hides sender)
│   ├── StealthAnnouncer.sol           # ERC-5564 stealth announcements (hides receiver)
│   ├── VeilRegistry.sol               # Contacts + stealth meta-addresses
│   └── mocks/
│       └── MockUSDC.sol               # Test USDC token
│
├── extension/                          # Chrome Extension (Manifest V3)
│   ├── manifest.json                  # MV3 manifest
│   ├── public/
│   │   └── icons/                     # 16, 48, 128 px icons
│   ├── src/
│   │   ├── popup/                     # React popup app
│   │   │   ├── main.tsx
│   │   │   ├── App.tsx
│   │   │   ├── index.css
│   │   │   ├── pages/
│   │   │   │   ├── LockScreen.tsx
│   │   │   │   ├── Home.tsx
│   │   │   │   ├── Shield.tsx
│   │   │   │   ├── Send.tsx
│   │   │   │   ├── Receive.tsx
│   │   │   │   ├── Unshield.tsx
│   │   │   │   ├── Activity.tsx
│   │   │   │   └── Settings.tsx
│   │   │   ├── components/
│   │   │   │   ├── BalanceCard.tsx
│   │   │   │   ├── ChainSelector.tsx
│   │   │   │   ├── TokenSelector.tsx
│   │   │   │   ├── AsyncStepper.tsx
│   │   │   │   ├── DecryptButton.tsx
│   │   │   │   ├── EncryptedDisplay.tsx
│   │   │   │   └── QRCode.tsx
│   │   │   └── hooks/
│   │   │       ├── useShield.ts
│   │   │       ├── useSend.ts          # Full privacy: pool + stealth
│   │   │       ├── useUnshield.ts
│   │   │       ├── useBalance.ts
│   │   │       ├── useStealth.ts       # Stealth address generation + scanning
│   │   │       └── useChain.ts
│   │   ├── background/
│   │   │   ├── service-worker.ts       # Background logic
│   │   │   ├── keystore.ts            # AES key management
│   │   │   ├── fhe-client.ts          # @cofhe/sdk client
│   │   │   ├── stealth.ts             # Stealth address derivation (secp256k1 ECDH)
│   │   │   └── chain-config.ts        # Multi-chain config
│   │   ├── content/
│   │   │   └── inject.ts              # window.veil provider
│   │   └── shared/
│   │       ├── types.ts
│   │       ├── constants.ts
│   │       ├── contracts.ts           # ABIs + addresses per chain
│   │       └── messages.ts            # Extension message types
│   ├── vite.config.ts
│   └── package.json
│
├── landing/                            # Landing page (built by Lovable)
│   └── (Lovable generates this)
│
├── test/
│   ├── ShieldedETH.test.ts
│   ├── ShieldedUSDC.test.ts
│   ├── VeilPool.test.ts
│   ├── StealthAnnouncer.test.ts
│   └── VeilRegistry.test.ts
│
├── tasks/
│   ├── deploy-arb.ts
│   ├── deploy-eth.ts
│   ├── deploy-base.ts
│   └── interact.ts
│
├── hardhat.config.ts
├── .env
├── README.md
├── ARCHITECTURE.md
└── about.md
```

---

## STEP 3 — SMART CONTRACTS

### 3A: ShieldedETH.sol
```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import { FHERC20NativeWrapper } from
    "@fhenixprotocol/confidential-contracts/contracts/FHERC20/extensions/FHERC20NativeWrapper.sol";

contract ShieldedETH is FHERC20NativeWrapper {
    constructor(address wethAddress)
        FHERC20NativeWrapper(wethAddress, "Shielded ETH", "sETH")
    {}
}
```

### 3B: ShieldedUSDC.sol
```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import { IERC20 } from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import { FHERC20ERC20Wrapper } from
    "@fhenixprotocol/confidential-contracts/contracts/FHERC20/extensions/FHERC20ERC20Wrapper.sol";

contract ShieldedUSDC is FHERC20ERC20Wrapper {
    constructor(IERC20 usdcAddress)
        FHERC20ERC20Wrapper(usdcAddress, "Shielded USDC", "sUSDC")
    {}
}
```

### 3C: VeilPool.sol (SENDER PRIVACY — THE KEY INNOVATION)
```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import { FHE, euint64, InEuint64 } from "@fhenixprotocol/cofhe-contracts/FHE.sol";
import { IFHERC20 } from "@fhenixprotocol/confidential-contracts/contracts/FHERC20/IFHERC20.sol";

/// @notice Privacy pool that breaks sender-receiver link.
/// When privateSend() is called, the POOL is msg.sender for the FHERC20 transfer,
/// so block explorer shows pool address, NOT the user's address.
contract VeilPool {
    IFHERC20 public immutable token;
    mapping(address => euint64) private _poolBalances;

    event Deposited(address indexed user);
    event PrivateSend(address indexed stealthRecipient);

    constructor(address _token) { token = IFHERC20(_token); }

    function deposit(InEuint64 memory encAmount) external {
        euint64 amount = FHE.asEuint64(encAmount);
        token.confidentialTransferFrom(msg.sender, address(this), encAmount);
        _poolBalances[msg.sender] = FHE.add(_poolBalances[msg.sender], amount);
        FHE.allowThis(_poolBalances[msg.sender]);
        FHE.allow(_poolBalances[msg.sender], msg.sender);
        emit Deposited(msg.sender);
    }

    function privateSend(address stealthRecipient, InEuint64 memory encAmount) external {
        euint64 amount = FHE.asEuint64(encAmount);
        euint64 sufficient = FHE.select(
            amount.lte(_poolBalances[msg.sender]), amount, FHE.asEuint64(0)
        );
        _poolBalances[msg.sender] = FHE.sub(_poolBalances[msg.sender], sufficient);
        token.confidentialTransfer(stealthRecipient, encAmount);
        FHE.allowThis(_poolBalances[msg.sender]);
        FHE.allow(_poolBalances[msg.sender], msg.sender);
        emit PrivateSend(stealthRecipient);
    }

    function withdraw(InEuint64 memory encAmount) external {
        euint64 amount = FHE.asEuint64(encAmount);
        _poolBalances[msg.sender] = FHE.sub(_poolBalances[msg.sender], amount);
        token.confidentialTransfer(msg.sender, encAmount);
        FHE.allowThis(_poolBalances[msg.sender]);
        FHE.allow(_poolBalances[msg.sender], msg.sender);
    }

    function poolBalanceOf(address user) external view returns (euint64) {
        return _poolBalances[user];
    }
}
```

### 3D: StealthAnnouncer.sol (RECEIVER PRIVACY)
```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

/// @notice ERC-5564 stealth address announcer. Receiver scans events with viewing key.
contract StealthAnnouncer {
    event Announcement(
        uint256 indexed schemeId,
        address indexed stealthAddress,
        address indexed caller,
        bytes ephemeralPubKey,
        bytes metadata
    );

    function announce(
        uint256 schemeId, address stealthAddress,
        bytes memory ephemeralPubKey, bytes memory metadata
    ) external {
        emit Announcement(schemeId, stealthAddress, msg.sender, ephemeralPubKey, metadata);
    }
}
```

### 3E: VeilRegistry.sol (Contacts + Stealth Meta-Addresses)
```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

contract VeilRegistry {
    mapping(address => string) public nicknames;
    mapping(address => bytes) public stealthMetaAddresses; // ERC-6538
    mapping(address => address[]) private contacts;
    mapping(address => mapping(address => string)) public contactLabels;

    event NicknameSet(address indexed user, string nickname);
    event StealthMetaSet(address indexed user);
    event ContactAdded(address indexed user, address indexed contact, string label);

    function setNickname(string calldata _nick) external {
        nicknames[msg.sender] = _nick;
        emit NicknameSet(msg.sender, _nick);
    }

    function setStealthMetaAddress(bytes calldata _meta) external {
        stealthMetaAddresses[msg.sender] = _meta;
        emit StealthMetaSet(msg.sender);
    }

    function addContact(address _contact, string calldata _label) external {
        contacts[msg.sender].push(_contact);
        contactLabels[msg.sender][_contact] = _label;
        emit ContactAdded(msg.sender, _contact, _label);
    }

    function getContacts(address _user) external view returns (address[] memory) {
        return contacts[_user];
    }
}
```

### 3F: MockUSDC.sol (for testing)
```solidity
import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
contract MockUSDC is ERC20 {
    constructor() ERC20("Mock USDC", "USDC") {}
    function mint(address to, uint256 amount) external { _mint(to, amount); }
    function decimals() public pure override returns (uint8) { return 6; }
}
```

### 3G: Deploy to ALL 3 chains (5 contracts per chain = 15 total)
- Deploy order: MockUSDC → ShieldedETH(weth) → ShieldedUSDC(usdc) → VeilPool(shieldedETH) → StealthAnnouncer → VeilRegistry
- Save ALL 18 addresses (6 per chain) to `extension/src/shared/contracts.ts`

---

## STEP 4 — CHROME EXTENSION

### 4A: manifest.json
```json
{
  "manifest_version": 3,
  "name": "VEIL — FHE Privacy Wallet",
  "version": "1.0.0",
  "description": "Shield Everything. Trust Nothing. FHE-powered privacy wallet for EVM.",
  "permissions": ["storage", "activeTab"],
  "action": {
    "default_popup": "popup.html",
    "default_icon": { "16": "icons/icon16.png", "48": "icons/icon48.png", "128": "icons/icon128.png" }
  },
  "background": {
    "service_worker": "service-worker.js",
    "type": "module"
  },
  "content_scripts": [{
    "matches": ["<all_urls>"],
    "js": ["content.js"],
    "run_at": "document_start"
  }],
  "content_security_policy": {
    "extension_pages": "script-src 'self' 'wasm-unsafe-eval'; object-src 'self'"
  }
}
```

### 4B: Key Store (background/keystore.ts)
```typescript
// AES-256-GCM encryption for private key storage
export async function encryptKey(privateKey: string, password: string): Promise<string> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
    keyMaterial, { name: 'AES-GCM', length: 256 }, false, ['encrypt']
  );
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(privateKey));
  // Store salt + iv + ciphertext as base64
  return btoa(String.fromCharCode(...salt, ...iv, ...new Uint8Array(encrypted)));
}

export async function decryptKey(stored: string, password: string): Promise<string> {
  const data = Uint8Array.from(atob(stored), c => c.charCodeAt(0));
  const salt = data.slice(0, 16);
  const iv = data.slice(16, 28);
  const ciphertext = data.slice(28);
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
    keyMaterial, { name: 'AES-GCM', length: 256 }, false, ['decrypt']
  );
  const decrypted = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext);
  return new TextDecoder().decode(decrypted);
}
```

### 4C: FHE Client (background/fhe-client.ts)
```typescript
import { createCoFheClient, Encryptable } from '@cofhe/sdk';

let clients: Record<number, any> = {};

export async function getClient(chainId: number) {
  if (!clients[chainId]) {
    clients[chainId] = await createCoFheClient({ provider: window.ethereum, chainId });
  }
  return clients[chainId];
}

export async function encryptAmount(chainId: number, amount: bigint) {
  const client = await getClient(chainId);
  const [encrypted] = await client.encryptInputs([Encryptable.uint64(amount)]).execute();
  return encrypted;
}

export async function decryptBalance(chainId: number, ctHash: string) {
  const client = await getClient(chainId);
  const result = await client.decryptForView(ctHash).withPermit().execute();
  return result;
}

export async function decryptForClaim(chainId: number, ctHash: string) {
  const client = await getClient(chainId);
  const result = await client.decryptForTx(ctHash).withoutPermit().execute();
  return { value: result.decryptedValue, signature: result.signature, ctHash: result.ctHash };
}
```

### 4D: Extension Hooks

**useShield.ts** — Shield ETH or USDC:
```typescript
// For ETH: shieldedETH.shieldNative(userAddress, { value: amount })
// For USDC: usdc.approve(wrapper, amount) → shieldedUSDC.shield(userAddress, amount)
```

**useSend.ts** — FULL PRIVACY transfer (pool + stealth):
```typescript
// 1. Look up recipient's stealth meta-address from VeilRegistry
// const meta = await registry.stealthMetaAddresses(recipientAddress);
// 2. Generate one-time stealth address + ephemeral keypair
// const { stealthAddress, ephemeralPubKey } = generateStealthAddress(meta);
// 3. Encrypt amount
// const encrypted = await encryptAmount(chainId, amount);
// 4. Send from pool (sender = pool, not user)
// await veilPool.privateSend(stealthAddress, encrypted);
// 5. Announce for receiver to scan
// await stealthAnnouncer.announce(schemeId, stealthAddress, ephemeralPubKey, metadata);
// Result: sender=pool, receiver=stealth, amount=ciphertext. FULL PRIVACY.
```

**useStealth.ts** — Stealth address generation + scanning:
```typescript
// generateStealthAddress(metaAddress) → { stealthAddress, ephemeralPubKey }
// scanAnnouncements(viewingKey, fromBlock) → detected incoming transfers
// deriveStealthPrivateKey(ephemeralPubKey, spendingKey) → key to sweep funds
```

**useUnshield.ts** — 3-step claim:
```typescript
// Step 1: await wrapper.unshield(user, user, amount);
// Step 2: const { value, signature, ctHash } = await decryptForClaim(chainId, claimCtHash);
// Step 3: await wrapper.claimUnshielded(ctHash, value, signature);
```

**useBalance.ts** — Decrypt balance:
```typescript
// const ctHash = await wrapper.confidentialBalanceOf(user);
// const balance = await decryptBalance(chainId, ctHash);
```

### 4E: Popup Pages

**LockScreen** — Password input → decrypt keystore → unlock
**Home** — Chain selector + balance cards (🔒 encrypted by default, click to reveal) + Shield/Send buttons
**Shield** — Token selector (ETH/USDC) + amount input + "Shield" button + AsyncStepper
**Send** — Recipient address + amount + "Send Privately" button + AsyncStepper
**Receive** — Address + QR code
**Unshield** — Token + amount + 3-step progress stepper
**Activity** — List of TX hashes + timestamps + status (Shielded/Sent/Unshielded)
**Settings** — Chain switch, auto-lock timer, export encrypted backup, about

### 4F: Build with Vite + CRXJS
```bash
npm install @crxjs/vite-plugin@beta vite react react-dom
```
Use CRXJS Vite plugin for Chrome extension hot-reload dev.

---

## STEP 5 — MULTI-CHAIN CONFIG

```typescript
// shared/contracts.ts
export const CHAIN_CONFIG = {
  421614: { // Arbitrum Sepolia
    name: 'Arbitrum Sepolia',
    rpc: 'https://sepolia-rollup.arbitrum.io/rpc',
    explorer: 'https://sepolia.arbiscan.io',
    contracts: {
      shieldedETH: '0x...', // deployed address
      shieldedUSDC: '0x...',
      veilPool: '0x...',
      stealthAnnouncer: '0x...',
      veilRegistry: '0x...',
      mockUSDC: '0x...',
    }
  },
  11155111: { // Ethereum Sepolia
    name: 'Ethereum Sepolia',
    rpc: 'https://rpc.sepolia.org',
    explorer: 'https://sepolia.etherscan.io',
    contracts: { /* same structure */ }
  },
  84532: { // Base Sepolia
    name: 'Base Sepolia',
    rpc: 'https://sepolia.base.org',
    explorer: 'https://sepolia.basescan.org',
    contracts: { /* same structure */ }
  }
};
```

---

## STEP 6 — TESTS (20+ targets)

### ShieldedETH Tests
- ✅ shieldNative deposits ETH and creates FHERC20 balance
- ✅ confidentialTransfer moves encrypted balance
- ✅ unshield burns FHERC20 and creates claim
- ✅ claimUnshielded releases ETH with valid proof
- ✅ balanceOf returns indicator (NOT real balance)
- ✅ confidentialBalanceOf returns euint64 handle
- ✅ Zero-replacement: insufficient balance → transfer 0

### ShieldedUSDC Tests
- ✅ shield requires prior ERC20 approve
- ✅ shield wraps USDC to sUSDC
- ✅ confidentialTransfer works with encrypted amount
- ✅ unshield + claim flow returns USDC
- ✅ Rate conversion works correctly

### VeilPool Tests
- ✅ deposit transfers FHERC20 into pool
- ✅ privateSend transfers to stealth address (sender = pool)
- ✅ privateSend with insufficient balance → transfers 0 (privacy-preserving)
- ✅ withdraw returns FHERC20 to user
- ✅ poolBalanceOf returns euint64 handle

### StealthAnnouncer Tests
- ✅ announce emits Announcement event with correct params
- ✅ Multiple announcements from same caller

### VeilRegistry Tests
- ✅ setNickname stores and emits event
- ✅ setStealthMetaAddress stores meta-address
- ✅ addContact adds to list
- ✅ getContacts returns all contacts

### Integration Tests (FULL PRIVACY)
- ✅ Full flow: shield → deposit to pool → privateSend to stealth → sweep → unshield
- ✅ Block explorer shows sender=pool, receiver=stealth, amount=ciphertext
- ✅ Multi-user: Alice sends to Bob via pool+stealth, Bob scans and sweeps
- ✅ ACL: only owner can decrypt own balance
- ✅ Indicator increments/decrements correctly

---

## STEP 7 — DEPLOYMENT

1. Deploy to Arbitrum Sepolia (MockUSDC → ShieldedETH → ShieldedUSDC → VeilPool(sETH) → StealthAnnouncer → VeilRegistry)
2. Deploy to Ethereum Sepolia (same)
3. Deploy to Base Sepolia (same)
4. Save all 18 addresses to contracts.ts
5. Build extension: `cd extension && npm run build`
6. Load unpacked extension in Chrome (`chrome://extensions` → Developer mode → Load unpacked)
7. Build landing page and deploy to Vercel
8. Set Vercel env vars with contract addresses

---

## STEP 8 — DEMO FLOW (judge-optimized, 3 min)

1. **Open VEIL extension** in Chrome → enter password → unlock
2. **Shield 1 ETH** → click Shield → enter 1.0 → stepper: encrypting... → shielding... → done
3. **Deposit to Pool** → "Deposit to Privacy Pool" → amount → done
4. **Show balance** → "🔒 Shielded" → click "Reveal" → animation → "1.0 sETH"
5. **Send 0.5 sETH privately** → enter recipient → amount → "Send Privately"
   → stepper: generating stealth address... → encrypting... → sending via pool... → announcing... → done
6. **Check Etherscan** → FROM: VeilPool(0xPP), TO: 0x7f3a...(stealth), VALUE: [ciphertext]
   → **Sender: HIDDEN. Receiver: HIDDEN. Amount: HIDDEN. FULL PRIVACY.**
7. **Switch chain** → Arbitrum → Base → all show same extension UX
8. **Unshield 0.5 sETH** → 3-step stepper → ETH back in wallet

---

## CRITICAL REMINDERS

1. **NO MOCK DATA.** Real contracts, real encryption, real wallet.
2. **USE @cofhe/sdk** NOT cofhejs.
3. **USE decryptForView + decryptForTx.** FHE.decrypt() is DEPRECATED.
4. **USE OFFICIAL FHERC20 WRAPPERS.** FHERC20NativeWrapper + FHERC20ERC20Wrapper.
5. **VEILPOOL for sender privacy.** All private sends go through the pool.
6. **STEALTH ADDRESSES for receiver privacy.** Generate one-time addresses per transfer.
7. **3 CHAINS.** Arbitrum + Ethereum + Base Sepolia.
8. **MANIFEST V3.** Service worker, not background page.
9. **READ SKILL.md** for design. Dark luxury aesthetic.
10. **READ prompt_front.md** for landing page specs.
11. **PRIVATE KEY IN .env.** For deployment only.

**NOW BUILD IT. 6 contracts × 3 chains = 18 deployments. Chrome extension with FULL PRIVACY: sender hidden (pool) + receiver hidden (stealth) + amount hidden (FHE). @cofhe/sdk. Official FHERC20. decryptForView + decryptForTx. Zero mock data.**

# 🎨 VEIL Frontend Prompt — For Lovable

> Build a premium dark-luxury landing page for **VEIL — The FHE Privacy Wallet for EVM**. Tagline: "Shield Everything. Trust Nothing." This is a Chrome browser extension wallet that shields tokens into FHERC20 encrypted equivalents. I will provide `SKILL.md` for design guidelines and a hero background image.

---

## PROJECT IDENTITY
- **Name**: VEIL
- **Tagline**: "Shield Everything. Trust Nothing."
- **Vibe**: Dark luxury, matte black, premium crypto. Think hardware wallet marketing meets privacy-first fintech. NOT hackathon. NOT crypto-bro. This is a premium product.

---

## PAGES TO BUILD

### Page 1: Landing Page (`/`)

**Hero Section:**
- Use provided background image
- Large headline: "Shield Everything. Trust Nothing."
- Subtitle: "The first FHE-powered privacy wallet for EVM. Shield any token into encrypted FHERC20. Send with encrypted amounts. Reveal balances only to yourself. Built on Fhenix CoFHE."
- Two CTAs: "Install Extension" (primary) and "View Architecture" (secondary, links to /docs)
- Animated counter stats: "$3.1T" / "Crypto Market, Zero Privacy" — "100M+" / "MetaMask Users Exposed" — "11" / "FHE Operations"

**Problem Section:**
Headline: "Your Wallet Is a Glass Box."
Four problem cards:
- "Balance Surveillance" — "Anyone with your address sees every token, every amount. Whales tracked. Employees doxxed."
- "Transaction Graphs" — "Chainalysis maps every financial relationship. Pay a friend? Your connection is public."
- "MEV Extraction" — "$900M+ stolen annually from visible pending transactions. Transparency enables theft."
- "No Private Payments" — "Want to pay without the world knowing the amount? Impossible on transparent chains."

**How It Works Section:**
Headline: "Four Steps to Financial Privacy."
4-step flow:
- Step 1: "Shield" — "Deposit ETH or USDC into an FHERC20 wrapper. Your balance becomes euint64 ciphertext. Block explorers see 0.7984 — not your real balance."
- Step 2: "Send" — "Encrypt the amount in your browser. Call confidentialTransfer(). The blockchain sees ciphertext. Zero amounts visible. Ever."
- Step 3: "Reveal" — "Click your balance to decrypt. Off-chain, permit-based. Only you see the number. Auto-locks after 30 seconds."
- Step 4: "Unshield" — "Three-step claim: burn FHERC20, decrypt via CoFHE, claim original tokens. Simple progress stepper."

**Extension Preview Section:**
Headline: "Privacy That Looks Like MetaMask."
Show a mockup of the extension popup with sections: Portfolio (showing 🔒 locked balances), Shield button, Send button, chain selector showing "Arbitrum Sepolia"

**Multi-Chain Section:**
Headline: "Three Chains. One Wallet. Total Privacy."
Three chain cards:
- "Arbitrum Sepolia" — Chain ID 421614
- "Ethereum Sepolia" — Chain ID 11155111  
- "Base Sepolia" — Chain ID 84532
Each showing "ShieldedETH + ShieldedUSDC + VeilRegistry"

**Contracts Section:**
Headline: "Official FHERC20 Standard. Not Custom Code."
Three cards:
- "ShieldedETH.sol" — "FHERC20NativeWrapper — Official Fhenix wrapper for native ETH. Shield, transfer, unshield."
- "ShieldedUSDC.sol" — "FHERC20ERC20Wrapper — Official Fhenix wrapper for ERC20 tokens. Approve, shield, transfer."
- "VeilRegistry.sol" — "Contact registry with nicknames and labels. On-chain address book."

**Why FHE Section:**
Headline: "Why FHE Beats Every Alternative."
Comparison: ZK (trusted setup, compliance risk) | Mixers (OFAC sanctions) | MPC (all parties online) | TEE (hardware trust) | FHE (computes on ciphertext, async, standard EVM) ✅

**Market Section:**
Headline: "The Market Is Screaming for This."
Stats: "$3.1T" total crypto / "100M+" MetaMask users / "$900M+" MEV extraction / "50K+" Aleo Shield downloads / "$7.6B+" Tornado Cash TVL / "0" FHE wallet extensions

**Roadmap:**
Wave 2: Extension + Shield + Send + Reveal (3 chains)
Wave 3: Multi-token + Unshield + Contacts
Wave 4: dApp Bridge + Privara
Wave 5: Cross-chain + Portfolio

**Tech Stack Row:**
Fhenix CoFHE | @cofhe/sdk | ERC-7984 | Chrome MV3 | React 18 | viem | 3 Chains

**Footer:**
VEIL branding, links (Docs, GitHub, Architecture), tagline

---

### Page 2: Docs (`/docs`)
- Protocol overview
- Architecture diagram
- How shield/send/unshield works
- Smart contract reference
- FAQ

---

## RULES
1. **No grant amounts or prize info.** Premium product, not hackathon.
2. **Dark luxury aesthetic.** Matte black, subtle gradients, premium feel.
3. **Desktop-first.** Wallet users are desktop-first.
4. **All balances show as locked (🔒) by default.** Privacy is the default state.
5. **No emojis in main content.** Clean, institutional.

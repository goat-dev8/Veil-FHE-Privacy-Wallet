// Run: node store-assets/generate.js
const sharp = require('../extension/node_modules/sharp');
const fs = require('fs');
const path = require('path');

const dir = __dirname;

// ─── 1. SCREENSHOT 1280x800 ─────────────────────────────────────────────────
const screenshot = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="800" viewBox="0 0 1280 800">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0D0520"/>
      <stop offset="100%" stop-color="#07030E"/>
    </linearGradient>
    <linearGradient id="card" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#1C0A40"/>
      <stop offset="100%" stop-color="#120630"/>
    </linearGradient>
    <linearGradient id="shield" x1="30%" y1="0%" x2="70%" y2="100%">
      <stop offset="0%" stop-color="#C084FC"/>
      <stop offset="100%" stop-color="#4527C8"/>
    </linearGradient>
    <linearGradient id="btn" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#7C3AED"/>
      <stop offset="100%" stop-color="#9333EA"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#9333EA" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="#9333EA" stop-opacity="0"/>
    </radialGradient>
    <filter id="shadow">
      <feDropShadow dx="0" dy="8" stdDeviation="24" flood-color="#7C3AED" flood-opacity="0.3"/>
    </filter>
    <filter id="glow2">
      <feGaussianBlur stdDeviation="12" result="blur"/>
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>

  <!-- Background -->
  <rect width="1280" height="800" fill="url(#bg)"/>

  <!-- Left side — tagline -->
  <text x="120" y="220" font-family="system-ui,sans-serif" font-size="64" font-weight="800" fill="white" letter-spacing="-2">Shield Everything.</text>
  <text x="120" y="300" font-family="system-ui,sans-serif" font-size="64" font-weight="800" fill="#A78BFA" letter-spacing="-2">Trust Nothing.</text>
  <text x="120" y="380" font-family="system-ui,sans-serif" font-size="22" fill="#7C6BA8" font-weight="400" letter-spacing="0">FHE-encrypted balances. Anonymous transfers. Full EVM privacy.</text>

  <!-- Feature badges -->
  <rect x="120" y="440" width="180" height="42" rx="21" fill="rgba(124,58,237,0.18)" stroke="rgba(124,58,237,0.4)" stroke-width="1"/>
  <text x="210" y="467" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" font-weight="700" fill="#A78BFA">🔒 Shield ETH</text>

  <rect x="316" y="440" width="200" height="42" rx="21" fill="rgba(124,58,237,0.18)" stroke="rgba(124,58,237,0.4)" stroke-width="1"/>
  <text x="416" y="467" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" font-weight="700" fill="#A78BFA">✉️ Private Send</text>

  <rect x="532" y="440" width="200" height="42" rx="21" fill="rgba(124,58,237,0.18)" stroke="rgba(124,58,237,0.4)" stroke-width="1"/>
  <text x="632" y="467" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" font-weight="700" fill="#A78BFA">👁️ Balance Reveal</text>

  <!-- Sub badges row 2 -->
  <rect x="120" y="500" width="230" height="42" rx="21" fill="rgba(124,58,237,0.10)" stroke="rgba(124,58,237,0.25)" stroke-width="1"/>
  <text x="235" y="527" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" font-weight="700" fill="#7C6BA8">🌐 ERC-5564 Stealth</text>

  <rect x="366" y="500" width="210" height="42" rx="21" fill="rgba(124,58,237,0.10)" stroke="rgba(124,58,237,0.25)" stroke-width="1"/>
  <text x="471" y="527" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" font-weight="700" fill="#7C6BA8">🧬 FHE on-chain</text>

  <rect x="592" y="500" width="210" height="42" rx="21" fill="rgba(124,58,237,0.10)" stroke="rgba(124,58,237,0.25)" stroke-width="1"/>
  <text x="697" y="527" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" font-weight="700" fill="#7C6BA8">🔑 Seed phrase</text>

  <!-- Bottom label -->
  <text x="120" y="700" font-family="system-ui,sans-serif" font-size="18" font-weight="700" fill="#6D28D9" letter-spacing="6">VEIL — PRIVACY WALLET</text>
  <text x="120" y="730" font-family="system-ui,sans-serif" font-size="14" fill="#4C1D95" letter-spacing="2">BUILT ON FHENIX COFHE · ETHEREUM · CHROME MV3</text>

  <!-- Right side — wallet card mockup -->
  <!-- Glow behind card -->
  <circle cx="970" cy="400" r="260" fill="url(#glow)"/>

  <!-- Card -->
  <rect x="820" y="100" width="360" height="600" rx="28" fill="url(#card)" stroke="rgba(124,58,237,0.3)" stroke-width="1" filter="url(#shadow)"/>

  <!-- Card top bar -->
  <rect x="820" y="100" width="360" height="56" rx="28" fill="rgba(124,58,237,0.12)"/>
  <rect x="820" y="128" width="360" height="28" fill="rgba(124,58,237,0.12)"/>

  <!-- Nav dots -->
  <text x="848" y="136" font-family="system-ui,sans-serif" font-size="13" font-weight="700" fill="#A78BFA">VEIL</text>
  <circle cx="1142" cy="130" r="10" fill="rgba(124,58,237,0.3)" stroke="#7C3AED" stroke-width="1"/>
  <text x="1142" y="135" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10" fill="#A78BFA">⚙</text>

  <!-- Address chip -->
  <rect x="860" y="175" width="280" height="30" rx="15" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>
  <text x="1000" y="195" text-anchor="middle" font-family="monospace,sans-serif" font-size="11" fill="#6D5BAA">0x3f4a...b8c2</text>

  <!-- ETH balance -->
  <text x="1000" y="260" text-anchor="middle" font-family="system-ui,sans-serif" font-size="36" font-weight="800" fill="white">2.4819 ETH</text>
  <text x="1000" y="290" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" fill="#6D5BAA">≈ $6,204.75</text>

  <!-- sETH row -->
  <rect x="848" y="320" width="304" height="52" rx="14" fill="rgba(255,255,255,0.04)" stroke="rgba(124,58,237,0.2)" stroke-width="1"/>
  <circle cx="878" cy="346" r="16" fill="#1C0A40" stroke="#7C3AED" stroke-width="1.5"/>
  <text x="878" y="351" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10" fill="#A78BFA">sETH</text>
  <text x="904" y="340" font-family="system-ui,sans-serif" font-size="13" font-weight="700" fill="white">Shielded ETH</text>
  <text x="904" y="358" font-family="system-ui,sans-serif" font-size="11" fill="#6D5BAA">Balance encrypted 🔒</text>
  <text x="1120" y="350" text-anchor="middle" font-family="monospace,sans-serif" font-size="12" fill="#A78BFA">•••••</text>

  <!-- sUSDC row -->
  <rect x="848" y="383" width="304" height="52" rx="14" fill="rgba(255,255,255,0.04)" stroke="rgba(124,58,237,0.2)" stroke-width="1"/>
  <circle cx="878" cy="409" r="16" fill="#1C0A40" stroke="#7C3AED" stroke-width="1.5"/>
  <text x="878" y="414" text-anchor="middle" font-family="system-ui,sans-serif" font-size="9" fill="#A78BFA">sUSDC</text>
  <text x="904" y="403" font-family="system-ui,sans-serif" font-size="13" font-weight="700" fill="white">Shielded USDC</text>
  <text x="904" y="421" font-family="system-ui,sans-serif" font-size="11" fill="#6D5BAA">Balance encrypted 🔒</text>
  <text x="1120" y="413" text-anchor="middle" font-family="monospace,sans-serif" font-size="12" fill="#A78BFA">•••••</text>

  <!-- Action buttons -->
  <rect x="848" y="460" width="90" height="38" rx="12" fill="url(#btn)"/>
  <text x="893" y="484" text-anchor="middle" font-family="system-ui,sans-serif" font-size="12" font-weight="700" fill="white">Shield</text>

  <rect x="950" y="460" width="90" height="38" rx="12" fill="rgba(124,58,237,0.2)" stroke="rgba(124,58,237,0.5)" stroke-width="1"/>
  <text x="995" y="484" text-anchor="middle" font-family="system-ui,sans-serif" font-size="12" font-weight="700" fill="#A78BFA">Send</text>

  <rect x="1052" y="460" width="100" height="38" rx="12" fill="rgba(124,58,237,0.2)" stroke="rgba(124,58,237,0.5)" stroke-width="1"/>
  <text x="1102" y="484" text-anchor="middle" font-family="system-ui,sans-serif" font-size="12" font-weight="700" fill="#A78BFA">Receive</text>

  <!-- TX history area -->
  <text x="860" y="530" font-family="system-ui,sans-serif" font-size="11" font-weight="700" fill="#6D5BAA" letter-spacing="1">RECENT TRANSACTIONS</text>

  <rect x="848" y="542" width="304" height="40" rx="10" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.06)" stroke-width="1"/>
  <text x="870" y="568" font-family="system-ui,sans-serif" font-size="12" fill="white">🔒 Shield ETH</text>
  <text x="1000" y="568" font-family="monospace,sans-serif" font-size="10" fill="#6D5BAA">0.5 ETH</text>
  <text x="1120" y="563" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10" fill="#10B981" background="rgba(16,185,129,0.1)">✓ confirmed</text>

  <rect x="848" y="592" width="304" height="40" rx="10" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.06)" stroke-width="1"/>
  <text x="870" y="618" font-family="system-ui,sans-serif" font-size="12" fill="white">✉️ Private Send</text>
  <text x="1000" y="618" font-family="monospace,sans-serif" font-size="10" fill="#6D5BAA">0.2 ETH</text>
  <text x="1120" y="613" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10" fill="#F59E0B">⏳ pending</text>

  <!-- Bottom tab bar -->
  <rect x="820" y="660" width="360" height="40" rx="0" fill="rgba(124,58,237,0.08)" stroke="rgba(124,58,237,0.15)" stroke-width="0.5"/>
  <rect x="820" y="688" width="360" height="12" rx="0" fill="rgba(0,0,0,0.4)"/>
  <text x="880" y="685" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10" fill="#A78BFA" font-weight="700">Home</text>
  <text x="940" y="685" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10" fill="#4C3A7A">Shield</text>
  <text x="1000" y="685" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10" fill="#4C3A7A">Send</text>
  <text x="1060" y="685" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10" fill="#4C3A7A">History</text>
  <text x="1120" y="685" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10" fill="#4C3A7A">Settings</text>
</svg>`;

// ─── 2. SMALL PROMO TILE 440x280 ─────────────────────────────────────────────
const smallTile = `<svg xmlns="http://www.w3.org/2000/svg" width="440" height="280" viewBox="0 0 440 280">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1C0A40"/>
      <stop offset="100%" stop-color="#07030E"/>
    </linearGradient>
    <linearGradient id="shieldG" x1="30%" y1="0%" x2="70%" y2="100%">
      <stop offset="0%" stop-color="#C084FC"/>
      <stop offset="40%" stop-color="#9333EA"/>
      <stop offset="100%" stop-color="#4527C8"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#9333EA" stop-opacity="0.4"/>
      <stop offset="100%" stop-color="#9333EA" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <rect width="440" height="280" fill="url(#bg)"/>

  <!-- Glow -->
  <circle cx="120" cy="140" r="100" fill="url(#glow)"/>

  <!-- Shield icon -->
  <g transform="translate(52, 72)">
    <path d="M68 0 L120 26 L120 72 Q120 104 68 124 Q16 104 16 72 L16 26 Z" fill="url(#shieldG)"/>
    <path d="M68 0 L120 26 L120 72 Q120 104 68 124 Q16 104 16 72 L16 26 Z" fill="none" stroke="#DDD6FE" stroke-width="1" stroke-opacity="0.2"/>
    <!-- Eye inside shield -->
    <ellipse cx="68" cy="64" rx="26" ry="16" fill="none" stroke="#C084FC" stroke-width="2"/>
    <circle cx="68" cy="64" r="10" fill="#0C0322" stroke="#A855F7" stroke-width="2"/>
    <circle cx="68" cy="64" r="7" fill="#7C3AED"/>
    <circle cx="68" cy="64" r="4" fill="#F5F3FF" fill-opacity="0.9"/>
    <circle cx="71" cy="61" r="2" fill="white" fill-opacity="0.9"/>
  </g>

  <!-- Text -->
  <text x="232" y="100" font-family="system-ui,sans-serif" font-size="30" font-weight="800" fill="white" letter-spacing="-1">VEIL</text>
  <text x="232" y="130" font-family="system-ui,sans-serif" font-size="14" fill="#A78BFA" font-weight="600">Privacy Wallet</text>
  <text x="232" y="160" font-family="system-ui,sans-serif" font-size="12" fill="#6D5BAA">FHE-encrypted balances.</text>
  <text x="232" y="178" font-family="system-ui,sans-serif" font-size="12" fill="#6D5BAA">Anonymous transfers.</text>

  <!-- Badge -->
  <rect x="232" y="205" width="160" height="32" rx="16" fill="rgba(124,58,237,0.2)" stroke="rgba(124,58,237,0.5)" stroke-width="1"/>
  <text x="312" y="226" text-anchor="middle" font-family="system-ui,sans-serif" font-size="12" font-weight="700" fill="#A78BFA">Shield Everything.</text>
</svg>`;

// ─── 3. MARQUEE PROMO TILE 1400x560 ──────────────────────────────────────────
const marqueeTile = `<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="560" viewBox="0 0 1400 560">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0D0520"/>
      <stop offset="60%" stop-color="#120630"/>
      <stop offset="100%" stop-color="#07030E"/>
    </linearGradient>
    <linearGradient id="shieldG" x1="30%" y1="0%" x2="70%" y2="100%">
      <stop offset="0%" stop-color="#C084FC"/>
      <stop offset="40%" stop-color="#9333EA"/>
      <stop offset="100%" stop-color="#4527C8"/>
    </linearGradient>
    <linearGradient id="veilFade" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="white" stop-opacity="0"/>
      <stop offset="20%" stop-color="white" stop-opacity="0.9"/>
      <stop offset="80%" stop-color="white" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="white" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="glow1" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#9333EA" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#9333EA" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glow2" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#7C3AED" stop-opacity="0.2"/>
      <stop offset="100%" stop-color="#7C3AED" stop-opacity="0"/>
    </radialGradient>
    <filter id="s">
      <feDropShadow dx="0" dy="4" stdDeviation="20" flood-color="#7C3AED" flood-opacity="0.5"/>
    </filter>
  </defs>

  <rect width="1400" height="560" fill="url(#bg)"/>

  <!-- Background glows -->
  <circle cx="300" cy="280" r="250" fill="url(#glow1)"/>
  <circle cx="1100" cy="280" r="300" fill="url(#glow2)"/>

  <!-- ── Big Shield ── -->
  <g transform="translate(80, 70) scale(1.8)" filter="url(#s)">
    <path d="M128 0 L240 52 L240 144 Q240 208 128 248 Q16 208 16 144 L16 52 Z" fill="url(#shieldG)"/>
    <path d="M128 0 L240 52 L240 144 Q240 208 128 248 Q16 208 16 144 L16 52 Z" fill="none" stroke="#DDD6FE" stroke-width="1.5" stroke-opacity="0.2"/>
    <!-- Top highlight -->
    <path d="M128 0 L240 52 L240 90 L16 90 L16 52 Z" fill="white" fill-opacity="0.08"/>
    <!-- Inner dark -->
    <path d="M128 40 L196 74 L196 142 Q196 178 128 204 Q60 178 60 142 L60 74 Z" fill="#07030E" fill-opacity="0.9"/>
    <!-- Eye -->
    <ellipse cx="128" cy="130" rx="52" ry="32" fill="none" stroke="#C084FC" stroke-width="3"/>
    <circle cx="128" cy="130" r="22" fill="#0C0322" stroke="#A855F7" stroke-width="3"/>
    <circle cx="128" cy="130" r="16" fill="#7C3AED"/>
    <circle cx="128" cy="130" r="9" fill="#F5F3FF" fill-opacity="0.95"/>
    <circle cx="135" cy="123" r="4.5" fill="white" fill-opacity="0.95"/>
    <!-- Veil bar across eye -->
    <rect x="72" y="127" width="112" height="7" rx="3.5" fill="url(#veilFade)"/>
  </g>

  <!-- ── Main headline ── -->
  <text x="700" y="155" text-anchor="middle" font-family="system-ui,sans-serif" font-size="72" font-weight="900" fill="white" letter-spacing="-3">VEIL — Privacy Wallet</text>
  <text x="700" y="215" text-anchor="middle" font-family="system-ui,sans-serif" font-size="26" fill="#A78BFA" font-weight="600" letter-spacing="1">FHE-encrypted balances · Anonymous transfers · Full EVM privacy</text>

  <!-- ── 3 feature columns ── -->
  <!-- Col 1 -->
  <rect x="460" y="270" width="280" height="160" rx="20" fill="rgba(124,58,237,0.1)" stroke="rgba(124,58,237,0.25)" stroke-width="1"/>
  <text x="600" y="316" text-anchor="middle" font-family="system-ui,sans-serif" font-size="32">🔒</text>
  <text x="600" y="356" text-anchor="middle" font-family="system-ui,sans-serif" font-size="18" font-weight="700" fill="white">Shield ETH &amp; USDC</text>
  <text x="600" y="382" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" fill="#7C6BA8">Balances become euint64</text>
  <text x="600" y="400" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" fill="#7C6BA8">ciphertext on-chain</text>

  <!-- Col 2 -->
  <rect x="760" y="270" width="280" height="160" rx="20" fill="rgba(124,58,237,0.1)" stroke="rgba(124,58,237,0.25)" stroke-width="1"/>
  <text x="900" y="316" text-anchor="middle" font-family="system-ui,sans-serif" font-size="32">✉️</text>
  <text x="900" y="356" text-anchor="middle" font-family="system-ui,sans-serif" font-size="18" font-weight="700" fill="white">Private Send</text>
  <text x="900" y="382" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" fill="#7C6BA8">Sender, receiver &amp; amount</text>
  <text x="900" y="400" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" fill="#7C6BA8">all hidden on-chain</text>

  <!-- Col 3 -->
  <rect x="1060" y="270" width="280" height="160" rx="20" fill="rgba(124,58,237,0.1)" stroke="rgba(124,58,237,0.25)" stroke-width="1"/>
  <text x="1200" y="316" text-anchor="middle" font-family="system-ui,sans-serif" font-size="32">👁️</text>
  <text x="1200" y="356" text-anchor="middle" font-family="system-ui,sans-serif" font-size="18" font-weight="700" fill="white">Balance Reveal</text>
  <text x="1200" y="382" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" fill="#7C6BA8">Decrypt privately with</text>
  <text x="1200" y="400" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" fill="#7C6BA8">your view key only</text>

  <!-- Bottom line -->
  <text x="700" y="498" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" fill="#3B2A60" letter-spacing="4">BUILT ON FHENIX COFHE · ERC-7984 FHERC20 · ERC-5564 STEALTH · CHROME MV3</text>
</svg>`;

fs.mkdirSync(dir, { recursive: true });

Promise.all([
  sharp(Buffer.from(screenshot)).resize(1280, 800).png().toFile(path.join(dir, 'screenshot-1280x800.png')),
  sharp(Buffer.from(smallTile)).resize(440, 280).png().toFile(path.join(dir, 'small-promo-440x280.png')),
  sharp(Buffer.from(marqueeTile)).resize(1400, 560).png().toFile(path.join(dir, 'marquee-promo-1400x560.png')),
]).then(results => {
  console.log('✓ screenshot-1280x800.png');
  console.log('✓ small-promo-440x280.png');
  console.log('✓ marquee-promo-1400x560.png');
  console.log('All store assets generated in store-assets/');
}).catch(err => console.error(err));

import { createFileRoute, Link } from "@tanstack/react-router";
import { Nav, VeilMark } from "@/components/veil/Nav";
import { Footer } from "@/components/veil/Footer";
import { Counter } from "@/components/veil/Counter";
import heroBg from "@/assets/veil-hero.jpg";

export const Route = createFileRoute("/")({
  component: Landing,
  head: () => ({
    meta: [
      { title: "VEIL — The FHE Privacy Wallet for EVM" },
      { name: "description", content: "Shield any token into encrypted FHERC20. Send with encrypted amounts. Built on Fhenix CoFHE." },
    ],
  }),
});

const PROBLEMS = [
  ["01", "Balance Surveillance", "Anyone with your address sees every token, every amount. Whales tracked. Employees doxxed."],
  ["02", "Transaction Graphs", "Chainalysis maps every financial relationship. Pay a friend? Your connection is public forever."],
  ["03", "MEV Extraction", "$900M+ stolen annually from visible pending transactions. Transparency enables theft."],
  ["04", "No Private Payments", "Want to pay without the world knowing the amount? Impossible on transparent chains."],
];

const STEPS = [
  ["Shield", "Deposit ETH or USDC into an FHERC20 wrapper. Your balance becomes a euint64 ciphertext. Block explorers see 0.7984 — not your real balance.", "fheETH = wrap(ETH)"],
  ["Send", "Encrypt the amount in your browser. Call confidentialTransfer(). The blockchain sees ciphertext. Zero amounts visible. Ever.", "confidentialTransfer(to, ct)"],
  ["Reveal", "Click your balance to decrypt. Off-chain, permit-based. Only you see the number. Auto-locks after 30 seconds.", "decrypt(permit) → uint"],
  ["Unshield", "Three-step claim: burn FHERC20, decrypt via CoFHE, claim original tokens. Simple progress stepper.", "burn → decrypt → claim"],
];

const CHAINS = [
  ["Arbitrum Sepolia", "421614", "ARB"],
  ["Ethereum Sepolia", "11155111", "ETH"],
  ["Base Sepolia", "84532", "BASE"],
];

const CONTRACTS = [
  ["ShieldedETH.sol", "FHERC20NativeWrapper", "Official Fhenix wrapper for native ETH. Shield, transfer, unshield with full encrypted state."],
  ["ShieldedUSDC.sol", "FHERC20ERC20Wrapper", "Official Fhenix wrapper for ERC20 tokens. Approve, shield, transfer with encrypted balances."],
  ["VeilPool.sol", "Privacy Pool", "Breaks the sender-receiver link. Block explorer shows pool address, never your wallet address."],
  ["StealthAnnouncer.sol", "ERC-5564", "On-chain stealth address announcements so recipients can scan and recover funds."],
  ["VeilRegistry.sol", "ERC-6538", "On-chain stealth meta-address registry. Register once, receive privately forever."],
];

const DEPLOYED = [
  {
    chain: "Ethereum Sepolia", id: "11155111",
    shieldedETH: "0x67Bd74B10FB700d81546721612ddf9b8b9c3c286",
    shieldedUSDC: "0x1bc67523a6eB6048352454ca049cd5bfF576e1E1",
    veilPool: "0x12AC68ED62B2028D23A8E55B3D4d555dB492C668",
    explorer: "https://sepolia.etherscan.io",
  },
];

const COMPARISON: Array<[string, string, boolean]> = [
  ["Zero-Knowledge", "Trusted setup, compliance risk", false],
  ["Mixers", "OFAC sanctions, legal exposure", false],
  ["MPC", "All parties must stay online", false],
  ["TEE", "Hardware trust assumptions", false],
  ["FHE (VEIL)", "Computes on ciphertext, async, standard EVM", true],
];

const MARKET = [
  ["$3.1T", "Total crypto market cap"],
  ["100M+", "MetaMask users exposed"],
  ["$900M+", "Annual MEV extraction"],
  ["50K+", "Aleo Shield downloads"],
  ["$7.6B+", "Tornado Cash peak TVL"],
  ["0", "FHE wallet extensions"],
];

const ROADMAP = [
  ["Wave 2", "Shipped", "Chrome extension · Shield ETH/USDC · Private Send · Stealth addresses · History · Side panel · Seed phrase"],
  ["Wave 3", "In progress", "Chrome Web Store approval · Multi-token · Unshield flow · Gas estimation · Pending TX tracking"],
  ["Wave 4", "Planned", "dApp Bridge (EIP-1193) · Privara integration · Cross-chain shielding"],
  ["Wave 5", "Planned", "Portfolio analytics · Mobile wallet · DAO governance for VeilPool"],
];

const STACK = ["Fhenix CoFHE", "@cofhe/sdk", "ERC-7984", "Chrome MV3", "React 18", "viem", "3 Chains"];

function Landing() {
  return (
    <div className="relative min-h-screen bg-background">
      <Nav />

      {/* HERO */}
      <section className="relative isolate overflow-hidden pt-16">
        <div className="absolute inset-0 -z-10">
          <img
            src={heroBg}
            alt=""
            width={1920}
            height={1080}
            className="h-full w-full object-cover opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/30 to-background" />
          <div className="absolute inset-0 veil-grid opacity-30 [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,black,transparent)]" />
        </div>

        <div className="mx-auto grid min-h-[88vh] max-w-7xl items-center px-6 py-32">
          <div className="max-w-3xl animate-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-background/40 px-3 py-1.5 text-[11px] uppercase tracking-[0.2em] text-platinum-dim backdrop-blur">
              <span className="h-1.5 w-1.5 animate-pulse-ring rounded-full bg-platinum" />
              FHE Privacy Wallet · Now in Wave 2
            </div>
            <h1 className="mt-8 text-display text-5xl font-medium leading-[0.95] sm:text-6xl md:text-7xl lg:text-[88px]">
              Shield Everything.
              <br />
              <span className="text-platinum-gradient">Trust Nothing.</span>
            </h1>
            <p className="mt-8 max-w-2xl text-lg leading-relaxed text-muted-foreground md:text-xl">
              The first FHE-powered privacy wallet for EVM. Shield any token into encrypted FHERC20.
              Send with encrypted amounts. Reveal balances only to yourself. Built on Fhenix CoFHE.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <a
                id="install"
                href="#install"
                className="group inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-medium text-primary-foreground transition-all hover:opacity-90"
              >
                Install Extension
                <span className="transition-transform group-hover:translate-x-0.5" aria-hidden>→</span>
              </a>
              <Link
                to="/docs"
                className="inline-flex items-center gap-2 rounded-full border border-border bg-background/40 px-6 py-3.5 text-sm font-medium text-foreground backdrop-blur transition-colors hover:border-foreground/40"
              >
                View Architecture
              </Link>
            </div>
          </div>
        </div>

        {/* Hero stats */}
        <div className="relative mx-auto max-w-7xl border-t border-border/60 px-6">
          <div className="grid grid-cols-1 divide-y divide-border/60 md:grid-cols-3 md:divide-x md:divide-y-0">
            <HeroStat value={3.1} prefix="$" suffix="T" label="Crypto market, zero privacy" />
            <HeroStat value={100} suffix="M+" label="MetaMask users exposed" />
            <HeroStat value={11} label="FHE operations supported" />
          </div>
        </div>
      </section>

      {/* PROBLEM */}
      <Section eyebrow="The Problem" id="problem">
        <SectionHeader title="Your Wallet Is a Glass Box." sub="Every public chain exposes who you pay, what you hold, and how much. That isn't a feature — it's a leak." />
        <div className="mt-16 grid gap-px overflow-hidden rounded-2xl border border-border/60 bg-border/60 md:grid-cols-2">
          {PROBLEMS.map(([num, title, body]) => (
            <div key={num} className="group relative bg-background p-10 transition-colors hover:bg-surface">
              <div className="text-mono-veil text-xs tracking-[0.2em] text-platinum-dim">{num}</div>
              <h3 className="mt-6 text-2xl font-medium">{title}</h3>
              <p className="mt-3 text-base leading-relaxed text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* HOW IT WORKS */}
      <Section eyebrow="Mechanism" id="how">
        <SectionHeader title="Four Steps to Financial Privacy." sub="A single-direction flow from public balance to encrypted state — and back, when you choose." />
        <ol className="mt-16 space-y-px overflow-hidden rounded-2xl border border-border/60 bg-border/60">
          {STEPS.map(([title, body, code], i) => (
            <li key={title} className="grid gap-8 bg-background p-10 md:grid-cols-[120px_1fr_280px] md:items-center md:p-12">
              <div className="text-mono-veil text-xs tracking-[0.2em] text-platinum-dim">
                STEP {String(i + 1).padStart(2, "0")}
              </div>
              <div>
                <h3 className="text-3xl font-medium">{title}</h3>
                <p className="mt-3 max-w-xl text-base leading-relaxed text-muted-foreground">{body}</p>
              </div>
              <div className="rounded-lg border border-border/80 bg-obsidian px-4 py-3">
                <div className="text-mono-veil text-[10px] uppercase tracking-[0.2em] text-platinum-dim">on-chain</div>
                <code className="text-mono-veil mt-1 block text-sm text-platinum">{code}</code>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      {/* EXTENSION PREVIEW */}
      <Section eyebrow="Interface" id="extension">
        <SectionHeader title="Privacy That Looks Like MetaMask." sub="A familiar surface with a radically different substrate. Drop-in for the 100M wallets that already exist." />
        <div className="mt-20 grid items-center gap-16 md:grid-cols-[1fr_440px]">
          <div className="space-y-8">
            {[
              ["Familiar surface", "Same popup, same flow. No learning curve."],
              ["Locked by default", "Every balance shows as a glyph until you reveal it."],
              ["Encrypted send", "One click on a contact ships an encrypted amount."],
              ["Three chains, one wallet", "Switch networks with no privacy gap."],
            ].map(([t, b]) => (
              <div key={t} className="border-l border-border/60 pl-6">
                <h4 className="text-base font-medium">{t}</h4>
                <p className="mt-1 text-sm text-muted-foreground">{b}</p>
              </div>
            ))}
          </div>
          <ExtensionMock />
        </div>
      </Section>

      {/* INSTALL */}
      <Section eyebrow="Install" id="install">
        <SectionHeader title="Load VEIL in Chrome Today." sub="No Web Store needed. Download the extension package and load it in Chrome in under 60 seconds." />
        <div className="mt-16 grid gap-10 md:grid-cols-[1fr_380px]">

          {/* Steps */}
          <div className="space-y-px overflow-hidden rounded-2xl border border-border/60 bg-border/60">
            {[
              ["01", "Download", "Click the button on the right to download veil-extension.zip — the latest built package."],
              ["02", "Unzip", "Extract the zip anywhere on your computer. You'll get a folder named dist/."],
              ["03", "Open Chrome Extensions", "Go to chrome://extensions in your browser and enable Developer mode (top-right toggle)."],
              ["04", "Load Unpacked", "Click Load unpacked, then select the dist/ folder you just extracted."],
              ["05", "Pin & Use", "Click the puzzle icon in Chrome's toolbar, find VEIL, and click Pin. The shield icon now appears in your toolbar."],
            ].map(([num, title, body]) => (
              <div key={num} className="grid gap-4 bg-background p-8 md:grid-cols-[80px_1fr] md:items-center">
                <div className="text-mono-veil text-xs tracking-[0.2em] text-platinum-dim">{num}</div>
                <div>
                  <div className="text-base font-medium">{title}</div>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{body}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Download card */}
          <div className="glass flex flex-col items-start justify-between rounded-2xl p-8">
            <div>
              <div className="flex items-center gap-3 rounded-full border border-border/80 bg-background/40 px-3 py-1.5 w-fit">
                <span className="h-1.5 w-1.5 rounded-full bg-platinum animate-pulse-ring" />
                <span className="text-mono-veil text-[10px] uppercase tracking-[0.2em] text-platinum-dim">v0.2.0 — Testnet</span>
              </div>
              <div className="text-display mt-6 text-3xl font-medium">VEIL Extension</div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Chrome MV3 · FHE-powered · 3 testnets<br />
                Arb Sepolia · Eth Sepolia · Base Sepolia
              </p>

              <div className="mt-8 space-y-3 text-sm text-muted-foreground">
                {[
                  "AES-256-GCM encrypted vault",
                  "ERC-5564 stealth addresses",
                  "Fhenix CoFHE FHE engine",
                  "5 contracts deployed on-chain",
                ].map((f) => (
                  <div key={f} className="flex items-center gap-2.5">
                    <span className="inline-block h-1 w-1 rounded-full bg-platinum" />
                    {f}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-10 w-full space-y-3">
              <a
                href="https://github.com/goat-dev8/Veil-FHE-Privacy-Wallet/releases/latest/download/veil-extension.zip"
                className="group flex w-full items-center justify-between rounded-xl bg-primary px-5 py-3.5 text-sm font-medium text-primary-foreground transition hover:opacity-90"
              >
                <span>Download veil-extension.zip</span>
                <svg className="h-4 w-4 transition-transform group-hover:translate-y-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                </svg>
              </a>
              <a
                href="https://chrome.google.com/webstore/detail/veil-privacy-wallet/ncibadieapfimgomiamfilejkbakkknm"
                target="_blank" rel="noreferrer"
                className="flex w-full items-center justify-between rounded-xl border border-border/60 bg-background/40 px-5 py-3.5 text-sm font-medium text-foreground transition hover:border-foreground/30"
              >
                <span>Chrome Web Store</span>
                <span className="text-[10px] text-platinum-dim">Pending review →</span>
              </a>
            </div>
          </div>
        </div>
      </Section>

      {/* CHAINS */}
      <Section eyebrow="Networks" id="chains">
        <SectionHeader title="Three Chains. One Wallet. Total Privacy." sub="Every supported network ships ShieldedETH, ShieldedUSDC, and the VeilRegistry from day one." />
        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {CHAINS.map(([name, id, ticker]) => (
            <div key={name} className="glass relative overflow-hidden rounded-2xl p-8">
              <div className="absolute right-6 top-6 text-mono-veil text-[11px] tracking-[0.2em] text-platinum-dim">
                {ticker}
              </div>
              <div className="text-mono-veil text-[11px] uppercase tracking-[0.2em] text-platinum-dim">Chain ID</div>
              <div className="text-mono-veil mt-1 text-3xl text-platinum">{id}</div>
              <h3 className="mt-8 text-xl font-medium">{name}</h3>
              <div className="veil-divider my-6" />
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2"><Dot /> ShieldedETH</li>
                <li className="flex items-center gap-2"><Dot /> ShieldedUSDC</li>
                <li className="flex items-center gap-2"><Dot /> VeilRegistry</li>
              </ul>
            </div>
          ))}
        </div>
      </Section>

      {/* CONTRACTS */}
      <Section eyebrow="On-chain" id="contracts">
        <SectionHeader title="Official FHERC20 Standard. Not Custom Code." sub="VEIL ships the canonical Fhenix wrappers — audited primitives, not bespoke risk." />
        <div className="mt-16 grid gap-px overflow-hidden rounded-2xl border border-border/60 bg-border/60 md:grid-cols-3 lg:grid-cols-5">
          {CONTRACTS.map(([file, kind, body]) => (
            <div key={file} className="bg-background p-8">
              <div className="text-mono-veil text-sm text-platinum">{file}</div>
              <div className="text-mono-veil mt-1 text-[11px] uppercase tracking-[0.2em] text-platinum-dim">{kind}</div>
              <p className="mt-6 text-sm leading-relaxed text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>

        {/* Deployed addresses */}
        <div className="mt-10 space-y-4">
          <div className="text-mono-veil text-[11px] uppercase tracking-[0.2em] text-platinum-dim">Live Deployments</div>
          {DEPLOYED.map((d) => (
            <div key={d.chain} className="overflow-hidden rounded-2xl border border-border/60">
              <div className="flex items-center justify-between border-b border-border/60 bg-surface px-6 py-3">
                <span className="text-mono-veil text-xs font-medium text-platinum">{d.chain}</span>
                <span className="text-mono-veil text-[10px] text-platinum-dim">Chain {d.id}</span>
              </div>
              <div className="grid divide-y divide-border/40 md:divide-x md:divide-y-0 md:grid-cols-3">
                {[
                  ["ShieldedETH", d.shieldedETH],
                  ["ShieldedUSDC", d.shieldedUSDC],
                  ["VeilPool", d.veilPool],
                ].map(([name, addr]) => (
                  <div key={name} className="flex items-center justify-between gap-4 px-6 py-4">
                    <span className="text-mono-veil text-[11px] text-platinum-dim">{name}</span>
                    <a href={`${d.explorer}/address/${addr}`} target="_blank" rel="noreferrer"
                      className="text-mono-veil text-[11px] text-platinum hover:underline">
                      {addr.slice(0, 10)}…{addr.slice(-6)}
                    </a>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* WHY FHE */}
      <Section eyebrow="Comparison" id="why">
        <SectionHeader title="Why FHE Beats Every Alternative." sub="Privacy primitives have trade-offs. Only one composes natively with the EVM you already use." />
        <div className="mt-16 overflow-hidden rounded-2xl border border-border/60">
          {COMPARISON.map(([name, note, ok], i) => (
            <div
              key={name}
              className={`grid grid-cols-[1fr_2fr_auto] items-center gap-8 px-8 py-6 ${
                i !== 0 ? "border-t border-border/60" : ""
              } ${ok ? "bg-surface" : "bg-background"}`}
            >
              <div className={`text-base ${ok ? "text-platinum font-medium" : "text-foreground"}`}>{name}</div>
              <div className="text-sm text-muted-foreground">{note}</div>
              <div className={`text-mono-veil text-xs tracking-[0.2em] ${ok ? "text-platinum" : "text-muted-foreground/60"}`}>
                {ok ? "✓ ADOPTED" : "✕ REJECTED"}
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* MARKET */}
      <Section eyebrow="Market" id="market">
        <SectionHeader title="The Market Is Screaming for This." sub="Demand for on-chain privacy is measured in trillions. Supply is measured in zero." />
        <div className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border/60 bg-border/60 md:grid-cols-3">
          {MARKET.map(([n, l]) => (
            <div key={l} className="bg-background p-10">
              <div className="text-display text-5xl font-medium text-platinum md:text-6xl">{n}</div>
              <div className="mt-3 text-sm text-muted-foreground">{l}</div>
            </div>
          ))}
        </div>
      </Section>

      {/* ROADMAP */}
      <Section eyebrow="Roadmap" id="roadmap">
        <SectionHeader title="Shipping in Waves." sub="A clear path from MVP to a complete private financial stack." />
        <div className="mt-16 space-y-px overflow-hidden rounded-2xl border border-border/60 bg-border/60">
          {ROADMAP.map(([wave, status, body]) => (
            <div key={wave} className="grid gap-4 bg-background p-8 md:grid-cols-[160px_140px_1fr] md:items-center">
              <div className="text-mono-veil text-xs tracking-[0.2em] text-platinum-dim">{wave}</div>
              <div>
                <span className={`text-mono-veil rounded-full border px-3 py-1 text-[10px] uppercase tracking-[0.2em] ${
                  status === "Shipped" ? "border-platinum/40 text-platinum" : "border-border text-muted-foreground"
                }`}>
                  {status}
                </span>
              </div>
              <div className="text-base text-foreground/90">{body}</div>
            </div>
          ))}
        </div>
      </Section>

      {/* STACK */}
      <section className="relative border-y border-border/60 bg-obsidian py-12">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 text-mono-veil text-xs uppercase tracking-[0.22em] text-platinum-dim">
            {STACK.map((s, i) => (
              <span key={s} className="flex items-center gap-10">
                {s}
                {i < STACK.length - 1 && <span className="hidden h-1 w-1 rounded-full bg-border md:inline-block" />}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden py-32">
        <div className="absolute inset-0 -z-10 veil-grid opacity-40 [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,black,transparent)]" />
        <div className="mx-auto max-w-4xl px-6 text-center">
          <h2 className="text-display text-5xl font-medium leading-tight md:text-6xl">
            Your balance is no one's business.
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Install VEIL and shield your first token in under sixty seconds.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <a href="#install" className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-medium text-primary-foreground transition hover:opacity-90">
              Install Extension <span aria-hidden>→</span>
            </a>
            <Link to="/docs" className="inline-flex items-center gap-2 rounded-full border border-border px-7 py-3.5 text-sm font-medium transition hover:border-foreground/40">
              Read the Docs
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

function HeroStat({ value, prefix, suffix, label }: { value: number; prefix?: string; suffix?: string; label: string }) {
  return (
    <div className="px-2 py-10">
      <div className="text-display text-4xl font-medium text-platinum md:text-5xl">
        <Counter value={value} prefix={prefix} suffix={suffix} />
      </div>
      <div className="mt-3 text-sm text-muted-foreground">{label}</div>
    </div>
  );
}

function Section({ children, eyebrow, id }: { children: React.ReactNode; eyebrow: string; id: string }) {
  return (
    <section id={id} className="relative border-t border-border/60 py-32">
      <div className="mx-auto max-w-7xl px-6">
        <div className="text-mono-veil mb-12 text-[11px] uppercase tracking-[0.24em] text-platinum-dim">
          — {eyebrow}
        </div>
        {children}
      </div>
    </section>
  );
}

function SectionHeader({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="max-w-3xl">
      <h2 className="text-display text-4xl font-medium leading-[1.05] md:text-5xl lg:text-6xl">{title}</h2>
      <p className="mt-6 text-lg leading-relaxed text-muted-foreground">{sub}</p>
    </div>
  );
}

function Dot() {
  return <span className="inline-block h-1 w-1 rounded-full bg-platinum-dim" />;
}

function ExtensionMock() {
  return (
    <div className="relative mx-auto w-full max-w-[420px]">
      <div className="absolute -inset-8 -z-10 rounded-[40px] bg-gradient-to-br from-platinum/10 via-transparent to-transparent blur-2xl" />
      <div className="overflow-hidden rounded-[28px] border border-border/80 bg-[#08080f] shadow-luxe" style={{ fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', system-ui, sans-serif" }}>
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
          <span className="font-extrabold tracking-[-0.04em]" style={{ background: "linear-gradient(135deg,#a78bfa,#7c3aed)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            VEIL
          </span>
          <div className="flex items-center gap-2">
            <div className="rounded-full border px-3 py-1 text-[11px] font-semibold" style={{ background: "rgba(124,58,237,0.1)", borderColor: "rgba(124,58,237,0.28)", color: "#a78bfa" }}>
              arb-sepolia
            </div>
            <div className="flex h-[28px] w-[28px] items-center justify-center rounded-[9px]" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>
              </svg>
            </div>
          </div>
        </div>

        {/* Address */}
        <div className="px-4 py-2 border-b border-white/[0.05]">
          <span className="text-[11px] font-mono" style={{ color: "#475569" }}>0x2301…4De6</span>
        </div>

        {/* Portfolio */}
        <div className="p-4 space-y-2.5">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-bold tracking-[0.1em] uppercase" style={{ color: "#475569" }}>Portfolio</span>
            <span className="text-[11px] font-semibold" style={{ color: "#8b5cf6" }}>Refresh ↺</span>
          </div>

          {/* ETH row */}
          <div className="flex items-center justify-between rounded-2xl px-3.5 py-3" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}>
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full" style={{ background: "linear-gradient(135deg,#627EEA,#2647DC)" }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="white">
                  <path d="M11.944 17.97L4.58 13.62 11.943 24l7.37-10.38-7.372 4.35zM12.056 0L4.69 12.223l7.365 4.354 7.365-4.35L12.056 0z"/>
                </svg>
              </div>
              <div>
                <div className="text-[13px] font-semibold text-white">Ethereum</div>
                <div className="text-[10px]" style={{ color: "#475569" }}>ETH</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-[15px] font-bold text-white">0.4210</div>
              <div className="text-[10px]" style={{ color: "#475569" }}>ETH</div>
            </div>
          </div>

          {/* sETH */}
          <div className="flex items-center justify-between rounded-2xl px-3.5 py-3" style={{ background: "rgba(6,182,212,0.025)", border: "1px solid rgba(6,182,212,0.12)" }}>
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full text-[9px] font-black" style={{ background: "linear-gradient(135deg,#06b6d4,#7c3aed)" }}>FHE</div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[13px] font-semibold text-white">sETH</span>
                  <span className="rounded px-1.5 py-0.5 text-[8px] font-black uppercase tracking-wider" style={{ background: "rgba(6,182,212,0.12)", border: "1px solid rgba(6,182,212,0.25)", color: "#67e8f9" }}>FHE</span>
                </div>
                <div className="text-[10px]" style={{ color: "#475569" }}>Shielded Ether</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-[11px] font-semibold" style={{ background: "linear-gradient(90deg,#67e8f9,#a78bfa,#67e8f9)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>🔒 encrypted</div>
              <div className="text-[10px]" style={{ color: "#475569" }}>ciphertext</div>
            </div>
          </div>

          {/* sUSDC */}
          <div className="flex items-center justify-between rounded-2xl px-3.5 py-3" style={{ background: "rgba(6,182,212,0.025)", border: "1px solid rgba(6,182,212,0.12)" }}>
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full text-[9px] font-black" style={{ background: "linear-gradient(135deg,#06b6d4,#7c3aed)" }}>FHE</div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[13px] font-semibold text-white">sUSDC</span>
                  <span className="rounded px-1.5 py-0.5 text-[8px] font-black uppercase tracking-wider" style={{ background: "rgba(6,182,212,0.12)", border: "1px solid rgba(6,182,212,0.25)", color: "#67e8f9" }}>FHE</span>
                </div>
                <div className="text-[10px]" style={{ color: "#475569" }}>Shielded USDC</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-[11px] font-semibold" style={{ background: "linear-gradient(90deg,#67e8f9,#a78bfa,#67e8f9)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>🔒 encrypted</div>
              <div className="text-[10px]" style={{ color: "#475569" }}>ciphertext</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <div className="flex border-t border-white/[0.06]" style={{ background: "rgba(8,8,15,0.95)" }}>
          {[
            { label: "Home", active: true, icon: <path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H15v-5h-6v5H4a1 1 0 01-1-1V9.5z"/> },
            { label: "Shield", active: false, icon: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/> },
            { label: "Send", active: false, icon: <><path d="M22 2L11 13"/><path d="M22 2L15 22l-4-9-9-4 20-7z"/></> },
            { label: "Receive", active: false, icon: <><path d="M12 5v14"/><path d="M5 12l7 7 7-7"/><path d="M3 20h18"/></> },
            { label: "More", active: false, icon: <><circle cx="12" cy="12" r="3"/><path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2"/></> },
          ].map(({ label, active, icon }) => (
            <div key={label} className="relative flex flex-1 flex-col items-center gap-[3px] px-1 py-2.5">
              {active && <div className="absolute top-0 left-1/2 -translate-x-1/2 w-5 h-0.5 rounded-b" style={{ background: "linear-gradient(90deg,#7c3aed,#a78bfa)" }} />}
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={active ? "#a78bfa" : "#475569"} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                {icon}
              </svg>
              <span className="text-[8px] font-semibold uppercase tracking-[0.06em]" style={{ color: active ? "#a78bfa" : "#475569" }}>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

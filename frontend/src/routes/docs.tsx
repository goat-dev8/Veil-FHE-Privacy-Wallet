import { createFileRoute, Link } from "@tanstack/react-router";
import { Nav } from "@/components/veil/Nav";
import { Footer } from "@/components/veil/Footer";

export const Route = createFileRoute("/docs")({
  component: Docs,
  head: () => ({
    meta: [
      { title: "Docs — VEIL Protocol Architecture" },
      { name: "description", content: "Protocol overview, architecture, smart contract reference, and FAQ for the VEIL FHE privacy wallet." },
      { property: "og:title", content: "VEIL Documentation" },
      { property: "og:description", content: "How VEIL shields, sends, reveals, and unshields tokens using Fhenix CoFHE." },
    ],
  }),
});

const TOC = [
  ["overview", "Protocol Overview"],
  ["architecture", "Architecture"],
  ["shield", "Shield Flow"],
  ["send", "Send Flow"],
  ["unshield", "Unshield Flow"],
  ["contracts", "Smart Contracts"],
  ["faq", "FAQ"],
];

const FAQS = [
  ["Is VEIL custodial?", "No. VEIL is a non-custodial Chrome extension. Keys never leave your browser. The protocol uses standard EVM accounts; only token balances are encrypted on-chain."],
  ["What is FHE?", "Fully Homomorphic Encryption lets the EVM compute on ciphertext directly. Adding two encrypted balances produces an encrypted sum without ever decrypting the inputs."],
  ["How is this different from Tornado Cash?", "Mixers obscure history through pooled deposits and face severe sanctions risk. VEIL never pools funds — it encrypts state in-place using audited Fhenix primitives."],
  ["Can I unshield back to public tokens?", "Yes. The three-step unshield flow burns the FHERC20 wrapper, decrypts via CoFHE, and releases the original tokens to your address."],
  ["Which chains are supported?", "Arbitrum Sepolia (421614), Ethereum Sepolia (11155111), and Base Sepolia (84532). Mainnet support follows Fhenix CoFHE general availability."],
  ["Does VEIL work with dApps?", "The dApp Bridge ships in Wave 4. Today, VEIL focuses on shield, send, reveal, and unshield primitives between accounts."],
];

function Docs() {
  return (
    <div className="relative min-h-screen bg-background">
      <Nav />

      <section className="relative border-b border-border/60 pt-32">
        <div className="absolute inset-0 -z-10 veil-grid opacity-30 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,black,transparent)]" />
        <div className="mx-auto max-w-7xl px-6 pb-20">
          <div className="text-mono-veil text-[11px] uppercase tracking-[0.24em] text-platinum-dim">— Documentation</div>
          <h1 className="mt-6 text-display text-5xl font-medium leading-[1.02] md:text-6xl lg:text-7xl">
            The VEIL Protocol.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
            How shield, send, reveal, and unshield work end-to-end — from your browser to FHE ciphertext on the EVM.
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-16 px-6 py-24 md:grid-cols-[220px_1fr]">
        {/* TOC */}
        <aside className="sticky top-24 hidden h-fit md:block">
          <div className="text-mono-veil mb-4 text-[10px] uppercase tracking-[0.22em] text-platinum-dim">Contents</div>
          <ul className="space-y-2.5 border-l border-border pl-4">
            {TOC.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </aside>

        <div className="max-w-3xl space-y-20">
          <Article id="overview" title="Protocol Overview">
            <p>
              VEIL is a non-custodial Chrome extension wallet that shields ERC20 tokens and native ETH into
              <strong className="text-foreground"> FHERC20 </strong>
              encrypted equivalents. Balances become <code>euint64</code> ciphertexts, transfers carry encrypted
              amounts, and only the holder of a valid permit can decrypt their own state — off-chain, in the browser.
            </p>
            <p>
              The protocol is built on <strong className="text-foreground">Fhenix CoFHE</strong> using the official
              FHERC20 standard. There is no custom cryptography, no trusted setup, and no pooled liquidity.
            </p>
          </Article>

          <Article id="architecture" title="Architecture">
            <p>
              Three layers cooperate to keep your state private without sacrificing EVM compatibility.
            </p>
            <div className="not-prose my-8 grid gap-px overflow-hidden rounded-2xl border border-border/60 bg-border/60">
              {[
                ["Browser", "Chrome MV3 extension. Keys, encryption, permits, and decryption all happen here."],
                ["FHERC20 Contracts", "ShieldedETH, ShieldedUSDC, VeilRegistry. Standard Fhenix wrappers, deployed per-chain."],
                ["Fhenix CoFHE", "Off-chain coprocessor that finalizes FHE operations and produces decryption attestations."],
              ].map(([t, b]) => (
                <div key={t} className="bg-background p-6">
                  <div className="text-mono-veil text-[11px] uppercase tracking-[0.2em] text-platinum-dim">Layer</div>
                  <div className="mt-1 text-base font-medium">{t}</div>
                  <p className="mt-2 text-sm text-muted-foreground">{b}</p>
                </div>
              ))}
            </div>
          </Article>

          <Article id="shield" title="Shield Flow">
            <p>
              Shielding wraps a public token into its FHERC20 equivalent. The deposit amount is encrypted on the
              client and submitted as ciphertext input to the wrapper contract.
            </p>
            <CodeBlock code={`// 1. Encrypt the deposit amount client-side\nconst ct = await cofhe.encrypt(amount, "uint64");\n\n// 2. Submit to the wrapper\nawait shieldedETH.shield(ct, { value: amount });`} />
          </Article>

          <Article id="send" title="Send Flow">
            <p>
              <code>confidentialTransfer()</code> takes a recipient and an encrypted amount. The chain sees only
              ciphertext — no observer learns the value, ever.
            </p>
            <CodeBlock code={`const ct = await cofhe.encrypt(amount, "uint64");\nawait shieldedETH.confidentialTransfer(recipient, ct);`} />
          </Article>

          <Article id="unshield" title="Unshield Flow">
            <p>Unshielding is a three-step claim: burn the FHERC20, wait for CoFHE decryption, then claim the original token.</p>
            <ol className="not-prose mt-6 space-y-3">
              {["Burn FHERC20 with target amount", "CoFHE decrypts and signs an attestation", "Call claim() to release the underlying token"].map((s, i) => (
                <li key={s} className="flex items-start gap-4 rounded-xl border border-border/60 bg-surface p-4">
                  <span className="text-mono-veil text-xs text-platinum-dim">0{i + 1}</span>
                  <span className="text-sm text-foreground">{s}</span>
                </li>
              ))}
            </ol>
          </Article>

          <Article id="contracts" title="Smart Contracts">
            <div className="not-prose grid gap-3">
              {[
                ["ShieldedETH.sol", "FHERC20NativeWrapper for native ETH"],
                ["ShieldedUSDC.sol", "FHERC20ERC20Wrapper for USDC"],
                ["VeilRegistry.sol", "Encrypted on-chain address book"],
              ].map(([f, d]) => (
                <div key={f} className="flex items-center justify-between rounded-xl border border-border/60 bg-surface px-5 py-4">
                  <div>
                    <div className="text-mono-veil text-sm text-platinum">{f}</div>
                    <div className="text-xs text-muted-foreground">{d}</div>
                  </div>
                  <div className="text-mono-veil text-[10px] uppercase tracking-[0.2em] text-platinum-dim">Deployed · 3 chains</div>
                </div>
              ))}
            </div>
          </Article>

          <Article id="faq" title="FAQ">
            <div className="not-prose space-y-px overflow-hidden rounded-2xl border border-border/60 bg-border/60">
              {FAQS.map(([q, a]) => (
                <details key={q} className="group bg-background p-6 open:bg-surface">
                  <summary className="flex cursor-pointer items-center justify-between gap-6 text-base font-medium">
                    {q}
                    <span className="text-platinum-dim transition-transform group-open:rotate-45" aria-hidden>+</span>
                  </summary>
                  <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{a}</p>
                </details>
              ))}
            </div>
          </Article>

          <div className="rounded-2xl border border-border/60 bg-surface p-8">
            <h3 className="text-2xl font-medium">Ready to shield?</h3>
            <p className="mt-2 text-sm text-muted-foreground">Install the extension and encrypt your first balance in under a minute.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="/#install" className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground hover:opacity-90">
                Install Extension <span aria-hidden>→</span>
              </a>
              <Link to="/" className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-3 text-sm font-medium hover:border-foreground/40">
                Back home
              </Link>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

function Article({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24">
      <div className="text-mono-veil text-[11px] uppercase tracking-[0.22em] text-platinum-dim">Section</div>
      <h2 className="mt-2 text-display text-3xl font-medium md:text-4xl">{title}</h2>
      <div className="prose-veil mt-6 space-y-4 text-base leading-relaxed text-muted-foreground [&_strong]:text-foreground [&_code]:text-mono-veil [&_code]:text-platinum [&_code]:text-[0.9em]">
        {children}
      </div>
    </section>
  );
}

function CodeBlock({ code }: { code: string }) {
  return (
    <pre className="not-prose mt-6 overflow-x-auto rounded-xl border border-border/60 bg-obsidian p-5 text-mono-veil text-sm leading-relaxed text-platinum">
      <code>{code}</code>
    </pre>
  );
}

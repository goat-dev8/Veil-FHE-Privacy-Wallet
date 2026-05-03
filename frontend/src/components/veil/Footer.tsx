import { Link } from "@tanstack/react-router";
import { VeilMark } from "./Nav";

export function Footer() {
  return (
    <footer className="relative border-t border-border/60 bg-obsidian">
      <div className="mx-auto max-w-7xl px-6 py-20">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link to="/" className="flex items-center gap-2.5">
              <VeilMark />
              <span className="text-display text-base font-semibold tracking-[0.18em]">VEIL</span>
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Shield Everything. Trust Nothing. The first FHE-powered privacy wallet for EVM.
            </p>
          </div>
          <FooterCol title="Product" links={[["How it works", "/#how"], ["Chains", "/#chains"], ["Contracts", "/#contracts"]]} />
          <FooterCol title="Resources" links={[["Documentation", "/docs"], ["Architecture", "/docs#architecture"], ["FAQ", "/docs#faq"]]} />
          <FooterCol title="Community" links={[["GitHub", "https://github.com/goat-dev8/Veil-FHE-Privacy-Wallet"], ["X / Twitter", "https://x.com/veilwallet"], ["Discord", "https://discord.gg/veil"]]} />
        </div>
        <div className="veil-divider mt-16" />
        <div className="mt-8 flex flex-col items-start justify-between gap-4 text-xs text-muted-foreground md:flex-row md:items-center">
          <p>© {new Date().getFullYear()} VEIL. Built on Fhenix CoFHE.</p>
          <p className="text-mono-veil tracking-wider">SHIELD EVERYTHING / TRUST NOTHING</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <h4 className="text-mono-veil text-[11px] uppercase tracking-[0.18em] text-platinum-dim">{title}</h4>
      <ul className="mt-4 space-y-3">
        {links.map(([label, href]) => (
          <li key={label}>
            <a href={href} className="text-sm text-foreground/80 transition-colors hover:text-foreground">{label}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}

import { Link } from "@tanstack/react-router";

export function Nav() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-border/60 bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <VeilMark />
          <span className="text-display text-base font-semibold tracking-[0.18em]">VEIL</span>
        </Link>
        <nav className="hidden items-center gap-9 md:flex">
          <a href="/#how" className="text-sm text-muted-foreground transition-colors hover:text-foreground">How it works</a>
          <a href="/#chains" className="text-sm text-muted-foreground transition-colors hover:text-foreground">Chains</a>
          <a href="/#contracts" className="text-sm text-muted-foreground transition-colors hover:text-foreground">Contracts</a>
          <Link to="/docs" className="text-sm text-muted-foreground transition-colors hover:text-foreground">Docs</Link>
          <a href="https://github.com/goat-dev8/Veil-FHE-Privacy-Wallet" target="_blank" rel="noreferrer" className="text-sm text-muted-foreground transition-colors hover:text-foreground">GitHub</a>
        </nav>
        <a
          href="#install"
          className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-medium text-primary-foreground transition-all hover:opacity-90"
        >
          Install Extension
          <span aria-hidden>→</span>
        </a>
      </div>
    </header>
  );
}

export function VeilMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`h-5 w-5 ${className}`} fill="none">
      <path
        d="M12 2L3 7v6c0 4.5 3.8 8.5 9 9 5.2-.5 9-4.5 9-9V7l-9-5z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M8 12l2.5 2.5L16 9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

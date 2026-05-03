// ─── Chain definitions ────────────────────────────────────────────────────────
export type SupportedChainId = 11155111 | 421614 | 84532;

export interface ChainConfig {
  chainId: SupportedChainId;
  name: string;
  shortName: string;
  rpcUrl: string;
  explorerUrl: string;
  wethAddress: string;
}

export const CHAINS: Record<SupportedChainId, ChainConfig> = {
  11155111: {
    chainId: 11155111,
    name: "Ethereum Sepolia",
    shortName: "eth-sepolia",
    rpcUrl: "https://ethereum-sepolia-rpc.publicnode.com",
    explorerUrl: "https://sepolia.etherscan.io",
    wethAddress: "0xfFf9976782d46CC05630D1f6eBAb18b2324d6B14",
  },
  421614: {
    chainId: 421614,
    name: "Arbitrum Sepolia",
    shortName: "arb-sepolia",
    rpcUrl: "https://sepolia-rollup.arbitrum.io/rpc",
    explorerUrl: "https://sepolia.arbiscan.io",
    wethAddress: "0x980B62Da83eFf3D4576C647993b0c1D7faf17c73",
  },
  84532: {
    chainId: 84532,
    name: "Base Sepolia",
    shortName: "base-sepolia",
    rpcUrl: "https://sepolia.base.org",
    explorerUrl: "https://sepolia.basescan.org",
    wethAddress: "0x4200000000000000000000000000000000000006",
  },
};

export const DEFAULT_CHAIN_ID: SupportedChainId = 421614; // Arbitrum Sepolia

// ─── Token types ─────────────────────────────────────────────────────────────
export type TokenSymbol = "ETH" | "USDC" | "sETH" | "sUSDC";

export interface TokenInfo {
  symbol: TokenSymbol;
  name: string;
  decimals: number;
  isShielded: boolean;
}

export const TOKENS: Record<TokenSymbol, TokenInfo> = {
  ETH: { symbol: "ETH", name: "Ether", decimals: 18, isShielded: false },
  USDC: { symbol: "USDC", name: "USD Coin", decimals: 6, isShielded: false },
  sETH: { symbol: "sETH", name: "Shielded ETH", decimals: 6, isShielded: true },
  sUSDC: { symbol: "sUSDC", name: "Shielded USDC", decimals: 6, isShielded: true },
};

// ─── ERC-5564 scheme ─────────────────────────────────────────────────────────
export const STEALTH_SCHEME_ID = 2n; // secp256k1 with view tags

// ─── Storage keys ────────────────────────────────────────────────────────────
export const STORAGE_KEYS = {
  ENCRYPTED_VAULT: "veil_vault",
  ACTIVE_CHAIN: "veil_chain",
  LOCK_TIMEOUT: "veil_lock_timeout",
} as const;

// ─── Lock timeout ─────────────────────────────────────────────────────────────
export const DEFAULT_LOCK_TIMEOUT_MS = 15 * 60 * 1000; // 15 minutes

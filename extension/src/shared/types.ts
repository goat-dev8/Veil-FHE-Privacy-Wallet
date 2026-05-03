import type { SupportedChainId, TokenSymbol } from "./constants";

// ─── Wallet state ─────────────────────────────────────────────────────────────
export interface WalletAccount {
  address: string;
  /** hex-encoded spend public key (33 bytes, secp256k1 compressed) */
  spendPubKey: string;
  /** hex-encoded view public key (33 bytes, secp256k1 compressed) */
  viewPubKey: string;
}

export interface VaultData {
  /** AES-256-GCM encrypted private key — hex salt:iv:ciphertext */
  encryptedPrivKey: string;
  /** AES-256-GCM encrypted mnemonic phrase (12 words) */
  encryptedMnemonic?: string;
  /** AES-256-GCM encrypted stealth spend private key */
  encryptedSpendKey: string;
  /** AES-256-GCM encrypted stealth view private key */
  encryptedViewKey: string;
  address: string;
  spendPubKey: string;
  viewPubKey: string;
  createdAt: number;
}

// ─── Balance types ────────────────────────────────────────────────────────────
export interface ShieldedBalance {
  symbol: TokenSymbol;
  /** ctHash of the euint64 balance — BigInt serialized as hex string */
  ctHash: string;
  /** Decrypted plaintext amount (only available after user decrypts) */
  plaintext?: bigint;
  decimals: number;
}

export interface WalletBalances {
  chainId: SupportedChainId;
  eth: bigint;
  usdc: bigint;
  sETH: ShieldedBalance;
  sUSDC: ShieldedBalance;
  updatedAt: number;
}

// ─── Stealth address ──────────────────────────────────────────────────────────
export interface StealthKeys {
  spendPrivKey: string; // hex
  viewPrivKey: string;  // hex
  spendPubKey: string;  // hex 33 bytes
  viewPubKey: string;   // hex 33 bytes
}

export interface StealthMeta {
  /** ABI-encoded (spendPubKey, viewPubKey) as 66 bytes */
  metaAddress: string;
  spendPubKey: string;
  viewPubKey: string;
}

// ─── Transaction types ────────────────────────────────────────────────────────
export type TxStatus = "pending" | "confirmed" | "failed";

export interface ActivityItem {
  id: string;
  type: "shield" | "unshield" | "privateSend" | "receive" | "deposit" | "withdraw";
  chainId: SupportedChainId;
  txHash: string;
  status: TxStatus;
  token: TokenSymbol;
  /** Serialized as string because amounts can be huge */
  amount?: string;
  from?: string;
  to?: string;
  stealthAddress?: string;
  timestamp: number;
}

// ─── Message types (popup ↔ service worker) ───────────────────────────────────
export type MessageType =
  | "UNLOCK"
  | "LOCK"
  | "CREATE_WALLET"
  | "IMPORT_WALLET"
  | "IMPORT_MNEMONIC"
  | "EXPORT_MNEMONIC"
  | "GET_STATE"
  | "GET_BALANCES"
  | "SHIELD_ETH"
  | "SHIELD_USDC"
  | "UNSHIELD"
  | "UNSHIELD_ETH"
  | "PRIVATE_SEND"
  | "DEPOSIT_POOL"
  | "WITHDRAW_POOL"
  | "DECRYPT_BALANCE"
  | "SWITCH_CHAIN"
  | "SEND_ETH"
  | "GET_ACTIVITY"
  | "SCAN_STEALTH"
  | "ESTIMATE_GAS";

export interface VeilMessage<T = unknown> {
  type: MessageType;
  payload?: T;
  id: string; // for request/response correlation
}

export interface VeilResponse<T = unknown> {
  id: string;
  ok: boolean;
  data?: T;
  error?: string;
}

// ─── Global wallet state (returned by GET_STATE) ──────────────────────────────
export interface WalletState {
  isUnlocked: boolean;
  hasWallet: boolean;
  account: WalletAccount | null;
  chainId: SupportedChainId;
  balances: WalletBalances | null;
}

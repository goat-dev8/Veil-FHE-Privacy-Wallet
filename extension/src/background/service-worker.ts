/**
 * VEIL Service Worker — Background script for Chrome MV3.
 *
 * Handles all wallet operations:
 * - Key management (create/import/unlock/lock)
 * - FHE encryption via @cofhe/sdk/web (no window.ethereum)
 * - Shielding/unshielding assets
 * - Private sends via VeilPool
 * - Stealth address scanning
 */

import { encrypt, decrypt } from "./keystore";
import { generateStealthKeys } from "./stealth";
import { buildFheClient } from "./fhe-client";
import { Encryptable } from "@cofhe/sdk";
import { createPublicClient, http, parseEther } from "viem";
import { privateKeyToAccount, generatePrivateKey, generateMnemonic, mnemonicToAccount, english } from "viem/accounts";
import { CHAINS, STORAGE_KEYS, DEFAULT_CHAIN_ID, type SupportedChainId } from "../shared/constants";
import { CONTRACT_ADDRESSES } from "../shared/contracts";
import type {
  VeilMessage,
  VeilResponse,
  WalletState,
  VaultData,
  ActivityItem,
} from "../shared/types";

// ─── In-memory session state ─────────────────────────────────────────────────
let _decryptedPrivKey: string | null = null;
let _decryptedSpendKey: string | null = null;
let _decryptedViewKey: string | null = null;
let _activeChain: SupportedChainId = DEFAULT_CHAIN_ID;
let _lockTimer: ReturnType<typeof setTimeout> | null = null;
let _vault: VaultData | null = null;

// ─── Session keys (chrome.storage.session — cleared on browser close, NOT popup close) ──
const SESSION_KEYS = {
  PRIV:   "veil_s_pk",
  SPEND:  "veil_s_sk",
  VIEW:   "veil_s_vk",
  EXPIRY: "veil_s_exp",
} as const;
const ACTIVITY_KEY = "veil_activity";
const MAX_ACTIVITY = 50;

// ─── Lock ─────────────────────────────────────────────────────────────────────
function lockWallet(): void {
  _decryptedPrivKey = null;
  _decryptedSpendKey = null;
  _decryptedViewKey = null;
  if (_lockTimer) clearTimeout(_lockTimer);
  // Clear session keys (fire-and-forget — service worker may already be dying)
  void chrome.storage.session.remove([SESSION_KEYS.PRIV, SESSION_KEYS.SPEND, SESSION_KEYS.VIEW, SESSION_KEYS.EXPIRY]);
}

function resetLockTimer(ms = 15 * 60 * 1000): void {
  if (_lockTimer) clearTimeout(_lockTimer);
  _lockTimer = setTimeout(lockWallet, ms);
}

// ─── State helpers ────────────────────────────────────────────────────────────
async function getVault(): Promise<VaultData | null> {
  if (_vault) return _vault;
  const result = await chrome.storage.local.get(STORAGE_KEYS.ENCRYPTED_VAULT);
  _vault = result[STORAGE_KEYS.ENCRYPTED_VAULT] ?? null;
  return _vault;
}

async function saveVault(vault: VaultData): Promise<void> {
  _vault = vault;
  await chrome.storage.local.set({ [STORAGE_KEYS.ENCRYPTED_VAULT]: vault });
}

async function saveSessionKeys(priv: string, spend: string, view: string): Promise<void> {
  await chrome.storage.session.set({
    [SESSION_KEYS.PRIV]:   priv,
    [SESSION_KEYS.SPEND]:  spend,
    [SESSION_KEYS.VIEW]:   view,
    [SESSION_KEYS.EXPIRY]: Date.now() + 15 * 60 * 1000,
  });
}

async function saveActivity(item: Omit<ActivityItem, "id">): Promise<ActivityItem> {
  const stored = await chrome.storage.local.get(ACTIVITY_KEY);
  const list: ActivityItem[] = stored[ACTIVITY_KEY] ?? [];
  const newItem: ActivityItem = { ...item, id: crypto.randomUUID() };
  list.unshift(newItem);
  if (list.length > MAX_ACTIVITY) list.splice(MAX_ACTIVITY);
  await chrome.storage.local.set({ [ACTIVITY_KEY]: list });
  return newItem;
}

async function updateActivityStatus(id: string, status: ActivityItem["status"], txHash?: string): Promise<void> {
  const stored = await chrome.storage.local.get(ACTIVITY_KEY);
  const list: ActivityItem[] = stored[ACTIVITY_KEY] ?? [];
  const idx = list.findIndex(a => a.id === id);
  if (idx !== -1) {
    list[idx] = { ...list[idx], status, ...(txHash ? { txHash } : {}) };
    await chrome.storage.local.set({ [ACTIVITY_KEY]: list });
  }
}

function getWalletState(): WalletState {
  return {
    isUnlocked: !!_decryptedPrivKey,
    hasWallet: !!_vault,
    account: _vault
      ? {
          address: _vault.address,
          spendPubKey: _vault.spendPubKey,
          viewPubKey: _vault.viewPubKey,
        }
      : null,
    chainId: _activeChain,
    balances: null, // fetched separately
  };
}

// ─── Message handler ──────────────────────────────────────────────────────────

// Open VEIL as a side panel when the toolbar icon is clicked.
// Falls back gracefully on older Chrome that lacks sidePanel API.
chrome.runtime.onInstalled.addListener(() => {
  if (chrome.sidePanel) {
    chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});
  }
});

chrome.action.onClicked.addListener((tab) => {
  if (chrome.sidePanel && tab.id != null) {
    chrome.sidePanel.open({ tabId: tab.id }).catch(() => {});
  }
});

chrome.runtime.onMessage.addListener(
  (
    message: VeilMessage,
    _sender: chrome.runtime.MessageSender,
    sendResponse: (response: VeilResponse) => void
  ) => {
    handleMessage(message).then(sendResponse).catch((err) => {
      sendResponse({ id: message.id, ok: false, error: String(err) });
    });
    return true; // keep channel open for async response
  }
);

async function handleMessage(msg: VeilMessage): Promise<VeilResponse> {
  const { type, payload, id } = msg;

  switch (type) {
    case "GET_STATE": {
      // Vault: reload from chrome.storage.local (survives SW restart).
      await getVault();
      // Keys: restore from chrome.storage.session (cleared on browser close, NOT popup close).
      if (!_decryptedPrivKey) {
        const s = await chrome.storage.session.get([SESSION_KEYS.PRIV, SESSION_KEYS.SPEND, SESSION_KEYS.VIEW, SESSION_KEYS.EXPIRY]);
        if (s[SESSION_KEYS.PRIV] && s[SESSION_KEYS.EXPIRY] && Date.now() < (s[SESSION_KEYS.EXPIRY] as number)) {
          _decryptedPrivKey  = s[SESSION_KEYS.PRIV] as string;
          _decryptedSpendKey = s[SESSION_KEYS.SPEND] as string;
          _decryptedViewKey  = s[SESSION_KEYS.VIEW] as string;
        }
      }
      const stored = await chrome.storage.local.get(STORAGE_KEYS.ACTIVE_CHAIN);
      if (stored[STORAGE_KEYS.ACTIVE_CHAIN]) {
        _activeChain = stored[STORAGE_KEYS.ACTIVE_CHAIN] as SupportedChainId;
      }
      return { id, ok: true, data: getWalletState() };
    }

    case "CREATE_WALLET": {
      const { password } = payload as { password: string };
      const mnemonic = generateMnemonic(english);
      const hdAccount = mnemonicToAccount(mnemonic);
      const privKey = hdAccount.getHdKey().privateKey
        ? Buffer.from(hdAccount.getHdKey().privateKey!).toString("hex")
        : generatePrivateKey().slice(2);
      const account = privateKeyToAccount(`0x${privKey}`);
      const stealthKeys = generateStealthKeys();

      const vault: VaultData = {
        encryptedPrivKey:   await encrypt(privKey, password),
        encryptedMnemonic:  await encrypt(mnemonic, password),
        encryptedSpendKey:  await encrypt(stealthKeys.spendPrivKey, password),
        encryptedViewKey:   await encrypt(stealthKeys.viewPrivKey, password),
        address:     account.address,
        spendPubKey: stealthKeys.spendPubKey,
        viewPubKey:  stealthKeys.viewPubKey,
        createdAt:   Date.now(),
      };
      await saveVault(vault);

      _decryptedPrivKey  = privKey;
      _decryptedSpendKey = stealthKeys.spendPrivKey;
      _decryptedViewKey  = stealthKeys.viewPrivKey;
      await saveSessionKeys(privKey, stealthKeys.spendPrivKey, stealthKeys.viewPrivKey);
      resetLockTimer();

      return { id, ok: true, data: { address: account.address, mnemonic } };
    }

    case "IMPORT_WALLET": {
      const { privateKey, password } = payload as { privateKey: string; password: string };
      const privKey = privateKey.replace(/^0x/, "");
      const account = privateKeyToAccount(`0x${privKey}`);
      const stealthKeys = generateStealthKeys();

      const vault: VaultData = {
        encryptedPrivKey:  await encrypt(privKey, password),
        encryptedSpendKey: await encrypt(stealthKeys.spendPrivKey, password),
        encryptedViewKey:  await encrypt(stealthKeys.viewPrivKey, password),
        address:     account.address,
        spendPubKey: stealthKeys.spendPubKey,
        viewPubKey:  stealthKeys.viewPubKey,
        createdAt:   Date.now(),
      };
      await saveVault(vault);

      _decryptedPrivKey  = privKey;
      _decryptedSpendKey = stealthKeys.spendPrivKey;
      _decryptedViewKey  = stealthKeys.viewPrivKey;
      await saveSessionKeys(privKey, stealthKeys.spendPrivKey, stealthKeys.viewPrivKey);
      resetLockTimer();

      return { id, ok: true, data: { address: account.address } };
    }

    case "IMPORT_MNEMONIC": {
      const { mnemonic, password } = payload as { mnemonic: string; password: string };
      const words = mnemonic.trim().split(/\s+/);
      if (words.length !== 12 && words.length !== 24) {
        return { id, ok: false, error: "Seed phrase must be 12 or 24 words" };
      }
      let hdAccount;
      try { hdAccount = mnemonicToAccount(mnemonic.trim()); }
      catch { return { id, ok: false, error: "Invalid seed phrase" }; }

      const privKey = hdAccount.getHdKey().privateKey
        ? Buffer.from(hdAccount.getHdKey().privateKey!).toString("hex")
        : generatePrivateKey().slice(2);
      const account = privateKeyToAccount(`0x${privKey}`);
      const stealthKeys = generateStealthKeys();

      const vault: VaultData = {
        encryptedPrivKey:  await encrypt(privKey, password),
        encryptedMnemonic: await encrypt(mnemonic.trim(), password),
        encryptedSpendKey: await encrypt(stealthKeys.spendPrivKey, password),
        encryptedViewKey:  await encrypt(stealthKeys.viewPrivKey, password),
        address:     account.address,
        spendPubKey: stealthKeys.spendPubKey,
        viewPubKey:  stealthKeys.viewPubKey,
        createdAt:   Date.now(),
      };
      await saveVault(vault);

      _decryptedPrivKey  = privKey;
      _decryptedSpendKey = stealthKeys.spendPrivKey;
      _decryptedViewKey  = stealthKeys.viewPrivKey;
      await saveSessionKeys(privKey, stealthKeys.spendPrivKey, stealthKeys.viewPrivKey);
      resetLockTimer();

      return { id, ok: true, data: { address: account.address } };
    }

    case "EXPORT_MNEMONIC": {
      if (!_decryptedPrivKey) return { id, ok: false, error: "Wallet locked" };
      const { password } = payload as { password: string };
      const vault = await getVault();
      if (!vault) return { id, ok: false, error: "No wallet" };
      try {
        // Re-authenticate with password before exposing sensitive data
        await decrypt(vault.encryptedPrivKey, password);
        if (!vault.encryptedMnemonic) return { id, ok: false, error: "No seed phrase (wallet imported via private key)" };
        const mnemonic = await decrypt(vault.encryptedMnemonic, password);
        return { id, ok: true, data: { mnemonic } };
      } catch {
        return { id, ok: false, error: "Wrong password" };
      }
    }

    case "ESTIMATE_GAS": {
      if (!_decryptedPrivKey) return { id, ok: false, error: "Wallet locked" };
      const { to, amountEth } = payload as { to?: string; amountEth?: string };
      const vault = await getVault();
      if (!vault) return { id, ok: false, error: "No wallet" };
      const chain = CHAINS[_activeChain];
      const publicClient = createPublicClient({ transport: http(chain.rpcUrl) });
      try {
        const [gasPrice, gasEstimate] = await Promise.all([
          publicClient.getGasPrice(),
          publicClient.estimateGas({
            account: vault.address as `0x${string}`,
            to: (to ?? vault.address) as `0x${string}`,
            value: amountEth ? parseEther(amountEth) : 0n,
          }),
        ]);
        const gasFeeWei = gasPrice * gasEstimate;
        return { id, ok: true, data: { gasFeeWei: gasFeeWei.toString(), gasPrice: gasPrice.toString(), gasEstimate: gasEstimate.toString() } };
      } catch {
        return { id, ok: false, error: "Could not estimate gas" };
      }
    }

    case "UNLOCK": {
      const { password } = payload as { password: string };
      const vault = await getVault();
      if (!vault) return { id, ok: false, error: "No wallet found" };

      try {
        _decryptedPrivKey = await decrypt(vault.encryptedPrivKey, password);
        _decryptedSpendKey = await decrypt(vault.encryptedSpendKey, password);
        _decryptedViewKey = await decrypt(vault.encryptedViewKey, password);
        await saveSessionKeys(_decryptedPrivKey, _decryptedSpendKey!, _decryptedViewKey!);
        resetLockTimer();
        return { id, ok: true, data: getWalletState() };
      } catch {
        return { id, ok: false, error: "Wrong password" };
      }
    }

    case "LOCK":
      lockWallet();
      return { id, ok: true };

    case "SWITCH_CHAIN": {
      const { chainId } = payload as { chainId: SupportedChainId };
      _activeChain = chainId;
      await chrome.storage.local.set({ [STORAGE_KEYS.ACTIVE_CHAIN]: chainId });
      return { id, ok: true, data: { chainId } };
    }

    case "GET_BALANCES": {
      if (!_decryptedPrivKey) return { id, ok: false, error: "Wallet locked" };
      const vault = await getVault();
      if (!vault) return { id, ok: false, error: "No wallet" };

      const balances = await fetchBalances(vault.address, _activeChain);
      return { id, ok: true, data: balances };
    }

    case "SHIELD_ETH": {
      if (!_decryptedPrivKey) return { id, ok: false, error: "Wallet locked" };
      const { amountEth } = payload as { amountEth: string };
      const v1 = await getVault();
      // Save pending immediately — user sees it right away
      const act1 = await saveActivity({ type: "shield", chainId: _activeChain, txHash: "", status: "pending", token: "ETH", amount: amountEth, from: v1?.address, timestamp: Date.now() });
      try {
        const txHash = await shieldETH(amountEth);
        // Update to confirmed with actual hash (fire-and-forget receipt wait)
        await updateActivityStatus(act1.id, "confirmed", txHash);
        return { id, ok: true, data: { txHash } };
      } catch (err) {
        await updateActivityStatus(act1.id, "failed");
        return { id, ok: false, error: String(err) };
      }
    }

    case "SHIELD_USDC": {
      if (!_decryptedPrivKey) return { id, ok: false, error: "Wallet locked" };
      const { amountUsdc } = payload as { amountUsdc: string };
      const v2 = await getVault();
      const act2 = await saveActivity({ type: "shield", chainId: _activeChain, txHash: "", status: "pending", token: "USDC", amount: amountUsdc, from: v2?.address, timestamp: Date.now() });
      try {
        const txHash = await shieldUSDC(amountUsdc);
        await updateActivityStatus(act2.id, "confirmed", txHash);
        return { id, ok: true, data: { txHash } };
      } catch (err) {
        await updateActivityStatus(act2.id, "failed");
        return { id, ok: false, error: String(err) };
      }
    }

    case "SEND_ETH": {
      if (!_decryptedPrivKey) return { id, ok: false, error: "Wallet locked" };
      const { to, amountEth } = payload as { to: string; amountEth: string };
      if (!/^0x[0-9a-fA-F]{40}$/.test(to)) return { id, ok: false, error: "Invalid address" };
      const v3 = await getVault();
      const act3 = await saveActivity({ type: "withdraw", chainId: _activeChain, txHash: "", status: "pending", token: "ETH", amount: amountEth, from: v3?.address, to, timestamp: Date.now() });
      try {
        const txHash = await sendETH(to, amountEth);
        await updateActivityStatus(act3.id, "confirmed", txHash);
        return { id, ok: true, data: { txHash } };
      } catch (err) {
        await updateActivityStatus(act3.id, "failed");
        return { id, ok: false, error: String(err) };
      }
    }

    case "PRIVATE_SEND": {
      if (!_decryptedPrivKey) return { id, ok: false, error: "Wallet locked" };
      const { stealthRecipient, amountUnits } = payload as {
        stealthRecipient: string;
        amountUnits: string;
      };
      const v4 = await getVault();
      const act4 = await saveActivity({ type: "privateSend", chainId: _activeChain, txHash: "", status: "pending", token: "sETH", amount: amountUnits, from: v4?.address, stealthAddress: stealthRecipient, timestamp: Date.now() });
      try {
        const txHash = await privateSend(stealthRecipient, BigInt(amountUnits));
        await updateActivityStatus(act4.id, "confirmed", txHash);
        return { id, ok: true, data: { txHash } };
      } catch (err) {
        await updateActivityStatus(act4.id, "failed");
        return { id, ok: false, error: String(err) };
      }
    }

    case "UNSHIELD_ETH": {
      if (!_decryptedPrivKey) return { id, ok: false, error: "Wallet locked" };
      const { amountUnits: unshieldUnits } = payload as { amountUnits: string };
      const vu = await getVault();
      const displayAmt = (Number(BigInt(unshieldUnits)) / 1e6).toFixed(6);
      const actu = await saveActivity({ type: "unshield", chainId: _activeChain, txHash: "", status: "pending", token: "ETH", amount: displayAmt, from: vu?.address, timestamp: Date.now() });
      try {
        const claimTxHash = await unshieldETH(BigInt(unshieldUnits));
        await updateActivityStatus(actu.id, "confirmed", claimTxHash);
        return { id, ok: true, data: { txHash: claimTxHash } };
      } catch (err) {
        await updateActivityStatus(actu.id, "failed");
        return { id, ok: false, error: String(err) };
      }
    }

    case "DECRYPT_BALANCE": {
      if (!_decryptedPrivKey) return { id, ok: false, error: "Wallet locked" };
      const { ctHash, token } = payload as { ctHash: string; token: string };
      const plaintext = await decryptBalance(ctHash, token);
      return { id, ok: true, data: { plaintext: plaintext.toString() } };
    }

    case "GET_ACTIVITY": {
      const stored = await chrome.storage.local.get(ACTIVITY_KEY);
      return { id, ok: true, data: stored[ACTIVITY_KEY] ?? [] };
    }

    default:
      return { id, ok: false, error: `Unknown message type: ${type}` };
  }
}

// ─── Operation implementations ────────────────────────────────────────────────

async function fetchBalances(address: string, chainId: SupportedChainId) {
  const chain = CHAINS[chainId];
  const client = createPublicClient({ transport: http(chain.rpcUrl) });

  // Always fetch native ETH first — this must not fail
  const eth = await client.getBalance({ address: address as `0x${string}` });
  const addrs = CONTRACT_ADDRESSES[chainId];

  // Fetch FHE contract handles — these may fail on chains where contracts
  // aren't yet confirmed, so we catch individually and return null on error
  const [sEthHandle, sUsdcHandle] = await Promise.all([
    client.readContract({
      address: addrs.shieldedETH as `0x${string}`,
      abi: [{ name: "confidentialBalanceOf", type: "function", inputs: [{ type: "address" }], outputs: [{ type: "bytes32" }], stateMutability: "view" }],
      functionName: "confidentialBalanceOf",
      args: [address as `0x${string}`],
    }).catch(() => null),
    client.readContract({
      address: addrs.shieldedUSDC as `0x${string}`,
      abi: [{ name: "confidentialBalanceOf", type: "function", inputs: [{ type: "address" }], outputs: [{ type: "bytes32" }], stateMutability: "view" }],
      functionName: "confidentialBalanceOf",
      args: [address as `0x${string}`],
    }).catch(() => null),
  ]);

  return {
    chainId,
    eth: eth.toString(),
    sETH: { ctHash: sEthHandle as string | null },
    sUSDC: { ctHash: sUsdcHandle as string | null },
    updatedAt: Date.now(),
  };
}

async function shieldETH(amountEth: string): Promise<string> {
  const vault = await getVault();
  if (!vault || !_decryptedPrivKey) throw new Error("Wallet locked");

  const { walletClient } = await buildFheClient(_activeChain, _decryptedPrivKey);
  const addrs = CONTRACT_ADDRESSES[_activeChain];

  const hash = await (walletClient as any).writeContract({
    address: addrs.shieldedETH,
    abi: [{ name: "shieldNative", type: "function", inputs: [{ type: "address" }], outputs: [{ type: "uint256" }], stateMutability: "payable" }],
    functionName: "shieldNative",
    args: [vault.address],
    value: parseEther(amountEth),
  });

  return hash;
}

async function shieldUSDC(amountUsdc: string): Promise<string> {
  const vault = await getVault();
  if (!vault || !_decryptedPrivKey) throw new Error("Wallet locked");

  const { walletClient } = await buildFheClient(_activeChain, _decryptedPrivKey);
  const addrs = CONTRACT_ADDRESSES[_activeChain];

  // Amount in 6-decimal units
  const amount = BigInt(Math.round(parseFloat(amountUsdc) * 1_000_000));

  // Per-chain public USDC addresses (test tokens)
  const USDC_ADDRESSES: Record<number, string> = {
    11155111: "0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238", // eth-sepolia
    421614:   "0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d", // arb-sepolia
    84532:    "0x036CbD53842c5426634e7929541eC2318f3dCF7e", // base-sepolia
  };
  const usdcAddress = USDC_ADDRESSES[_activeChain];

  // Approve first
  await (walletClient as any).writeContract({
    address: usdcAddress,
    abi: [{ name: "approve", type: "function", inputs: [{ type: "address" }, { type: "uint256" }], outputs: [{ type: "bool" }], stateMutability: "nonpayable" }],
    functionName: "approve",
    args: [addrs.shieldedUSDC, amount],
  });

  const hash = await (walletClient as any).writeContract({
    address: addrs.shieldedUSDC,
    abi: [{ name: "shield", type: "function", inputs: [{ type: "address" }, { type: "uint256" }], outputs: [{ type: "uint256" }], stateMutability: "nonpayable" }],
    functionName: "shield",
    args: [vault.address, amount],
  });

  return hash;
}

async function sendETH(to: string, amountEth: string): Promise<string> {
  if (!_decryptedPrivKey) throw new Error("Wallet locked");
  const { walletClient } = await buildFheClient(_activeChain, _decryptedPrivKey);
  const hash = await walletClient.sendTransaction({
    to: to as `0x${string}`,
    value: parseEther(amountEth),
  });
  return hash;
}

async function privateSend(
  stealthRecipient: string,
  amountUnits: bigint
): Promise<string> {
  if (!_decryptedPrivKey) throw new Error("Wallet locked");

  const { cofheClient, walletClient } = await buildFheClient(_activeChain, _decryptedPrivKey);
  const addrs = CONTRACT_ADDRESSES[_activeChain];

  // Encrypt the amount
  const [encAmount] = await cofheClient
    .encryptInputs([Encryptable.uint64(amountUnits)])
    .execute();

  const hash = await (walletClient as any).writeContract({
    address: addrs.veilPool,
    abi: [{
      name: "privateSend",
      type: "function",
      inputs: [
        { type: "address", name: "stealthRecipient" },
        { type: "tuple", name: "encAmount", components: [
          { type: "uint256", name: "ctHash" },
          { type: "uint8", name: "securityZone" },
          { type: "uint8", name: "utype" },
          { type: "bytes", name: "signature" },
        ]},
      ],
      outputs: [],
      stateMutability: "nonpayable",
    }],
    functionName: "privateSend",
    args: [stealthRecipient, encAmount],
  });

  return hash;
}

async function decryptBalance(ctHash: string, _token: string): Promise<bigint> {
  if (!_decryptedPrivKey) throw new Error("Wallet locked");

  const { cofheClient } = await buildFheClient(_activeChain, _decryptedPrivKey);

  // Request decryption from CoFHE coprocessor
  const result = await cofheClient
    .decryptForView(BigInt(ctHash), 5 /* FheTypes.Uint64 */)
    .execute();

  return result as unknown as bigint;
}

async function unshieldETH(amountUnits: bigint): Promise<string> {
  const vault = await getVault();
  if (!vault || !_decryptedPrivKey) throw new Error("Wallet locked");

  const { cofheClient, walletClient } = await buildFheClient(_activeChain, _decryptedPrivKey);
  const chain = CHAINS[_activeChain];
  const addrs = CONTRACT_ADDRESSES[_activeChain];
  const publicClient = createPublicClient({ transport: http(chain.rpcUrl) });

  const UNSHIELD_ABI = [
    { name: "unshield", type: "function", inputs: [{ type: "address", name: "from" }, { type: "address", name: "to" }, { type: "uint64", name: "amount" }], outputs: [{ type: "bytes32" }], stateMutability: "nonpayable" },
    { name: "getUserClaims", type: "function", inputs: [{ type: "address" }], outputs: [{ type: "tuple[]", components: [{ type: "address", name: "to" }, { type: "bytes32", name: "ctHash" }, { type: "uint64", name: "requestedAmount" }, { type: "uint64", name: "decryptedAmount" }, { type: "bool", name: "claimed" }] }], stateMutability: "view" },
    { name: "claimUnshielded", type: "function", inputs: [{ type: "bytes32", name: "ctHash" }, { type: "uint64", name: "decryptedAmount" }, { type: "bytes", name: "decryptionProof" }], outputs: [], stateMutability: "nonpayable" },
  ] as const;

  // Step 1: Call unshield — burns sETH and creates a pending claim
  const unshieldHash = await (walletClient as any).writeContract({
    address: addrs.shieldedETH,
    abi: UNSHIELD_ABI,
    functionName: "unshield",
    args: [vault.address as `0x${string}`, vault.address as `0x${string}`, amountUnits],
  });

  // Wait for unshield TX to confirm so the claim appears on-chain
  await publicClient.waitForTransactionReceipt({ hash: unshieldHash });

  // Step 2: Fetch pending claims to get the ctHash
  const claims = await publicClient.readContract({
    address: addrs.shieldedETH as `0x${string}`,
    abi: UNSHIELD_ABI,
    functionName: "getUserClaims",
    args: [vault.address as `0x${string}`],
  }) as Array<{ to: string; ctHash: string; requestedAmount: bigint; decryptedAmount: bigint; claimed: boolean }>;

  const pendingClaim = claims.find(c => !c.claimed && c.requestedAmount === amountUnits);
  if (!pendingClaim) throw new Error("Claim not found after unshield — try again");

  const ctHash = pendingClaim.ctHash as `0x${string}`;

  // Step 3: Get decryption proof from CoFHE threshold network
  const decryptResult = await cofheClient
    .decryptForTx(ctHash)
    .withoutPermit()
    .execute();

  // Step 4: Submit claimUnshielded with the proof to receive ETH
  const claimHash = await (walletClient as any).writeContract({
    address: addrs.shieldedETH,
    abi: UNSHIELD_ABI,
    functionName: "claimUnshielded",
    args: [ctHash, decryptResult.decryptedValue, decryptResult.signature],
  });

  return claimHash;
}

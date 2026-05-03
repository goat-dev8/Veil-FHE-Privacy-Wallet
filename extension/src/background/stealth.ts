/**
 * Stealth address utilities for VEIL.
 * ERC-5564: secp256k1 ECDH with view tags.
 * Uses @noble/secp256k1 v3 (pure TS, service worker compatible).
 */

import * as secp from "@noble/secp256k1";
import { keccak256 as viemKeccak256 } from "viem";
import type { StealthKeys, StealthMeta } from "../shared/types";

// secp256k1 curve order — well-known constant
const SECP256K1_N = 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141n;

// Convenience wrappers around @noble/secp256k1 v3 utilities
const { bytesToHex, hexToBytes, bytesToNumberBE } = secp.etc;

function sha256(data: Uint8Array): Uint8Array {
  return secp.hashes.sha256(data);
}

function hex2bytes(hex: string): Uint8Array {
  return hexToBytes(hex.replace(/^0x/, ""));
}

function bytes2hex(b: Uint8Array): string {
  return bytesToHex(b);
}

/** Generate a fresh stealth key pair (spend + view) */
export function generateStealthKeys(): StealthKeys {
  const spendPriv = secp.utils.randomSecretKey();
  const viewPriv = secp.utils.randomSecretKey();
  return {
    spendPrivKey: bytes2hex(spendPriv),
    viewPrivKey: bytes2hex(viewPriv),
    spendPubKey: bytes2hex(secp.getPublicKey(spendPriv, true)),
    viewPubKey: bytes2hex(secp.getPublicKey(viewPriv, true)),
  };
}

/** Encode spend + view public keys into a stealth meta-address (66 bytes) */
export function encodeStealthMeta(spendPubKey: string, viewPubKey: string): string {
  const spend = hex2bytes(spendPubKey);
  const view = hex2bytes(viewPubKey);
  if (spend.length !== 33 || view.length !== 33) {
    throw new Error("Public keys must be 33-byte compressed secp256k1 points");
  }
  const meta = new Uint8Array(66);
  meta.set(spend, 0);
  meta.set(view, 33);
  return "0x" + bytes2hex(meta);
}

/** Decode stealth meta-address bytes into spend + view public keys */
export function decodeStealthMeta(metaHex: string): StealthMeta {
  const raw = hex2bytes(metaHex.replace(/^0x/, ""));
  if (raw.length !== 66) throw new Error("Meta-address must be 66 bytes");
  return {
    metaAddress: metaHex,
    spendPubKey: bytes2hex(raw.slice(0, 33)),
    viewPubKey: bytes2hex(raw.slice(33, 66)),
  };
}

/**
 * Sender: generate a one-time stealth address for a recipient.
 * Returns the stealth address + ephemeral public key + view tag.
 */
export function generateStealthAddress(meta: StealthMeta): {
  stealthAddress: string;
  ephemeralPubKey: string; // 33 bytes hex
  viewTag: number;         // 1 byte
} {
  const ephemeralPriv = secp.utils.randomSecretKey();
  const ephemeralPub = secp.getPublicKey(ephemeralPriv, true);

  const recipientViewPub = hex2bytes(meta.viewPubKey);
  const recipientSpendPub = hex2bytes(meta.spendPubKey);

  // Shared secret: ECDH(ephemeralPriv, recipientViewPub) — returns 33-byte compressed point
  const sharedPoint = secp.getSharedSecret(ephemeralPriv, recipientViewPub);
  // Hash the shared point to derive the tweak scalar
  const sharedHash = sha256(sharedPoint);
  const viewTag = sharedHash[0];

  // Stealth spend public key: recipientSpendPub + sharedHash * G
  const tweakScalar = bytesToNumberBE(sharedHash);
  const tweakPoint = secp.Point.BASE.multiply(tweakScalar);
  const recipientPoint = secp.Point.fromHex(bytes2hex(recipientSpendPub));
  const stealthPoint = recipientPoint.add(tweakPoint);
  const stealthPubKey = stealthPoint.toBytes(false); // uncompressed, 65 bytes

  const stealthAddress = pubkeyToAddress(stealthPubKey);

  return {
    stealthAddress,
    ephemeralPubKey: bytes2hex(ephemeralPub),
    viewTag,
  };
}

/**
 * Receiver: scan an announcement to check if a stealth address belongs to us.
 * Returns the stealth private key if it matches, null otherwise.
 */
export function checkStealthOwnership(
  stealthAddress: string,
  ephemeralPubKeyHex: string,
  viewTag: number,
  keys: StealthKeys
): string | null {
  const ephemeralPub = hex2bytes(ephemeralPubKeyHex);
  const viewPriv = hex2bytes(keys.viewPrivKey);

  // Quick scan: check view tag first
  const sharedPoint = secp.getSharedSecret(viewPriv, ephemeralPub);
  const sharedHash = sha256(sharedPoint);
  if (sharedHash[0] !== viewTag) return null;

  // Full check: derive expected stealth address
  const tweakScalar = bytesToNumberBE(sharedHash);
  const tweakPoint = secp.Point.BASE.multiply(tweakScalar);
  const spendPoint = secp.Point.fromHex(keys.spendPubKey);
  const stealthPoint = spendPoint.add(tweakPoint);
  const expectedAddress = pubkeyToAddress(stealthPoint.toBytes(false));

  if (expectedAddress.toLowerCase() !== stealthAddress.toLowerCase()) return null;

  // Compute stealth private key: (spendPriv + sharedHash) mod n
  const spendPrivBig = bytesToNumberBE(hex2bytes(keys.spendPrivKey));
  const tweakBig = bytesToNumberBE(sharedHash);
  const stealthPrivBig = (spendPrivBig + tweakBig) % SECP256K1_N;
  return stealthPrivBig.toString(16).padStart(64, "0");
}

// ─── Address derivation ───────────────────────────────────────────────────────

/** Derive Ethereum address from uncompressed secp256k1 public key (65 bytes) */
function pubkeyToAddress(uncompressedPub: Uint8Array): string {
  // keccak256 of the 64-byte payload (drop 0x04 prefix)
  const payload = uncompressedPub.slice(1);
  const hash = viemKeccak256(payload, "bytes");
  return "0x" + bytesToHex(hash.slice(12));
}

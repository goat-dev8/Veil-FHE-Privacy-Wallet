/**
 * Keystore — AES-256-GCM + PBKDF2 vault for private keys.
 * Runs in the service worker context (no DOM).
 */

const PBKDF2_ITERATIONS = 310_000;
const SALT_BYTES = 32;
const IV_BYTES = 12;

/** Derive an AES-256-GCM key from a password + salt using PBKDF2-SHA256 */
async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const base = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: PBKDF2_ITERATIONS, hash: "SHA-256" },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

/** Encrypt plaintext with AES-256-GCM. Returns "hex(salt):hex(iv):hex(ciphertext)" */
export async function encrypt(plaintext: string, password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const key = await deriveKey(password, salt);
  const enc = new TextEncoder();
  const cipher = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    enc.encode(plaintext)
  );
  return [
    buf2hex(salt),
    buf2hex(iv),
    buf2hex(new Uint8Array(cipher)),
  ].join(":");
}

/** Decrypt AES-256-GCM ciphertext produced by encrypt(). Throws on wrong password. */
export async function decrypt(encoded: string, password: string): Promise<string> {
  const parts = encoded.split(":");
  if (parts.length !== 3) throw new Error("Invalid vault format");
  const salt = hex2buf(parts[0]);
  const iv = hex2buf(parts[1]);
  const cipher = hex2buf(parts[2]);
  const key = await deriveKey(password, salt);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, cipher);
  return new TextDecoder().decode(plain);
}

function buf2hex(buf: Uint8Array): string {
  return Array.from(buf)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function hex2buf(hex: string): Uint8Array {
  const len = hex.length / 2;
  const buf = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    buf[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return buf;
}

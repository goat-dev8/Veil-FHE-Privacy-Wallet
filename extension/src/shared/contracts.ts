import type { SupportedChainId } from "./constants";

/**
 * Contract addresses by chain.
 * Populate after running deploy tasks.
 * Format: deployments/<network>.json
 */
export interface ContractAddresses {
  shieldedETH: string;
  shieldedUSDC: string;
  veilPool: string;
  stealthAnnouncer: string;
  veilRegistry: string;
}

// ─── Placeholder addresses — replace after deployment ─────────────────────────
// Addresses deployed 2026-05-02 from 0x2301CD93feC8249219b4b661b4bc81889b494De6

export const CONTRACT_ADDRESSES: Record<SupportedChainId, ContractAddresses> = {
  // Ethereum Sepolia (11155111)
  11155111: {
    shieldedETH:       "0x67Bd74B10FB700d81546721612ddf9b8b9c3c286",
    shieldedUSDC:      "0x1bc67523a6eB6048352454ca049cd5bfF576e1E1",
    veilPool:          "0x12AC68ED62B2028D23A8E55B3D4d555dB492C668",
    stealthAnnouncer:  "0x548D421F18A871cC78De8121474E6577Fa69fd86",
    veilRegistry:      "0xee6bd31483a0A263c530c87076C15526A92f954D",
  },
  // Arbitrum Sepolia (421614)
  421614: {
    shieldedETH:       "0x67Bd74B10FB700d81546721612ddf9b8b9c3c286",
    shieldedUSDC:      "0x1bc67523a6eB6048352454ca049cd5bfF576e1E1",
    veilPool:          "0x12AC68ED62B2028D23A8E55B3D4d555dB492C668",
    stealthAnnouncer:  "0x548D421F18A871cC78De8121474E6577Fa69fd86",
    veilRegistry:      "0xee6bd31483a0A263c530c87076C15526A92f954D",
  },
  // Base Sepolia (84532)
  84532: {
    shieldedETH:       "0x13739cCd234A901060453d7b86C1BCc245B40428",
    shieldedUSDC:      "0x2792563D003faBEecfbac8c32c9baA7705030C26",
    veilPool:          "0x298d1279873B60543C6726c15BACD9F4ACeC1c49",
    stealthAnnouncer:  "0x67Bd74B10FB700d81546721612ddf9b8b9c3c286",
    veilRegistry:      "0x1bc67523a6eB6048352454ca049cd5bfF576e1E1",
  },
};

/** ABI fragments for the contracts we interact with in the extension */
export const ABI = {
  FHERC20: [
    "function shieldNative(address to) payable returns (uint256)",
    "function shield(address to, uint256 amount) returns (uint256)",
    "function unshield(address from, address to, uint64 amount) returns (uint256)",
    "function confidentialBalanceOf(address account) view returns (bytes32)",
    "function setOperator(address operator, uint48 until)",
    "function name() view returns (string)",
    "function symbol() view returns (string)",
    "function decimals() view returns (uint8)",
    "function balanceOf(address) view returns (uint256)",
  ],
  VEIL_POOL: [
    "function deposit(tuple(uint256 ctHash, uint8 securityZone, uint8 utype, bytes signature) encAmount)",
    "function privateSend(address stealthRecipient, tuple(uint256 ctHash, uint8 securityZone, uint8 utype, bytes signature) encAmount)",
    "function withdraw(tuple(uint256 ctHash, uint8 securityZone, uint8 utype, bytes signature) encAmount)",
    "function poolBalanceOf(address user) view returns (bytes32)",
    "function token() view returns (address)",
  ],
  STEALTH_ANNOUNCER: [
    "function announce(uint256 schemeId, address stealthAddress, bytes calldata ephemeralPubKey, bytes calldata metadata) external",
    "event Announcement(uint256 indexed schemeId, address indexed stealthAddress, address indexed caller, bytes ephemeralPubKey, bytes metadata)",
  ],
  VEIL_REGISTRY: [
    "function setNickname(string calldata nick)",
    "function setStealthMetaAddress(bytes calldata meta)",
    "function addContact(address contact, string calldata label)",
    "function getContacts(address user) view returns (address[])",
    "function nicknames(address) view returns (string)",
    "function stealthMetaAddresses(address) view returns (bytes)",
    "function contactLabels(address, address) view returns (string)",
  ],
  ERC20: [
    "function approve(address spender, uint256 amount) returns (bool)",
    "function allowance(address owner, address spender) view returns (uint256)",
    "function balanceOf(address) view returns (uint256)",
    "function decimals() view returns (uint8)",
  ],
} as const;

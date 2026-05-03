/**
 * FHE client factory for the background service worker.
 * Uses @cofhe/sdk/web with viem HTTP transport (never window.ethereum).
 */

import { createCofheConfig, createCofheClient } from "@cofhe/sdk/web";
import { arbSepolia, baseSepolia, sepolia } from "@cofhe/sdk/chains";
import { createPublicClient, createWalletClient, http, type WalletClient } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { CHAINS, type SupportedChainId } from "../shared/constants";

export type CofheClientInstance = ReturnType<typeof createCofheClient>;

/**
 * Build a connected CofheClient for use in the service worker.
 * Uses HTTP transport — no window.ethereum required.
 */
export async function buildFheClient(
  chainId: SupportedChainId,
  privateKeyHex: string
): Promise<{ cofheClient: CofheClientInstance; walletClient: WalletClient }> {
  const chain = CHAINS[chainId];
  const sdkChain = getSdkChain(chainId);

  const account = privateKeyToAccount(`0x${privateKeyHex.replace(/^0x/, "")}`);
  const transport = http(chain.rpcUrl);

  const publicClient = createPublicClient({ chain: sdkChain as any, transport });
  const walletClient = createWalletClient({
    account,
    chain: sdkChain as any,
    transport,
  });

  const config = createCofheConfig({
    environment: "web",
    supportedChains: [sdkChain],
  });

  const client = createCofheClient(config);
  await client.connect(publicClient as any, walletClient as any);
  await client.permits.createSelf({ issuer: account.address });

  return { cofheClient: client, walletClient };
}

/** Map our chainId to the @cofhe/sdk chains */
function getSdkChain(chainId: SupportedChainId) {
  switch (chainId) {
    case 11155111: return sepolia;
    case 421614:   return arbSepolia;
    case 84532:    return baseSepolia;
    default:       throw new Error(`Unsupported chain: ${chainId}`);
  }
}

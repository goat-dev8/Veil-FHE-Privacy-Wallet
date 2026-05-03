import type { HardhatRuntimeEnvironment } from "hardhat/types";
import * as fs from "fs";
import * as path from "path";

/** WETH addresses per chain */
export const WETH: Record<string, string> = {
  "eth-sepolia": "0xfFf9976782d46CC05630D1f6eBAb18b2324d6B14",
  "arb-sepolia": "0x980B62Da83eFf3D4576C647993b0c1D7faf17c73",
  "base-sepolia": "0x4200000000000000000000000000000000000006",
};

/** Known USDC addresses on testnets (Circle's canonical deployments) */
export const USDC: Record<string, string> = {
  "eth-sepolia": "0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238",
  "arb-sepolia": "0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d",
  "base-sepolia": "0x036CbD53842c5426634e7929541eC2318f3dCF7e",
};

export type DeployedAddresses = {
  network: string;
  chainId: number;
  deployer: string;
  mockUSDC?: string;
  shieldedETH: string;
  shieldedUSDC: string;
  veilPool: string;
  stealthAnnouncer: string;
  veilRegistry: string;
  deployedAt: string;
};

/** Save deployment addresses to deployments/<network>.json */
export function saveDeployment(addresses: DeployedAddresses): void {
  const dir = path.join(__dirname, "..", "deployments");
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${addresses.network}.json`);
  fs.writeFileSync(file, JSON.stringify(addresses, null, 2));
  console.log(`\nDeployment saved to ${file}`);
}

export async function deployAll(hre: HardhatRuntimeEnvironment, network: string): Promise<DeployedAddresses> {
  const { ethers } = hre;
  const [deployer] = await ethers.getSigners();
  const { chainId } = await ethers.provider.getNetwork();

  console.log(`\nDeploying to ${network} (chainId: ${chainId})`);
  console.log(`Deployer: ${deployer.address}`);
  console.log(`Balance: ${ethers.formatEther(await ethers.provider.getBalance(deployer.address))} ETH`);

  const isLocalNetwork = network === "hardhat" || network === "localhost";

  // ─── 1. MockUSDC (test/local only) ─────────────────────────────────────────
  let usdcAddress: string;
  let mockUSDCAddress: string | undefined;

  if (isLocalNetwork) {
    const MockUSDC = await ethers.getContractFactory("MockUSDC");
    const mockUSDC = await MockUSDC.deploy();
    await mockUSDC.waitForDeployment();
    mockUSDCAddress = await mockUSDC.getAddress();
    usdcAddress = mockUSDCAddress;
    console.log(`MockUSDC:        ${usdcAddress}`);
  } else {
    usdcAddress = USDC[network];
    if (!usdcAddress) throw new Error(`No USDC address for network: ${network}`);
    console.log(`USDC (existing): ${usdcAddress}`);
  }

  // ─── 2. ShieldedETH ─────────────────────────────────────────────────────────
  const wethAddress = isLocalNetwork
    ? await deployMockWETH(hre)
    : WETH[network] ?? (() => { throw new Error(`No WETH for ${network}`); })();

  const ShieldedETH = await ethers.getContractFactory("ShieldedETH");
  const shieldedETH = await ShieldedETH.deploy(wethAddress);
  await shieldedETH.waitForDeployment();
  const shieldedETHAddress = await shieldedETH.getAddress();
  console.log(`ShieldedETH:     ${shieldedETHAddress}`);

  // ─── 3. ShieldedUSDC ────────────────────────────────────────────────────────
  const ShieldedUSDC = await ethers.getContractFactory("ShieldedUSDC");
  const shieldedUSDC = await ShieldedUSDC.deploy(usdcAddress);
  await shieldedUSDC.waitForDeployment();
  const shieldedUSDCAddress = await shieldedUSDC.getAddress();
  console.log(`ShieldedUSDC:    ${shieldedUSDCAddress}`);

  // ─── 4. VeilPool (for ShieldedETH) ──────────────────────────────────────────
  const VeilPool = await ethers.getContractFactory("VeilPool");
  const veilPool = await VeilPool.deploy(shieldedETHAddress);
  await veilPool.waitForDeployment();
  const veilPoolAddress = await veilPool.getAddress();
  console.log(`VeilPool:        ${veilPoolAddress}`);

  // ─── 5. StealthAnnouncer ────────────────────────────────────────────────────
  const StealthAnnouncer = await ethers.getContractFactory("StealthAnnouncer");
  const stealthAnnouncer = await StealthAnnouncer.deploy();
  await stealthAnnouncer.waitForDeployment();
  const stealthAnnouncerAddress = await stealthAnnouncer.getAddress();
  console.log(`StealthAnnouncer: ${stealthAnnouncerAddress}`);

  // ─── 6. VeilRegistry ────────────────────────────────────────────────────────
  const VeilRegistry = await ethers.getContractFactory("VeilRegistry");
  const veilRegistry = await VeilRegistry.deploy();
  await veilRegistry.waitForDeployment();
  const veilRegistryAddress = await veilRegistry.getAddress();
  console.log(`VeilRegistry:    ${veilRegistryAddress}`);

  const addresses: DeployedAddresses = {
    network,
    chainId: Number(chainId),
    deployer: deployer.address,
    mockUSDC: mockUSDCAddress,
    shieldedETH: shieldedETHAddress,
    shieldedUSDC: shieldedUSDCAddress,
    veilPool: veilPoolAddress,
    stealthAnnouncer: stealthAnnouncerAddress,
    veilRegistry: veilRegistryAddress,
    deployedAt: new Date().toISOString(),
  };

  saveDeployment(addresses);
  return addresses;
}

async function deployMockWETH(hre: HardhatRuntimeEnvironment): Promise<string> {
  const { ethers } = hre;
  const MockWETH = await ethers.getContractFactory("MockWETH");
  const mockWETH = await MockWETH.deploy();
  await mockWETH.waitForDeployment();
  const addr = await mockWETH.getAddress();
  console.log(`MockWETH:        ${addr}`);
  return addr;
}

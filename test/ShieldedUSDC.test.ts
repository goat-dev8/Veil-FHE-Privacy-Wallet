import { expect } from "chai";
import { ethers } from "hardhat";
import hre from "hardhat";
import { Encryptable } from "@cofhe/sdk";
import type { ShieldedUSDC, MockUSDC } from "../typechain-types";

describe("ShieldedUSDC", function () {
  let shieldedUSDC: ShieldedUSDC;
  let usdc: MockUSDC;

  before(async function () {
    await hre.cofhe.mocks.deployMocks();

    const MockUSDCFactory = await ethers.getContractFactory("MockUSDC");
    usdc = (await MockUSDCFactory.deploy()) as unknown as MockUSDC;
    await usdc.waitForDeployment();

    const ShieldedUSDCFactory = await ethers.getContractFactory("ShieldedUSDC");
    shieldedUSDC = (await ShieldedUSDCFactory.deploy(
      await usdc.getAddress()
    )) as unknown as ShieldedUSDC;
    await shieldedUSDC.waitForDeployment();
  });

  it("name and symbol", async function () {
    expect(await shieldedUSDC.name()).to.equal("Shielded USDC");
    expect(await shieldedUSDC.symbol()).to.equal("sUSDC");
  });

  it("decimals = 6 (same as USDC)", async function () {
    expect(await shieldedUSDC.decimals()).to.equal(6);
  });

  it("shield: wraps USDC into confidential sUSDC", async function () {
    const [alice] = await ethers.getSigners();
    const usdcAddr = await usdc.getAddress();
    const sUSDCAddr = await shieldedUSDC.getAddress();

    // Mint 1000 USDC (6 decimals) to alice
    const amount = 1000n * 10n ** 6n; // 1000 USDC
    await (await usdc.mint(alice.address, amount)).wait();

    // Approve shieldedUSDC to pull USDC
    await (await usdc.connect(alice).approve(sUSDCAddr, amount)).wait();

    // Shield 1000 USDC → 1000 sUSDC units (rate=1 since USDC is 6 dec)
    await (
      await shieldedUSDC.connect(alice).shield(alice.address, amount)
    ).wait();

    const balHandle = await shieldedUSDC.confidentialBalanceOf(alice.address);
    await hre.cofhe.mocks.expectPlaintext(balHandle, 1000n * 10n ** 6n);
  });

  it("balanceOf is indicator", async function () {
    expect(await shieldedUSDC.balanceOfIsIndicator()).to.be.true;
  });

  it("confidentialTransfer: moves sUSDC", async function () {
    const [alice, bob] = await ethers.getSigners();
    const client = await hre.cofhe.createClientWithBatteries(alice);

    // Mint + shield more USDC for alice
    const amount = 500n * 10n ** 6n;
    await (await usdc.mint(alice.address, amount)).wait();
    await (
      await usdc.connect(alice).approve(await shieldedUSDC.getAddress(), amount)
    ).wait();
    await (
      await shieldedUSDC.connect(alice).shield(alice.address, amount)
    ).wait();

    // Transfer 100 sUSDC to bob
    const transferAmt = 100n * 10n ** 6n;
    const [enc] = await client
      .encryptInputs([Encryptable.uint64(transferAmt)])
      .execute();

    await (
      await shieldedUSDC
        .connect(alice)
        ["confidentialTransfer(address,(uint256,uint8,uint8,bytes))"](bob.address, enc)
    ).wait();

    const bobHandle = await shieldedUSDC.confidentialBalanceOf(bob.address);
    await hre.cofhe.mocks.expectPlaintext(bobHandle, transferAmt);
  });
});

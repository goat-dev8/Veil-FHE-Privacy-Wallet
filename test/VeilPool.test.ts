import { expect } from "chai";
import { ethers } from "hardhat";
import hre from "hardhat";
import { Encryptable } from "@cofhe/sdk";
import type { VeilPool, ShieldedUSDC, MockUSDC } from "../typechain-types";

describe("VeilPool", function () {
  let pool: VeilPool;
  let shieldedUSDC: ShieldedUSDC;
  let usdc: MockUSDC;

  const UNIT = 10n ** 6n; // 1 sUSDC unit in base units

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

    const VeilPoolFactory = await ethers.getContractFactory("VeilPool");
    pool = (await VeilPoolFactory.deploy(
      await shieldedUSDC.getAddress()
    )) as unknown as VeilPool;
    await pool.waitForDeployment();
  });

  /** Helper: mint USDC, approve, shield to get sUSDC for `signer` */
  async function getShielded(signer: Awaited<ReturnType<typeof ethers.getSigner>>, amount: bigint) {
    await (await usdc.mint(signer.address, amount)).wait();
    await (await usdc.connect(signer).approve(await shieldedUSDC.getAddress(), amount)).wait();
    await (await shieldedUSDC.connect(signer).shield(signer.address, amount)).wait();
  }

  it("deposit: moves sUSDC from user into pool balance", async function () {
    const [alice] = await ethers.getSigners();
    const client = await hre.cofhe.createClientWithBatteries(alice);

    const depositAmt = 1000n * UNIT;
    await getShielded(alice, depositAmt);

    // Grant VeilPool as operator for alice's sUSDC
    const until = Math.floor(Date.now() / 1000) + 3600;
    await (
      await shieldedUSDC.connect(alice).setOperator(await pool.getAddress(), until)
    ).wait();

    const [encDeposit] = await client
      .encryptInputs([Encryptable.uint64(depositAmt)])
      .execute();

    await (await pool.connect(alice).deposit(encDeposit)).wait();

    const poolHandle = await pool.poolBalanceOf(alice.address);
    await hre.cofhe.mocks.expectPlaintext(poolHandle, depositAmt);
  });

  it("privateSend: sends from pool to stealth address (pool is on-chain sender)", async function () {
    const [alice, bob] = await ethers.getSigners();
    const client = await hre.cofhe.createClientWithBatteries(alice);

    // Alice should still have the deposit from previous test
    // privateSend 500 units to bob
    const sendAmt = 500n * UNIT;
    const [encSend] = await client
      .encryptInputs([Encryptable.uint64(sendAmt)])
      .execute();

    const tx = await pool.connect(alice).privateSend(bob.address, encSend);
    const receipt = await tx.wait();

    // Check PrivateSend event emitted
    expect(receipt?.logs).to.have.length.greaterThan(0);

    // Alice's pool balance should be reduced
    const alicePoolHandle = await pool.poolBalanceOf(alice.address);
    await hre.cofhe.mocks.expectPlaintext(alicePoolHandle, 500n * UNIT);

    // Bob's sUSDC shielded balance should be 500 units
    const bobHandle = await shieldedUSDC.confidentialBalanceOf(bob.address);
    await hre.cofhe.mocks.expectPlaintext(bobHandle, sendAmt);
  });

  it("withdraw: returns sUSDC from pool to caller's shielded balance", async function () {
    const [alice] = await ethers.getSigners();
    const client = await hre.cofhe.createClientWithBatteries(alice);

    // Alice has 500 units left in pool from previous test
    const withdrawAmt = 200n * UNIT;
    const [encWithdraw] = await client
      .encryptInputs([Encryptable.uint64(withdrawAmt)])
      .execute();

    await (await pool.connect(alice).withdraw(encWithdraw)).wait();

    const poolHandle = await pool.poolBalanceOf(alice.address);
    await hre.cofhe.mocks.expectPlaintext(poolHandle, 300n * UNIT);
  });

  it("privacy-preserving: privateSend with insufficient balance sends 0, no revert", async function () {
    const [, , carol, dave] = await ethers.getSigners();
    const client = await hre.cofhe.createClientWithBatteries(carol);

    // Give carol a small pool balance: 100 units
    const initialAmt = 100n * UNIT;
    await getShielded(carol, initialAmt);
    const until = Math.floor(Date.now() / 1000) + 3600;
    await (
      await shieldedUSDC.connect(carol).setOperator(await pool.getAddress(), until)
    ).wait();

    const [encDeposit] = await client
      .encryptInputs([Encryptable.uint64(initialAmt)])
      .execute();
    await (await pool.connect(carol).deposit(encDeposit)).wait();

    // Attempt to send 9999 units (far more than balance) — must NOT revert
    const [encOverflow] = await client
      .encryptInputs([Encryptable.uint64(9999n * UNIT)])
      .execute();

    // This should not throw
    await expect(
      pool.connect(carol).privateSend(dave.address, encOverflow)
    ).to.not.be.reverted;

    // Carol's pool balance unchanged (0 was actually sent)
    const carolHandle = await pool.poolBalanceOf(carol.address);
    await hre.cofhe.mocks.expectPlaintext(carolHandle, initialAmt);
  });

  it("poolBalanceOf: returns euint64 handle (not plaintext)", async function () {
    const [alice] = await ethers.getSigners();
    const handle = await pool.poolBalanceOf(alice.address);
    // handle is a bigint (the ctHash). Non-zero means a balance exists.
    expect(handle).to.not.equal(0n);
  });
});

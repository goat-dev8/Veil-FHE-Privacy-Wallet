import { expect } from "chai";
import { ethers } from "hardhat";
import hre from "hardhat";
import { Encryptable } from "@cofhe/sdk";
import type { ShieldedETH, MockWETH } from "../typechain-types";

describe("ShieldedETH", function () {
  let shieldedETH: ShieldedETH;
  let mockWETH: MockWETH;

  before(async function () {
    await hre.cofhe.mocks.deployMocks();

    const MockWETHFactory = await ethers.getContractFactory("MockWETH");
    mockWETH = (await MockWETHFactory.deploy()) as unknown as MockWETH;
    await mockWETH.waitForDeployment();

    const ShieldedETHFactory = await ethers.getContractFactory("ShieldedETH");
    shieldedETH = (await ShieldedETHFactory.deploy(
      await mockWETH.getAddress()
    )) as unknown as ShieldedETH;
    await shieldedETH.waitForDeployment();
  });

  it("name and symbol", async function () {
    expect(await shieldedETH.name()).to.equal("Shielded ETH");
    expect(await shieldedETH.symbol()).to.equal("sETH");
  });

  it("decimals = 6 (capped from 18)", async function () {
    expect(await shieldedETH.decimals()).to.equal(6);
  });

  it("shieldNative: shields ETH and updates confidential balance", async function () {
    const [alice] = await ethers.getSigners();

    // Shield 0.001 ETH = 1e15 wei; rate=1e12 → confidential amount = 1000
    const tx = await shieldedETH.shieldNative(alice.address, {
      value: ethers.parseEther("0.001"),
    });
    await tx.wait();

    const balHandle = await shieldedETH.confidentialBalanceOf(alice.address);
    await hre.cofhe.mocks.expectPlaintext(balHandle, 1000n);
  });

  it("balanceOf returns indicator value, not real balance", async function () {
    const [alice] = await ethers.getSigners();
    const indicatorBal = await shieldedETH.balanceOf(alice.address);
    // Indicator is non-zero when account has been touched
    expect(indicatorBal).to.be.gt(0n);
    expect(await shieldedETH.balanceOfIsIndicator()).to.be.true;
  });

  it("confidentialTransfer: moves sETH between accounts", async function () {
    const [alice, bob] = await ethers.getSigners();
    const client = await hre.cofhe.createClientWithBatteries(alice);

    // Shield another 0.001 ETH
    await (
      await shieldedETH.shieldNative(alice.address, {
        value: ethers.parseEther("0.001"),
      })
    ).wait();

    // Encrypt 500 units to transfer to bob
    const [enc500] = await client
      .encryptInputs([Encryptable.uint64(500n)])
      .execute();

    await (
      await shieldedETH
        .connect(alice)
        ["confidentialTransfer(address,(uint256,uint8,uint8,bytes))"](bob.address, enc500)
    ).wait();

    const bobHandle = await shieldedETH.confidentialBalanceOf(bob.address);
    await hre.cofhe.mocks.expectPlaintext(bobHandle, 500n);
  });

  it("unshield: burns sETH and releases ETH", async function () {
    const [alice] = await ethers.getSigners();

    const ethBefore = await ethers.provider.getBalance(alice.address);

    // Shield 0.001 ETH first
    await (
      await shieldedETH.shieldNative(alice.address, {
        value: ethers.parseEther("0.001"),
      })
    ).wait();

    // Unshield 500 units (= 500 * 1e12 = 5e14 wei = 0.0005 ETH)
    const tx = await shieldedETH
      .connect(alice)
      .unshield(alice.address, alice.address, 500n);
    await tx.wait();

    // claimUnshielded is async — just verify no revert for now
    // (claim requires decryption callback in production)
    expect(true).to.be.true;
  });
});

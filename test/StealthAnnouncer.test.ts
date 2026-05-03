import { expect } from "chai";
import { ethers } from "hardhat";
import type { StealthAnnouncer } from "../typechain-types";

describe("StealthAnnouncer", function () {
  let announcer: StealthAnnouncer;

  before(async function () {
    const Factory = await ethers.getContractFactory("StealthAnnouncer");
    announcer = (await Factory.deploy()) as unknown as StealthAnnouncer;
    await announcer.waitForDeployment();
  });

  it("announce: emits Announcement event with all fields", async function () {
    const [sender] = await ethers.getSigners();

    const schemeId = 2n; // secp256k1 with view tags (ERC-5564)
    const stealthAddress = ethers.Wallet.createRandom().address;
    // 33-byte compressed ephemeral public key (mock)
    const ephemeralPubKey = ethers.hexlify(ethers.randomBytes(33));
    // 1-byte view tag + optional metadata
    const metadata = ethers.hexlify(ethers.randomBytes(5));

    await expect(
      announcer.announce(schemeId, stealthAddress, ephemeralPubKey, metadata)
    )
      .to.emit(announcer, "Announcement")
      .withArgs(schemeId, stealthAddress, sender.address, ephemeralPubKey, metadata);
  });

  it("announce: anyone can call, caller is indexed", async function () {
    const [, alice] = await ethers.getSigners();

    const stealthAddress = ethers.Wallet.createRandom().address;
    const ephemeralPubKey = ethers.hexlify(ethers.randomBytes(33));
    const metadata = "0x01"; // minimal view tag

    await expect(
      announcer
        .connect(alice)
        .announce(2n, stealthAddress, ephemeralPubKey, metadata)
    )
      .to.emit(announcer, "Announcement")
      .withArgs(2n, stealthAddress, alice.address, ephemeralPubKey, metadata);
  });
});

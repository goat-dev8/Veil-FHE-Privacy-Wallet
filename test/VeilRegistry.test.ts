import { expect } from "chai";
import { ethers } from "hardhat";
import type { VeilRegistry } from "../typechain-types";

describe("VeilRegistry", function () {
  let registry: VeilRegistry;

  before(async function () {
    const Factory = await ethers.getContractFactory("VeilRegistry");
    registry = (await Factory.deploy()) as unknown as VeilRegistry;
    await registry.waitForDeployment();
  });

  it("setNickname: stores and emits NicknameSet event", async function () {
    const [alice] = await ethers.getSigners();

    await expect(registry.connect(alice).setNickname("alice.veil"))
      .to.emit(registry, "NicknameSet")
      .withArgs(alice.address, "alice.veil");

    expect(await registry.nicknames(alice.address)).to.equal("alice.veil");
  });

  it("setStealthMetaAddress: stores bytes and emits StealthMetaSet", async function () {
    const [alice] = await ethers.getSigners();

    // Encode spend key + view key (33 bytes each, compressed secp256k1)
    const spendPub = ethers.randomBytes(33);
    const viewPub = ethers.randomBytes(33);
    const meta = ethers.concat([spendPub, viewPub]);

    await expect(registry.connect(alice).setStealthMetaAddress(meta))
      .to.emit(registry, "StealthMetaSet")
      .withArgs(alice.address);

    const stored = await registry.stealthMetaAddresses(alice.address);
    expect(stored).to.equal(ethers.hexlify(meta));
  });

  it("addContact: adds contact and emits ContactAdded", async function () {
    const [alice, bob] = await ethers.getSigners();

    await expect(registry.connect(alice).addContact(bob.address, "Bob"))
      .to.emit(registry, "ContactAdded")
      .withArgs(alice.address, bob.address, "Bob");

    const contacts = await registry.getContacts(alice.address);
    expect(contacts).to.include(bob.address);
    expect(await registry.contactLabels(alice.address, bob.address)).to.equal(
      "Bob"
    );
  });

  it("getContacts: returns full contact list", async function () {
    const [alice, bob, carol] = await ethers.getSigners();

    await (await registry.connect(alice).addContact(carol.address, "Carol")).wait();

    const contacts = await registry.getContacts(alice.address);
    expect(contacts).to.have.length(2); // bob (from prev test) + carol
    expect(contacts).to.include(bob.address);
    expect(contacts).to.include(carol.address);
  });

  it("getContacts: returns empty array for new address", async function () {
    const fresh = ethers.Wallet.createRandom().address;
    const contacts = await registry.getContacts(fresh);
    expect(contacts).to.have.length(0);
  });
});

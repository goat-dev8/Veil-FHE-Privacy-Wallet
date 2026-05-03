import { task } from "hardhat/config";
import { deployAll } from "./utils";

task("deploy:arb-sepolia", "Deploy VEIL contracts to Arbitrum Sepolia").setAction(
  async (_, hre) => {
    await hre.run("compile");
    await deployAll(hre, "arb-sepolia");
  }
);

import { task } from "hardhat/config";
import { deployAll } from "./utils";

task("deploy:base-sepolia", "Deploy VEIL contracts to Base Sepolia").setAction(
  async (_, hre) => {
    await hre.run("compile");
    await deployAll(hre, "base-sepolia");
  }
);

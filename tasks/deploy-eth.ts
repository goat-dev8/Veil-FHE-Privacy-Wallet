import { task } from "hardhat/config";
import { deployAll } from "./utils";

task("deploy:eth-sepolia", "Deploy VEIL contracts to Ethereum Sepolia").setAction(
  async (_, hre) => {
    await hre.run("compile");
    await deployAll(hre, "eth-sepolia");
  }
);

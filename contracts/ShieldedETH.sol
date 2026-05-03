// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import { FHERC20 } from "fhenix-confidential-contracts/contracts/FHERC20/FHERC20.sol";
import { FHERC20NativeWrapper } from "fhenix-confidential-contracts/contracts/FHERC20/extensions/FHERC20NativeWrapper.sol";
import { IWETH } from "fhenix-confidential-contracts/contracts/interfaces/IWETH.sol";

/// @notice FHERC20NativeWrapper for ETH — shields native ETH into encrypted sETH.
/// Balances are euint64 ciphertext. Block explorers see indicator value (0.7984), not real balance.
contract ShieldedETH is FHERC20NativeWrapper {
    constructor(address wethAddress)
        FHERC20("Shielded ETH", "sETH", 18, "")
        FHERC20NativeWrapper(IWETH(wethAddress))
    {}
}

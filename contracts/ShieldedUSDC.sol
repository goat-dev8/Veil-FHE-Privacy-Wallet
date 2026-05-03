// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import { IERC20 } from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import { FHERC20 } from "fhenix-confidential-contracts/contracts/FHERC20/FHERC20.sol";
import { FHERC20ERC20Wrapper } from "fhenix-confidential-contracts/contracts/FHERC20/extensions/FHERC20ERC20Wrapper.sol";

/// @notice FHERC20ERC20Wrapper for USDC — shields ERC20 USDC into encrypted sUSDC.
/// Requires prior ERC20 approve before calling shield().
contract ShieldedUSDC is FHERC20ERC20Wrapper {
    constructor(IERC20 usdcAddress)
        FHERC20("Shielded USDC", "sUSDC", 6, "")
        FHERC20ERC20Wrapper(usdcAddress)
    {}
}

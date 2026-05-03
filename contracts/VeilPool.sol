// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import { FHE, euint64, InEuint64 } from "@fhenixprotocol/cofhe-contracts/FHE.sol";
import { IFHERC20 } from "fhenix-confidential-contracts/contracts/interfaces/IFHERC20.sol";
import { IERC7984 } from "fhenix-confidential-contracts/contracts/interfaces/IERC7984.sol";

/// @notice Privacy pool that breaks the sender-receiver link.
/// When privateSend() is called, the POOL is msg.sender for the FHERC20 transfer,
/// so block explorers show pool address — NOT the user's address.
/// Pool balances are euint64 ciphertext. Privacy-preserving zero-replacement on insufficient balance.
contract VeilPool {
    IFHERC20 public immutable token;

    /// @dev Encrypted pool balance per depositor
    mapping(address => euint64) private _poolBalances;

    event Deposited(address indexed user);
    event PrivateSend(address indexed stealthRecipient);
    event Withdrawn(address indexed user);

    error ZeroAmount();

    constructor(address _token) {
        token = IFHERC20(_token);
    }

    /// @notice Deposit shielded tokens into the pool.
    /// User must have called setOperator(address(this), until) on the FHERC20 token first.
    function deposit(InEuint64 calldata encAmount) external {
        // Create ctHash exactly once — signature is single-use
        euint64 amount = FHE.asEuint64(encAmount);
        // Grant token permission to use 'amount' (required for euint64 overload)
        FHE.allow(amount, address(token));
        // Use euint64 overload so the token doesn't call asEuint64 again
        IERC7984(address(token)).confidentialTransferFrom(msg.sender, address(this), amount);
        _poolBalances[msg.sender] = FHE.add(_poolBalances[msg.sender], amount);
        FHE.allowThis(_poolBalances[msg.sender]);
        FHE.allow(_poolBalances[msg.sender], msg.sender);
        emit Deposited(msg.sender);
    }

    /// @notice Send privately from pool to a stealth address.
    /// Sender on-chain: this contract (VeilPool), NOT msg.sender. SENDER PRIVACY.
    /// Amount is ciphertext. AMOUNT PRIVACY.
    /// Recipient is a one-time stealth address. RECEIVER PRIVACY.
    /// Privacy-preserving: if balance < amount, transfers 0 (no revert = no information leak).
    function privateSend(address stealthRecipient, InEuint64 calldata encAmount) external {
        euint64 amount = FHE.asEuint64(encAmount);
        // Privacy-preserving balance check: if insufficient, clamp to 0 (never revert)
        euint64 sufficient = FHE.select(
            FHE.lte(amount, _poolBalances[msg.sender]),
            amount,
            FHE.asEuint64(0)
        );
        _poolBalances[msg.sender] = FHE.sub(_poolBalances[msg.sender], sufficient);
        FHE.allowThis(_poolBalances[msg.sender]);
        FHE.allow(_poolBalances[msg.sender], msg.sender);
        // Allow token contract to use the ciphertext in confidentialTransfer
        FHE.allow(sufficient, address(token));
        // Pool is msg.sender here — hides real sender on block explorer
        IERC7984(address(token)).confidentialTransfer(stealthRecipient, sufficient);
        emit PrivateSend(stealthRecipient);
    }

    /// @notice Withdraw from pool back to own shielded balance.
    function withdraw(InEuint64 calldata encAmount) external {
        euint64 amount = FHE.asEuint64(encAmount);
        euint64 sufficient = FHE.select(
            FHE.lte(amount, _poolBalances[msg.sender]),
            amount,
            FHE.asEuint64(0)
        );
        _poolBalances[msg.sender] = FHE.sub(_poolBalances[msg.sender], sufficient);
        FHE.allowThis(_poolBalances[msg.sender]);
        FHE.allow(_poolBalances[msg.sender], msg.sender);
        FHE.allow(sufficient, address(token));
        IERC7984(address(token)).confidentialTransfer(msg.sender, sufficient);
        emit Withdrawn(msg.sender);
    }

    /// @notice Returns the encrypted pool balance handle for a user.
    function poolBalanceOf(address user) external view returns (euint64) {
        return _poolBalances[user];
    }
}

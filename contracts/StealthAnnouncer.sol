// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

/// @notice ERC-5564 stealth address announcer.
/// Receiver scans Announcement events with their viewing key to detect incoming transfers.
/// The ephemeral public key + metadata allow the receiver to derive the stealth private key.
contract StealthAnnouncer {
    event Announcement(
        uint256 indexed schemeId,
        address indexed stealthAddress,
        address indexed caller,
        bytes ephemeralPubKey,
        bytes metadata
    );

    /// @param schemeId     Scheme identifier (0x02 = secp256k1 with view tags per ERC-5564)
    /// @param stealthAddress One-time stealth address funds were sent to
    /// @param ephemeralPubKey Sender's ephemeral public key (33 bytes compressed)
    /// @param metadata    View tag + optional encrypted metadata (≥1 byte)
    function announce(
        uint256 schemeId,
        address stealthAddress,
        bytes calldata ephemeralPubKey,
        bytes calldata metadata
    ) external {
        emit Announcement(schemeId, stealthAddress, msg.sender, ephemeralPubKey, metadata);
    }
}

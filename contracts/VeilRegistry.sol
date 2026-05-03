// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

/// @notice On-chain contact registry with stealth meta-addresses (ERC-6538).
/// Users register their stealth spending + viewing public keys so senders can generate
/// one-time stealth addresses for them.
contract VeilRegistry {
    /// @dev Human-readable label for a wallet address
    mapping(address => string) public nicknames;

    /// @dev ERC-6538 stealth meta-address: encoded (spendPubKey, viewPubKey)
    mapping(address => bytes) public stealthMetaAddresses;

    /// @dev Contact list per user
    mapping(address => address[]) private _contacts;

    /// @dev Label for each contact pair
    mapping(address => mapping(address => string)) public contactLabels;

    event NicknameSet(address indexed user, string nickname);
    event StealthMetaSet(address indexed user);
    event ContactAdded(address indexed user, address indexed contact, string label);

    function setNickname(string calldata nick) external {
        nicknames[msg.sender] = nick;
        emit NicknameSet(msg.sender, nick);
    }

    /// @param meta ABI-encoded (spendPubKey bytes33, viewPubKey bytes33)
    function setStealthMetaAddress(bytes calldata meta) external {
        stealthMetaAddresses[msg.sender] = meta;
        emit StealthMetaSet(msg.sender);
    }

    function addContact(address contact, string calldata label) external {
        _contacts[msg.sender].push(contact);
        contactLabels[msg.sender][contact] = label;
        emit ContactAdded(msg.sender, contact, label);
    }

    function getContacts(address user) external view returns (address[] memory) {
        return _contacts[user];
    }
}

// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract AppointmentRegistry {
    address public owner;
    mapping(bytes32 => uint256) public registeredAt;

    event AppointmentRegistered(bytes32 indexed hash, uint256 timestamp);

    constructor(address initialOwner) {
        require(initialOwner != address(0), "Zero address");
        owner = initialOwner;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    function register(bytes32 hash) external onlyOwner {
        require(registeredAt[hash] == 0, "Already registered");
        registeredAt[hash] = block.timestamp;
        emit AppointmentRegistered(hash, block.timestamp);
    }

    function verify(bytes32 hash) external view returns (bool, uint256) {
        uint256 t = registeredAt[hash];
        return (t != 0, t);
    }
}
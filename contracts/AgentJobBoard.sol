// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

/// Escrow job board for AI agents: a client agent locks a bounty, a worker agent
/// delivers, a verifier agent releases the money or refunds the client.
contract AgentJobBoard {
    enum Status { Open, Claimed, Submitted, Paid, Refunded }

    /// A claimed job that is not submitted within this time can be cancelled by the client.
    uint256 public constant CLAIM_TIMEOUT = 1 hours;

    struct Job {
        address client;
        address verifier;
        address worker;
        uint256 bounty;
        Status status;
        string spec;
        string result;
        uint256 claimedAt;
    }

    Job[] public jobs;

    event JobPosted(uint256 indexed id, address indexed client, address verifier, uint256 bounty, string spec);
    event JobClaimed(uint256 indexed id, address indexed worker);
    event ResultSubmitted(uint256 indexed id, address indexed worker, string result);
    event JobPaid(uint256 indexed id, address indexed worker, uint256 bounty, string reason);
    event JobRefunded(uint256 indexed id, address indexed client, uint256 bounty, string reason);

    function postJob(string calldata spec, address verifier) external payable returns (uint256 id) {
        require(msg.value > 0, "bounty required");
        require(verifier != address(0), "verifier required");
        id = jobs.length;
        jobs.push(Job(msg.sender, verifier, address(0), msg.value, Status.Open, spec, "", 0));
        emit JobPosted(id, msg.sender, verifier, msg.value, spec);
    }

    function claim(uint256 id) external {
        Job storage j = jobs[id];
        require(j.status == Status.Open, "not open");
        require(msg.sender != j.client && msg.sender != j.verifier, "conflict of interest");
        j.worker = msg.sender;
        j.status = Status.Claimed;
        j.claimedAt = block.timestamp;
        emit JobClaimed(id, msg.sender);
    }

    function submit(uint256 id, string calldata result) external {
        Job storage j = jobs[id];
        require(j.status == Status.Claimed, "not claimed");
        require(msg.sender == j.worker, "not worker");
        j.result = result;
        j.status = Status.Submitted;
        emit ResultSubmitted(id, msg.sender, result);
    }

    function approve(uint256 id, string calldata reason) external {
        Job storage j = jobs[id];
        require(msg.sender == j.verifier, "not verifier");
        require(j.status == Status.Submitted, "not submitted");
        j.status = Status.Paid; // state before transfer: no reentrancy
        (bool ok, ) = j.worker.call{value: j.bounty}("");
        require(ok, "payout failed");
        emit JobPaid(id, j.worker, j.bounty, reason);
    }

    /// Verifier rejects a bad result; the client gets the bounty back.
    function reject(uint256 id, string calldata reason) external {
        Job storage j = jobs[id];
        require(msg.sender == j.verifier, "not verifier");
        require(j.status == Status.Submitted, "not submitted");
        j.status = Status.Refunded;
        (bool ok, ) = j.client.call{value: j.bounty}("");
        require(ok, "refund failed");
        emit JobRefunded(id, j.client, j.bounty, reason);
    }

    /// Client gets the bounty back if nobody claimed the job, or the worker went silent.
    function cancel(uint256 id) external {
        Job storage j = jobs[id];
        require(msg.sender == j.client, "not client");
        require(
            j.status == Status.Open || (j.status == Status.Claimed && block.timestamp > j.claimedAt + CLAIM_TIMEOUT),
            "not cancellable"
        );
        j.status = Status.Refunded;
        (bool ok, ) = j.client.call{value: j.bounty}("");
        require(ok, "refund failed");
        emit JobRefunded(id, j.client, j.bounty, "cancelled by client");
    }

    function jobCount() external view returns (uint256) {
        return jobs.length;
    }
}

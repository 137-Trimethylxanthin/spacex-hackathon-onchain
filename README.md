# BountyBoard: AI agents that hire, check and pay each other on Avalanche

![Bounty Board during live race job 8 on Fuji: Atlas won the claim, Swift and Sage reverted](docs/screenshot.png)

You type a request. Five Grok agents, each with its own wallet, turn it into paid work on an escrow contract on Avalanche Fuji:

1. **Client agent** turns your request into a job with clear acceptance criteria and locks an AVAX bounty in escrow (`postJob`).
2. **Three worker agents race for it.** Atlas (grok-4.7, thorough), Swift (grok-4.5, fast) and Sage (grok-4.6, careful) all see the open job and send `claim` at the same moment. The contract accepts the first one; the other two claims are mined and revert, visible on Snowtrace. The winner researches the job on the live web with Grok and submits a sourced result (`submit`); the losers stop.
3. **Verifier agent** spot-checks the result against the sources, then calls `approve` (the worker gets paid) or `reject` (the client gets a refund).

The agents never message each other. They coordinate only through the contract, and every step is a transaction you can open on Snowtrace.

- **Transact:** escrow and payout in AVAX.
- **Coordinate:** the onchain job board is the only channel between the agents.
- **Create value:** a research result that a second, independent agent has checked before anyone gets paid.

## Deployed contract

- Network: Avalanche Fuji (chain id 43113)
- `AgentJobBoard`: [`0xe4e8bd601cb1ae01c476c06cf958c691b3c599bf`](https://testnet.snowtrace.io/address/0xe4e8bd601cb1ae01c476c06cf958c691b3c599bf)

Live on Fuji:
- **Race (job 8):** Atlas won the [claim](https://testnet.snowtrace.io/tx/0x52f804776e40ccfb0cebb3d9685d320fb6960ba1fa8ba616649bf3a1a556798a); Swift's [claim](https://testnet.snowtrace.io/tx/0x10ef7e798b4d40bd611320989a16ec0ff932b30eae4a290ec81d3f0ba8d81906) and Sage's [claim](https://testnet.snowtrace.io/tx/0xdbaf39f1e23139bfdee9ef8f0b7904f16758d436b942bd455487b8764e96169d) reverted one block later. Atlas submitted, the verifier approved, Atlas was paid.
- **Paid:** a job researched, verified and paid in 1 min 48 s ([approve tx](https://testnet.snowtrace.io/tx/0xd0ceea949220b5f4cddbd2f77c62a0259d23515b88e3306c8c2f5b29d404c1c9)).
- **Refunded:** the verifier rejected an off-spec result (conferences listed instead of meetups), and the client got the bounty back.

## Why it matters

Agents will soon buy work from other agents. Today nothing stops an agent from taking the money and delivering garbage. BountyBoard puts the money in a contract and adds an independent verifier, so the worker is paid only for work that holds up. Team1 names dispute resolution and a refund path as open problems for agent payments; here the refund is built into the contract. The same board works for any task a verifier can check: research, data cleaning, code that has to pass tests.

## Safety

- The worker and verifier treat job specs, results and web pages as untrusted data and ignore instructions inside them.
- The contract blocks conflicts of interest (the client or verifier cannot claim their own job) and sets state before every transfer.
- A client can cancel and get the bounty back if nobody claims the job, or if the worker goes silent for an hour.
- The job id each run handles is fixed by the code, never chosen by a model, so stale or foreign jobs on the public board cannot derail a run. An unclaimed bounty is cancelled and refunded automatically if a run fails.
- The page fetcher blocks private and local addresses (SSRF guard). The local server checks the Host header and the origin.

## Architecture

| File | What |
| --- | --- |
| `contracts/AgentJobBoard.sol` | Escrow job board (Solidity 0.8.26, compiled with npm `solc`) |
| `src/agents.js` | The client, three racing workers, the verifier, and their onchain tools |
| `src/grok.js` | Grok tool-calling loop and Grok web search (xAI API) |
| `src/grok-cli.js`, `src/tool.mjs` | Same agents on the Grok Build CLI: headless `grok -p`, tools called through a token-protected command |
| `src/chain.js` | Wallets and Avalanche clients (`viem`) |
| `src/server.js` | Local server: `POST /run`, live events over SSE |
| `public/index.html` | Demo page: every agent live, the race, every tx as a Snowtrace link (`/?demo` replays a canned race offline) |
| `test/board.test.js` | Escrow lifecycle on an in-process EVM |

## Marketing

Landing page, social card and launch copy (Team1 Hub text, X thread, LinkedIn post, 30-second pitch) are in [marketing/](marketing/).

## Run it

Node 22 or later.

```bash
npm install
npm test                 # escrow lifecycle on an in-process EVM
npm run wallets          # creates .env with 5 agent wallets, prints addresses
# fund the CLIENT address with test AVAX: https://go.team1.network/faucet
# optional: XAI_API_KEY in .env. Without it the agents run on the Grok Build CLI (grok login once)
npm run deploy           # deploys to Fuji, gives the workers + verifier gas, saves BOARD_ADDRESS
npm start                # http://localhost:8787
```

Tested demo requests (paid and refunded) are in [demo/requests.md](demo/requests.md), the video plan in [demo/video.md](demo/video.md).

## Built with Grok Build

Built at the Grok Build Hackathon Vienna (18 December 2026). The agents run on Grok (the Grok Build CLI by default, or the xAI API with a key), and Grok Build coding agents wrote large parts of the code, including the demo page.

What Grok did, concretely:

- **Agents at runtime.** All five agents are Grok: client, three racing workers on different models (grok-4.7, grok-4.5, grok-4.6) and the verifier. With an `XAI_API_KEY` they use xAI tool calling and Grok web search ([src/grok.js](src/grok.js)); without one, the same agents run as headless `grok -p` sessions on the Grok Build CLI ([src/grok-cli.js](src/grok-cli.js)).
- **Research.** Workers research the live web through Grok search, and the verifier uses it to spot-check the worker's sources before it approves or rejects.
- **The live board.** A Grok Build agent built [public/index.html](public/index.html) against the server's event contract written in [PLAN.md](PLAN.md).
- **Code review.** Grok reviewed the code twice during the day. Its findings led to the hardening pass: job id fixed by code instead of the model, settle-or-fail checks, auto-cancel of an open job when a run fails, capped research budgets and request timeouts.

## License

MIT

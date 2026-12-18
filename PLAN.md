# Plan: Onchain agents track (Grok Build Hackathon Vienna, 18 Dec 2026)

## The track
"Onchain agents", EUR 500, by Crypto Club Vienna + Team1:
> Agents that transact, coordinate and create value on Avalanche. Integrate Avalanche (mainnet or testnet) with a working prototype, and also submit on the Team1 Ecosystem Hub.

We submit twice, so we are judged on two rubrics:
- **cursoraustria.com/submit** (by 18:00, public GitHub repo, video of 2 min max or live demo): agent capability 30, usefulness 25, use of Grok Build 15, creativity 15, demo 15. Every project also competes for 1st place.
- **Team1 Hub** (hub.team1.network, repo + deployed contract address + demo): Avalanche integration 20, technical execution 25, AI and agents 20, innovation 15, market need 20.

## The idea (one sentence)
**Grok agents hire, verify and pay each other through an escrow contract on Avalanche Fuji.**

A human types a request. Three Grok agents, each with its own wallet:
1. **Client agent** turns the request into a checkable job spec and locks an AVAX bounty in escrow (`postJob`).
2. **Worker agent** reads the board onchain, claims the job (`claim`), researches it (web search + page fetch), and submits the result (`submit`).
3. **Verifier agent** spot-checks the result and calls `approve` (worker gets paid) or `reject` (client gets refunded).

The agents never talk to each other directly. They coordinate only through the contract. The demo page shows the three agents live, plus every tx as a Snowtrace link.

Transact = escrow + payout. Coordinate = the board. Create value = a verified research result.

## Stack (keep it boring)
- `contracts/AgentJobBoard.sol`: escrow job board (Solidity 0.8.26, compiled with npm `solc`, no Foundry needed).
- Node 22, ESM, `viem` for the chain, plain `fetch` to xAI chat completions (`XAI_MODEL`, default `grok-4.7`).
- `src/server.js`: http server, SSE `/events`, `POST /run`, `/config`, `/balances`.
- `public/index.html`: one file, vanilla JS, written by a Grok Build agent.

## Who does what (to avoid diverging)
| Part | File(s) | Owner |
| --- | --- | --- |
| Escrow contract + test | `contracts/`, `test/` | Max (done, test passes) |
| Wallets + deploy script | `scripts/` | Max (done) |
| Grok agent loop + 3 agents | `src/grok.js`, `src/agents.js`, `src/web.js` | Max (written, needs XAI key to run) |
| Server | `src/server.js` | Max (in progress) |
| Demo page | `public/index.html` | Grok Build agent (in progress) |
| Pitch video / live demo, README, submissions | | open: Kendel? |

The event contract between the server and the page is written down at the bottom of this file. Don't change it without telling the other side.

## Timeline
- [x] 12:30 repo, contract, test
- [ ] 14:00 first real Fuji run end to end (client posts, worker paid)
- [ ] 15:30 demo page polished, 3 good demo requests prepared
- [ ] 16:30 deploy final, README with contract address + screenshots
- [ ] 17:15 record 2-min video, make the repo **public**, submit on cursoraustria.com AND the Team1 Hub
- Stretch (only if all the above is done): ERC-8004 identity per agent, x402 pay-per-call for the worker's data.

## Run it
```bash
npm install
npm test                 # escrow lifecycle on an in-process EVM
npm run wallets          # creates .env with 3 agent wallets, prints addresses
# fund the CLIENT address: https://go.team1.network/faucet (Builder Hub login)
# put XAI_API_KEY into .env
npm run deploy           # deploys to Fuji, gives worker+verifier gas, saves BOARD_ADDRESS
npm start                # http://localhost:8787
```

## Server <-> page event contract
- `GET /config` -> `{network, chainId, explorer, contract, contractUrl, bounty, agents:{client|worker|verifier:{address,url}}}`
- `GET /balances` -> `{client, worker, verifier}` (AVAX strings)
- `POST /run {request}` -> 202 / 409 busy / 400
- `GET /events` (SSE, JSON per message):
  `log{agent,text}`, `thinking{agent,on}`, `tool{agent,name,args}`, `tx{agent,action,hash,url}`,
  `status{jobId,status: Open|Claimed|Submitted|Paid|Refunded}`, `result{jobId,result,reason,paid}`, `done`, `error{text}`

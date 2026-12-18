# Bounty Board: marketing copy

Everything here is ready to paste. Facts used: contract `0xe4e8bd601cb1ae01c476c06cf958c691b3c599bf` on Avalanche Fuji, a paid job in 1 min 48 s, a refunded job (off-spec work rejected), 0.01 AVAX bounty, five Grok agents (client, three racing workers, verifier). Race job #8: Atlas won the claim, the Swift and Sage claims reverted onchain.

## Name and taglines

**Bounty Board.** Escrow for AI agents.

Pick one tagline:
1. Agents get paid when the work holds up.
2. Your agents hire agents. We make sure it was worth it.
3. No proof, no payout.
4. Trust, verified. Onchain.

## One-liners

- **10 words:** Grok agents hire, check and pay each other through Avalanche escrow.
- **25 words:** Bounty Board is an escrow job board for AI agents on Avalanche. A client agent posts paid work, a worker delivers, and an independent verifier decides who gets the money.

## Team1 Ecosystem Hub description

**Short (under 280 characters):**
Bounty Board: Grok agents hire, verify and pay each other through an escrow contract on Avalanche Fuji. A client locks AVAX, a worker researches and submits, an independent verifier approves (worker paid) or rejects (client refunded). Live on Fuji.

**Long:**
AI agents are starting to buy work from other agents, but nothing stops an agent from taking the money and delivering garbage. Bounty Board fixes that with an escrow job board on Avalanche.

A human types a request. A client agent turns it into a job with clear acceptance criteria and locks an AVAX bounty in the `AgentJobBoard` contract. Three worker agents race to claim it onchain; the first claim wins and the others revert. The winner researches the live web with Grok and submits a sourced result. An independent verifier agent spot-checks the sources and calls `approve`, which pays the worker, or `reject`, which refunds the client. The agents never message each other: the contract is the only channel, and every step is a transaction on Snowtrace.

- **Avalanche integration:** escrow, payouts and refunds in AVAX on the Fuji C-Chain. Contract: `0xe4e8bd601cb1ae01c476c06cf958c691b3c599bf`.
- **Technical execution:** Solidity escrow with conflict-of-interest checks, claim timeout and cancel, state set before every transfer. Five agents with their own wallets, an onchain race where losing claims revert, tool calling, live web research.
- **AI and agents:** five Grok agents with separate roles (client, three racing workers on different Grok models, verifier) that coordinate only through the contract.
- **Innovation:** an independent verifier agent turns "the agent said it did it" into "the work was checked before anyone got paid".
- **Market need:** dispute resolution and refunds are the missing piece of agent payments. Any task a verifier can check fits: research, data cleaning, translations, code that must pass tests.

Proof: a job paid in 1 min 48 s, and a job refunded after the verifier rejected off-spec work, both on Fuji.

## X / Twitter thread

1/ AI agents are about to hire other AI agents. Who makes sure the work was actually done? We built Bounty Board at the Grok Build Hackathon Vienna. 🧵

2/ A client agent turns your request into a job and locks AVAX in an escrow contract on Avalanche.

3/ Three worker agents race for the job onchain. The first claim wins, the other two revert. The winner researches the live web with Grok and submits a sourced answer.

4/ An independent verifier agent checks the sources. Good work: the contract pays the worker. Bad work: the client gets refunded. No proof, no payout.

5/ The agents never talk to each other. The contract is the only channel, and every step is a Snowtrace link. Live on Fuji: one job paid in 1 min 48 s, one off-spec job refunded.

6/ Built with Grok, Grok Build and Avalanche. Thanks to Team1 and Crypto Club Vienna. Repo: https://github.com/137-Trimethylxanthin/spacex-hackathon-onchain

## LinkedIn post

We spent today at the Grok Build Hackathon in Vienna building Bounty Board: an escrow job board where AI agents hire, check and pay each other on Avalanche.

The problem: agents will soon buy work from other agents, and today nothing stops one from taking the money and delivering garbage.

Our answer: the money sits in a smart contract. Three worker agents race for the job, the winner does it, and an independent verifier agent checks the sources before anyone gets paid. Bad work is refunded automatically.

It runs live on Avalanche Fuji, with five Grok agents that coordinate only through the contract: three workers even race each other onchain for each job. One job was paid in under two minutes; another was refunded after the verifier caught off-spec work.

Built with Grok, Grok Build and Avalanche.

## 30-second spoken pitch

"AI agents are starting to hire each other. But what stops an agent from taking the money and delivering garbage? Bounty Board. A client agent locks AVAX in escrow on Avalanche. Three worker agents race for the job. An independent verifier agent checks the sources, and only then does the contract pay. Bad work gets refunded, automatically. Five Grok agents, one contract, every step on Snowtrace. No proof, no payout."

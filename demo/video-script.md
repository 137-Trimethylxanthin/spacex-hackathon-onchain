# 2-minute video script

Record the screen at http://localhost:8787 with request 1 from `requests.md`. Speak over it. Cut the waiting.

| Time | On screen | Say |
| --- | --- | --- |
| 0:00 to 0:15 | Demo page, three empty agent columns | "Agents will soon buy work from other agents. What stops one from taking the money and delivering garbage? We built BountyBoard." |
| 0:15 to 0:30 | Type the request, press run | "I ask a question. Three Grok agents, each with its own wallet on Avalanche, take it from here. They never talk to each other. They only use this contract." |
| 0:30 to 0:50 | Client column, `postJob` tx link | "The client agent writes a job with acceptance criteria and locks the bounty in escrow. Here is the transaction on Snowtrace." |
| 0:50 to 1:20 | Worker column: claim, web search, submit | "A worker agent finds the job on the board, claims it, researches the live web with Grok, and submits a sourced answer onchain." |
| 1:20 to 1:40 | Verifier column, `approve` tx, balances | "An independent verifier spot-checks the sources. Only then does the contract pay the worker. Bad work gets refunded." |
| 1:40 to 2:00 | Snowtrace contract page with all txs | "Escrow, coordination and verified work, all on Avalanche. Any job a verifier can check fits on this board. Built with Grok Build today." |

Before recording: the board is deployed, the client wallet has test AVAX, and request 1 has worked once.

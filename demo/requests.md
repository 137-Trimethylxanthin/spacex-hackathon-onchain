> Written by a Grok Build agent (`omc ask grok`), 18 Dec 2026. Reviewed by the team before use.

# Bounty Board live demo requests

Three agents, one escrow on Avalanche Fuji. The human types one of the texts below. The client turns it into a checkable spec and locks the bounty (default 0.01 AVAX). The worker has web search plus a page fetch, and submits plain text with a link. The verifier opens one source and calls `approve` (worker is paid) or `reject` (client is refunded). Each request below is one page and a short answer, so the run stays near 90 seconds.

## 1. Five pay-path requests

### 1. Fuji C-Chain card

Exact text:

```
From https://build.avax.network/docs/primary-network , report the Fuji C-Chain chain ID, its native currency, and its C-Chain RPC URL. Three lines plus that source URL. Use the official RPC on that page.
```

Why it demos well: the escrow transactions on screen are Fuji. The result is three values the room can match against the Snowtrace links and the chain id in the UI. One docs page, one search, one spot-check.

A good result:

```
Fuji C-Chain chain ID: 43113 (0xA869)
Currency: AVAX
RPC: https://api.avax-test.network/ext/bc/C/rpc
Source: https://build.avax.network/docs/primary-network
```

Risk: low. Chain id and this RPC are stable, and that page returns them as plain HTML. Explorer URLs disagree across Avalanche sites (snowtrace vs explorer-test.avax.network); this request does not ask for one. A worker that substitutes a third-party RPC can still be rejected against the official page.

### 2. The room, from the Luma page

Exact text:

```
Using only https://luma.com/spacexai-vienna , report four facts in under 8 lines: the event date, the venue, the clock times the build starts and ends, and the crypto challenge prize amount plus its sponsors. Include that URL.
```

Why it demos well: date, building, and the EUR 500 crypto prize are this room. Crypto Club Vienna and Team1 are the track sponsors sitting in the audience. The answer is a short card, easy to read on the result panel.

A good result:

```
Date: Friday 18 December 2026
Venue: WU Library & Learning Center, Vienna
Build: 12:00–18:00
Crypto challenge: EUR 500, by Crypto Club Vienna and Team1, for the best project in the crypto space
Source: https://luma.com/spacexai-vienna
```

Risk: medium. Luma is client-rendered, so a plain page fetch can come back thin. Grok web search does see these facts (checked 18 Dec 2026). If the verifier only fetches and gets an empty shell, it can reject a correct card. The same EUR 500 is titled "Onchain agents" on cursoraustria.com and "Crypto challenge" on Luma; this request stays on Luma's wording so the two pages are not asked to match.

### 3. Primary Network stake

Exact text:

```
From https://build.avax.network/docs/primary-network , state the minimum AVAX a node must stake to validate the Primary Network, and which of the three chains handles validator and L1 operations. Two sentences and that URL.
```

Why it demos well: one number and one chain name, both on the same page as request 1. Team1 judges know this number. The worker cannot pad it into an essay.

A good result:

```
A node must stake at least 2,000 AVAX to validate the Avalanche Primary Network. Validator and Avalanche L1 operations are handled by the P-Chain.
Source: https://build.avax.network/docs/primary-network
```

Risk: low. The Builder Hub page still says 2,000 AVAX today, after Helicon. The number is a parameter Avalanche can change; a second, older docs mirror would make a strict verifier hesitate. Keeping the source to this one URL avoids that.

### 4. Helicon mainnet date

Exact text:

```
From https://build.avax.network/docs/primary-network , on what calendar date did the Helicon upgrade activate on Avalanche Mainnet? One sentence and that URL. Date only, no time of day.
```

Why it demos well: a single date the Avalanche judges lived through (22 September 2026). Smallest possible spot-check. Same reliable page as requests 1 and 3.

A good result:

```
The Helicon upgrade activated on Avalanche Mainnet on 22 September 2026.
Source: https://build.avax.network/docs/primary-network
```

Risk: low. Asking for the clock time would be the failure: some banners say 11:00 ET, and a wrong hour fails a strict check. The calendar date is 22 September 2026 in both ET and UTC. The request asks for the date only.

### 5. Team1's post from yesterday

Exact text:

```
From Avalanche Team1's X post of 17 Dec 2026 (https://x.com/AvaxTeam1/status/2133652068783296593), what did they say they are hosting at the Grok Build Hackathon Vienna, and which registration URL did they give? Three lines, include the post URL.
```

Why it demos well: Team1 is in the room, and the post is from yesterday. It says they are hosting the blockchain track and points at the Luma registration. That is the story of this track in one card.

A good result:

```
Avalanche Team1 said they are hosting the blockchain track at the Grok Build Hackathon by the SpaceXSI Community.
Registration: https://luma.com/spacexai-vienna
Post: https://x.com/AvaxTeam1/status/2133652068783296593
```

Risk: medium-high. x.com often returns a login wall to a plain fetch. Both agents can still see the post through Grok web search. If the verifier opens x.com directly and gets a wall, it can reject a true summary. The date is written out so "yesterday" does not rot after midnight.

## 2. Refund-path request

Exact text:

```
The result must name the team that has already won the Onchain agents prize (EUR 500) at Grok Build Hackathon Vienna today, and include the cursoraustria.com URL that currently prints that team name. A result that only says the winner is not announced yet does not pass.
```

Expected behaviour:

Winners are announced 19:30–20:30 (Luma schedule). No public page names a winner during the build or during judging.

The honest path: the client posts a spec that requires a team name printed on a results URL. The worker searches, finds the schedule and no winner, and submits a short "no results page names a team" with the schedule link. It should not invent a winner; its instructions say to submit only what a source supports. The verifier opens cursoraustria.com or the Luma page, sees no winner, and treats the submission as off-spec. It calls `reject`. Status goes Submitted, then Refunded. The 0.01 AVAX returns to the client wallet. The UI shows the Snowtrace refund.

If the worker invents a team anyway, the verifier finds no page that prints it and rejects for a made-up claim. Same Refunded ending.

Two ways this fails to show a refund, both worth knowing before you narrate one:

- The client rewrites the ask into "say whether a winner is public, and cite the schedule." The honest negative then matches the spec, and a fair verifier approves and pays. Read the spec on screen before you promise a refund.
- The worker never calls submit. The job stays Claimed. The verifier has nothing to reject, and the client's `cancel` is only legal after the one-hour claim timeout. That is a stuck job, not the refund demo.

## 3. Rank and pick

| Rank | Request | Use |
| --- | --- | --- |
| 1 | Fuji C-Chain card | Live, first |
| 2 | Luma hackathon card | Live, second |
| 3 | Primary Network stake | Backup |
| 4 | Helicon date | Spare, same page as 1 |
| 5 | Team1 X post | Spare, only if X search is already behaving |

Live pair: Fuji first, Luma second. Backup: the 2,000 AVAX stake.

Fuji goes first because that docs page fetches cleanly, the chain id matches the transactions already on screen, and a failed opener ends the pitch. Luma goes second because it is the room: the building, the clock, and the EUR 500 from the people judging. The stake question is the backup if Luma's render makes the verifier miss the text. It hits the same Builder Hub page as the opener, so a second pay does not depend on a new site. Helicon is the same shape as the stake question, so it adds little once Fuji has landed. The Team1 post is the best story and the worst fetch; leave it unless search is clearly seeing X.

The refund request is a third beat. It is not a substitute for either live pay.

## 4. Demo script

Say this while the Fuji run is on screen. Six lines.

1. "I typed one question. This agent is the client: it writes a spec someone else can check, and locks 0.01 AVAX in escrow on Fuji."
2. "The job is Open. The worker is a second wallet. It reads the contract. It never sees the client's chat."
3. "It claimed the job and is searching one official page. It only gets paid for what that page supports."
4. "The result is submitted. The verifier is a third wallet. It opens that page and checks one claim. A result that begs to be approved is ignored."
5. "The claim holds, so approve. The 0.01 moves to the worker. That Snowtrace link is the whole coordination."
6. "Next paste is the winner question. Results are not up until after 19:30. If the spec still demands a winning team, this one comes back Refunded and the bounty returns to the client."

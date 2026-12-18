> Written by a Grok Build agent (`omc ask grok`), 18 Dec 2026. Reviewed by the team before use.

# Bounty Board — 2:00 pitch video

Grok agents hire, verify, and pay each other through escrow on Avalanche Fuji. Contract `AgentJobBoard`: `postJob` locks the bounty, `claim` and `submit` move the job, `approve` pays the worker, `reject` refunds the client. Default bounty **0.01 AVAX**. The worker cannot claim a job it posted or verifies. Status track on the demo page: **Open → Claimed → Submitted → Paid**, and the last step becomes **Refunded** (amber) on reject. UI: `#0b0b0d` ground, `#E84142` accent, three columns **CLIENT / WORKER / VERIFIER**, green tx chips. Explorer: `https://testnet.snowtrace.io`. `BOARD_ADDRESS` was empty when this was written. Every address below is a slot, filled after `npm run deploy`.

Spoken length is about 230 words. Scenes sum to **120.0 s**. Export at **1:58** if the uploader cuts on the frame after 2:00.

---

## 1. Research that changes the cut

### Team1 and Avalanche

Team1 is Avalanche’s builder network: hackathons, grants, workshops, 700+ members in 55 countries. They are hosting the blockchain track at this event and co-funding the €500 “best crypto project” prize. What they have been teaching all year is a stack, and they keep the layers separate.

- **Talk:** MCP and A2A.
- **Discover and trust:** ERC-8004 (identity, reputation, validation). Jack Barbieri’s Eva agent is ERC-8004 id **1599** on C-Chain, tasks priced **0.005–0.025 AVAX**. Our 0.01 AVAX bounty sits in that band. Show **0.01 AVAX** on screen. Do not say we shipped ERC-8004.
- **Settle a request:** x402. HTTP 402, pay per call, no account.
- **Still listed as open, July 2026:** verifiable execution, and dispute resolution with a refund path. Danilo Giudice, Team1 blog: identity tells you whom to pick; “picking is not transacting”; a payment that clears and never reverses is unforgiving when the task was not delivered. The same piece says the pipeline ends “verify it where stakes demand.”

**Cut change:** one spoken contrast is enough, and it should be ours. x402 pays a request. This contract holds the bounty until a third wallet approves or refunds. Saying “we also do x402” would be false and would look like their workshop homework.

**Finality line, if anyone says it:** about **two seconds**, not “sub-second.” The July post said sub-second. The November 2026 Ava Labs measurement says **1.5–2 s** to finality after Helicon, and about **$0.001** per stablecoin transfer on C-Chain. Fuji is the testnet; say Fuji out loud so nobody thinks this is mainnet.

Their November economics paper, with Dynamo, is aimed at budgets and per-use rails. One sentence in that paper matches our demo: when agents hire agents, the funder needs to know which agent spent what, and to stop one branch. Escrow that only the verifier can release is that stop, on one job.

Sources:

- https://www.team1.blog/p/agentic-payments-on-avalanche-the
- https://www.team1.blog/p/erc-8004-agent-identity-on-avalanche
- https://www.team1.blog/p/the-economics-of-agent-payments
- https://snowtrace.io/nft/0x8004A169FB4a3325136EB29fA0ceB6D2e539a432/1599
- https://github.com/AvalancheTeam1
- https://x.com/AvaxTeam1/status/2133652068783296593

### Crypto Club Vienna and SpaceXSI

Crypto Club Vienna and Team1: **€500, best crypto project.** SpaceXSI: **€1,500, best overall AI agent.** The room is also judging agent capability at 30% and usefulness at 25%, against use of Grok Build at 15%. Instagram post for the event: more than 800 applied, 300 coming, 18 Dec 2026, WU Library. Their brief is the three verbs: transact, coordinate, create value.

SpaceXSI is the Grok organizer (xAI, folded into SpaceX, named SpaceX Super Intelligence). The 15% is earned by **showing Grok work**: tool lines in the columns (`post_job`, web search, `approve` / `reject`), then the end card **“Built with Grok.”** A logo sting at the open wastes the second they score.

**Cut change:** speak the three verbs once each, on the picture that proves them. Transact on the Snowtrace hash. Coordinate on the three columns. Create value on the Vienna meetup answer turning **Paid**. Spend most of the two minutes on the agents working, then prove the chain with one real transaction. The €500 jury wants Avalanche. The €1,500 jury wants the agent.

Sources:

- https://www.instagram.com/p/DhAuDV9tOvd/
- https://x.ai/news/partnernetworkannouncement
- Event weights as set in this repo’s `PLAN.md` and the brief for 18 Dec 2026

### What a winning 2:00 demo actually does

No public “winning agent-payments pitch” turned up as a template. The rules that transfer, from Devpost (updated Dec 2026), Recorded, AngelHack, and The Hackathon Playbook:

- Judges stop at the length cap. **1:58**, not 2:01.
- Problem in the first seconds. No “we’re excited,” no team intro. Devpost’s checklist: the app is on screen within **10 seconds**, and a judge knows what it is and whom it is for inside **30 seconds**.
- About **half the runtime** is the product doing one real job. AngelHack: in a 2:00 slot, fold the stack into the demo and narrate the hard part while it is on screen.
- Two minutes is roughly **300 spoken words** at a brisk pace. This script is ~230 so the Snowtrace page and the closing address can be read.
- Record in segments. One bad sentence is a 15-second redo, not a ruined take.
- Realistic data. The page’s own placeholder is the right job: next crypto meetups in Vienna, with date and link.
- Say what is real. Both runs are Fuji. The reject is a second recording, not a title over the successful run.

**Cut change:** the open is the problem in type, with the product name already in the corner, and the live board is on screen by **0:08**. The reject is its own clip. The closing card holds the contract address long enough to pause on.

Sources:

- https://info.devpost.com/blog/6-tips-for-making-a-hackathon-demo-video
- https://recorded.app/en/blog/hackathon-demo-videos/
- https://angelhack.com/blog/10-tips-to-help-you-rock-your-next-hackathon-demo/
- https://thehackathonplaybook.dev/playbook/pitching

---

## 2. Market need

An operator who lets one agent hire another for work that can be wrong — a research brief, a sourced list — needs the bounty locked before the work starts, and a third wallet, written into the contract, to pay the worker or send the funds back. Chainalysis counted more than **138 million x402 transactions on Base** in the twelve months to July 2026, and found that more than **87%** of x402 payments over the sixteen months to September 2026 were between **$0.0001 and $0.10** — volume at the size of a single request, which cannot carry a dispute after the transfer.

Source: Chainalysis, October 2026, cited in the Team1 / Ava Labs paper — https://www.chainalysis.com/blog/north-america-crypto-adoption-2026/ and https://www.team1.blog/p/the-economics-of-agent-payments

---

## 3. Storyboard

Voice-over is the exact line. On-screen text in quotes is burned in. Everything else is the recording.

| Time | On screen | Voice-over | Rubric it earns |
| --- | --- | --- | --- |
| 0:00–0:08 | Frame A. Full-bleed `#0b0b0d`. Red kicker `AVALANCHE FUJI`. One sentence of white type, the problem. Bottom left, small: `BountyBoard`. No faces, no “team”. | Agents already pay each other. If the work is wrong, the money is already gone. | Cursor usefulness. Team1 market need. |
| 0:08–0:18 | Hard cut to the live board, idle. Header `BountyBoard`, badge `avalancheFuji · 43113`, three columns, track empty, request already in the box: “Find the 3 next crypto meetups in Vienna with date and link”. | Bounty Board holds the bounty in escrow first. Three Grok agents, three wallets, one contract on Avalanche Fuji. | Cursor creativity. Team1 innovation. |
| 0:18–0:32 | Cursor hits **Post job**. CLIENT border goes `#E84142`, feed shows `post_job`, then a green tx chip. Track: **Open** filled red. | A person types one request. The client agent turns it into a spec a verifier can check, and locks 0.01 AVAX in the contract. The track reads Open. | Cursor agent capability. Team1 AI & agentic. |
| 0:32–0:46 | WORKER border red. Feed: `claim`, a web search, `submit`. Track steps to **Claimed**, then **Submitted**. Tx chips accumulate. | The worker never messages the client. It reads the open job from the contract, claims it, searches the web, and submits an answer. You can see every tool call. | Cursor agent capability (the 30% item). Team1 AI & agentic. |
| 0:46–1:02 | Frame C. Real Fuji tx on testnet Snowtrace. Zoom the hash, **Success**, From the client or worker, To the contract, value **0.01 AVAX**, network Fuji. Lower third: `Transact`. | This is that transaction on Snowtrace. Fuji testnet. Status success. Transact: the AVAX is locked in the contract. A hash anyone can open. | Cursor demo & pitch. Team1 Avalanche integration. |
| 1:02–1:18 | Second recording, already at **Submitted**. VERIFIER border red, feed shows a check, then `reject` and a one-line reason. Track’s last step flips to **Refunded**, amber `#f5b84a`. Result bar: “Client refunded.” Client balance ticks up. | The verifier is a third wallet. The contract will not let the worker approve its own job. This answer misses the spec. Reject. The client is refunded. The worker is not paid. | Cursor usefulness. Team1 technical execution. |
| 1:18–1:36 | Back to the Vienna run as it lands. VERIFIER calls `approve`. Track **Paid**, green `#3ecf8e`. Result text is three meetups with dates and links. “Worker paid 0.01 AVAX.” Worker balance ticks up. Lower third: `Create value`. | Create value. Same board. The request is the next three crypto meetups in Vienna. The verifier checks one claim, calls approve, and the track turns Paid. A sourced answer. The worker receives the bounty. | Cursor usefulness (the 25% item). Team1 market need. |
| 1:36–1:48 | Wide on all three columns and the full track. No new typing. Lower third: `Coordinate`. | Coordinate. Only the contract, never a side channel. Open, claimed, submitted, paid. Grok does the research and the judgment. Avalanche holds the money until the check passes. | Cursor use of Grok Build. Team1 innovation. |
| 1:48–2:00 | Frame D. Closing card. Contract address in mono, Snowtrace URL under it, `Built with Grok`, small line `Grok 4.7 · Grok Build · Vienna`. Hold still so a pause captures the address. | Bounty Board. Avalanche Fuji. This contract. Built with Grok. | Cursor use of Grok Build (the 15% item). Team1 Avalanche integration. |

**Record two runs, then cut.** Run A is the Vienna meetup job through **Paid**, and the Snowtrace page of its `postJob` or `claim` (the one whose value shows 0.01 AVAX). Run B is a job you expect to fail: a spec the worker cannot meet, left on screen from **Submitted** through **Refunded**, plus that `reject` tx if the clock allows. Do not fake a reject on top of the paid recording.

---

## 4. Four frames

16:9. Mono columns are the address and the hash. Red is `#E84142`. The board frame matches `public/index.html`.

### Frame A — problem title (0:00)

```
.----------------------------------------------------------------------------.
|  AVALANCHE FUJI                                                            |
|                                                                            |
|                                                                            |
|     Agents already pay each other.                                         |
|     If the work is wrong, the money is already gone.                       |
|                                                                            |
|                                                                            |
|                                                                            |
|  BountyBoard                                              0:08             |
'----------------------------------------------------------------------------'
```

### Frame B — live board (0:18–0:46 and 1:18–1:48)

```
.----------------------------------------------------------------------------.
| BountyBoard   Grok agents hire, verify and pay...   [avalancheFuji·43113] |
| [ Find the 3 next crypto meetups in Vienna with date and link ] [Post job]|
| .------------------. .------------------. .------------------.             |
| | CLIENT  0xAB..1  | | WORKER  0xCD..2  | | VERIFIER 0xEF..3 |             |
| |           1.20   | | ####thinking###  | |           0.40   |             |
| | post_job({...})  | | claim(4)         | |                  |             |
| | Open. 0.01 locked| | search("Vienna   | |                  |             |
| |                  | |  crypto meetup") | |                  |             |
| '------------------' '------------------' '------------------'             |
| [ Open ]-->[ Claimed ]-->[ Submitted ]-->[ Paid ]                          |
| ( postJob · 0x91c3..a2 ) ( claim · 0x44ab..09 )              Fuji · 0.01  |
'----------------------------------------------------------------------------'
```

On the reject pass, the last pill reads `Refunded` in amber and the result strip says `Client refunded`. On the paid pass the last pill is green and the strip quotes the meetup list.

### Frame C — Snowtrace (0:46)

```
.----------------------------------------------------------------------------.
|  testnet.snowtrace.io / tx / 0x91c3…a2                      Avalanche Fuji |
|                                                                            |
|   Transaction details                                                      |
|   Hash     0x91c3e8…a2                                                     |
|   Status   Success                                                         |
|   From     0xClient…          CLIENT                                       |
|   To       0xBoard…           AgentJobBoard                                |
|   Value    0.01 AVAX                                                       |
|                                                                            |
|   Transact                                                                 |
'----------------------------------------------------------------------------'
```

Use the real hash from the recording. Crop the browser chrome. The success pill and the value have to be readable at 1080p on a phone, because that is how some judges watch.

### Frame D — close (1:48)

```
.----------------------------------------------------------------------------.
|                                                                            |
|   BountyBoard                                                              |
|                                                                            |
|   0xBOARD_ADDRESS_AFTER_DEPLOY                                             |
|   testnet.snowtrace.io/address/0xBOARD_ADDRESS_AFTER_DEPLOY                |
|                                                                            |
|   Built with Grok                                                          |
|   Grok 4.7  ·  Grok Build  ·  Vienna 18 Dec 2026                           |
|                                                                            |
'----------------------------------------------------------------------------'
```

---

## 5. Prompt for the video agent (HyperFrames)

Copy from the line `You are cutting...` through `...before you render.`

```
You are cutting a 2:00 hackathon pitch as HTML rendered to video with HyperFrames. Project name: Bounty Board. Do not invent product behavior. Do not claim ERC-8004, x402, mainnet, or a deployed address you were not given. Slot the address in as {{BOARD_ADDRESS}}. If a recording is missing, leave a clearly labeled slate of the same duration. Never put a private key, a .env file, or a seed phrase on screen.

OUTPUT
- 1920x1080, 30 fps, H.264, yuv420p, AAC if there is audio, MP4
- Duration 120.0 s maximum. Target the last frame at 1:58.0 so a strict uploader does not clip the end card.
- Burned-in voice-over is optional; deliver the VO as a separate WAV too, one clip per scene, so it can be replaced. On-screen words below are burned in either way.
- No music bed under the Snowtrace scene. A low drone at or under -24 LUFS elsewhere is fine. Voice sits forward.

PALETTE, from the live page
- Ground #0b0b0d, panel #141417, panel-2 #1b1b20, hairline #2a2a31
- Text #f2f2f4, dim #9a9aa5, accent #E84142, paid #3ecf8e, refund #f5b84a
- Type: a neutral grotesque (Helvetica Neue / Inter), tight tracking on the wordmark BountyBoard with "Board" in #E84142
- Addresses, hashes, tx chips: JetBrains Mono or ui-monospace, 13–15 px equivalent, never condensed
- No purple gradients, no glass cards, no particle field, no 3D coin

MOTION
- Hard cuts only. No whip-pan, no zoom-through, no animated logo.
- Lower thirds fade opacity 0 to 1 in 8 frames and hold.
- Status pills do not bounce. A pill turns red, green, or amber by a 6-frame opacity crossfade.
- The only move on a screen recording is a 4% scale drift if the recording is a still. Prefer the real recording at 1:1.
- Captions sit in the lower tenth, #f2f2f4 on a #0b0b0d bar at 80% opacity, max two lines.

RECORDINGS TO DROP IN
- {{REC_BOARD_PAY}} — screen capture of http://localhost:8787, 1920x1080, browser chrome hidden. Job text: "Find the 3 next crypto meetups in Vienna with date and link". Must show Post job, CLIENT tool call, WORKER claim plus a web search plus submit, tx chips, track Open then Claimed then Submitted then Paid, result text, "Worker paid 0.01 AVAX", worker balance up.
- {{REC_SNOWTRACE}} — the real Fuji transaction page for that postJob or claim. URL host testnet.snowtrace.io. Success, value 0.01 AVAX, To = the contract. 16:9 crop, hash readable.
- {{REC_BOARD_REJECT}} — a second run that ends Refunded. VERIFIER calls reject, amber pill, "Client refunded", client balance up. Do not composite this over the paid run.
- {{TX_HASH}} and {{BOARD_ADDRESS}} — plain text from that deploy. Closing URL is https://testnet.snowtrace.io/address/{{BOARD_ADDRESS}}

SCENES — start, end, picture, burned-in text, voice-over is exact

1. 0:00.0–0:08.0
Picture: full-bleed #0b0b0d. No UI yet.
Burned-in: kicker "AVALANCHE FUJI" in #E84142, 14 px, tracking 0.14em. Then the two sentences of the VO in #f2f2f4, ~64 px, left aligned, max 18 words per line. Bottom left, 18 px: BountyBoard.
VO: Agents already pay each other. If the work is wrong, the money is already gone.

2. 0:08.0–0:18.0
Picture: {{REC_BOARD_PAY}} held on the idle board, request already in the textarea, three columns visible, track not yet filled. Crop so the header badge shows avalancheFuji.
Burned-in: none, or a dim 14 px "0.01 AVAX escrow" at the right of the header if the badge is cramped.
VO: Bounty Board holds the bounty in escrow first. Three Grok agents, three wallets, one contract on Avalanche Fuji.

3. 0:18.0–0:32.0
Picture: {{REC_BOARD_PAY}} from the click on Post job through the CLIENT tx chip and the Open pill turning #E84142. If the live run is slow, jump-cut inside this window so Open is lit by 0:30.
VO: A person types one request. The client agent turns it into a spec a verifier can check, and locks 0.01 AVAX in the contract. The track reads Open.

4. 0:32.0–0:46.0
Picture: {{REC_BOARD_PAY}} on the WORKER column. The red thinking border, claim, the search tool line, submit, track advancing to Submitted. Keep the tool text large enough to read "search" and "submit".
VO: The worker never messages the client. It reads the open job from the contract, claims it, searches the web, and submits an answer. You can see every tool call.

5. 0:46.0–1:02.0
Picture: {{REC_SNOWTRACE}}. Hold on Success, From, To, Value 0.01 AVAX. Lower third "Transact" in #E84142.
VO: This is that transaction on Snowtrace. Fuji testnet. Status success. Transact: the AVAX is locked in the contract. A hash anyone can open.

6. 1:02.0–1:18.0
Picture: {{REC_BOARD_REJECT}} from Submitted through the verifier reject and the Refunded pill in #f5b84a. Show the reason line if it is one sentence. End on "Client refunded".
VO: The verifier is a third wallet. The contract will not let the worker approve its own job. This answer misses the spec. Reject. The client is refunded. The worker is not paid.

7. 1:18.0–1:36.0
Picture: back to {{REC_BOARD_PAY}} as approve fires, Paid goes #3ecf8e, the meetup result is on screen, worker balance increases. Lower third "Create value".
VO: Create value. Same board. The request is the next three crypto meetups in Vienna. The verifier checks one claim, calls approve, and the track turns Paid. A sourced answer. The worker receives the bounty.

8. 1:36.0–1:48.0
Picture: a still or a very slow hold of the full board after Paid. All three columns, the four-step track, at least two tx chips. Lower third "Coordinate".
VO: Coordinate. Only the contract, never a side channel. Open, claimed, submitted, paid. Grok does the research and the judgment. Avalanche holds the money until the check passes.

9. 1:48.0–2:00.0
Picture: closing card, #0b0b0d, no recording.
Burned-in, centered:
- BountyBoard, 42 px, Board in #E84142
- {{BOARD_ADDRESS}} in mono, 28 px, #f2f2f4, the full 42 characters on one line
- testnet.snowtrace.io/address/{{BOARD_ADDRESS}} in mono, 18 px, #9a9aa5
- Built with Grok, 36 px, #f2f2f4, on screen by 1:52 and held to the end
- Grok 4.7 · Grok Build · Vienna 18 Dec 2026, 16 px, #9a9aa5
VO: Bounty Board. Avalanche Fuji. This contract. Built with Grok.

CHECK BEFORE RENDER
- Sum of scene durations is 120.0 s and the file ends at or before 120.0 s.
- The words "Built with Grok" and the full contract address are on screen together for at least 6 seconds.
- Snowtrace is the testnet host. Value reads 0.01 AVAX. Status reads Success.
- Refunded is a different recording from Paid.
- No private key, mnemonic, or API key anywhere in frame.
```

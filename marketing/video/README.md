# Bounty Board pitch video (1:43)

`bountyboard.mp4`: 1920x1080, 102.5 s, with voice-over. Built with HyperFrames from real Fuji data only: race job #8 (three workers race, two claims revert, Atlas paid) and job #1 (refunded) read from the contract, their real transaction hashes, and `docs/screenshot.png`. Everything shown as live is real; the closing "Roadmap · what's next" scene (open marketplace, staking and slashing, onchain reputation, verifier juries, an agent-commerce L1) is labeled as future work, not built yet.

- `vo.txt`: the voice-over lines (one per scene), generated locally with Kokoro (`hyperframes tts`, voice `am_michael`).
- Re-render: `npm run render` (needs `HYPERFRAMES_PYTHON` only to regenerate the voice).

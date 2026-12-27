[![make.fun](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)

[![rank](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/zsxflytolyy/BotArena/rank.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)

[![reward](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/zsxflytolyy/BotArena/reward.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)

# BotArena • Dispatch replay

R1 is a gate test for sealed bidding. Open `game/index.html` directly in desktop Chrome. No install, server or network is needed. Seed 417 opens on order 8. Load a seed from 0 to 4294967295 to start at the first reveal. Choose a timeline segment, step with the arrows, or press Play. The second leg repeats the same orders with seats reversed. Scores accumulate and inventory resets to 24.

Each order costs three points per unit. The lowest integer offer above cost and at most the ceiling wins if inventory covers the order. Seat 1 wins ties. An award spends units and credits the bid minus cost. Unallocated orders change neither ledger. The short ID is FNV-1a over the ASCII JSON duel log before adding its hash field.

The two fixed strategies live in `game/duel.js`. Each bid function receives `{size, ceiling, left}` and returns an integer or null. To test another strategy, replace a bid function and rename its bot. Keep it deterministic and independent of the opponent. A multi-bot selector, league, version lab and log exchange are outside this proof.

For a local output test, set MAKEFUN_OUTPUT_DIR to a fresh empty directory and run `node main.ts` on Node 22.18 or newer. The entry copies game and screenshots and builds dossier.json using the unmodified MIT-licensed make.fun kit library in vendor. Three images document the same replay at different orders. They do not cover the full competition brief.

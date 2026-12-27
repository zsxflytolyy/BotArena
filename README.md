[![make.fun](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)

[![rank](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/zsxflytolyy/BotArena/rank.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)

[![reward](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/zsxflytolyy/BotArena/reward.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)

# BotArena • Dispatch replay

Open `game/index.html` offline. Start duel runs Kestrel vs Atlas on seed 417. Choose Replay for the decisive order. On order 47 Atlas has no capacity left. Kestrel earns the entire order margin of 10 − 3 = 7 and turns 72–77 into 79–77. The final score is 80–77 (log 65B98708).

League plays 120 two-leg duels. Each win earns 3 points, a draw 1 and a loss 0. Read each matrix row as wins / draws / losses against the column bot. Select either side of a pairing to open its 20 original replays.

Custom starts at pressure 25 and reserve 4. Across 600 individual legs per candidate, all three candidates reached 420 points using 1 for a win, 0.5 for a draw and 0 for a loss. The highest qualifying total profit was 48,441 at 25/4. This setting only applies when you choose Custom.

Developer opens the bot interface and a full JSON exchange. Export JSON fills the editor. Save file downloads the loaded log locally. Open file or paste text, then Verify & load. The limit is 256 KiB. A valid botarena/1 file loads on order 1, paused. The panel holds playback while you work. A rejected import keeps the active log, frame, settings and current draft. Close to resume an interrupted game.

The loader only reads data. It checks both registered strategy versions, optional tuning, all 60 frames and the short ID against a fresh simulation before installing the recomputed log. The FNV identifier is for repeatability only. It does not authenticate a sender.

Compare pairs two Kestrel versions against Atlas, Pace and Draw on each listed seed (1–10 distinct integers). Choose Kestrel or manually select Custom for either side. Changes to controls are drafts until Run comparison or Start duel. Pressure 0–100 in steps of 5 bids cost plus the rounded fraction (100 − pressure)% of the available margin, at least one point above cost. Reserve 0–12 blocks a sale that would leave less than reserve through order 20. It is released on order 21. Neither setting changes the four-bot league.

Changed orders are grouped once, first by winner or net profit change, then remaining or incoming capacity, then bid alone. The table lists A / B in fixed bot order, even when seats swap. Choose X or Y on a row to view its actual order. The turning-point summary remains pinned to the decisive order. Compare returns to the same results.

Replay or Key order opens the last lead change that lasted until the end. For a draw it selects the final equalizer, or identifies a level score throughout. The summary stays pinned to this turning point while the playhead moves. Each bot shows its bid rationale or reason for passing. Playback speed changes only the presentation. Return to Dispatch to load another seed.

League plays all six pairings over the same 20 seeds. Each two-leg duel gives 3 points for a win, 1 for a draw and 0 for a loss. Choose a pairing, then a seed to open its result. Pace v2 bids for 46% of available margin while on schedule and 80% when behind on capacity. Draw v2 takes a seeded 25–87% of margin, rounded and at least one point.

Open `game/index.html` directly in desktop Chrome. No install, server or network is needed. Press Start duel for Kestrel vs Atlas on seed 417, or choose two presets and an unsigned 32-bit seed. Click an order, step with the arrows or press Play. The second leg repeats the same orders with seats reversed. Scores accumulate and inventory resets to 24. Result jumps to the finish. Rematch cycles the first bot while keeping the opponent and seed.

Each order costs three points per unit. The lowest integer offer above cost and at most the ceiling wins if inventory covers the order. Seat 1 wins ties. An award spends units and credits the bid minus cost. Unallocated orders change neither ledger. The short ID is FNV-1a over the ASCII JSON duel log before adding its hash field.

Four presets live in `game/duel.js`. Kestrel bids low early, Atlas protects margin, Pace budgets by remaining orders and Draw samples a reproducible spread. Each bid function receives a frozen object with size, ceiling, own capacity left, order number and one seeded roll. Return an integer or null. Append an entry such as `{name:'Floor',style:'One point',version:1,bid:({size})=>3*size+1}` to bots for a local experiment. Do not use external state. The production set has four bots.

For a local output test, set MAKEFUN_OUTPUT_DIR to a fresh empty directory and run `node main.ts` on Node 22.18 or newer. The entry copies game and screenshots and builds dossier.json using the unmodified MIT-licensed make.fun kit library in vendor. See LICENSE for MIT terms.

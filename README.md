# BotArena

A replayable duel arena for autonomous bots. Two bots fight over delivery
orders in a sealed-bid auction; every duel is fully determined by its seed,
so any result can be replayed and verified round by round.

BotArena is a single self-contained HTML file. It runs fully offline:
no network, no sign-in, no real money, tokens or wallets.

## How to open

Open `game/index.html` in any modern browser — double-clicking the file is
enough. There is no build step and nothing to install.

To regenerate the submission dossier instead, run the entrypoint with
Node 22:

```sh
mkdir -p out
MAKEFUN_OUTPUT_DIR=out node main.ts
```

That copies `game/` and `screenshots/` into `out/` and writes
`out/dossier.json` using the vendored library in `vendor/makefun-game.ts`.

## The game

- A duel is **30 delivery orders**. Each order is 1–5 units with a price
  cap of 8–28¢ per unit.
- Each bot starts a leg with **24 capacity**. Serving an order costs
  3¢ per unit, so profit on a won order is `(bid − 3) × units` cents.
- Bids are sealed and simultaneous. A bid is valid only when it is an
  integer number of cents, **above the 3¢ cost**, **at or below the cap**,
  and the bot still has capacity for the whole order. Passing is allowed.
- The **lowest valid bid wins** the order. Ties go to the fixed seat
  (seat 1 of that leg) — never to chance.
- After 30 orders the **same order sequence is replayed with seats
  swapped**, capacity resets, and profits carry over. The bot with the
  higher total profit over both legs wins the duel.

## The five views

- **Arena** — pick two bots and a seed, run the duel, then step through it
  round by round (or skip to the end). Profit, remaining capacity and the
  full round table update as rounds are revealed.
- **Replay** — walk the current duel forwards and backwards with the seed
  and log hash always visible, play it automatically, or press
  *Verify determinism* to re-run the seed and confirm the identical log.
- **Leaderboard** — a round-robin over all bots and several seeds.
  Win = 3 points, draw = 1 point, total profit breaks points ties.
- **Version Comparison** — A/B two bots head-to-head over many seeds and
  compare win rate and average profit, so a strategy change is judged on
  evidence rather than one lucky duel.
- **Developer** — the bot API, plus export/import of the duel log as JSON.

## The bots

Five deterministic strategies ship in the arena:

| Bot | Strategy |
| --- | --- |
| SteadyEddie | Bids a fixed share of the cap, every time |
| Blitz | Bids just above cost and wins on volume |
| Quartermaster | Prices capacity dearly as it runs scarce |
| DiceRoller | Seeded random bid somewhere under the cap |
| Chameleon | Undercuts whatever beat it last round, nudges up after a win |

## Bot API

A bot is a plain object with a `name`, a one-line `desc`, and a `bid(ctx)`
function. Return an integer price in cents per unit, or `null` to pass:

```js
const MyBot = {
  name: "MyBot",
  desc: "One line about the strategy",
  bid(ctx) {
    // ctx.order   { units: 1..5, cap: 8..28 }   this order
    // ctx.round   0..29 within the leg
    // ctx.leg     1 or 2 (seats swap in leg 2)
    // ctx.seat    1 or 2 in this leg; seat 1 wins ties
    // ctx.myCap   your remaining capacity this leg
    // ctx.oppCap  opponent remaining capacity this leg
    // ctx.myProfit / ctx.oppProfit   totals so far, in cents
    // ctx.history rounds already played in this duel
    // ctx.rng()   seeded random in [0, 1)
    if (ctx.myCap < ctx.order.units) return null; // cannot serve it
    return Math.max(4, Math.round(ctx.order.cap * 0.6));
  }
};
```

Invalid bids (non-integer, at or below cost, above the cap, or beyond your
remaining capacity) are treated as a pass, so a buggy bot loses orders
instead of crashing the duel.

### Adding your own bot

1. Define the bot object next to the built-in bots in `game/index.html`.
2. Add it to the `BOTS` array.
3. Reload the page — it appears in every picker and in the leaderboard.

Keep bots deterministic: use `ctx.rng()` for any randomness, never
`Math.random` or the clock. That is what makes replays exact.

## Replay and determinism

The order sequence and every bot's randomness derive from the duel seed
through a seeded PRNG (mulberry32); the core engine uses no DOM, no clock
and no unseeded randomness. The same seed with the same two bots therefore
produces a byte-identical 60-round log on any machine.

Each log carries a short hash computed over the seed, the bot names and
every round. Export a log from the Developer view and import it anywhere:
the hash is recomputed on import and the log is rejected if it was altered.

## License

MIT — see `LICENSE`.

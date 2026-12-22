# BOTARENA

[![make.fun](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
![rank](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/aguai777/botarena/rank.svg)
![reward](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/aguai777/botarena/reward.svg)

Bounty: https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b

Two bots. Thirty delivery orders. One sealed-bid auction, played twice with
the seats swapped so nobody keeps the tie-break. Total profit decides.

BOTARENA is a single-file, fully offline browser game: no build step, no
dependencies, no network. Everything — engine, five bots, five views — lives
in `game/index.html`.

## Open it

Open `game/index.html` in any desktop browser. That's it. The Arena loads
with the default match (Blitz vs Quartermaster, seed `20261222`) already run
to completion.

## How a match works

- A match is **two legs of 30 orders**. Both legs use the exact same order
  sequence, generated from the match seed.
- Each order is **1–5 units** with a price cap of **8–28¢ per unit**.
- Each bot starts every leg with **24 units of capacity** and a unit cost of
  **3¢**.
- Every round, both bots submit a **sealed bid** (integer cents per unit) or
  pass. A bid only counts if it is above cost, at or under the cap, and the
  bot still has capacity for the whole order.
- The **lowest valid bid wins** the order. Ties go to the fixed seat
  (Seat A) — which is why leg two swaps the seats: each bot gets the
  tie-break for one leg.
- The winner earns **profit = (bid − 3¢) × units** and spends that many units
  of capacity. Capacity resets for leg two; profit carries over.
- After 60 rounds, the higher total profit wins. Equal profit is a draw.

The tension: demand averages ~90 units per leg against 48 units of combined
capacity, so capacity is scarce. Bid too low and you fill your hold with
penny margins; bid too high and the other bot takes everything.

## The five views

- **Arena** — pick two bots and a seed, then **Run** (animated), **Step**
  (one round at a time; Space works too), or **Skip** (straight to the
  result). Profit and capacity bars track both bots, the table shows every
  round, and a banner calls the winner. Loads auto-run to completion.
- **Replay** — rebuild any match from its seed, verify it by its short log
  hash, and step through all 60 rounds with Prev/Next, the slider, or the
  arrow keys. Parks at round 15/60 by default.
- **Leaderboard** — round robin: every pair plays 6 seeded matches
  (base seed 1000). Win = 3 points, draw = 1. Computed on load.
- **Version Comparison** — SteadyEddie (v1) vs Chameleon (v2) over 60 seeded
  matches (base seed 7000): win rates and average profit, computed on load.
- **Developer** — the `window.BotArena` API, plus match-log JSON
  export/import. Import re-runs the match from its bots and seed and checks
  the hash before loading it.

## The bots

| Bot | Style |
| --- | --- |
| **SteadyEddie** | v1 baseline. One steady price, nudged up as capacity shrinks, eased late when the hold is still empty. Takes the full cap when the opponent can't bid. |
| **Blitz** | Grabs volume early at 6–7¢, then defends its last slots and passes on cheap orders once nearly full. |
| **Quartermaster** | Capacity accountant. Prices scarcity against rounds remaining, skips low-cap filler early, extracts the cap from a stranded opponent. |
| **DiceRoller** | Seeded chaos: random 4–12¢ bids and the occasional nap. Same seed, same rolls, every time. |
| **Chameleon** | v2 adaptive. Undercuts the price that last beat it, probes a cent higher after its own wins, guards a shrinking hold, refuses penny margins early. |

## Determinism

The core is fully deterministic. All randomness comes from **mulberry32**
streams seeded by the match seed (orders) and by seed + bot name + leg +
seat (each bot's private stream). There is no wall clock and no unseeded
randomness anywhere in the engine, so the same two bots and the same seed
always produce the identical 60-round log — and the identical short hash
(8 hex chars, FNV-1a over the log). If two hashes match, the matches match.

## Developer API

Everything is exposed on `window.BotArena`:

```js
BotArena.BOTS                  // ["SteadyEddie", "Blitz", "Quartermaster", "DiceRoller", "Chameleon"]
BotArena.runMatch(botA, botB, seed)
                               // -> { game, version, seed, bots, orders, rounds[60], legs[2],
                               //      totals: [{bot, profit, wins, unitsWon}], winner, hash }
BotArena.generateOrders(seed)  // -> [{units, cap} x 30]
BotArena.validateBid(bid, order, capacityLeft)
                               // -> true/false (null = pass, always valid)
BotArena.leaderboard()         // round robin, base seed 1000, 6 seeds per pair
BotArena.compare()             // SteadyEddie vs Chameleon, 60 seeds, base seed 7000
BotArena.mulberry32(seed)      // seeded RNG returning [0, 1)
BotArena.hashLog(log)          // short 8-hex hash of a match log
```

### Adding a bot

Register one entry in the `BOTS` table in `game/index.html` with a `tag`
line and a `bid(ctx)` function returning an integer cent bid or `null` to
pass. `ctx` provides the order, round, leg, seat, both capacities, both
profits, this leg's past rounds (bids by seat), and a seeded `rng`. The
engine validates every bid, so an illegal price simply doesn't count — but
a well-behaved bot clamps itself with the `legalBid` helper. New bots join
the Arena pickers and the Leaderboard automatically.

## Repository layout

```
game/index.html          the whole game (offline, no external resources)
screenshots/             4 PNG renders (01-arena is the cover)
main.ts                  entry builder (Node 22): copies game/ + screenshots/
                         to $MAKEFUN_OUTPUT_DIR (else /output) and writes
                         dossier.json via the vendored buildDossier
vendor/makefun-game.ts   make.fun's dossier library, vendored as provided
```

Build the entry with `node main.ts` (set `MAKEFUN_OUTPUT_DIR` to choose the
output directory). Caps enforced by the builder: dossier text 163840 bytes,
at most 4 screenshots of 262144 bytes each, at most 993 game entries,
50331648 game bytes, 1000-byte game paths.

# BotArena — a replayable duel arena

Two bots sealed-bid on 30 delivery orders. Each order is 1–5 units with a
price cap of 8–28 cents; each bot starts with 24 capacity and pays a cost of
3 cents per unit it wins. A bid must beat the cost, stay at or under the cap,
and fit the bot's remaining capacity. The lowest valid bid wins the order
(ties go to the fixed seat), then the identical order sequence is replayed
with seats swapped. Higher total profit across both legs wins the duel.

Everything is deterministic: the same seed and the same bots always produce
the byte-identical match log, and the log's short hash is shown on the Replay
page so anyone can verify a replay.

## Open it

Open `game/index.html` in desktop Chrome. It is a single self-contained
file — no server, no network, no dependencies.

## The five views

- **Arena** — pick two bots and a seed, watch the duel play out round by
  round (or step / skip), with live profit and capacity.
- **Replay** — scrub the finished duel round by round; seed and log hash are
  displayed, and imported logs are hash-verified.
- **Leaderboard** — every built-in bot duels every other bot over several
  seeds; win = 3 points, draw = 1.
- **Version Comparison** — run two strategy versions over many seeds and
  compare win rates and average profit, so a tweak has to prove itself.
- **Developer** — the bot interface, how to add a bot, and match-log JSON
  export / download / import.

## Built-in bots

- **SteadyEddie** — conservative, bids ~80% of cap, passes thin margins.
- **Blitz** — aggressive, bids just above cost and wins volume.
- **Quartermaster** — capacity manager, prices scarce capacity dearly.
- **DiceRoller** — seeded-random bids, fully reproducible.
- **Chameleon** — adaptive, undercuts harder when behind on profit.

## Bot interface

A bot is a plain object with a `bid(state)` function returning an integer
price in cents per unit, or `null` to pass:

```js
const myBot = {
  name: "MyBot",
  style: "One-line description",
  bid(state) {
    // state.order      { units, cap }
    // state.round      0..29 within this leg
    // state.leg        1 or 2 (seats swap in leg 2)
    // state.myCapacity / state.oppCapacity
    // state.myProfit   / state.oppProfit  (cents)
    // state.history    past rounds of this leg
    // state.rng        seeded RNG () => [0,1) — use this,
    //                  never Math.random, or replays diverge
    if (state.myCapacity < state.order.units) return null;
    return Math.max(4, Math.round(state.order.cap * 0.6));
  }
};
```

## Adding a bot

Add the object to the `BOTS` array in `game/index.html` and reload. It
immediately appears in the Arena, the Leaderboard round-robin and Version
Comparison. Keep it deterministic (only `state.rng` for randomness) or its
replays will not verify.

## Match logs

On the Developer page you can export the current duel as JSON, download it,
or import a log someone shared and replay it exactly. Import recomputes the
log hash and warns if the log was edited after the duel.

## License

MIT — see `LICENSE`.

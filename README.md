# 🔥 EMBERDECK — a roguelike deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/zero6557-prog/roguelike-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/zero6557-prog/roguelike-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

Climb the Ember Spire. Burn the Cinder Court. One deck, one lantern, thirteen floors.

EMBERDECK is a complete, original roguelike deckbuilder that runs offline in a
desktop browser from static files — no libraries, no network, no build step.

## The game

- **Branching map** — 12 floors of ⚔ fights, ☠ elites, 🏕 rest sites, 🛒 shops,
  ❓ mystery events and 💎 treasure, ending at 👑 **The Cinder Sovereign**,
  a boss that enrages twice and summons help.
- **Card combat** — 3 Energy, draw 5, draw/discard/exhaust piles, Block that
  resets each turn, and **telegraphed enemy intents** so every hit is a
  decision, not a surprise.
- **40 cards** built around **Burn stacks**: apply them, double them, feast on
  them, or Detonate them. Plus Block-as-damage, draw/discard engines, powers,
  status cards (Soot) and curses that clog your deck. Every card upgrades.
- **15 enemies** with distinct intent patterns — multi-hits, buffs, debuffs,
  Soot, summons — and 3 elites that drop relics.
- **14 relics, 5 potions, gold, shops** (buy cards/relics/potions, remove
  cards), rest sites (heal or smith), and 6 gamble-y mystery events.
- **Seeded runs** — share a seed word and replay the same climb; three
  difficulties (Ember / Flame / Inferno) with score multipliers; save &
  continue between floors; full run stats and score at the end.
- **Feel** — fanned hand with hover lift, damage numbers, burn ticks, enemy
  art drawn in SVG, synthesized sound effects, keyboard (1–9, Enter, Esc, D)
  and mouse everywhere.

## Play it

```sh
node serve.ts        # then open http://localhost:8080
```

Or serve `game/` with any static file server and open `game/index.html`.

## Balance, proven by autopilot

`game/src/autopilot.js` is a greedy climber that plays whole runs headlessly
against the same engine the browser uses — no soft-locks, and real numbers:

```sh
node tools/autopilot.mjs 300
# ember    win 35%  avg floor 11.7  avg score 2106  (300 runs)
# flame    win 26%  avg floor 11.4  avg score 2921  (300 runs)
# inferno  win  9%  avg floor  9.9  avg score 3300  (300 runs)
```

A human who plans around intents beats the greedy bot comfortably.

## Layout

- `game/index.html` + `game/src/` — the game, one job per file:
  `rng.js` (seeded randomness), `cards.js` (the 40-card pool),
  `enemies.js` (creatures + intents), `relics.js`, `mapgen.js`
  (branching climb), `combat.js` (pure combat engine), `run.js`
  (rewards/shops/events), `autopilot.js`, `render.js` (every screen),
  `audio.js` (synthesized SFX), `main.js` (input + flow), `style.css`.
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`.
- `screenshots/` — real renders of the game (combat, map, elite reward, boss).
- `shots.json` — the deterministic screenshot setups (`?shot=combat` etc.).

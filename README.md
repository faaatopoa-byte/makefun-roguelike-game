[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/faaatopoa-byte/makefun-roguelike-game/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/faaatopoa-byte/makefun-roguelike-game/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

# Emberdeck Ascent

A complete roguelike deckbuilder in the browser: climb a 15-floor branching
map, fight turn-based card battles against enemies whose intents are shown
before they act, draft cards after every victory, collect relics and potions,
and slay the Ashwyrm at the summit. Death ends the run — a new seed builds a
new mountain.

Everything is drawn with canvas code: no image assets, no fonts to download,
no network calls in `game/`. Sounds are synthesized with WebAudio.

## The systems

- **Branching map** — 15 rows of Fight / Elite / Event / Shop / Rest /
  Treasure nodes ending in the boss; only linked rooms are reachable, and
  your HP, gold, deck and relics are always on screen.
- **Card combat** — draw 5, spend 3 Energy, read enemy intent bubbles
  (sword = damage x hits, shield, buff, curse, charge, summon), stack Block,
  Strength, Weak, Vulnerable and Poison. Damage numbers, hit flash, battle
  log, draw/discard/exhaust counters.
- **30 cards** — attacks, skills and powers with combos: multi-hit, AoE,
  draw, energy gain, exhaust, retain, poison scaling, strength scaling.
  Upgraded versions gain bigger numbers.
- **7 enemies** — 4 regulars, 2 elites (Bramble Knight, Mirror Hag) and the
  boss Ashwyrm, each with its own intent cycle.
- **14 relics, 4 potions** — passive perks with real effects (extra energy,
  starting block, poison aura, revive, shop discount…) from elites,
  treasure, shops and events.
- **Events, shops, rest sites** — gamble with the Dice Imp, buy cards /
  relics / potions, purge a card, heal or upgrade at the coals.
- **Run summary** — win and death screens report floors, kills, cards
  played, gold and time.

## Controls

- Mouse: click cards, enemies, map rooms, shop items and buttons.
  Targeted cards arm on first click, then click the enemy.
- Keys `1`–`5`: play hand cards. `Space` / `E`: end turn.
- `M`: mute. `R`: new run. `Esc`: cancel targeting / close deck view.
- Click the DECK counter any time to inspect your deck.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
node playtest.mjs      # headless bot: fights + full runs, all checks
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build the dossier
```

Add `?seed=123` to replay a specific mountain, or `?shot=combat|map|reward|boss`
for the screenshot states in `screenshots/`.

## Layout

- `game/src/cards.js`, `enemies.js`, `relics.js`, `map.js` — content data
- `game/src/run.js` — pure run/combat rules (no DOM; the playtest imports it)
- `game/src/render.js`, `panels.js`, `icons.js`, `draw.js` — canvas drawing
- `game/src/input.js`, `audio.js`, `shots.js`, `main.js` — controls and boot
- `main.ts`, `serve.ts`, `shots.json`, `playtest.mjs` — entry tooling

Built for the make.fun bounty:
https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600

# cinderhand-roguelike

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/hayes-hue/cinderhand-roguelike/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/hayes-hue/cinderhand-roguelike/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Cinderhand** — a roguelike deckbuilder. Nine rooms of ash between you
and the Ashen King: fight with a hand of cards and 3 Energy a turn,
read every enemy's intent before you commit, draft a stronger deck
after each battle, and choose your path room by room. Built for
make.fun's "Make the best roguelike deckbuilder game" bounty ($100,
50 places, AI judges compare games pairwise by screenshots and a
source outline).

## The game

You are the Cinderhand, last lantern-bearer of a burnt kingdom, climbing
through nine rooms to dethrone the Ashen King. Every run is a different
climb: a new branching room map, new fights, new drafts.

- **Card combat with readable intent:** draw 5, spend 3 Energy, end
  your turn — then each enemy does exactly what its intent bubble
  promised: Attack 12, Defend, buff, hex, drain. Block the big hits,
  race the buffs, kill the hexer first. 30 cards across starter /
  common / uncommon / rare, every one upgradeable at a campfire;
  Vulnerable (+50% taken), Weak (−25% dealt), Poison, Strength,
  Thorns, Block, Exhaust, multi-hit and area attacks all interact.
- **A deck you build as you climb:** draft 1 of 3 cards after every
  battle (or skip to stay lean), buy cards and card removal at the Ash
  Merchant, upgrade at campfires, gamble at mystery events. The deck
  viewer and room map are one click away at all times.
- **Rooms with choices:** battles, elites (relic drops), campfires
  (heal or smith), shops, treasure, four mystery events with real
  trade-offs, and the Ashen King in room 9 with a six-move pattern
  ending in a 20-damage decree turn you must block or out-race.
- **Relics and potions:** 10 relics that bend the rules (extra Energy,
  starting Block/Strength/Thorns, gold and healing engines) and a
  3-potion belt you can use any time in combat.
- Everything is drawn in code — hero, eleven enemies, card art, the
  ash-dune backdrop, drifting embers — as inline SVG and canvas.
  Sounds are tiny WebAudio tones. No images, no libraries, no network
  requests.

## Controls

- **Play a card:** click it (targeted cards then ask for an enemy), or
  press `1`–`9`
- **End turn:** the End Turn button, `Space` or `Enter`
- **Potions:** click one in the top bar · **Deck / Map:** top-right
  buttons · **Sound:** `M`

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Plain static files (`game/index.html` + `game/styles.css` + ES modules
under `game/src/`), playable offline in any desktop browser. No build
step, no dependencies. Add `?seed=7` for a different climb.

## Screenshots

Deterministic scenes via `?shot=` (with `&seed=1`), each a real game
state:

| File | Scene |
| --- | --- |
| `screenshots/1-combat.jpg` | Turn 3 vs Slag Knight + Ember Witch: hand, Energy, intents, statuses |
| `screenshots/2-map.jpg` | The room map mid-climb: walked path, glowing next rooms, deck list |
| `screenshots/3-reward.jpg` | After an elite: gold, a relic, a potion, draft 1 of 3 rare cards |
| `screenshots/4-boss.jpg` | The Ashen King winds up for 20: upgraded rares, five relics, low HP |

## Entry

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to `/output` and writes `/output/dossier.json` via the
vendored make.fun library (`vendor/makefun-game.ts`, unchanged):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=an8nvd7p&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>

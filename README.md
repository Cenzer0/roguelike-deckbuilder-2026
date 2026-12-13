# Lanternfall

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Cenzer0/roguelike-deckbuilder-2026/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Cenzer0/roguelike-deckbuilder-2026/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Salt, glass & flame.** A complete roguelike deckbuilder in the browser: you are Wren,
keeper of the last lit lantern, climbing a drowned lighthouse whose ten flooded floors
reshuffle every run. Draft a deck of ember and tide, read each enemy's intent before it
strikes, choose your road on the branching tower map, and ring the last bell — or go dark
in the final room, where the Drowned Bellkeeper waits.

![Lanternfall combat](screenshots/1-cover.jpg)

## The run

- **A branching map of rooms** — battles, elites, shops and rests across floors 1–9,
  with the boss room on floor 10 ending every run, one way or the other.
- **Turn-based card combat** — draw 5, spend 3 Energy, watch enemy **intents**
  (attack, block, buff, debuff) and plan around the big numbers.
- **32 original cards** — attacks, guards, skills and powers that combo:
  *Soaked* enemies take 50% more attack damage, *Dimmed* enemies hit softer,
  *Burning* ticks each turn, *Might* makes every hit heavier.
- **Draft after every victory** — pick 1 of 3 cards or skip to keep the deck lean.
- **Elites guard 12 relics**; shops sell cards, relics, healing and forgetting;
  rests heal 30% or upgrade a card forever.
- **9 original creatures** — Cinder Crabs, Gloom Gulls, Lantern Moths, the Crown of
  Barnacles, and a boss that calls moths to its side when bloodied.
- **Synthesized sound** — Web Audio bells, surf and ember-crackle; no audio files.
- **Seeded runs** — `?seed=anything` rebuilds the same tower; share a seed, share a run.

## How to play

Serve the folder and open the game (no build step, no network, no dependencies):

```sh
node serve.ts        # then open http://localhost:8080
```

Or open `game/index.html` through any static file server.

| Input | Action |
|---|---|
| Click a card | Play it (attacks ask for a target when several enemies stand) |
| `1`–`9` | Play the card in that hand slot |
| `←` / `→` + `Enter` | Aim a selected attack, then confirm |
| `E` or `Space` | End turn |
| `D` / `M` / `H` / `N` | Deck viewer / tower map / help / sound |
| `Esc` | Cancel targeting, close panels |

## Structure

Plain static files under `game/` — ES modules, one job each, zero libraries:

- `game/src/data.js` — every card, enemy and relic; card text is generated from its effects
- `game/src/engine.js` — run state, map generation, combat, draft, shop, rest
- `game/src/render.js` — every screen as DOM over the painted backdrop
- `game/src/art.js` — original inline-SVG keeper, creatures, icons and backdrop
- `game/src/audio.js` — Web Audio synthesis: sfx plus a sea-pad ambience
- `game/src/rng.js` — seeded mulberry32 randomness
- `game/src/main.js` — input, stage scaling, `?shot=` screenshot staging

`main.ts` hands the game in: it copies `game/` and `screenshots/` to `/output` and
writes the dossier with the vendored make.fun library.

## License

MIT — see [LICENSE](LICENSE).

---

Built for the [best roguelike deckbuilder game bounty](https://make.fun/competitions/best-roguelike-deckbuilder-game-20261212-1600?ref=7gqwf76w) on make.fun.
<sub>Entered on [make.fun](https://make.fun/?ref=7gqwf76w&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>

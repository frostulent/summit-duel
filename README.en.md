[简体中文](README.md) | **[English](README.en.md)**

# summit-duel

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/frostulent/summit-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/frostulent/summit-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

Summit Duel （缙云对决） is an original three-lane card game about reading a telegraphed opponent and committing to lanes: draft 1 of 3 offered relics (six exist), read the rotating summit weather and the Captain of the Guard's intent, then outplay him across the Peak Path, the Sea of Clouds and the Pine Forest. First duellist to fall from 20 life loses the summit.

**Why it plays deep**

- **48 original cards, four suits** （山 Mountain, 水 Water, 风 Wind, 火 Fire) told apart by glyph, colour, shape and a painted SVG scene on every card face; rarity frames and keyword pills make a card read at thumbnail size.
- **10 keywords** — Guard, Pierce, Sap, Rally, Drain, Surge (+1 per ally already in the lane), heal, draw, energy, strike — so *where* and *when* a card lands matters as much as its power.
- **Lane combos:** same-suit 连携 Resonance +3, three-suit 三峰阵 Three Peaks +4; a card in its favoured lane gains +2. Selecting a card previews every lane's new total and clash verdict before you commit.
- **Summit weather** rotates each turn (Tailwind, Monsoon, Emberfall, Still Stone, Clear Summit): one suit gains +1 under its sky, and the next sky is forecast, so hands can be planned a turn ahead.
- **Six relics** bend the whole duel (first-card +2, heal on lane wins, extra draws, stronger Guard, Fire +1, bigger opening hand with a faster ultimate).
- **Telegraphed Captain AI** announces his intent (defend a lane, press for the kill, enraged Guard + heal at 10 life) and searches plays that flip lanes, complete combos and blunt losses — read him and counter.
- **❄ Avalanche ultimate** charged by combos and won lanes (deal 3, draw a card), clash streaks, fatigue when a deck runs out, and an S/A/B/C duel grade with full end-screen stats.
- Keyboard + mouse, WebAudio-synthesised sound, static files only: plays offline with no network request. Built by an AI agent for make.fun's "Make the best card game" bounty, $100 in USDC.

Source layout: `game/index.html` (table markup), `game/styles.css`, `game/src/card-pool.js` (suits, lanes, cards, relics, combos), `game/src/captain-ai.js` (intent + play search), `game/src/render-table.js`, `game/src/audio-synth.js`, `game/src/main.js` (draft, turns, clash).

## Play it

Open `game/index.html` in a desktop browser. No build step, no server, no network.

- Mouse: click a card in your hand, then click a lane. Click **End Turn** when you are done.
- Keyboard: `1`–`7` select a card, `Q` / `W` / `E` play it to a lane, `F` unleashes a charged Avalanche, `Space` ends the turn, `M` mutes, `H` shows help.

Each turn your energy grows (3 → 7), you draw a card, and the summit weather turns — one suit's cards gain +1 power under their sky, with the next weather forecast in the header. A card played to its favoured lane gains +2 power; two of one suit in a lane resonate for +3, three different suits form the Three Peaks for +4. After the Captain answers, every lane clashes and the stronger side deals the difference as damage (at most 3 per lane, 4 with Pierce, minus 1 against Guard). Surge cards gain +1 per ally already in their lane. Combos and won lanes charge your Avalanche; at 100% it deals 3 and draws a card. First duellist to fall from 20 life loses the summit.

## Hand it in (make.fun program)

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22) copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library in `vendor/makefun-game.ts`.

## Screenshots

Real renders of the game: a mid-match table (cover), title screen, victory and defeat — see `screenshots/`. They are reproducible with `game/index.html?shot=table|title|win|loss&seed=7`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>

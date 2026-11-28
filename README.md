# turkey-run-game-01

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/yangyunkun318/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/yangyunkun318/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Gobble Dash** — a turkey escapes becoming Thanksgiving dinner. The farmer is right behind it with a pitchfork, the oven is hot, and the carving knives are falling. Run from the farmyard through the cornfield to the forest gate, 1500 metres away.

## How it plays

- The turkey runs on its own. You steer it: **← → or A D** to move, **Space / ↑ / W or click** to jump, **↓ or S** to duck, **P** to pause.
- **Jump** the fences, hay bales and the brick oven (mind the fire on top). **Duck** under the low branches. **Jump** the carving knives that drop out of the sky and stick in the ground — they stay dangerous once they land.
- **Grab corn** (+10) and **pumpkins** (+25) on the way. Every hit costs a life and lets the farmer close in; three hits and you are **caught for dinner**. Reach the forest gate at 1500 m and you **escape**.
- Three stages that grow harder: Farmyard, Cornfield, Kitchen Road. The HUD shows score, distance, lives and the stage; the best score is kept in the browser.

## Run it

Serve `game/` locally and open it in a browser (no build step, no network):

```sh
node serve.ts
# then open http://localhost:8080
```

The entry point is `main.ts` (Node 22): it copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json`.

## Screenshots

`1-start.jpg` title screen, `2-play.jpg` mid-run, `3-chase.jpg` a later run at 331 m, `4-end.jpg` the caught screen — all real renders of this game's own code in headless Chromium, staged with `?shot=` and a fixed seed.

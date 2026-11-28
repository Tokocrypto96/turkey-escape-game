[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Tokocrypto96/turkey-escape-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Tokocrypto96/turkey-escape-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

# Gobble Dash — The Great Turkey Escape

Thanksgiving is coming, and you are dinner — unless you run. **Gobble Dash** is a
turkey escape game entered in the [Make the best turkey escape game bounty](https://make.fun/bounty/turkey-run-game-01)
on [make.fun](https://make.fun/bounty/turkey-run-game-01): $250 across the top 20 entries, deadline 29 Nov 2026 09:00 WIB.

## The game

You are a turkey sprinting for your life across the farm. The farmer is right
behind you, the oven is hot, and the carving knife is swinging. Run the
farmyard, slip through the barn, and burst out of the kitchen — reach 1,300 m
and you vanish into the autumn woods a free bird.

- **A farmer who hunts you** — he chases, spots you and speeds up, searches
  the hay when you hide, and trips over fences and ovens just like you do.
- **Hide, dash, jump** — hold ↓ to hide in a hay bale while he searches, SHIFT
  to dash out of a tight spot, SPACE to jump fences, ovens, pumpkins and the
  swinging carving knives.
- **Three stages that get harder** — the farmyard, the barn, then the kitchen,
  with faster spawns, hungrier knives and a farmer who closes in quicker.
  Each stage throws its own mix at you: fences and corn on the farmyard,
  swinging knives in the barn, hot ovens and fast knives in the kitchen.
- **Score, distance, lives** — corn and golden corn for points, near misses
  for bonuses, 3 hearts, a farmer-distance meter, and a best score that sticks.
  Grab corn in a row without getting hit and every 5th one pays a combo bonus.
- **Feel that answers at once** — a jump pressed just before landing still
  fires, near misses flash, shake and whoosh, dashes leave speed lines, and
  autumn leaves tumble past as you run.
- **Full game flow** — title screen, pause, caught and escaped end screens
  with run stats and instant restart. Synthesized sound (Web Audio, no files):
  gobbles, alarms, a bass groove and a victory jingle. M to mute.

## Play it

No build step, no network: every file the game loads lives under `game/`.

```sh
node serve.ts            # serves game/ at http://localhost:8080
```

Open it in desktop Chrome and play with keyboard and mouse:

| Key | Action |
| --- | ------ |
| ← → | Move |
| SPACE / ↑ | Jump |
| SHIFT | Dash |
| ↓ / S | Hide in a hay bale |
| P | Pause |
| R | Run again |
| M | Mute |

Screenshots are real renders of the game, staged deterministically with
`?shot=start|play|kitchen|end&seed=1` (see `shots.json`).

## Hand in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
into `/output` — or `MAKEFUN_OUTPUT_DIR` outside the grader — and writes
`/output/dossier.json` with the vendored make.fun library in
`vendor/makefun-game.ts`.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — the page; `game/src/style.css` — page chrome
- `game/src/config.js` — all tuning numbers in one place
- `game/src/world.js` — the rules: turkey, farmer AI, obstacles, stages
- `game/src/render.js` — every pixel, drawn with plain canvas shapes
- `game/src/input.js` — keyboard + mouse
- `game/src/audio.js` — synthesized sound, no audio files
- `game/src/shots.js` — deterministic screenshot scenes + autopilot
- `game/src/main.js` — the frame loop and screens
- `main.ts` — the hand-in program; `serve.ts` — local dev server

## License

MIT — see [LICENSE](LICENSE).

# spot-the-difference-game

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/atu098/spot-the-difference-game/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/atu098/spot-the-difference-game/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Twin Lanterns** — an original spot-the-difference game. Five hand-drawn picture
pairs (Harbor Morning, Autumn Market, Moon Garden, Snow Village, Desert Oasis),
each painted in code on canvas: the altered twin repaints the same scene with a
handful of named changes switched on, so everything else is pixel-identical.

## How to play

- Click a difference on **either** picture. Found spots get a gold ring and a tick
  on both panels; the header always shows how many remain.
- Wrong clicks cost 5 seconds and 25 points. Quick finds build a combo multiplier
  (up to ×5); finishing early earns a time bonus.
- **H** spends one of 3 hints: a pulsing lantern ring glows near an unfound
  difference. **P** pauses, **R** restarts, **M** mutes.
- Keyboard-only play works too: arrows/WASD move a magnifier, Tab flips it to the
  other picture, Enter marks the spot. Hovering shows a mirrored ghost ring on the
  twin so your eyes can compare the same place.
- Each level ends with a star rating and settlement card; time out and the missed
  differences are revealed as dashed rings. Best score is kept locally.

Difficulty climbs from 7 differences in the harbor to 9 in the oasis, with longer
clocks to match. Sounds are synthesized with WebAudio — no audio files.

## Run it

Static files, no build step, no network. Serve the folder and open the game:

```sh
node serve.ts        # then open http://localhost:8080
```

Or hand the entry in the make.fun way (copies `game/` and `screenshots/` to the
output directory and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — page, HUD and settlement overlay
- `game/src/scenes.js` — the five painted scenes and their difference lists
- `game/src/main.js` — game flow: timer, scoring, hints, markers, input
- `game/src/audio.js` — synthesized chimes
- `game/src/style.css` — the gallery frame
- `screenshots/` — real renders of the game (poses via `?shot=` in `shots.json`)
- `main.ts`, `vendor/makefun-game.ts` — dossier hand-in, from the competition kit

MIT licensed; see `LICENSE`.

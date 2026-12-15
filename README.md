# twinlight-harbor

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Mishter-J/twinlight-harbor/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Mishter-J/twinlight-harbor/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Twinlight Harbor — a spot-the-difference hunt across six hand-drawn scenes: a harbor at dawn and dusk, a garden market before and after rain, and an observatory under the comet. Each scene is painted twice on canvas; the twin hides 7 to 12 small changes (a flag, a gull, a lantern, an owl). Click either picture to mark a find, beat the timer, spend points on a pulsing hint when stuck, and mind the 5-second penalty for a wrong click. Keyboard hunters get a movable crosshair; finds ring, sparkle and chime.

## Run it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

To produce the hand-in output (game, screenshots, dossier.json):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>

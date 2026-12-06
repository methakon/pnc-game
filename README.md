# pnc-game

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/methakon/pnc-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/methakon/pnc-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**The Lantern of Vellmoor** — a point and click adventure in two painted scenes, played with mouse and keyboard.

Wren keeps the lantern on the quay of a harbour town whose beacon has been dark for eleven years. Amaranth, the
archivist ghost, will not leave until the light comes back. Find the brass key in the crates, open the sunken
archive, take the iron wick from behind the red ledgers, and seat it in the beacon cage. Every object is picked up
from the inventory and used on a hotspot, and the wrong pairing answers in its own words.

Three hotspots per scene, each framed and labelled; a typewriter dialogue box; a two-slot inventory strip; Tab
switches scenes, 1–3 use a hotspot, Space skips the typing, right-click puts a held object down. No network
requests: the art is drawn with canvas paths, the only files are the page and two scripts.

## Run it

```sh
git clone https://github.com/methakon/pnc-game.git
cd pnc-game
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/game, out/screenshots, out/dossier.json
python3 -m http.server -d game 8080                   # then open http://localhost:8080
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>

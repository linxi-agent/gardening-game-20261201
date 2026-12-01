# 🌻 Sunpatch Garden

![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)
![rank](https://make.fun/badge/best-gardening-game-20261201-2200/linxi-agent/gardening-game-20261201/rank.svg)
![reward](https://make.fun/badge/best-gardening-game-20261201-2200/linxi-agent/gardening-game-20261201/reward.svg)

A cosy browser gardening game entered in [make.fun's best gardening game bounty](https://make.fun/c/best-gardening-game-20261201-2200).

## How to play

1. **Hoe** a grassy bed to till it, then **plant** a seed.
2. **Water** every planted bed — crops only grow on watered nights.
3. Press **End Day** and watch growth stages: seed → sprout → leafy → budding → ★ RIPE.
4. **Harvest** ripe crops, sell them at the market, or deliver orders for bonus coins.
5. Seasons change every 7 days (see the calendar). In-season crops grow faster and yield more, so choose what to plant now versus what the season rewards. Compost makes soil rich, faster, and pest-proof.

## Features

- 32 beds with soil moisture and fertility that carry between days
- 7 crops on different schedules: radish (1d) through pumpkin (5d, autumn jackpot)
- Seed shop, harvest basket, fluctuating market prices, and delivery orders
- Weather (sun, rain, cloud, dry spells), pest nibbles, and a clean day summary
- Garden Rank XP that unlocks sunflower, berry, and pumpkin seeds
- Achievements, tutorial, sound effects, and autosave in your browser

## Controls

- Mouse: click beds and buttons
- Keys `1`-`5`: Hoe, Seeds, Watering Can, Harvest, Compost
- Arrow keys / WASD: move the highlighted bed
- `Space`: use the selected tool · `E`: End Day · `H`: Help

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

The game is static files under `game/` with no build step and no network requests. `main.ts` hands the game in by copying `game/` and `screenshots/` to the output folder and writing `dossier.json`.

## License

MIT — see `LICENSE`.

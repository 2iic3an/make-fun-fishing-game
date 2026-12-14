# GLOAMWATER — A Lantern Fishing Day

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/2iic3an/make-fun-fishing-game/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/2iic3an/make-fun-fishing-game/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A complete, original fishing game for the make.fun bounty
**"Make the best fishing game"** (closes 2026-12-14 12:00 UTC).

## The game

You fish one day from a lantern-lit pier as the light drains out of the sky:
golden afternoon → sunset → gloaming, when the pier lamps come on and the
rare things rise. The lake is shown in cross-section, so you watch your bait
sink, watch the fish circle it, and fight them in the open water.

**The loop:** cast → watch the bobber → strike on the bite → reel against
the tension → land, log, sell, upgrade → cast farther for bigger fish.

- **Cast:** hold mouse / `Space` / touch to charge the power meter, release
  to throw; `←` `→` aim the rod. Farther casts reach deeper, rarer water.
- **Bite:** nibbles dip the bobber and tease you — striking early scares the
  fish. On the **BITE!** signal you have under a second to strike.
- **Fight:** hold to reel, but the fish telegraphs and then **surges** —
  reeling through a surge spikes line tension toward a snap. Ease off, steer
  `←` `→` against the run, and wear it down before it reaches the deep.
- **Log & shop (`L`):** twelve original species from Ember Minnow to the
  Old King Salmon, each with rarity, best weight and count; sell the basket
  and buy Glow Shrimp / Moon Moth bait, Carbon / Lanternwood rods, and the
  big pier lantern that draws rare fish at dusk.
- **The day:** five minutes of light. When it ends, the basket sells itself
  and the day is graded — fish caught, species found, coins earned, biggest
  catch. `P` pause, `M` sound, `R` reel in, `Enter` start/continue.

Every fish, name, colour and sound is original: the art is painted in code
(sunset gradients, light rays, lantern glow, patterned fish), and the audio
is synthesized with WebAudio — cast whoosh, splashes, bite plucks, reel
clicks, catch arpeggios and a warm ambient pad. No assets, no network.

## Play it

No build step — pure static files, vanilla JS modules.

```sh
node serve.ts        # serves game/ on http://localhost:8080
# or: python3 -m http.server 8080 --directory game
```

Open `game/index.html` in desktop Chrome. Keyboard, mouse and touch all
play. Screenshots are reproducible real renders:
`?shot=fight|title|catch|log&seed=1` stages the fight, title, catch card
and log/shop from the game's own state.

## Layout

- `main.ts` — the make.fun entry program: copies `game/` + `screenshots/`
  to `/output` and writes `dossier.json` (verify locally:
  `MAKEFUN_OUTPUT_DIR=out node main.ts`).
- `vendor/makefun-game.ts` — make.fun kit library, unchanged.
- `game/` — the playable game (`index.html` + `src/*.js`: config, world
  rules, scene painting, UI, input, synthesized audio, screenshot staging).
- `screenshots/` — 4 real renders of the game's own code
  (fight / title / catch / log & shop).
- `shots.json` — how each screenshot is reproduced.

## License

MIT (see `LICENSE`). All art, names, sounds and code are original.

---

<sub>Entered on [make.fun](https://make.fun/?ref=9bwdhkc7&utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>

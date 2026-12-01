[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/dita-nih/arcade-game-lumen-harvest/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/dita-nih/arcade-game-lumen-harvest/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

# LUMEN HARVEST — Neon Arcade

**Harvest the light. Dodge the dark.**

A complete original arcade game that runs in a desktop browser from static
files — no downloads, no network, no libraries. Everything (art, sound,
world) is generated in code: canvas-drawn neon scenery, WebAudio-synthesised
effects, and a seeded RNG so staged scenes are reproducible.

## Run it

Requires **Node.js 22+** (Node 24 also works) and a desktop browser such as Chrome.

```bash
node main.ts serve
# open http://localhost:8080
```

Or open `game/index.html` directly. No install step: the game is plain
static files under `game/`.

## Build the entry

```bash
MAKEFUN_OUTPUT_DIR=out node main.ts
```

This validates the entry, copies `game/` and `screenshots/` into `out/`, and
writes a deterministic `manifest.json` plus `OUTLINE.md`.

## Controls

| Input | Action |
| --- | --- |
| **W A S D / Arrows** | Fly |
| **Mouse** | Aim |
| **Click / Space** | Fire pulse cannon |
| **P** | Pause |
| **H** | Help |
| **M** | Mute |

## Goal, enemies and failure

- **Goal:** harvest glowing orbs and clear wave after wave. Orbs are +25
  each; chaining pickups within 2.5 s raises the combo multiplier (up to
  ×5), and the combo multiplies every point you score.
- **Drifters** chase you (100 pts). **Spinners** orbit and fire slow plasma
  (150 pts). **Mines** drift and blink faster when you get close (75 pts).
- **Power-ups** drop from destroyed enemies: Shield (blocks one hit), Rapid
  (8 s fast fire), Life (rare, +1 life).
- **Waves:** clear every enemy to advance. Each wave is denser and faster;
  the wave-clear bonus is +200 × wave number.
- **Lose:** you have 3 lives. A hit costs one life (a shield absorbs it
  instead) and grants 2 s of invulnerability. At 0 lives the game-over
  screen shows your final score, the wave reached, orbs harvested and
  enemies destroyed.

## Files

| Path | Role |
| --- | --- |
| `game/index.html` | Page, HUD (score top, lives top-left, wave top-right), title / help / pause / game-over screens |
| `game/style.css` | All styling |
| `game/src/main.js` | Bootstrap, game loop, rendering, input, collisions, waves, scoring, `?shot=` staging |
| `game/src/world.js` | Seeded RNG, starfield, orbs, particles |
| `game/src/player.js` | Ship movement, aiming, firing, lives, shield |
| `game/src/enemies.js` | Drifter, spinner, mine behaviours |
| `game/src/items.js` | Power-up definitions, drop rolls, pickup effects |
| `game/src/ui.js` | HUD updates, toasts, overlays |
| `game/src/audio.js` | WebAudio synth sound effects |
| `main.ts` | Node 22 grader entrypoint, static server, deterministic manifest |
| `vendor/makefun-game.ts` | Official make.fun kit file, copied unchanged |
| `tools/test.mjs` | Headless checks (files, manifest, screenshots, live load) |
| `tools/shoot.mjs` | Retakes the four 1280×720 screenshots |
| `screenshots/` | Four real renders: action, wave 5, power-up, game over |
| `OUTLINE.md` | Outline of the game and source |

## Verify

```bash
node tools/shoot.mjs   # retakes screenshots/
node tools/test.mjs     # runs all checks (must pass 18/18)
MAKEFUN_OUTPUT_DIR=/tmp/arcade-out node main.ts
```

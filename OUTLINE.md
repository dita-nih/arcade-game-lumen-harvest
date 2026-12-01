# LUMEN HARVEST — Source Outline

A complete original arcade game for the make.fun bounty
`best-arcade-game-20261201-2000`. Plain HTML/CSS/JS, Canvas 2D, zero
libraries, zero external URLs, zero network requests at runtime. All art is
drawn with canvas primitives; all sounds are synthesised with WebAudio
oscillators. Enemy and orb layouts use a seeded RNG (mulberry32), so staged
screenshots are reproducible.

## How to play

- Fly with **WASD / arrow keys**. Aim with the **mouse**. Hold **click** or
  **Space** to fire your pulse cannon.
- Fly through glowing **orbs** to collect them (+25 each). Chain pickups
  within 2.5 seconds to raise the combo multiplier (up to ×5) — the combo
  multiplies every point you score.
- **Drifters** chase you (100 pts). **Spinners** orbit and fire slow plasma
  (150 pts). **Mines** drift and blink faster when you are near; touching one
  detonates it (75 pts).
- Destroyed enemies sometimes drop power-ups: **Shield** (blocks one hit),
  **Rapid** (8 s of fast fire), **Life** (rare, +1 life up to 5).
- Clear every enemy in a wave to advance; each wave is denser and faster.
  Wave-clear bonus is +200 × wave number.
- You have **3 lives**. A hit costs one life (shield absorbs it instead) and
  grants 2 s of invulnerability. At 0 lives the game ends and the game-over
  screen shows your final score, the wave reached, orbs harvested and enemies
  destroyed.
- **P** pause, **H** help, **M** mute. Title, help, pause and game-over
  screens are all in the game.

## Files

| Path | What it does |
| --- | --- |
| `game/index.html` | Page shell: canvas, HUD (score at top, lives in the top-left corner, wave number top-right, combo badge, orbs count), title / help / pause / game-over overlays, script tags in load order |
| `game/style.css` | Layout and styling for HUD, panels, overlays |
| `game/src/main.js` | Boot, fixed-clamp game loop, camera shake, full canvas rendering (starfield, nebula, arena, orbs, enemies, bullets, particles, ship), mouse/keyboard input, collisions, waves + spawn queue, scoring + combo, deterministic `?shot=` staging (action / wave / powerup / gameover, fixed seed 1337), `window.GAME` state + `#test-marker` readiness flag |
| `game/src/world.js` | Seeded RNG (mulberry32), starfield generation, orb spawning, particle bursts + stepping + drawing |
| `game/src/player.js` | Harvester ship: thrust movement with damping, arena bounds, mouse aiming, fire cooldown (rapid-fire mode), lives, shield, invulnerability blink, ship + shield rendering |
| `game/src/enemies.js` | Drifter (chases the player), spinner (orbits and fires plasma), mine (drifts, blinks faster near the player); movement, firing and per-kind rendering |
| `game/src/items.js` | Power-up definitions (shield / rapid / life), drop-rate roll, pickup effects, rendering |
| `game/src/ui.js` | HUD updates (score, lives icons, wave, combo badge, shield badge, orbs), toast messages, overlay show/hide, game-over summary |
| `game/src/audio.js` | WebAudio oscillator synth: shoot, orb pickup (pitch rises with combo), hit, explosion, hurt, power-up, wave start, game over; mute toggle; best-effort (never crashes the game) |
| `main.ts` | Node 22 grader entrypoint: validates game files + 4 screenshots + no external URLs, copies `game/` + `screenshots/` to `$MAKEFUN_OUTPUT_DIR`, writes deterministic `manifest.json` (sorted sha256 + byte sizes) and `OUTLINE.md`; also `serve` (default port 8080) and `build` |
| `vendor/makefun-game.ts` | Official make.fun kit file, copied unchanged (md5 verified) |
| `tools/test.mjs` | 18 headless checks (files, owner wallet, no URLs, grader exit 0, deterministic manifest, PNG size, live Chrome loads with zero console errors, action/wave/powerup/gameover DOM state) |
| `tools/shoot.mjs` | Serves the game and retakes the 4 screenshots with headless Chrome at 1280×720 |
| `screenshots/` | `01-action.png` (wave 2, score 1250, combo ×3, bullets in flight), `02-wave.png` (wave 5, 10 enemies, 2 lives), `03-powerup.png` (shield up, rapid fire, combo ×4, power-ups on field), `04-gameover.png` (game over, final score 12450, wave 6) |

## Design decisions

- **Original, not a clone:** the harvester/orb/combo loop is its own idea —
  no copied sprites, names, levels or mechanics from any commercial game.
  Every visual is drawn from primitives; every sound is synthesised.
- **Judge-visible HUD:** score sits at the top centre, lives in the
  top-left corner, wave number top-right, and the game-over screen shows the
  final score in large type — exactly what the brief asks the screenshots to
  show.
- **Offline by construction:** no `http` URLs anywhere in `game/`; the
  grader fails the entry if one appears.
- **Deterministic staging:** `?shot=` modes use a fixed seed and fixed
  positions, so screenshots are stable renders of the game's own code.
- **Arcade feel:** inertia thrust, screen shake on hits, particle bursts,
  blinking mines, rising pickup pitch with the combo, and a wave-clear bonus
  that rewards aggressive play.

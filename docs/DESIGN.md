# Flappy Iftah — game design

A personalized [Flappy Bird](https://en.wikipedia.org/wiki/Flappy_Bird) clone: tap to
keep a cartoon bird airborne and thread it through gaps in scrolling pipes. The bird
wears **Iftah's real face** (his sister-in-law's husband), composited onto a cartoon
bird body — the same "real face on a cartoon character" trick as Anna's ship in the
sibling space-shooter game.

## Platform

- HTML5 Canvas + TypeScript + Vite, no framework (matches `bak-man`, `gor-don`, `space-shooter`).
- Installable PWA (offline, add-to-home-screen), portrait, mobile-first.
- Fixed-timestep loop (1/60 s). All SFX are synthesized with the Web Audio API — no sound files.
- Logical playfield **288 units wide**; height adapts to the phone (`src/core/viewport.ts`).

## Controls

- **Tap / click anywhere** — flap (and advance Title → Ready → Play, or retry on Game Over).
- **Space / ↑** — flap (desktop).
- **Mute button** — top-right corner.

## Game flow (scenes — `src/game/scenes.ts`)

1. **Title** — logo, "tap to start", best score. (Shown once at boot.)
2. **Ready** — the bird bobs in place, "tap to flap". The first tap begins the run.
3. **Play** — gravity pulls the bird down; each tap is an upward impulse. Pipe pairs
   scroll in from the right with a fixed gap at a random height. Pass a pair to score.
   A spinning gold coin floats in each gap (random height) for a separate coin tally.
4. **Game Over** — the bird tumbles to the ground; a panel shows score, best, a
   "NEW" badge on a record, and an earned medal. Tap to retry (returns to Ready).

## Rules & tuning

- **Physics** (`src/game/bird.ts`): gravity `1150`, flap impulse `-355`, terminal fall `560`,
  bird fixed at x `84`, collision radius `15` (forgiving vs. the drawn body). The bird tilts
  up on a flap and pitches down as it falls. The ceiling clamps; the ground kills.
- **Pipes** (`src/game/pipes.ts`): width `56`, gap `162`, horizontal spacing `200`, scroll
  speed `118`. Gap centers are kept `64` units clear of ceiling and ground. Collision is
  circle-vs-rect against both halves.
- **Scoring** (`src/game/state.ts`): +1 per pipe pair cleared. Best score persists in
  `localStorage` (`flappy-iftah.high`).
- **Coins** (`src/game/coins.ts`): one gold coin spawns in each pipe gap at a random
  height (centered, or biased toward a pipe). Collecting it bumps a **separate coin
  counter**, shown top-left during play and on the game-over panel (per run).
- **Medals**: bronze ≥ 10, silver ≥ 20, gold ≥ 30, platinum ≥ 40.

## Architecture

```
src/
  core/      viewport, fixed-timestep loop, rng (mulberry32), audio (Web Audio SFX), asset loader
  render/    renderer (canvas helpers), procedural placeholder art, particle/feather + screen-shake
  game/      bird physics, pipe system, scene enum, persistent state, Game (orchestration)
  ui/        title / ready / game-over screens
  main.ts    boot: load sprites + font, wire input, run the loop
assets/
  raw/       AI-generated sources you drop in (gitignored face photo)
  sprites/   game-ready PNGs produced by tools/process_assets.py
tools/       process_assets.py — keys out the checkerboard, slices sheets, composites the face
```

Every sprite has a **hand-drawn procedural fallback** (`src/render/procedural.ts`), so the
game is fully playable and presentable before any AI art exists. Real PNGs in
`assets/sprites/` override the placeholders automatically by name (Vite `import.meta.glob`).

## What's procedural (no art needed)

Score number, HUD, mute button, feather burst on death, screen shake, clouds/hills in the
fallback sky, and the PWA icons. See [ASSETS.md](ASSETS.md) for the art that *is* generated.

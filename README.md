# Flappy Iftah 🐤

A personalized Flappy Bird clone starring **Iftah** — his real face composited onto a
cartoon bird body. Built the same way as `bak-man`, `gor-don`, and `space-shooter`
(Anna's Galactic Invaders): Vite + TypeScript + Canvas, installable PWA, AI-generated art.

## Run

```bash
npm install
npm run dev        # http://localhost:5193
npm test           # unit tests (vitest)
npm run build      # type-check + production PWA build
```

The game is fully playable immediately on hand-drawn **procedural placeholder art** — no
assets required to start.

## Art & the face

Generate the sprites in Google Gemini ("Nano Banana") from the prompts in
[`docs/ASSETS.md`](docs/ASSETS.md), drop the downloads into `assets/raw/`, drop Iftah's
photo at `assets/raw/iftah-face.jpg`, then:

```bash
python3 tools/process_assets.py
```

This keys out Gemini's checkerboard, slices the sheets, and **composites Iftah's face onto
every bird flap-frame**. Real sprites replace the placeholders automatically by name.

See [`docs/DESIGN.md`](docs/DESIGN.md) for gameplay/architecture and
[`docs/THEME.md`](docs/THEME.md) for the palette and typography.

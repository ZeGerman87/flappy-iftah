# Visual assets — Flappy Iftah

All art is original, generated with **Google Gemini ("Nano Banana")** from the prompts
below, then processed into game-ready sprites by `tools/process_assets.py`. Iftah's real
face is circle-composited onto the bird by that same script. This is the same pipeline as
the sibling games (`bak-man`, `space-shooter`).

## Pipeline

1. Generate each asset in Gemini using the **shared style block + per-asset subject** (see
   "Prompts"). Gemini bakes a gray checkerboard behind the art instead of real transparency
   — that's expected and keyed out automatically.
2. Drop the downloads into `assets/raw/`. Gemini delivers either a loose image or a
   `<long descriptive name>/screen.png` folder — the script matches **both** by substring,
   so you don't need to rename anything (the folder/file name just has to contain the
   keyword in the table below, e.g. "bird", "pipe", "ground", "background", "logo", "medal").
3. Drop Iftah's portrait at **`assets/raw/iftah-face.jpg`** (gitignored — the face only
   ships baked into `bird-*.png`).
4. Run the processor:
   ```
   python3 tools/process_assets.py
   ```
   It keys out the checkerboard, slices the bird strip into 3 frames, slices the pipe into
   cap + body, splits the medals grid, **composites the face onto each bird frame**,
   de-fringes, trims, resizes, writes named PNGs to `assets/sprites/`, and writes a contact
   sheet to `docs/asset_preview.png`.
5. The engine loads sprites by name. **Anything missing keeps its procedural placeholder**,
   so art can trickle in — no asset blocks progress. Reload the dev server to pick up new files.

## Style + palette (keep consistent)

Cute, friendly mobile-game art: semi-flat vector cartoon, bold clean dark outlines, soft
cel-shading, bright cheerful colours, storybook charm; readable at small size on a phone.
Full palette in [THEME.md](THEME.md).

## What to generate (5 images + your photo; medals optional)

| Keyword in name | Produces | Notes |
|---|---|---|
| `bird` (+ `strip`) | `bird-up`, `bird-mid`, `bird-down` (face composited) | One image: a 3-frame **horizontal strip**, wings up / mid / down. |
| `pipe` | `pipe-cap`, `pipe-body` | One tall pipe; the script slices the lip (cap) from the shaft (body). |
| `ground` | `ground` | Seamless horizontally-tileable strip. |
| `background` / `sky` | `background.jpg` | Full-bleed sky; compressed to JPEG. |
| `logo` | `logo` | "FLAPPY IFTAH" wordmark. |
| `medal` *(optional)* | `medal-bronze/silver/gold/platinum` | One 2×2 grid. Has procedural fallback. |
| `coin` *(optional)* | `coin` | A single face-on gold coin. Has procedural fallback. |
| — | `iftah-face.jpg` (your photo) | Clear, front-on, well-lit headshot; both eyes visible. |

## Prompts (for generation / regeneration)

**Shared style block — prefix every generation:**

> Cute mobile-game art for "Flappy Iftah", a Flappy-Bird-style tapper. Friendly semi-flat
> vector cartoon, bold clean dark outlines, soft cel-shading, bright cheerful colours,
> storybook charm. Single subject, centered, filling the frame; flat #CCCCCC background, no
> transparency, no scenery, no ground shadow; no text; crisp outline so it pops against a
> bright sky; readable at small size on a phone.

1. **Bird** — *a horizontal strip of 3 frames of the SAME chubby round cartoon bird —
   identical body and head in every frame, only the wings change: frame 1 wings raised up,
   frame 2 wings level, frame 3 wings pushed down. Plump round sunny-yellow body with a soft
   orange belly, tiny stubby wings, a short wide orange beak, a small feather tuft on top.
   CRUCIAL: draw the face as a smooth, pale, EMPTY round zone with NO eyes and no features —
   a real portrait will be placed there — with the beak just below it. 3/4 front view facing
   right; identical scale and vertical position in all 3 frames; equal spacing.*
2. **Pipe** — *one tall vertical obstacle pipe, glossy cartoon: bright leaf-green cylinder
   with a soft vertical highlight, a wider darker-green rim/cap lip at the TOP opening, bold
   dark outline. Straight and tall so the body can tile; nothing but the pipe.*
3. **Ground** — *a seamless horizontally-tileable ground band: green grassy top edge over
   brown soil with a few small pebbles, bold outline; the left and right edges must match
   exactly so it tiles. Wide thin strip.*
4. **Background** — *a bright daytime sky for a vertical phone game: soft blue gradient,
   fluffy rounded clouds, a low silhouette of rolling green hills / a small town along the
   bottom, very soft and low-contrast so sprites pop. Semi-flat vector, no characters, no
   text, fill the frame.*
5. **Logo** — *a playful game-title wordmark reading "FLAPPY IFTAH" in chunky rounded
   cartoon letters, bright yellow/orange with a bold dark outline and a small feather/wing
   accent, slight bouncy upward arc; just the wordmark.*
6. **Medals (optional)** — *a 2×2 grid of 4 round ribbon medals — bronze, silver, gold,
   shiny platinum — each with a small star/wing emblem, bold outline, equal size and spacing.*
7. **Coin (optional)** — *a single shiny round gold coin, face-on, with a soft highlight and
   a small embossed star, bold dark outline, semi-flat cartoon. Flat #CCCCCC background.*

## The face composite

The bird is generated with a clean round face zone; `composite_face()` in
`tools/process_assets.py` circle-crops `iftah-face.jpg` and feathers it into that zone on
**all three flap frames** at fixed coordinates, so the face is identical across the animation.

If the face lands off the head, tune these constants at the top of `process_assets.py`
(fractions of the bird frame):

```python
FACE_CX = 0.60   # center x (0=left, 1=right)
FACE_CY = 0.42   # center y (0=top, 1=bottom)
FACE_D  = 0.50   # face diameter as a fraction of the bird-frame width
```

A clear, straight-on, evenly-lit headshot composites best (the script center-crops it to a
square, then to a circle). Hair or glasses overhanging the face edge can get clipped by the
circular mask.

## Sprite manifest (`assets/sprites/`)

| Sprite | What it is | Fallback |
|---|---|---|
| `bird-up` / `bird-mid` / `bird-down` | Flap frames, Iftah's face composited | cartoon-face bird |
| `pipe-cap` | Pipe lip at the gap opening | drawn green lip |
| `pipe-body` | Tileable pipe shaft | drawn green shaft |
| `coin` | Collectible gold coin (in each pipe gap) | drawn gold coin |
| `ground` | Scrolling ground strip | drawn grass/soil |
| `background` | Day sky (`.jpg`) | drawn gradient + clouds + hills |
| `logo` | "FLAPPY IFTAH" wordmark | drawn badge |
| `medal-bronze/silver/gold/platinum` | Game-over reward medals | drawn discs |

## Replacing or adding art

Regenerate any asset, drop it in `assets/raw/` so its name contains the keyword above
(sheets keep the same grid), and re-run the processor. To wire a brand-new sprite name, add
it to `NAMES` in `src/core/assets.ts` (and a fallback in `src/render/procedural.ts`).

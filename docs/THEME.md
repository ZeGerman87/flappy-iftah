# Theme — Flappy Iftah

Cheerful, sunny, storybook-cartoon. Bright daytime sky, a chubby golden bird, leaf-green
pipes, warm earth ground. Everything reads at a glance on a small phone screen; bold dark
outlines keep sprites popping against the sky.

## Palette

```yaml
sky_top:      '#8fd6e8'   # canvas clear + PWA theme colour (top of the gradient)
sky_bottom:   '#dff6fb'   # horizon haze
cloud:        '#ffffff'   # soft, ~85% opacity
hill:         '#bfe884'   # distant rolling hills

bird_body:    '#ffd23f'   # sunny yellow
bird_belly:   '#ffb14a'   # warm orange belly
bird_wing:    '#ffbf2e'
beak:         '#ff8a2a'   # orange beak / accent
face_zone:    '#ffe6cf'   # pale disc placeholder where Iftah's photo composites

pipe_light:   '#7ad85f'   # highlight side of the pipe
pipe_mid:     '#5cbf45'
pipe_dark:    '#3f9c30'
pipe_outline: '#2f7d24'

grass:        '#9be34a'
soil:         '#e0c068'
soil_stripe:  '#caa450'

ink:          '#3a2a12'   # universal dark cartoon outline + text stroke
cream:        '#fff7e0'   # text fill / panels
accent:       '#ff8a2a'   # buttons, "tap to flap", NEW badge

medal_bronze:   '#c8803a'
medal_silver:   '#cdd3dc'
medal_gold:     '#f6c233'
medal_platinum: '#79e6da'
```

Each medal owns one hue so the reward tier reads instantly. The bird's golden body sits
against a cool sky for maximum contrast; the green pipes are the only other large blocks of
saturated colour, so obstacles are unmistakable.

## Typography

- **Display + UI:** [Fredoka](https://fonts.google.com/specimen/Fredoka) (rounded, chunky,
  playful) — weights 500/600/700. Loaded from Google Fonts in `index.html`.
- All on-screen text uses a dark `ink` stroke under a `cream` fill (storybook outline look).
- Score during play: 46px Fredoka, centered near the top.
- Fallback stack: `Fredoka, system-ui, sans-serif`.

## Motion & juice

- Bird tilts up on a flap, pitches down as it falls (rotation eased toward target).
- 3-frame wing flap cycles while airborne; forced wings-up right after a flap.
- Death: brief white flash + screen shake + a burst of yellow feather particles; the bird
  tumbles to the ground before the Game Over panel settles.
- Ground and pipes scroll at the same speed for a cohesive parallax-free foreground; the
  soft sky/clouds sit still behind.

## Layout

- Portrait, logical width 288; height adapts. Keep gameplay-critical action in the vertical
  middle band; HUD (score, mute) hugs the top edge with safe-area margin.

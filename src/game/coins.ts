// Collectible gold coins — one spawns in each pipe gap at a random height
// (centered, or biased toward the top or bottom pipe). Tracked in their own counter.
import { PIPE_W, PIPE_GAP, PIPE_SPEED, type Pipe } from './pipes'

export const COIN_R = 11   // collision radius
export const COIN_W = 28   // draw width
const INSET = 14           // keep the coin clear of the pipe lips

export interface Coin { x: number; y: number; got: boolean }

/** One coin per pipe pair, at the gap's horizontal center, random height within the gap. */
export function spawnCoinForPipe(p: Pipe, rng: () => number): Coin {
  const maxOff = Math.max(0, PIPE_GAP / 2 - COIN_R - INSET)
  return { x: p.x + PIPE_W / 2, y: p.gapY + (rng() * 2 - 1) * maxOff, got: false }
}

export function updateCoins(coins: Coin[], dt: number): Coin[] {
  for (const c of coins) c.x -= PIPE_SPEED * dt
  return coins.filter((c) => !c.got && c.x + COIN_R > -2)
}

export function coinHit(birdX: number, birdY: number, birdR: number, c: Coin): boolean {
  const dx = birdX - c.x, dy = birdY - c.y, rr = birdR + COIN_R
  return dx * dx + dy * dy <= rr * rr
}

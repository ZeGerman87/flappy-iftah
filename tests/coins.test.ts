import { describe, it, expect } from 'vitest'
import { spawnCoinForPipe, updateCoins, coinHit, COIN_R } from '../src/game/coins'
import { PIPE_W, PIPE_GAP } from '../src/game/pipes'

describe('coins', () => {
  it('spawns a coin in the gap center-x, at a height fully inside the gap', () => {
    const p = { x: 200, gapY: 300, passed: false }
    for (let i = 0; i < 40; i++) {
      const c = spawnCoinForPipe(p, () => i / 40)
      expect(c.x).toBe(200 + PIPE_W / 2)
      expect(Math.abs(c.y - 300)).toBeLessThanOrEqual(PIPE_GAP / 2 - COIN_R)
    }
  })

  it('scrolls coins left and drops collected / off-screen ones', () => {
    const coins = [{ x: 200, y: 0, got: false }, { x: 50, y: 0, got: true }, { x: -50, y: 0, got: false }]
    const out = updateCoins(coins, 0.1)
    expect(out).toHaveLength(1)
    expect(out[0].x).toBeLessThan(200)
  })

  it('detects a hit only when the bird overlaps the coin', () => {
    const c = { x: 100, y: 100, got: false }
    expect(coinHit(100, 100, 15, c)).toBe(true)
    expect(coinHit(100, 300, 15, c)).toBe(false)
  })
})

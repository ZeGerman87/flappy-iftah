import { describe, it, expect } from 'vitest'
import { makeBird, flap, updateBird, FLAP_V, BIRD_R, MAX_FALL } from '../src/game/bird'

describe('bird', () => {
  it('gravity pulls the bird down over time', () => {
    const b = makeBird(600)
    const y0 = b.y
    updateBird(b, 0.1)
    expect(b.vy).toBeGreaterThan(0)
    expect(b.y).toBeGreaterThan(y0)
  })

  it('flap sets an upward velocity', () => {
    const b = makeBird(600)
    flap(b)
    expect(b.vy).toBe(FLAP_V)
    expect(b.vy).toBeLessThan(0)
  })

  it('clamps at the ceiling and never exceeds terminal velocity', () => {
    const b = makeBird(600)
    b.y = 0; b.vy = -500
    updateBird(b, 1 / 60)
    expect(b.y).toBeGreaterThanOrEqual(BIRD_R)

    b.vy = 0
    for (let i = 0; i < 240; i++) updateBird(b, 1 / 60, -1000)
    expect(b.vy).toBeLessThanOrEqual(MAX_FALL + 1e-6)
  })
})

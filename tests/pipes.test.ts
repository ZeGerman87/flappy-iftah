import { describe, it, expect } from 'vitest'
import {
  spawnPipe, updatePipes, hitsPipe, gapCenterX, gapBounds,
  PIPE_W, PIPE_GAP, PIPE_SPEED,
} from '../src/game/pipes'

const groundY = 520

describe('pipes', () => {
  it('spawns a gap within the safe vertical bounds', () => {
    const { min, max } = gapBounds(groundY)
    for (let i = 0; i < 50; i++) {
      const p = spawnPipe(300, groundY, () => i / 50)
      expect(p.gapY).toBeGreaterThanOrEqual(min)
      expect(p.gapY).toBeLessThanOrEqual(max)
    }
  })

  it('scrolls pipes left and drops ones fully off-screen', () => {
    const pipes = [{ x: 100, gapY: 250, passed: false }, { x: -PIPE_W - 5, gapY: 250, passed: false }]
    const out = updatePipes(pipes, 1)
    expect(out).toHaveLength(1)
    expect(out[0].x).toBeCloseTo(100 - PIPE_SPEED, 5)
  })

  it('gapCenterX is the horizontal middle of the pipe body', () => {
    expect(gapCenterX({ x: 100, gapY: 0, passed: false })).toBe(100 + PIPE_W / 2)
  })

  it('does not collide when the bird is centered in the gap', () => {
    const p = { x: 80, gapY: 250, passed: false }
    expect(hitsPipe(80 + PIPE_W / 2, 250, 15, p, groundY)).toBe(false)
  })

  it('collides when the bird is inside the upper pipe', () => {
    const p = { x: 80, gapY: 250, passed: false }
    const insideTop = 250 - PIPE_GAP / 2 - 20
    expect(hitsPipe(80 + PIPE_W / 2, insideTop, 15, p, groundY)).toBe(true)
  })
})

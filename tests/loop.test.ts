import { describe, it, expect } from 'vitest'
import { drainSteps } from '../src/core/loop'

describe('drainSteps', () => {
  it('drains whole fixed steps and keeps the remainder', () => {
    const { steps, rem } = drainSteps(0.05, 1 / 60)
    expect(steps).toBe(3)
    expect(rem).toBeCloseTo(0.05 - 3 / 60, 6)
  })

  it('returns zero steps below the threshold', () => {
    expect(drainSteps(0.01, 1 / 60).steps).toBe(0)
  })
})

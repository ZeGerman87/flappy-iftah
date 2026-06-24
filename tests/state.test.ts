import { describe, it, expect, beforeEach, vi } from 'vitest'
import { GameState, medalFor } from '../src/game/state'

beforeEach(() => {
  const store: Record<string, string> = {}
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store[k] ?? null,
    setItem: (k: string, v: string) => { store[k] = v },
    clear: () => { for (const k of Object.keys(store)) delete store[k] },
  })
})

describe('GameState high score', () => {
  it('persists a new best and reports it', () => {
    const gs = new GameState()
    gs.loadHigh()
    gs.score = 12
    expect(gs.commitHigh()).toBe(true)
    expect(gs.high).toBe(12)

    const gs2 = new GameState()
    gs2.loadHigh()
    expect(gs2.high).toBe(12)
  })

  it('does not overwrite a higher stored best', () => {
    localStorage.setItem('flappy-iftah.high', '30')
    const gs = new GameState()
    gs.loadHigh()
    gs.score = 10
    expect(gs.commitHigh()).toBe(false)
    expect(gs.high).toBe(30)
  })
})

describe('medalFor', () => {
  it('awards tiers by score', () => {
    expect(medalFor(0)).toBeNull()
    expect(medalFor(9)).toBeNull()
    expect(medalFor(10)).toBe('medal-bronze')
    expect(medalFor(20)).toBe('medal-silver')
    expect(medalFor(30)).toBe('medal-gold')
    expect(medalFor(40)).toBe('medal-platinum')
  })
})

const HIGH_KEY = 'flappy-iftah.high'

export class GameState {
  score = 0
  high = 0

  loadHigh() {
    this.high = Number(localStorage.getItem(HIGH_KEY) || 0)
  }

  /** Persist the run if it beat the stored best. Returns true on a new record. */
  commitHigh(): boolean {
    this.loadHigh()
    if (this.score > this.high) {
      this.high = this.score
      localStorage.setItem(HIGH_KEY, String(this.score))
      return true
    }
    return false
  }
}

// Medal thresholds (classic Flappy reward tiers).
export const MEDAL_THRESHOLDS: ReadonlyArray<[number, string]> = [
  [40, 'medal-platinum'],
  [30, 'medal-gold'],
  [20, 'medal-silver'],
  [10, 'medal-bronze'],
]

export function medalFor(score: number): string | null {
  for (const [min, name] of MEDAL_THRESHOLDS) if (score >= min) return name
  return null
}

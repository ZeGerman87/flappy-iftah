export interface Particle { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number; color: string }

export function burst(x: number, y: number, n: number, rng: () => number, color: string): Particle[] {
  const out: Particle[] = []
  for (let i = 0; i < n; i++) {
    const a = rng() * Math.PI * 2
    const sp = 40 + rng() * 160
    const life = 0.4 + rng() * 0.5
    out.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, life, max: life, size: 2 + rng() * 4, color })
  }
  return out
}

export function updateParticles(ps: Particle[], dt: number): Particle[] {
  const out: Particle[] = []
  for (const p of ps) {
    p.life -= dt
    if (p.life <= 0) continue
    p.vy += 320 * dt // gravity so feathers fall
    p.x += p.vx * dt
    p.y += p.vy * dt
    out.push(p)
  }
  return out
}

export function drawParticles(ctx: CanvasRenderingContext2D, ps: Particle[]) {
  for (const p of ps) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.max))
    ctx.fillStyle = p.color
    ctx.beginPath()
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

/** Brief screen shake. add() an intensity; offset() returns the current jitter. */
export class Shake {
  private t = 0
  private mag = 0
  add(mag: number) { this.mag = Math.max(this.mag, mag); this.t = 0.3 }
  update(dt: number) { if (this.t > 0) this.t -= dt; if (this.t <= 0) this.mag = 0 }
  offset(): { x: number; y: number } {
    if (this.t <= 0) return { x: 0, y: 0 }
    const m = this.mag * (this.t / 0.3)
    return { x: (Math.random() - 0.5) * m, y: (Math.random() - 0.5) * m }
  }
}

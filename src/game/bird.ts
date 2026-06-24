// Bird physics. The bird's x is fixed; the world scrolls past it.

export const BIRD_X = 84      // fixed horizontal position (logical units)
export const BIRD_W = 44      // draw width; height derives from sprite aspect
export const BIRD_R = 15      // collision radius (forgiving vs. the drawn body)
export const GRAVITY = 1150   // logical units / s^2
export const FLAP_V = -355    // instantaneous upward velocity on a tap
export const MAX_FALL = 560   // terminal downward velocity

export interface Bird {
  y: number
  vy: number
  rot: number   // render rotation in radians
  alive: boolean
}

export function makeBird(logicalH: number): Bird {
  return { y: logicalH * 0.42, vy: 0, rot: 0, alive: true }
}

export function flap(b: Bird) {
  b.vy = FLAP_V
}

/** Advance gravity + position. `ceiling` clamps the top so the bird can't fly off-screen. */
export function updateBird(b: Bird, dt: number, ceiling = BIRD_R) {
  b.vy = Math.min(MAX_FALL, b.vy + GRAVITY * dt)
  b.y += b.vy * dt
  if (b.y < ceiling) { b.y = ceiling; if (b.vy < 0) b.vy = 0 }
  // tilt: nose up briefly after a flap, pitch down as it falls
  const target = b.vy < 0 ? -0.5 : Math.min(1.5, (b.vy / MAX_FALL) * 1.6)
  b.rot += (target - b.rot) * Math.min(1, dt * 9)
}

/** A gentle bob for the Ready screen (returns a y offset around the rest position). */
export function bobOffset(t: number): number {
  return Math.sin(t * 5) * 6
}

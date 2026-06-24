// Pipe pairs scroll right-to-left; the bird threads the gap between them.

export const PIPE_W = 56        // collision/body width
export const PIPE_GAP = 162     // vertical opening
export const PIPE_SPACING = 200 // horizontal distance between successive pipes
export const PIPE_SPEED = 118   // scroll speed (logical units / s)
export const CAP_H = 26         // pipe-cap (lip) height
export const GAP_MARGIN = 64    // keep the gap away from ceiling/ground

export interface Pipe {
  x: number       // left edge
  gapY: number    // vertical center of the gap
  passed: boolean // scored already?
}

export function gapBounds(groundY: number): { min: number; max: number } {
  return { min: GAP_MARGIN + PIPE_GAP / 2, max: groundY - GAP_MARGIN - PIPE_GAP / 2 }
}

export function spawnPipe(x: number, groundY: number, rng: () => number): Pipe {
  const { min, max } = gapBounds(groundY)
  return { x, gapY: min + rng() * Math.max(1, max - min), passed: false }
}

/** Move pipes left and drop any that have fully exited the left edge. */
export function updatePipes(pipes: Pipe[], dt: number): Pipe[] {
  for (const p of pipes) p.x -= PIPE_SPEED * dt
  return pipes.filter((p) => p.x + PIPE_W > -2)
}

export function gapCenterX(p: Pipe): number {
  return p.x + PIPE_W / 2
}

function circleRect(cx: number, cy: number, r: number, rx: number, ry: number, rw: number, rh: number): boolean {
  const nx = Math.max(rx, Math.min(cx, rx + rw))
  const ny = Math.max(ry, Math.min(cy, ry + rh))
  const dx = cx - nx, dy = cy - ny
  return dx * dx + dy * dy <= r * r
}

/** True if the bird circle overlaps either half of the pipe pair. */
export function hitsPipe(birdX: number, birdY: number, r: number, p: Pipe, groundY: number): boolean {
  const gapTop = p.gapY - PIPE_GAP / 2
  const gapBot = p.gapY + PIPE_GAP / 2
  return (
    circleRect(birdX, birdY, r, p.x, 0, PIPE_W, gapTop) ||
    circleRect(birdX, birdY, r, p.x, gapBot, PIPE_W, groundY - gapBot)
  )
}

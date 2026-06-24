import { computeViewport } from './core/viewport'
import { createLoop } from './core/loop'
import { loadSprites } from './core/assets'
import { Renderer } from './render/renderer'
import { Game } from './game/game'

const canvas = document.getElementById('game') as HTMLCanvasElement
const ctx = canvas.getContext('2d')!
let vp = computeViewport(innerWidth, innerHeight)
let game: Game | null = null

function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 3)
  canvas.width = innerWidth * dpr
  canvas.height = innerHeight * dpr
  vp = computeViewport(innerWidth, innerHeight)
  ctx.setTransform(dpr * vp.scale, 0, 0, dpr * vp.scale, 0, 0)
  game?.setViewport(vp.logicalH)
}
addEventListener('resize', resize)

const fontsReady = document.fonts
  ? document.fonts.load('700 24px "Fredoka"').then(() => undefined).catch(() => undefined)
  : Promise.resolve()

Promise.all([loadSprites(), fontsReady]).then(([images]) => {
  const r = new Renderer(ctx, images)
  const g = new Game(r, vp.logicalH)
  game = g // module-scope handle so resize() can keep the playfield in sync
  resize() // sync canvas + game to the real viewport before the first frame
  ;(window as unknown as { game?: unknown }).game = g // dev hook

  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect()
    const lx = (e.clientX - rect.left) / vp.scale
    const ly = (e.clientY - rect.top) / vp.scale
    g.onTap(lx, ly)
    e.preventDefault()
  })

  // desktop: space / up to flap
  addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp') { g.onTap(-1, -1); e.preventDefault() }
  })

  createLoop((dt) => g.update(dt), () => g.draw(ctx)).start()
})

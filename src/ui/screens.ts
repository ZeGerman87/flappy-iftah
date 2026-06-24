import { LOGICAL_W } from '../core/viewport'
import type { Renderer } from '../render/renderer'

const INK = '#3a2a12'
const CREAM = '#fff7e0'
const ACCENT = '#ff8a2a'

function text(ctx: CanvasRenderingContext2D, s: string, y: number, size: number, fill: string, stroke = INK) {
  ctx.textAlign = 'center'
  ctx.lineJoin = 'round'
  ctx.font = `700 ${size}px Fredoka, system-ui, sans-serif`
  ctx.lineWidth = Math.max(3, size * 0.16)
  ctx.strokeStyle = stroke
  ctx.fillStyle = fill
  ctx.strokeText(s, LOGICAL_W / 2, y)
  ctx.fillText(s, LOGICAL_W / 2, y)
  ctx.textAlign = 'left'
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function dim(ctx: CanvasRenderingContext2D, h: number, a: number) {
  ctx.fillStyle = `rgba(20,40,50,${a})`
  ctx.fillRect(0, 0, LOGICAL_W, h)
}

export function drawTitle(ctx: CanvasRenderingContext2D, r: Renderer, h: number, high: number) {
  dim(ctx, h, 0.18)
  const w = Math.min(248, LOGICAL_W - 36)
  r.drawSprite('logo', { x: LOGICAL_W / 2, y: h * 0.3, w, h: w * r.aspect('logo', 0.44) })
  text(ctx, 'tap to start', h * 0.56, 22, CREAM)
  text(ctx, `best ${high}`, h * 0.63, 16, CREAM)
}

export function drawReady(ctx: CanvasRenderingContext2D, h: number) {
  text(ctx, 'Get Ready', h * 0.24, 30, CREAM)
  text(ctx, 'tap to flap', h * 0.3, 18, ACCENT)
}

export function drawGameOver(
  ctx: CanvasRenderingContext2D,
  r: Renderer,
  h: number,
  score: number,
  high: number,
  medal: string | null,
  isNew: boolean,
  coins: number,
) {
  dim(ctx, h, 0.42)
  text(ctx, 'Game Over', h * 0.26, 34, ACCENT)

  // score panel
  const pw = 224, ph = 104
  const px = (LOGICAL_W - pw) / 2, py = h * 0.32
  roundRect(ctx, px, py, pw, ph, 16)
  ctx.fillStyle = CREAM; ctx.fill()
  ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke()

  // medal on the left
  const mcx = px + 44, mcy = py + ph / 2
  if (medal) {
    r.drawSprite(medal, { x: mcx, y: mcy, w: 58, h: 58 * r.aspect(medal, 1.17) })
  } else {
    ctx.beginPath(); ctx.arc(mcx, mcy, 26, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(58,42,18,0.12)'; ctx.fill()
    ctx.textAlign = 'center'; ctx.font = '700 13px Fredoka, system-ui, sans-serif'
    ctx.fillStyle = INK; ctx.fillText('no', mcx, mcy - 2); ctx.fillText('medal', mcx, mcy + 12); ctx.textAlign = 'left'
  }

  // score + best on the right
  const rx = px + 96
  ctx.textAlign = 'left'
  ctx.font = '700 13px Fredoka, system-ui, sans-serif'; ctx.fillStyle = '#8a6a33'
  ctx.fillText('SCORE', rx, py + 28)
  ctx.fillText('BEST', rx, py + 70)
  ctx.font = '700 30px Fredoka, system-ui, sans-serif'; ctx.fillStyle = INK
  ctx.fillText(String(score), rx, py + 54)
  ctx.fillText(String(high), rx, py + 96)

  if (isNew) {
    ctx.save()
    ctx.translate(px + pw - 34, py + 60); ctx.rotate(-0.18)
    roundRect(ctx, -20, -10, 40, 20, 6); ctx.fillStyle = ACCENT; ctx.fill()
    ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke()
    ctx.textAlign = 'center'; ctx.fillStyle = CREAM; ctx.font = '700 12px Fredoka, system-ui, sans-serif'
    ctx.fillText('NEW', 0, 4); ctx.restore(); ctx.textAlign = 'left'
  }

  // coins collected this run (separate counter)
  const cy = py + ph + 26
  r.drawSprite('coin', { x: LOGICAL_W / 2 - 34, y: cy - 7, w: 22, h: 22 * r.aspect('coin', 1) })
  ctx.textAlign = 'left'; ctx.lineJoin = 'round'
  ctx.font = '700 22px Fredoka, system-ui, sans-serif'
  ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.fillStyle = CREAM
  ctx.strokeText('× ' + coins, LOGICAL_W / 2 - 16, cy); ctx.fillText('× ' + coins, LOGICAL_W / 2 - 16, cy)

  text(ctx, 'tap to retry', py + ph + h * 0.12, 18, CREAM)
}

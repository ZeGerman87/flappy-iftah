import type { Sprite } from '../core/types'

export function imgSize(img: CanvasImageSource): { w: number; h: number } {
  const w = (img as HTMLImageElement).naturalWidth || (img as HTMLCanvasElement).width
  const h = (img as HTMLImageElement).naturalHeight || (img as HTMLCanvasElement).height
  return { w, h }
}

export class Renderer {
  constructor(public ctx: CanvasRenderingContext2D, public images: Map<string, CanvasImageSource>) {}

  clear(w: number, h: number) {
    this.ctx.fillStyle = '#8fd6e8'
    this.ctx.fillRect(0, 0, w, h)
  }

  image(name: string) { return this.images.get(name) }

  /** Aspect ratio (h / w) of a named sprite, or `fallback` if unknown. */
  aspect(name: string, fallback = 1): number {
    const img = this.images.get(name)
    if (!img) return fallback
    const { w, h } = imgSize(img)
    return w ? h / w : fallback
  }

  /** Draw centered at s.x,s.y with optional rotation (radians). */
  drawSprite(name: string, s: Sprite, rot = 0) {
    const img = this.images.get(name)
    if (!img) return
    const { ctx } = this
    ctx.save()
    ctx.translate(s.x, s.y)
    if (rot) ctx.rotate(rot)
    ctx.drawImage(img, -s.w / 2, -s.h / 2, s.w, s.h)
    ctx.restore()
  }

  /** Draw at top-left x,y with size w,h. flipV mirrors vertically (for the top pipe). */
  drawRect(name: string, x: number, y: number, w: number, h: number, flipV = false) {
    const img = this.images.get(name)
    if (!img) return
    const { ctx } = this
    if (flipV) {
      ctx.save()
      ctx.translate(x, y + h)
      ctx.scale(1, -1)
      ctx.drawImage(img, 0, 0, w, h)
      ctx.restore()
    } else {
      ctx.drawImage(img, x, y, w, h)
    }
  }

  drawBackground(name: string, w: number, h: number) {
    const img = this.images.get(name)
    if (!img) return
    this.ctx.drawImage(img, 0, 0, w, h)
  }
}

// Procedural placeholder art. Every sprite the game asks for has a hand-drawn
// canvas fallback here, so Flappy Iftah is fully playable and presentable BEFORE
// any Gemini art exists. Each placeholder is replaced automatically the moment a
// real PNG with the same name lands in assets/sprites/ (see core/assets.ts).
type Ctx = CanvasRenderingContext2D

const INK = '#3a2a12' // shared dark cartoon outline

function make(w: number, h: number): { c: HTMLCanvasElement; x: Ctx | null } {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  return { c, x: c.getContext('2d') }
}

function roundRect(x: Ctx, rx: number, ry: number, w: number, h: number, r: number) {
  x.beginPath()
  x.moveTo(rx + r, ry)
  x.arcTo(rx + w, ry, rx + w, ry + h, r)
  x.arcTo(rx + w, ry + h, rx, ry + h, r)
  x.arcTo(rx, ry + h, rx, ry, r)
  x.arcTo(rx, ry, rx + w, ry, r)
  x.closePath()
}

function ellipse(x: Ctx, cx: number, cy: number, rx: number, ry: number) {
  x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); x.closePath()
}

function bird(frame: number): HTMLCanvasElement {
  const { c, x } = make(120, 96)
  if (!x) return c
  x.lineJoin = 'round'; x.lineWidth = 4; x.strokeStyle = INK

  // wing behind the body (position depends on flap frame: 0=up, 1=mid, 2=down)
  const wingDY = frame === 0 ? -12 : frame === 2 ? 12 : 0
  x.save(); x.translate(40, 56 + wingDY); x.rotate(frame === 0 ? -0.5 : frame === 2 ? 0.5 : 0)
  ellipse(x, 0, 0, 16, 11); x.fillStyle = '#ffbf2e'; x.fill(); x.stroke(); x.restore()

  // body
  ellipse(x, 58, 54, 38, 32); x.fillStyle = '#ffd23f'; x.fill(); x.stroke()
  // belly
  ellipse(x, 52, 64, 27, 20); x.fillStyle = '#ffb14a'; x.fill()

  // tail
  x.beginPath(); x.moveTo(22, 50); x.lineTo(6, 44); x.lineTo(8, 58); x.closePath()
  x.fillStyle = '#ffbf2e'; x.fill(); x.stroke()

  // FACE ZONE — the pale disc where Iftah's real photo composites in-game.
  // Until then we draw a friendly cartoon face as a stand-in.
  ellipse(x, 72, 40, 26, 26); x.fillStyle = '#ffe6cf'; x.fill(); x.stroke()
  // eye
  ellipse(x, 80, 36, 7.5, 8); x.fillStyle = '#ffffff'; x.fill(); x.lineWidth = 2; x.stroke()
  ellipse(x, 82, 37, 3.6, 3.8); x.fillStyle = '#26323d'; x.fill()
  // cheek blush
  ellipse(x, 66, 48, 6, 4.5); x.fillStyle = 'rgba(255,120,120,0.45)'; x.fill()

  // beak just below the face zone
  x.lineWidth = 3.5; x.strokeStyle = INK
  x.beginPath(); x.moveTo(82, 52); x.lineTo(104, 50); x.lineTo(96, 60); x.lineTo(82, 58); x.closePath()
  x.fillStyle = '#ff8a2a'; x.fill(); x.stroke()
  x.beginPath(); x.moveTo(84, 56); x.lineTo(100, 55); x.stroke()

  // little feather tuft
  x.lineWidth = 3
  for (const dx of [-4, 0, 4]) { x.beginPath(); x.moveTo(60 + dx, 22); x.lineTo(60 + dx * 1.4, 12); x.stroke() }

  return c
}

function pipeCap(): HTMLCanvasElement {
  const { c, x } = make(84, 32)
  if (!x) return c
  x.lineWidth = 4; x.strokeStyle = '#2f7d24'; x.lineJoin = 'round'
  roundRect(x, 4, 2, 76, 28, 6)
  const g = x.createLinearGradient(4, 0, 80, 0)
  g.addColorStop(0, '#7ad85f'); g.addColorStop(0.5, '#63c74d'); g.addColorStop(1, '#4aa838')
  x.fillStyle = g; x.fill(); x.stroke()
  x.fillStyle = 'rgba(255,255,255,0.35)'; x.fillRect(12, 7, 10, 18)
  return c
}

function pipeBody(): HTMLCanvasElement {
  const { c, x } = make(60, 80)
  if (!x) return c
  const g = x.createLinearGradient(0, 0, 60, 0)
  g.addColorStop(0, '#74d65a'); g.addColorStop(0.45, '#5cbf45'); g.addColorStop(1, '#3f9c30')
  x.fillStyle = g; x.fillRect(2, 0, 56, 80)
  x.fillStyle = 'rgba(255,255,255,0.30)'; x.fillRect(10, 0, 8, 80)
  x.strokeStyle = '#2f7d24'; x.lineWidth = 4
  x.beginPath(); x.moveTo(4, 0); x.lineTo(4, 80); x.moveTo(56, 0); x.lineTo(56, 80); x.stroke()
  return c
}

function ground(): HTMLCanvasElement {
  const { c, x } = make(96, 112)
  if (!x) return c
  // soil
  x.fillStyle = '#e0c068'; x.fillRect(0, 18, 96, 94)
  x.strokeStyle = '#caa450'; x.lineWidth = 6
  for (let i = -1; i < 6; i++) { x.beginPath(); x.moveTo(i * 24, 40); x.lineTo(i * 24 + 18, 112); x.stroke() }
  // grass band
  x.fillStyle = '#9be34a'; x.fillRect(0, 6, 96, 16)
  x.fillStyle = '#7cc63a'
  for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(i * 12, 22); x.lineTo(i * 12 + 6, 14); x.lineTo(i * 12 + 12, 22); x.closePath(); x.fill() }
  x.strokeStyle = '#3a7d2a'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 7); x.lineTo(96, 7); x.stroke()
  return c
}

function background(): HTMLCanvasElement {
  const { c, x } = make(288, 640)
  if (!x) return c
  const sky = x.createLinearGradient(0, 0, 0, 640)
  sky.addColorStop(0, '#8fd6e8'); sky.addColorStop(0.7, '#bfeaf4'); sky.addColorStop(1, '#dff6fb')
  x.fillStyle = sky; x.fillRect(0, 0, 288, 640)
  // clouds
  x.fillStyle = 'rgba(255,255,255,0.85)'
  const cloud = (cx: number, cy: number, s: number) => {
    for (const [dx, dy, r] of [[-18, 4, 14], [0, -4, 18], [18, 4, 14], [0, 8, 16]] as const)
      { ellipse(x, cx + dx * s, cy + dy * s, r * s, r * s * 0.8); x.fill() }
  }
  cloud(60, 120, 1); cloud(220, 200, 1.2); cloud(150, 300, 0.9)
  // rolling hills near the bottom
  x.fillStyle = '#bfe884'
  x.beginPath(); x.moveTo(0, 560)
  for (let i = 0; i <= 288; i += 48) x.quadraticCurveTo(i + 24, 530, i + 48, 560)
  x.lineTo(288, 640); x.lineTo(0, 640); x.closePath(); x.fill()
  return c
}

function logo(): HTMLCanvasElement {
  const { c, x } = make(300, 132)
  if (!x) return c
  x.lineJoin = 'round'
  roundRect(x, 10, 12, 280, 108, 22)
  x.fillStyle = '#ffd23f'; x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke()
  x.textAlign = 'center'; x.textBaseline = 'middle'
  x.lineWidth = 8; x.strokeStyle = INK; x.fillStyle = '#fff7e0'
  x.font = '700 46px Fredoka, system-ui, sans-serif'
  x.strokeText('FLAPPY', 150, 46); x.fillText('FLAPPY', 150, 46)
  x.fillStyle = '#ff8a2a'
  x.strokeText('IFTAH', 150, 92); x.fillText('IFTAH', 150, 92)
  return c
}

const MEDAL: Record<string, [string, string]> = {
  'medal-bronze': ['#c8803a', '#9a5a23'],
  'medal-silver': ['#cdd3dc', '#9aa3ad'],
  'medal-gold': ['#f6c233', '#c8950f'],
  'medal-platinum': ['#79e6da', '#3fb9ac'],
}

function medal(name: string): HTMLCanvasElement {
  const { c, x } = make(96, 112)
  if (!x) return c
  const [face, rim] = MEDAL[name] || MEDAL['medal-bronze']
  // ribbons
  x.fillStyle = '#e0524e'; x.beginPath(); x.moveTo(30, 6); x.lineTo(48, 52); x.lineTo(24, 52); x.closePath(); x.fill()
  x.fillStyle = '#4a86e0'; x.beginPath(); x.moveTo(66, 6); x.lineTo(72, 52); x.lineTo(48, 52); x.closePath(); x.fill()
  // disc
  ellipse(x, 48, 70, 32, 32); x.fillStyle = rim; x.fill()
  ellipse(x, 48, 70, 26, 26); x.fillStyle = face; x.fill()
  ellipse(x, 48, 70, 26, 26); x.lineWidth = 3; x.strokeStyle = 'rgba(255,255,255,0.5)'; x.stroke()
  // star
  x.fillStyle = 'rgba(255,255,255,0.85)'; x.beginPath()
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    const r = i % 2 ? 6 : 14
    const px = 48 + Math.cos(a) * r, py = 70 + Math.sin(a) * r
    i ? x.lineTo(px, py) : x.moveTo(px, py)
  }
  x.closePath(); x.fill()
  return c
}

function coin(): HTMLCanvasElement {
  const { c, x } = make(72, 72)
  if (!x) return c
  const cx = 36, cy = 36
  // rim
  ellipse(x, cx, cy, 32, 32); x.fillStyle = '#d9a200'; x.fill()
  x.lineWidth = 3; x.strokeStyle = '#9a6f00'; x.stroke()
  // face
  const g = x.createRadialGradient(cx - 8, cy - 8, 4, cx, cy, 30)
  g.addColorStop(0, '#ffe98a'); g.addColorStop(0.55, '#ffd23f'); g.addColorStop(1, '#f0b000')
  ellipse(x, cx, cy, 26, 26); x.fillStyle = g; x.fill()
  ellipse(x, cx, cy, 26, 26); x.lineWidth = 2; x.strokeStyle = 'rgba(255,255,255,0.5)'; x.stroke()
  // embossed star
  x.fillStyle = 'rgba(154,111,0,0.55)'
  x.beginPath()
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    const r = i % 2 ? 6 : 14
    const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r
    i ? x.lineTo(px, py) : x.moveTo(px, py)
  }
  x.closePath(); x.fill()
  // shine
  x.fillStyle = 'rgba(255,255,255,0.7)'
  ellipse(x, cx - 11, cy - 12, 4, 7); x.fill()
  return c
}

/** Return a hand-drawn placeholder canvas for any known sprite name. */
export function procedural(name: string): HTMLCanvasElement {
  if (name === 'coin') return coin()
  if (name === 'bird-up') return bird(0)
  if (name === 'bird-mid') return bird(1)
  if (name === 'bird-down') return bird(2)
  if (name === 'pipe-cap') return pipeCap()
  if (name === 'pipe-body') return pipeBody()
  if (name === 'ground') return ground()
  if (name === 'background') return background()
  if (name === 'logo') return logo()
  if (name.startsWith('medal-')) return medal(name)
  // unknown: a small magenta marker so a missing name is obvious
  const { c, x } = make(48, 48)
  if (x) { x.fillStyle = '#ff00ff'; x.fillRect(0, 0, 48, 48) }
  return c
}

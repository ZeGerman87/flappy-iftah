import { mulberry32 } from '../core/rng'
import { LOGICAL_W } from '../core/viewport'
import { AudioEngine } from '../core/audio'
import { burst, updateParticles, drawParticles, Shake, type Particle } from '../render/particles'
import { GameState, medalFor } from './state'
import { Scene } from './scenes'
import {
  makeBird, flap, updateBird, bobOffset, type Bird,
  BIRD_X, BIRD_W, BIRD_R,
} from './bird'
import {
  spawnPipe, updatePipes, hitsPipe, gapCenterX, type Pipe,
  PIPE_W, PIPE_GAP, PIPE_SPACING, PIPE_SPEED, CAP_H,
} from './pipes'
import { drawTitle, drawReady, drawGameOver } from '../ui/screens'
import type { Renderer } from '../render/renderer'

const GROUND_H = 96

export class Game {
  private rng = mulberry32((Math.floor(performance.now()) >>> 0) || 1)
  private gs = new GameState()
  private audio = new AudioEngine()
  private shake = new Shake()
  private particles: Particle[] = []
  private scene = Scene.Title
  private bird: Bird
  private pipes: Pipe[] = []
  private groundY: number
  private groundScroll = 0
  private frameTime = 0
  private readyT = 0
  private overTimer = 0
  private flash = 0
  private newHigh = false
  private muted = false
  private audioStarted = false

  constructor(private r: Renderer, private logicalH: number) {
    this.groundY = logicalH - GROUND_H
    this.bird = makeBird(logicalH)
    this.gs.loadHigh()
  }

  /** Keep the playfield height in sync with the (portrait) viewport on resize. */
  setViewport(logicalH: number) {
    this.logicalH = logicalH
    this.groundY = logicalH - GROUND_H
    if (this.bird.y > this.groundY - BIRD_R) this.bird.y = this.groundY - BIRD_R
  }

  // ---- input (called from main on pointerdown, in logical coords) ----
  onTap(lx: number, ly: number): boolean {
    this.startAudio()
    const m = this.muteRect()
    if (lx >= m.x && lx <= m.x + m.w && ly >= m.y && ly <= m.y + m.h) { this.toggleMute(); return true }

    switch (this.scene) {
      case Scene.Title:
        this.toReady(); return true
      case Scene.Ready:
        this.scene = Scene.Play
        flap(this.bird); this.audio.sfx('flap'); return true
      case Scene.Play:
        if (this.bird.alive) { flap(this.bird); this.audio.sfx('flap') }
        return true
      case Scene.GameOver:
        if (this.overTimer <= 0) this.toReady()
        return true
    }
  }

  private toReady() {
    this.bird = makeBird(this.logicalH)
    this.pipes = []
    this.particles = []
    this.gs.score = 0
    this.newHigh = false
    this.readyT = 0
    this.scene = Scene.Ready
  }

  private startAudio() {
    if (this.audioStarted) return
    this.audioStarted = true
    this.audio.unlock()
  }

  private toggleMute() { this.muted = this.audio.toggleMuted() }
  private muteRect() { return { x: LOGICAL_W - 32, y: 28, w: 24, h: 20 } }

  private die() {
    if (!this.bird.alive) return
    this.bird.alive = false
    this.audio.sfx('hit')
    this.audio.sfx('die')
    this.shake.add(12)
    this.flash = 0.14
    this.particles.push(...burst(BIRD_X, this.bird.y, 14, this.rng, '#ffd23f'))
    this.newHigh = this.gs.commitHigh()
    if (medalFor(this.gs.score)) this.audio.sfx('medal')
    this.scene = Scene.GameOver
    this.overTimer = 0.6
  }

  // ---- update ----
  update(dt: number) {
    this.shake.update(dt)
    this.particles = updateParticles(this.particles, dt)
    this.frameTime += dt
    if (this.flash > 0) this.flash -= dt

    if (this.scene === Scene.Ready) {
      this.readyT += dt
      this.bird.y = this.logicalH * 0.42 + bobOffset(this.readyT)
      this.groundScroll += PIPE_SPEED * dt
      return
    }

    if (this.scene === Scene.GameOver) {
      this.overTimer -= dt
      // let a mid-air crash tumble down to the ground for juice
      if (this.bird.y + BIRD_R < this.groundY) {
        updateBird(this.bird, dt, -200)
        if (this.bird.y + BIRD_R > this.groundY) this.bird.y = this.groundY - BIRD_R
      }
      return
    }

    if (this.scene !== Scene.Play) return

    // --- playing ---
    updateBird(this.bird, dt)
    this.groundScroll += PIPE_SPEED * dt

    this.pipes = updatePipes(this.pipes, dt)
    const rightmost = this.pipes.length ? Math.max(...this.pipes.map((p) => p.x)) : -Infinity
    if (rightmost < LOGICAL_W - PIPE_SPACING) {
      const x = this.pipes.length ? rightmost + PIPE_SPACING : LOGICAL_W + 40
      this.pipes.push(spawnPipe(x, this.groundY, this.rng))
    }

    for (const p of this.pipes) {
      if (!p.passed && BIRD_X > gapCenterX(p)) { p.passed = true; this.gs.score++; this.audio.sfx('score') }
      if (hitsPipe(BIRD_X, this.bird.y, BIRD_R, p, this.groundY)) { this.die(); return }
    }

    if (this.bird.y + BIRD_R >= this.groundY) {
      this.bird.y = this.groundY - BIRD_R
      this.die()
    }
  }

  // ---- draw ----
  private birdFrame(): string {
    if (!this.bird.alive) return 'bird-mid'
    if (this.bird.vy < -120) return 'bird-up'
    const f = Math.floor(this.frameTime * 9) % 4
    return ['bird-up', 'bird-mid', 'bird-down', 'bird-mid'][f]
  }

  draw(ctx: CanvasRenderingContext2D) {
    const r = this.r
    r.clear(LOGICAL_W, this.logicalH)
    r.drawBackground('background', LOGICAL_W, this.logicalH)

    // world (pipes + bird + particles) shakes together; ground stays put
    ctx.save()
    const o = this.shake.offset()
    ctx.translate(o.x, o.y)
    if (this.scene === Scene.Play || this.scene === Scene.GameOver) this.drawPipes()
    if (this.scene !== Scene.Title) this.drawBird()
    drawParticles(ctx, this.particles)
    ctx.restore()

    this.drawGround()

    if (this.flash > 0) {
      ctx.fillStyle = `rgba(255,255,255,${Math.min(0.5, this.flash * 3)})`
      ctx.fillRect(0, 0, LOGICAL_W, this.logicalH)
    }

    if (this.scene === Scene.Play) this.drawScore()
    if (this.scene === Scene.Title) drawTitle(ctx, r, this.logicalH, this.gs.high)
    else if (this.scene === Scene.Ready) drawReady(ctx, this.logicalH)
    else if (this.scene === Scene.GameOver) {
      drawGameOver(ctx, r, this.logicalH, this.gs.score, this.gs.high, medalFor(this.gs.score), this.newHigh)
    }

    this.drawMute(ctx)
  }

  private drawPipes() {
    const r = this.r, gy = this.groundY
    for (const p of this.pipes) {
      const gapTop = p.gapY - PIPE_GAP / 2
      const gapBot = p.gapY + PIPE_GAP / 2
      const capW = PIPE_W + 8, capX = p.x - 4
      r.drawRect('pipe-body', p.x, 0, PIPE_W, Math.max(0, gapTop - CAP_H))
      r.drawRect('pipe-cap', capX, gapTop - CAP_H, capW, CAP_H, true)
      r.drawRect('pipe-cap', capX, gapBot, capW, CAP_H)
      r.drawRect('pipe-body', p.x, gapBot + CAP_H, PIPE_W, Math.max(0, gy - (gapBot + CAP_H)))
    }
  }

  private drawBird() {
    const name = this.birdFrame()
    const h = BIRD_W * this.r.aspect('bird-mid', 0.8)
    this.r.drawSprite(name, { x: BIRD_X, y: this.bird.y, w: BIRD_W, h }, this.bird.rot)
  }

  private drawGround() {
    const tileW = GROUND_H / this.r.aspect('ground', 96 / 112)
    let x = -(this.groundScroll % tileW)
    for (; x < LOGICAL_W; x += tileW) this.r.drawRect('ground', x, this.groundY, tileW, GROUND_H)
  }

  private drawScore() {
    const ctx = this.r.ctx
    ctx.save()
    ctx.textAlign = 'center'
    ctx.font = '700 46px Fredoka, system-ui, sans-serif'
    ctx.lineJoin = 'round'
    ctx.lineWidth = 7; ctx.strokeStyle = '#3a2a12'
    ctx.fillStyle = '#fff7e0'
    const s = String(this.gs.score)
    ctx.strokeText(s, LOGICAL_W / 2, 78)
    ctx.fillText(s, LOGICAL_W / 2, 78)
    ctx.restore()
  }

  private drawMute(ctx: CanvasRenderingContext2D) {
    const m = this.muteRect()
    ctx.fillStyle = this.muted ? 'rgba(58,42,18,0.45)' : '#3a2a12'
    ctx.fillRect(m.x, m.y + 6, 5, 9)
    ctx.beginPath(); ctx.moveTo(m.x + 5, m.y + 10); ctx.lineTo(m.x + 13, m.y + 3); ctx.lineTo(m.x + 13, m.y + 18); ctx.closePath(); ctx.fill()
    if (this.muted) {
      ctx.strokeStyle = '#e0524e'; ctx.lineWidth = 2
      ctx.beginPath(); ctx.moveTo(m.x + 16, m.y + 5); ctx.lineTo(m.x + 23, m.y + 16); ctx.moveTo(m.x + 23, m.y + 5); ctx.lineTo(m.x + 16, m.y + 16); ctx.stroke()
    }
  }
}

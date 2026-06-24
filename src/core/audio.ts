type Sfx = 'flap' | 'score' | 'hit' | 'die' | 'medal' | 'coin'

// Synthesized retro audio via Web Audio. No-op until unlock() (iOS requires a
// user gesture). Named AudioEngine to avoid shadowing the DOM Audio global.
// Flappy Bird has no background music, so this is SFX-only.
export class AudioEngine {
  private ctx?: AudioContext
  private muted = false
  private unlocked = false

  unlock() {
    if (!this.ctx) {
      const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      this.ctx = new Ctor()
    }
    this.unlocked = true
  }

  setMuted(m: boolean) { this.muted = m }
  toggleMuted() { this.muted = !this.muted; return this.muted }
  isMuted() { return this.muted }

  private blip(freq: number, dur: number, type: OscillatorType, gain = 0.2, delay = 0, endFreq?: number) {
    if (!this.ctx) return
    const t0 = this.ctx.currentTime + delay
    const o = this.ctx.createOscillator()
    const g = this.ctx.createGain()
    o.type = type
    o.frequency.setValueAtTime(freq, t0)
    if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, t0 + dur)
    g.gain.setValueAtTime(gain, t0)
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
    o.connect(g).connect(this.ctx.destination)
    o.start(t0)
    o.stop(t0 + dur)
  }

  sfx(name: Sfx) {
    if (!this.unlocked || this.muted || !this.ctx) return
    if (name === 'flap') this.blip(540, 0.09, 'square', 0.12, 0, 760)        // upward wing-whoosh
    else if (name === 'score') { this.blip(740, 0.09, 'triangle', 0.18); this.blip(1050, 0.11, 'triangle', 0.16, 0.07) } // ding-up
    else if (name === 'hit') this.blip(200, 0.12, 'sawtooth', 0.22, 0, 90)   // whack
    else if (name === 'die') { this.blip(420, 0.18, 'sawtooth', 0.18, 0, 120); this.blip(160, 0.4, 'sawtooth', 0.16, 0.16, 60) } // tumble down
    else if (name === 'medal') { this.blip(660, 0.1, 'triangle', 0.18); this.blip(880, 0.1, 'triangle', 0.18, 0.1); this.blip(1180, 0.16, 'triangle', 0.18, 0.2) }
    else if (name === 'coin') { this.blip(990, 0.06, 'square', 0.13); this.blip(1480, 0.1, 'square', 0.12, 0.05) } // bright ka-ching
  }
}

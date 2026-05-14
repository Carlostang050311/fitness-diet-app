class SoundManager {
  private ctx: AudioContext | null = null
  private enabled = true

  private getContext(): AudioContext {
    if (!this.ctx) {
      this.ctx = new AudioContext()
    }
    return this.ctx
  }

  private playTone(frequency: number, duration: number, type: OscillatorType = 'sine') {
    if (!this.enabled) return
    try {
      const ctx = this.getContext()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()

      osc.connect(gain)
      gain.connect(ctx.destination)

      osc.frequency.value = frequency
      osc.type = type
      gain.gain.setValueAtTime(0.15, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration)

      osc.start(ctx.currentTime)
      osc.stop(ctx.currentTime + duration)
    } catch {
      // AudioContext may be blocked
    }
  }

  playClick() {
    this.playTone(800, 0.08, 'sine')
  }

  playSuccess() {
    this.playTone(523, 0.1, 'sine')
    setTimeout(() => this.playTone(659, 0.1, 'sine'), 80)
    setTimeout(() => this.playTone(784, 0.15, 'sine'), 160)
  }

  playError() {
    this.playTone(200, 0.15, 'sawtooth')
    setTimeout(() => this.playTone(150, 0.2, 'sawtooth'), 100)
  }

  playToggle() {
    this.playTone(600, 0.06, 'sine')
  }

  playDelete() {
    this.playTone(300, 0.1, 'triangle')
  }

  playOpen() {
    this.playTone(440, 0.05, 'sine')
    setTimeout(() => this.playTone(550, 0.08, 'sine'), 50)
  }

  playClose() {
    this.playTone(550, 0.05, 'sine')
    setTimeout(() => this.playTone(440, 0.08, 'sine'), 50)
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled
  }
}

export const soundManager = new SoundManager()

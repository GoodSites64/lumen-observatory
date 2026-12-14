import { LAYER_IDS } from './theme'
import type { LayerId, Settings } from './types'

type LayerChain = {
  gain: GainNode
  oscillators: OscillatorNode[]
  sources: AudioScheduledSourceNode[]
}

const FADE = 0.6
const LAYER_TRIM: Record<LayerId, number> = {
  abyss: 0.9,
  nocturne: 0.7,
  rain: 0.5,
  shimmer: 0.55,
}

function createImpulse(ctx: AudioContext, seconds: number, decay: number): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds)
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate)
  for (let channel = 0; channel < 2; channel += 1) {
    const data = buffer.getChannelData(channel)
    for (let i = 0; i < length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay)
    }
  }
  return buffer
}

function createNoise(ctx: AudioContext, seconds: number): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds)
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate)
  for (let channel = 0; channel < 2; channel += 1) {
    const data = buffer.getChannelData(channel)
    let last = 0
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1
      last = (last + 0.02 * white) / 1.02
      data[i] = white * 0.6 + last * 3.2
    }
  }
  return buffer
}

/**
 * A small generative audio engine. Every layer is synthesised at runtime — no
 * samples, no network. It stays silent until a real user gesture enables it.
 */
class Atmosphere {
  private ctx: AudioContext | null = null
  private bus: GainNode | null = null
  private master: GainNode | null = null
  private analyser: AnalyserNode | null = null
  private samples: Uint8Array<ArrayBuffer> | null = null
  private noise: AudioBuffer | null = null
  private chains = new Map<LayerId, LayerChain>()
  private levels: Record<LayerId, number> = { abyss: 0, nocturne: 0, rain: 0, shimmer: 0 }
  private masterLevel = 0.68
  private suspendTimer: number | null = null
  private enabledListeners = new Set<() => void>()
  running = false

  subscribeEnabled = (listener: () => void): (() => void) => {
    this.enabledListeners.add(listener)
    return () => {
      this.enabledListeners.delete(listener)
    }
  }

  getEnabled = (): boolean => this.running

  private emitEnabled(): void {
    for (const listener of this.enabledListeners) listener()
  }

  private build(): void {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return

    const ctx = new Ctor()
    const bus = ctx.createGain()
    const master = ctx.createGain()
    const compressor = ctx.createDynamicsCompressor()
    const analyser = ctx.createAnalyser()

    master.gain.value = 0
    compressor.threshold.value = -18
    compressor.knee.value = 24
    compressor.ratio.value = 3
    compressor.attack.value = 0.03
    compressor.release.value = 0.4
    analyser.fftSize = 256
    analyser.smoothingTimeConstant = 0.86

    const convolver = ctx.createConvolver()
    convolver.buffer = createImpulse(ctx, 3.4, 2.4)
    const wet = ctx.createGain()
    wet.gain.value = 0.42

    bus.connect(master)
    bus.connect(convolver)
    convolver.connect(wet)
    wet.connect(master)
    master.connect(compressor)
    compressor.connect(analyser)
    analyser.connect(ctx.destination)

    this.ctx = ctx
    this.bus = bus
    this.master = master
    this.analyser = analyser
    this.samples = new Uint8Array(analyser.fftSize)
    this.noise = createNoise(ctx, 4)
  }

  private createLayer(id: LayerId): LayerChain | null {
    const ctx = this.ctx
    const bus = this.bus
    if (!ctx || !bus) return null

    const gain = ctx.createGain()
    gain.gain.value = 0
    gain.connect(bus)
    const chain: LayerChain = { gain, oscillators: [], sources: [] }

    const addLfo = (depth: number, frequency: number, target: AudioParam): void => {
      const lfo = ctx.createOscillator()
      lfo.frequency.value = frequency
      const amount = ctx.createGain()
      amount.gain.value = depth
      lfo.connect(amount)
      amount.connect(target)
      lfo.start()
      chain.oscillators.push(lfo)
    }

    if (id === 'abyss') {
      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 340
      filter.Q.value = 0.9
      filter.connect(gain)
      const voices: Array<[OscillatorType, number, number]> = [
        ['sine', 55, 0.42],
        ['sine', 82.41, 0.2],
        ['triangle', 110.2, 0.07],
      ]
      for (const [type, frequency, level] of voices) {
        const osc = ctx.createOscillator()
        osc.type = type
        osc.frequency.value = frequency
        osc.detune.value = (Math.random() - 0.5) * 6
        const voiceGain = ctx.createGain()
        voiceGain.gain.value = level
        osc.connect(voiceGain)
        voiceGain.connect(filter)
        osc.start()
        chain.oscillators.push(osc)
      }
      addLfo(0.06, 0.045, gain.gain)
      addLfo(70, 0.021, filter.frequency)
    }

    if (id === 'nocturne') {
      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 1150
      filter.Q.value = 0.6
      filter.connect(gain)
      const pad: Array<[number, number]> = [
        [146.83, 0.16],
        [220, 0.1],
        [293.66, 0.075],
        [329.63, 0.05],
      ]
      for (const [frequency, level] of pad) {
        const osc = ctx.createOscillator()
        osc.type = 'triangle'
        osc.frequency.value = frequency
        osc.detune.value = (Math.random() - 0.5) * 9
        const voiceGain = ctx.createGain()
        voiceGain.gain.value = level
        osc.connect(voiceGain)
        voiceGain.connect(filter)
        osc.start()
        chain.oscillators.push(osc)
      }
      addLfo(0.055, 0.035, gain.gain)
      addLfo(340, 0.018, filter.frequency)
    }

    if (id === 'rain' && this.noise) {
      const source = ctx.createBufferSource()
      source.buffer = this.noise
      source.loop = true
      const highpass = ctx.createBiquadFilter()
      highpass.type = 'highpass'
      highpass.frequency.value = 760
      const lowpass = ctx.createBiquadFilter()
      lowpass.type = 'lowpass'
      lowpass.frequency.value = 7200
      const band = ctx.createBiquadFilter()
      band.type = 'bandpass'
      band.frequency.value = 2600
      band.Q.value = 0.5
      const body = ctx.createGain()
      body.gain.value = 0.5
      source.connect(highpass)
      highpass.connect(lowpass)
      lowpass.connect(band)
      band.connect(body)
      body.connect(gain)
      source.start()
      chain.sources.push(source)
      addLfo(0.035, 0.09, gain.gain)
    }

    if (id === 'shimmer') {
      const delay = ctx.createDelay(2)
      delay.delayTime.value = 0.42
      const feedback = ctx.createGain()
      feedback.gain.value = 0.46
      const damp = ctx.createBiquadFilter()
      damp.type = 'lowpass'
      damp.frequency.value = 2400

      delay.connect(damp)
      damp.connect(feedback)
      feedback.connect(delay)
      damp.connect(gain)

      for (const [frequency, level] of [
        [1046.5, 0.05],
        [1567.98, 0.028],
      ] as Array<[number, number]>) {
        const osc = ctx.createOscillator()
        osc.type = 'sine'
        osc.frequency.value = frequency
        const voiceGain = ctx.createGain()
        voiceGain.gain.value = level
        osc.connect(voiceGain)
        voiceGain.connect(delay)
        voiceGain.connect(gain)
        osc.start()
        chain.oscillators.push(osc)
      }
      addLfo(0.000045, 0.07, delay.delayTime)
    }

    return chain
  }

  async enable(): Promise<void> {
    if (this.suspendTimer !== null) {
      window.clearTimeout(this.suspendTimer)
      this.suspendTimer = null
    }
    if (!this.ctx) this.build()
    if (!this.ctx) return
    try {
      await this.ctx.resume()
    } catch {
      return
    }
    this.running = true
    this.emitEnabled()
    this.apply(this.levels, this.masterLevel, true)
  }

  disable(): void {
    this.running = false
    this.emitEnabled()
    if (!this.ctx || !this.master) return
    const now = this.ctx.currentTime
    this.master.gain.cancelScheduledValues(now)
    this.master.gain.setTargetAtTime(0, now, 0.18)
    if (this.suspendTimer !== null) window.clearTimeout(this.suspendTimer)
    this.suspendTimer = window.setTimeout(() => {
      if (!this.running) void this.ctx?.suspend()
    }, 700)
  }

  setLevels(levels: Partial<Record<LayerId, number>>, master: number): void {
    this.levels = { ...this.levels, ...levels }
    this.masterLevel = master
    this.apply(this.levels, master, false)
  }

  private apply(levels: Record<LayerId, number>, master: number, immediate: boolean): void {
    if (!this.ctx || !this.master || !this.running) return
    const now = this.ctx.currentTime
    const target = master * 0.9
    const glide = immediate ? 0.4 : 0.22
    this.master.gain.cancelScheduledValues(now)
    this.master.gain.setTargetAtTime(target, now, glide)

    for (const id of LAYER_IDS) {
      const value = levels[id] ?? 0
      if (value > 0.002 && !this.chains.has(id)) {
        const chain = this.createLayer(id)
        if (chain) this.chains.set(id, chain)
      }
      const chain = this.chains.get(id)
      if (!chain) continue
      chain.gain.gain.cancelScheduledValues(now)
      chain.gain.gain.setTargetAtTime(value * LAYER_TRIM[id], now, glide)
    }
  }

  /** Smoothed RMS level, used by the orb shader. */
  level(): number {
    if (!this.running || !this.analyser || !this.samples) return 0
    this.analyser.getByteTimeDomainData(this.samples)
    let sum = 0
    for (let i = 0; i < this.samples.length; i += 1) {
      const value = (this.samples[i] - 128) / 128
      sum += value * value
    }
    return Math.min(1, Math.sqrt(sum / this.samples.length) * 5.5)
  }

  /** A three-note bell when a session reaches its target. */
  chime(): void {
    if (!this.running || !this.ctx || !this.master) return
    const ctx = this.ctx
    const start = ctx.currentTime + 0.05
    const notes = [523.25, 783.99, 1046.5]
    notes.forEach((frequency, index) => {
      const osc = ctx.createOscillator()
      osc.type = 'sine'
      osc.frequency.value = frequency
      const gain = ctx.createGain()
      const at = start + index * 0.22
      gain.gain.setValueAtTime(0.0001, at)
      gain.gain.exponentialRampToValueAtTime(0.16, at + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 2.6)
      osc.connect(gain)
      gain.connect(this.master!)
      osc.start(at)
      osc.stop(at + 2.8)
    })
  }

  applySettings(settings: Settings): void {
    this.setLevels(settings.layers, settings.master)
  }
}

export const audio = new Atmosphere()
export const LAYER_FADE = FADE

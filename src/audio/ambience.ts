export type AmbienceMode = 'day' | 'evening'

const FADE = 1.1

interface ChordSpec {
  bass: number
  tones: number[]
}

// A ii–V–I–VI turnaround (Dm9 · G13 · Cmaj9 · A7), the classic smooth-jazz
// lounge progression — played as warm Rhodes-style chords with a soft bass
// and brushed hi-hats, looping continuously.
const PROGRESSION: ChordSpec[] = [
  { bass: 73.42, tones: [174.61, 220.0, 261.63, 329.63] }, // Dm9
  { bass: 98.0, tones: [246.94, 293.66, 349.23, 440.0] }, // G13
  { bass: 65.41, tones: [164.81, 196.0, 246.94, 293.66] }, // Cmaj9
  { bass: 110.0, tones: [277.18, 329.63, 392.0] }, // A7
]

function makeReverbImpulse(ctx: AudioContext, seconds = 2.3): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds)
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch)
    for (let i = 0; i < length; i++) {
      const decay = Math.pow(1 - i / length, 2.4)
      data[i] = (Math.random() * 2 - 1) * decay
    }
  }
  return buffer
}

/** Two slightly detuned sines + a slow tremolo = a cheap but convincing Rhodes-ish tone. */
function playTone(
  ctx: AudioContext,
  dest: AudioNode,
  freq: number,
  start: number,
  dur: number,
  opts: { gain: number; attack?: number; release?: number; tremolo?: boolean },
) {
  const { gain, attack = 0.25, release = 0.9, tremolo = false } = opts
  const voice = ctx.createGain()
  voice.gain.setValueAtTime(0, start)
  voice.gain.linearRampToValueAtTime(gain, start + attack)
  voice.gain.setValueAtTime(gain, start + dur - release)
  voice.gain.linearRampToValueAtTime(0, start + dur)
  voice.connect(dest)

  for (const detune of [-3, 3]) {
    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.value = freq
    osc.detune.value = detune
    osc.connect(voice)
    osc.start(start)
    osc.stop(start + dur + 0.05)
  }

  if (tremolo) {
    const trem = ctx.createOscillator()
    trem.type = 'sine'
    trem.frequency.value = 4.6
    const tremDepth = ctx.createGain()
    tremDepth.gain.value = gain * 0.18
    trem.connect(tremDepth)
    tremDepth.connect(voice.gain)
    trem.start(start)
    trem.stop(start + dur + 0.05)
  }
}

function playBrush(ctx: AudioContext, dest: AudioNode, start: number, gain: number) {
  const dur = 0.05
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1

  const src = ctx.createBufferSource()
  src.buffer = buffer

  const band = ctx.createBiquadFilter()
  band.type = 'bandpass'
  band.frequency.value = 7200
  band.Q.value = 0.6

  const env = ctx.createGain()
  env.gain.setValueAtTime(gain, start)
  env.gain.exponentialRampToValueAtTime(0.0001, start + dur)

  src.connect(band)
  band.connect(env)
  env.connect(dest)
  src.start(start)
  src.stop(start + dur + 0.01)
}

interface ModeParams {
  bpm: number
  lowpassHz: number
  chordGain: number
  bassGain: number
  brushGain: number
}

const MODE_PARAMS: Record<AmbienceMode, ModeParams> = {
  day: { bpm: 80, lowpassHz: 3400, chordGain: 0.09, bassGain: 0.16, brushGain: 0.025 },
  evening: { bpm: 66, lowpassHz: 2000, chordGain: 0.08, bassGain: 0.15, brushGain: 0.018 },
}

class RoomAmbience {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private mixBus: BiquadFilterNode | null = null
  private mode: AmbienceMode = 'day'
  private _enabled = false
  private loopTimer: ReturnType<typeof setTimeout> | null = null
  private chordIndex = 0

  get enabled() {
    return this._enabled
  }

  private ensureGraph() {
    if (this.ctx) return
    const ctx = new AudioContext()

    const lowpass = ctx.createBiquadFilter()
    lowpass.type = 'lowpass'
    lowpass.Q.value = 0.2

    const convolver = ctx.createConvolver()
    convolver.buffer = makeReverbImpulse(ctx)

    const dry = ctx.createGain()
    dry.gain.value = 0.8
    const wet = ctx.createGain()
    wet.gain.value = 0.28

    const master = ctx.createGain()
    master.gain.value = 0

    lowpass.connect(dry)
    dry.connect(master)
    lowpass.connect(convolver)
    convolver.connect(wet)
    wet.connect(master)
    master.connect(ctx.destination)

    this.ctx = ctx
    this.mixBus = lowpass
    this.master = master
  }

  private scheduleLoop() {
    if (!this.ctx || !this.mixBus) return
    const params = MODE_PARAMS[this.mode]
    this.mixBus.frequency.setTargetAtTime(params.lowpassHz, this.ctx.currentTime, 0.6)

    const beat = 60 / params.bpm
    const barDur = beat * 4
    const startTime = this.ctx.currentTime + 0.05
    const chord = PROGRESSION[this.chordIndex % PROGRESSION.length]

    playTone(this.ctx, this.mixBus, chord.bass, startTime, barDur, {
      gain: params.bassGain,
      attack: 0.15,
      release: 0.5,
    })
    for (const freq of chord.tones) {
      playTone(this.ctx, this.mixBus, freq, startTime, barDur, {
        gain: params.chordGain,
        attack: 0.4,
        release: 0.9,
        tremolo: true,
      })
    }

    // swung off-beat brushes, four per bar
    const swing = beat * 0.62
    for (let b = 0; b < 4; b++) {
      playBrush(this.ctx, this.mixBus, startTime + b * beat + swing, params.brushGain)
    }

    this.chordIndex++
    this.loopTimer = setTimeout(() => this.scheduleLoop(), barDur * 1000)
  }

  setMode(mode: AmbienceMode) {
    this.mode = mode
    // the running loop reads MODE_PARAMS fresh each bar, so it eases into the
    // new tempo/tone at the next bar boundary rather than cutting over abruptly
  }

  async enable() {
    this.ensureGraph()
    if (!this.ctx || !this.master) return
    if (this.ctx.state === 'suspended') await this.ctx.resume()
    this.master.gain.cancelScheduledValues(this.ctx.currentTime)
    this.master.gain.setTargetAtTime(0.9, this.ctx.currentTime, FADE / 3)
    if (!this.loopTimer) this.scheduleLoop()
    this._enabled = true
  }

  disable() {
    if (!this.ctx || !this.master) {
      this._enabled = false
      return
    }
    this.master.gain.cancelScheduledValues(this.ctx.currentTime)
    this.master.gain.setTargetAtTime(0, this.ctx.currentTime, FADE / 3)
    this._enabled = false
  }

  toggle() {
    if (this._enabled) this.disable()
    else void this.enable()
    return this._enabled
  }

  suspendForBackground() {
    if (this.ctx && this._enabled && this.ctx.state === 'running') void this.ctx.suspend()
  }

  resumeFromBackground() {
    if (this.ctx && this._enabled && this.ctx.state === 'suspended') void this.ctx.resume()
  }

  destroy() {
    if (this.loopTimer) clearTimeout(this.loopTimer)
    this.loopTimer = null
    void this.ctx?.close()
    this.ctx = null
    this.master = null
    this.mixBus = null
    this._enabled = false
    this.chordIndex = 0
  }
}

export const roomAmbience = new RoomAmbience()

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) roomAmbience.suspendForBackground()
    else roomAmbience.resumeFromBackground()
  })
}

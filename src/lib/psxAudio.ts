'use client'

import type { Language } from '@/types/portfolio'
import { PsxSpaceRadioVoice } from './psxVoice'

/**
 * PlayStation 1 (PSX) Cosmic Audio Engine:
 * - Lush, dreamy PS1 SPU-style ambient cosmic soundtrack:
 *   warm detuned maj7/add9 space pads, crystalline Rhodes/bell arpeggios,
 *   deep sub-bass pulse, stereo ping-pong echo, and a custom 2.8s PS1 Hall Convolver Reverb
 * - Modular bilingual (PT-BR & EN-US) Space Radio voice engine (PsxSpaceRadioVoice)
 *   with warm broadcast EQ/compression, auto-ducking BGM, and refined NASA codec squelch SFX
 */
class PsxAudioEngine {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private bgmGain: GainNode | null = null
  private reverbSend: GainNode | null = null
  private reverbNode: ConvolverNode | null = null
  private delayLeft: DelayNode | null = null
  private delayRight: DelayNode | null = null
  private muted = false
  private bgmEnabled = true
  private bgmPlaying = false
  private voiceEnabled = true
  private speaking = false
  private language: Language = 'pt'
  private voicePlayer = new PsxSpaceRadioVoice()
  private currentSectorSpoken: string | null = null
  private currentLangSpoken: Language = 'pt'
  private seqTimer: ReturnType<typeof setInterval> | null = null
  private step = 0
  private unlocked = false
  private listeners: Array<() => void> = []

  public subscribe(fn: () => void) {
    this.listeners.push(fn)
    return () => {
      this.listeners = this.listeners.filter((l) => l !== fn)
    }
  }

  private notify() {
    this.listeners.forEach((fn) => fn())
  }

  /** Creates a lush 2.8s stereo PS1 Cosmic Hall impulse response for ConvolverNode */
  private createCosmicReverbImpulse(ctx: AudioContext, duration = 2.8, decay = 2.4): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * duration)
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate)
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch)
      let lp = 0
      for (let i = 0; i < length; i++) {
        const t = i / length
        const env = Math.pow(1 - t, decay) * (i < 480 ? i / 480 : 1)
        const white = Math.random() * 2 - 1
        // Smooth warm damping so reverb tail feels silky and cosmic (classic PS1 SPU Hall)
        lp = lp * 0.72 + white * 0.28
        data[i] = lp * env * 0.65
      }
    }
    return impulse
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (!AudioCtx) return null
      const ctx = new AudioCtx()
      this.ctx = ctx

      this.masterGain = ctx.createGain()
      this.masterGain.gain.value = this.muted ? 0 : 0.92
      this.masterGain.connect(ctx.destination)

      // Dedicated BGM bus (ducks smoothly when Pedro talks on space radio)
      this.bgmGain = ctx.createGain()
      this.bgmGain.gain.value = 0.42
      this.bgmGain.connect(this.masterGain)

      // Lush PS1 Cosmic Hall Reverb bus
      this.reverbNode = ctx.createConvolver()
      this.reverbNode.buffer = this.createCosmicReverbImpulse(ctx, 2.8, 2.5)
      const reverbWet = ctx.createGain()
      reverbWet.gain.value = 0.48
      this.reverbSend = ctx.createGain()
      this.reverbSend.gain.value = 0.72
      this.reverbSend.connect(this.reverbNode)
      this.reverbNode.connect(reverbWet)
      reverbWet.connect(this.bgmGain)

      // Gentle stereo space echo for shimmering Rhodes chimes
      this.delayLeft = ctx.createDelay(1.0)
      this.delayRight = ctx.createDelay(1.0)
      this.delayLeft.delayTime.value = 0.375
      this.delayRight.delayTime.value = 0.5625

      const delayFilter = ctx.createBiquadFilter()
      delayFilter.type = 'lowpass'
      delayFilter.frequency.value = 1900

      const delayFb = ctx.createGain()
      delayFb.gain.value = 0.32

      const delayOut = ctx.createGain()
      delayOut.gain.value = 0.28

      this.delayLeft.connect(delayFilter)
      delayFilter.connect(this.delayRight)
      this.delayRight.connect(delayFb)
      delayFb.connect(this.delayLeft)

      this.delayLeft.connect(delayOut)
      this.delayRight.connect(delayOut)
      delayOut.connect(this.bgmGain)
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }

  public isUnlocked() {
    return this.unlocked
  }

  public isMuted() {
    return this.muted
  }

  public isBgmPlaying() {
    return this.bgmPlaying && !this.muted
  }

  public isSpeaking() {
    return this.speaking
  }

  public isVoiceEnabled() {
    return this.voiceEnabled && !this.muted
  }

  public setLanguage(lang: Language) {
    this.language = lang
  }

  /** Attempt immediate autoplay on load; leaves unlocked=false if browser blocks until first gesture */
  public tryAutoStart(initialSectorId: string, lang?: Language) {
    if (typeof window === 'undefined') return
    if (lang) this.language = lang
    const ctx = this.ensureContext()
    if (ctx && ctx.state === 'running') {
      this.unlocked = true
      if (this.bgmEnabled && !this.muted && !this.bgmPlaying) {
        this.startSequencer()
      }
      if (this.voiceEnabled && !this.muted) {
        this.playRadioVoice(initialSectorId, true, this.language)
      }
      this.notify()
      return
    }
    this.voicePlayer.play(
      initialSectorId,
      this.language,
      ctx,
      this.masterGain,
      {
        onStart: () => {
          this.unlocked = true
          this.speaking = true
          if (this.bgmEnabled && !this.muted && !this.bgmPlaying) {
            this.startSequencer()
          }
          this.duckBgm(true)
          this.notify()
        },
        onEnd: () => {
          this.speaking = false
          this.duckBgm(false)
          this.playRadioSquelch(false)
          this.notify()
        },
        onError: () => {
          this.speaking = false
          this.notify()
        },
      },
      120,
    )
  }

  /** Unlock audio cleanly on first gesture and start lush cosmic BGM + voice */
  public unlockAndStart(initialSectorId?: string, lang?: Language) {
    if (lang) this.language = lang
    const ctx = this.ensureContext()
    this.unlocked = true
    if (ctx && ctx.state === 'suspended') {
      ctx
        .resume()
        .then(() => {
          if (this.bgmEnabled && !this.muted && !this.bgmPlaying) {
            this.startSequencer()
          }
          if (initialSectorId && this.voiceEnabled && !this.muted) {
            this.playRadioVoice(initialSectorId, true, this.language)
          }
          this.notify()
        })
        .catch(() => {})
    } else {
      if (this.bgmEnabled && !this.muted && !this.bgmPlaying) {
        this.startSequencer()
      }
      if (initialSectorId && this.voiceEnabled && !this.muted) {
        this.playRadioVoice(initialSectorId, true, this.language)
      }
      this.notify()
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.92, this.ctx.currentTime, 0.05)
    }
    if (muted) {
      this.stopSequencer()
      this.stopVoice()
    } else if (this.bgmEnabled) {
      this.startSequencer()
    }
    this.notify()
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted)
    if (!this.muted) {
      this.playConfirm()
    }
    return this.muted
  }

  public toggleBgm(): boolean {
    this.ensureContext()
    this.unlocked = true
    if (this.muted) {
      this.muted = false
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(0.92, this.ctx.currentTime, 0.05)
      }
    }
    if (this.bgmPlaying) {
      this.bgmEnabled = false
      this.stopSequencer()
    } else {
      this.bgmEnabled = true
      this.startSequencer()
    }
    this.notify()
    return this.bgmPlaying
  }

  public toggleVoice(): boolean {
    this.voiceEnabled = !this.voiceEnabled
    if (!this.voiceEnabled) {
      this.stopVoice()
    }
    this.notify()
    return this.voiceEnabled
  }

  private duckBgm(ducked: boolean) {
    if (!this.bgmGain || !this.ctx) return
    const target = ducked ? 0.16 : 0.42
    this.bgmGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.18)
  }

  public stopVoice() {
    this.voicePlayer.stop()
    if (this.speaking) {
      this.speaking = false
      this.duckBgm(false)
      this.notify()
    }
  }

  /**
   * Plays Astronaut Pedro's natural bilingual (PT-BR / EN-US) space-radio narration for a sector,
   * routed through PsxSpaceRadioVoice with warm broadcast modulation and refined NASA codec SFX.
   */
  public playRadioVoice(sectorId: string, forceReplay = false, lang?: Language) {
    if (typeof window === 'undefined') return
    if (lang) this.language = lang
    const activeLang = this.language
    if (this.muted || !this.voiceEnabled) return
    if (
      !forceReplay &&
      this.currentSectorSpoken === sectorId &&
      this.currentLangSpoken === activeLang &&
      this.speaking
    ) {
      return
    }

    const ctx = this.ensureContext()
    this.stopVoice()
    this.currentSectorSpoken = sectorId
    this.currentLangSpoken = activeLang

    this.playRadioSquelch(true)
    this.duckBgm(true)

    this.voicePlayer.play(
      sectorId,
      activeLang,
      ctx,
      this.masterGain,
      {
        onStart: () => {
          this.speaking = true
          this.notify()
        },
        onEnd: () => {
          this.speaking = false
          this.duckBgm(false)
          this.playRadioSquelch(false)
          this.notify()
        },
        onError: () => {
          this.speaking = false
          this.duckBgm(false)
          this.notify()
        },
      },
      160,
    )
  }

  /** Lush detuned PS1 cosmic synth pad voice (silky swell + lowpass filter sweep + reverb) */
  private playSpacePad(freq: number, duration: number, volume = 0.055) {
    if (!this.ctx || !this.bgmGain || !this.reverbSend) return
    const now = this.ctx.currentTime

    const oscA = this.ctx.createOscillator()
    const oscB = this.ctx.createOscillator()
    oscA.type = 'triangle'
    oscB.type = 'sine'
    oscA.frequency.setValueAtTime(freq, now)
    oscB.frequency.setValueAtTime(freq * 1.0035, now) // Warm analog chorus detune

    const filter = this.ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(520, now)
    filter.frequency.linearRampToValueAtTime(1150, now + duration * 0.45)
    filter.frequency.exponentialRampToValueAtTime(440, now + duration)
    filter.Q.value = 0.9

    const gain = this.ctx.createGain()
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.linearRampToValueAtTime(volume, now + duration * 0.28)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)

    oscA.connect(filter)
    oscB.connect(filter)
    filter.connect(gain)
    gain.connect(this.bgmGain)
    gain.connect(this.reverbSend)

    oscA.start(now)
    oscB.start(now)
    oscA.stop(now + duration + 0.08)
    oscB.stop(now + duration + 0.08)
  }

  /** Dreamy crystalline PS1 electric-piano / celesta bell chime (FM shimmer + stereo space echo) */
  private playCosmicBell(freq: number, duration: number, volume = 0.085, delay = 0) {
    if (!this.ctx || !this.bgmGain || !this.reverbSend || !this.delayLeft || freq <= 0) return
    const now = this.ctx.currentTime + delay

    const carrier = this.ctx.createOscillator()
    const mod = this.ctx.createOscillator()
    const modGain = this.ctx.createGain()

    carrier.type = 'sine'
    carrier.frequency.setValueAtTime(freq, now)

    // Subtle 2x harmonic FM shimmer for glossy PS1 JRPG Rhodes/crystal tone
    mod.type = 'sine'
    mod.frequency.setValueAtTime(freq * 2.0, now)
    modGain.gain.setValueAtTime(freq * 0.26, now)
    modGain.gain.exponentialRampToValueAtTime(0.01, now + duration * 0.45)

    const env = this.ctx.createGain()
    env.gain.setValueAtTime(0.0001, now)
    env.gain.linearRampToValueAtTime(volume, now + 0.018)
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration)

    mod.connect(modGain)
    modGain.connect(carrier.frequency)
    carrier.connect(env)

    env.connect(this.bgmGain)
    env.connect(this.reverbSend)
    env.connect(this.delayLeft)

    carrier.start(now)
    mod.start(now)
    carrier.stop(now + duration + 0.06)
    mod.stop(now + duration + 0.06)
  }

  /** Warm deep sub-bass pulse gliding underneath the space pads */
  private playSubBass(freq: number, duration: number, volume = 0.12) {
    if (!this.ctx || !this.bgmGain || freq <= 0) return
    const now = this.ctx.currentTime

    const osc = this.ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, now)

    const overtone = this.ctx.createOscillator()
    overtone.type = 'triangle'
    overtone.frequency.setValueAtTime(freq * 2, now)

    const filter = this.ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(280, now)

    const gain = this.ctx.createGain()
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.linearRampToValueAtTime(volume, now + 0.08)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)

    const subMix = this.ctx.createGain()
    subMix.gain.value = 0.25

    osc.connect(filter)
    overtone.connect(subMix)
    subMix.connect(filter)
    filter.connect(gain)
    gain.connect(this.bgmGain)

    osc.start(now)
    overtone.start(now)
    osc.stop(now + duration + 0.05)
    overtone.stop(now + duration + 0.05)
  }

  /**
   * Lush PlayStation 1 Cosmic Ambient Sequencer (80 BPM, dreamy space-lounge progression):
   * Inspired by PS1 BIOS ambience, Final Fantasy VII Lifestream, and Chrono Cross starlight pads.
   */
  private startSequencer() {
    if (this.bgmPlaying) return
    const ctx = this.ensureContext()
    if (!ctx || !this.bgmGain) return

    this.bgmPlaying = true

    // 4-bar dreamy progression: Fmaj7 -> G6 -> Em7 -> Am9
    const chords: number[][] = [
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 329.63], // G6
      [164.81, 196.0, 246.94, 293.66], // Em7
      [220.0, 261.63, 329.63, 392.0], // Am7/9
    ]

    const bassRoots: number[] = [87.31, 98.0, 82.41, 110.0]

    // Sparse, airy crystalline starlight melody (never busy or annoying!)
    const melody: number[] = [
      659.25, 0, 523.25, 0, 0, 587.33, 0, 659.25,
      783.99, 0, 0, 659.25, 587.33, 0, 0, 0,
      587.33, 0, 493.88, 0, 0, 523.25, 0, 587.33,
      659.25, 0, 523.25, 0, 440.0, 0, 0, 0,
    ]

    // Gentle glittering harmonic accents
    const sparkle: number[] = [
      0, 0, 0, 1046.5, 0, 0, 987.77, 0,
      0, 0, 1174.66, 0, 0, 0, 987.77, 0,
      0, 0, 0, 987.77, 0, 0, 880.0, 0,
      0, 0, 1046.5, 0, 0, 0, 783.99, 0,
    ]

    const tick = () => {
      if (!this.bgmPlaying || this.muted || !this.ctx || !this.bgmGain) return
      if (typeof document !== 'undefined' && document.hidden) return
      if (this.ctx.state === 'suspended') return

      const s = this.step % 32
      const bar = Math.floor(s / 8)

      // Lush stereo pad chord at the start of every 8-step bar (~3.0s)
      if (s % 8 === 0) {
        chords[bar].forEach((freq) => this.playSpacePad(freq, 3.4, 0.044))
        this.playSubBass(bassRoots[bar], 2.9, 0.13)
      }

      // Soft mid-bar sub-bass harmonic breath
      if (s % 8 === 4) {
        this.playSubBass(bassRoots[bar] * 1.5, 1.5, 0.06)
      }

      // Dreamy crystal Rhodes melody
      if (melody[s] > 0) {
        this.playCosmicBell(melody[s], 1.35, 0.072)
      }

      // Subtle high starlight sparkle
      if (sparkle[s] > 0) {
        this.playCosmicBell(sparkle[s], 0.9, 0.028, 0.05)
      }

      this.step++
    }

    tick()
    this.seqTimer = setInterval(tick, 375) // Relaxed 80 BPM eighth-note cosmic pulse
    this.notify()
  }

  private stopSequencer() {
    this.bgmPlaying = false
    if (this.seqTimer) {
      clearInterval(this.seqTimer)
      this.seqTimer = null
    }
    this.notify()
  }

  private playSfx(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0,
    endFreq?: number,
    sendReverb = true,
  ) {
    if (this.muted) return
    const ctx = this.ensureContext()
    if (!ctx || !this.masterGain) return

    const now = ctx.currentTime + delay
    const osc = ctx.createOscillator()
    const filter = ctx.createBiquadFilter()
    const gain = ctx.createGain()

    osc.type = type
    osc.frequency.setValueAtTime(freq, now)
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration)
    }

    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(2800, now)

    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.linearRampToValueAtTime(volume, now + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)

    osc.connect(filter)
    filter.connect(gain)
    gain.connect(this.masterGain)
    if (sendReverb && this.reverbSend) {
      gain.connect(this.reverbSend)
    }

    osc.start(now)
    osc.stop(now + duration + 0.04)
  }

  /** Refined soft NASA / PS1 codec chirp (warm, never harsh static) */
  public playRadioSquelch(opening: boolean) {
    if (this.muted) return
    const ctx = this.ensureContext()
    if (!ctx || !this.masterGain) return

    const duration = 0.065
    const bufferSize = Math.floor(ctx.sampleRate * duration)
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 1.8)
    }
    const noise = ctx.createBufferSource()
    noise.buffer = buffer

    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = 1650
    bp.Q.value = 2.0

    const g = ctx.createGain()
    g.gain.value = 0.028

    noise.connect(bp)
    bp.connect(g)
    g.connect(this.masterGain)
    noise.start()

    if (opening) {
      this.playSfx(1046.5, 0.07, 'sine', 0.05, 0.02)
      this.playSfx(1318.5, 0.09, 'sine', 0.05, 0.075)
    } else {
      this.playSfx(1318.5, 0.07, 'sine', 0.045, 0.015)
      this.playSfx(987.77, 0.1, 'sine', 0.045, 0.075)
    }
  }

  public playCursor() {
    this.playSfx(740, 0.055, 'sine', 0.04, 0, 920)
  }

  public playConfirm() {
    this.playSfx(587.33, 0.1, 'sine', 0.07, 0)
    this.playSfx(880, 0.18, 'triangle', 0.075, 0.06)
  }

  public playBack() {
    this.playSfx(440, 0.09, 'sine', 0.05, 0, 293.66)
  }

  public playEmote() {
    this.playSfx(523.25, 0.12, 'sine', 0.06, 0)
    this.playSfx(659.25, 0.14, 'triangle', 0.065, 0.065)
    this.playSfx(1046.5, 0.28, 'sine', 0.07, 0.13)
  }

  public playBootChime() {
    if (this.muted) return
    const ctx = this.ensureContext()
    if (!ctx) return
    // Iconic warm PS1 cosmic swell chord!
    ;[174.61, 261.63, 329.63, 440.0, 659.25].forEach((freq, idx) => {
      this.playSfx(freq, 1.35, idx % 2 === 0 ? 'triangle' : 'sine', 0.052, idx * 0.055)
    })
  }

  public playThruster() {
    if (this.muted) return
    const ctx = this.ensureContext()
    if (!ctx || !this.masterGain) return

    const duration = 0.42
    const bufferSize = Math.floor(ctx.sampleRate * duration)
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    let lp = 0
    for (let i = 0; i < bufferSize; i++) {
      lp = lp * 0.8 + (Math.random() * 2 - 1) * 0.2
      data[i] = lp * (1 - i / bufferSize)
    }

    const noise = ctx.createBufferSource()
    noise.buffer = buffer

    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(480, ctx.currentTime)
    filter.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + duration)

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.085, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)

    noise.connect(filter)
    filter.connect(gain)
    gain.connect(this.masterGain)
    noise.start()
  }

  public playSectorUnlock() {
    this.playSfx(523.25, 0.12, 'sine', 0.045, 0)
    this.playSfx(659.25, 0.14, 'sine', 0.05, 0.07)
    this.playSfx(783.99, 0.16, 'triangle', 0.055, 0.14)
    this.playSfx(1046.5, 0.3, 'sine', 0.06, 0.21)
  }

  public playMoonLanding() {
    const notes = [392.0, 523.25, 659.25, 783.99, 1046.5]
    notes.forEach((n, idx) => {
      this.playSfx(n, 0.45, idx % 2 === 0 ? 'triangle' : 'sine', 0.07, idx * 0.09)
    })
  }
}

export const psxAudio = new PsxAudioEngine()

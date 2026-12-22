'use client'

import type { Language } from '@/types/portfolio'

export const PEDRO_RADIO_SCRIPTS: Record<string, { pt: string; en: string }> = {
  'earth-launchpad': {
    pt: 'Oi! Eu sou o Astronauta Pedro, desenvolvedor mobile, e esse aqui é o meu perfil espacial. Role para cima para decolar comigo da Terra até o topo da Lua e conhecer a minha trajetória.',
    en: 'Hi! I am Astronaut Pedro, a mobile developer, and this is my space profile. Scroll UP to launch with me from Earth to the top of the Moon and explore my journey.',
  },
  'stratosphere-origin': {
    pt: 'Atravessando a estratosfera! Tudo começou na PUC Goiás, em Análise e Desenvolvimento de Sistemas, onde conquistei o 1º lugar no I HACKA PUC — dando origem ao aplicativo PetWiz.',
    en: 'Crossing the stratosphere! It all began at PUC Goiás in Systems Analysis & Development, where I won 1st place at I HACKA PUC — sparking the PetWiz mobile app.',
  },
  'orbit-stack': {
    pt: 'Órbita baixa atingida! Aqui flutuam as tecnologias que uso no dia a dia: Flutter e Dart desde 2022, Clean Architecture, Server-Driven UI, testes Golden, Swift, Kotlin e publicação nas lojas.',
    en: 'Low orbit reached! Orbiting around us is my daily tech arsenal: Flutter & Dart since 2022, Clean Architecture, Server-Driven UI, Golden Tests, Swift, Kotlin, and app store releases.',
  },
  'career-belt': {
    pt: 'Subindo pelo cinturão da minha carreira: passei pela Ubistart, Megaleios e Sankhya no projeto BIA 2.0. Hoje atuo na Avanade para o Grupo XP, evoluindo um Design System white-label para 15+ segmentos e soluções antifraude.',
    en: 'Climbing my career belt: from Ubistart, Megaleios, and Sankhya (BIA 2.0) to Avanade for Grupo XP Inc., evolving a white-label Design System for 15+ industries and anti-fraud solutions.',
  },
  'nebula-projects': {
    pt: 'Entramos na nebulosa dos meus projetos autorais! O Kiwi Manga, com mais de 50 mil downloads na Google Play, o Wealt para finanças pessoais, e o DojoFlow, projeto open source no GitHub.',
    en: 'Entering the nebula of my independent apps! Kiwi Manga with 50K+ downloads on Google Play, Wealt for personal finance, and DojoFlow open-source on GitHub.',
  },
  'lunar-codec': {
    pt: 'Sinal de rádio detectado em órbita lunar! Ao longo dessa jornada, trabalhei com gestores, professores e engenheiros incríveis que deixaram recomendações sobre nossa colaboração.',
    en: 'Radio signal detected in lunar orbit! Along this mission I worked with awesome managers, professors, and engineers who shared recommendations about our teamwork.',
  },
  'moon-contact': {
    pt: 'Pouso lunar concluído! Chegamos ao topo da Lua. Foi um prazer conhecer você nessa viagem. Se deseja saber mais sobre mim ou conversar sobre um novo desafio, acesse meu LinkedIn logo aqui!',
    en: 'Lunar landing complete! We reached the top of the Moon. It was a pleasure meeting you on this journey. Want to know more? Visit my LinkedIn right here!',
  },
}

const VOICE_CACHE_VERSION = 'v4'

export function getVoiceTrackUrl(sectorId: string, language: Language): string {
  const langDir = language === 'en' ? 'en' : 'pt'
  return `/audio/${langDir}/${sectorId}.mp3?${VOICE_CACHE_VERSION}`
}

export interface VoicePlaybackCallbacks {
  onStart: () => void
  onEnd: () => void
  onError: () => void
}

/**
 * Modular Bilingual Space-Radio Voice Module:
 * - Plays pre-rendered free neural PT-BR and EN-US narration tracks (/audio/pt|en/<sector>.mp3)
 * - Routes audio through a warm Web Audio broadcast chain (high-pass + presence EQ + gentle
 *   helmet air roll-off + smooth dynamics compressor) so voice stays crisp and natural on both
 *   mobile speakers and desktop headphones
 * - Falls back gracefully to Web Speech API if an MP3 cannot be loaded
 */
export class PsxSpaceRadioVoice {
  private audioEl: HTMLAudioElement | null = null
  private sourceNode: MediaElementAudioSourceNode | null = null
  private chainConnected = false
  private playSeq = 0
  private pendingTimer: ReturnType<typeof setTimeout> | null = null
  private speaking = false

  public isSpeaking(): boolean {
    return this.speaking
  }

  private ensureAudioElement(ctx: AudioContext | null, destination: AudioNode | null): HTMLAudioElement {
    if (!this.audioEl) {
      const el = new Audio()
      el.preload = 'auto'
      el.crossOrigin = 'anonymous'
      el.volume = 0.96
      this.audioEl = el
    }

    if (ctx && destination && !this.chainConnected) {
      try {
        this.sourceNode = ctx.createMediaElementSource(this.audioEl)

        // 1. Clean sub-bass rumble filter for phone & laptop clarity
        const highPass = ctx.createBiquadFilter()
        highPass.type = 'highpass'
        highPass.frequency.value = 115

        // 2. Warm vocal presence lift (keeps voice charismatic & intelligible)
        const presence = ctx.createBiquadFilter()
        presence.type = 'peaking'
        presence.frequency.value = 2600
        presence.Q.value = 1.05
        presence.gain.value = 2.8

        // 3. Subtle space-helmet top-end polish (warm, never harsh or tinny)
        const airTrim = ctx.createBiquadFilter()
        airTrim.type = 'lowpass'
        airTrim.frequency.value = 7800

        // 4. Broadcast compressor for even volume across mobile & desktop
        const compressor = ctx.createDynamicsCompressor()
        compressor.threshold.value = -18
        compressor.knee.value = 14
        compressor.ratio.value = 3.2
        compressor.attack.value = 0.006
        compressor.release.value = 0.16

        const voiceGain = ctx.createGain()
        voiceGain.gain.value = 1.08

        this.sourceNode.connect(highPass)
        highPass.connect(presence)
        presence.connect(airTrim)
        airTrim.connect(compressor)
        compressor.connect(voiceGain)
        voiceGain.connect(destination)

        this.chainConnected = true
      } catch {
        // Fallback: direct HTMLAudio playback if MediaElementSource cannot attach
      }
    }

    return this.audioEl
  }

  public stop(): void {
    this.playSeq += 1
    if (this.pendingTimer) {
      clearTimeout(this.pendingTimer)
      this.pendingTimer = null
    }
    if (this.audioEl) {
      try {
        this.audioEl.onplay = null
        this.audioEl.onended = null
        this.audioEl.onerror = null
        this.audioEl.pause()
        this.audioEl.currentTime = 0
      } catch {
        // ignore
      }
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel()
      } catch {
        // ignore
      }
    }
    this.speaking = false
  }

  private playSpeechFallback(
    sectorId: string,
    language: Language,
    seq: number,
    callbacks: VoicePlaybackCallbacks,
  ): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.speaking = false
      callbacks.onError()
      return
    }
    const script = PEDRO_RADIO_SCRIPTS[sectorId]?.[language]
    if (!script) {
      this.speaking = false
      callbacks.onError()
      return
    }
    try {
      window.speechSynthesis.cancel()
      const utter = new SpeechSynthesisUtterance(script)
      utter.lang = language === 'en' ? 'en-US' : 'pt-BR'
      utter.rate = 1.02
      utter.pitch = 1.0
      utter.onstart = () => {
        if (this.playSeq !== seq) return
        this.speaking = true
        callbacks.onStart()
      }
      utter.onend = () => {
        if (this.playSeq !== seq) return
        this.speaking = false
        callbacks.onEnd()
      }
      utter.onerror = () => {
        if (this.playSeq !== seq) return
        this.speaking = false
        callbacks.onError()
      }
      window.speechSynthesis.speak(utter)
    } catch {
      this.speaking = false
      callbacks.onError()
    }
  }

  public play(
    sectorId: string,
    language: Language,
    ctx: AudioContext | null,
    destination: AudioNode | null,
    callbacks: VoicePlaybackCallbacks,
    delayMs = 150,
  ): void {
    if (typeof window === 'undefined') return
    this.stop()

    const seq = this.playSeq
    const el = this.ensureAudioElement(ctx, destination)
    el.src = getVoiceTrackUrl(sectorId, language)
    el.load()

    el.onplay = () => {
      if (this.playSeq !== seq) return
      this.speaking = true
      callbacks.onStart()
    }

    el.onended = () => {
      if (this.playSeq !== seq) return
      this.speaking = false
      callbacks.onEnd()
    }

    el.onerror = () => {
      if (this.playSeq !== seq) return
      this.playSpeechFallback(sectorId, language, seq, callbacks)
    }

    this.pendingTimer = setTimeout(() => {
      if (this.playSeq !== seq) return
      el.play().catch(() => {
        if (this.playSeq !== seq) return
        this.speaking = false
        callbacks.onError()
      })
    }, delayMs)
  }
}

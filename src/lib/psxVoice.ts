'use client'

import type { Language } from '@/types/portfolio'

export const PEDRO_RADIO_SCRIPTS: Record<string, { pt: string; en: string }> = {
  'earth-launchpad': {
    pt: 'Olá, eu sou o Pedro Henrique, engenheiro mobile. Projeto Design Systems white-label e arquiteturas Server-Driven UI para mais de 15 segmentos do Grupo XP, e levo produtos próprios a mais de 50 mil downloads.',
    en: 'Hi, I am Pedro Henrique, a mobile engineer. I architect white-label Design Systems and Server-Driven UI across 15+ Grupo XP verticals, and ship independent mobile products past 50,000 downloads.',
  },
  'career-belt': {
    pt: 'Na Avanade para o Grupo XP, escalo componentes white-label, Server-Driven UI, Golden Tests e integrações antifraude. Antes disso, conduzi entregas no BIA 2.0 da Sankhya, apps iOS nativos em Swift e modernizações na Megaleios e Ubistart.',
    en: 'At Avanade for Grupo XP, I scale white-label Design System components, Server-Driven UI, Golden Tests, and anti-fraud layers. Previously, I delivered core features for Sankhya BIA 2.0, native Swift iOS apps, and modular Flutter systems.',
  },
  'nebula-projects': {
    pt: 'Em produtos autorais, idealizei e publiquei o Kiwi Manga, que ultrapassou 50 mil downloads orgânicos na Google Play, desenvolvo o app de finanças Wealt e mantenho o DojoFlow em código aberto no GitHub.',
    en: 'On the product side, I architected and launched Kiwi Manga past 50,000 organic Google Play downloads, continue evolving the Wealt personal finance app, and maintain DojoFlow open-source on GitHub.',
  },
  'orbit-stack': {
    pt: 'Minha engenharia combina Flutter, Dart, Swift e Kotlin com Clean Architecture, SDUI, testes automatizados de widget e Golden, observabilidade com Dynatrace e esteiras completas até a App Store e Google Play.',
    en: 'My engineering practice combines Flutter, Dart, Swift, and Kotlin with Clean Architecture, Server-Driven UI, automated Widget and Golden testing, Dynatrace observability, and full App Store and Google Play delivery.',
  },
  'lunar-codec': {
    pt: 'Ao longo da trajetória, recebi recomendações diretas de gestores de projeto, engenheiros e professores, além da formação na PUC Goiás e do primeiro lugar no I HACKA PUC.',
    en: 'Along the way, I have earned direct endorsements from project managers, engineers, and faculty, backed by my Systems Analysis degree at PUC Goiás and a first-place hackathon win.',
  },
  'moon-contact': {
    pt: 'Chegamos ao topo da Lua. Se você busca um engenheiro mobile focado em escala, qualidade e resultado de produto, vamos conversar pelo LinkedIn ou e-mail logo aqui.',
    en: 'We reached the Lunar Summit. If you are looking for a mobile engineer focused on scale, architecture, and product outcomes, let us connect via LinkedIn or email right here.',
  },
}

const VOICE_CACHE_VERSION = 'v5'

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
 * Optional Guided Audio Tour Voice Module:
 * - Off by default; triggered explicitly when the visitor opts into the guided audio tour
 * - Routes pre-rendered PT-BR / EN-US neural tracks through warm broadcast EQ + compression
 * - Supports clean one-click Play / Pause / Stop (never requires holding down)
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

        const highPass = ctx.createBiquadFilter()
        highPass.type = 'highpass'
        highPass.frequency.value = 110

        const presence = ctx.createBiquadFilter()
        presence.type = 'peaking'
        presence.frequency.value = 2600
        presence.Q.value = 1.0
        presence.gain.value = 2.4

        const airTrim = ctx.createBiquadFilter()
        airTrim.type = 'lowpass'
        airTrim.frequency.value = 8400

        const compressor = ctx.createDynamicsCompressor()
        compressor.threshold.value = -18
        compressor.knee.value = 14
        compressor.ratio.value = 3.0
        compressor.attack.value = 0.006
        compressor.release.value = 0.16

        const voiceGain = ctx.createGain()
        voiceGain.gain.value = 1.06

        this.sourceNode.connect(highPass)
        highPass.connect(presence)
        presence.connect(airTrim)
        airTrim.connect(compressor)
        compressor.connect(voiceGain)
        voiceGain.connect(destination)

        this.chainConnected = true
      } catch {
        // Direct playback fallback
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
    delayMs = 120,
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

'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useLanguage } from '@/hooks/useLanguage'
import { psxAudio } from '@/lib/psxAudio'
import { SpaceScene3D, type AstronautEmote, type EmoteSignal } from './SpaceScene3D'
import { PsxHud } from './PsxHud'
import { MemoryCardModal, MISSION_SECTORS } from './MemoryCardModal'
import { MissionOverlay } from './MissionOverlay'

const EMOTE_CYCLE: AstronautEmote[] = ['wave', 'flip', 'boost', 'salute']

export function SpacePortfolioApp() {
  const { language, toggleLanguage, translations } = useLanguage()

  const progressRef = useRef(0) // 0 = Earth Launchpad (bottom), 1 = Moon Summit (top)
  const velocityRef = useRef(0)
  const speakingRef = useRef(false)
  const lastScrollYRef = useRef(0)
  const moonCelebratedRef = useRef(false)
  const emoteIdxRef = useRef(0)
  const activeSectorRef = useRef('earth-launchpad')
  const languageRef = useRef(language)
  languageRef.current = language

  const [progress, setProgress] = useState(0)
  const [activeSectorId, setActiveSectorId] = useState('earth-launchpad')
  const [visitedSectors, setVisitedSectors] = useState<string[]>(['earth-launchpad'])
  const [memoryCardOpen, setMemoryCardOpen] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [audioUnlocked, setAudioUnlocked] = useState(false)
  const [scrollHintVisible, setScrollHintVisible] = useState(false)
  const [readyAtBase, setReadyAtBase] = useState(false)
  const [emoteSignal, setEmoteSignal] = useState<EmoteSignal>({ type: 'wave', seq: 0 })

  // Sync audio state reactively
  useEffect(() => {
    const sync = () => {
      const spk = psxAudio.isSpeaking()
      setSpeaking(spk)
      speakingRef.current = spk
      setAudioUnlocked(psxAudio.isUnlocked())
    }
    sync()
    return psxAudio.subscribe(sync)
  }, [])

  // Keep bilingual audio engine synced with active language & replay current sector if speaking
  useEffect(() => {
    psxAudio.setLanguage(language)
    if (psxAudio.isUnlocked() && psxAudio.isVoiceEnabled() && psxAudio.isSpeaking()) {
      psxAudio.playRadioVoice(activeSectorRef.current, true, language)
    }
  }, [language])

  // Start BGM + Astronaut Pedro speaking immediately on open (with instant unlock on first interaction if browser blocks autoplay)
  useEffect(() => {
    psxAudio.tryAutoStart(activeSectorRef.current, languageRef.current)

    const handleFirstGesture = () => {
      if (!psxAudio.isUnlocked()) {
        psxAudio.unlockAndStart(activeSectorRef.current, languageRef.current)
      }
      window.removeEventListener('pointerdown', handleFirstGesture)
      window.removeEventListener('touchstart', handleFirstGesture)
      window.removeEventListener('wheel', handleFirstGesture)
      window.removeEventListener('keydown', handleFirstGesture)
    }
    window.addEventListener('pointerdown', handleFirstGesture, { passive: true })
    window.addEventListener('touchstart', handleFirstGesture, { passive: true })
    window.addEventListener('wheel', handleFirstGesture, { passive: true })
    window.addEventListener('keydown', handleFirstGesture)
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture)
      window.removeEventListener('touchstart', handleFirstGesture)
      window.removeEventListener('wheel', handleFirstGesture)
      window.removeEventListener('keydown', handleFirstGesture)
    }
  }, [])

  const triggerEmote = useCallback((forced?: AstronautEmote) => {
    psxAudio.unlockAndStart()
    psxAudio.playEmote()
    const nextType = forced ?? EMOTE_CYCLE[emoteIdxRef.current % EMOTE_CYCLE.length]
    emoteIdxRef.current += 1
    setEmoteSignal((prev) => ({ type: nextType, seq: prev.seq + 1 }))
  }, [])

  const markSectorChange = useCallback((sectorId: string) => {
    activeSectorRef.current = sectorId
    setVisitedSectors((prev) => {
      const isNew = !prev.includes(sectorId)
      if (isNew && sectorId === 'moon-contact' && !moonCelebratedRef.current) {
        moonCelebratedRef.current = true
        psxAudio.playMoonLanding()
      } else if (isNew) {
        psxAudio.playSectorUnlock()
      }
      return isNew ? [...prev, sectorId] : prev
    })

    // Play Astronaut Pedro's natural space-radio narration for the newly entered sector!
    if (psxAudio.isUnlocked() && psxAudio.isVoiceEnabled()) {
      psxAudio.playRadioVoice(sectorId, false, languageRef.current)
    }
  }, [])

  const scrollToSector = useCallback((sectorId: string, instant = false) => {
    const el = document.getElementById(sectorId)
    if (!el) return
    el.scrollIntoView({ behavior: instant ? 'auto' : 'smooth', block: 'center' })
  }, [])

  // Start cleanly at the BOTTOM of the mission (Earth Launchpad, Altitude 0 km!)
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual'
    }

    const jumpToBottom = () => {
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
      window.scrollTo({ top: maxScroll, behavior: 'auto' })
      lastScrollYRef.current = maxScroll
      progressRef.current = 0
      setProgress(0)
      setActiveSectorId('earth-launchpad')
      activeSectorRef.current = 'earth-launchpad'
      setReadyAtBase(true)
    }

    jumpToBottom()
    const id1 = requestAnimationFrame(jumpToBottom)
    const t1 = setTimeout(jumpToBottom, 120)

    return () => {
      cancelAnimationFrame(id1)
      clearTimeout(t1)
    }
  }, [])

  // Track bottom-to-top ascension progress, scroll velocity, and active sector
  useEffect(() => {
    let rafThrottle = 0
    let hintTimer: ReturnType<typeof setTimeout> | null = null
    let voiceDebounce: ReturnType<typeof setTimeout> | null = null

    const computeScroll = () => {
      rafThrottle = 0
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      const currentY = window.scrollY
      const norm = Math.max(0, Math.min(1, 1 - currentY / maxScroll))
      const deltaY = lastScrollYRef.current - currentY
      lastScrollYRef.current = currentY

      progressRef.current = norm
      velocityRef.current = Math.max(-1, Math.min(1, deltaY / 85))
      setProgress(norm)

      const centerY = window.innerHeight * 0.5
      let closestId = 'earth-launchpad'
      let closestDist = Infinity
      for (const s of MISSION_SECTORS) {
        const el = document.getElementById(s.id)
        if (!el) continue
        const rect = el.getBoundingClientRect()
        const mid = rect.top + rect.height * 0.5
        const dist = Math.abs(mid - centerY)
        if (dist < closestDist) {
          closestDist = dist
          closestId = s.id
        }
      }

      setActiveSectorId((prev) => {
        if (prev !== closestId) {
          if (voiceDebounce) clearTimeout(voiceDebounce)
          voiceDebounce = setTimeout(() => markSectorChange(closestId), 260)
        }
        return closestId
      })
    }

    const onScroll = () => {
      if (!rafThrottle) {
        rafThrottle = requestAnimationFrame(computeScroll)
      }
    }

    const onWheel = (e: WheelEvent) => {
      if (progressRef.current <= 0.015 && e.deltaY > 12) {
        setScrollHintVisible(true)
        if (hintTimer) clearTimeout(hintTimer)
        hintTimer = setTimeout(() => setScrollHintVisible(false), 2600)
      }
    }

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return
      if (e.key === 'm' || e.key === 'M') {
        psxAudio.playConfirm()
        setMemoryCardOpen((v) => !v)
      } else if (e.key === ' ') {
        e.preventDefault()
        triggerEmote()
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('keydown', onKeyDown)

    return () => {
      if (rafThrottle) cancelAnimationFrame(rafThrottle)
      if (hintTimer) clearTimeout(hintTimer)
      if (voiceDebounce) clearTimeout(voiceDebounce)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [markSectorChange, triggerEmote])

  const handleStartMission = useCallback(() => {
    if (!psxAudio.isUnlocked()) {
      psxAudio.unlockAndStart('earth-launchpad', languageRef.current)
      psxAudio.playBootChime()
      triggerEmote('wave')
    } else {
      psxAudio.playThruster()
      triggerEmote('boost')
      scrollToSector('stratosphere-origin')
    }
  }, [scrollToSector, triggerEmote])

  const handleStepSector = useCallback(
    (direction: 'up' | 'down') => {
      psxAudio.unlockAndStart()
      const idx = MISSION_SECTORS.findIndex((s) => s.id === activeSectorId)
      if (idx === -1) return
      const nextIdx =
        direction === 'up'
          ? Math.max(0, idx - 1)
          : Math.min(MISSION_SECTORS.length - 1, idx + 1)
      if (nextIdx !== idx) {
        psxAudio.playThruster()
        if (direction === 'up') triggerEmote('boost')
        scrollToSector(MISSION_SECTORS[nextIdx].id)
      } else {
        psxAudio.playCursor()
      }
    },
    [activeSectorId, scrollToSector, triggerEmote],
  )

  return (
    <div
      className={`relative min-h-screen bg-[#090315] text-[#f4efff] transition-opacity duration-300 ${
        readyAtBase ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Full-Screen PlayStation 1 Low-Poly 3D Cosmic World (PSX resolution always active) */}
      <SpaceScene3D
        progressRef={progressRef}
        velocityRef={velocityRef}
        speakingRef={speakingRef}
        retroRes={true}
        emoteSignal={emoteSignal}
      />

      {/* Clickable Right-Stage Hotzone to Trigger Astronaut Pedro Emote Animations! */}
      <button
        type='button'
        onClick={() => triggerEmote()}
        aria-label='Animate Astronaut Pedro'
        title={language === 'en' ? 'Click Astronaut Pedro to animate!' : 'Clique no Astronauta Pedro para animar!'}
        className='fixed bottom-28 right-12 top-8 z-[5] hidden w-[44vw] cursor-pointer bg-transparent lg:block'
      />

      {/* Authentic 1996 CRT Tube TV ("TV de Tubo") Filter Overlay (always active) */}
      <div
        aria-hidden='true'
        className='psx-crt-flicker pointer-events-none fixed inset-0 z-20 overflow-hidden'
      >
        <div className='psx-crt-scanlines absolute inset-0 opacity-75' />
        <div className='psx-crt-beam absolute left-0 right-0' />
        <div className='psx-crt-tube-frame absolute inset-0' />
      </div>

      {/* Vertical Altitude Radar (Desktop) + Iconic PS1 Radio Dialogue Box */}
      <PsxHud
        language={language}
        onToggleLanguage={toggleLanguage}
        progress={progress}
        activeSectorId={activeSectorId}
        visitedSectors={visitedSectors}
        speaking={speaking}
        audioUnlocked={audioUnlocked}
        onReplayVoice={() => {
          if (!psxAudio.isUnlocked()) {
            psxAudio.unlockAndStart(activeSectorId, languageRef.current)
          } else {
            psxAudio.playRadioVoice(activeSectorId, true, languageRef.current)
          }
          triggerEmote('wave')
        }}
        onJumpToSector={(id) => scrollToSector(id)}
        onStepSector={handleStepSector}
        scrollHintVisible={scrollHintVisible}
      />

      {/* Minimal Uncluttered Vertical Waypoints (Moon at top -> Earth at bottom) */}
      <main id='main-content'>
        <MissionOverlay
          language={language}
          t={translations}
          audioUnlocked={audioUnlocked}
          onStartMission={handleStartMission}
          onJumpToSector={(id) => scrollToSector(id)}
          onOpenFullCv={() => setMemoryCardOpen(true)}
        />
      </main>

      {/* On-Demand PS1 Memory Card & Full CV Modal */}
      <MemoryCardModal
        open={memoryCardOpen}
        language={language}
        translations={translations}
        visitedSectors={visitedSectors}
        activeSectorId={activeSectorId}
        onJumpTo={(id) => scrollToSector(id)}
        onClose={() => setMemoryCardOpen(false)}
      />
    </div>
  )
}

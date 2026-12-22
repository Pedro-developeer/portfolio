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

  // Natural top-to-bottom progress: 0 = Earth Launchpad (top), 1 = Moon Summit (bottom)
  const progressRef = useRef(0)
  const velocityRef = useRef(0)
  const speakingRef = useRef(false)
  const lastScrollYRef = useRef(0)
  const emoteIdxRef = useRef(0)
  const activeSectorRef = useRef('earth-launchpad')
  const languageRef = useRef(language)
  languageRef.current = language
  const tourActiveRef = useRef(false)

  const [progress, setProgress] = useState(0)
  const [activeSectorId, setActiveSectorId] = useState('earth-launchpad')
  const [visitedSectors, setVisitedSectors] = useState<string[]>(['earth-launchpad'])
  const [memoryCardOpen, setMemoryCardOpen] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [tourActive, setTourActive] = useState(false) // Strictly OFF by default!
  const [crtOn, setCrtOn] = useState(true) // Refined editorial CRT tube glass ON by default!
  const [retroMode, setRetroMode] = useState(false) // Crisp HD 3D by default (240p PSX optional)!
  const [emoteSignal, setEmoteSignal] = useState<EmoteSignal>({ type: 'wave', seq: 0 })

  tourActiveRef.current = tourActive

  // Sync audio speaking state reactively
  useEffect(() => {
    const sync = () => {
      const spk = psxAudio.isSpeaking()
      setSpeaking(spk)
      speakingRef.current = spk
    }
    sync()
    return psxAudio.subscribe(sync)
  }, [])

  // Keep bilingual audio synced if user toggles language while guided tour is active
  useEffect(() => {
    psxAudio.setLanguage(language)
    if (tourActiveRef.current && psxAudio.isSpeaking()) {
      psxAudio.playRadioVoice(activeSectorRef.current, true, language)
    }
  }, [language])

  const triggerEmote = useCallback((forced?: AstronautEmote) => {
    if (tourActiveRef.current) {
      psxAudio.playEmote()
    }
    const nextType = forced ?? EMOTE_CYCLE[emoteIdxRef.current % EMOTE_CYCLE.length]
    emoteIdxRef.current += 1
    setEmoteSignal((prev) => ({ type: nextType, seq: prev.seq + 1 }))
  }, [])

  const handleToggleTour = useCallback(() => {
    if (!tourActiveRef.current) {
      // Turn ON optional guided audio tour (1 click — starts cleanly!)
      tourActiveRef.current = true
      setTourActive(true)
      psxAudio.setMuted(false)
      psxAudio.unlockAndStart(activeSectorRef.current, languageRef.current)
      triggerEmote('wave')
    } else if (psxAudio.isSpeaking()) {
      // Pause voice cleanly while keeping tour player visible
      psxAudio.stopVoice()
    } else {
      // Resume narration for active section
      psxAudio.setMuted(false)
      psxAudio.playRadioVoice(activeSectorRef.current, true, languageRef.current)
    }
  }, [triggerEmote])

  const handleCloseTour = useCallback(() => {
    tourActiveRef.current = false
    setTourActive(false)
    psxAudio.setMuted(true)
  }, [])

  const markSectorChange = useCallback((sectorId: string) => {
    activeSectorRef.current = sectorId
    setVisitedSectors((prev) => (prev.includes(sectorId) ? prev : [...prev, sectorId]))

    // Only narrate automatically when the visitor explicitly opted into the Guided Audio Tour
    if (tourActiveRef.current) {
      psxAudio.playRadioVoice(sectorId, false, languageRef.current)
    }
  }, [])

  const scrollToSector = useCallback((sectorId: string) => {
    const el = document.getElementById(sectorId)
    if (!el) return
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  // Natural TOP-TO-BOTTOM scroll progress driving the 3D Earth -> Moon ascent!
  useEffect(() => {
    let rafThrottle = 0
    let voiceDebounce: ReturnType<typeof setTimeout> | null = null

    const computeScroll = () => {
      rafThrottle = 0
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      const currentY = window.scrollY
      const norm = Math.max(0, Math.min(1, currentY / maxScroll))
      const deltaY = currentY - lastScrollYRef.current
      lastScrollYRef.current = currentY

      progressRef.current = norm
      velocityRef.current = Math.max(-1, Math.min(1, deltaY / 85))
      setProgress(norm)

      const centerY = window.innerHeight * 0.45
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

    computeScroll()

    const onScroll = () => {
      if (!rafThrottle) {
        rafThrottle = requestAnimationFrame(computeScroll)
      }
    }

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return
      if (e.key === 'm' || e.key === 'M') {
        setMemoryCardOpen((v) => !v)
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('keydown', onKeyDown)

    return () => {
      if (rafThrottle) cancelAnimationFrame(rafThrottle)
      if (voiceDebounce) clearTimeout(voiceDebounce)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [markSectorChange])

  return (
    <div className='relative min-h-screen bg-[#05070c] text-[#f8fafc]'>
      {/* Full-Screen HD Studio 3D Space Ascent & Sculpted Low-Poly Astronaut Pedro */}
      <SpaceScene3D
        progressRef={progressRef}
        velocityRef={velocityRef}
        speakingRef={speakingRef}
        retroRes={retroMode}
        emoteSignal={emoteSignal}
      />

      {/* Subtle Left Editorial Readability Gradient (keeps typography razor-sharp over deep space) */}
      <div
        aria-hidden='true'
        className='pointer-events-none fixed inset-0 z-[2] bg-gradient-to-r from-[#05070c]/80 via-[#05070c]/35 to-transparent'
      />

      {/* Clickable Right-Stage Hotzone on Desktop to Interact with Astronaut Pedro */}
      <button
        type='button'
        onClick={() => triggerEmote()}
        aria-label={language === 'en' ? 'Animate Astronaut Pedro' : 'Animar Astronauta Pedro'}
        title={language === 'en' ? 'Click Astronaut Pedro to interact' : 'Clique no Astronauta Pedro para interagir'}
        className='fixed bottom-20 right-12 top-16 z-[5] hidden w-[36vw] cursor-pointer bg-transparent lg:block'
      />

      {/* Refined Editorial CRT Monitor Filter (ON by default — toggleable in footer) */}
      {crtOn && (
        <div aria-hidden='true' className='pointer-events-none fixed inset-0 z-20 overflow-hidden'>
          <div className='psx-crt-scanlines absolute inset-0 opacity-80' />
          <div className='psx-crt-beam absolute left-0 right-0' />
          <div className='psx-crt-tube-frame absolute inset-0' />
        </div>
      )}

      {/* Minimal Apple-Style Navbar + Subtle Orbital Rail + Optional Guided Audio Player */}
      <PsxHud
        language={language}
        onToggleLanguage={toggleLanguage}
        progress={progress}
        activeSectorId={activeSectorId}
        visitedSectors={visitedSectors}
        speaking={speaking}
        tourActive={tourActive}
        retroMode={retroMode}
        onToggleTour={handleToggleTour}
        onReplayVoice={() => {
          psxAudio.setMuted(false)
          psxAudio.playRadioVoice(activeSectorId, true, languageRef.current)
          triggerEmote('wave')
        }}
        onCloseTour={handleCloseTour}
        onOpenFullCv={() => setMemoryCardOpen(true)}
        onJumpToSector={scrollToSector}
      />

      {/* Clean, Outcome-Driven Spatial Editorial Sections (Earth -> Moon) */}
      <main id='main-content'>
        <MissionOverlay
          language={language}
          t={translations}
          tourActive={tourActive}
          crtOn={crtOn}
          retroMode={retroMode}
          onToggleTour={handleToggleTour}
          onToggleCrt={() => setCrtOn((v) => !v)}
          onToggleRetroMode={() => setRetroMode((v) => !v)}
          onJumpToSector={scrollToSector}
          onOpenFullCv={() => setMemoryCardOpen(true)}
        />
      </main>

      {/* Clean Structured Full Resume Modal */}
      <MemoryCardModal
        open={memoryCardOpen}
        language={language}
        translations={translations}
        visitedSectors={visitedSectors}
        activeSectorId={activeSectorId}
        onJumpTo={scrollToSector}
        onClose={() => setMemoryCardOpen(false)}
      />
    </div>
  )
}

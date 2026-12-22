'use client'

import { ChevronDown, ChevronUp, RotateCcw } from 'lucide-react'
import type { Language } from '@/types/portfolio'
import { siteConfig } from '@/config/site'
import { psxAudio } from '@/lib/psxAudio'
import { PEDRO_RADIO_SCRIPTS } from '@/lib/psxVoice'
import { AstronautPortrait } from './AstronautPortrait'
import { MISSION_SECTORS } from './MemoryCardModal'

export { PEDRO_RADIO_SCRIPTS }

interface PsxHudProps {
  language: Language
  onToggleLanguage: () => void
  progress: number
  activeSectorId: string
  visitedSectors: string[]
  speaking: boolean
  audioUnlocked: boolean
  onReplayVoice: () => void
  onJumpToSector: (sectorId: string) => void
  onStepSector: (direction: 'up' | 'down') => void
  scrollHintVisible: boolean
}

export function PsxHud({
  language,
  onToggleLanguage,
  progress,
  activeSectorId,
  visitedSectors,
  speaking,
  audioUnlocked,
  onReplayVoice,
  onJumpToSector,
  onStepSector,
  scrollHintVisible,
}: PsxHudProps) {
  const isEn = language === 'en'
  const script = PEDRO_RADIO_SCRIPTS[activeSectorId] ?? PEDRO_RADIO_SCRIPTS['earth-launchpad']
  const isAtMoon = activeSectorId === 'moon-contact'

  return (
    <>
      {/* RIGHT VERTICAL ALTITUDE RADAR (Desktop/Tablet — hidden on mobile to keep viewport clean) */}
      <aside
        aria-label={isEn ? 'Altitude mission radar' : 'Radar vertical de altitude'}
        className='fixed right-2.5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-1.5 sm:right-4 md:flex'
      >
        <button
          type='button'
          onClick={() => onStepSector('up')}
          className='psx-btn-amber h-8 w-8 p-0'
          title={isEn ? 'Ascend toward Moon (↑)' : 'Subir até a Lua (↑)'}
          aria-label={isEn ? 'Ascend toward Moon' : 'Subir até a Lua'}
        >
          <ChevronUp className='h-4 w-4' />
        </button>

        <div className='relative flex flex-col items-center gap-2 border-2 border-[#7c3aed]/80 bg-[#0d0520]/75 px-1.5 py-2.5 backdrop-blur-sm'>
          <div className='pointer-events-none absolute bottom-3 left-1/2 top-3 w-0.5 -translate-x-1/2 bg-[#3d1f78]' />
          <div
            className='pointer-events-none absolute bottom-3 left-1/2 w-1 -translate-x-1/2 bg-gradient-to-t from-[#7c3aed] via-[#c084fc] to-[#ff9e3b] transition-all duration-150'
            style={{ height: `calc(${Math.max(4, Math.min(100, progress * 100))}% - 12px)` }}
          />

          {MISSION_SECTORS.map((sector) => {
            const isActive = sector.id === activeSectorId
            const isVisited = visitedSectors.includes(sector.id)
            return (
              <button
                key={sector.id}
                type='button'
                onMouseEnter={() => psxAudio.playCursor()}
                onClick={() => {
                  psxAudio.playConfirm()
                  onJumpToSector(sector.id)
                }}
                className='group relative z-10 flex items-center justify-center p-0.5'
                title={`${sector.altitudeLabel} · ${isEn ? sector.titleEn : sector.titlePt}`}
                aria-label={isEn ? sector.titleEn : sector.titlePt}
              >
                <span
                  className={`block h-2.5 w-2.5 border-2 transition-transform sm:h-3 sm:w-3 ${
                    isActive
                      ? 'scale-125 border-[#fff3d6] bg-[#ff9e3b] shadow-[0_0_10px_#ff9e3b]'
                      : isVisited
                        ? 'border-[#c4b5fd] bg-[#7c3aed]'
                        : 'border-[#5b33a8] bg-[#160830]'
                  }`}
                />
                <span className='pointer-events-none absolute right-7 hidden whitespace-nowrap border-2 border-[#a78bfa] bg-[#14072d]/95 px-2 py-1 font-pixel text-[8px] text-[#f5f3ff] opacity-0 transition group-hover:opacity-100 lg:block'>
                  {sector.icon} {isEn ? sector.titleEn : sector.titlePt}
                </span>
              </button>
            )
          })}
        </div>

        <button
          type='button'
          onClick={() => onStepSector('down')}
          className='psx-btn h-8 w-8 p-0'
          title={isEn ? 'Descend toward Earth (↓)' : 'Descer para a Terra (↓)'}
          aria-label={isEn ? 'Descend toward Earth' : 'Descer para a Terra'}
        >
          <ChevronDown className='h-4 w-4' />
        </button>
      </aside>

      {/* FRIENDLY UPWARD-SCROLL NUDGE */}
      {scrollHintVisible && (
        <div className='pointer-events-none fixed left-1/2 top-6 z-40 -translate-x-1/2 px-3'>
          <div className='psx-dialogue-box animate-psx-pulse border-[#ff9e3b] px-4 py-2 text-center font-pixel text-[9px] text-[#fff6e5]'>
            ▲ {isEn ? 'SCROLL UP TO FLY TOWARD THE MOON ▲' : 'ROLE PARA CIMA PARA SUBIR ATÉ A LUA ▲'}
          </div>
        </div>
      )}

      {/* THE SINGLE ICONIC PS1 VIDEOGAME RADIO DIALOGUE BOX (Centered Bottom Anchor) */}
      <div className='fixed bottom-2.5 left-1/2 z-30 w-[calc(100vw-1.25rem)] -translate-x-1/2 md:bottom-5 md:w-[min(780px,calc(100vw-6.5rem))]'>
        <div className='psx-dialogue-box p-2.5 sm:p-3.5 md:p-5'>
          <div className='flex items-start gap-2.5 sm:gap-3.5 md:gap-4'>
            {/* Pixel Astronaut Portrait with live comms ring */}
            <div className='relative shrink-0'>
              <div
                className={`border-2 bg-[#120628] p-0.5 transition ${
                  speaking
                    ? 'border-[#5eead4] shadow-[0_0_16px_rgba(94,234,212,0.55)]'
                    : 'border-[#ff9e3b]'
                }`}
              >
                <AstronautPortrait className='h-12 w-12 sm:h-16 sm:w-16 md:h-20 md:w-20' speaking={speaking} />
              </div>
              <span
                className={`mt-1 block text-center font-pixel text-[7px] md:text-[8px] ${
                  speaking ? 'text-[#5eead4]' : 'text-[#a78bfa]'
                }`}
              >
                {speaking ? 'ON AIR' : '140.85'}
              </span>
            </div>

            {/* Radio Dialogue Text + Live Equalizer + Quick Action */}
            <div className='min-w-0 flex-1'>
              <div className='flex flex-wrap items-center justify-between gap-1.5 md:gap-2'>
                <div className='flex items-center gap-2'>
                  <span className='font-pixel text-[9px] text-[#ffbe76] md:text-xs'>
                    ASTRONAUTA PEDRO
                  </span>
                  {speaking && (
                    <span className='flex h-3 items-end gap-0.5 md:h-3.5' aria-label='Speaking'>
                      <span className='h-3 w-0.5 origin-bottom animate-psx-eq-1 bg-[#5eead4] md:h-3.5' />
                      <span className='h-3 w-0.5 origin-bottom animate-psx-eq-2 bg-[#ff9e3b] md:h-3.5' />
                      <span className='h-3 w-0.5 origin-bottom animate-psx-eq-3 bg-[#c084fc] md:h-3.5' />
                      <span className='h-3 w-0.5 origin-bottom animate-psx-eq-4 bg-[#5eead4] md:h-3.5' />
                    </span>
                  )}
                </div>

                <div className='flex items-center gap-1.5'>
                  <button
                    type='button'
                    onClick={() => {
                      psxAudio.playCursor()
                      onToggleLanguage()
                    }}
                    className='border border-[#7c3aed] bg-[#1f0d45] px-2 py-1 font-pixel text-[7px] text-[#ddd6fe] hover:border-[#ff9e3b] hover:text-white md:text-[8px]'
                    aria-label='Toggle language'
                    title={isEn ? 'Switch to Portuguese' : 'Mudar para Inglês'}
                  >
                    {isEn ? 'EN' : 'PT'}
                  </button>

                  <button
                    type='button'
                    onClick={onReplayVoice}
                    className='border border-[#7c3aed] bg-[#1f0d45] px-2 py-1 font-pixel text-[7px] text-[#ddd6fe] hover:border-[#ff9e3b] hover:text-white md:px-2.5 md:text-[8px]'
                    title={isEn ? 'Play/Replay voice narration' : 'Ouvir / Repetir narração'}
                  >
                    <span className='inline-flex items-center gap-1'>
                      <RotateCcw className='h-2.5 w-2.5 text-[#ff9e3b] md:h-3 md:w-3' />
                      {audioUnlocked ? (isEn ? 'REPLAY' : 'OUVIR') : isEn ? 'PLAY AUDIO' : 'LIGAR RÁDIO'}
                    </span>
                  </button>

                  {!isAtMoon ? (
                    <button
                      type='button'
                      onClick={() => onStepSector('up')}
                      className='border border-[#ff9e3b] bg-[#ff9e3b]/20 px-2 py-1 font-pixel text-[7px] text-[#fff2d6] hover:bg-[#ff9e3b]/35 md:px-2.5 md:text-[8px]'
                    >
                      ▲ {isEn ? 'ASCEND' : 'SUBIR'}
                    </button>
                  ) : (
                    <a
                      href={siteConfig.links.linkedin}
                      target='_blank'
                      rel='noreferrer'
                      onClick={() => psxAudio.playConfirm()}
                      className='border border-[#ff9e3b] bg-[#ff9e3b]/25 px-2 py-1 font-pixel text-[7px] text-[#fff2d6] hover:bg-[#ff9e3b]/40 md:hidden'
                    >
                      LINKEDIN ↗
                    </a>
                  )}
                </div>
              </div>

              <p className='mt-1.5 text-xs leading-snug text-[#f7f4ff] sm:text-sm md:mt-2 md:text-base md:leading-relaxed'>
                {isEn ? script.en : script.pt}
                <span className='ml-1.5 inline-block animate-psx-blink text-[#ff9e3b]'>▼</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

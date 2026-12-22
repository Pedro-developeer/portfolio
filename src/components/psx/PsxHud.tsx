'use client'

import { FileText, Headphones, Pause, Play, RotateCcw, X } from 'lucide-react'
import type { Language } from '@/types/portfolio'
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
  tourActive: boolean
  retroMode: boolean
  onToggleTour: () => void
  onReplayVoice: () => void
  onCloseTour: () => void
  onOpenFullCv: () => void
  onJumpToSector: (sectorId: string) => void
}

export function PsxHud({
  language,
  onToggleLanguage,
  progress,
  activeSectorId,
  visitedSectors,
  speaking,
  tourActive,
  retroMode,
  onToggleTour,
  onReplayVoice,
  onCloseTour,
  onOpenFullCv,
  onJumpToSector,
}: PsxHudProps) {
  const isEn = language === 'en'
  const altitudeKm = Math.round(progress * 384400)
  const formattedAlt = altitudeKm.toLocaleString(isEn ? 'en-US' : 'pt-BR')
  const activeSector = MISSION_SECTORS.find((s) => s.id === activeSectorId) ?? MISSION_SECTORS[0]
  const script = PEDRO_RADIO_SCRIPTS[activeSectorId] ?? PEDRO_RADIO_SCRIPTS['earth-launchpad']

  return (
    <>
      {/* APPLE-INSPIRED MINIMAL TRANSLUCENT NAVBAR */}
      <header className='fixed left-0 right-0 top-0 z-40 border-b border-white/[0.07] bg-[#05070c]/75 backdrop-blur-xl'>
        <div className='mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6'>
          {/* Left: Clean Brand & Subtle Orbital Altitude */}
          <button
            type='button'
            onClick={() => onJumpToSector('earth-launchpad')}
            className='flex items-center gap-2.5 text-left transition hover:opacity-90'
          >
            <span className='h-2 w-2 rounded-full bg-amber-400' />
            <span className='font-display text-sm font-semibold tracking-tight text-white'>
              Pedro Henrique
            </span>
            <span className='hidden font-mono text-[11px] text-slate-500 sm:inline'>
              · {formattedAlt} km
            </span>
          </button>

          {/* Center: Clean 1-Click Section Links (Desktop) */}
          <nav
            aria-label={isEn ? 'Main navigation' : 'Navegação principal'}
            className='hidden items-center gap-1 lg:flex'
          >
            {MISSION_SECTORS.map((sector) => {
              const isActive = sector.id === activeSectorId
              return (
                <button
                  key={sector.id}
                  type='button'
                  onClick={() => onJumpToSector(sector.id)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                    isActive
                      ? 'bg-white/10 text-white'
                      : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-200'
                  }`}
                >
                  {isEn ? sector.navEn : sector.navPt}
                </button>
              )
            })}
          </nav>

          {/* Right: Optional Guided Audio Tour + Language + Full CV */}
          <div className='flex items-center gap-1.5 sm:gap-2'>
            <button
              type='button'
              onClick={onToggleTour}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-medium transition sm:px-3 ${
                tourActive
                  ? 'border-amber-400/50 bg-amber-400/15 text-amber-200'
                  : 'border-white/12 bg-white/[0.04] text-slate-300 hover:border-white/25 hover:text-white'
              }`}
              title={
                isEn
                  ? 'Optional guided audio narration (click to toggle)'
                  : 'Tour guiado opcional com áudio (clique para ligar/pausar)'
              }
            >
              {tourActive && speaking ? (
                <span className='flex h-3 items-end gap-0.5' aria-hidden='true'>
                  <span className='h-3 w-0.5 origin-bottom animate-eq-1 bg-amber-400' />
                  <span className='h-3 w-0.5 origin-bottom animate-eq-2 bg-white' />
                  <span className='h-3 w-0.5 origin-bottom animate-eq-3 bg-amber-300' />
                </span>
              ) : (
                <Headphones className='h-3.5 w-3.5 text-amber-400' />
              )}
              <span className='hidden sm:inline'>
                {tourActive
                  ? isEn
                    ? 'Audio On'
                    : 'Áudio Ativo'
                  : isEn
                    ? 'Audio Tour'
                    : 'Ouvir Tour'}
              </span>
            </button>

            <button
              type='button'
              onClick={onToggleLanguage}
              className='rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-1.5 font-mono text-[11px] font-medium text-slate-300 transition hover:border-white/25 hover:text-white'
              aria-label='Toggle language'
              title={isEn ? 'Mudar para Português' : 'Switch to English'}
            >
              {isEn ? 'EN' : 'PT'}
            </button>

            <button
              type='button'
              onClick={onOpenFullCv}
              className='inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#05070c] transition hover:bg-slate-100'
            >
              <FileText className='h-3.5 w-3.5' />
              <span>CV</span>
            </button>
          </div>
        </div>
      </header>

      {/* SUBTLE MINIMALIST ORBITAL PROGRESS RAIL (Desktop far-right edge) */}
      <aside
        aria-label={isEn ? 'Orbital section progress' : 'Progresso orbital das seções'}
        className='fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-3 xl:flex'
      >
        <div className='relative flex flex-col items-center gap-3.5 py-1'>
          <div className='pointer-events-none absolute bottom-2 left-1/2 top-2 w-px -translate-x-1/2 bg-white/10' />
          <div
            className='pointer-events-none absolute left-1/2 top-2 w-px -translate-x-1/2 bg-gradient-to-b from-amber-400 to-indigo-400 transition-all duration-200'
            style={{ height: `calc(${Math.max(4, Math.min(100, progress * 100))}% - 12px)` }}
          />
          {MISSION_SECTORS.map((sector) => {
            const isActive = sector.id === activeSectorId
            const isVisited = visitedSectors.includes(sector.id)
            return (
              <button
                key={sector.id}
                type='button'
                onClick={() => onJumpToSector(sector.id)}
                className='group relative z-10 flex items-center justify-center p-1'
                aria-label={isEn ? sector.titleEn : sector.titlePt}
              >
                <span
                  className={`block rounded-full transition-all ${
                    isActive
                      ? 'h-2.5 w-2.5 bg-amber-400 ring-4 ring-amber-400/20'
                      : isVisited
                        ? 'h-2 w-2 bg-slate-300'
                        : 'h-1.5 w-1.5 bg-white/25 group-hover:bg-white/60'
                  }`}
                />
                <span className='pointer-events-none absolute right-6 whitespace-nowrap rounded-lg border border-white/10 bg-[#0b101d]/95 px-2.5 py-1 text-[11px] font-medium text-slate-200 opacity-0 shadow-lg backdrop-blur-md transition group-hover:opacity-100'>
                  <span className='mr-1.5 font-mono text-[10px] text-amber-400'>{sector.code}</span>
                  {isEn ? sector.navEn : sector.navPt}
                </span>
              </button>
            )
          })}
        </div>
      </aside>

      {/* OPTIONAL GUIDED AUDIO TOUR FLOATING PLAYER (ONLY visible when user opts in!) */}
      {tourActive && (
        <div className='fixed bottom-4 left-1/2 z-40 w-[min(640px,calc(100vw-1.5rem))] -translate-x-1/2'>
          <div className='spatial-card rounded-2xl p-3 sm:p-4'>
            <div className='flex items-start gap-3'>
              <AstronautPortrait
                className='h-11 w-11 shrink-0 sm:h-12 sm:w-12'
                speaking={speaking}
                retro={retroMode}
              />

              <div className='min-w-0 flex-1'>
                <div className='flex flex-wrap items-center justify-between gap-2'>
                  <div className='flex items-center gap-2'>
                    <span className='font-mono text-[10px] uppercase tracking-wider text-amber-400'>
                      {isEn ? 'Guided Audio' : 'Tour Guiado'} · {activeSector.code}
                    </span>
                    <span className='text-xs font-semibold text-white'>
                      {isEn ? activeSector.navEn : activeSector.navPt}
                    </span>
                    {speaking && (
                      <span className='flex h-3 items-end gap-0.5' aria-label='Speaking'>
                        <span className='h-3 w-0.5 origin-bottom animate-eq-1 bg-amber-400' />
                        <span className='h-3 w-0.5 origin-bottom animate-eq-2 bg-white' />
                        <span className='h-3 w-0.5 origin-bottom animate-eq-3 bg-indigo-400' />
                      </span>
                    )}
                  </div>

                  <div className='flex items-center gap-1'>
                    <button
                      type='button'
                      onClick={onToggleTour}
                      className='inline-flex h-7 items-center gap-1 rounded-full border border-white/15 bg-white/[0.06] px-2.5 text-[11px] font-medium text-white transition hover:bg-white/15'
                      title={speaking ? (isEn ? 'Pause' : 'Pausar') : isEn ? 'Play' : 'Ouvir'}
                    >
                      {speaking ? <Pause className='h-3 w-3' /> : <Play className='h-3 w-3' />}
                      <span>{speaking ? (isEn ? 'Pause' : 'Pausar') : isEn ? 'Play' : 'Ouvir'}</span>
                    </button>
                    <button
                      type='button'
                      onClick={onReplayVoice}
                      className='inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-slate-300 transition hover:border-white/25 hover:text-white'
                      title={isEn ? 'Replay section' : 'Repetir seção'}
                      aria-label={isEn ? 'Replay section' : 'Repetir seção'}
                    >
                      <RotateCcw className='h-3 w-3' />
                    </button>
                    <button
                      type='button'
                      onClick={onCloseTour}
                      className='inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-slate-400 transition hover:border-white/25 hover:text-white'
                      title={isEn ? 'Close audio tour' : 'Fechar tour de áudio'}
                      aria-label={isEn ? 'Close audio tour' : 'Fechar tour de áudio'}
                    >
                      <X className='h-3.5 w-3.5' />
                    </button>
                  </div>
                </div>

                {/* Synced live transcript so visitor always knows what is being narrated */}
                <p className='mt-1.5 text-xs leading-relaxed text-slate-300'>
                  {isEn ? script.en : script.pt}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

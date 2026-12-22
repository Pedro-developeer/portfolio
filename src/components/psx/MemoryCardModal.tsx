'use client'

import { useEffect, useState } from 'react'
import { ExternalLink, X } from 'lucide-react'
import type { Language, PortfolioTranslations } from '@/types/portfolio'
import { psxAudio } from '@/lib/psxAudio'

export interface SectorMeta {
  id: string
  code: string
  altitudeLabel: string
  titlePt: string
  titleEn: string
  subtitlePt: string
  subtitleEn: string
  icon: string
  accent: string
}

export const MISSION_SECTORS: SectorMeta[] = [
  {
    id: 'moon-contact',
    code: 'BLK-07',
    altitudeLabel: '384,400 KM',
    titlePt: 'Topo da Lua · Contato',
    titleEn: 'Moon Summit · Contact',
    subtitlePt: 'Pouso final e LinkedIn',
    subtitleEn: 'Lunar landing & LinkedIn',
    icon: '🌕',
    accent: 'border-[#f58b28] text-[#ffbe76]',
  },
  {
    id: 'lunar-codec',
    code: 'BLK-06',
    altitudeLabel: '320,000 KM',
    titlePt: 'Órbita Lunar · Codec',
    titleEn: 'Lunar Orbit · Codec',
    subtitlePt: '5 recomendações da tripulação',
    subtitleEn: '5 crew endorsements',
    icon: '📡',
    accent: 'border-[#a78bfa] text-[#ddd6fe]',
  },
  {
    id: 'nebula-projects',
    code: 'BLK-05',
    altitudeLabel: '240,000 KM',
    titlePt: 'Nebulosa · Projetos',
    titleEn: 'Nebula · Projects',
    subtitlePt: 'Kiwi Manga, Wealt & DojoFlow',
    subtitleEn: 'Kiwi Manga, Wealt & DojoFlow',
    icon: '💿',
    accent: 'border-[#c084fc] text-[#e9d5ff]',
  },
  {
    id: 'career-belt',
    code: 'BLK-04',
    altitudeLabel: '150,000 KM',
    titlePt: 'Cinturão · Carreira',
    titleEn: 'Career Belt · Quests',
    subtitlePt: 'Ubistart → Sankhya → Avanade/XP',
    subtitleEn: 'Ubistart → Sankhya → Avanade/XP',
    icon: '🛸',
    accent: 'border-[#818cf8] text-[#c7d2fe]',
  },
  {
    id: 'orbit-stack',
    code: 'BLK-03',
    altitudeLabel: '85,000 KM',
    titlePt: 'Órbita Baixa · Stack',
    titleEn: 'Low Orbit · Stack',
    subtitlePt: 'Flutter, Dart, SDUI, Clean Arch',
    subtitleEn: 'Flutter, Dart, SDUI, Clean Arch',
    icon: '🛰️',
    accent: 'border-[#5eead4] text-[#99f6e4]',
  },
  {
    id: 'stratosphere-origin',
    code: 'BLK-02',
    altitudeLabel: '35,000 KM',
    titlePt: 'Estratosfera · Origem',
    titleEn: 'Stratosphere · Origin',
    subtitlePt: 'PUC Goiás · 1º Lugar Hackathon',
    subtitleEn: 'PUC Goiás · 1st Place Hackathon',
    icon: '🎓',
    accent: 'border-[#fbbf24] text-[#fde68a]',
  },
  {
    id: 'earth-launchpad',
    code: 'BLK-01',
    altitudeLabel: '000,000 KM',
    titlePt: 'Base Terra · Decolagem',
    titleEn: 'Earth Base · Launchpad',
    subtitlePt: 'Início da missão · Astronauta Pedro',
    subtitleEn: 'Mission start · Astronaut Pedro',
    icon: '🌍',
    accent: 'border-[#a78bfa] text-[#f5f3ff]',
  },
]

interface MemoryCardModalProps {
  open: boolean
  language: Language
  translations: PortfolioTranslations
  visitedSectors: string[]
  activeSectorId: string
  onJumpTo: (sectorId: string) => void
  onClose: () => void
}

type ModalTab = 'warp' | 'career' | 'projects' | 'stack' | 'recs'

export function MemoryCardModal({
  open,
  language,
  translations: t,
  visitedSectors,
  activeSectorId,
  onJumpTo,
  onClose,
}: MemoryCardModalProps) {
  const [tab, setTab] = useState<ModalTab>('warp')

  useEffect(() => {
    if (!open) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        psxAudio.playBack()
        onClose()
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  if (!open) return null
  const isEn = language === 'en'

  return (
    <div
      className='fixed inset-0 z-50 flex items-center justify-center bg-[#060212]/85 p-3 backdrop-blur-sm sm:p-6'
      role='dialog'
      aria-modal='true'
      aria-label='PS1 Memory Card & Full CV'
      onClick={() => {
        psxAudio.playBack()
        onClose()
      }}
    >
      <div
        className='psx-window max-h-[88vh] w-full max-w-3xl overflow-y-auto p-4 sm:p-6'
        onClick={(e) => e.stopPropagation()}
      >
        <div className='mb-4 flex items-center justify-between border-b-2 border-[#4c2894] pb-3'>
          <div>
            <p className='font-pixel text-[9px] text-[#ff9e3b]'>
              PSX MEMORY CARD · SLOT 1 · PEDRO HENRIQUE
            </p>
            <h2 className='mt-1 font-retro text-lg font-bold text-white sm:text-xl'>
              {isEn ? 'MISSION WARP & FULL CV' : 'MAPA DE ÓRBITA & CURRÍCULO COMPLETO'}
            </h2>
          </div>
          <button
            type='button'
            onClick={() => {
              psxAudio.playBack()
              onClose()
            }}
            className='psx-btn px-2.5 py-2'
            aria-label={isEn ? 'Close' : 'Fechar'}
          >
            <X className='h-4 w-4' />
          </button>
        </div>

        {/* Tabs */}
        <div className='mb-4 flex flex-wrap gap-1.5'>
          {(
            [
              ['warp', isEn ? '🗺️ MAP' : '🗺️ ÓRBITAS'],
              ['career', isEn ? '🛸 CAREER' : '🛸 CARREIRA'],
              ['projects', isEn ? '💿 PROJECTS' : '💿 PROJETOS'],
              ['stack', '🛰️ STACK'],
              ['recs', isEn ? '📡 REVIEWS' : '📡 RECOMENDAÇÕES'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type='button'
              onClick={() => {
                psxAudio.playCursor()
                setTab(key)
              }}
              className={`border-2 px-2.5 py-1.5 font-pixel text-[8px] ${
                tab === key
                  ? 'border-[#ff9e3b] bg-[#ff9e3b]/20 text-[#fff3d6]'
                  : 'border-[#4a268f] bg-[#14072c] text-[#c4b5fd] hover:border-[#a78bfa]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* TAB: FAST-WARP MEMORY CARD */}
        {tab === 'warp' && (
          <div className='grid grid-cols-1 gap-2.5 sm:grid-cols-2'>
            {MISSION_SECTORS.map((sector) => {
              const visited = visitedSectors.includes(sector.id)
              const active = activeSectorId === sector.id
              return (
                <button
                  key={sector.id}
                  type='button'
                  onMouseEnter={() => psxAudio.playCursor()}
                  onClick={() => {
                    psxAudio.playConfirm()
                    onJumpTo(sector.id)
                    onClose()
                  }}
                  className={`flex items-start gap-3 border-2 p-3 text-left transition ${
                    active
                      ? 'border-[#ff9e3b] bg-[#36166b]/90'
                      : 'border-[#4a268f] bg-[#160830]/90 hover:border-[#a78bfa]'
                  }`}
                >
                  <span className='flex h-9 w-9 shrink-0 items-center justify-center border-2 border-[#6d3fe8] bg-[#0d0520] text-base'>
                    {sector.icon}
                  </span>
                  <div className='min-w-0 flex-1'>
                    <div className='flex items-center justify-between gap-2'>
                      <span className='font-pixel text-[8px] text-[#ff9e3b]'>{sector.code}</span>
                      <span className='font-mono text-[10px] text-[#a78bfa]'>
                        {sector.altitudeLabel}
                      </span>
                    </div>
                    <p className='mt-0.5 truncate font-retro text-xs font-bold text-white'>
                      {isEn ? sector.titleEn : sector.titlePt}
                    </p>
                    <p className='truncate text-[11px] text-[#c4b5fd]'>
                      {visited ? '✓ ' : ''}
                      {isEn ? sector.subtitleEn : sector.subtitlePt}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        )}

        {/* TAB: FULL CAREER */}
        {tab === 'career' && (
          <div className='space-y-3'>
            {t.careerSection.careerItems.map((item) => (
              <div key={item.id} className='border-2 border-[#4e2899] bg-[#120628] p-3.5'>
                <div className='flex flex-wrap items-center justify-between gap-2'>
                  <h3 className='font-retro text-sm font-bold text-white'>
                    {item.company} · <span className='text-[#ffbe76]'>{item.role}</span>
                  </h3>
                  <span className='font-mono text-[11px] text-[#5eead4]'>{item.period}</span>
                </div>
                <p className='mt-1.5 text-xs text-[#e5dcff]'>{item.description}</p>
                <ul className='mt-2 space-y-1 text-xs text-[#c4b5fd]'>
                  {item.highlights.map((h) => (
                    <li key={h}>▸ {h}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {/* TAB: PROJECTS */}
        {tab === 'projects' && (
          <div className='space-y-3'>
            {t.projectsSection.projectsList.map((proj) => (
              <div key={proj.id} className='border-2 border-[#4e2899] bg-[#120628] p-3.5'>
                <div className='flex items-center justify-between gap-2'>
                  <div>
                    <h3 className='font-retro text-sm font-bold text-white'>{proj.name}</h3>
                    <p className='text-[11px] text-[#ffbe76]'>
                      {proj.subtitle} · {proj.metric} · {proj.period}
                    </p>
                  </div>
                  <a
                    href={proj.linkProject}
                    target='_blank'
                    rel='noreferrer'
                    className='psx-btn-amber px-2.5 py-1.5 font-pixel text-[8px]'
                  >
                    <ExternalLink className='h-3 w-3' />
                    {isEn ? 'OPEN' : 'ABRIR'}
                  </a>
                </div>
                <p className='mt-2 text-xs text-[#e5dcff]'>{proj.description}</p>
              </div>
            ))}
          </div>
        )}

        {/* TAB: STACK & EDUCATION */}
        {tab === 'stack' && (
          <div className='space-y-3'>
            <div className='border-2 border-[#f58b28] bg-[#210d3d] p-3.5'>
              <p className='font-pixel text-[8px] text-[#ffbe76]'>
                🎓 {t.educationSection.educationHeading.toUpperCase()} & 🏆 {t.educationSection.awardName}
              </p>
              <p className='mt-1 font-retro text-xs font-bold text-white'>
                {t.educationSection.degree} — {t.educationSection.institution} ({t.educationSection.educationPeriod})
              </p>
              <p className='mt-1 text-xs text-[#e5dcff]'>{t.educationSection.awardDescription}</p>
            </div>
            <div className='grid grid-cols-1 gap-2.5 sm:grid-cols-2'>
              {t.skillsSection.groups.map((g) => (
                <div key={g.id} className='border-2 border-[#4e2899] bg-[#120628] p-3'>
                  <p className='font-pixel text-[8px] text-[#ff9e3b]'>{g.title.toUpperCase()}</p>
                  <div className='mt-2 flex flex-wrap gap-1'>
                    {g.skills.map((s) => (
                      <span key={s} className='bg-[#24104b] px-2 py-0.5 text-[11px] text-[#f4efff]'>
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: RECOMMENDATIONS */}
        {tab === 'recs' && (
          <div className='space-y-3'>
            {t.recommendationsSection.recommendationsList.map((r) => (
              <div key={r.id} className='border-2 border-[#4e2899] bg-[#120628] p-3.5'>
                <p className='font-retro text-xs font-bold text-[#ffbe76]'>
                  {r.name} <span className='font-mono font-normal text-[#a78bfa]'>· {r.position}</span>
                </p>
                <p className='mt-1.5 text-xs leading-relaxed text-[#ede6ff]'>“{r.quote}”</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

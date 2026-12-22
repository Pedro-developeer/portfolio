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
  navPt: string
  navEn: string
  subtitlePt: string
  subtitleEn: string
}

/**
 * Top-to-bottom natural scroll order (0 = Earth Launchpad -> 1 = Moon Summit),
 * ordered for recruiters: Impact & Experience first, Education as supporting foundation.
 */
export const MISSION_SECTORS: SectorMeta[] = [
  {
    id: 'earth-launchpad',
    code: '01',
    altitudeLabel: '0 KM',
    titlePt: 'Visão Geral · Base Terra',
    titleEn: 'Overview · Earth Base',
    navPt: 'Início',
    navEn: 'Overview',
    subtitlePt: 'Posicionamento e métricas principais',
    subtitleEn: 'Positioning & headline metrics',
  },
  {
    id: 'career-belt',
    code: '02',
    altitudeLabel: '76,000 KM',
    titlePt: 'Experiência & Impacto',
    titleEn: 'Experience & Impact',
    navPt: 'Experiência',
    navEn: 'Experience',
    subtitlePt: 'Avanade/Grupo XP · Sankhya · Megaleios · Ubistart',
    subtitleEn: 'Avanade/Grupo XP · Sankhya · Megaleios · Ubistart',
  },
  {
    id: 'nebula-projects',
    code: '03',
    altitudeLabel: '160,000 KM',
    titlePt: 'Produtos & Cases',
    titleEn: 'Products & Cases',
    navPt: 'Projetos',
    navEn: 'Projects',
    subtitlePt: 'Kiwi Manga (50k+) · Wealt · DojoFlow',
    subtitleEn: 'Kiwi Manga (50K+) · Wealt · DojoFlow',
  },
  {
    id: 'orbit-stack',
    code: '04',
    altitudeLabel: '245,000 KM',
    titlePt: 'Arquitetura & Engenharia',
    titleEn: 'Architecture & Stack',
    navPt: 'Arquitetura',
    navEn: 'Architecture',
    subtitlePt: 'Design Systems · SDUI · Golden Tests · Nativo',
    subtitleEn: 'Design Systems · SDUI · Golden Tests · Native',
  },
  {
    id: 'lunar-codec',
    code: '05',
    altitudeLabel: '320,000 KM',
    titlePt: 'Recomendações & Formação',
    titleEn: 'Endorsements & Credentials',
    navPt: 'Recomendações',
    navEn: 'Endorsements',
    subtitlePt: 'Validação de líderes e formação acadêmica',
    subtitleEn: 'Manager endorsements & credentials',
  },
  {
    id: 'moon-contact',
    code: '06',
    altitudeLabel: '384,400 KM',
    titlePt: 'Topo da Lua · Contato',
    titleEn: 'Lunar Summit · Contact',
    navPt: 'Contato',
    navEn: 'Contact',
    subtitlePt: 'LinkedIn, GitHub, E-mail e WhatsApp',
    subtitleEn: 'LinkedIn, GitHub, Email & WhatsApp',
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

type ModalTab = 'career' | 'projects' | 'stack' | 'recs' | 'map'

export function MemoryCardModal({
  open,
  language,
  translations: t,
  visitedSectors,
  activeSectorId,
  onJumpTo,
  onClose,
}: MemoryCardModalProps) {
  const [tab, setTab] = useState<ModalTab>('career')

  useEffect(() => {
    if (!open) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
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
      className='fixed inset-0 z-50 flex items-center justify-center bg-[#03050a]/80 p-3 backdrop-blur-md sm:p-6'
      role='dialog'
      aria-modal='true'
      aria-label={isEn ? 'Full Resume & Navigation' : 'Currículo Completo'}
      onClick={onClose}
    >
      <div
        className='spatial-card max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-2xl p-5 sm:p-7'
        onClick={(e) => e.stopPropagation()}
      >
        <div className='mb-5 flex items-start justify-between gap-4 border-b border-white/10 pb-4'>
          <div>
            <p className='telemetry-tag text-amber-400/90'>
              PEDRO HENRIQUE SANTOS DE BRITO · {isEn ? 'MOBILE ENGINEER' : 'ENGENHEIRO MOBILE'}
            </p>
            <h2 className='mt-1.5 font-display text-xl font-bold tracking-tight text-white sm:text-2xl'>
              {isEn ? 'Structured Resume' : 'Currículo Estruturado'}
            </h2>
          </div>
          <button
            type='button'
            onClick={onClose}
            className='btn-spatial-secondary h-9 w-9 p-0'
            aria-label={isEn ? 'Close' : 'Fechar'}
          >
            <X className='h-4 w-4' />
          </button>
        </div>

        {/* Clean Pill Tabs */}
        <div className='mb-5 flex flex-wrap gap-2'>
          {(
            [
              ['career', isEn ? 'Experience' : 'Experiência'],
              ['projects', isEn ? 'Projects' : 'Projetos'],
              ['stack', isEn ? 'Architecture & Education' : 'Arquitetura & Formação'],
              ['recs', isEn ? 'Endorsements' : 'Recomendações'],
              ['map', isEn ? 'Sections' : 'Navegação'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type='button'
              onClick={() => setTab(key)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                tab === key
                  ? 'bg-white text-[#05070c]'
                  : 'border border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/25 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'career' && (
          <div className='space-y-4'>
            {t.careerSection.careerItems.map((item) => (
              <div key={item.id} className='rounded-xl border border-white/10 bg-white/[0.02] p-4'>
                <div className='flex flex-wrap items-baseline justify-between gap-2'>
                  <h3 className='font-display text-sm font-semibold text-white sm:text-base'>
                    {item.company}{' '}
                    <span className='font-normal text-slate-400'>· {item.role}</span>
                  </h3>
                  <span className='font-mono text-xs text-amber-400/90'>{item.period}</span>
                </div>
                <p className='mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm'>
                  {item.description}
                </p>
                <ul className='mt-3 space-y-1.5 text-xs leading-relaxed text-slate-400'>
                  {item.highlights.map((h) => (
                    <li key={h} className='flex gap-2'>
                      <span className='mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-400/80' />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {tab === 'projects' && (
          <div className='space-y-4'>
            {t.projectsSection.projectsList.map((proj) => (
              <div key={proj.id} className='rounded-xl border border-white/10 bg-white/[0.02] p-4'>
                <div className='flex items-start justify-between gap-3'>
                  <div>
                    <div className='flex flex-wrap items-center gap-2'>
                      <h3 className='font-display text-base font-semibold text-white'>{proj.name}</h3>
                      <span className='rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 font-mono text-[10px] text-amber-300'>
                        {proj.metric}
                      </span>
                    </div>
                    <p className='mt-0.5 text-xs text-slate-400'>
                      {proj.subtitle} · {proj.period}
                    </p>
                  </div>
                  <a
                    href={proj.linkProject}
                    target='_blank'
                    rel='noreferrer'
                    className='btn-spatial-secondary shrink-0 px-3 py-1.5 text-xs'
                  >
                    <ExternalLink className='h-3.5 w-3.5' />
                    {isEn ? 'Open' : 'Abrir'}
                  </a>
                </div>
                <p className='mt-2.5 text-xs leading-relaxed text-slate-300 sm:text-sm'>
                  {proj.description}
                </p>
              </div>
            ))}
          </div>
        )}

        {tab === 'stack' && (
          <div className='space-y-4'>
            <div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
              {t.skillsSection.groups.map((g) => (
                <div key={g.id} className='rounded-xl border border-white/10 bg-white/[0.02] p-4'>
                  <p className='font-display text-xs font-semibold text-white'>{g.title}</p>
                  <div className='mt-2.5 flex flex-wrap gap-1.5'>
                    {g.skills.map((s) => (
                      <span
                        key={s}
                        className='rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] text-slate-300'
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className='rounded-xl border border-white/10 bg-white/[0.02] p-4'>
              <p className='telemetry-tag text-amber-400/90'>
                {t.educationSection.educationHeading} & {t.educationSection.awardHeading}
              </p>
              <p className='mt-1.5 font-display text-sm font-semibold text-white'>
                {t.educationSection.degree} — {t.educationSection.institution} ({t.educationSection.educationPeriod})
              </p>
              <p className='mt-1 text-xs text-slate-300'>
                {t.educationSection.awardName} · {t.educationSection.awardDescription}
              </p>
            </div>
          </div>
        )}

        {tab === 'recs' && (
          <div className='space-y-3'>
            {t.recommendationsSection.recommendationsList.map((r) => (
              <div key={r.id} className='rounded-xl border border-white/10 bg-white/[0.02] p-4'>
                <p className='text-sm font-semibold text-white'>
                  {r.name}{' '}
                  <span className='font-normal text-slate-400'>· {r.position}</span>
                </p>
                <p className='mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm'>
                  “{r.quote}”
                </p>
              </div>
            ))}
          </div>
        )}

        {tab === 'map' && (
          <div className='grid grid-cols-1 gap-2.5 sm:grid-cols-2'>
            {MISSION_SECTORS.map((sector) => {
              const visited = visitedSectors.includes(sector.id)
              const active = activeSectorId === sector.id
              return (
                <button
                  key={sector.id}
                  type='button'
                  onClick={() => {
                    if (psxAudio.isUnlocked()) psxAudio.playCursor()
                    onJumpTo(sector.id)
                    onClose()
                  }}
                  className={`flex flex-col rounded-xl border p-3.5 text-left transition ${
                    active
                      ? 'border-amber-400/50 bg-amber-400/10'
                      : 'border-white/10 bg-white/[0.02] hover:border-white/25'
                  }`}
                >
                  <div className='flex w-full items-center justify-between gap-2 font-mono text-[10px] text-slate-400'>
                    <span className='text-amber-400'>{sector.code}</span>
                    <span>{sector.altitudeLabel}</span>
                  </div>
                  <p className='mt-1 font-display text-sm font-semibold text-white'>
                    {isEn ? sector.titleEn : sector.titlePt}
                  </p>
                  <p className='mt-0.5 text-xs text-slate-400'>
                    {visited ? '✓ ' : ''}
                    {isEn ? sector.subtitleEn : sector.subtitlePt}
                  </p>
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

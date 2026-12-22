'use client'

import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  FileText,
  Github,
  GraduationCap,
  Headphones,
  Linkedin,
  Mail,
  MessageCircle,
  Sparkles,
  Tv,
} from 'lucide-react'
import { useState } from 'react'
import { siteConfig } from '@/config/site'
import type { Language, PortfolioTranslations } from '@/types/portfolio'

interface MissionOverlayProps {
  language: Language
  t: PortfolioTranslations
  tourActive: boolean
  crtOn: boolean
  retroMode: boolean
  onToggleTour: () => void
  onToggleCrt: () => void
  onToggleRetroMode: () => void
  onJumpToSector: (id: string) => void
  onOpenFullCv: () => void
}

/**
 * Apple-inspired Spatial Editorial Portfolio:
 * - Natural top-to-bottom scroll driving Astronaut Pedro's 3D ascent from Earth to Moon
 * - Outcome-driven senior engineering copy (active ownership & measurable impact)
 * - 100% visual & scannable first; guided audio tour strictly optional
 */
export function MissionOverlay({
  language,
  t,
  tourActive,
  crtOn,
  retroMode,
  onToggleTour,
  onToggleCrt,
  onToggleRetroMode,
  onJumpToSector,
  onOpenFullCv,
}: MissionOverlayProps) {
  const isEn = language === 'en'
  const [copiedEmail, setCopiedEmail] = useState(false)
  const [activeCareerId, setActiveCareerId] = useState<number>(1)
  const [recIndex, setRecIndex] = useState<number>(0)

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(siteConfig.email)
      setCopiedEmail(true)
      setTimeout(() => setCopiedEmail(false), 2400)
    } catch {
      window.location.href = siteConfig.links.email
    }
  }

  const recs = t.recommendationsSection.recommendationsList
  const currentRec = recs[recIndex % recs.length]

  return (
    <div className='relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:pr-14'>
      {/* ===================================================================== */}
      {/* 01 · EARTH LAUNCHPAD (TOP · 0 KM): EXECUTIVE HERO                     */}
      {/* ===================================================================== */}
      <section
        id='earth-launchpad'
        data-sector-id='earth-launchpad'
        className='flex min-h-[100svh] flex-col justify-center pb-16 pt-24'
      >
        <div className='max-w-2xl'>
          <div className='inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 backdrop-blur-md'>
            <span className='h-1.5 w-1.5 rounded-full bg-emerald-400' />
            <span className='font-mono text-[11px] tracking-wide text-slate-300'>
              {t.meta.availableBadge}
            </span>
            <span className='text-white/20'>|</span>
            <span className='font-mono text-[11px] text-amber-400'>01 · 0 KM</span>
          </div>

          <h1 className='mt-6 font-display text-4xl font-bold tracking-tight text-white sm:text-6xl sm:leading-[1.05]'>
            {t.aboutSection.greeting}
            <span className='mt-1 block bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent'>
              {t.aboutSection.title}{' '}
              <span className='bg-gradient-to-r from-amber-300 to-amber-500 bg-clip-text text-transparent'>
                {t.aboutSection.specialty}
              </span>
            </span>
          </h1>

          <p className='mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg'>
            {t.aboutSection.description}
          </p>

          {/* Key Outcome Metrics */}
          <div className='mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3'>
            {t.highlightsSection.stats.slice(0, 3).map((stat) => (
              <div key={stat.label} className='spatial-card rounded-2xl p-4'>
                <p className='font-display text-xl font-bold tracking-tight text-white sm:text-2xl'>
                  {stat.value}
                </p>
                <p className='mt-0.5 text-xs font-medium text-amber-400/95'>{stat.label}</p>
                <p className='mt-1 text-[11px] leading-snug text-slate-400'>{stat.detail}</p>
              </div>
            ))}
          </div>

          {/* Primary Actions */}
          <div className='mt-8 flex flex-wrap items-center gap-3'>
            <a
              href={siteConfig.links.linkedin}
              target='_blank'
              rel='noreferrer'
              className='btn-spatial-primary px-6 py-3 text-sm'
            >
              <Linkedin className='h-4 w-4' />
              {t.aboutSection.button}
              <ArrowUpRight className='h-4 w-4' />
            </a>

            <button
              type='button'
              onClick={() => onJumpToSector('career-belt')}
              className='btn-spatial-secondary px-5 py-3 text-sm'
            >
              {t.aboutSection.secondaryButton}
              <ArrowDown className='h-4 w-4 text-slate-400' />
            </button>

            <button
              type='button'
              onClick={onOpenFullCv}
              className='btn-spatial-secondary px-4 py-3 text-sm'
            >
              <FileText className='h-4 w-4 text-amber-400' />
              {isEn ? 'Full CV' : 'Currículo'}
            </button>
          </div>

          {/* Subtle Optional Audio Tour Prompt + Natural Downward Scroll Hint */}
          <div className='mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-400'>
            <button
              type='button'
              onClick={onToggleTour}
              className='inline-flex items-center gap-2 text-slate-300 transition hover:text-amber-300'
            >
              <Headphones className='h-3.5 w-3.5 text-amber-400' />
              <span>
                {tourActive
                  ? isEn
                    ? 'Guided audio active · click to pause'
                    : 'Tour guiado em áudio ativo · clique para pausar'
                  : isEn
                    ? 'Optional: Listen to 1-min guided audio tour'
                    : 'Opcional: ouvir apresentação guiada em áudio (PT/EN)'}
              </span>
            </button>
            <span className='hidden text-white/20 sm:inline'>·</span>
            <span className='inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-500'>
              <ArrowDown className='h-3 w-3' />
              {t.aboutSection.scrollLabel}
            </span>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 02 · ORBITAL EXPERIENCE (76,000 KM): IMPACT & OWNERSHIP               */}
      {/* ===================================================================== */}
      <section
        id='career-belt'
        data-sector-id='career-belt'
        className='flex min-h-[100svh] flex-col justify-center py-24'
      >
        <div className='max-w-2xl'>
          <p className='telemetry-tag'>
            <span className='text-amber-400'>02</span> · 76,000 KM · {t.careerSection.eyebrow}
          </p>
          <h2 className='mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl'>
            {t.careerSection.title}
          </h2>
          <p className='mt-3 max-w-xl text-sm leading-relaxed text-slate-400 sm:text-base'>
            {t.careerSection.subtitle}
          </p>

          <div className='mt-7 space-y-3'>
            {t.careerSection.careerItems.map((item) => {
              const isOpen = activeCareerId === item.id
              return (
                <div
                  key={item.id}
                  className={`spatial-card spatial-card-hover rounded-2xl p-5 transition ${
                    isOpen ? 'border-white/20' : ''
                  }`}
                >
                  <button
                    type='button'
                    onClick={() => setActiveCareerId(isOpen ? -1 : item.id)}
                    className='flex w-full items-start justify-between gap-3 text-left'
                    aria-expanded={isOpen}
                  >
                    <div>
                      <div className='flex flex-wrap items-center gap-2'>
                        <h3 className='font-display text-base font-semibold text-white sm:text-lg'>
                          {item.company}
                        </h3>
                        {item.current && (
                          <span className='rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-300'>
                            {t.careerSection.presentBadge}
                          </span>
                        )}
                      </div>
                      <p className='mt-0.5 text-xs text-slate-400 sm:text-sm'>
                        {item.role} · <span className='font-mono text-amber-400/90'>{item.period}</span>
                      </p>
                    </div>
                    <span className='mt-1 shrink-0 font-mono text-xs text-slate-400'>
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>

                  <p className='mt-3 text-xs leading-relaxed text-slate-300 sm:text-sm'>
                    {item.description}
                  </p>

                  {isOpen && (
                    <div className='mt-4 border-t border-white/10 pt-3.5'>
                      <ul className='space-y-2 text-xs leading-relaxed text-slate-300 sm:text-[13px]'>
                        {item.highlights.map((bullet) => (
                          <li key={bullet} className='flex gap-2.5'>
                            <span className='mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400' />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                      <div className='mt-4 flex flex-wrap gap-1.5'>
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className='rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] text-slate-300'
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 03 · DEEP SPACE PRODUCTS (160,000 KM): SHIPPED CASES                  */}
      {/* ===================================================================== */}
      <section
        id='nebula-projects'
        data-sector-id='nebula-projects'
        className='flex min-h-[100svh] flex-col justify-center py-24'
      >
        <div className='max-w-2xl'>
          <p className='telemetry-tag'>
            <span className='text-amber-400'>03</span> · 160,000 KM · {t.projectsSection.eyebrow}
          </p>
          <h2 className='mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl'>
            {t.projectsSection.title}
          </h2>
          <p className='mt-3 max-w-xl text-sm leading-relaxed text-slate-400 sm:text-base'>
            {t.projectsSection.subtitle}
          </p>

          <div className='mt-7 space-y-4'>
            {t.projectsSection.projectsList.map((proj) => (
              <article
                key={proj.id}
                className='spatial-card spatial-card-hover group rounded-2xl p-5 sm:p-6'
              >
                <div className='flex flex-wrap items-start justify-between gap-3'>
                  <div>
                    <div className='flex flex-wrap items-center gap-2.5'>
                      <h3 className='font-display text-lg font-semibold text-white'>
                        {proj.name}
                      </h3>
                      <span className='rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-amber-300'>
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
                    className='btn-spatial-secondary px-3.5 py-1.5 text-xs'
                  >
                    {proj.isRepository
                      ? t.projectsSection.repositoryButtonText
                      : t.projectsSection.buttonText}
                    <ArrowUpRight className='h-3.5 w-3.5 text-amber-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5' />
                  </a>
                </div>

                <p className='mt-3 text-xs leading-relaxed text-slate-300 sm:text-sm'>
                  {proj.description}
                </p>

                <div className='mt-4 flex flex-wrap gap-1.5'>
                  {proj.tags.map((tag) => (
                    <span
                      key={tag}
                      className='rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] text-slate-300'
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 04 · ARCHITECTURE CORE (245,000 KM): ENGINEERING CAPABILITIES         */}
      {/* ===================================================================== */}
      <section
        id='orbit-stack'
        data-sector-id='orbit-stack'
        className='flex min-h-[100svh] flex-col justify-center py-24'
      >
        <div className='max-w-2xl'>
          <p className='telemetry-tag'>
            <span className='text-amber-400'>04</span> · 245,000 KM · {t.skillsSection.eyebrow}
          </p>
          <h2 className='mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl'>
            {t.skillsSection.title}
          </h2>
          <p className='mt-3 max-w-xl text-sm leading-relaxed text-slate-400 sm:text-base'>
            {t.skillsSection.subtitle}
          </p>

          <div className='mt-7 grid grid-cols-1 gap-3.5 sm:grid-cols-2'>
            {t.skillsSection.groups.map((group, idx) => (
              <div key={group.id} className='spatial-card rounded-2xl p-5'>
                <p className='font-mono text-[10px] uppercase tracking-widest text-amber-400/90'>
                  0{idx + 1}
                </p>
                <h3 className='mt-1 font-display text-sm font-semibold text-white sm:text-base'>
                  {group.title}
                </h3>
                <div className='mt-3 flex flex-wrap gap-1.5'>
                  {group.skills.map((skill) => (
                    <span
                      key={skill}
                      className='rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-slate-200'
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 05 · LUNAR ORBIT (320,000 KM): ENDORSEMENTS & CREDENTIALS             */}
      {/* ===================================================================== */}
      <section
        id='lunar-codec'
        data-sector-id='lunar-codec'
        className='flex min-h-[100svh] flex-col justify-center py-24'
      >
        <div className='max-w-2xl'>
          <p className='telemetry-tag'>
            <span className='text-amber-400'>05</span> · 320,000 KM · {t.recommendationsSection.eyebrow}
          </p>
          <h2 className='mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl'>
            {t.recommendationsSection.title}
          </h2>
          <p className='mt-3 max-w-xl text-sm leading-relaxed text-slate-400 sm:text-base'>
            {t.recommendationsSection.subtitle}
          </p>

          {/* Clean Spotlight Quote Card */}
          <div className='spatial-card mt-7 rounded-2xl p-6'>
            <p className='text-sm leading-relaxed text-slate-100 sm:text-base'>
              “{currentRec.quote}”
            </p>
            <div className='mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4'>
              <div>
                <p className='font-display text-sm font-semibold text-white'>{currentRec.name}</p>
                <p className='text-xs text-slate-400'>{currentRec.position}</p>
              </div>
              <div className='flex items-center gap-1.5'>
                <span className='mr-2 font-mono text-[11px] text-slate-500'>
                  {recIndex + 1} / {recs.length}
                </span>
                <button
                  type='button'
                  onClick={() => setRecIndex((i) => (i - 1 + recs.length) % recs.length)}
                  className='btn-spatial-secondary h-8 w-8 p-0'
                  aria-label={t.recommendationsSection.previousLabel}
                >
                  <ChevronLeft className='h-4 w-4' />
                </button>
                <button
                  type='button'
                  onClick={() => setRecIndex((i) => (i + 1) % recs.length)}
                  className='btn-spatial-secondary h-8 w-8 p-0'
                  aria-label={t.recommendationsSection.nextLabel}
                >
                  <ChevronRight className='h-4 w-4' />
                </button>
              </div>
            </div>
          </div>

          {/* Supporting Foundation: Education & Award (positioned cleanly as credentials, not student identity) */}
          <div className='mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2'>
            <div className='spatial-card flex items-start gap-3 rounded-2xl p-4'>
              <div className='flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04]'>
                <GraduationCap className='h-4 w-4 text-indigo-300' />
              </div>
              <div>
                <p className='font-mono text-[10px] uppercase tracking-wider text-slate-400'>
                  {t.educationSection.educationHeading} · {t.educationSection.educationPeriod}
                </p>
                <p className='mt-0.5 text-sm font-semibold text-white'>{t.educationSection.degree}</p>
                <p className='text-xs text-slate-400'>{t.educationSection.institution}</p>
              </div>
            </div>

            <div className='spatial-card flex items-start gap-3 rounded-2xl p-4'>
              <div className='flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-400/20 bg-amber-400/10'>
                <Award className='h-4 w-4 text-amber-400' />
              </div>
              <div>
                <p className='font-mono text-[10px] uppercase tracking-wider text-amber-400/90'>
                  {t.educationSection.awardHeading} · {t.educationSection.awardPeriod}
                </p>
                <p className='mt-0.5 text-sm font-semibold text-white'>{t.educationSection.awardName}</p>
                <p className='text-xs text-slate-400'>{t.educationSection.awardDescription}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 06 · MOON SUMMIT (384,400 KM): CONTACT FINALE & MINIMAL FOOTER        */}
      {/* ===================================================================== */}
      <section
        id='moon-contact'
        data-sector-id='moon-contact'
        className='flex min-h-[100svh] flex-col justify-between pb-10 pt-24'
      >
        <div className='my-auto max-w-2xl'>
          <p className='telemetry-tag'>
            <span className='text-amber-400'>06</span> · 384,400 KM · {t.contactSection.eyebrow}
          </p>
          <h2 className='mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl'>
            {t.contactSection.title}
          </h2>
          <p className='mt-4 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base'>
            {t.contactSection.description}
          </p>

          <div className='mt-7 flex flex-wrap gap-3'>
            <a
              href={siteConfig.links.linkedin}
              target='_blank'
              rel='noreferrer'
              className='btn-spatial-primary px-6 py-3 text-sm'
            >
              <Linkedin className='h-4 w-4' />
              LinkedIn
              <ArrowUpRight className='h-4 w-4' />
            </a>

            <button
              type='button'
              onClick={handleCopyEmail}
              className='btn-spatial-secondary px-5 py-3 text-sm'
            >
              {copiedEmail ? (
                <Check className='h-4 w-4 text-emerald-400' />
              ) : (
                <Copy className='h-4 w-4 text-slate-400' />
              )}
              {copiedEmail ? t.contactSection.copiedEmailText : siteConfig.email}
            </button>

            <a
              href={siteConfig.links.github}
              target='_blank'
              rel='noreferrer'
              className='btn-spatial-secondary px-4 py-3 text-sm'
            >
              <Github className='h-4 w-4' />
              GitHub
            </a>

            <a
              href={siteConfig.links.whatsapp}
              target='_blank'
              rel='noreferrer'
              className='btn-spatial-secondary px-4 py-3 text-sm'
            >
              <MessageCircle className='h-4 w-4 text-emerald-400' />
              WhatsApp
            </a>

            <a
              href={siteConfig.links.email}
              className='btn-spatial-secondary px-4 py-3 text-sm'
              aria-label={t.contactSection.buttonText}
            >
              <Mail className='h-4 w-4 text-amber-400' />
            </a>
          </div>
        </div>

        {/* Minimal Footer with Discreet Retro PS1 Easter-Egg Toggle */}
        <footer className='mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-500'>
          <span>
            © {new Date().getFullYear()} {t.footer.rights}
          </span>

          <div className='flex flex-wrap items-center gap-4'>
            <button
              type='button'
              onClick={onOpenFullCv}
              className='text-slate-400 transition hover:text-white'
            >
              {isEn ? 'Structured CV' : 'Currículo Completo'}
            </button>

            <button
              type='button'
              onClick={onToggleCrt}
              className={`inline-flex items-center gap-1.5 transition ${
                crtOn ? 'text-amber-400' : 'text-slate-500 hover:text-slate-300'
              }`}
              title={
                isEn
                  ? 'Toggle subtle CRT monitor effect'
                  : 'Ativar/desativar efeito sutil de monitor CRT'
              }
            >
              <Tv className='h-3 w-3' />
              <span>{crtOn ? 'CRT: ON' : 'CRT: OFF'}</span>
            </button>

            <button
              type='button'
              onClick={onToggleRetroMode}
              className={`inline-flex items-center gap-1.5 transition ${
                retroMode ? 'text-amber-400' : 'text-slate-500 hover:text-slate-300'
              }`}
              title={
                isEn
                  ? 'Toggle optional PlayStation 1 240p resolution'
                  : 'Ativar/desativar resolução retrô 240p PlayStation 1'
              }
            >
              <Sparkles className='h-3 w-3' />
              <span>{retroMode ? 'PSX 240p: ON' : 'PSX 240p'}</span>
            </button>

            <button
              type='button'
              onClick={() => onJumpToSector('earth-launchpad')}
              className='inline-flex items-center gap-1 text-slate-400 transition hover:text-white'
            >
              <ArrowUp className='h-3.5 w-3.5' />
              {t.footer.backToTop}
            </button>
          </div>
        </footer>
      </section>
    </div>
  )
}

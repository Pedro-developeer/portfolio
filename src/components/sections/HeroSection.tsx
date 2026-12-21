'use client'

import { ArrowUpRight } from 'lucide-react'
import { useLanguage } from '@/hooks/useLanguage'
import { siteConfig } from '@/config/site'

const COMPANIES = [
  { name: 'Avanade', notePt: 'Atual', noteEn: 'Current' },
  { name: 'Grupo XP Inc.', notePt: 'Cliente atual', noteEn: 'Current client' },
  { name: 'Sankhya', notePt: 'BIA 2.0', noteEn: 'BIA 2.0' },
  { name: 'Megaleios', notePt: 'Apps Mobile', noteEn: 'Mobile Apps' },
  { name: 'Ubistart', notePt: 'Flutter', noteEn: 'Flutter' },
  { name: 'PetWiz', notePt: '1º Hackathon', noteEn: '1st Hackathon' },
]

export function HeroSection() {
  const { language, translations } = useLanguage()
  const { aboutSection, meta } = translations

  const headline =
    language === 'en'
      ? 'Mobile Dev building apps that scale.'
      : 'Dev Mobile criando apps que escalam.'

  return (
    <section id='inicio'>
      {/* Main rounded purple gradient Hero card matching iuricode.com */}
      <div className='px-3 pt-1'>
        <div className='iuri-hero mx-auto flex min-h-[calc(100svh-96px)] flex-col justify-between rounded-[24px] px-6 py-9 text-white sm:rounded-[32px] sm:px-10 sm:py-12 lg:px-14 lg:py-14'>
          <div className='relative z-10 flex flex-wrap items-center justify-between gap-4'>
            <div className='inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-white backdrop-blur-sm sm:text-sm'>
              <span className='h-2 w-2 rounded-full bg-[#986dff]' />
              <span>{meta.availableBadge}</span>
            </div>

            <span className='font-mono text-xs font-medium tracking-wider text-white/75 sm:text-sm'>
              (2022–2026©)
            </span>
          </div>

          <div className='relative z-10 my-12 max-w-[1120px] sm:my-16'>
            <p className='mb-4 text-sm font-semibold uppercase tracking-[0.14em] text-white/80 sm:text-base'>
              {aboutSection.greeting} · {aboutSection.title} {aboutSection.specialty}
            </p>
            <h1 className='text-[clamp(2.65rem,6.4vw,6.25rem)] font-bold leading-[0.98] tracking-[-0.045em] text-white [text-wrap:balance]'>
              {headline}
            </h1>
          </div>

          <div className='relative z-10 flex flex-col justify-between gap-8 border-t border-white/25 pt-8 lg:flex-row lg:items-end'>
            <p className='max-w-[580px] text-[1.02rem] leading-[1.6] text-white/90 sm:text-[1.125rem]'>
              {aboutSection.description}
            </p>

            <div className='flex flex-wrap items-center gap-3'>
              <a
                href='#projetos'
                className='inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-[#0e0e12] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#f2f2f4]'
              >
                <span>{aboutSection.secondaryButton}</span>
                <ArrowUpRight className='h-4 w-4' />
              </a>

              <a
                href={siteConfig.links.linkedin}
                target='_blank'
                rel='noopener noreferrer'
                className='inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20'
              >
                <span>{aboutSection.button}</span>
                <ArrowUpRight className='h-4 w-4' />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Companies / Clients white cards strip matching iuricode.com #clientes */}
      <div className='mx-auto max-w-[1360px] px-5 py-14 sm:px-8 sm:py-20'>
        <div className='mb-6 flex items-center justify-between gap-4'>
          <div className='inline-flex items-center gap-2.5 text-sm font-bold text-[#0e0e12]'>
            <span className='h-2 w-2 rounded-full bg-[#6d3fe8]' />
            <span>{language === 'en' ? 'Companies & products' : 'Empresas & produtos'}</span>
          </div>
          <span className='font-mono text-xs text-[#5d5d68] sm:text-sm'>(2022–2026©)</span>
        </div>

        <ul className='grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6'>
          {COMPANIES.map((company) => (
            <li
              key={company.name}
              className='flex min-h-[104px] flex-col items-center justify-center rounded-[16px] bg-white px-4 py-5 text-center transition-transform duration-200 hover:-translate-y-0.5'
            >
              <span className='text-[1.05rem] font-bold tracking-[-0.03em] text-[#0e0e12]'>
                {company.name}
              </span>
              <span className='mt-1 text-xs font-medium text-[#5d5d68]'>
                {language === 'en' ? company.noteEn : company.notePt}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

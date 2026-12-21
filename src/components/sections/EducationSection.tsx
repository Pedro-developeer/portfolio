'use client'

import { ArrowUpRight } from 'lucide-react'
import { useLanguage } from '@/hooks/useLanguage'
import { siteConfig } from '@/config/site'

export function EducationSection() {
  const { language, translations } = useLanguage()
  const { educationSection } = translations

  return (
    <section id='formacao' className='mx-auto max-w-[1360px] px-5 py-12 sm:px-8 sm:py-20'>
      {/* White rounded-32px container matching iuricode.com #processo .process-card */}
      <div className='rounded-[24px] bg-white p-6 sm:rounded-[32px] sm:p-10 lg:p-14'>
        <div className='mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end'>
          <div>
            <div className='mb-4 inline-flex items-center gap-2.5 text-sm font-bold text-[#0e0e12]'>
              <span className='h-2 w-2 rounded-full bg-[#6d3fe8]' />
              <span>{educationSection.eyebrow}</span>
            </div>
            <h2 className='text-[clamp(2rem,4.5vw,3.75rem)] font-bold leading-[1.02] tracking-[-0.04em] text-[#0e0e12]'>
              {educationSection.title}
              <span className='text-[#6d3fe8]'>.</span>
            </h2>
          </div>
          <p className='max-w-[440px] text-[0.98rem] leading-relaxed text-[#5d5d68]'>
            {educationSection.subtitle}
          </p>
        </div>

        <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
          {/* Step 01 — Education */}
          <div className='flex flex-col justify-between rounded-[24px] bg-[#f2f2f4] p-7 sm:p-9'>
            <div className='flex items-center justify-between gap-4'>
              <span className='font-mono text-sm font-bold text-[#6d3fe8]'>01</span>
              <span className='font-mono text-xs font-medium text-[#5d5d68]'>
                {educationSection.educationPeriod}
              </span>
            </div>

            <div className='mt-10'>
              <p className='text-xs font-bold uppercase tracking-wider text-[#5d5d68]'>
                {educationSection.educationHeading}
              </p>
              <h3 className='mt-2 text-2xl font-bold tracking-[-0.03em] text-[#0e0e12]'>
                {educationSection.degree}
              </h3>
              <p className='mt-2 text-[0.95rem] leading-relaxed text-[#5d5d68]'>
                {educationSection.institution}
              </p>
            </div>
          </div>

          {/* Step 02 — Award */}
          <div className='flex flex-col justify-between rounded-[24px] bg-[#f2f2f4] p-7 sm:p-9'>
            <div className='flex items-center justify-between gap-4'>
              <span className='font-mono text-sm font-bold text-[#6d3fe8]'>02</span>
              <span className='font-mono text-xs font-medium text-[#5d5d68]'>
                {educationSection.awardPeriod}
              </span>
            </div>

            <div className='mt-10'>
              <p className='text-xs font-bold uppercase tracking-wider text-[#5d5d68]'>
                {educationSection.awardHeading}
              </p>
              <h3 className='mt-2 text-2xl font-bold tracking-[-0.03em] text-[#0e0e12]'>
                {educationSection.awardName}
              </h3>
              <p className='mt-2 text-[0.95rem] leading-relaxed text-[#5d5d68]'>
                {educationSection.awardDescription}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom quick profile links matching iuricode.com #sobre */}
        <div className='mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#e2e2e7] pt-6'>
          <p className='text-sm text-[#5d5d68]'>
            {language === 'en'
              ? 'Want to see my full academic & engineering background?'
              : 'Quer ver minha trajetória completa e código em produção?'}
          </p>
          <div className='flex flex-wrap items-center gap-6'>
            <a
              href={siteConfig.links.linkedin}
              target='_blank'
              rel='noopener noreferrer'
              className='iuri-link text-sm font-bold text-[#0e0e12] hover:text-[#6d3fe8]'
            >
              <span>LinkedIn</span>
              <ArrowUpRight className='h-4 w-4' />
            </a>
            <a
              href={siteConfig.links.github}
              target='_blank'
              rel='noopener noreferrer'
              className='iuri-link text-sm font-bold text-[#0e0e12] hover:text-[#6d3fe8]'
            >
              <span>GitHub</span>
              <ArrowUpRight className='h-4 w-4' />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

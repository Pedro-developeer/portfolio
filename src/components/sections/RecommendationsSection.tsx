'use client'

import { ArrowUpRight } from 'lucide-react'
import { useLanguage } from '@/hooks/useLanguage'
import { siteConfig } from '@/config/site'

export function RecommendationsSection() {
  const { translations } = useLanguage()
  const { recommendationsSection } = translations

  return (
    <section id='recomendacoes' className='px-3 pt-8'>
      {/* Dark rounded-32px container matching iuricode.com #depoimentos */}
      <div className='rounded-[24px] bg-[#0e0e12] text-white sm:rounded-[32px]'>
        <div className='mx-auto max-w-[1360px] px-6 py-16 sm:px-10 sm:py-24 lg:px-14'>
          <div className='mb-10 flex flex-wrap items-center justify-between gap-4'>
            <div className='inline-flex items-center gap-2.5 text-sm font-bold text-white'>
              <span className='h-2 w-2 rounded-full bg-[#986dff]' />
              <span>{recommendationsSection.eyebrow}</span>
            </div>

            <a
              href={siteConfig.links.linkedin}
              target='_blank'
              rel='noopener noreferrer'
              className='iuri-link text-sm font-semibold text-[#a1a1ab] hover:text-white'
            >
              <span>{recommendationsSection.linkedinButtonText}</span>
              <ArrowUpRight className='h-4 w-4' />
            </a>
          </div>

          <div className='mb-12 flex flex-col justify-between gap-6 lg:mb-14 lg:flex-row lg:items-end'>
            <h2 className='text-[clamp(2.25rem,5.2vw,4.5rem)] font-bold leading-[1.0] tracking-[-0.045em] text-white'>
              {recommendationsSection.title}
              <span className='text-[#986dff]'>.</span>
            </h2>
            <p className='max-w-[440px] text-[1rem] leading-relaxed text-[#a1a1ab]'>
              {recommendationsSection.subtitle}
            </p>
          </div>

          {/* #1a1a20 Testimonial Cards with giant #986dff quote mark */}
          <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-6'>
            {recommendationsSection.recommendationsList.map((item, idx) => {
              // First two span 3 cols each, remaining three span 2 cols each on desktop
              const spanClass = idx < 2 ? 'lg:col-span-3' : 'lg:col-span-2'

              return (
                <figure
                  key={item.id}
                  className={`flex flex-col justify-between rounded-[24px] bg-[#1a1a20] p-7 sm:p-9 ${spanClass}`}
                >
                  <div>
                    <span
                      aria-hidden='true'
                      className='block select-none font-serif text-6xl font-bold leading-[0.8] text-[#986dff]'
                    >
                      &ldquo;
                    </span>
                    <blockquote className='mt-4 text-[0.95rem] leading-[1.7] text-white/90'>
                      {item.quote}
                    </blockquote>
                  </div>

                  <figcaption className='mt-7 border-t border-white/10 pt-5'>
                    <p className='text-base font-bold text-white'>{item.name}</p>
                    <p className='mt-0.5 text-xs font-medium text-[#a1a1ab]'>{item.position}</p>
                  </figcaption>
                </figure>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

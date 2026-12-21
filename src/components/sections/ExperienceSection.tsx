'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useLanguage } from '@/hooks/useLanguage'

export function ExperienceSection() {
  const { translations } = useLanguage()
  const { careerSection } = translations
  const [openId, setOpenId] = useState<number | null>(1)

  const toggleItem = (id: number) => {
    setOpenId((prev) => (prev === id ? null : id))
  }

  return (
    <section id='experiencia' className='px-3'>
      <div className='rounded-[24px] bg-[#0e0e12] text-white sm:rounded-[32px]'>
        <div className='mx-auto max-w-[1360px] px-6 py-16 sm:px-10 sm:py-24 lg:px-14'>
          {/* Section Label Row */}
          <div className='mb-10 flex items-center justify-between gap-4'>
            <div className='inline-flex items-center gap-2.5 text-sm font-bold text-white'>
              <span className='h-2 w-2 rounded-full bg-[#986dff]' />
              <span>{careerSection.eyebrow}</span>
            </div>
            <span className='font-mono text-xs text-[#a1a1ab] sm:text-sm'>
              (0{careerSection.careerItems.length})
            </span>
          </div>

          {/* Giant Display Header */}
          <div className='mb-12 flex flex-col justify-between gap-6 lg:mb-16 lg:flex-row lg:items-end'>
            <h2 className='text-[clamp(2.5rem,6vw,5.25rem)] font-bold leading-[0.98] tracking-[-0.045em] text-white'>
              {careerSection.title}
              <sup className='ml-2 align-super text-[0.34em] font-semibold tracking-normal text-[#a1a1ab]'>
                ({careerSection.careerItems.length})
              </sup>
            </h2>
            <p className='max-w-[440px] text-[1rem] leading-relaxed text-[#a1a1ab]'>
              {careerSection.subtitle}
            </p>
          </div>

          {/* Accordion List matching iuricode.com #servicos */}
          <div className='border-t border-white/15'>
            {careerSection.careerItems.map((item, idx) => {
              const isOpen = openId === item.id
              const indexLabel = `(${String(idx + 1).padStart(3, '0')})`

              return (
                <div key={item.id} className='border-b border-white/15'>
                  <button
                    type='button'
                    onClick={() => toggleItem(item.id)}
                    aria-expanded={isOpen}
                    className='group grid w-full grid-cols-[64px_1fr_36px] items-center gap-3 py-7 text-left transition-colors sm:py-9 md:grid-cols-[1fr_3fr_48px] md:gap-6'
                  >
                    <div className='flex flex-col gap-1'>
                      <span className='font-mono text-xs font-medium tabular-nums text-[#a1a1ab] sm:text-sm'>
                        {indexLabel}
                      </span>
                      <span className='hidden text-xs text-[#a1a1ab]/80 md:inline'>
                        {item.period}
                      </span>
                    </div>

                    <div className='min-w-0'>
                      <div className='flex flex-wrap items-center gap-3'>
                        <span
                          className={`text-[1.3rem] font-semibold leading-tight tracking-[-0.03em] transition-colors sm:text-[1.95rem] lg:text-[2.35rem] ${
                            isOpen ? 'text-white' : 'text-[#d4d4da] group-hover:text-white'
                          }`}
                        >
                          {item.company}
                        </span>
                        {item.current && (
                          <span className='inline-flex items-center gap-1.5 rounded-full bg-[#986dff]/20 px-3 py-1 text-xs font-semibold text-[#c4abff]'>
                            <span className='h-1.5 w-1.5 rounded-full bg-[#986dff]' />
                            {careerSection.presentBadge}
                          </span>
                        )}
                      </div>
                      <p className='mt-1 text-sm text-[#a1a1ab] md:hidden'>
                        {item.role} · {item.period}
                      </p>
                      <p className='mt-1 hidden text-sm text-[#a1a1ab] md:block'>{item.role}</p>
                    </div>

                    <span
                      className={`ml-auto inline-flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-300 ${
                        isOpen
                          ? 'rotate-45 border-[#986dff] bg-[#986dff]/15 text-[#986dff]'
                          : 'border-white/15 text-white/75 group-hover:border-white/40 group-hover:text-white'
                      }`}
                    >
                      <Plus className='h-5 w-5' />
                    </span>
                  </button>

                  {/* Accordion Panel aligned under Column 2 on desktop */}
                  {isOpen && (
                    <div className='pb-9 md:grid md:grid-cols-[1fr_3fr_48px] md:gap-6'>
                      <div className='hidden md:block' />
                      <div className='space-y-6'>
                        <p className='max-w-[740px] text-[1rem] leading-[1.65] text-[#a1a1ab]'>
                          {item.description}
                        </p>

                        <ul className='space-y-2.5'>
                          {item.highlights.map((highlight) => (
                            <li
                              key={highlight}
                              className='flex items-start gap-3 text-[0.95rem] leading-relaxed text-[#d4d4da]'
                            >
                              <span className='mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#986dff]' />
                              <span>{highlight}</span>
                            </li>
                          ))}
                        </ul>

                        {/* Crisp white pill chips matching iuricode.com */}
                        <div className='flex flex-wrap gap-2 pt-2'>
                          {item.tags.map((tag) => (
                            <span
                              key={tag}
                              className='rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#0e0e12] sm:text-[0.82rem]'
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

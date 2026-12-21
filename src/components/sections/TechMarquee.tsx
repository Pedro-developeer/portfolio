'use client'

import { siteConfig } from '@/config/site'

export const TechMarquee = () => {
  const items = [...siteConfig.marqueeStack, ...siteConfig.marqueeStack]

  return (
    <div
      aria-hidden='true'
      className='marquee-mask relative overflow-hidden border-y border-white/[0.06] bg-white/[0.015] py-4'
    >
      <div className='marquee-track flex w-max items-center gap-8'>
        {items.map((tech, index) => (
          <div key={`${tech}-${index}`} className='flex items-center gap-8'>
            <span className='whitespace-nowrap font-mono text-xs font-medium uppercase tracking-[0.22em] text-white/50 transition-colors hover:text-white/90 sm:text-sm'>
              {tech}
            </span>
            <span className='h-1.5 w-1.5 rounded-full bg-gradient-to-r from-[#8d97ff] to-[#ffd49c] opacity-60' />
          </div>
        ))}
      </div>
    </div>
  )
}

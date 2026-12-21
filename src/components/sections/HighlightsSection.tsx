'use client'

import { useLanguage } from '@/hooks/useLanguage'
import { SpotlightCard } from '@/components/ui/SpotlightCard'
import { StaggerContainer, StaggerItem } from '@/components/ui/MotionPrimitives'

export const HighlightsSection = () => {
  const { translations } = useLanguage()

  return (
    <section aria-label={translations.highlightsSection.label}>
      <StaggerContainer className='grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4'>
        {translations.highlightsSection.stats.map((stat, index) => (
          <StaggerItem key={stat.label}>
            <SpotlightCard
              spotlightColor={
                index % 2 === 0 ? 'rgba(139, 148, 255, 0.16)' : 'rgba(255, 212, 156, 0.14)'
              }
              className='h-full p-5 sm:p-6'
            >
              <span className='font-mono text-[10px] uppercase tracking-[0.2em] text-white/35'>
                0{index + 1}
              </span>
              <p className='mt-2.5 bg-gradient-to-r from-white to-white/75 bg-clip-text text-2xl font-bold tracking-tight text-transparent sm:text-3xl'>
                {stat.value}
              </p>
              <p className='mt-1 text-sm font-medium text-white/80'>{stat.label}</p>
              <p className='mt-1 text-xs leading-5 text-white/45'>{stat.detail}</p>
            </SpotlightCard>
          </StaggerItem>
        ))}
      </StaggerContainer>
    </section>
  )
}

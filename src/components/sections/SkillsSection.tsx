'use client'

import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { useLanguage } from '@/hooks/useLanguage'
import type { SkillCategoryId } from '@/types/portfolio'

export function SkillsSection() {
  const { translations } = useLanguage()
  const { skillsSection, highlightsSection } = translations
  const [selectedCategory, setSelectedCategory] = useState<'all' | SkillCategoryId>('all')
  const [query, setQuery] = useState('')

  const filteredGroups = useMemo(() => {
    const normalized = query.trim().toLowerCase()

    return skillsSection.groups
      .filter((group) => selectedCategory === 'all' || group.id === selectedCategory)
      .map((group) => ({
        ...group,
        skills: normalized
          ? group.skills.filter(
              (skill) =>
                skill.toLowerCase().includes(normalized) ||
                group.title.toLowerCase().includes(normalized)
            )
          : group.skills,
      }))
      .filter((group) => group.skills.length > 0)
  }, [query, selectedCategory, skillsSection.groups])

  return (
    <section id='skills' className='mx-auto max-w-[1360px] px-5 py-16 sm:px-8 sm:py-24'>
      {/* Label + Search row */}
      <div className='mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end'>
        <div>
          <div className='mb-4 inline-flex items-center gap-2.5 text-sm font-bold text-[#0e0e12]'>
            <span className='h-2 w-2 rounded-full bg-[#6d3fe8]' />
            <span>{skillsSection.eyebrow}</span>
          </div>
          <h2 className='text-[clamp(2.2rem,5vw,4.25rem)] font-bold leading-[1.02] tracking-[-0.045em] text-[#0e0e12]'>
            {skillsSection.title}
            <span className='text-[#6d3fe8]'>.</span>
          </h2>
          <p className='mt-4 max-w-[560px] text-[1rem] leading-relaxed text-[#5d5d68]'>
            {skillsSection.subtitle}
          </p>
        </div>

        <div className='relative w-full max-w-sm'>
          <Search className='pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5d5d68]' />
          <input
            type='text'
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={skillsSection.searchPlaceholder}
            aria-label={skillsSection.searchPlaceholder}
            className='w-full rounded-full border border-[#e2e2e7] bg-white py-3 pl-11 pr-4 text-sm text-[#0e0e12] placeholder:text-[#5d5d68] focus:border-[#6d3fe8] focus:outline-none'
          />
        </div>
      </div>

      {/* Category Filter Pills — high contrast on light canvas */}
      <div className='mb-10 flex flex-wrap gap-2'>
        <button
          type='button'
          onClick={() => setSelectedCategory('all')}
          className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
            selectedCategory === 'all'
              ? 'bg-[#0e0e12] text-white'
              : 'border border-[#e2e2e7] bg-white text-[#0e0e12] hover:border-[#0e0e12]/35'
          }`}
        >
          {skillsSection.allFilter}
        </button>

        {skillsSection.groups.map((group) => {
          const active = selectedCategory === group.id
          return (
            <button
              key={group.id}
              type='button'
              onClick={() => setSelectedCategory(group.id)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                active
                  ? 'bg-[#0e0e12] text-white'
                  : 'border border-[#e2e2e7] bg-white text-[#0e0e12] hover:border-[#0e0e12]/35'
              }`}
            >
              {group.title}
            </button>
          )
        })}
      </div>

      {/* 4-Column White Cards matching iuricode.com #diferenciais */}
      {filteredGroups.length > 0 ? (
        <div className='grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4'>
          {filteredGroups.map((group, idx) => (
            <div
              key={group.id}
              className='flex min-h-[240px] flex-col justify-between rounded-[24px] bg-white p-7 transition-shadow duration-200 hover:shadow-[0_12px_32px_rgba(14,14,18,0.06)]'
            >
              <div className='flex items-start justify-between gap-3'>
                <h3 className='text-lg font-bold tracking-[-0.025em] text-[#0e0e12]'>
                  {group.title}
                </h3>
                <span className='font-mono text-xs font-semibold tabular-nums text-[#5d5d68]'>
                  {String(idx + 1).padStart(2, '0')}
                </span>
              </div>

              <div className='mt-8 flex flex-wrap gap-1.5'>
                {group.skills.map((skill) => (
                  <span
                    key={skill}
                    className='rounded-full bg-[#f2f2f4] px-3 py-1.5 text-xs font-medium text-[#0e0e12]'
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className='rounded-[24px] bg-white p-10 text-center text-sm font-medium text-[#5d5d68]'>
          {skillsSection.emptyState}
        </div>
      )}

      {/* Giant Stats Row matching iuricode.com .stats */}
      <div className='mt-16 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:mt-24 lg:grid-cols-4'>
        {highlightsSection.stats.map((stat) => (
          <div key={stat.label} className='border-t border-[#e2e2e7] pt-6'>
            <p className='text-[clamp(2.25rem,4vw,3.6rem)] font-bold leading-none tracking-[-0.05em] text-[#0e0e12]'>
              {stat.value}
            </p>
            <p className='mt-3 text-base font-bold capitalize text-[#0e0e12]'>{stat.label}</p>
            <p className='mt-1 text-sm text-[#5d5d68]'>{stat.detail}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

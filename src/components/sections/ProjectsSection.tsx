'use client'

import { useState } from 'react'
import { useLanguage } from '@/hooks/useLanguage'
import type { ProjectItemData } from '@/types/portfolio'
import { ProjectCard } from '@/components/projects/ProjectCard'
import { ProjectModal } from '@/components/projects/ProjectModal'

type FilterCategory = 'all' | 'published' | 'ongoing' | 'opensource'

export function ProjectsSection() {
  const { translations } = useLanguage()
  const { projectsSection } = translations
  const [filter, setFilter] = useState<FilterCategory>('all')
  const [selectedProject, setSelectedProject] = useState<ProjectItemData | null>(null)

  const filters: { id: FilterCategory; label: string }[] = [
    { id: 'all', label: projectsSection.allFilter },
    { id: 'published', label: projectsSection.publishedFilter },
    { id: 'ongoing', label: projectsSection.ongoingFilter },
    { id: 'opensource', label: projectsSection.opensourceFilter },
  ]

  const filteredProjects =
    filter === 'all'
      ? projectsSection.projectsList
      : projectsSection.projectsList.filter((item) => item.category === filter)

  return (
    <section id='projetos' className='mx-auto max-w-[1360px] px-5 py-20 sm:px-8 sm:py-28'>
      {/* Label row */}
      <div className='mb-8 flex flex-wrap items-center justify-between gap-4'>
        <div className='inline-flex items-center gap-2.5 text-sm font-bold text-[#0e0e12]'>
          <span className='h-2 w-2 rounded-full bg-[#6d3fe8]' />
          <span>{projectsSection.eyebrow}</span>
        </div>

        <div className='flex flex-wrap gap-2'>
          {filters.map((item) => {
            const active = filter === item.id
            return (
              <button
                key={item.id}
                type='button'
                onClick={() => setFilter(item.id)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  active
                    ? 'bg-[#0e0e12] text-white'
                    : 'border border-[#e2e2e7] bg-white text-[#0e0e12] hover:border-[#0e0e12]/30'
                }`}
              >
                {item.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Split Display Header matching iuricode.com #projetos */}
      <div className='mb-12 flex flex-col justify-between gap-6 lg:mb-14 lg:flex-row lg:items-end'>
        <h2 className='text-[clamp(2.5rem,6vw,5.25rem)] font-bold leading-[0.98] tracking-[-0.045em] text-[#0e0e12]'>
          {projectsSection.title}
          <span className='text-[#6d3fe8]'>.</span>
        </h2>
        <p className='max-w-[440px] text-[1rem] leading-relaxed text-[#5d5d68]'>
          {projectsSection.subtitle}
        </p>
      </div>

      {/* 2-Column Grid of White Padded Cards */}
      <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
        {filteredProjects.map((project, index) => (
          <ProjectCard
            key={project.id}
            project={project}
            index={index}
            buttonText={projectsSection.buttonText}
            repositoryButtonText={projectsSection.repositoryButtonText}
            detailsButtonText={projectsSection.detailsButtonText}
            onOpenDetails={setSelectedProject}
          />
        ))}
      </div>

      <ProjectModal
        project={selectedProject}
        highlightsLabel={projectsSection.highlightsLabel}
        buttonText={projectsSection.buttonText}
        repositoryButtonText={projectsSection.repositoryButtonText}
        closeLabel={projectsSection.closeModalLabel}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  )
}

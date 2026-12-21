'use client'

import { useEffect } from 'react'
import Image from 'next/image'
import { ArrowUpRight, X } from 'lucide-react'
import type { ProjectItemData } from '@/types/portfolio'

interface ProjectModalProps {
  project: ProjectItemData | null
  highlightsLabel: string
  buttonText: string
  repositoryButtonText: string
  closeLabel: string
  onClose: () => void
}

export function ProjectModal({
  project,
  highlightsLabel,
  buttonText,
  repositoryButtonText,
  closeLabel,
  onClose,
}: ProjectModalProps) {
  useEffect(() => {
    if (!project) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [project, onClose])

  if (!project) return null

  const actionLabel = project.isRepository ? repositoryButtonText : buttonText

  return (
    <div
      className='fixed inset-0 z-50 flex items-center justify-center bg-[#0e0e12]/60 p-4 backdrop-blur-sm'
      role='dialog'
      aria-modal='true'
      aria-labelledby='project-modal-title'
      onClick={onClose}
    >
      <div
        className='relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[28px] bg-white p-6 text-[#0e0e12] shadow-2xl sm:p-8'
        onClick={(e) => e.stopPropagation()}
      >
        <div className='flex items-start justify-between gap-4'>
          <div>
            <div className='flex flex-wrap items-center gap-2'>
              <span className='rounded-full bg-[#f2f2f4] px-3 py-1 text-xs font-semibold text-[#0e0e12]'>
                {project.categoryLabel}
              </span>
              {project.metric && (
                <span className='rounded-full bg-[#6d3fe8]/10 px-3 py-1 text-xs font-semibold text-[#6d3fe8]'>
                  {project.metric}
                </span>
              )}
              <span className='text-xs font-medium text-[#5d5d68]'>{project.period}</span>
            </div>

            <h3
              id='project-modal-title'
              className='mt-3 text-2xl font-bold tracking-[-0.03em] text-[#0e0e12] sm:text-3xl'
            >
              {project.name}
            </h3>
            <p className='mt-0.5 text-sm font-medium text-[#5d5d68]'>{project.subtitle}</p>
          </div>

          <button
            type='button'
            onClick={onClose}
            aria-label={closeLabel}
            className='inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#e2e2e7] bg-[#f2f2f4] text-[#0e0e12] transition-colors hover:bg-[#0e0e12] hover:text-white'
          >
            <X className='h-5 w-5' />
          </button>
        </div>

        {project.image && (
          <div className='mt-6 flex aspect-[16/9] items-center justify-center overflow-hidden rounded-[20px] bg-[#e7e7eb] p-6'>
            <Image
              src={project.image}
              alt={project.name}
              className='h-full w-auto object-contain drop-shadow-[0_14px_24px_rgba(14,14,18,0.18)]'
            />
          </div>
        )}

        <p className='mt-6 text-[0.98rem] leading-relaxed text-[#5d5d68]'>{project.description}</p>

        <div className='mt-6'>
          <h4 className='text-xs font-bold uppercase tracking-wider text-[#0e0e12]'>
            {highlightsLabel}
          </h4>
          <ul className='mt-3 space-y-2.5'>
            {project.highlights.map((item) => (
              <li key={item} className='flex items-start gap-2.5 text-sm leading-relaxed text-[#5d5d68]'>
                <span className='mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#6d3fe8]' />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className='mt-6 flex flex-wrap gap-2'>
          {project.tags.map((tag) => (
            <span
              key={tag}
              className='rounded-full bg-[#f2f2f4] px-3.5 py-1.5 text-xs font-semibold text-[#0e0e12]'
            >
              {tag}
            </span>
          ))}
        </div>

        <div className='mt-8 flex justify-end border-t border-[#e2e2e7] pt-5'>
          <a
            href={project.linkProject}
            target='_blank'
            rel='noopener noreferrer'
            className='inline-flex items-center gap-2 rounded-full bg-[#0e0e12] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#6d3fe8]'
          >
            <span>{actionLabel}</span>
            <ArrowUpRight className='h-4 w-4' />
          </a>
        </div>
      </div>
    </div>
  )
}

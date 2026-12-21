'use client'

import Image from 'next/image'
import { ArrowUpRight, CheckCircle2, Dumbbell } from 'lucide-react'
import type { ProjectItemData } from '@/types/portfolio'

interface ProjectCardProps {
  project: ProjectItemData
  index: number
  buttonText: string
  repositoryButtonText: string
  detailsButtonText: string
  onOpenDetails: (project: ProjectItemData) => void
}

export function ProjectCard({
  project,
  index,
  buttonText,
  repositoryButtonText,
  detailsButtonText,
  onOpenDetails,
}: ProjectCardProps) {
  const indexLabel = String(index + 1).padStart(2, '0')
  const actionLabel = project.isRepository ? repositoryButtonText : buttonText

  return (
    <article className='group flex flex-col rounded-[24px] bg-white p-2.5 transition-shadow duration-300 hover:shadow-[0_14px_40px_rgba(14,14,18,0.07)] sm:p-3'>
      {/* Media frame matching iuricode.com .project-media */}
      <div
        onClick={() => onOpenDetails(project)}
        role='button'
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onOpenDetails(project)
          }
        }}
        className='relative aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-[16px] bg-[#e7e7eb]'
      >
        {/* Top-left white category pill */}
        <span className='absolute left-3.5 top-3.5 z-10 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0e0e12] shadow-sm'>
          {project.categoryLabel}
        </span>

        {project.metric && (
          <span className='absolute right-3.5 top-3.5 z-10 rounded-full bg-[#0e0e12]/85 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm'>
            {project.metric}
          </span>
        )}

        {project.image ? (
          <div className='flex h-full w-full items-center justify-center p-6 transition-transform duration-500 ease-out group-hover:scale-[1.03]'>
            <Image
              src={project.image}
              alt={`${project.name} — ${project.subtitle}`}
              className='h-full w-auto max-w-[82%] object-contain drop-shadow-[0_18px_28px_rgba(14,14,18,0.18)]'
            />
          </div>
        ) : (
          /* Editorial Flutter app preview for DojoFlow / Forja */
          <div className='flex h-full w-full items-center justify-center p-6 transition-transform duration-500 ease-out group-hover:scale-[1.03]'>
            <div className='w-full max-w-[260px] rounded-[24px] border border-[#0e0e12]/10 bg-[#0e0e12] p-4 text-white shadow-[0_18px_36px_rgba(14,14,18,0.22)]'>
              <div className='flex items-center justify-between text-[11px] font-semibold text-[#a1a1ab]'>
                <span className='inline-flex items-center gap-1.5 text-white'>
                  <Dumbbell className='h-3.5 w-3.5 text-[#986dff]' />
                  FORJA · DOJO FLOW
                </span>
                <span className='rounded-full bg-[#6d3fe8]/25 px-2 py-0.5 text-[10px] text-[#c4abff]'>
                  FLUTTER
                </span>
              </div>
              <div className='mt-3.5 rounded-2xl bg-[#1a1a20] p-3.5'>
                <p className='text-[10px] font-semibold uppercase tracking-wider text-[#a1a1ab]'>
                  Sessão atual
                </p>
                <p className='mt-1 text-sm font-bold text-white'>Treino de força · 42 min</p>
                <div className='mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10'>
                  <div className='h-full w-4/5 rounded-full bg-[#986dff]' />
                </div>
              </div>
              <div className='mt-3 flex items-center justify-between text-xs text-[#a1a1ab]'>
                <span className='inline-flex items-center gap-1 text-white'>
                  <CheckCircle2 className='h-3.5 w-3.5 text-[#986dff]' />4 / 5 sessões
                </span>
                <span className='font-mono text-[11px]'>Open Source</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Info block matching iuricode.com .project-info */}
      <div className='flex flex-1 flex-col justify-between px-3 pb-3 pt-5'>
        <div>
          <div className='flex items-baseline justify-between gap-4'>
            <h3 className='text-[1.35rem] font-bold tracking-[-0.03em] text-[#0e0e12] sm:text-[1.5rem]'>
              {project.name}
            </h3>
            <span className='font-mono text-sm font-medium tabular-nums text-[#5d5d68]'>
              {indexLabel}
            </span>
          </div>

          <p className='mt-1 text-xs font-semibold uppercase tracking-wider text-[#6d3fe8]'>
            {project.subtitle} · {project.period}
          </p>

          <p className='mt-3 text-[0.95rem] leading-relaxed text-[#5d5d68]'>
            {project.description}
          </p>
        </div>

        <div className='mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#e2e2e7] pt-4'>
          <div className='flex flex-wrap gap-1.5'>
            {project.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className='rounded-full bg-[#f2f2f4] px-3 py-1 text-xs font-medium text-[#0e0e12]'
              >
                {tag}
              </span>
            ))}
          </div>

          <div className='flex items-center gap-4'>
            <button
              type='button'
              onClick={() => onOpenDetails(project)}
              className='iuri-link text-sm font-semibold text-[#5d5d68] hover:text-[#0e0e12]'
            >
              {detailsButtonText}
            </button>
            <a
              href={project.linkProject}
              target='_blank'
              rel='noopener noreferrer'
              className='iuri-link text-sm font-semibold text-[#0e0e12] hover:text-[#6d3fe8]'
            >
              <span>{actionLabel}</span>
              <ArrowUpRight className='h-4 w-4' />
            </a>
          </div>
        </div>
      </div>
    </article>
  )
}

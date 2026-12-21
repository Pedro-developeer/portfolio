import { Sparkles } from 'lucide-react'

interface SectionHeaderProps {
  eyebrow: string
  title: string
  subtitle?: string
  id?: string
  align?: 'left' | 'center'
}

export const SectionHeader = ({
  eyebrow,
  title,
  subtitle,
  id,
  align = 'left',
}: SectionHeaderProps) => {
  const centered = align === 'center'

  return (
    <div className={centered ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      <div
        className={`inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.035] px-3.5 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-[#b8bdff] ${
          centered ? 'justify-center' : ''
        }`}
      >
        <Sparkles size={12} className='text-[#ffd49c]' aria-hidden='true' />
        <span>{eyebrow}</span>
      </div>
      <h2
        id={id}
        className='mt-4 text-3xl font-semibold tracking-[-0.035em] text-white sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]'
      >
        {title}
      </h2>
      {subtitle && (
        <p className='mt-3.5 text-sm leading-6 text-white/58 sm:text-base sm:leading-7'>
          {subtitle}
        </p>
      )}
    </div>
  )
}

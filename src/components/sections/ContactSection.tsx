'use client'

import { useState } from 'react'
import { ArrowUpRight, Check, Copy } from 'lucide-react'
import { siteConfig } from '@/config/site'
import { useLanguage } from '@/hooks/useLanguage'
import { Reveal } from '@/components/ui/MotionPrimitives'

export const ContactSection = () => {
  const { language, translations } = useLanguage()
  const section = translations.contactSection
  const [copied, setCopied] = useState(false)

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(siteConfig.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2400)
    } catch {
      window.location.href = siteConfig.links.email
    }
  }

  return (
    <section id='contact' aria-labelledby='contact-title' className='scroll-mt-24'>
      <Reveal>
        <div className='rounded-3xl border border-white/[0.09] bg-[#111113] px-6 py-16 sm:px-12 sm:py-20 lg:px-16'>
          <p className='font-mono text-xs uppercase tracking-[0.2em] text-zinc-500'>
            {section.eyebrow}
          </p>
          <h2
            id='contact-title'
            className='mt-4 max-w-2xl text-3xl font-semibold tracking-[-0.04em] text-white sm:text-5xl'
          >
            {language === 'en'
              ? 'Have a mobile project in mind? Let’s talk.'
              : 'Tem um projeto mobile em mente? Vamos conversar.'}
          </h2>
          <p className='mt-4 max-w-xl text-base leading-7 text-zinc-400'>
            {section.description}
          </p>

          <div className='mt-9 flex flex-wrap items-center gap-3'>
            <a
              href={siteConfig.links.whatsapp}
              target='_blank'
              rel='noreferrer'
              className='inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-7 text-sm font-semibold text-[#09090b] transition-colors hover:bg-zinc-200 sm:text-base'
            >
              <span>{language === 'en' ? 'Chat on WhatsApp' : 'Conversar no WhatsApp'}</span>
              <ArrowUpRight size={16} aria-hidden='true' />
            </a>

            <a
              href={siteConfig.links.email}
              className='inline-flex h-12 items-center justify-center rounded-full border border-white/15 px-7 text-sm font-medium text-zinc-200 transition-colors hover:border-white/35 hover:text-white sm:text-base'
            >
              {section.buttonText}
            </a>

            <button
              type='button'
              onClick={handleCopyEmail}
              className='inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.02] px-5 font-mono text-xs text-zinc-400 transition-colors hover:border-white/25 hover:text-white'
            >
              {copied ? (
                <>
                  <Check size={14} className='text-emerald-400' aria-hidden='true' />
                  <span className='text-emerald-300'>{section.copiedEmailText}</span>
                </>
              ) : (
                <>
                  <Copy size={14} aria-hidden='true' />
                  <span>{siteConfig.email}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </Reveal>
    </section>
  )
}

'use client'

import { useState } from 'react'
import { ArrowUp, ArrowUpRight, Check, Copy, Mail } from 'lucide-react'
import { useLanguage } from '@/hooks/useLanguage'
import { siteConfig } from '@/config/site'

export function Footer() {
  const { language, translations } = useLanguage()
  const { contactSection, navbar, footer } = translations
  const [copied, setCopied] = useState(false)

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(siteConfig.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2400)
    } catch {
      // Fallback ignored if clipboard blocked
    }
  }

  return (
    <footer id='contato' className='px-3 pb-3 pt-4'>
      <div className='overflow-hidden rounded-[24px] bg-[#0e0e12] text-white sm:rounded-[32px]'>
        <div className='mx-auto max-w-[1360px] px-6 pb-10 pt-16 sm:px-10 sm:pt-24 lg:px-14'>
          {/* Top Contact CTA matching iuricode.com .site-footer */}
          <div className='max-w-[820px]'>
            <div className='mb-6 inline-flex items-center gap-2.5 text-sm font-bold text-white'>
              <span className='h-2 w-2 rounded-full bg-[#986dff]' />
              <span>{contactSection.eyebrow}</span>
            </div>

            <h2 className='text-[clamp(2.35rem,5.6vw,5rem)] font-bold leading-[1.0] tracking-[-0.045em] text-white'>
              {contactSection.title}
            </h2>

            <p className='mt-6 max-w-[560px] text-[1.02rem] leading-relaxed text-[#a1a1ab]'>
              {contactSection.description}
            </p>

            <div className='mt-9 flex flex-wrap items-center gap-3'>
              <a
                href={siteConfig.links.whatsapp}
                target='_blank'
                rel='noopener noreferrer'
                className='inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-[#0e0e12] transition-colors hover:bg-[#f2f2f4]'
              >
                <span>{language === 'en' ? 'Chat on WhatsApp' : 'Conversar no WhatsApp'}</span>
                <ArrowUpRight className='h-4 w-4' />
              </a>

              <a
                href={siteConfig.links.email}
                className='inline-flex items-center gap-2 rounded-full bg-[#6d3fe8] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#7f54f0]'
              >
                <Mail className='h-4 w-4' />
                <span>{contactSection.buttonText}</span>
              </a>

              <button
                type='button'
                onClick={handleCopyEmail}
                className='inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:border-white/40 hover:bg-white/10'
              >
                {copied ? <Check className='h-4 w-4 text-[#986dff]' /> : <Copy className='h-4 w-4' />}
                <span>{copied ? contactSection.copiedEmailText : contactSection.copyEmailText}</span>
              </button>
            </div>
          </div>

          {/* 3-Column Footer Links */}
          <div className='mt-16 grid grid-cols-1 gap-10 border-t border-white/15 pt-10 sm:grid-cols-3'>
            <div>
              <p className='text-xs font-bold uppercase tracking-wider text-[#a1a1ab]'>
                {language === 'en' ? 'Navigation' : 'Navegação'}
              </p>
              <ul className='mt-4 space-y-2.5 text-sm'>
                <li>
                  <a href='#inicio' className='iuri-link text-white/85 hover:text-white'>
                    {navbar.about}
                  </a>
                </li>
                <li>
                  <a href='#experiencia' className='iuri-link text-white/85 hover:text-white'>
                    {navbar.experience}
                  </a>
                </li>
                <li>
                  <a href='#projetos' className='iuri-link text-white/85 hover:text-white'>
                    {navbar.projects}
                  </a>
                </li>
                <li>
                  <a href='#skills' className='iuri-link text-white/85 hover:text-white'>
                    {navbar.skills}
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className='text-xs font-bold uppercase tracking-wider text-[#a1a1ab]'>
                {footer.socialLabel}
              </p>
              <ul className='mt-4 space-y-2.5 text-sm'>
                <li>
                  <a
                    href={siteConfig.links.linkedin}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='iuri-link text-white/85 hover:text-white'
                  >
                    <span>LinkedIn</span>
                    <ArrowUpRight className='h-3.5 w-3.5' />
                  </a>
                </li>
                <li>
                  <a
                    href={siteConfig.links.github}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='iuri-link text-white/85 hover:text-white'
                  >
                    <span>GitHub</span>
                    <ArrowUpRight className='h-3.5 w-3.5' />
                  </a>
                </li>
                <li>
                  <a
                    href={siteConfig.links.whatsapp}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='iuri-link text-white/85 hover:text-white'
                  >
                    <span>WhatsApp</span>
                    <ArrowUpRight className='h-3.5 w-3.5' />
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className='text-xs font-bold uppercase tracking-wider text-[#a1a1ab]'>
                {language === 'en' ? 'Direct contact' : 'Contato direto'}
              </p>
              <ul className='mt-4 space-y-2.5 text-sm text-white/85'>
                <li>
                  <a href={siteConfig.links.email} className='iuri-link hover:text-white'>
                    {siteConfig.email}
                  </a>
                </li>
                <li>{siteConfig.phoneDisplay}</li>
                <li className='text-[#a1a1ab]'>Goiânia, Brasil</li>
              </ul>
            </div>
          </div>

          {/* Massive Edge-to-Edge Wordmark matching iuricode.com .footer-wordmark */}
          <div className='mt-14 select-none overflow-hidden pt-4'>
            <p className='text-[clamp(4.5rem,17.5vw,16.5rem)] font-bold leading-[0.84] tracking-[-0.06em] text-white'>
              pedro<span className='text-[#986dff]'>.</span>
            </p>
          </div>

          {/* Bottom Bar */}
          <div className='mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6 text-xs text-[#a1a1ab] sm:text-sm'>
            <p>
              © {new Date().getFullYear()} {siteConfig.shortName} · {siteConfig.role}. {footer.rights}
            </p>
            <a
              href='#inicio'
              className='inline-flex items-center gap-1.5 font-semibold text-white transition-colors hover:text-[#986dff]'
            >
              <span>{footer.backToTop}</span>
              <ArrowUp className='h-4 w-4' />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}

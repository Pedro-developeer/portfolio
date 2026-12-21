'use client'

import { useEffect, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { useLanguage } from '@/hooks/useLanguage'
import { useActiveSection } from '@/hooks/useActiveSection'
import { LanguageSwitch } from '@/components/ui/LanguageSwitch'

const SECTION_IDS = ['inicio', 'experiencia', 'projetos', 'skills', 'contato']

export function Navbar() {
  const { language, translations } = useLanguage()
  const activeSection = useActiveSection(SECTION_IDS)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const navItems = [
    { id: 'inicio', label: translations.navbar.about, href: '#inicio' },
    { id: 'experiencia', label: translations.navbar.experience, href: '#experiencia' },
    { id: 'projetos', label: translations.navbar.projects, href: '#projetos' },
    { id: 'skills', label: translations.navbar.skills, href: '#skills' },
    { id: 'contato', label: translations.navbar.contact, href: '#contato' },
  ]

  return (
    <header
      className={`sticky top-0 z-50 h-20 w-full bg-[#f2f2f4]/85 backdrop-blur-md transition-shadow duration-200 ${
        scrolled ? 'shadow-[0_1px_0_#e2e2e7]' : ''
      }`}
    >
      <div className='mx-auto flex h-full max-w-[1360px] items-center justify-between px-5 sm:px-8'>
        <a
          href='#inicio'
          className='text-[1.5rem] font-bold tracking-[-0.06em] text-[#0e0e12] transition-opacity hover:opacity-80'
        >
          pedro<span className='text-[#6d3fe8]'>.</span>
        </a>

        <nav aria-label={translations.navbar.navigationLabel} className='hidden items-center gap-8 md:flex'>
          {navItems.map((item) => (
            <a
              key={item.id}
              href={item.href}
              data-active={activeSection === item.id}
              className={`iuri-link text-[0.95rem] font-medium transition-colors ${
                activeSection === item.id ? 'text-[#0e0e12]' : 'text-[#5d5d68] hover:text-[#0e0e12]'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className='hidden items-center gap-3 md:flex'>
          <LanguageSwitch />
          <a
            href='#contato'
            className='inline-flex items-center gap-1.5 rounded-full bg-[#0e0e12] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#6d3fe8]'
          >
            <span>{language === 'en' ? 'Let’s talk' : 'Vamos conversar'}</span>
            <ArrowUpRight className='h-4 w-4' />
          </a>
        </div>

        <div className='flex items-center gap-2.5 md:hidden'>
          <LanguageSwitch />
          <button
            type='button'
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? translations.navbar.closeMenu : translations.navbar.openMenu}
            aria-expanded={mobileOpen}
            className='inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#e2e2e7] bg-white text-[#0e0e12]'
          >
            {mobileOpen ? <X className='h-5 w-5' /> : <Menu className='h-5 w-5' />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className='border-b border-[#e2e2e7] bg-[#f2f2f4] px-5 pb-6 pt-3 shadow-lg md:hidden'>
          <nav aria-label={translations.navbar.navigationLabel} className='flex flex-col gap-1'>
            {navItems.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-xl px-4 py-3 text-base font-semibold transition-colors ${
                  activeSection === item.id
                    ? 'bg-white text-[#0e0e12]'
                    : 'text-[#5d5d68] hover:bg-white/60 hover:text-[#0e0e12]'
                }`}
              >
                {item.label}
              </a>
            ))}
            <a
              href='#contato'
              onClick={() => setMobileOpen(false)}
              className='mt-3 inline-flex items-center justify-center gap-2 rounded-full bg-[#0e0e12] px-5 py-3 text-sm font-semibold text-white'
            >
              <span>{language === 'en' ? 'Let’s talk' : 'Vamos conversar'}</span>
              <ArrowUpRight className='h-4 w-4' />
            </a>
          </nav>
        </div>
      )}
    </header>
  )
}

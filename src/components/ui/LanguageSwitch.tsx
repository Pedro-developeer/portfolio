'use client'

import { useLanguage } from '@/hooks/useLanguage'

export function LanguageSwitch() {
  const { language, setLanguage } = useLanguage()

  return (
    <div
      className='inline-flex items-center rounded-full border border-[#e2e2e7] bg-white p-1'
      role='group'
      aria-label='Selecionar idioma'
    >
      <button
        type='button'
        onClick={() => setLanguage('pt')}
        aria-pressed={language === 'pt'}
        className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
          language === 'pt'
            ? 'bg-[#0e0e12] text-white'
            : 'text-[#5d5d68] hover:text-[#0e0e12]'
        }`}
      >
        PT
      </button>
      <button
        type='button'
        onClick={() => setLanguage('en')}
        aria-pressed={language === 'en'}
        className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
          language === 'en'
            ? 'bg-[#0e0e12] text-white'
            : 'text-[#5d5d68] hover:text-[#0e0e12]'
        }`}
      >
        EN
      </button>
    </div>
  )
}

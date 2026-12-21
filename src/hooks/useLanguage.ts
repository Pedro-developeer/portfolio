'use client'

import { useEffect } from 'react'
import useLanguageStore from '@/store/langStore'
import { en, pt } from '@/data/portfolio'
import type { Language } from '@/types/portfolio'

export const useLanguage = () => {
  const { language, setLanguage, toggleLanguage } = useLanguageStore()

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('portfolio-lang') as Language | null
      if ((saved === 'pt' || saved === 'en') && saved !== language) {
        setLanguage(saved)
      }
    } catch {
      // Ignore storage access errors
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const translations = language === 'en' ? en : pt

  return {
    language,
    setLanguage,
    toggleLanguage,
    translations,
  }
}

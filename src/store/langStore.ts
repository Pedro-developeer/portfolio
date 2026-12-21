import { create } from 'zustand'
import type { Language } from '@/types/portfolio'

interface LanguageState {
  language: Language
  setLanguage: (language: Language) => void
  toggleLanguage: () => void
}

const useLanguageStore = create<LanguageState>((set) => ({
  language: 'pt',
  setLanguage: (language) => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem('portfolio-lang', language)
        document.documentElement.lang = language === 'en' ? 'en' : 'pt-BR'
      } catch {
        // Ignore storage errors in restricted environments
      }
    }
    set({ language })
  },
  toggleLanguage: () =>
    set((state) => {
      const next: Language = state.language === 'pt' ? 'en' : 'pt'
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem('portfolio-lang', next)
          document.documentElement.lang = next === 'en' ? 'en' : 'pt-BR'
        } catch {
          // Ignore storage errors in restricted environments
        }
      }
      return { language: next }
    }),
}))

export default useLanguageStore

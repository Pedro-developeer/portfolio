'use client'

import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { Cpu, Layers, ShieldCheck, Smartphone, Sparkles } from 'lucide-react'
import { useLanguage } from '@/hooks/useLanguage'

const CHAPTERS = {
  pt: [
    {
      code: 'CENA 01',
      eyebrow: 'ESCALA & DESIGN SYSTEMS',
      headline: 'Interfaces que escalam para 15+ segmentos.',
      description:
        'Design Systems white-label e Server-Driven UI em Flutter para produtos financeiros de alta exigência, mantendo identidade visual e velocidade de entrega.',
      metric: '15+',
      metricLabel: 'segmentos em produção',
      tags: ['Design System', 'SDUI', 'White-label', 'Material Design'],
      accent: 'from-[#8d97ff]/30 via-[#7A87FB]/10 to-transparent',
    },
    {
      code: 'CENA 02',
      eyebrow: 'QUALIDADE & SEGURANÇA',
      headline: 'Obsessão por consistência, testes e antifraude.',
      description:
        'Widget tests, Golden tests, Clean Architecture e integrações críticas de segurança com MFA, FaceTec, Topaz e Dynatrace para experiências confiáveis.',
      metric: '60 FPS',
      metricLabel: 'fluidez e confiabilidade',
      tags: ['Golden Tests', 'Widget Testing', 'Clean Architecture', 'MFA / Antifraude'],
      accent: 'from-emerald-400/25 via-[#8d97ff]/10 to-transparent',
    },
    {
      code: 'CENA 03',
      eyebrow: 'DO CÓDIGO ÀS LOJAS',
      headline: 'Produtos reais nas mãos de milhares de usuários.',
      description:
        'Ciclo completo em iOS e Android — da arquitetura e animações à publicação no Google Play Console, App Store Connect e TestFlight, superando 50 mil downloads.',
      metric: '50K+',
      metricLabel: 'downloads alcançados',
      tags: ['Flutter', 'Swift & Kotlin', 'Google Play', 'App Store'],
      accent: 'from-[#ffd49c]/28 via-[#ffd49c]/10 to-transparent',
    },
  ],
  en: [
    {
      code: 'SCENE 01',
      eyebrow: 'SCALE & DESIGN SYSTEMS',
      headline: 'Interfaces built to scale across 15+ industries.',
      description:
        'White-label Design Systems and Server-Driven UI in Flutter powering high-scale financial products with visual consistency and fast delivery.',
      metric: '15+',
      metricLabel: 'industries in production',
      tags: ['Design System', 'SDUI', 'White-label', 'Material Design'],
      accent: 'from-[#8d97ff]/30 via-[#7A87FB]/10 to-transparent',
    },
    {
      code: 'SCENE 02',
      eyebrow: 'QUALITY & SECURITY',
      headline: 'Obsession with visual craft, testing, and security.',
      description:
        'Widget tests, Golden tests, Clean Architecture, and critical anti-fraud integrations including MFA, FaceTec, Topaz, and Dynatrace.',
      metric: '60 FPS',
      metricLabel: 'smooth & reliable UX',
      tags: ['Golden Tests', 'Widget Testing', 'Clean Architecture', 'MFA / Anti-Fraud'],
      accent: 'from-emerald-400/25 via-[#8d97ff]/10 to-transparent',
    },
    {
      code: 'SCENE 03',
      eyebrow: 'FROM CODE TO STORES',
      headline: 'Real mobile products in thousands of hands.',
      description:
        'End-to-end delivery across iOS and Android — from architecture and motion to Google Play Console, App Store Connect, and TestFlight, surpassing 50K+ downloads.',
      metric: '50K+',
      metricLabel: 'downloads reached',
      tags: ['Flutter', 'Swift & Kotlin', 'Google Play', 'App Store'],
      accent: 'from-[#ffd49c]/28 via-[#ffd49c]/10 to-transparent',
    },
  ],
} as const

export const CinematicShowcase = () => {
  const { language } = useLanguage()
  const chapters = language === 'en' ? CHAPTERS.en : CHAPTERS.pt
  const reduceMotion = useReducedMotion()
  const stageRef = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start start', 'end end'],
  })

  const smooth = useSpring(scrollYProgress, { stiffness: 100, damping: 28, mass: 0.25 })

  // Scene 1: 0 -> 0.36
  const s1Opacity = useTransform(smooth, [0, 0.25, 0.36], [1, 1, 0])
  const s1Y = useTransform(smooth, [0, 0.25, 0.36], [0, 0, -40])
  const s1Scale = useTransform(smooth, [0, 0.36], [1, 0.96])

  // Scene 2: 0.28 -> 0.72
  const s2Opacity = useTransform(smooth, [0.28, 0.38, 0.62, 0.72], [0, 1, 1, 0])
  const s2Y = useTransform(smooth, [0.28, 0.38, 0.62, 0.72], [44, 0, 0, -40])
  const s2Scale = useTransform(smooth, [0.28, 0.38, 0.72], [0.96, 1, 0.96])

  // Scene 3: 0.64 -> 1
  const s3Opacity = useTransform(smooth, [0.64, 0.76, 1], [0, 1, 1])
  const s3Y = useTransform(smooth, [0.64, 0.76, 1], [44, 0, 0])
  const s3Scale = useTransform(smooth, [0.64, 0.76, 1], [0.96, 1, 1])

  // Ambient camera light sweep across the whole cinema sequence
  const beamX = useTransform(smooth, [0, 0.5, 1], ['-28%', '0%', '28%'])
  const ringScale = useTransform(smooth, [0, 0.5, 1], [0.88, 1.06, 1.18])
  const progressBar = useTransform(smooth, [0, 1], ['0%', '100%'])

  const sceneMotion = [
    { opacity: s1Opacity, y: s1Y, scale: s1Scale, icon: Layers },
    { opacity: s2Opacity, y: s2Y, scale: s2Scale, icon: ShieldCheck },
    { opacity: s3Opacity, y: s3Y, scale: s3Scale, icon: Smartphone },
  ]

  // Accessible / mobile fallback: clean stacked cinematic frames
  if (reduceMotion) {
    return (
      <section aria-label='Showcase' className='space-y-6'>
        {chapters.map((chapter) => (
          <div
            key={chapter.code}
            className='rounded-[2rem] border border-white/10 bg-[#0a0d15] p-8 sm:p-10'
          >
            <p className='font-mono text-xs uppercase tracking-[0.24em] text-[#b8bdff]'>
              {chapter.code} · {chapter.eyebrow}
            </p>
            <h3 className='mt-3 text-2xl font-bold text-white sm:text-4xl'>{chapter.headline}</h3>
            <p className='mt-4 max-w-2xl text-sm leading-7 text-white/65 sm:text-base'>
              {chapter.description}
            </p>
          </div>
        ))}
      </section>
    )
  }

  return (
    <section aria-label='Cinematic engineering showcase' className='relative'>
      {/* Mobile clean stacked view */}
      <div className='space-y-5 lg:hidden'>
        {chapters.map((chapter) => (
          <div
            key={chapter.code}
            className='relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#0a0d15] p-6 sm:p-8'
          >
            <div
              className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${chapter.accent} opacity-60`}
              aria-hidden='true'
            />
            <div className='relative z-10'>
              <p className='font-mono text-[11px] uppercase tracking-[0.22em] text-[#b8bdff]'>
                {chapter.code} · {chapter.eyebrow}
              </p>
              <h3 className='mt-3 text-2xl font-bold leading-tight text-white'>
                {chapter.headline}
              </h3>
              <p className='mt-3 text-sm leading-7 text-white/65'>{chapter.description}</p>
              <div className='mt-5 flex items-baseline gap-2.5'>
                <span className='bg-gradient-to-r from-[#a5aaff] to-[#ffd49c] bg-clip-text text-3xl font-extrabold text-transparent'>
                  {chapter.metric}
                </span>
                <span className='font-mono text-xs text-white/50'>{chapter.metricLabel}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Full-Viewport Pinned Cinematic Stage */}
      <div ref={stageRef} className='relative hidden h-[280vh] lg:block'>
        <div className='sticky top-20 flex h-[calc(100vh-6.5rem)] items-center'>
          <div className='relative flex h-full max-h-[640px] w-full flex-col justify-between overflow-hidden rounded-[2.25rem] border border-white/[0.12] bg-[#080b12] p-12 shadow-[0_35px_120px_rgba(0,0,0,0.75)]'>
            {/* Volumetric moving cinema light */}
            <motion.div
              aria-hidden='true'
              style={{ x: beamX }}
              className='pointer-events-none absolute -top-24 left-1/2 h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-gradient-to-r from-[#7A87FB]/22 via-[#c7b8ff]/14 to-[#FFD49C]/18 blur-[110px]'
            />

            {/* Subtle expanding geometric lens ring */}
            <motion.div
              aria-hidden='true'
              style={{ scale: ringScale }}
              className='pointer-events-none absolute right-[-120px] top-1/2 h-[480px] w-[480px] -translate-y-1/2 rounded-full border border-white/[0.06]'
            />
            <div
              aria-hidden='true'
              className='bg-architectural-grid pointer-events-none absolute inset-0 opacity-35'
            />

            {/* Top Widescreen Cinema HUD Bar */}
            <div className='relative z-20 flex items-center justify-between border-b border-white/[0.08] pb-5'>
              <div className='flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.24em] text-white/55'>
                <Sparkles size={14} className='text-[#ffd49c]' aria-hidden='true' />
                <span>PEDRO HENRIQUE · DEV MOBILE</span>
              </div>
              <div className='flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-white/45'>
                <Cpu size={13} className='text-[#a5aaff]' aria-hidden='true' />
                <span>{language === 'en' ? 'SCROLL TO DIRECT' : 'ROLE PARA AVANÇAR AS CENAS'}</span>
              </div>
            </div>

            {/* Pinned Crossfading Cinema Scenes */}
            <div className='relative z-10 flex-1'>
              {chapters.map((chapter, index) => {
                const { opacity, y, scale, icon: Icon } = sceneMotion[index]
                return (
                  <motion.div
                    key={chapter.code}
                    style={{ opacity, y, scale, willChange: 'transform, opacity' }}
                    className='absolute inset-0 grid grid-cols-[1.2fr_0.8fr] items-center gap-12'
                  >
                    <div>
                      <span className='inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#c2c7ff]'>
                        <span>{chapter.code}</span>
                        <span className='text-white/25'>·</span>
                        <span className='text-white/70'>{chapter.eyebrow}</span>
                      </span>

                      <h3 className='mt-6 text-4xl font-bold leading-[1.08] tracking-[-0.04em] text-white xl:text-5xl'>
                        {chapter.headline}
                      </h3>

                      <p className='mt-5 max-w-xl text-base leading-8 text-white/65'>
                        {chapter.description}
                      </p>

                      <ul className='mt-7 flex flex-wrap gap-2'>
                        {chapter.tags.map((tag) => (
                          <li
                            key={tag}
                            className='rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 font-mono text-xs text-white/75'
                          >
                            {tag}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Right Dramatic Metric Lens Frame */}
                    <div className='relative flex items-center justify-center'>
                      <div
                        className={`relative flex h-72 w-72 flex-col items-center justify-center rounded-full border border-white/15 bg-gradient-to-br ${chapter.accent} p-8 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-md`}
                      >
                        <span className='flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-black/40 text-[#d4d7ff]'>
                          <Icon size={22} aria-hidden='true' />
                        </span>
                        <span className='mt-5 bg-gradient-to-r from-white via-[#d7c8ff] to-[#ffd49c] bg-clip-text text-6xl font-extrabold tracking-tight text-transparent'>
                          {chapter.metric}
                        </span>
                        <span className='mt-2 font-mono text-xs uppercase tracking-[0.18em] text-white/60'>
                          {chapter.metricLabel}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </div>

            {/* Bottom Cinema Timeline Scrubber */}
            <div className='relative z-20 flex items-center gap-4 border-t border-white/[0.08] pt-5'>
              <span className='font-mono text-[11px] text-white/45'>01</span>
              <div className='h-[3px] flex-1 overflow-hidden rounded-full bg-white/10'>
                <motion.div
                  style={{ width: progressBar }}
                  className='h-full rounded-full bg-gradient-to-r from-[#8d97ff] via-[#d7c8ff] to-[#ffd49c]'
                />
              </div>
              <span className='font-mono text-[11px] text-white/45'>03</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

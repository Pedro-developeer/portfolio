'use client'

import { useRef, useState } from 'react'
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import {
  Activity,
  Check,
  Dumbbell,
  Layers,
  Palette,
  Sparkles,
  Timer,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import { useLanguage } from '@/hooks/useLanguage'

type AppTab = 'forja' | 'wealt' | 'sdui'
type WealtRange = '7D' | '30D' | '1A'
type SduiThemeKey = 'indigo' | 'champagne' | 'emerald'

const WEALT_BARS: Record<WealtRange, number[]> = {
  '7D': [42, 65, 52, 78, 60, 88, 72],
  '30D': [55, 48, 70, 62, 84, 76, 94],
  '1A': [35, 50, 62, 74, 80, 90, 100],
}

const SDUI_THEMES: Record<
  SduiThemeKey,
  { name: string; dot: string; gradient: string; accentText: string; chipBg: string }
> = {
  indigo: {
    name: 'XP Indigo',
    dot: 'bg-[#8d97ff]',
    gradient: 'from-[#7A87FB] to-[#a998ff]',
    accentText: 'text-[#c2c7ff]',
    chipBg: 'bg-[#7A87FB]/15 border-[#7A87FB]/35',
  },
  champagne: {
    name: 'Gold',
    dot: 'bg-[#ffd49c]',
    gradient: 'from-[#ffd49c] to-[#f7a874]',
    accentText: 'text-[#ffd49c]',
    chipBg: 'bg-[#ffd49c]/15 border-[#ffd49c]/35',
  },
  emerald: {
    name: 'Mint',
    dot: 'bg-emerald-400',
    gradient: 'from-emerald-400 to-teal-300',
    accentText: 'text-emerald-300',
    chipBg: 'bg-emerald-400/15 border-emerald-400/35',
  },
}

export const InteractivePhoneShowcase = () => {
  const { translations } = useLanguage()
  const copy = translations.heroVisual

  const [activeTab, setActiveTab] = useState<AppTab>('forja')
  const [workoutDone, setWorkoutDone] = useState(false)
  const [wealtRange, setWealtRange] = useState<WealtRange>('30D')
  const [sduiTheme, setSduiTheme] = useState<SduiThemeKey>('indigo')

  const sceneRef = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()

  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const smoothX = useSpring(pointerX, { stiffness: 120, damping: 20, mass: 0.6 })
  const smoothY = useSpring(pointerY, { stiffness: 120, damping: 20, mass: 0.6 })
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-10, 10])
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [8, -8])

  const { scrollYProgress } = useScroll({ target: sceneRef, offset: ['start end', 'end start'] })
  const scrollOffset = useTransform(scrollYProgress, [0, 1], [18, -18])
  const y = useSpring(scrollOffset, { stiffness: 70, damping: 20 })

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch' || reduceMotion) return
    const bounds = event.currentTarget.getBoundingClientRect()
    pointerX.set((event.clientX - bounds.left) / bounds.width - 0.5)
    pointerY.set((event.clientY - bounds.top) / bounds.height - 0.5)
  }

  const resetPointer = () => {
    pointerX.set(0)
    pointerY.set(0)
  }

  const tabs: { id: AppTab; label: string; icon: typeof Dumbbell }[] = [
    { id: 'forja', label: copy.apps.forja.tabLabel, icon: Dumbbell },
    { id: 'wealt', label: copy.apps.wealt.tabLabel, icon: Wallet },
    { id: 'sdui', label: copy.apps.sdui.tabLabel, icon: Layers },
  ]

  const currentTheme = SDUI_THEMES[sduiTheme]

  return (
    <div className='flex flex-col items-center'>
      <div
        ref={sceneRef}
        className='hero-scene relative mx-auto h-[390px] w-full max-w-[380px] select-none sm:h-[440px] lg:h-[500px] lg:max-w-[460px]'
        onPointerMove={handlePointerMove}
        onPointerLeave={resetPointer}
        role='region'
        aria-label={copy.ariaLabel}
      >
        <motion.div
          className='absolute inset-0'
          style={{
            y: reduceMotion ? 0 : y,
            rotateX: reduceMotion ? 0 : rotateX,
            rotateY: reduceMotion ? 0 : rotateY,
            transformStyle: 'preserve-3d',
          }}
        >
          <div
            className='absolute left-1/2 top-1/2 h-[76%] w-[76%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#7A87FB]/18 blur-[80px]'
            aria-hidden='true'
          />
          <div
            className='hero-orbit absolute left-1/2 top-1/2 h-[72%] w-[72%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.08]'
            aria-hidden='true'
          />
          <div
            className='hero-orbit hero-orbit--tilted absolute left-1/2 top-1/2 h-[88%] w-[88%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#a5aaff]/15'
            aria-hidden='true'
          />

          {/* 3D iPhone Chassis */}
          <div
            className='hero-phone absolute left-1/2 top-1/2 h-[356px] w-[200px] -translate-x-1/2 -translate-y-1/2 rounded-[2.6rem] border border-white/25 bg-gradient-to-b from-[#1a1d28] via-[#11131b] to-[#0d0f16] p-[8px] shadow-[0_38px_110px_rgba(0,0,0,0.72)] sm:h-[404px] sm:w-[228px] lg:h-[444px] lg:w-[252px]'
            style={{ transform: 'translate(-50%, -50%) translateZ(55px) rotateY(-6deg) rotateZ(-3deg)' }}
          >
            <div className='relative flex h-full flex-col overflow-hidden rounded-[2.1rem] border border-white/[0.07] bg-[#10131c] px-3.5 pb-3 pt-3.5 sm:px-4 sm:pt-4'>
              {/* Dynamic Island */}
              <div
                className='mx-auto mb-2.5 h-3.5 w-16 rounded-full bg-black/90 ring-1 ring-white/10'
                aria-hidden='true'
              />

              {/* Status Bar */}
              <div className='flex items-center justify-between font-mono text-[9px] text-white/55 sm:text-[10px]'>
                <span>09:41</span>
                <span className='flex items-center gap-1.5'>
                  <span className='h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400' />
                  {copy.apps[activeTab].status}
                </span>
              </div>

              {/* Dynamic Screen Content */}
              <AnimatePresence mode='wait'>
                {activeTab === 'forja' && (
                  <motion.div
                    key='forja'
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                    className='mt-3.5 flex flex-1 flex-col sm:mt-4'
                  >
                    <div className='flex items-center justify-between'>
                      <div>
                        <p className='font-mono text-[8px] uppercase tracking-[0.18em] text-[#a5aaff] sm:text-[9px]'>
                          {copy.apps.forja.brand}
                        </p>
                        <h3 className='mt-0.5 text-sm font-semibold tracking-tight text-white sm:text-base'>
                          {copy.apps.forja.title}
                        </h3>
                      </div>
                      <span className='flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06]'>
                        <Dumbbell size={14} className='text-[#d4d7ff]' aria-hidden='true' />
                      </span>
                    </div>

                    <div className='mt-3.5 rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#23273b] to-[#161924] p-3'>
                      <span className='font-mono text-[8px] text-white/55 sm:text-[9px]'>
                        {copy.apps.forja.progressLabel}
                      </span>
                      <div className='mt-1.5 flex items-end gap-1.5'>
                        <span className='text-2xl font-bold leading-none text-white sm:text-3xl'>
                          {workoutDone ? 5 : 4}
                        </span>
                        <span className='pb-0.5 text-[10px] text-white/50 sm:text-xs'>
                          {copy.apps.forja.sessionUnit}
                        </span>
                      </div>
                      <div className='mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/10'>
                        <motion.div
                          animate={{ width: workoutDone ? '100%' : '80%' }}
                          transition={{ type: 'spring', stiffness: 200, damping: 24 }}
                          className='h-full rounded-full bg-gradient-to-r from-[#8d97ff] to-[#ffd49c]'
                        />
                      </div>
                    </div>

                    <p className='mb-1.5 mt-3.5 font-mono text-[8px] uppercase tracking-wider text-white/45 sm:text-[9px]'>
                      {copy.apps.forja.currentSession}
                    </p>
                    <div className='flex items-center gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.035] p-2.5'>
                      <span className='flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#a5aaff]/12 text-[#c2c5ff]'>
                        <Activity size={15} aria-hidden='true' />
                      </span>
                      <span className='min-w-0 flex-1'>
                        <span className='block truncate text-[11px] font-medium text-white'>
                          {copy.apps.forja.workoutTitle}
                        </span>
                        <span className='mt-0.5 block text-[9px] text-white/45'>
                          {copy.apps.forja.workoutDetails}
                        </span>
                      </span>
                    </div>

                    <button
                      type='button'
                      onClick={() => setWorkoutDone((prev) => !prev)}
                      className={`mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-[11px] font-semibold transition-all ${
                        workoutDone
                          ? 'border border-emerald-400/35 bg-emerald-400/15 text-emerald-300'
                          : 'bg-gradient-to-r from-[#8d97ff] to-[#ffd49c] text-[#0d0f15] hover:brightness-105'
                      }`}
                    >
                      {workoutDone && <Check size={13} aria-hidden='true' />}
                      <span>
                        {workoutDone ? copy.apps.forja.completedAction : copy.apps.forja.tapAction}
                      </span>
                    </button>

                    <div className='mt-auto flex items-center justify-between border-t border-white/[0.07] pt-2.5 text-white/40'>
                      <Activity size={13} aria-hidden='true' />
                      <Dumbbell size={13} className='text-[#a5aaff]' aria-hidden='true' />
                      <Timer size={13} aria-hidden='true' />
                      <span className='h-3.5 w-3.5 rounded-full border border-white/20' />
                    </div>
                  </motion.div>
                )}

                {activeTab === 'wealt' && (
                  <motion.div
                    key='wealt'
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                    className='mt-3.5 flex flex-1 flex-col sm:mt-4'
                  >
                    <div className='flex items-center justify-between'>
                      <div>
                        <p className='font-mono text-[8px] uppercase tracking-[0.18em] text-[#ffd49c] sm:text-[9px]'>
                          {copy.apps.wealt.brand}
                        </p>
                        <h3 className='mt-0.5 text-sm font-semibold tracking-tight text-white sm:text-base'>
                          {copy.apps.wealt.title}
                        </h3>
                      </div>
                      <span className='flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-[#ffd49c]/10 text-[#ffd49c]'>
                        <Wallet size={14} aria-hidden='true' />
                      </span>
                    </div>

                    <div className='mt-3 rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#231f24] to-[#151720] p-3'>
                      <div className='flex items-center justify-between'>
                        <span className='font-mono text-[8px] text-white/50'>
                          {copy.apps.wealt.balanceLabel}
                        </span>
                        <span className='rounded-full bg-emerald-400/15 px-1.5 py-0.5 font-mono text-[8px] text-emerald-300'>
                          {copy.apps.wealt.monthlyChange}
                        </span>
                      </div>

                      <div className='mt-3 flex h-16 items-end gap-1.5'>
                        {WEALT_BARS[wealtRange].map((height, index) => (
                          <motion.div
                            key={`${wealtRange}-${index}`}
                            initial={{ height: '15%' }}
                            animate={{ height: `${height}%` }}
                            transition={{ duration: 0.35, delay: index * 0.03 }}
                            className='flex-1 rounded-t-md bg-gradient-to-t from-[#7A87FB]/60 to-[#ffd49c]'
                          />
                        ))}
                      </div>

                      <div className='mt-2.5 flex gap-1 rounded-lg bg-black/30 p-0.5'>
                        {(['7D', '30D', '1A'] as WealtRange[]).map((range) => (
                          <button
                            key={range}
                            type='button'
                            onClick={() => setWealtRange(range)}
                            className={`flex-1 rounded-md py-1 font-mono text-[9px] font-semibold transition-colors ${
                              wealtRange === range
                                ? 'bg-white/15 text-white'
                                : 'text-white/45 hover:text-white/80'
                            }`}
                          >
                            {range}
                          </button>
                        ))}
                      </div>
                    </div>

                    <p className='mb-1.5 mt-3 font-mono text-[8px] uppercase tracking-wider text-white/45'>
                      {copy.apps.wealt.categoriesLabel}
                    </p>
                    <div className='space-y-1.5'>
                      <div className='flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.03] px-2.5 py-2 text-[10px]'>
                        <span className='truncate text-white/85'>{copy.apps.wealt.cat1}</span>
                        <span className='font-mono text-emerald-300'>82%</span>
                      </div>
                      <div className='flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.03] px-2.5 py-2 text-[10px]'>
                        <span className='truncate text-white/85'>{copy.apps.wealt.cat2}</span>
                        <span className='font-mono text-[#ffd49c]'>64%</span>
                      </div>
                    </div>

                    <div className='mt-auto flex items-center justify-between border-t border-white/[0.07] pt-2.5 text-white/40'>
                      <TrendingUp size={13} className='text-[#ffd49c]' aria-hidden='true' />
                      <Wallet size={13} aria-hidden='true' />
                      <Activity size={13} aria-hidden='true' />
                      <span className='h-3.5 w-3.5 rounded-full border border-white/20' />
                    </div>
                  </motion.div>
                )}

                {activeTab === 'sdui' && (
                  <motion.div
                    key='sdui'
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                    className='mt-3.5 flex flex-1 flex-col sm:mt-4'
                  >
                    <div className='flex items-center justify-between'>
                      <div>
                        <p className={`font-mono text-[8px] uppercase tracking-[0.18em] sm:text-[9px] ${currentTheme.accentText}`}>
                          {copy.apps.sdui.brand}
                        </p>
                        <h3 className='mt-0.5 text-sm font-semibold tracking-tight text-white sm:text-base'>
                          {copy.apps.sdui.title}
                        </h3>
                      </div>
                      <span className={`flex h-8 w-8 items-center justify-center rounded-xl border ${currentTheme.chipBg} ${currentTheme.accentText}`}>
                        <Palette size={14} aria-hidden='true' />
                      </span>
                    </div>

                    <p className='mt-3 font-mono text-[8px] uppercase tracking-wider text-white/45'>
                      {copy.apps.sdui.themeLabel}
                    </p>
                    <div className='mt-1.5 flex gap-1.5'>
                      {(Object.keys(SDUI_THEMES) as SduiThemeKey[]).map((key) => {
                        const t = SDUI_THEMES[key]
                        const selected = sduiTheme === key
                        return (
                          <button
                            key={key}
                            type='button'
                            onClick={() => setSduiTheme(key)}
                            className={`flex flex-1 items-center justify-center gap-1 rounded-lg border px-1.5 py-1.5 text-[9px] font-medium transition-all ${
                              selected
                                ? 'border-white/30 bg-white/12 text-white'
                                : 'border-white/10 bg-white/[0.03] text-white/55 hover:text-white'
                            }`}
                          >
                            <span className={`h-2 w-2 rounded-full ${t.dot}`} />
                            <span className='truncate'>{t.name.split(' ')[0]}</span>
                          </button>
                        )
                      })}
                    </div>

                    <div className={`mt-3 rounded-2xl border p-3 transition-colors ${currentTheme.chipBg}`}>
                      <span className='font-mono text-[8px] uppercase tracking-wider text-white/60'>
                        {'{ "type": "ds_card" }'}
                      </span>
                      <p className='mt-1.5 text-xs font-semibold text-white'>
                        {copy.apps.sdui.previewTitle}
                      </p>
                      <p className='mt-1 text-[10px] leading-4 text-white/65'>
                        {copy.apps.sdui.previewSubtitle}
                      </p>
                      <div
                        className={`mt-3 rounded-xl bg-gradient-to-r py-1.5 text-center text-[10px] font-semibold text-[#0b0d13] ${currentTheme.gradient}`}
                      >
                        {copy.apps.sdui.primaryAction}
                      </div>
                    </div>

                    <div className='mt-auto flex items-center justify-between border-t border-white/[0.07] pt-2.5 font-mono text-[9px] text-white/45'>
                      <span>white-label</span>
                      <span className={currentTheme.accentText}>{copy.apps.sdui.tokenLabel}</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Floating Metric Cards */}
          <motion.div
            className='pointer-events-none absolute right-0 top-[14%] hidden sm:block lg:right-[-4%]'
            animate={reduceMotion ? undefined : { y: [0, -8, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <div className='flex items-center gap-2.5 rounded-2xl border border-white/15 bg-[#151824]/88 p-3 shadow-2xl backdrop-blur-xl [transform:translateZ(105px)]'>
              <span className='flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-400/12 text-emerald-300'>
                <Activity size={16} aria-hidden='true' />
              </span>
              <span>
                <span className='block font-mono text-[9px] uppercase tracking-wider text-white/45'>
                  {copy.apps.forja.consistency}
                </span>
                <span className='mt-0.5 block text-xs font-semibold text-white'>
                  {workoutDone ? '+18%' : '+12%'}{' '}
                  <span className='text-[10px] font-normal text-emerald-300'>
                    {copy.apps.forja.thisWeek}
                  </span>
                </span>
              </span>
            </div>
          </motion.div>

          <motion.div
            className='pointer-events-none absolute bottom-[12%] left-0 hidden sm:block lg:left-[-4%]'
            animate={reduceMotion ? undefined : { y: [0, 8, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
          >
            <div className='flex items-center gap-2.5 rounded-2xl border border-white/15 bg-[#151824]/88 p-3 shadow-2xl backdrop-blur-xl [transform:translateZ(125px)]'>
              <span className='flex h-8 w-8 items-center justify-center rounded-xl bg-[#ffd49c]/12 text-[#ffd49c]'>
                <Sparkles size={16} aria-hidden='true' />
              </span>
              <span>
                <span className='block font-mono text-[9px] uppercase tracking-wider text-white/45'>
                  {copy.apps.forja.evolution}
                </span>
                <span className='mt-0.5 block text-xs font-semibold text-white'>
                  {copy.apps.forja.progressPhrase}
                </span>
              </span>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Interactive App Switcher Pills */}
      <div className='mt-3 flex flex-col items-center gap-2'>
        <div
          role='tablist'
          aria-label={copy.switchHint}
          className='inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.035] p-1 backdrop-blur-md'
        >
          {tabs.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id
            return (
              <button
                key={id}
                role='tab'
                type='button'
                aria-selected={active}
                onClick={() => setActiveTab(id)}
                className={`relative isolate inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#a5aaff] ${
                  active ? 'font-semibold text-[#0c0e14]' : 'text-white/65 hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId='hero-phone-tab'
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className='absolute inset-0 z-0 rounded-full bg-gradient-to-r from-[#a5aaff] to-[#ffd49c]'
                  />
                )}
                <Icon size={13} className='relative z-10' aria-hidden='true' />
                <span className='relative z-10'>{label}</span>
              </button>
            )
          })}
        </div>
        <span className='font-mono text-[10px] uppercase tracking-[0.18em] text-white/35'>
          {copy.switchHint}
        </span>
      </div>
    </div>
  )
}

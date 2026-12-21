'use client'

import { useRef } from 'react'
import type { ReactNode } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'

export const AmbientBackdrop = () => (
  <div aria-hidden='true' className='pointer-events-none fixed inset-0 -z-20 overflow-hidden'>
    <div className='bg-architectural-grid absolute inset-0 opacity-30 [mask-image:radial-gradient(ellipse_at_top,black_20%,transparent_75%)]' />
    <div className='cinema-beam absolute -top-20 left-1/2 h-[640px] w-[1100px] -translate-x-1/2 opacity-80' />
    <div className='absolute -right-32 -top-40 h-[540px] w-[540px] rounded-full bg-[#7A87FB]/[0.09] blur-[150px]' />
    <div className='absolute -left-40 top-[44%] h-[460px] w-[460px] rounded-full bg-[#FFD49C]/[0.05] blur-[150px]' />
    <div className='cinema-vignette absolute inset-0' />
    <div className='cinema-grain absolute inset-0 opacity-[0.03] mix-blend-overlay' />
  </div>
)

interface StickyStackItemProps {
  children: ReactNode
  index: number
  total: number
}

export const StickyStackItem = ({ children, index, total }: StickyStackItemProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  })

  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.25 })
  const isLast = index === total - 1
  const targetScale = isLast ? 1 : Math.max(0.92, 1 - (total - 1 - index) * 0.03)
  const scale = useTransform(smooth, [0, 1], [1, targetScale])
  const opacity = useTransform(smooth, [0, 1], [1, isLast ? 1 : 0.72])

  const topOffset = 88 + index * 22

  return (
    <div
      ref={containerRef}
      style={{ top: `${topOffset}px` }}
      className='sticky mb-8 last:mb-0'
    >
      <motion.div
        style={{
          scale: reduceMotion ? 1 : scale,
          opacity: reduceMotion ? 1 : opacity,
          transformOrigin: 'top center',
          willChange: 'transform, opacity',
        }}
      >
        {children}
      </motion.div>
    </div>
  )
}

interface ContainedImageParallaxProps {
  children: ReactNode
  className?: string
}

export const ContainedImageParallax = ({
  children,
  className = '',
}: ContainedImageParallaxProps) => {
  const ref = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })

  const smooth = useSpring(scrollYProgress, { stiffness: 110, damping: 26, mass: 0.25 })
  const y = useTransform(smooth, [0, 1], [-22, 22])

  return (
    <div ref={ref} className={`relative h-full w-full overflow-hidden ${className}`}>
      <motion.div
        style={{ y: reduceMotion ? 0 : y, willChange: 'transform' }}
        className='relative h-full w-full scale-[1.06]'
      >
        {children}
      </motion.div>
    </div>
  )
}

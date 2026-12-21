'use client'

import { useState } from 'react'
import type { ReactNode } from 'react'

interface SpotlightCardProps {
  children: ReactNode
  className?: string
  spotlightColor?: string
}

export const SpotlightCard = ({
  children,
  className = '',
  spotlightColor = 'rgba(139, 148, 255, 0.16)',
}: SpotlightCardProps) => {
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [opacity, setOpacity] = useState(0)

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return
    const rect = event.currentTarget.getBoundingClientRect()
    setPosition({
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    })
  }

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerEnter={() => setOpacity(1)}
      onPointerLeave={() => setOpacity(0)}
      className={`relative overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.025] transition-colors duration-300 hover:border-white/[0.16] ${className}`}
    >
      <div
        aria-hidden='true'
        className='pointer-events-none absolute -inset-px transition-opacity duration-300'
        style={{
          opacity,
          background: `radial-gradient(420px circle at ${position.x}px ${position.y}px, ${spotlightColor}, transparent 45%)`,
        }}
      />
      <div className='relative z-10 h-full'>{children}</div>
    </div>
  )
}

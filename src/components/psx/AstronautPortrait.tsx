'use client'

/**
 * Crisp 3D-style Avatar Portrait of Pedro Henrique for the optional Guided Audio Tour pill.
 */
export function AstronautPortrait({
  className = 'h-10 w-10',
  speaking = false,
  retro = false,
}: {
  className?: string
  speaking?: boolean
  retro?: boolean
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-full border bg-[#0b101d] transition ${
        speaking
          ? 'border-amber-400/80 shadow-[0_0_16px_rgba(245,158,11,0.35)]'
          : 'border-white/15'
      } ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src='/textures/pedro-codec-psx.png'
        alt='Pedro Henrique'
        className={`h-full w-full object-cover transition-transform duration-200 ${
          retro ? 'psx-canvas-retro' : ''
        } ${speaking ? 'scale-[1.04]' : 'scale-100'}`}
      />
    </div>
  )
}

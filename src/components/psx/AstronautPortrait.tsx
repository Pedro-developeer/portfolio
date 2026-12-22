'use client'

/**
 * PlayStation 1 RPG Codec Portrait of Astronauta Pedro:
 * Custom low-poly masculine PS1 anime character portrait matching the 3D Astronaut Pedro
 * (wavy curly brown hair, translucent round/octagonal glasses, olive-cream spacesuit,
 * vermilion collar, crystal-clear glass helmet bubble & cosmic purple stars).
 */
export function AstronautPortrait({
  className = 'h-16 w-16',
  speaking = false,
}: {
  className?: string
  speaking?: boolean
}) {
  return (
    <div className={`relative overflow-hidden bg-[#14082c] ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src='/textures/pedro-codec-psx.png'
        alt='Astronauta Pedro (PS1 Anime Portrait)'
        className={`psx-canvas h-full w-full object-cover transition-transform duration-150 ${
          speaking ? 'scale-[1.03]' : 'scale-100'
        }`}
      />
      {/* Subtle PS1 CRT codec scanline overlay */}
      <div
        aria-hidden='true'
        className='pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(10,3,24,0.22)_0px,rgba(10,3,24,0.22)_1px,transparent_1px,transparent_3px)]'
      />
      {/* Live radio transmission cyan/amber rim glint when speaking */}
      {speaking && (
        <div
          aria-hidden='true'
          className='pointer-events-none absolute inset-0 animate-pulse border border-[#5eead4]/60 bg-[#5eead4]/5'
        />
      )}
    </div>
  )
}

'use client'

import {
  Check,
  ChevronUp,
  Copy,
  ExternalLink,
  Github,
  Linkedin,
  Mail,
  MessageCircle,
  Radio,
  Rocket,
} from 'lucide-react'
import { useState } from 'react'
import { siteConfig } from '@/config/site'
import type { Language, PortfolioTranslations } from '@/types/portfolio'
import { psxAudio } from '@/lib/psxAudio'

interface MissionOverlayProps {
  language: Language
  t: PortfolioTranslations
  audioUnlocked: boolean
  onStartMission: () => void
  onJumpToSector: (id: string) => void
  onOpenFullCv: () => void
}

/**
 * Pure, uncluttered cinematic space waypoints.
 * Zero heavy card walls — lets the 3D PlayStation 1 Astronaut Pedro, Rocket,
 * Planets, Space Stations, Trophy & Moon shine across the CRT Tube TV screen!
 */
export function MissionOverlay({
  language,
  t,
  audioUnlocked,
  onStartMission,
  onJumpToSector,
  onOpenFullCv,
}: MissionOverlayProps) {
  const isEn = language === 'en'
  const [copiedEmail, setCopiedEmail] = useState(false)

  const handleCopyEmail = async () => {
    psxAudio.playConfirm()
    try {
      await navigator.clipboard.writeText(siteConfig.email)
      setCopiedEmail(true)
      setTimeout(() => setCopiedEmail(false), 2400)
    } catch {
      window.location.href = siteConfig.links.email
    }
  }

  return (
    <div className='pointer-events-none relative z-10 flex flex-col px-4 pr-14 sm:px-8 sm:pr-20 md:pointer-events-auto'>
      {/* ===================================================================== */}
      {/* SECTOR 07 (VERY TOP · 384,400 KM): MOON SUMMIT — FINALE & LINKEDIN    */}
      {/* ===================================================================== */}
      <section
        id='moon-contact'
        data-sector-id='moon-contact'
        className='flex min-h-[100svh] flex-col justify-start pb-36 pt-24 sm:justify-center sm:pb-28'
      >
        <div className='hidden max-w-lg md:block'>
          <p className='font-pixel text-[9px] tracking-widest text-[#5eead4] sm:text-[10px]'>
            🌕 384,400 KM · {isEn ? 'LUNAR LANDING COMPLETE' : 'POUSO LUNAR CONCLUÍDO'}
          </p>
          <h2 className='psx-rgb-text mt-2 font-retro text-3xl font-bold leading-tight text-white sm:text-5xl'>
            {isEn ? 'TOP OF THE MOON' : 'TOPO DA LUA'}
          </h2>
          <p className='mt-3 max-w-md text-xs leading-relaxed text-[#e5dcff] drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] sm:text-sm'>
            {isEn
              ? 'Thank you for flying from Earth to the Moon with me! Connect on LinkedIn or reach out directly below.'
              : 'Foi um prazer voar da Terra até a Lua com você! Para saber mais sobre mim ou iniciar uma missão juntos, acesse meu LinkedIn:'}
          </p>

          <div className='mt-5 flex flex-wrap gap-2.5'>
            <a
              href={siteConfig.links.linkedin}
              target='_blank'
              rel='noreferrer'
              onClick={() => psxAudio.playConfirm()}
              className='psx-btn-amber animate-psx-pulse px-5 py-3 font-pixel text-[9px] sm:text-[10px]'
            >
              <Linkedin className='h-4 w-4' />
              {isEn ? 'ACCESS LINKEDIN' : 'ACESSAR LINKEDIN'}
            </a>

            <a
              href={siteConfig.links.github}
              target='_blank'
              rel='noreferrer'
              onClick={() => psxAudio.playConfirm()}
              className='psx-btn px-4 py-3 font-retro text-xs font-bold'
            >
              <Github className='h-4 w-4' />
              GitHub
            </a>

            <a
              href={siteConfig.links.whatsapp}
              target='_blank'
              rel='noreferrer'
              onClick={() => psxAudio.playConfirm()}
              className='psx-btn px-4 py-3 font-retro text-xs font-bold'
            >
              <MessageCircle className='h-4 w-4 text-[#5eead4]' />
              WhatsApp
            </a>

            <button
              type='button'
              onClick={handleCopyEmail}
              className='psx-btn px-4 py-3 font-retro text-xs font-bold'
            >
              {copiedEmail ? <Check className='h-4 w-4 text-[#5eead4]' /> : <Copy className='h-4 w-4' />}
              {copiedEmail ? t.contactSection.copiedEmailText : 'E-mail'}
            </button>

            <a
              href={siteConfig.links.email}
              onClick={() => psxAudio.playConfirm()}
              className='psx-btn px-3 py-3 text-xs'
              aria-label='Send email'
              title={siteConfig.email}
            >
              <Mail className='h-4 w-4 text-[#ffbe76]' />
            </a>
          </div>

          <div className='mt-5 flex flex-wrap items-center gap-3'>
            <button
              type='button'
              onClick={() => {
                psxAudio.playConfirm()
                onOpenFullCv()
              }}
              className='font-pixel text-[8px] text-[#c4b5fd] underline-offset-4 hover:text-[#ffbe76] hover:underline'
            >
              [💾 {isEn ? 'OPEN FULL WRITTEN CV' : 'ABRIR CURRÍCULO COMPLETO'}]
            </button>
            <button
              type='button'
              onClick={() => {
                psxAudio.playThruster()
                onJumpToSector('earth-launchpad')
              }}
              className='font-pixel text-[8px] text-[#a78bfa] underline-offset-4 hover:text-white hover:underline'
            >
              [▼ {isEn ? 'REPLAY FROM EARTH' : 'RECOMEÇAR DA TERRA'}]
            </button>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTOR 06 (320,000 KM): LUNAR ORBIT — CREW RADIO ENDORSEMENTS         */}
      {/* ===================================================================== */}
      <section
        id='lunar-codec'
        data-sector-id='lunar-codec'
        className='flex min-h-[100svh] flex-col justify-start pb-36 pt-24 sm:justify-center sm:pb-28'
      >
        <div className='hidden max-w-md md:block'>
          <p className='font-pixel text-[9px] text-[#ffbe76]'>
            📡 320,000 KM · CODEC 140.85 MHz
          </p>
          <h2 className='psx-rgb-text mt-2 font-retro text-3xl font-bold text-white sm:text-4xl'>
            {t.recommendationsSection.title}
          </h2>
          <div className='mt-3 flex flex-wrap gap-1.5'>
            {t.recommendationsSection.recommendationsList.map((r) => (
              <span
                key={r.id}
                className='border border-[#7c3aed]/70 bg-[#120628]/70 px-2.5 py-1 text-[11px] text-[#e5dcff] backdrop-blur-sm'
              >
                ★ {r.name}
              </span>
            ))}
          </div>
          <button
            type='button'
            onClick={() => {
              psxAudio.playConfirm()
              onOpenFullCv()
            }}
            className='mt-4 font-pixel text-[8px] text-[#5eead4] hover:underline'
          >
            ▸ {isEn ? 'READ FULL RECOMMENDATIONS' : 'LER RECOMENDAÇÕES COMPLETAS'}
          </button>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTOR 05 (240,000 KM): PURPLE NEBULA — AUTHOR PROJECTS               */}
      {/* ===================================================================== */}
      <section
        id='nebula-projects'
        data-sector-id='nebula-projects'
        className='flex min-h-[100svh] flex-col justify-start pb-36 pt-24 sm:justify-center sm:pb-28'
      >
        <div className='hidden max-w-md md:block'>
          <p className='font-pixel text-[9px] text-[#c084fc]'>
            💿 240,000 KM · {t.projectsSection.eyebrow.toUpperCase()}
          </p>
          <h2 className='psx-rgb-text mt-2 font-retro text-3xl font-bold text-white sm:text-4xl'>
            {t.projectsSection.title}
          </h2>

          <div className='mt-4 flex flex-col gap-2'>
            {t.projectsSection.projectsList.map((proj, idx) => (
              <a
                key={proj.id}
                href={proj.linkProject}
                target='_blank'
                rel='noreferrer'
                onClick={() => psxAudio.playConfirm()}
                className='group inline-flex items-center justify-between gap-3 border-l-4 border-[#ff9e3b] bg-[#120628]/65 px-3 py-2 backdrop-blur-sm transition hover:bg-[#230e4d]/85'
              >
                <div>
                  <span className='font-pixel text-[8px] text-[#ffbe76]'>DISC 0{idx + 1}</span>
                  <p className='font-retro text-sm font-bold text-white'>
                    {proj.name}{' '}
                    <span className='font-mono text-[11px] font-normal text-[#c4b5fd]'>
                      · {proj.metric}
                    </span>
                  </p>
                </div>
                <ExternalLink className='h-3.5 w-3.5 shrink-0 text-[#a78bfa] transition group-hover:text-[#ffbe76]' />
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTOR 04 (150,000 KM): DEEP SPACE — CAREER PROGRESSION               */}
      {/* ===================================================================== */}
      <section
        id='career-belt'
        data-sector-id='career-belt'
        className='flex min-h-[100svh] flex-col justify-start pb-36 pt-24 sm:justify-center sm:pb-28'
      >
        <div className='hidden max-w-md md:block'>
          <p className='font-pixel text-[9px] text-[#818cf8]'>
            🛸 150,000 KM · 2022 → {isEn ? 'PRESENT' : 'ATUAL'}
          </p>
          <h2 className='psx-rgb-text mt-2 font-retro text-3xl font-bold text-white sm:text-4xl'>
            {t.careerSection.title}
          </h2>

          <div className='mt-4 space-y-2 border-l-2 border-[#7c3aed]/70 pl-3.5'>
            {t.careerSection.careerItems.slice(0, 4).map((item) => (
              <div key={item.id} className='flex items-baseline justify-between gap-2'>
                <span className='font-retro text-xs font-bold text-white sm:text-sm'>
                  {item.current ? '★ ' : '▸ '}
                  {item.company.split('–')[0].trim()}
                </span>
                <span className='font-mono text-[10px] text-[#ffbe76]'>{item.period}</span>
              </div>
            ))}
          </div>

          <button
            type='button'
            onClick={() => {
              psxAudio.playConfirm()
              onOpenFullCv()
            }}
            className='mt-4 font-pixel text-[8px] text-[#c4b5fd] hover:text-[#ffbe76] hover:underline'
          >
            ▸ {isEn ? 'INSPECT FULL CAREER LOG' : 'VER DETALHES DAS EXPERIÊNCIAS'}
          </button>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTOR 03 (85,000 KM): LOW ORBIT — TECH STACK & MATERIA               */}
      {/* ===================================================================== */}
      <section
        id='orbit-stack'
        data-sector-id='orbit-stack'
        className='flex min-h-[100svh] flex-col justify-start pb-36 pt-24 sm:justify-center sm:pb-28'
      >
        <div className='hidden max-w-md md:block'>
          <p className='font-pixel text-[9px] text-[#5eead4]'>
            🛰️ 85,000 KM · {t.skillsSection.eyebrow.toUpperCase()}
          </p>
          <h2 className='psx-rgb-text mt-2 font-retro text-3xl font-bold text-white sm:text-4xl'>
            Flutter · Dart · SDUI
          </h2>
          <div className='mt-3 flex flex-wrap gap-1.5'>
            {siteConfig.marqueeStack.slice(0, 10).map((tech) => (
              <span
                key={tech}
                className='border border-[#6d3fe8]/80 bg-[#14072c]/70 px-2.5 py-1 font-mono text-[11px] text-[#f3edff] backdrop-blur-sm'
              >
                ◆ {tech}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTOR 02 (35,000 KM): STRATOSPHERE — PUC GOIÁS & HACKATHON           */}
      {/* ===================================================================== */}
      <section
        id='stratosphere-origin'
        data-sector-id='stratosphere-origin'
        className='flex min-h-[100svh] flex-col justify-start pb-36 pt-24 sm:justify-center sm:pb-28'
      >
        <div className='hidden max-w-md md:block'>
          <p className='font-pixel text-[9px] text-[#fbbf24]'>
            🎓 35,000 KM · 2021 – 2023
          </p>
          <h2 className='psx-rgb-text mt-2 font-retro text-3xl font-bold text-white sm:text-4xl'>
            PUC Goiás & I HACKA PUC
          </h2>
          <p className='mt-2.5 text-xs text-[#fde68a] drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] sm:text-sm'>
            🏆 {t.educationSection.awardName} · {t.educationSection.degree}
          </p>
          <p className='mt-1.5 text-xs text-[#d6c8ff] drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]'>
            {isEn ? 'Origin of PetWiz · First Flutter launch' : 'Origem do PetWiz · Primeiro voo em Flutter'}
          </p>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTOR 01 (VERY BOTTOM · 0 KM · START HERE): EARTH LAUNCHPAD          */}
      {/* ===================================================================== */}
      <section
        id='earth-launchpad'
        data-sector-id='earth-launchpad'
        className='flex min-h-[100svh] flex-col justify-start pb-40 pt-20 sm:justify-center sm:pb-32'
      >
        <div className='hidden max-w-lg md:block'>
          {/* Clear upward scroll usability indicator */}
          <div className='mb-3 inline-flex items-center gap-2 border-2 border-[#ff9e3b] bg-[#160830]/80 px-3 py-1.5 font-pixel text-[8px] text-[#ffbe76] backdrop-blur-sm sm:text-[9px]'>
            <ChevronUp className='h-4 w-4 animate-psx-float text-[#ff9e3b]' />
            <span>
              {isEn
                ? 'SCROLL UP ▲ TO FLY FROM EARTH TO THE MOON'
                : 'ROLE PARA CIMA ▲ PARA SUBIR ATÉ A LUA'}
            </span>
          </div>

          <p className='font-pixel text-[9px] tracking-widest text-[#5eead4] sm:text-[10px]'>
            🌍 000,000 KM · {t.meta.availableBadge.toUpperCase()}
          </p>
          <h1 className='psx-rgb-text mt-2 font-retro text-4xl font-bold leading-none text-white sm:text-6xl'>
            ASTRONAUTA
            <span className='block text-[#ffbe76]'>PEDRO</span>
          </h1>
          <p className='mt-3 max-w-md text-xs leading-relaxed text-[#e8e0ff] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] sm:text-sm'>
            {isEn
              ? 'Mobile Developer (Flutter · Dart · iOS · Android). Turn on the space radio and scroll UP to follow my career all the way to the Moon.'
              : 'Dev Mobile (Flutter · Dart · iOS · Android). Ligue o rádio espacial e role PARA CIMA para acompanhar minha trajetória até o topo da Lua.'}
          </p>

          <div className='mt-5 flex flex-wrap items-center gap-3'>
            <button
              type='button'
              onClick={onStartMission}
              className='psx-btn-amber animate-psx-pulse px-5 py-3.5 font-pixel text-[9px] sm:text-[10px]'
            >
              {audioUnlocked ? <Rocket className='h-4 w-4' /> : <Radio className='h-4 w-4' />}
              {audioUnlocked
                ? isEn
                  ? 'LAUNCH UPWARD ▲'
                  : 'DECOLAR PARA A LUA ▲'
                : isEn
                  ? 'START RADIO & LAUNCH ▲'
                  : 'INICIAR RÁDIO & DECOLAR ▲'}
            </button>

            <button
              type='button'
              onClick={() => {
                psxAudio.playConfirm()
                onOpenFullCv()
              }}
              className='psx-btn px-3.5 py-3.5 font-pixel text-[8px]'
            >
              💾 {isEn ? 'FULL CV' : 'CURRÍCULO'}
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}

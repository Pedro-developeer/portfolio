'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import {
  createLaunchpadTexture,
  createMoonSurfaceTexture,
  createPlanetTexture,
  createPS1Material,
  createRocketHullTexture,
  createStarSpriteTexture,
  createSuitFabricTexture,
} from '@/lib/psxShaders'
import { buildAstronautPedro } from './buildAstronautPedro'

export type AstronautEmote = 'wave' | 'flip' | 'boost' | 'salute'

export interface EmoteSignal {
  type: AstronautEmote
  seq: number
}

interface SpaceScene3DProps {
  /** Normalized ascension progress: 0 = Earth Launchpad (top of page), 1 = Moon Summit (bottom of page) */
  progressRef: React.MutableRefObject<number>
  /** Normalized scroll velocity for subtle thruster bursts & lean */
  velocityRef: React.MutableRefObject<number>
  /** True while optional Guided Audio Tour is speaking */
  speakingRef: React.MutableRefObject<boolean>
  /** Optional Retro PS1 240p easter-egg toggle (defaults to crisp HD Retina) */
  retroRes: boolean
  /** Trigger expressive astronaut animations on demand */
  emoteSignal: EmoteSignal
}

const WORLD_TOP_Y = 120

export function SpaceScene3D({
  progressRef,
  velocityRef,
  speakingRef,
  retroRes,
  emoteSignal,
}: SpaceScene3DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const retroResRef = useRef(retroRes)
  retroResRef.current = retroRes

  const activeEmoteRef = useRef<{ type: AstronautEmote; start: number; duration: number } | null>(
    null,
  )

  useEffect(() => {
    if (emoteSignal.seq === 0) return
    const durations: Record<AstronautEmote, number> = {
      wave: 2.0,
      flip: 1.65,
      boost: 1.8,
      salute: 2.1,
    }
    activeEmoteRef.current = {
      type: emoteSignal.type,
      start: performance.now() * 0.001,
      duration: durations[emoteSignal.type],
    }
  }, [emoteSignal])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const disposables: Array<{ dispose: () => void }> = []
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item)
      return item
    }

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    })
    renderer.outputColorSpace = THREE.SRGBColorSpace

    const scene = new THREE.Scene()
    const bgColor = new THREE.Color('#05070c')
    scene.background = bgColor
    scene.fog = new THREE.FogExp2('#070b14', 0.018)

    const camera = new THREE.PerspectiveCamera(46, 1, 0.2, 160)
    camera.position.set(0, 1.6, 10.2)

    // Refined 3-point studio cosmic lighting (crisp Apple-style separation on obsidian space)
    const hemiLight = new THREE.HemisphereLight('#e2e8f0', '#0f172a', 1.15)
    scene.add(hemiLight)

    const keyLight = new THREE.DirectionalLight('#fff7ed', 1.52)
    keyLight.position.set(8, 13, 12)
    scene.add(keyLight)

    const rimLight = new THREE.PointLight('#818cf8', 3.4, 34)
    rimLight.position.set(-2, 4, 4)
    scene.add(rimLight)

    const thrusterLight = new THREE.PointLight('#f59e0b', 2.4, 16)
    scene.add(thrusterLight)

    // Textures
    const suitTex = track(createSuitFabricTexture(false))
    const rocketTex = track(createRocketHullTexture())
    const moonTex = track(createMoonSurfaceTexture())
    const padTex = track(createLaunchpadTexture())
    const obsidianPlanetTex = track(createPlanetTexture('#1e293b', '#334155', '#f59e0b'))
    const indigoPlanetTex = track(createPlanetTexture('#1e1b4b', '#312e81', '#818cf8'))
    const starTex = track(createStarSpriteTexture())

    // Shared materials
    const matSuit = track(createPS1Material({ map: suitTex }))
    const matRed = track(createPS1Material({ color: '#c43e2d' }))
    const matDarkMetal = track(createPS1Material({ color: '#1e293b' }))
    const matRocket = track(createPS1Material({ map: rocketTex }))
    const matMoon = track(createPS1Material({ map: moonTex }))
    const matPad = track(createPS1Material({ map: padTex }))
    const matObsidianPlanet = track(createPS1Material({ map: obsidianPlanetTex }))
    const matIndigoPlanet = track(createPS1Material({ map: indigoPlanetTex }))
    const matGold = track(
      createPS1Material({
        color: '#f5b027',
        emissive: new THREE.Color('#78350f'),
        emissiveIntensity: 0.4,
      }),
    )
    const matIndigoGlow = track(
      createPS1Material({
        color: '#818cf8',
        emissive: new THREE.Color('#4f46e5'),
        emissiveIntensity: 0.55,
      }),
    )
    const matAmberGlow = track(
      createPS1Material({
        color: '#fbbf24',
        emissive: new THREE.Color('#d97706'),
        emissiveIntensity: 0.72,
      }),
    )
    const matCyanGlow = track(
      createPS1Material({
        color: '#38bdf8',
        emissive: new THREE.Color('#0284c7'),
        emissiveIntensity: 0.55,
      }),
    )
    const matFlameOuter = track(
      new THREE.MeshBasicMaterial({ color: '#6366f1', transparent: true, opacity: 0.7 }),
    )
    const matFlameInner = track(
      new THREE.MeshBasicMaterial({ color: '#fbbf24', transparent: true, opacity: 0.94 }),
    )

    // =========================================================================
    // 1. SCULPTED LOW-POLY ANIME ASTRONAUT PEDRO (HD Studio Centerpiece)
    // =========================================================================
    const {
      astronaut,
      bodyPivot,
      headGroup,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      jetFlames,
      packBeacon,
      helmetAntennaTip,
      miniDrone,
      updateFaceAnimation,
    } = buildAstronautPedro(track)

    // =========================================================================
    // 2. SLEEK LOW-POLY ROCKET + EXHAUST PARTICLES
    // =========================================================================
    const rocket = new THREE.Group()
    const rocketBody = new THREE.Mesh(track(new THREE.CylinderGeometry(0.52, 0.68, 2.6, 10)), matRocket)
    rocket.add(rocketBody)

    const rocketNose = new THREE.Mesh(track(new THREE.ConeGeometry(0.52, 1.15, 10)), matRed)
    rocketNose.position.y = 1.88
    rocket.add(rocketNose)

    const portholeRing = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 10)),
      matDarkMetal,
    )
    portholeRing.rotation.x = Math.PI / 2
    portholeRing.position.set(0, 0.45, 0.52)
    rocket.add(portholeRing)

    const portholeGlass = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.16, 0.16, 0.16, 10)),
      matCyanGlow,
    )
    portholeGlass.rotation.x = Math.PI / 2
    portholeGlass.position.set(0, 0.45, 0.53)
    rocket.add(portholeGlass)

    const finGeo = track(new THREE.BoxGeometry(0.11, 1.0, 0.7))
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2
      const fin = new THREE.Mesh(finGeo, matRed)
      fin.position.set(Math.sin(angle) * 0.74, -0.9, Math.cos(angle) * 0.74)
      fin.rotation.y = angle
      fin.rotation.x = 0.2
      rocket.add(fin)
    }

    const rocketNozzle = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.34, 0.46, 0.34, 10)),
      matDarkMetal,
    )
    rocketNozzle.position.y = -1.48
    rocket.add(rocketNozzle)

    const rocketFlameOuter = new THREE.Mesh(track(new THREE.ConeGeometry(0.5, 1.85, 8)), matFlameOuter)
    rocketFlameOuter.rotation.x = Math.PI
    rocketFlameOuter.position.y = -2.45
    rocket.add(rocketFlameOuter)

    const rocketFlameInner = new THREE.Mesh(track(new THREE.ConeGeometry(0.28, 1.3, 6)), matFlameInner)
    rocketFlameInner.rotation.x = Math.PI
    rocketFlameInner.position.y = -2.2
    rocket.add(rocketFlameInner)

    const exhaustGeo = track(new THREE.BoxGeometry(0.18, 0.18, 0.18))
    const exhaustPool: Array<{
      mesh: THREE.Mesh
      age: number
      life: number
      vx: number
      vy: number
      vz: number
    }> = []
    const heroRig = new THREE.Group()

    for (let i = 0; i < 14; i++) {
      const m = new THREE.Mesh(exhaustGeo, i % 2 === 0 ? matIndigoGlow : matAmberGlow)
      heroRig.add(m)
      exhaustPool.push({
        mesh: m,
        age: (i / 14) * 0.9,
        life: 0.7 + (i % 4) * 0.15,
        vx: (Math.random() - 0.5) * 0.5,
        vy: -2.4 - Math.random() * 1.2,
        vz: (Math.random() - 0.5) * 0.35,
      })
    }

    heroRig.add(astronaut, rocket)
    scene.add(heroRig)

    // =========================================================================
    // 3. SIX SENIOR-FIRST SPACE LANDMARKS (Earth y=0 -> Moon Summit y=120)
    // =========================================================================
    const worldGroup = new THREE.Group()
    scene.add(worldGroup)
    const spinningObjects: Array<{ mesh: THREE.Object3D; sx: number; sy: number; sz: number }> = []

    // --- 01 (y = 0): EARTH LAUNCHPAD & HORIZON ---
    const earthHorizon = new THREE.Mesh(
      track(new THREE.SphereGeometry(22, 18, 12)),
      track(createPS1Material({ color: '#0f172a' })),
    )
    earthHorizon.position.set(2.4, -24.2, -3.5)
    worldGroup.add(earthHorizon)

    const launchpad = new THREE.Mesh(track(new THREE.CylinderGeometry(4.0, 4.8, 0.65, 10)), matPad)
    launchpad.position.set(2.9, -2.15, -0.9)
    worldGroup.add(launchpad)

    const gantry = new THREE.Group()
    gantry.position.set(5.6, 0.8, -2.4)
    const towerMast = new THREE.Mesh(track(new THREE.BoxGeometry(0.48, 6.2, 0.48)), matDarkMetal)
    gantry.add(towerMast)
    const towerArm = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 0.2, 0.2)), matRed)
    towerArm.position.set(-1.0, 1.75, 0)
    gantry.add(towerArm)
    const towerBeacon = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.2, 0)), matAmberGlow)
    towerBeacon.position.set(0, 3.35, 0)
    gantry.add(towerBeacon)
    worldGroup.add(gantry)

    // --- 02 (y = 24): EXPERIENCE ORBIT — 4 ASCENDING ORBITAL STATIONS (Flagship XP Gold) ---
    const stationCoords: Array<[number, number, number]> = [
      [1.2, 19.0, -4.4],
      [3.4, 22.5, -4.8],
      [1.8, 26.0, -4.2],
      [3.6, 29.6, -3.6], // Avanade / Grupo XP Flagship
    ]
    stationCoords.forEach(([sx, sy, sz], idx) => {
      const station = new THREE.Group()
      station.position.set(sx, sy, sz)
      const isFlagship = idx === 3
      const hub = new THREE.Mesh(
        track(new THREE.CylinderGeometry(isFlagship ? 0.65 : 0.44, isFlagship ? 0.65 : 0.44, 1.35, 8)),
        isFlagship ? matGold : matSuit,
      )
      const ring = new THREE.Mesh(
        track(new THREE.TorusGeometry(isFlagship ? 1.4 : 0.98, 0.11, 6, 14)),
        isFlagship ? matAmberGlow : matIndigoGlow,
      )
      ring.rotation.x = Math.PI / 2.4
      const panel = new THREE.Mesh(track(new THREE.BoxGeometry(2.5, 0.06, 0.48)), matIndigoPlanet)
      station.add(hub, ring, panel)
      worldGroup.add(station)
      spinningObjects.push({ mesh: station, sx: 0.08, sy: idx % 2 === 0 ? 0.45 : -0.45, sz: 0.06 })
    })

    // --- 03 (y = 48): DEEP SPACE PRODUCTS — RINGED PLANET & 3 PRODUCT ORBITAL RINGS ---
    const ringedPlanet = new THREE.Group()
    ringedPlanet.position.set(0.6, 49.5, -6.8)
    const planetSphere = new THREE.Mesh(track(new THREE.SphereGeometry(2.6, 14, 10)), matObsidianPlanet)
    const planetRing = new THREE.Mesh(
      track(new THREE.RingGeometry(3.3, 4.9, 20)),
      track(
        new THREE.MeshBasicMaterial({
          color: '#f59e0b',
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.55,
        }),
      ),
    )
    planetRing.rotation.x = Math.PI * 0.4
    planetRing.rotation.y = 0.35
    ringedPlanet.add(planetSphere, planetRing)
    worldGroup.add(ringedPlanet)
    spinningObjects.push({ mesh: planetSphere, sx: 0, sy: 0.28, sz: 0 })

    const discMats = [matAmberGlow, matIndigoGlow, matCyanGlow]
    for (let i = 0; i < 3; i++) {
      const discGroup = new THREE.Group()
      const outer = new THREE.Mesh(track(new THREE.TorusGeometry(0.68, 0.22, 6, 16)), discMats[i])
      const hub = new THREE.Mesh(track(new THREE.TorusGeometry(0.22, 0.05, 6, 10)), matDarkMetal)
      discGroup.add(outer, hub)
      discGroup.position.set(1.5 + i * 1.15, 45.2 + i * 2.8, -3.2)
      worldGroup.add(discGroup)
      spinningObjects.push({ mesh: discGroup, sx: 0.3, sy: 1.2, sz: 0.16 })
    }

    // --- 04 (y = 72): ARCHITECTURE CORE — PRECISION SDUI CRYSTAL & ORBITAL NODES ---
    const archCore = new THREE.Group()
    archCore.position.set(2.4, 72.5, -3.6)
    const coreDiamond = new THREE.Mesh(track(new THREE.OctahedronGeometry(1.1, 0)), matCyanGlow)
    archCore.add(coreDiamond)
    const orbitHalo = new THREE.Mesh(track(new THREE.TorusGeometry(2.25, 0.06, 6, 20)), matIndigoGlow)
    orbitHalo.rotation.x = Math.PI / 2.3
    archCore.add(orbitHalo)

    const crystalGeo = track(new THREE.OctahedronGeometry(0.44, 0))
    const crystalMats = [matIndigoGlow, matAmberGlow, matCyanGlow]
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2
      const c = new THREE.Mesh(crystalGeo, crystalMats[i % 3])
      c.position.set(Math.cos(a) * 2.25, Math.sin(a * 2) * 0.45, Math.sin(a) * 2.25)
      archCore.add(c)
      spinningObjects.push({ mesh: c, sx: 0.5, sy: 1.1, sz: 0.2 })
    }
    worldGroup.add(archCore)
    spinningObjects.push({ mesh: archCore, sx: 0.06, sy: 0.35, sz: 0.05 })

    // --- 05 (y = 96): LUNAR ORBIT COMMS — RADIO ARRAY & EXPANDING SIGNAL RINGS ---
    const commsSat = new THREE.Group()
    commsSat.position.set(2.2, 96.5, -3.8)
    const dish = new THREE.Mesh(track(new THREE.ConeGeometry(1.4, 0.8, 12, 1, true)), matSuit)
    dish.rotation.z = Math.PI * 0.72
    const satCore = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 0.9, 0.9)), matDarkMetal)
    const satBeacon = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.24, 0)), matCyanGlow)
    satBeacon.position.set(0.9, 0.72, 0)
    commsSat.add(dish, satCore, satBeacon)
    worldGroup.add(commsSat)
    spinningObjects.push({ mesh: commsSat, sx: 0.06, sy: 0.35, sz: 0 })

    const radioPulseRings: THREE.Mesh[] = []
    for (let i = 0; i < 3; i++) {
      const rMesh = new THREE.Mesh(
        track(new THREE.TorusGeometry(1.05, 0.045, 6, 18)),
        i % 2 === 0 ? matCyanGlow : matAmberGlow,
      )
      rMesh.position.set(2.2, 96.5, -3.4)
      rMesh.rotation.y = 0.45
      worldGroup.add(rMesh)
      radioPulseRings.push(rMesh)
    }

    // --- 06 (y = 120): MOON SUMMIT — SILVER CRATERED MOON, FLAG & DISTANT EARTH ---
    const moonGroup = new THREE.Group()
    moonGroup.position.set(3.0, WORLD_TOP_Y + 0.4, -2.1)

    const moonSphere = new THREE.Mesh(track(new THREE.SphereGeometry(5.2, 16, 12)), matMoon)
    moonSphere.position.set(0, -5.8, 0)
    moonGroup.add(moonSphere)

    const craterRim1 = new THREE.Mesh(track(new THREE.TorusGeometry(0.92, 0.14, 6, 12)), matMoon)
    craterRim1.rotation.x = Math.PI / 2 - 0.15
    craterRim1.position.set(-1.45, -0.82, 1.3)
    moonGroup.add(craterRim1)

    const flagGroup = new THREE.Group()
    flagGroup.position.set(-1.35, -0.7, 0.85)
    const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.045, 2.5, 6)), matSuit)
    pole.position.y = 1.25
    const flagCloth = new THREE.Mesh(track(new THREE.BoxGeometry(1.42, 0.8, 0.05)), matIndigoGlow)
    flagCloth.position.set(0.71, 2.06, 0)
    const flagStripe = new THREE.Mesh(track(new THREE.BoxGeometry(1.44, 0.2, 0.07)), matAmberGlow)
    flagStripe.position.set(0.71, 2.06, 0)
    flagGroup.add(pole, flagCloth, flagStripe)
    moonGroup.add(flagGroup)

    const distantEarth = new THREE.Mesh(track(new THREE.SphereGeometry(1.35, 12, 9)), matIndigoPlanet)
    distantEarth.position.set(2.6, 3.2, -7.2)
    moonGroup.add(distantEarth)
    spinningObjects.push({ mesh: distantEarth, sx: 0, sy: 0.2, sz: 0 })

    worldGroup.add(moonGroup)

    // Subtle deep-space drifting asteroids
    const asteroidGeo = track(new THREE.DodecahedronGeometry(0.38, 0))
    const asteroidMat = track(createPS1Material({ color: '#1e293b' }))
    for (let i = 0; i < 18; i++) {
      const rock = new THREE.Mesh(asteroidGeo, asteroidMat)
      const xPos = i % 3 === 0 ? -4.5 - (i % 3) : 1.8 + ((i * 17) % 48) / 10
      rock.position.set(xPos, 10 + (i / 18) * (WORLD_TOP_Y - 14), -4.2 - ((i * 7) % 10))
      const s = 0.42 + ((i * 11) % 8) / 10
      rock.scale.set(s, s * 0.85, s * 1.1)
      worldGroup.add(rock)
      spinningObjects.push({ mesh: rock, sx: 0.28, sy: 0.45, sz: 0.2 })
    }

    // =========================================================================
    // 4. REFINED DEEP-SPACE STARFIELD (Single draw call, 420 stars)
    // =========================================================================
    const starCount = 420
    const starPositions = new Float32Array(starCount * 3)
    const starColors = new Float32Array(starCount * 3)
    const palette = [
      new THREE.Color('#ffffff'),
      new THREE.Color('#cbd5e1'),
      new THREE.Color('#93c5fd'),
      new THREE.Color('#fde68a'),
      new THREE.Color('#a5b4fc'),
    ]

    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 48
      starPositions[i * 3 + 1] = -8 + Math.random() * (WORLD_TOP_Y + 26)
      starPositions[i * 3 + 2] = -7 - Math.random() * 28
      const c = palette[i % palette.length]
      starColors[i * 3] = c.r
      starColors[i * 3 + 1] = c.g
      starColors[i * 3 + 2] = c.b
    }

    const starGeo = track(new THREE.BufferGeometry())
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3))
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3))
    const starMat = track(
      new THREE.PointsMaterial({
        size: 0.42,
        map: starTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
        alphaTest: 0.15,
      }),
    )
    const stars = new THREE.Points(starGeo, starMat)
    scene.add(stars)

    // =========================================================================
    // 5. RESPONSIVE HD RETINA RESIZE (with optional Retro PSX Easter Egg)
    // =========================================================================
    let isMobile = window.innerWidth < 768
    const handleResize = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      isMobile = w < 768

      if (retroResRef.current) {
        const targetHeight = isMobile ? 260 : 320
        const aspect = Math.max(0.4, w / Math.max(1, h))
        const targetWidth = Math.max(180, Math.round(targetHeight * aspect))
        renderer.setPixelRatio(1)
        renderer.setSize(targetWidth, targetHeight, false)
      } else {
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
        renderer.setSize(w, h, false)
      }

      camera.aspect = Math.max(0.4, w / Math.max(1, h))
      camera.fov = isMobile ? 52 : 46
      camera.updateProjectionMatrix()
    }
    handleResize()
    window.addEventListener('resize', handleResize)

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 }
    const handlePointerMove = (e: PointerEvent) => {
      pointer.tx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2
      pointer.ty = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2
    }
    window.addEventListener('pointermove', handlePointerMove, { passive: true })

    // =========================================================================
    // 6. MAIN RENDER LOOP — SMOOTH NATURAL SCROLL ASCENT & EXPRESSIVE HERO
    // =========================================================================
    let rafId = 0
    let smoothProgress = progressRef.current
    let smoothVel = 0
    let lastTime = performance.now()
    let lastRetroSetting = retroResRef.current

    const phaseBgColors = [
      new THREE.Color('#05070c'), // 0: Earth Launchpad
      new THREE.Color('#070b15'), // 1: Experience Orbit
      new THREE.Color('#090c19'), // 2: Projects Nebula
      new THREE.Color('#060b16'), // 3: Architecture Core
      new THREE.Color('#070a14'), // 4: Lunar Orbit Comms
      new THREE.Color('#090c14'), // 5: Moon Summit
    ]
    const phaseRimColors = [
      new THREE.Color('#818cf8'),
      new THREE.Color('#f59e0b'),
      new THREE.Color('#6366f1'),
      new THREE.Color('#38bdf8'),
      new THREE.Color('#94a3b8'),
      new THREE.Color('#e2e8f0'),
    ]

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate)
      if (document.hidden) {
        lastTime = now
        return
      }

      if (lastRetroSetting !== retroResRef.current) {
        lastRetroSetting = retroResRef.current
        handleResize()
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000)
      lastTime = now
      const t = now * 0.001

      smoothProgress += (progressRef.current - smoothProgress) * Math.min(1, dt * 6.0)
      smoothVel += (velocityRef.current - smoothVel) * Math.min(1, dt * 6.5)
      velocityRef.current *= 0.88

      pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 3.5)
      pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 3.5)

      const worldY = smoothProgress * WORLD_TOP_Y

      const phaseFloat = smoothProgress * 5
      const phaseIdx = Math.min(4, Math.floor(phaseFloat))
      const phaseFrac = phaseFloat - phaseIdx
      const currentStage = Math.round(phaseFloat) // 0..5

      bgColor.copy(phaseBgColors[phaseIdx]).lerp(phaseBgColors[phaseIdx + 1], phaseFrac)
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(bgColor)
      }
      rimLight.color
        .copy(phaseRimColors[phaseIdx])
        .lerp(phaseRimColors[phaseIdx + 1], phaseFrac)

      camera.position.set(
        pointer.x * (isMobile ? 0.2 : 0.65),
        worldY + (isMobile ? 1.2 : 1.45) - pointer.y * 0.28,
        isMobile ? 10.6 : 9.4,
      )
      camera.lookAt(pointer.x * 0.2, worldY + (isMobile ? 0.85 : 0.95), 0)

      const inFlight = THREE.MathUtils.clamp((smoothProgress - 0.02) / 0.07, 0, 1)
      const onMoon = THREE.MathUtils.clamp((smoothProgress - 0.9) / 0.09, 0, 1)
      const speedFactor = Math.min(1.4, Math.abs(smoothVel) * 2.5)

      // Framing: Right-stage showcase on desktop; subtle upper-right cosmic stage on mobile
      const rigBaseX = isMobile ? 1.15 : 3.25
      heroRig.position.set(
        rigBaseX + Math.sin(t * 0.8) * 0.18 * inFlight,
        worldY + (isMobile ? 1.15 : 0.45) + Math.sin(t * 1.55) * 0.18 * (1 - onMoon * 0.5),
        isMobile ? -1.4 : 0.65,
      )

      let emoteType: AstronautEmote | null = null
      let emoteT = 0
      if (activeEmoteRef.current) {
        const elapsed = t - activeEmoteRef.current.start
        if (elapsed < activeEmoteRef.current.duration) {
          emoteType = activeEmoteRef.current.type
          emoteT = elapsed / activeEmoteRef.current.duration
        } else {
          activeEmoteRef.current = null
        }
      }

      astronaut.scale.setScalar(isMobile ? 0.92 : 1.24)
      const boostLift = emoteType === 'boost' ? Math.sin(emoteT * Math.PI) * 1.1 : 0
      const moonHop = onMoon > 0.4 ? Math.abs(Math.sin(t * 2.3)) * 0.36 * onMoon : 0

      astronaut.position.set(
        isMobile ? 0.15 : 0.42,
        -0.08 + Math.sin(t * 1.9) * 0.14 * inFlight + boostLift + moonHop,
        1.1,
      )

      // Expressive face animation (natural blinking + guided tour lip-sync + contextual mood)
      const isTalking = speakingRef.current
      const faceMood: 'normal' | 'happy' | 'determined' =
        emoteType === 'boost' || speedFactor > 0.55
          ? 'determined'
          : emoteType === 'wave' || emoteType === 'salute' || onMoon > 0.7
            ? 'happy'
            : 'normal'
      updateFaceAnimation(t, isTalking, faceMood)

      let rotX = speedFactor * 0.16
      let rotY = -0.24 + pointer.x * 0.2
      let rotZ = -smoothVel * 0.14

      headGroup.rotation.set(
        Math.sin(t * (isTalking ? 4.4 : 1.5)) * (isTalking ? 0.09 : 0.06) - pointer.y * 0.12,
        0.08 + Math.sin(t * (isTalking ? 2.1 : 1.0)) * 0.15 + pointer.x * 0.18,
        Math.sin(t * 0.95) * 0.04,
      )

      if (emoteType === 'flip') {
        const flipAngle = Math.sin(emoteT * Math.PI) * Math.PI * 2
        rotZ += flipAngle
        rotY += flipAngle * 0.5
      } else if (emoteType === 'boost' || speedFactor > 0.55) {
        rotX -= 0.28
        rightArm.shoulder.rotation.set(0.35, 0, -0.3)
        rightArm.elbow.rotation.set(-0.55, 0, 0)
        leftArm.shoulder.rotation.set(0.35, 0, 0.3)
        leftArm.elbow.rotation.set(-0.55, 0, 0)
        leftLeg.hip.rotation.x = -0.34
        leftLeg.knee.rotation.x = 0.65
        rightLeg.hip.rotation.x = -0.15
        rightLeg.knee.rotation.x = 0.48
      } else if (emoteType === 'wave' || currentStage === 0) {
        // 01 Launchpad: Calm confident welcome wave (never covers face)
        rotY += Math.sin(t * 0.7) * 0.12
        rightArm.shoulder.rotation.set(-0.2, 0.15, 2.32 + Math.sin(t * 6.5) * 0.14)
        rightArm.elbow.rotation.set(-0.18, 0, -0.32 + Math.sin(t * 6.5) * 0.24)
        leftArm.shoulder.rotation.set(-0.16 + Math.sin(t * 1.6) * 0.08, 0, -0.2)
        leftArm.elbow.rotation.set(-0.32, 0, 0)
        leftLeg.hip.rotation.x = 0
        leftLeg.knee.rotation.x = 0.05
        rightLeg.hip.rotation.x = 0
        rightLeg.knee.rotation.x = 0.05
      } else if (currentStage === 1) {
        // 02 Experience Orbit: Poised zero-G forward glide
        rotX -= 0.14
        rotZ += Math.sin(t * 1.4) * 0.08
        rightArm.shoulder.rotation.set(-0.35, 0, 0.32 + Math.sin(t * 1.8) * 0.1)
        rightArm.elbow.rotation.set(-0.55, 0, 0)
        leftArm.shoulder.rotation.set(-0.35, 0, -0.32 - Math.sin(t * 1.8) * 0.1)
        leftArm.elbow.rotation.set(-0.55, 0, 0)
        leftLeg.hip.rotation.x = -0.18 + Math.sin(t * 1.8) * 0.14
        leftLeg.knee.rotation.x = 0.42
        rightLeg.hip.rotation.x = 0.12 - Math.sin(t * 1.8) * 0.14
        rightLeg.knee.rotation.x = 0.34
      } else if (currentStage === 2) {
        // 03 Projects Nebula: Presenting orbital product showcase
        rotY += Math.sin(t * 0.85) * 0.32
        rotZ += Math.sin(t * 1.1) * 0.1
        rightArm.shoulder.rotation.set(-0.95, 0, 0.65 + Math.sin(t * 1.9) * 0.14)
        rightArm.elbow.rotation.set(-0.4, 0, 0)
        leftArm.shoulder.rotation.set(-0.95, 0, -0.65 - Math.sin(t * 1.9) * 0.14)
        leftArm.elbow.rotation.set(-0.4, 0, 0)
        leftLeg.hip.rotation.x = 0.18 + Math.sin(t * 1.6) * 0.15
        leftLeg.knee.rotation.x = 0.42
        rightLeg.hip.rotation.x = -0.18 - Math.sin(t * 1.6) * 0.15
        rightLeg.knee.rotation.x = 0.28
      } else if (currentStage === 3) {
        // 04 Architecture Core: Weightless inspection pose
        rotY += -0.18 + Math.sin(t * 0.9) * 0.22
        rotZ += Math.sin(t * 1.2) * 0.1
        rightArm.shoulder.rotation.set(-1.15 + Math.sin(t * 2.1) * 0.16, 0.25, 0.38)
        rightArm.elbow.rotation.set(-0.6 + Math.cos(t * 2.1) * 0.16, 0, 0)
        leftArm.shoulder.rotation.set(-0.75 - Math.sin(t * 1.8) * 0.14, -0.2, -0.3)
        leftArm.elbow.rotation.set(-0.65, 0, 0)
        leftLeg.hip.rotation.x = Math.sin(t * 1.5) * 0.26
        leftLeg.knee.rotation.x = 0.32
        rightLeg.hip.rotation.x = -Math.sin(t * 1.5) * 0.26
        rightLeg.knee.rotation.x = 0.32
      } else if (currentStage === 4) {
        // 05 Lunar Orbit Comms: Listening & comms pose
        rotY += -0.12 + Math.sin(t * 0.75) * 0.16
        rotZ += Math.sin(t * 1.0) * 0.06
        leftArm.shoulder.rotation.set(-1.45, 0.28, -0.32)
        leftArm.elbow.rotation.set(-1.05 + Math.sin(t * 3.2) * 0.06, 0, -0.18)
        rightArm.shoulder.rotation.set(-0.45 + Math.sin(t * 2.2) * 0.18, 0, 0.26)
        rightArm.elbow.rotation.set(-0.55, 0, 0)
        leftLeg.hip.rotation.x = Math.sin(t * 1.4) * 0.2
        leftLeg.knee.rotation.x = 0.26
        rightLeg.hip.rotation.x = -Math.sin(t * 1.4) * 0.2
        rightLeg.knee.rotation.x = 0.26
      } else {
        // 06 Moon Summit: Crisp lunar stance & salute
        rightArm.shoulder.rotation.set(-0.32, 0.18, 2.02)
        rightArm.elbow.rotation.set(-0.18, 0, 1.02)
        leftArm.shoulder.rotation.set(-0.24 + Math.sin(t * 1.8) * 0.1, 0, -0.22)
        leftArm.elbow.rotation.set(-0.42, 0, 0)
        const hopPhase = Math.sin(t * 2.3)
        leftLeg.hip.rotation.x = hopPhase * 0.24
        leftLeg.knee.rotation.x = Math.max(0, -hopPhase * 0.4)
        rightLeg.hip.rotation.x = -hopPhase * 0.24
        rightLeg.knee.rotation.x = Math.max(0, hopPhase * 0.4)
      }

      bodyPivot.rotation.set(rotX, rotY, rotZ)

      miniDrone.position.set(
        Math.cos(t * 1.5) * 1.15,
        0.78 + Math.sin(t * 2.6) * 0.22,
        Math.sin(t * 1.5) * 0.88,
      )
      miniDrone.rotation.y = t * 2.0
      miniDrone.rotation.x = Math.sin(t * 1.2) * 0.35

      rocket.scale.setScalar(isMobile ? 0.6 : 0.74)
      rocket.position.set(
        isMobile ? -1.25 : -1.55,
        0.42 + Math.cos(t * 1.4) * 0.14 * inFlight,
        -1.45,
      )
      rocket.rotation.y = t * 0.35
      rocket.rotation.z = -0.06 - smoothVel * 0.12

      const boostMultiplier = emoteType === 'boost' ? 1.7 : 1
      const flameBoost =
        (1 + Math.min(2.0, speedFactor * 1.4) + Math.sin(t * 24) * 0.14) * boostMultiplier
      const flameScale = (0.38 + inFlight * 0.7) * (1 - onMoon * 0.65) * flameBoost
      rocketFlameOuter.scale.set(1, Math.max(0.16, flameScale), 1)
      rocketFlameInner.scale.set(1, Math.max(0.12, flameScale * 0.9), 1)

      jetFlames.forEach((jf, idx) => {
        const s =
          (0.28 + inFlight * 0.72) *
          (1 - onMoon * 0.7) *
          (0.86 + Math.sin(t * 26 + idx) * 0.2) *
          boostMultiplier
        jf.scale.set(1, Math.max(0.1, s * (1 + speedFactor * 0.8)), 1)
      })

      for (let i = 0; i < exhaustPool.length; i++) {
        const p = exhaustPool[i]
        p.age += dt * (1 + speedFactor * 1.3 + (emoteType === 'boost' ? 1.4 : 0))
        if (p.age >= p.life) {
          p.age = 0
          const fromJetpack = i % 3 === 0
          if (fromJetpack) {
            p.mesh.position.set(
              astronaut.position.x + (Math.random() - 0.5) * 0.3,
              astronaut.position.y - 0.15,
              astronaut.position.z - 0.42,
            )
          } else {
            p.mesh.position.set(
              rocket.position.x + (Math.random() - 0.5) * 0.36,
              rocket.position.y - 1.4,
              rocket.position.z + (Math.random() - 0.5) * 0.28,
            )
          }
        } else {
          p.mesh.position.x += p.vx * dt
          p.mesh.position.y += p.vy * dt
          p.mesh.position.z += p.vz * dt
        }
        const remain = Math.max(0.01, 1 - p.age / p.life)
        const activeVis =
          onMoon > 0.75 && emoteType !== 'boost' ? 0.01 : remain * (0.4 + inFlight * 0.55)
        p.mesh.scale.setScalar(activeVis)
        p.mesh.rotation.x += dt * 2.5
        p.mesh.rotation.y += dt * 3.2
      }

      for (let i = 0; i < radioPulseRings.length; i++) {
        const phase = (t * 0.55 + i / 3) % 1
        const s = 0.65 + phase * 2.2
        radioPulseRings[i].scale.setScalar(s)
        radioPulseRings[i].visible = phase < 0.92
      }
      flagCloth.rotation.y = Math.sin(t * 3.0) * 0.12
      flagStripe.rotation.y = flagCloth.rotation.y

      thrusterLight.position.set(heroRig.position.x - 0.5, heroRig.position.y - 1.8, heroRig.position.z + 1)
      thrusterLight.intensity = 1.4 + flameScale * 1.1
      rimLight.position.set(camera.position.x - 1.8, worldY + 2.5, 4.5)

      for (let i = 0; i < spinningObjects.length; i++) {
        const item = spinningObjects[i]
        item.mesh.rotation.x += item.sx * dt
        item.mesh.rotation.y += item.sy * dt
        item.mesh.rotation.z += item.sz * dt
      }

      towerBeacon.visible = Math.floor(t * 2.0) % 2 === 0
      packBeacon.visible = isTalking ? Math.floor(t * 7) % 2 === 0 : Math.floor(t * 2.4) % 2 === 0
      helmetAntennaTip.visible = isTalking ? Math.floor(t * 9) % 2 === 0 : Math.floor(t * 1.8) % 2 === 0

      stars.position.x = -pointer.x * 1.1
      stars.position.y = -worldY * 0.18

      renderer.render(scene, camera)
    }

    rafId = window.requestAnimationFrame(animate)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('pointermove', handlePointerMove)
      disposables.forEach((d) => d.dispose())
      renderer.dispose()
    }
  }, [progressRef, velocityRef, speakingRef])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden='true'
      className={`pointer-events-none fixed inset-0 h-full w-full ${
        retroRes ? 'psx-canvas-retro' : ''
      }`}
    />
  )
}

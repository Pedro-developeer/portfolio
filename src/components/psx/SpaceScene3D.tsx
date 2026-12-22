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
  /** Normalized ascension progress: 0 = Earth Launchpad (bottom), 1 = Moon Summit (top) */
  progressRef: React.MutableRefObject<number>
  /** Normalized upward scroll velocity for thruster bursts & lean */
  velocityRef: React.MutableRefObject<number>
  /** True while Astronaut Pedro is speaking on space radio */
  speakingRef: React.MutableRefObject<boolean>
  /** Enable chunky PS1 internal pixel resolution */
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
      antialias: false,
      alpha: false,
      powerPreference: 'low-power',
      preserveDrawingBuffer: false,
    })
    renderer.setPixelRatio(1)
    renderer.outputColorSpace = THREE.SRGBColorSpace

    const scene = new THREE.Scene()
    const bgColor = new THREE.Color('#0c041e')
    scene.background = bgColor
    scene.fog = new THREE.FogExp2('#150733', 0.021)

    const camera = new THREE.PerspectiveCamera(50, 1, 0.2, 160)
    camera.position.set(0, 1.8, 10.5)

    // Lighting — moody cosmic purple key + warm rim highlighting Pedro's orange visor & suit
    const hemiLight = new THREE.HemisphereLight('#ddd6fe', '#240b4f', 1.18)
    scene.add(hemiLight)

    const dirLight = new THREE.DirectionalLight('#ffebd6', 1.48)
    dirLight.position.set(9, 14, 11)
    scene.add(dirLight)

    const phaseLight = new THREE.PointLight('#a855f7', 4.4, 34)
    phaseLight.position.set(1, 3, 5)
    scene.add(phaseLight)

    const thrusterLight = new THREE.PointLight('#ff922b', 2.8, 16)
    scene.add(thrusterLight)

    // Shared tiny procedural PS1 textures (32x32 / 64x64)
    const suitTex = track(createSuitFabricTexture(false))
    const rocketTex = track(createRocketHullTexture())
    const moonTex = track(createMoonSurfaceTexture())
    const padTex = track(createLaunchpadTexture())
    const purplePlanetTex = track(createPlanetTexture('#4c1d95', '#7c3aed', '#f58b28'))
    const cyanPlanetTex = track(createPlanetTexture('#312e81', '#5b21b6', '#a78bfa'))
    const starTex = track(createStarSpriteTexture())

    // Shared PS1 materials (vertex snapping + 4x4 Bayer ordered dithering)
    const matSuit = track(createPS1Material({ map: suitTex }))
    const matRed = track(createPS1Material({ color: '#c43e2d' }))
    const matDarkMetal = track(createPS1Material({ color: '#2b2042' }))
    const matRocket = track(createPS1Material({ map: rocketTex }))
    const matMoon = track(createPS1Material({ map: moonTex }))
    const matPad = track(createPS1Material({ map: padTex }))
    const matPurplePlanet = track(createPS1Material({ map: purplePlanetTex }))
    const matCyanPlanet = track(createPS1Material({ map: cyanPlanetTex }))
    const matCloud = track(
      createPS1Material({
        color: '#5b2d99',
        emissive: new THREE.Color('#2d125c'),
        emissiveIntensity: 0.35,
      }),
    )
    const matGold = track(
      createPS1Material({
        color: '#f5b027',
        emissive: new THREE.Color('#804709'),
        emissiveIntensity: 0.45,
      }),
    )
    const matVioletGlow = track(
      createPS1Material({
        color: '#a855f7',
        emissive: new THREE.Color('#7c3aed'),
        emissiveIntensity: 0.65,
      }),
    )
    const matMagentaGlow = track(
      createPS1Material({
        color: '#e879f9',
        emissive: new THREE.Color('#a21caf'),
        emissiveIntensity: 0.55,
      }),
    )
    const matAmberGlow = track(
      createPS1Material({
        color: '#ff9e3b',
        emissive: new THREE.Color('#f57415'),
        emissiveIntensity: 0.85,
      }),
    )
    const matCyanGlow = track(
      createPS1Material({
        color: '#67e8f9',
        emissive: new THREE.Color('#0891b2'),
        emissiveIntensity: 0.65,
      }),
    )
    const matFlameOuter = track(
      new THREE.MeshBasicMaterial({ color: '#a855f7', transparent: true, opacity: 0.82 }),
    )
    const matFlameInner = track(
      new THREE.MeshBasicMaterial({ color: '#ffb03b', transparent: true, opacity: 0.96 }),
    )

    // =========================================================================
    // 1. ARTICULATED LOW-POLY PS1 MASCULINE ANIME ASTRONAUT PEDRO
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
    // 2. LOW-POLY PS1 RETRO ROCKET + PIXEL EXHAUST POOL
    // =========================================================================
    const rocket = new THREE.Group()
    const rocketBody = new THREE.Mesh(track(new THREE.CylinderGeometry(0.54, 0.7, 2.65, 8)), matRocket)
    rocket.add(rocketBody)

    const rocketNose = new THREE.Mesh(track(new THREE.ConeGeometry(0.54, 1.15, 8)), matRed)
    rocketNose.position.y = 1.9
    rocket.add(rocketNose)

    const portholeRing = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.26, 0.26, 0.14, 8)),
      matDarkMetal,
    )
    portholeRing.rotation.x = Math.PI / 2
    portholeRing.position.set(0, 0.45, 0.54)
    rocket.add(portholeRing)

    const portholeGlass = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.18, 0.18, 0.16, 8)),
      matCyanGlow,
    )
    portholeGlass.rotation.x = Math.PI / 2
    portholeGlass.position.set(0, 0.45, 0.55)
    rocket.add(portholeGlass)

    const finGeo = track(new THREE.BoxGeometry(0.12, 1.05, 0.72))
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2
      const fin = new THREE.Mesh(finGeo, matRed)
      fin.position.set(Math.sin(angle) * 0.76, -0.92, Math.cos(angle) * 0.76)
      fin.rotation.y = angle
      fin.rotation.x = 0.2
      rocket.add(fin)
    }

    const rocketNozzle = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.35, 0.49, 0.34, 8)),
      matDarkMetal,
    )
    rocketNozzle.position.y = -1.5
    rocket.add(rocketNozzle)

    const rocketFlameOuter = new THREE.Mesh(track(new THREE.ConeGeometry(0.55, 1.95, 6)), matFlameOuter)
    rocketFlameOuter.rotation.x = Math.PI
    rocketFlameOuter.position.y = -2.55
    rocket.add(rocketFlameOuter)

    const rocketFlameInner = new THREE.Mesh(track(new THREE.ConeGeometry(0.32, 1.38, 5)), matFlameInner)
    rocketFlameInner.rotation.x = Math.PI
    rocketFlameInner.position.y = -2.3
    rocket.add(rocketFlameInner)

    const exhaustGeo = track(new THREE.BoxGeometry(0.22, 0.22, 0.22))
    const exhaustPool: Array<{
      mesh: THREE.Mesh
      age: number
      life: number
      vx: number
      vy: number
      vz: number
    }> = []
    const heroRig = new THREE.Group()

    for (let i = 0; i < 16; i++) {
      const m = new THREE.Mesh(exhaustGeo, i % 2 === 0 ? matVioletGlow : matAmberGlow)
      heroRig.add(m)
      exhaustPool.push({
        mesh: m,
        age: (i / 16) * 0.9,
        life: 0.7 + (i % 4) * 0.15,
        vx: (Math.random() - 0.5) * 0.6,
        vy: -2.6 - Math.random() * 1.4,
        vz: (Math.random() - 0.5) * 0.4,
      })
    }

    heroRig.add(astronaut, rocket)
    scene.add(heroRig)

    // =========================================================================
    // 3. SEVEN DISTINCT PS1 3D PHASE SET-PIECES (Earth y=0 -> Moon y=120)
    // =========================================================================
    const worldGroup = new THREE.Group()
    scene.add(worldGroup)
    const spinningObjects: Array<{ mesh: THREE.Object3D; sx: number; sy: number; sz: number }> = []

    // --- PHASE 1 (y = 0): EARTH LAUNCHPAD + GANTRY + GLOWING HORIZON ---
    const earthHorizon = new THREE.Mesh(
      track(new THREE.SphereGeometry(22, 14, 10)),
      track(createPS1Material({ color: '#24104b' })),
    )
    earthHorizon.position.set(2.4, -24.2, -3.5)
    worldGroup.add(earthHorizon)

    const launchpad = new THREE.Mesh(track(new THREE.CylinderGeometry(4.1, 4.9, 0.7, 8)), matPad)
    launchpad.position.set(2.8, -2.15, -0.9)
    worldGroup.add(launchpad)

    const gantry = new THREE.Group()
    gantry.position.set(5.5, 0.8, -2.4)
    const towerMast = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 6.4, 0.55)), matDarkMetal)
    gantry.add(towerMast)
    const towerArm = new THREE.Mesh(track(new THREE.BoxGeometry(2.3, 0.24, 0.24)), matRed)
    towerArm.position.set(-1.05, 1.8, 0)
    gantry.add(towerArm)
    const towerBeacon = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.24, 0)), matAmberGlow)
    towerBeacon.position.set(0, 3.45, 0)
    gantry.add(towerBeacon)
    worldGroup.add(gantry)

    // --- PHASE 2 (y = 20): STRATOSPHERE — DRIFTING CLOUDS, GOLDEN TROPHY & CAP ---
    const stratClouds: Array<{ mesh: THREE.Object3D; baseX: number; speed: number }> = []
    const cloudGeo = track(new THREE.DodecahedronGeometry(0.9, 0))
    for (let i = 0; i < 6; i++) {
      const cloud = new THREE.Group()
      const p1 = new THREE.Mesh(cloudGeo, matCloud)
      const p2 = new THREE.Mesh(cloudGeo, matCloud)
      p2.position.set(0.85, -0.15, 0.1)
      p2.scale.setScalar(0.75)
      const p3 = new THREE.Mesh(cloudGeo, matCloud)
      p3.position.set(-0.78, -0.2, -0.1)
      p3.scale.setScalar(0.7)
      cloud.add(p1, p2, p3)
      const bx = -4.5 + i * 2.1
      cloud.position.set(bx, 16.5 + (i % 3) * 3.2, -4.5 - (i % 2) * 2.5)
      worldGroup.add(cloud)
      stratClouds.push({ mesh: cloud, baseX: bx, speed: 0.4 + (i % 3) * 0.2 })
    }

    const trophyGroup = new THREE.Group()
    trophyGroup.position.set(0.1, 20.5, -2.8)
    const trophyCup = new THREE.Mesh(track(new THREE.CylinderGeometry(0.95, 0.45, 1.45, 7)), matGold)
    trophyCup.position.y = 0.72
    const trophyStem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.35, 0.8, 6)), matGold)
    trophyStem.position.y = -0.35
    const trophyBase = new THREE.Mesh(track(new THREE.BoxGeometry(1.35, 0.36, 1.35)), matDarkMetal)
    trophyBase.position.y = -0.92
    // Orbiting golden sparkles around trophy
    for (let i = 0; i < 4; i++) {
      const sp = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.18, 0)), matAmberGlow)
      const a = (i / 4) * Math.PI * 2
      sp.position.set(Math.cos(a) * 1.45, 0.65 + (i % 2) * 0.4, Math.sin(a) * 1.45)
      trophyGroup.add(sp)
    }
    trophyGroup.add(trophyCup, trophyStem, trophyBase)
    worldGroup.add(trophyGroup)
    spinningObjects.push({ mesh: trophyGroup, sx: 0.12, sy: 0.95, sz: 0 })

    // Floating low-poly graduation cap (PUC Goiás)
    const gradCap = new THREE.Group()
    gradCap.position.set(-2.6, 22.8, -3.5)
    const capBoard = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 0.12, 1.5)), matDarkMetal)
    const capCrown = new THREE.Mesh(track(new THREE.CylinderGeometry(0.55, 0.62, 0.5, 6)), matVioletGlow)
    capCrown.position.y = -0.28
    const capTassel = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.7, 0.12)), matGold)
    capTassel.position.set(0.68, -0.3, 0.68)
    gradCap.add(capBoard, capCrown, capTassel)
    worldGroup.add(gradCap)
    spinningObjects.push({ mesh: gradCap, sx: 0.25, sy: 0.7, sz: 0.15 })

    // --- PHASE 3 (y = 40): LOW ORBIT — FLUTTER CORE, MATERIA RING & TECH SATELLITE ---
    const materiaRing = new THREE.Group()
    materiaRing.position.set(0.2, 40.5, -3.0)
    const coreDiamond = new THREE.Mesh(track(new THREE.OctahedronGeometry(1.15, 0)), matCyanGlow)
    materiaRing.add(coreDiamond)
    const orbitHalo = new THREE.Mesh(track(new THREE.TorusGeometry(2.3, 0.08, 4, 14)), matVioletGlow)
    orbitHalo.rotation.x = Math.PI / 2.3
    materiaRing.add(orbitHalo)

    const crystalGeo = track(new THREE.OctahedronGeometry(0.52, 0))
    const crystalMats = [matVioletGlow, matAmberGlow, matCyanGlow, matMagentaGlow]
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2
      const c = new THREE.Mesh(crystalGeo, crystalMats[i % 4])
      c.position.set(Math.cos(a) * 2.35, Math.sin(a * 2) * 0.5, Math.sin(a) * 2.35)
      materiaRing.add(c)
      spinningObjects.push({ mesh: c, sx: 0.6, sy: 1.4, sz: 0.25 })
    }
    worldGroup.add(materiaRing)
    spinningObjects.push({ mesh: materiaRing, sx: 0.09, sy: 0.42, sz: 0.06 })

    // --- PHASE 4 (y = 62): CAREER BELT — 4 ASCENDING ORBITAL STATIONS + WARP BEAM ---
    const stationCoords: Array<[number, number, number]> = [
      [-1.8, 56.5, -3.8],
      [0.6, 60.2, -4.2],
      [-0.9, 64.0, -3.5],
      [0.9, 67.8, -3.2], // Avanade / XP Flagship
    ]
    stationCoords.forEach(([sx, sy, sz], idx) => {
      const station = new THREE.Group()
      station.position.set(sx, sy, sz)
      const isFlagship = idx === 3
      const hub = new THREE.Mesh(
        track(new THREE.CylinderGeometry(isFlagship ? 0.68 : 0.48, isFlagship ? 0.68 : 0.48, 1.45, 6)),
        isFlagship ? matGold : matSuit,
      )
      const ring = new THREE.Mesh(
        track(new THREE.TorusGeometry(isFlagship ? 1.45 : 1.05, 0.14, 5, 10)),
        isFlagship ? matAmberGlow : matVioletGlow,
      )
      ring.rotation.x = Math.PI / 2.4
      const panel = new THREE.Mesh(track(new THREE.BoxGeometry(2.7, 0.08, 0.55)), matCyanPlanet)
      station.add(hub, ring, panel)
      worldGroup.add(station)
      spinningObjects.push({ mesh: station, sx: 0.1, sy: idx % 2 === 0 ? 0.55 : -0.55, sz: 0.1 })
    })

    // --- PHASE 5 (y = 84): PURPLE NEBULA — RINGED PLANET & 3 LARGE PS1 GAME DISCS ---
    const ringedPlanet = new THREE.Group()
    ringedPlanet.position.set(-1.4, 85.5, -6.2)
    const planetSphere = new THREE.Mesh(track(new THREE.SphereGeometry(2.7, 10, 8)), matPurplePlanet)
    const planetRing = new THREE.Mesh(
      track(new THREE.RingGeometry(3.4, 5.1, 14)),
      track(
        new THREE.MeshBasicMaterial({
          color: '#f58b28',
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.7,
        }),
      ),
    )
    planetRing.rotation.x = Math.PI * 0.4
    planetRing.rotation.y = 0.35
    ringedPlanet.add(planetSphere, planetRing)
    worldGroup.add(ringedPlanet)
    spinningObjects.push({ mesh: planetSphere, sx: 0, sy: 0.35, sz: 0 })

    // 3 PS1 CD-ROM Project Discs with hollow spindle center
    const discMats = [matVioletGlow, matAmberGlow, matCyanGlow]
    for (let i = 0; i < 3; i++) {
      const discGroup = new THREE.Group()
      const outer = new THREE.Mesh(track(new THREE.TorusGeometry(0.75, 0.28, 4, 12)), discMats[i])
      const hub = new THREE.Mesh(track(new THREE.TorusGeometry(0.24, 0.06, 4, 8)), matDarkMetal)
      discGroup.add(outer, hub)
      discGroup.position.set(-0.4 + i * 1.15, 81.2 + i * 2.9, -2.6)
      worldGroup.add(discGroup)
      spinningObjects.push({ mesh: discGroup, sx: 0.35, sy: 1.5, sz: 0.2 })
    }

    // --- PHASE 6 (y = 102): LUNAR ORBIT — RADIO TELESCOPE + PULSING SIGNAL WAVES ---
    const commsSat = new THREE.Group()
    commsSat.position.set(0.3, 102.5, -3.2)
    const dish = new THREE.Mesh(track(new THREE.ConeGeometry(1.5, 0.85, 8, 1, true)), matSuit)
    dish.rotation.z = Math.PI * 0.72
    const satCore = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.95, 0.95)), matDarkMetal)
    const satBeacon = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.26, 0)), matCyanGlow)
    satBeacon.position.set(0.95, 0.75, 0)
    commsSat.add(dish, satCore, satBeacon)
    worldGroup.add(commsSat)
    spinningObjects.push({ mesh: commsSat, sx: 0.08, sy: 0.45, sz: 0 })

    // 3 expanding concentric radio signal rings!
    const radioPulseRings: THREE.Mesh[] = []
    for (let i = 0; i < 3; i++) {
      const rMesh = new THREE.Mesh(
        track(new THREE.TorusGeometry(1.1, 0.06, 4, 14)),
        i % 2 === 0 ? matCyanGlow : matAmberGlow,
      )
      rMesh.position.set(0.3, 102.5, -2.8)
      rMesh.rotation.y = 0.45
      worldGroup.add(rMesh)
      radioPulseRings.push(rMesh)
    }

    // --- PHASE 7 (y = 120): MOON SUMMIT — CRATERED MOON, WAVING FLAG & DISTANT EARTH ---
    const moonGroup = new THREE.Group()
    moonGroup.position.set(2.9, WORLD_TOP_Y + 0.5, -2.2)

    const moonSphere = new THREE.Mesh(track(new THREE.SphereGeometry(5.3, 12, 9)), matMoon)
    moonSphere.position.set(0, -5.85, 0)
    moonGroup.add(moonSphere)

    // Raised 3D lunar crater rings on top surface
    const craterRim1 = new THREE.Mesh(track(new THREE.TorusGeometry(0.95, 0.16, 4, 8)), matMoon)
    craterRim1.rotation.x = Math.PI / 2 - 0.15
    craterRim1.position.set(-1.5, -0.82, 1.35)
    moonGroup.add(craterRim1)

    const flagGroup = new THREE.Group()
    flagGroup.position.set(-1.35, -0.7, 0.85)
    const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.05, 2.55, 5)), matSuit)
    pole.position.y = 1.25
    const flagCloth = new THREE.Mesh(track(new THREE.BoxGeometry(1.45, 0.82, 0.06)), matVioletGlow)
    flagCloth.position.set(0.72, 2.08, 0)
    const flagStripe = new THREE.Mesh(track(new THREE.BoxGeometry(1.46, 0.22, 0.08)), matAmberGlow)
    flagStripe.position.set(0.72, 2.08, 0)
    flagGroup.add(pole, flagCloth, flagStripe)
    moonGroup.add(flagGroup)

    const distantEarth = new THREE.Mesh(track(new THREE.SphereGeometry(1.4, 9, 7)), matCyanPlanet)
    distantEarth.position.set(2.6, 3.2, -7.2)
    moonGroup.add(distantEarth)
    spinningObjects.push({ mesh: distantEarth, sx: 0, sy: 0.25, sz: 0 })

    worldGroup.add(moonGroup)

    // Floating low-poly asteroids across vertical flight corridor
    const asteroidGeo = track(new THREE.DodecahedronGeometry(0.42, 0))
    const asteroidMat = track(createPS1Material({ color: '#4c3475' }))
    for (let i = 0; i < 24; i++) {
      const rock = new THREE.Mesh(asteroidGeo, asteroidMat)
      const xPos = i % 3 === 0 ? -4.2 - (i % 3) : 1.0 + ((i * 19) % 52) / 10
      rock.position.set(xPos, 12 + (i / 24) * (WORLD_TOP_Y - 16), -3.2 - ((i * 7) % 10))
      const s = 0.48 + ((i * 13) % 9) / 10
      rock.scale.set(s, s * 0.85, s * 1.1)
      worldGroup.add(rock)
      spinningObjects.push({ mesh: rock, sx: 0.4, sy: 0.65, sz: 0.3 })
    }

    // =========================================================================
    // 4. PIXELATED STARFIELD (Single draw call, 440 stars)
    // =========================================================================
    const starCount = 440
    const starPositions = new Float32Array(starCount * 3)
    const starColors = new Float32Array(starCount * 3)
    const palette = [
      new THREE.Color('#ffffff'),
      new THREE.Color('#c4b5fd'),
      new THREE.Color('#a855f7'),
      new THREE.Color('#ffaf52'),
      new THREE.Color('#67e8f9'),
    ]

    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 48
      starPositions[i * 3 + 1] = -8 + Math.random() * (WORLD_TOP_Y + 26)
      starPositions[i * 3 + 2] = -6 - Math.random() * 28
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
        size: 0.56,
        map: starTex,
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        alphaTest: 0.15,
      }),
    )
    const stars = new THREE.Points(starGeo, starMat)
    scene.add(stars)

    // =========================================================================
    // 5. RESPONSIVE LOW-RES PS1 RESIZE & POINTER PARALLAX
    // =========================================================================
    let isMobile = window.innerWidth < 768
    const handleResize = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      isMobile = w < 768

      const targetHeight = retroResRef.current ? (isMobile ? 280 : 340) : Math.min(h, 680)
      const aspect = Math.max(0.4, w / Math.max(1, h))
      const targetWidth = Math.max(180, Math.round(targetHeight * aspect))

      renderer.setSize(targetWidth, targetHeight, false)
      camera.aspect = aspect
      camera.fov = isMobile ? 52 : 48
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
    // 6. MAIN RENDER LOOP — PHASE-EXCLUSIVE ASTRONAUT ANIMATIONS & MOOD SHIFT
    // =========================================================================
    let rafId = 0
    let smoothProgress = progressRef.current
    let smoothVel = 0
    let lastTime = performance.now()
    let lastRetroSetting = retroResRef.current

    // Distinct atmospheric color per vertical phase
    const phaseBgColors = [
      new THREE.Color('#0c041e'), // 0: Earth Launchpad
      new THREE.Color('#19093b'), // 1: Stratosphere (violet dusk)
      new THREE.Color('#0b0c2e'), // 2: Low Orbit (electric indigo)
      new THREE.Color('#13052b'), // 3: Career Belt (deep space purple)
      new THREE.Color('#270847'), // 4: Projects Nebula (luminous magenta-purple)
      new THREE.Color('#0e0626'), // 5: Lunar Orbit (crisp midnight indigo)
      new THREE.Color('#130830'), // 6: Moon Summit (silvery violet)
    ]
    const phaseLightColors = [
      new THREE.Color('#a855f7'),
      new THREE.Color('#f59e0b'),
      new THREE.Color('#38bdf8'),
      new THREE.Color('#818cf8'),
      new THREE.Color('#e879f9'),
      new THREE.Color('#5eead4'),
      new THREE.Color('#c4b5fd'),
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

      smoothProgress += (progressRef.current - smoothProgress) * Math.min(1, dt * 6.5)
      smoothVel += (velocityRef.current - smoothVel) * Math.min(1, dt * 7)
      velocityRef.current *= 0.88

      pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 4)
      pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 4)

      const worldY = smoothProgress * WORLD_TOP_Y

      // Smoothly blend sky & phase rim light across all 7 phases
      const phaseFloat = smoothProgress * 6
      const phaseIdx = Math.min(5, Math.floor(phaseFloat))
      const phaseFrac = phaseFloat - phaseIdx
      const currentStage = Math.round(phaseFloat) // 0..6

      bgColor.copy(phaseBgColors[phaseIdx]).lerp(phaseBgColors[phaseIdx + 1], phaseFrac)
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(bgColor)
      }
      phaseLight.color
        .copy(phaseLightColors[phaseIdx])
        .lerp(phaseLightColors[phaseIdx + 1], phaseFrac)

      camera.position.set(
        pointer.x * (isMobile ? 0.25 : 0.85),
        worldY + (isMobile ? 1.1 : 1.4) - pointer.y * 0.35,
        isMobile ? 9.4 : 9.2,
      )
      camera.lookAt(pointer.x * 0.25, worldY + (isMobile ? 0.7 : 0.9), 0)

      const inFlight = THREE.MathUtils.clamp((smoothProgress - 0.02) / 0.06, 0, 1)
      const onMoon = THREE.MathUtils.clamp((smoothProgress - 0.91) / 0.08, 0, 1)
      const speedFactor = Math.min(1.5, Math.abs(smoothVel) * 2.8)

      // Mobile: hero-centered above dialogue box; Desktop: right-stage beside waypoints
      const rigBaseX = isMobile ? 0.15 : 3.05
      heroRig.position.set(
        rigBaseX + Math.sin(t * 0.85) * 0.22 * inFlight,
        worldY + (isMobile ? 0.85 : 0.35) + Math.sin(t * 1.7) * 0.2 * (1 - onMoon * 0.5),
        isMobile ? 0.35 : 0.65,
      )

      // Active manual emote override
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

      astronaut.scale.setScalar(isMobile ? 1.28 : 1.24)
      const boostLift = emoteType === 'boost' ? Math.sin(emoteT * Math.PI) * 1.15 : 0
      const moonHop = onMoon > 0.4 ? Math.abs(Math.sin(t * 2.6)) * 0.44 * onMoon : 0

      astronaut.position.set(
        isMobile ? 0.08 : 0.48,
        (isMobile ? 0.22 : -0.12) + Math.sin(t * 2.1) * 0.16 * inFlight + boostLift + moonHop,
        isMobile ? 1.4 : 1.15,
      )

      // =====================================================================
      // UNIQUE PHASE-BY-PHASE ASTRONAUT CHOREOGRAPHY!
      // =====================================================================
      const isTalking = speakingRef.current
      const faceMood: 'normal' | 'happy' | 'determined' =
        emoteType === 'boost' || speedFactor > 0.55 || currentStage === 1
          ? 'determined'
          : emoteType === 'wave' || emoteType === 'salute' || emoteType === 'flip' || onMoon > 0.65
            ? 'happy'
            : 'normal'
      updateFaceAnimation(t, isTalking, faceMood)

      let rotX = speedFactor * 0.2
      let rotY = -0.22 + pointer.x * 0.24
      let rotZ = -smoothVel * 0.18

      // Expressive anime head motion facing warmly toward viewer
      headGroup.rotation.set(
        Math.sin(t * (isTalking ? 4.8 : 1.8)) * (isTalking ? 0.12 : 0.08) - pointer.y * 0.14,
        0.08 + Math.sin(t * (isTalking ? 2.4 : 1.2)) * 0.18 + pointer.x * 0.22,
        Math.sin(t * 1.1) * 0.06,
      )

      if (emoteType === 'flip') {
        const flipAngle = Math.sin(emoteT * Math.PI) * Math.PI * 2
        rotZ += flipAngle
        rotY += flipAngle * 0.5
      } else if (emoteType === 'boost' || speedFactor > 0.55) {
        rotX -= 0.32
        rightArm.shoulder.rotation.set(0.4, 0, -0.35)
        rightArm.elbow.rotation.set(-0.6, 0, 0)
        leftArm.shoulder.rotation.set(0.4, 0, 0.35)
        leftArm.elbow.rotation.set(-0.6, 0, 0)
        leftLeg.hip.rotation.x = -0.38
        leftLeg.knee.rotation.x = 0.72
        rightLeg.hip.rotation.x = -0.18
        rightLeg.knee.rotation.x = 0.55
      } else if (emoteType === 'wave' || currentStage === 0) {
        // PHASE 0 (Earth Launchpad): Open-Armed Friendly Welcome Wave (never blocks Pedro's face!)
        rotY += Math.sin(t * 0.8) * 0.16
        rightArm.shoulder.rotation.set(-0.22, 0.15, 2.38 + Math.sin(t * 8.0) * 0.16)
        rightArm.elbow.rotation.set(-0.2, 0, -0.35 + Math.sin(t * 8.0) * 0.28)
        leftArm.shoulder.rotation.set(-0.18 + Math.sin(t * 2) * 0.12, 0, -0.22)
        leftArm.elbow.rotation.set(-0.35, 0, 0)
        leftLeg.hip.rotation.x = 0
        leftLeg.knee.rotation.x = 0.05
        rightLeg.hip.rotation.x = 0
        rightLeg.knee.rotation.x = 0.05
      } else if (currentStage === 1) {
        // PHASE 1 (Stratosphere): Heroic Rocket Surge + Open-Side Hackathon Fist-Pump!
        rotX -= 0.22
        rotZ += Math.sin(t * 2.2) * 0.1
        rightArm.shoulder.rotation.set(-0.3, 0.1, 2.55 + Math.sin(t * 6) * 0.18)
        rightArm.elbow.rotation.set(-0.25, 0, -0.25)
        leftArm.shoulder.rotation.set(0.35, 0, -0.32)
        leftArm.elbow.rotation.set(-0.55, 0, 0)
        leftLeg.hip.rotation.x = -0.25 + Math.sin(t * 3) * 0.18
        leftLeg.knee.rotation.x = 0.65
        rightLeg.hip.rotation.x = -0.1 - Math.sin(t * 3) * 0.18
        rightLeg.knee.rotation.x = 0.5
      } else if (currentStage === 2) {
        // PHASE 2 (Low Orbit — Stack): Zero-G Reaching & Inspecting Materia Crystals!
        rotY += -0.25 + Math.sin(t * 1.1) * 0.28
        rotZ += Math.sin(t * 1.3) * 0.14
        rightArm.shoulder.rotation.set(-1.35 + Math.sin(t * 2.8) * 0.25, 0.35, -0.45)
        rightArm.elbow.rotation.set(-0.65 + Math.cos(t * 2.8) * 0.25, 0, 0)
        leftArm.shoulder.rotation.set(-0.95 - Math.sin(t * 2.4) * 0.2, -0.25, 0.35)
        leftArm.elbow.rotation.set(-0.8, 0, 0)
        leftLeg.hip.rotation.x = Math.sin(t * 1.8) * 0.35
        leftLeg.knee.rotation.x = 0.35 + Math.sin(t * 1.8) * 0.25
        rightLeg.hip.rotation.x = -Math.sin(t * 1.8) * 0.35
        rightLeg.knee.rotation.x = 0.35 - Math.sin(t * 1.8) * 0.25
      } else if (currentStage === 3) {
        // PHASE 3 (Career Belt): Weightless Asteroid Dodge & Slow Zero-G Barrel Roll!
        const rollWave = (t % 7.0) / 7.0
        const rollSpin = rollWave > 0.65 ? ((rollWave - 0.65) / 0.35) * Math.PI * 2 : 0
        rotZ += Math.sin(t * 1.8) * 0.28 + rollSpin
        rotX += Math.cos(t * 1.6) * 0.2
        rightArm.shoulder.rotation.set(-0.55 + Math.sin(t * 3.2) * 0.45, 0, -0.55)
        rightArm.elbow.rotation.set(-0.65, 0, 0)
        leftArm.shoulder.rotation.set(-0.55 - Math.sin(t * 3.2) * 0.45, 0, 0.55)
        leftArm.elbow.rotation.set(-0.65, 0, 0)
        leftLeg.hip.rotation.x = Math.sin(t * 2.6) * 0.42
        leftLeg.knee.rotation.x = 0.45
        rightLeg.hip.rotation.x = -Math.sin(t * 2.6) * 0.42
        rightLeg.knee.rotation.x = 0.45
      } else if (currentStage === 4) {
        // PHASE 4 (Projects Nebula): Zero-G Showman Presenting the Spinning PS1 Discs!
        rotY += Math.sin(t * 1.0) * 0.55
        rotZ += Math.sin(t * 1.5) * 0.16
        rightArm.shoulder.rotation.set(-1.15, 0, -0.85 + Math.sin(t * 2.5) * 0.2)
        rightArm.elbow.rotation.set(-0.45, 0, 0)
        leftArm.shoulder.rotation.set(-1.15, 0, 0.85 - Math.sin(t * 2.5) * 0.2)
        leftArm.elbow.rotation.set(-0.45, 0, 0)
        leftLeg.hip.rotation.x = 0.22 + Math.sin(t * 2) * 0.2
        leftLeg.knee.rotation.x = 0.5
        rightLeg.hip.rotation.x = -0.22 - Math.sin(t * 2) * 0.2
        rightLeg.knee.rotation.x = 0.3
      } else if (currentStage === 5) {
        // PHASE 5 (Lunar Orbit — Codec): Space Radio Comms Listening Pose!
        rotY += -0.15 + Math.sin(t * 0.9) * 0.2
        rotZ += Math.sin(t * 1.2) * 0.08
        leftArm.shoulder.rotation.set(-1.75, 0.35, 0.28)
        leftArm.elbow.rotation.set(-1.25 + Math.sin(t * 4) * 0.08, 0, 0.22)
        rightArm.shoulder.rotation.set(-0.65 + Math.sin(t * 3.8) * 0.35, 0, -0.3)
        rightArm.elbow.rotation.set(-0.7 + Math.cos(t * 3.8) * 0.25, 0, 0)
        leftLeg.hip.rotation.x = Math.sin(t * 1.7) * 0.24
        leftLeg.knee.rotation.x = 0.3
        rightLeg.hip.rotation.x = -Math.sin(t * 1.7) * 0.24
        rightLeg.knee.rotation.x = 0.3
      } else {
        // PHASE 6 (Moon Summit): Low-Gravity Lunar Hop + Clear Heroic Salute!
        rightArm.shoulder.rotation.set(-0.35, 0.2, 2.05)
        rightArm.elbow.rotation.set(-0.2, 0, 1.05)
        leftArm.shoulder.rotation.set(-0.28 + Math.sin(t * 2.4) * 0.14, 0, -0.24)
        leftArm.elbow.rotation.set(-0.45, 0, 0)
        const hopPhase = Math.sin(t * 2.6)
        leftLeg.hip.rotation.x = hopPhase * 0.3
        leftLeg.knee.rotation.x = Math.max(0, -hopPhase * 0.48)
        rightLeg.hip.rotation.x = -hopPhase * 0.3
        rightLeg.knee.rotation.x = Math.max(0, hopPhase * 0.48)
      }

      bodyPivot.rotation.set(rotX, rotY, rotZ)

      // Orbiting mini companion drone
      miniDrone.position.set(
        Math.cos(t * 1.9) * 1.18,
        0.78 + Math.sin(t * 3.2) * 0.28,
        Math.sin(t * 1.9) * 0.92,
      )
      miniDrone.rotation.y = t * 2.5
      miniDrone.rotation.x = Math.sin(t * 1.5) * 0.42

      // Rocket animation
      rocket.scale.setScalar(isMobile ? 0.62 : 0.78)
      rocket.position.set(
        isMobile ? -1.35 : -1.55,
        (isMobile ? 0.65 : 0.4) + Math.cos(t * 1.6) * 0.16 * inFlight,
        isMobile ? -1.8 : -1.35,
      )
      rocket.rotation.y = t * 0.45
      rocket.rotation.z = -0.08 - smoothVel * 0.15

      const boostMultiplier = emoteType === 'boost' || currentStage === 1 ? 1.85 : 1
      const flameBoost =
        (1 + Math.min(2.2, speedFactor * 1.6) + Math.sin(t * 28) * 0.18) * boostMultiplier
      const flameScale = (0.4 + inFlight * 0.75) * (1 - onMoon * 0.65) * flameBoost
      rocketFlameOuter.scale.set(1, Math.max(0.18, flameScale), 1)
      rocketFlameInner.scale.set(1, Math.max(0.14, flameScale * 0.92), 1)

      jetFlames.forEach((jf, idx) => {
        const s =
          (0.32 + inFlight * 0.8) *
          (1 - onMoon * 0.7) *
          (0.85 + Math.sin(t * 32 + idx) * 0.25) *
          boostMultiplier
        jf.scale.set(1, Math.max(0.12, s * (1 + speedFactor * 0.9)), 1)
      })

      // Update pixel exhaust cubes
      for (let i = 0; i < exhaustPool.length; i++) {
        const p = exhaustPool[i]
        p.age += dt * (1 + speedFactor * 1.4 + (emoteType === 'boost' ? 1.5 : 0))
        if (p.age >= p.life) {
          p.age = 0
          const fromJetpack = i % 3 === 0
          if (fromJetpack) {
            p.mesh.position.set(
              astronaut.position.x + (Math.random() - 0.5) * 0.35,
              astronaut.position.y - 0.15,
              astronaut.position.z - 0.45,
            )
          } else {
            p.mesh.position.set(
              rocket.position.x + (Math.random() - 0.5) * 0.4,
              rocket.position.y - 1.45,
              rocket.position.z + (Math.random() - 0.5) * 0.3,
            )
          }
        } else {
          p.mesh.position.x += p.vx * dt
          p.mesh.position.y += p.vy * dt
          p.mesh.position.z += p.vz * dt
        }
        const remain = Math.max(0.01, 1 - p.age / p.life)
        const activeVis =
          onMoon > 0.75 && emoteType !== 'boost' ? 0.01 : remain * (0.45 + inFlight * 0.65)
        p.mesh.scale.setScalar(activeVis)
        p.mesh.rotation.x += dt * 3
        p.mesh.rotation.y += dt * 4
      }

      // Animate phase-specific world elements!
      // Stratosphere drifting clouds
      for (let i = 0; i < stratClouds.length; i++) {
        const c = stratClouds[i]
        c.mesh.position.x = c.baseX + Math.sin(t * c.speed + i) * 1.4
      }
      // Lunar orbit expanding radio pulse waves
      for (let i = 0; i < radioPulseRings.length; i++) {
        const phase = (t * 0.65 + i / 3) % 1
        const s = 0.65 + phase * 2.4
        radioPulseRings[i].scale.setScalar(s)
        radioPulseRings[i].visible = phase < 0.92
      }
      // Waving Moon flag
      flagCloth.rotation.y = Math.sin(t * 3.6) * 0.14
      flagStripe.rotation.y = flagCloth.rotation.y

      thrusterLight.position.set(heroRig.position.x - 0.5, heroRig.position.y - 1.8, heroRig.position.z + 1)
      thrusterLight.intensity = 1.8 + flameScale * 1.25
      phaseLight.position.set(camera.position.x + 1.5, worldY + 2.5, 4.8)

      for (let i = 0; i < spinningObjects.length; i++) {
        const item = spinningObjects[i]
        item.mesh.rotation.x += item.sx * dt
        item.mesh.rotation.y += item.sy * dt
        item.mesh.rotation.z += item.sz * dt
      }

      towerBeacon.visible = Math.floor(t * 2.5) % 2 === 0
      packBeacon.visible = isTalking ? Math.floor(t * 8) % 2 === 0 : Math.floor(t * 3.5) % 2 === 0
      helmetAntennaTip.visible = isTalking ? Math.floor(t * 10) % 2 === 0 : Math.floor(t * 2.2) % 2 === 0

      stars.position.x = -pointer.x * 1.3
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
      className='psx-canvas pointer-events-none fixed inset-0 h-full w-full'
    />
  )
}

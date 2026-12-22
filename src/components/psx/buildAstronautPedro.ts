import * as THREE from 'three'
import {
  createAnimeBootGloveTexture,
  createChestPackTexture,
  createDarkTorsoTexture,
  createPedroAnimeFaceTexture,
  createPedroHairTexture,
  createPS1AnimeMaterial,
  createPS1GlassBubbleMaterial,
  createPS1Material,
  createPS1OutlineMaterial,
  createSuitFabricTexture,
  type PedroFaceExpression,
} from '@/lib/psxShaders'

export interface ArmRig {
  shoulder: THREE.Group
  elbow: THREE.Group
}

export interface LegRig {
  hip: THREE.Group
  knee: THREE.Group
}

export interface AstronautPedroRig {
  astronaut: THREE.Group
  bodyPivot: THREE.Group
  headGroup: THREE.Group
  leftArm: ArmRig
  rightArm: ArmRig
  leftLeg: LegRig
  rightLeg: LegRig
  jetFlames: THREE.Mesh[]
  packBeacon: THREE.Mesh
  helmetAntennaTip: THREE.Mesh
  miniDrone: THREE.Group
  updateFaceAnimation: (
    timeSec: number,
    isTalking: boolean,
    mood: 'normal' | 'happy' | 'determined',
  ) => void
}

type TrackFn = <T extends { dispose: () => void }>(item: T) => T

/**
 * Builds a watertight, anatomically sculpted PS1 low-poly masculine anime head:
 * - Angular masculine jawline & defined chin
 * - Subtle cheek planes & sculpted 3D low-poly nose ridge/tip
 * - Slight eye-socket contour aligning cleanly behind the 3D glasses
 * - Dual material groups: Group 0 = planar-mapped anime front face, Group 1 = back/sides/neck skin
 */
function createSculptedAnimeHeadGeometry(): THREE.BufferGeometry {
  const segs = 14
  // Anatomical rings from neck base up to upper cranium
  interface RingDef {
    y: number
    rx: number
    rz: number
    zOff: number
    chinPull?: number
    jawSharp?: number
    flatFront?: number
    noseBoost?: number
    socketInset?: number
    browBoost?: number
  }

  const rings: RingDef[] = [
    { y: -0.34, rx: 0.135, rz: 0.135, zOff: -0.025 }, // 0: neck base
    { y: -0.265, rx: 0.125, rz: 0.13, zOff: -0.02 }, // 1: upper neck
    { y: -0.23, rx: 0.132, rz: 0.215, zOff: 0.01, chinPull: 0.036 }, // 2: crisp tapered masculine anime chin
    { y: -0.155, rx: 0.228, rz: 0.258, zOff: 0.008, flatFront: 0.02, jawSharp: 0.022 }, // 3: angular masculine jaw corners
    { y: -0.095, rx: 0.265, rz: 0.274, zOff: 0.005, flatFront: 0.022 }, // 4: lower cheek / mouth
    { y: -0.02, rx: 0.288, rz: 0.284, zOff: 0.004, flatFront: 0.018, noseBoost: 0.056 }, // 5: cheekbones & 3D nose tip
    { y: 0.06, rx: 0.296, rz: 0.288, zOff: 0.002, noseBoost: 0.026, socketInset: 0.015 }, // 6: eye sockets & nose bridge
    { y: 0.148, rx: 0.3, rz: 0.294, zOff: 0.0, browBoost: 0.018 }, // 7: masculine brow ridge
    { y: 0.245, rx: 0.294, rz: 0.29, zOff: -0.005 }, // 8: forehead / mid cranium
    { y: 0.332, rx: 0.228, rz: 0.236, zOff: -0.012 }, // 9: upper cranium
  ]

  // Helper to evaluate a sculpted vertex position on a given ring and radial column
  const evalVertex = (rIdx: number, col: number): [number, number, number] => {
    const ring = rings[rIdx]
    const theta = (col / segs) * Math.PI * 2
    const sinT = Math.sin(theta)
    const cosT = Math.cos(theta)
    const front = Math.max(0, cosT)

    let x = sinT * ring.rx
    let y = ring.y
    let z = cosT * ring.rz + ring.zOff

    // Angular masculine jaw corner definition around |theta| ~ 55-75 deg
    if (ring.jawSharp) {
      const jawBand = Math.exp(-Math.pow((Math.abs(theta > Math.PI ? theta - Math.PI * 2 : theta) - 1.1) / 0.38, 2))
      x += Math.sign(sinT) * jawBand * ring.jawSharp
    }

    // Crisp masculine chin taper at front center
    if (ring.chinPull && cosT > 0.5) {
      const f = (cosT - 0.5) / 0.5
      z += ring.chinPull * f * f
      y -= 0.014 * f * f
    }

    // Gentle anime flat face plane across front cheeks & mouth
    if (ring.flatFront && front > 0.4) {
      const f = (front - 0.4) / 0.6
      z -= ring.flatFront * f * f
    }

    // Sculpted 3D low-poly nose ridge & tip at center front
    if (ring.noseBoost && cosT > 0.86) {
      const f = (cosT - 0.86) / 0.14
      z += ring.noseBoost * Math.pow(f, 1.3)
    }

    // Subtle eye socket plane behind the glasses
    if (ring.socketInset) {
      const signedAngle = theta > Math.PI ? theta - Math.PI * 2 : theta
      const eyeMask = Math.exp(-Math.pow((Math.abs(signedAngle) - 0.42) / 0.22, 2))
      z -= ring.socketInset * eyeMask
    }

    // Subtle masculine brow ridge forward accent
    if (ring.browBoost && front > 0.35) {
      z += ring.browBoost * front
    }

    return [x, y, z]
  }

  const positions: number[] = []
  const uvs: number[] = []
  const faceIndices: number[] = []
  const skinIndices: number[] = []

  // Emit non-indexed or clean split-UV vertices per quad so material groups have exact UVs
  const pushVertex = (p: [number, number, number], isFace: boolean): number => {
    const idx = positions.length / 3
    positions.push(p[0], p[1], p[2])
    if (isFace) {
      // Exact planar UV matching createPedroAnimeFaceTexture (96x96)
      const u = THREE.MathUtils.clamp(0.5 + p[0] / 0.62, 0.02, 0.98)
      const v = THREE.MathUtils.clamp(0.5 + (p[1] - 0.04) / 0.68, 0.02, 0.98)
      uvs.push(u, v)
    } else {
      uvs.push(0.5, 0.5)
    }
    return idx
  }

  for (let r = 0; r < rings.length - 1; r++) {
    for (let c = 0; c < segs; c++) {
      const cNext = (c + 1) % segs
      const midTheta = ((c + 0.5) / segs) * Math.PI * 2
      const isFrontFace = Math.cos(midTheta) > 0.18 && r >= 2 && r <= 7

      const pA = evalVertex(r, c)
      const pB = evalVertex(r, cNext)
      const pC = evalVertex(r + 1, cNext)
      const pD = evalVertex(r + 1, c)

      const iA = pushVertex(pA, isFrontFace)
      const iB = pushVertex(pB, isFrontFace)
      const iC = pushVertex(pC, isFrontFace)
      const iD = pushVertex(pD, isFrontFace)

      const target = isFrontFace ? faceIndices : skinIndices
      target.push(iA, iB, iC, iA, iC, iD)
    }
  }

  // Crown cap closing the top of the head
  const topPoint: [number, number, number] = [0, 0.39, -0.015]
  const lastR = rings.length - 1
  for (let c = 0; c < segs; c++) {
    const cNext = (c + 1) % segs
    const iA = pushVertex(evalVertex(lastR, c), false)
    const iB = pushVertex(evalVertex(lastR, cNext), false)
    const iTop = pushVertex(topPoint, false)
    skinIndices.push(iA, iB, iTop)
  }

  const allIndices = [...faceIndices, ...skinIndices]
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(allIndices)
  geo.addGroup(0, faceIndices.length, 0) // 0: matPedroFace
  geo.addGroup(faceIndices.length, skinIndices.length, 1) // 1: matSkin
  geo.computeVertexNormals()
  return geo
}

/**
 * Creates a faceted, gently curved low-poly PS1 anime curly hair lock.
 * Wider/fuller at the root & mid-belly, tapering cleanly to an expressive angular point.
 */
function createCurlyHairLockGeometry(
  length: number,
  width: number,
  thickness: number,
  curlBend = 0.08,
): THREE.BufferGeometry {
  const geo = new THREE.ConeGeometry(width, length, 5, 3)
  // Shift so pivot sits near the root (top), lock hangs along -Y
  geo.translate(0, -length * 0.42, 0)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const z = pos.getZ(i)
    const t = THREE.MathUtils.clamp(-y / length, 0, 1) // 0 at root, 1 at tip
    // Flatten Z slightly for ribbon/chunky anime lock profile + curl forward/outward
    const puff = Math.sin(t * Math.PI) * 0.35 + 0.72
    const bendZ = Math.sin(t * Math.PI * 0.85) * curlBend
    pos.setXYZ(i, x * puff, y, z * (thickness / width) * puff + bendZ)
  }
  geo.computeVertexNormals()
  return geo
}

/**
 * Creates a faceted 3D low-poly anime ear mesh.
 */
function createLowPolyEarGeometry(): THREE.BufferGeometry {
  const geo = new THREE.BoxGeometry(0.055, 0.13, 0.095, 1, 2, 1)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const z = pos.getZ(i)
    // Taper bottom ear lobe slightly narrower
    const lobeScale = y < 0 ? 0.72 : 1.0
    pos.setXYZ(i, x * lobeScale, y, z * lobeScale)
  }
  geo.computeVertexNormals()
  return geo
}

/**
 * Builds the complete PlayStation 1 masculine anime low-poly Astronaut Pedro 3D character!
 */
export function buildAstronautPedro(track: TrackFn): AstronautPedroRig {
  // Textures
  const suitTex = track(createSuitFabricTexture(false))
  const suitStripeTex = track(createSuitFabricTexture(true))
  const chestTex = track(createChestPackTexture())
  const darkTorsoTex = track(createDarkTorsoTexture())
  const hairTex = track(createPedroHairTexture())
  const bootGloveTex = track(createAnimeBootGloveTexture())

  // Pre-baked PS1 masculine anime expression textures (zero per-frame canvas work!)
  const faceExpressions: Record<PedroFaceExpression, THREE.CanvasTexture> = {
    idle: track(createPedroAnimeFaceTexture('idle')),
    blink: track(createPedroAnimeFaceTexture('blink')),
    talk1: track(createPedroAnimeFaceTexture('talk1')),
    talk2: track(createPedroAnimeFaceTexture('talk2')),
    happy: track(createPedroAnimeFaceTexture('happy')),
    determined: track(createPedroAnimeFaceTexture('determined')),
  }

  // Materials — PS1 Anime cel-lifted shading + subtle inverted-hull ink outlines
  const matPedroFace = track(
    createPS1AnimeMaterial({
      map: faceExpressions.idle,
      emissiveMap: faceExpressions.idle,
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 0.48,
      flatShading: false,
    }),
  )

  const matSkin = track(
    createPS1AnimeMaterial({
      color: '#e2b090',
      emissive: new THREE.Color('#80533c'),
      emissiveIntensity: 0.34,
      flatShading: false,
    }),
  )

  const matHair = track(
    createPS1AnimeMaterial({
      map: hairTex,
      emissive: new THREE.Color('#2a1811'),
      emissiveIntensity: 0.28,
      flatShading: true,
    }),
  )

  const matGlassesFrame = track(
    createPS1AnimeMaterial({
      color: '#d9dfe9',
      emissive: new THREE.Color('#8e9bb0'),
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.88,
      flatShading: true,
    }),
  )

  const matGlassesLens = track(
    new THREE.MeshBasicMaterial({
      color: '#dceeff',
      transparent: true,
      opacity: 0.08,
      depthWrite: false,
    }),
  )

  const matGlassesGlint = track(
    new THREE.MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    }),
  )

  const matSuit = track(
    createPS1AnimeMaterial({
      map: suitTex,
      emissive: new THREE.Color('#3b3628'),
      emissiveIntensity: 0.16,
      flatShading: true,
    }),
  )

  const matSuitStripe = track(
    createPS1AnimeMaterial({
      map: suitStripeTex,
      emissive: new THREE.Color('#3b3628'),
      emissiveIntensity: 0.16,
      flatShading: true,
    }),
  )

  const matChest = track(
    createPS1AnimeMaterial({
      map: chestTex,
      emissive: new THREE.Color('#3b3528'),
      emissiveIntensity: 0.18,
      flatShading: true,
    }),
  )

  const matDarkTorso = track(
    createPS1AnimeMaterial({
      map: darkTorsoTex,
      emissive: new THREE.Color('#1c1816'),
      emissiveIntensity: 0.16,
      flatShading: true,
    }),
  )

  const matBootGlove = track(
    createPS1AnimeMaterial({
      map: bootGloveTex,
      emissive: new THREE.Color('#241e1c'),
      emissiveIntensity: 0.18,
      flatShading: true,
    }),
  )

  const matRed = track(
    createPS1AnimeMaterial({
      color: '#c9402e',
      emissive: new THREE.Color('#4a140d'),
      emissiveIntensity: 0.22,
      flatShading: true,
    }),
  )

  const matDarkMetal = track(
    createPS1AnimeMaterial({
      color: '#2e2444',
      emissive: new THREE.Color('#140d24'),
      emissiveIntensity: 0.18,
      flatShading: true,
    }),
  )

  const matHelmetInterior = track(
    createPS1Material({
      color: '#261b33',
      side: THREE.BackSide,
    }),
  )

  const matCyanGlow = track(
    createPS1Material({
      color: '#67e8f9',
      emissive: new THREE.Color('#0891b2'),
      emissiveIntensity: 0.72,
    }),
  )

  const matAmberGlow = track(
    createPS1Material({
      color: '#ff9e3b',
      emissive: new THREE.Color('#f57415'),
      emissiveIntensity: 0.85,
    }),
  )

  const matFlameInner = track(
    new THREE.MeshBasicMaterial({ color: '#ffb03b', transparent: true, opacity: 0.96 }),
  )

  const matOutlineBody = track(createPS1OutlineMaterial('#090D18', 0.016))
  const matOutlineHead = track(createPS1OutlineMaterial('#13111C', 0.012))
  const matGlassBubble = track(createPS1GlassBubbleMaterial([2048, 2048]))

  const addOutlinedMesh = (
    parent: THREE.Object3D,
    geo: THREE.BufferGeometry,
    mat: THREE.Material | THREE.Material[],
    outlineMat: THREE.Material = matOutlineBody,
    pos?: [number, number, number],
    rot?: [number, number, number],
    scale?: [number, number, number],
  ): THREE.Mesh => {
    const mesh = new THREE.Mesh(geo, mat)
    if (pos) mesh.position.set(pos[0], pos[1], pos[2])
    if (rot) mesh.rotation.set(rot[0], rot[1], rot[2])
    if (scale) mesh.scale.set(scale[0], scale[1], scale[2])
    const outline = new THREE.Mesh(geo, outlineMat)
    mesh.add(outline)
    parent.add(mesh)
    return mesh
  }

  // =========================================================================
  // ROOT GROUPS
  // =========================================================================
  const astronaut = new THREE.Group()
  const bodyPivot = new THREE.Group()
  astronaut.add(bodyPivot)

  // =========================================================================
  // 1. SCULPTED PS1 MASCULINE ANIME HEAD + CURLY HAIR + GLASSES + HELMET
  // =========================================================================
  const headGroup = new THREE.Group()
  headGroup.position.set(0, 0.95, 0)

  const headAnchor = new THREE.Group()
  headAnchor.position.set(0, 0.34, 0.02)
  headGroup.add(headAnchor)

  // 1A. Sculpted low-poly anime head with dual materials (planar anime face + cel skin)
  const headGeo = track(createSculptedAnimeHeadGeometry())
  addOutlinedMesh(headAnchor, headGeo, [matPedroFace, matSkin], matOutlineHead)

  // 1B. Sculpted low-poly ears on left & right
  const earGeo = track(createLowPolyEarGeometry())
  addOutlinedMesh(headAnchor, earGeo, matSkin, matOutlineHead, [-0.302, 0.01, -0.015], [0, 0.25, -0.1])
  addOutlinedMesh(headAnchor, earGeo, matSkin, matOutlineHead, [0.302, 0.01, -0.015], [0, -0.25, 0.1])

  // 1C. Chunky Sculpted 3D Low-Poly Curly/Wavy Dark-Brown Hair (Signature Pedro Silhouette!)
  const hairGroup = new THREE.Group()
  headAnchor.add(hairGroup)

  // Fitted back & crown hair cap (prevents any skin gaps between curly locks)
  const hairCapGeo = track(
    new THREE.SphereGeometry(0.326, 9, 7, Math.PI * 0.2, Math.PI * 1.6, 0.0, Math.PI * 0.68),
  )
  const hairCap = new THREE.Mesh(hairCapGeo, matHair)
  hairCap.position.set(0, 0.115, -0.022)
  hairCap.rotation.y = Math.PI * 0.5
  hairCap.scale.set(1.02, 1.0, 1.03)
  hairCap.add(new THREE.Mesh(hairCapGeo, matOutlineHead))
  hairGroup.add(hairCap)

  // Sculpted overlapping curly hair locks: forehead bangs, crown volume, side waves & nape
  interface HairLockSpec {
    len: number
    w: number
    t: number
    bend: number
    pos: [number, number, number]
    rot: [number, number, number]
  }

  const hairLockSpecs: HairLockSpec[] = [
    // Playful parted curly forehead bangs (shows full masculine eyebrows & glasses bridge!)
    { len: 0.21, w: 0.095, t: 0.075, bend: 0.065, pos: [-0.16, 0.38, 0.22], rot: [-0.32, -0.25, 0.28] },
    { len: 0.17, w: 0.088, t: 0.068, bend: 0.07, pos: [-0.04, 0.395, 0.24], rot: [-0.36, 0.12, -0.22] },
    { len: 0.22, w: 0.098, t: 0.076, bend: 0.08, pos: [0.1, 0.39, 0.23], rot: [-0.3, 0.22, -0.28] },
    { len: 0.22, w: 0.092, t: 0.072, bend: 0.06, pos: [0.22, 0.34, 0.17], rot: [-0.22, 0.45, -0.38] },
    { len: 0.2, w: 0.086, t: 0.068, bend: 0.055, pos: [-0.24, 0.32, 0.16], rot: [-0.2, -0.48, 0.35] },

    // Voluminous tousled curly crown tufts (gives Pedro's signature curly top height)
    { len: 0.26, w: 0.135, t: 0.11, bend: 0.06, pos: [-0.11, 0.445, 0.08], rot: [-0.72, -0.3, 0.42] },
    { len: 0.28, w: 0.145, t: 0.115, bend: 0.07, pos: [0.04, 0.465, 0.09], rot: [-0.78, 0.18, -0.25] },
    { len: 0.25, w: 0.13, t: 0.105, bend: 0.06, pos: [0.18, 0.42, 0.04], rot: [-0.6, 0.52, -0.58] },
    { len: 0.25, w: 0.13, t: 0.105, bend: 0.05, pos: [-0.2, 0.4, 0.02], rot: [-0.55, -0.5, 0.56] },
    { len: 0.26, w: 0.14, t: 0.11, bend: 0.04, pos: [0.0, 0.44, -0.09], rot: [0.65, 0.05, 0.08] },

    // Signature wavy side tufts & slight playful flip on viewer's right (like Pedro's photo!)
    { len: 0.22, w: 0.095, t: 0.075, bend: 0.07, pos: [0.28, 0.25, 0.05], rot: [0.1, 0.9, -0.6] },
    { len: 0.2, w: 0.085, t: 0.068, bend: 0.05, pos: [-0.28, 0.24, 0.05], rot: [0.08, -0.9, 0.46] },
    { len: 0.18, w: 0.072, t: 0.058, bend: 0.03, pos: [-0.285, 0.15, 0.08], rot: [0.02, -1.1, 0.15] },
    { len: 0.18, w: 0.072, t: 0.058, bend: 0.03, pos: [0.285, 0.15, 0.08], rot: [0.02, 1.1, -0.15] },

    // Back / nape hair locks (clean 360° silhouette during zero-G flips!)
    { len: 0.26, w: 0.125, t: 0.095, bend: 0.04, pos: [-0.14, 0.25, -0.24], rot: [0.35, -0.4, 0.18] },
    { len: 0.27, w: 0.13, t: 0.095, bend: 0.04, pos: [0.0, 0.27, -0.26], rot: [0.38, 0.0, 0.0] },
    { len: 0.26, w: 0.125, t: 0.095, bend: 0.04, pos: [0.14, 0.25, -0.24], rot: [0.35, 0.4, -0.18] },
  ]

  hairLockSpecs.forEach((spec) => {
    const lockGeo = track(createCurlyHairLockGeometry(spec.len, spec.w, spec.t, spec.bend))
    addOutlinedMesh(hairGroup, lockGeo, matHair, matOutlineHead, spec.pos, spec.rot)
  })

  // 1D. Iconic 3D Low-Poly Octagonal/Round Translucent-Grey Eyeglasses!
  const glassesGroup = new THREE.Group()
  glassesGroup.position.set(0, 0.052, 0.308)
  headAnchor.add(glassesGroup)

  const rimGeo = track(new THREE.TorusGeometry(0.094, 0.0135, 5, 10))
  const lensGeo = track(new THREE.CircleGeometry(0.086, 10))
  const glintGeo = track(new THREE.PlaneGeometry(0.036, 0.014))
  const templeGeo = track(new THREE.BoxGeometry(0.016, 0.018, 0.32))

  ;[-0.12, 0.12].forEach((xOff) => {
    const rim = new THREE.Mesh(rimGeo, matGlassesFrame)
    rim.position.set(xOff, 0, 0)
    rim.rotation.z = Math.PI / 10 // Clean geometric octagonal/round orientation
    glassesGroup.add(rim)

    const lens = new THREE.Mesh(lensGeo, matGlassesLens)
    lens.position.set(xOff, 0, -0.002)
    glassesGroup.add(lens)

    // Tiny upper-outer pixel specular glint on each lens (never blocks pupils!)
    const glint = new THREE.Mesh(glintGeo, matGlassesGlint)
    glint.position.set(xOff - 0.038, 0.044, 0.005)
    glint.rotation.z = 0.65
    glassesGroup.add(glint)

    // Temple arm extending back over Pedro's sculpted 3D ear
    const sign = Math.sign(xOff)
    const temple = new THREE.Mesh(templeGeo, matGlassesFrame)
    temple.position.set(xOff + sign * 0.115, 0.015, -0.155)
    temple.rotation.y = sign * -0.22
    glassesGroup.add(temple)
  })

  // Nose bridge connecting the two rims
  const bridge = new THREE.Mesh(track(new THREE.BoxGeometry(0.068, 0.016, 0.018)), matGlassesFrame)
  bridge.position.set(0, 0.022, 0.006)
  glassesGroup.add(bridge)

  // 1E. Open-Front Retro-Anime Cosmonaut Helmet Cradle + Crystal-Clear Glass Bubble!
  // Spacious rear helmet shell wrapping cleanly behind Pedro's curly hair
  const helmetShellGeo = track(
    new THREE.SphereGeometry(
      0.56,
      10,
      8,
      Math.PI * 0.22,
      Math.PI * 1.56,
      0.1,
      Math.PI * 0.82,
    ),
  )
  const helmetShell = new THREE.Mesh(helmetShellGeo, matSuit)
  helmetShell.position.set(0, 0.34, -0.04)
  helmetShell.rotation.y = Math.PI * 0.5
  helmetShell.add(new THREE.Mesh(helmetShellGeo, matOutlineBody))
  headGroup.add(helmetShell)

  // Dark padded helmet interior lining behind the head
  const helmetInner = new THREE.Mesh(helmetShellGeo, matHelmetInterior)
  helmetInner.position.set(0, 0.34, -0.04)
  helmetInner.rotation.y = Math.PI * 0.5
  helmetInner.scale.setScalar(0.95)
  headGroup.add(helmetInner)

  // Sculpted octagonal front helmet viewport bezel ring (open wide to frame Pedro's whole face & ears!)
  const helmetBezelGeo = track(new THREE.TorusGeometry(0.515, 0.048, 5, 10))
  const helmetBezel = new THREE.Mesh(helmetBezelGeo, matSuit)
  helmetBezel.position.set(0, 0.35, 0.17)
  helmetBezel.scale.set(0.98, 1.05, 0.72)
  helmetBezel.add(new THREE.Mesh(helmetBezelGeo, matOutlineBody))
  headGroup.add(helmetBezel)

  // Chunky side comms ear-pods on helmet shell
  const earPodOuterGeo = track(new THREE.CylinderGeometry(0.155, 0.155, 0.14, 8))
  const earPodCapGeo = track(new THREE.CylinderGeometry(0.095, 0.095, 0.165, 8))
  ;[-0.53, 0.53].forEach((sideX) => {
    const pod = new THREE.Mesh(earPodOuterGeo, matSuit)
    pod.rotation.z = Math.PI / 2
    pod.position.set(sideX, 0.32, -0.01)
    pod.add(new THREE.Mesh(earPodOuterGeo, matOutlineBody))
    headGroup.add(pod)

    const cap = new THREE.Mesh(earPodCapGeo, matDarkMetal)
    cap.rotation.z = Math.PI / 2
    cap.position.set(sideX + Math.sign(sideX) * 0.015, 0.32, -0.01)
    headGroup.add(cap)
  })

  // Sleek short retro space-radio antenna on left ear-pod with glowing comms LED
  const antennaMast = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.016, 0.024, 0.36, 5)),
    matDarkMetal,
  )
  antennaMast.position.set(-0.58, 0.54, -0.04)
  antennaMast.rotation.z = 0.16
  headGroup.add(antennaMast)

  const helmetAntennaTip = new THREE.Mesh(
    track(new THREE.OctahedronGeometry(0.052, 0)),
    matCyanGlow,
  )
  helmetAntennaTip.position.set(-0.61, 0.73, -0.04)
  headGroup.add(helmetAntennaTip)

  // Crystal-clear Fresnel rim-only low-poly glass bubble dome over the front opening!
  const glassBubbleGeo = track(
    new THREE.SphereGeometry(
      0.56,
      10,
      8,
      -Math.PI * 0.5,
      Math.PI * 1.0,
      0.14,
      Math.PI * 0.72,
    ),
  )
  const glassBubble = new THREE.Mesh(glassBubbleGeo, matGlassBubble)
  glassBubble.position.set(0, 0.35, 0.09)
  glassBubble.rotation.y = Math.PI * 0.5
  glassBubble.renderOrder = 10
  headGroup.add(glassBubble)

  bodyPivot.add(headGroup)

  // =========================================================================
  // 2. UPGRADED PS1 ANIME HEROIC SPACESUIT TORSO, HARNESS & JETPACK
  // =========================================================================
  // Vermilion segmented collar ring (matches portrait!)
  const collarGeo = track(new THREE.CylinderGeometry(0.42, 0.47, 0.15, 8))
  addOutlinedMesh(bodyPivot, collarGeo, matRed, matOutlineBody, [0, 0.87, 0])

  // Tapered heroic olive-cream upper spacesuit torso (wider shoulders -> athletic waist)
  const upperTorsoGeo = track(new THREE.CylinderGeometry(0.49, 0.38, 0.62, 6))
  addOutlinedMesh(
    bodyPivot,
    upperTorsoGeo,
    matSuit,
    matOutlineBody,
    [0, 0.5, -0.02],
    [0, Math.PI / 6, 0],
    [1.06, 1.0, 0.68],
  )

  // Ribbed dark charcoal lower abdomen / waist core
  const lowerTorsoGeo = track(new THREE.CylinderGeometry(0.37, 0.4, 0.34, 6))
  addOutlinedMesh(
    bodyPivot,
    lowerTorsoGeo,
    matDarkTorso,
    matOutlineBody,
    [0, 0.09, -0.02],
    [0, Math.PI / 6, 0],
    [1.04, 1.0, 0.66],
  )

  // Dark charcoal tactical shoulder harness straps (matching codec portrait!)
  const strapGeo = track(new THREE.BoxGeometry(0.11, 0.62, 0.56))
  ;[-0.27, 0.27].forEach((xOff) => {
    const strap = new THREE.Mesh(strapGeo, matDarkTorso)
    strap.position.set(xOff, 0.54, -0.01)
    strap.rotation.z = xOff < 0 ? -0.1 : 0.1
    bodyPivot.add(strap)

    // Metallic buckle on front strap
    const buckle = new THREE.Mesh(track(new THREE.BoxGeometry(0.13, 0.09, 0.06)), matDarkMetal)
    buckle.position.set(xOff, 0.58, 0.27)
    bodyPivot.add(buckle)
  })

  // Signature boxy "PEDRO" chest telemetry module + glowing indicator LEDs
  const chestPackGeo = track(new THREE.BoxGeometry(0.52, 0.48, 0.22))
  addOutlinedMesh(bodyPivot, chestPackGeo, matChest, matOutlineBody, [0, 0.45, 0.27])

  const chestLed1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.05, 0.04)), matCyanGlow)
  chestLed1.position.set(-0.14, 0.62, 0.38)
  const chestLed2 = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.05, 0.04)), matAmberGlow)
  chestLed2.position.set(-0.05, 0.62, 0.38)
  bodyPivot.add(chestLed1, chestLed2)

  // Utility belt + hip pouches + pelvis armor
  const pelvisGeo = track(new THREE.BoxGeometry(0.72, 0.26, 0.46))
  addOutlinedMesh(bodyPivot, pelvisGeo, matSuit, matOutlineBody, [0, -0.14, 0])

  const belt = new THREE.Mesh(track(new THREE.BoxGeometry(0.76, 0.1, 0.5)), matDarkTorso)
  belt.position.set(0, -0.02, 0)
  bodyPivot.add(belt)

  const beltBuckle = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.12, 0.08)), matRed)
  beltBuckle.position.set(0, -0.02, 0.24)
  bodyPivot.add(beltBuckle)

  // Retro sci-fi jetpack with twin side canisters + twin thruster bells
  const backpackGeo = track(new THREE.BoxGeometry(0.62, 0.72, 0.32))
  addOutlinedMesh(bodyPivot, backpackGeo, matSuit, matOutlineBody, [0, 0.44, -0.37])

  const canisterGeo = track(new THREE.CylinderGeometry(0.09, 0.09, 0.58, 6))
  ;[-0.31, 0.31].forEach((xOff) => {
    addOutlinedMesh(bodyPivot, canisterGeo, matRed, matOutlineBody, [xOff, 0.42, -0.4])
  })

  const packBeacon = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.09, 0.07)), matCyanGlow)
  packBeacon.position.set(0, 0.74, -0.54)
  bodyPivot.add(packBeacon)

  const jetFlames: THREE.Mesh[] = []
  ;[-0.19, 0.19].forEach((xOff) => {
    const nozzle = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.08, 0.13, 0.16, 6)),
      matDarkMetal,
    )
    nozzle.position.set(xOff, 0.02, -0.4)
    bodyPivot.add(nozzle)

    const jetFlame = new THREE.Mesh(track(new THREE.ConeGeometry(0.115, 0.54, 5)), matFlameInner)
    jetFlame.rotation.x = Math.PI
    jetFlame.position.set(xOff, -0.28, -0.4)
    bodyPivot.add(jetFlame)
    jetFlames.push(jetFlame)
  })

  // =========================================================================
  // 3. ARTICULATED PS1 ANIME ARMS (Pauldrons + Flared Gauntlets + Gloved Hands)
  // =========================================================================
  const pauldronGeo = track(new THREE.CylinderGeometry(0.17, 0.21, 0.2, 6))
  const upperArmGeo = track(new THREE.CylinderGeometry(0.14, 0.125, 0.44, 6))
  // Stylized slightly flared anime forearm gauntlet (inspired by user's Ref #1 & Ref #2!)
  const forearmGeo = track(new THREE.CylinderGeometry(0.125, 0.165, 0.4, 6))
  const handGeo = track(new THREE.BoxGeometry(0.16, 0.18, 0.17))
  const thumbGeo = track(new THREE.BoxGeometry(0.07, 0.09, 0.07))

  const buildArm = (xOff: number): ArmRig => {
    const sign = Math.sign(xOff)
    const shoulder = new THREE.Group()
    shoulder.position.set(xOff, 0.69, 0)

    // Layered shoulder pauldron with red accent band
    addOutlinedMesh(
      shoulder,
      pauldronGeo,
      matSuitStripe,
      matOutlineBody,
      [sign * 0.02, -0.02, 0],
      [0, 0, sign * -0.18],
    )

    addOutlinedMesh(shoulder, upperArmGeo, matSuit, matOutlineBody, [0, -0.24, 0])

    const elbow = new THREE.Group()
    elbow.position.set(0, -0.44, 0)

    // Elbow joint ring
    const elbowPad = new THREE.Mesh(track(new THREE.SphereGeometry(0.125, 6, 5)), matDarkTorso)
    elbow.add(elbowPad)

    // Flared strapped anime gauntlet
    addOutlinedMesh(elbow, forearmGeo, matBootGlove, matOutlineBody, [0, -0.2, 0.03])

    // Sculpted low-poly glove + thumb
    const glove = addOutlinedMesh(elbow, handGeo, matDarkTorso, matOutlineBody, [0, -0.44, 0.04])
    const thumb = new THREE.Mesh(thumbGeo, matDarkTorso)
    thumb.position.set(-sign * 0.09, -0.01, 0.05)
    thumb.rotation.z = sign * 0.35
    glove.add(thumb)

    shoulder.add(elbow)
    return { shoulder, elbow }
  }

  const leftArm = buildArm(-0.56)
  const rightArm = buildArm(0.56)
  bodyPivot.add(leftArm.shoulder, rightArm.shoulder)

  // =========================================================================
  // 4. ARTICULATED PS1 JRPG LEGS & CHUNKY MOON-BOOTS (Inspired by Ref #2!)
  // =========================================================================
  const thighGeo = track(new THREE.CylinderGeometry(0.18, 0.145, 0.5, 6))
  const kneePadGeo = track(new THREE.BoxGeometry(0.18, 0.16, 0.14))
  // Slightly flared chunky JRPG shin/boot cuff
  const shinGeo = track(new THREE.CylinderGeometry(0.145, 0.185, 0.44, 6))
  const bootFootGeo = track(new THREE.BoxGeometry(0.28, 0.18, 0.44))
  const bootSoleGeo = track(new THREE.BoxGeometry(0.3, 0.07, 0.47))

  const buildLeg = (xOff: number): LegRig => {
    const hip = new THREE.Group()
    hip.position.set(xOff, -0.25, 0)

    addOutlinedMesh(hip, thighGeo, matSuitStripe, matOutlineBody, [0, -0.24, 0])

    const knee = new THREE.Group()
    knee.position.set(0, -0.48, 0)

    // Angular knee armor pad
    addOutlinedMesh(knee, kneePadGeo, matDarkTorso, matOutlineBody, [0, 0.01, 0.12])

    // Chunky strapped PS1 JRPG shin/boot upper
    addOutlinedMesh(knee, shinGeo, matBootGlove, matOutlineBody, [0, -0.23, -0.01])

    // Heavy moon-boot foot + rugged dark sole
    addOutlinedMesh(knee, bootFootGeo, matBootGlove, matOutlineBody, [0, -0.49, 0.09])
    const sole = new THREE.Mesh(bootSoleGeo, matDarkMetal)
    sole.position.set(0, -0.6, 0.09)
    knee.add(sole)

    hip.add(knee)
    return { hip, knee }
  }

  const leftLeg = buildLeg(-0.21)
  const rightLeg = buildLeg(0.21)
  bodyPivot.add(leftLeg.hip, rightLeg.hip)

  // =========================================================================
  // 5. ORBITING MINI COMPANION DRONE
  // =========================================================================
  const miniDrone = new THREE.Group()
  const droneCore = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.16, 0)), matCyanGlow)
  const droneRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.26, 0.03, 4, 8)), matAmberGlow)
  droneRing.rotation.x = Math.PI / 2.2
  miniDrone.add(droneCore, droneRing)
  astronaut.add(miniDrone)

  // =========================================================================
  // 6. ZERO-ALLOCATION EXPRESSION CONTROLLER (Blink + Radio Lip-Sync + Moods)
  // =========================================================================
  let currentExpr: PedroFaceExpression = 'idle'

  const setExpression = (next: PedroFaceExpression) => {
    if (next === currentExpr) return
    currentExpr = next
    const tex = faceExpressions[next]
    matPedroFace.map = tex
    matPedroFace.emissiveMap = tex
    matPedroFace.needsUpdate = true
  }

  const updateFaceAnimation = (
    timeSec: number,
    isTalking: boolean,
    mood: 'normal' | 'happy' | 'determined',
  ) => {
    if (isTalking) {
      // Natural syllable-paced PS1 anime lip-sync while speaking on space radio
      const talkSlot = Math.floor(timeSec * 8.5) % 4
      if (talkSlot === 0) setExpression('talk1')
      else if (talkSlot === 1) setExpression('talk2')
      else if (talkSlot === 2) setExpression('talk1')
      else setExpression('idle')
      return
    }

    if (mood === 'happy') {
      setExpression('happy')
      return
    }

    if (mood === 'determined') {
      setExpression('determined')
      return
    }

    // Periodic natural anime blink (~150ms blink every ~3.8 seconds)
    const blinkCycle = timeSec % 3.8
    if (blinkCycle > 3.64) {
      setExpression('blink')
    } else {
      setExpression('idle')
    }
  }

  return {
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
  }
}

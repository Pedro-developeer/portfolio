import * as THREE from 'three'

/**
 * Injects authentic PlayStation 1 (PSX) hardware quirks into Three.js materials:
 * - GTE integer vertex snapping (classic PS1 polygon wobble)
 * - 15-bit color quantization with 4x4 Bayer ordered dithering
 */
export function createPS1Material(
  params: THREE.MeshLambertMaterialParameters,
  snapResolution: [number, number] = [2048, 2048],
): THREE.MeshLambertMaterial {
  const mat = new THREE.MeshLambertMaterial({
    flatShading: true,
    ...params,
  })

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uPsxSnap = { value: new THREE.Vector2(snapResolution[0], snapResolution[1]) }

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec2 uPsxSnap;`,
      )
      .replace(
        '#include <project_vertex>',
        `vec4 mvPosition = vec4( transformed, 1.0 );
        #ifdef USE_INSTANCING
          mvPosition = instanceMatrix * mvPosition;
        #endif
        mvPosition = modelViewMatrix * mvPosition;
        vec4 psxClip = projectionMatrix * mvPosition;
        if (abs(psxClip.w) > 0.0001) {
          vec2 snapped = floor((psxClip.xy / psxClip.w) * uPsxSnap + 0.5) / uPsxSnap;
          psxClip.xy = snapped * psxClip.w;
        }
        gl_Position = psxClip;`,
      )

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        float psxBayer4x4(vec2 pos) {
          int x = int(mod(pos.x, 4.0));
          int y = int(mod(pos.y, 4.0));
          int idx = y * 4 + x;
          float m = 0.0;
          if (idx == 0) m = 0.0; else if (idx == 1) m = 8.0; else if (idx == 2) m = 2.0; else if (idx == 3) m = 10.0;
          else if (idx == 4) m = 12.0; else if (idx == 5) m = 4.0; else if (idx == 6) m = 14.0; else if (idx == 7) m = 6.0;
          else if (idx == 8) m = 3.0; else if (idx == 9) m = 11.0; else if (idx == 10) m = 1.0; else if (idx == 11) m = 9.0;
          else if (idx == 12) m = 15.0; else if (idx == 13) m = 7.0; else if (idx == 14) m = 13.0; else m = 5.0;
          return (m / 16.0) - 0.5;
        }`,
      )
      .replace(
        '#include <dithering_fragment>',
        `float psxDither = psxBayer4x4(gl_FragCoord.xy) / 26.0;
        gl_FragColor.rgb = floor(clamp(gl_FragColor.rgb + psxDither, 0.0, 1.0) * 28.0 + 0.5) / 28.0;`,
      )
  }

  mat.customProgramCacheKey = () => `ps1-lambert-${snapResolution[0]}x${snapResolution[1]}`
  return mat
}

/**
 * PlayStation 1 anime cel-shaded material:
 * - Authentic PS1 GTE vertex snapping (slightly finer resolution for expressive character silhouettes)
 * - Soft-lifted anime cel contrast + 4x4 Bayer ordered dithering so facial features & suit panels stay crisp
 */
export function createPS1AnimeMaterial(
  params: THREE.MeshLambertMaterialParameters,
  snapResolution: [number, number] = [2048, 2048],
): THREE.MeshLambertMaterial {
  const mat = new THREE.MeshLambertMaterial({
    flatShading: true,
    ...params,
  })

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uPsxSnap = { value: new THREE.Vector2(snapResolution[0], snapResolution[1]) }

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec2 uPsxSnap;`,
      )
      .replace(
        '#include <project_vertex>',
        `vec4 mvPosition = vec4( transformed, 1.0 );
        #ifdef USE_INSTANCING
          mvPosition = instanceMatrix * mvPosition;
        #endif
        mvPosition = modelViewMatrix * mvPosition;
        vec4 psxClip = projectionMatrix * mvPosition;
        if (abs(psxClip.w) > 0.0001) {
          vec2 snapped = floor((psxClip.xy / psxClip.w) * uPsxSnap + 0.5) / uPsxSnap;
          psxClip.xy = snapped * psxClip.w;
        }
        gl_Position = psxClip;`,
      )

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        float psxAnimeBayer4x4(vec2 pos) {
          int x = int(mod(pos.x, 4.0));
          int y = int(mod(pos.y, 4.0));
          int idx = y * 4 + x;
          float m = 0.0;
          if (idx == 0) m = 0.0; else if (idx == 1) m = 8.0; else if (idx == 2) m = 2.0; else if (idx == 3) m = 10.0;
          else if (idx == 4) m = 12.0; else if (idx == 5) m = 4.0; else if (idx == 6) m = 14.0; else if (idx == 7) m = 6.0;
          else if (idx == 8) m = 3.0; else if (idx == 9) m = 11.0; else if (idx == 10) m = 1.0; else if (idx == 11) m = 9.0;
          else if (idx == 12) m = 15.0; else if (idx == 13) m = 7.0; else if (idx == 14) m = 13.0; else m = 5.0;
          return (m / 16.0) - 0.5;
        }`,
      )
      .replace(
        '#include <dithering_fragment>',
        `// Crisp PS1 anime color banding + ordered 4x4 Bayer dither
        float psxDither = psxAnimeBayer4x4(gl_FragCoord.xy) / 30.0;
        gl_FragColor.rgb = floor(clamp(gl_FragColor.rgb + psxDither, 0.0, 1.0) * 30.0 + 0.5) / 30.0;`,
      )
  }

  mat.customProgramCacheKey = () => `ps1-anime-${snapResolution[0]}x${snapResolution[1]}`
  return mat
}

/**
 * Classic stylized low-poly PS1 anime inverted-hull ink outline (matches GTE vertex snapping).
 */
export function createPS1OutlineMaterial(
  color = '#0B0F1A',
  thickness = 0.015,
  snapResolution: [number, number] = [2048, 2048],
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uThickness: { value: thickness },
      uPsxSnap: { value: new THREE.Vector2(snapResolution[0], snapResolution[1]) },
    },
    vertexShader: `
      uniform float uThickness;
      uniform vec2 uPsxSnap;
      void main() {
        vec3 extruded = position + normalize(normal) * uThickness;
        vec4 mvPosition = modelViewMatrix * vec4(extruded, 1.0);
        vec4 clipPos = projectionMatrix * mvPosition;
        if (abs(clipPos.w) > 0.0001) {
          vec2 snapped = floor((clipPos.xy / clipPos.w) * uPsxSnap + 0.5) / uPsxSnap;
          clipPos.xy = snapped * clipPos.w;
        }
        gl_Position = clipPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      void main() {
        gl_FragColor = vec4(uColor, 1.0);
      }
    `,
  })
}

/**
 * Crystal-clear Fresnel rim-only anime space helmet glass bubble:
 * Completely transparent across the center so Pedro's anime face, glasses & hair stay 100% crisp,
 * while rendering a stepped PS1 anime glass rim & specular highlight along the outer dome edge.
 */
export function createPS1GlassBubbleMaterial(
  snapResolution: [number, number] = [2048, 2048],
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    uniforms: {
      uRimColor: { value: new THREE.Color('#ffbd6b') },
      uCoolColor: { value: new THREE.Color('#c4b5fd') },
      uPsxSnap: { value: new THREE.Vector2(snapResolution[0], snapResolution[1]) },
    },
    vertexShader: `
      uniform vec2 uPsxSnap;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      varying vec3 vLocalPos;
      void main() {
        vLocalPos = position;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPosition.xyz;
        vNormalView = normalize(normalMatrix * normal);
        vec4 clipPos = projectionMatrix * mvPosition;
        if (abs(clipPos.w) > 0.0001) {
          vec2 snapped = floor((clipPos.xy / clipPos.w) * uPsxSnap + 0.5) / uPsxSnap;
          clipPos.xy = snapped * clipPos.w;
        }
        gl_Position = clipPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uRimColor;
      uniform vec3 uCoolColor;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      varying vec3 vLocalPos;
      void main() {
        vec3 N = normalize(vNormalView);
        vec3 V = normalize(vViewPos);
        float ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);
        float fresnel = pow(1.0 - ndotv, 2.75);

        // Stepped anime cel rim bands
        float rimBand = fresnel > 0.46 ? 0.72 : (fresnel > 0.26 ? 0.3 : 0.0);

        // Crisp upper-left anime specular glint on glass dome
        float glint = (vLocalPos.x < -0.18 && vLocalPos.x > -0.44 && vLocalPos.y > 0.22 && vLocalPos.y < 0.44 && vLocalPos.z > 0.16)
          ? 0.64 : 0.0;

        float alpha = clamp(rimBand + glint, 0.0, 0.72);
        if (alpha < 0.02) discard;

        vec3 tint = mix(uCoolColor, uRimColor, smoothstep(-0.3, 0.45, vLocalPos.y));
        vec3 col = mix(tint, vec3(1.0, 0.97, 0.88), glint);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  })
}

function makePixelTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.imageSmoothingEnabled = false
    draw(ctx, width, height)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.magFilter = THREE.NearestFilter
  tex.minFilter = THREE.NearestFilter
  tex.generateMipmaps = false
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

/** Olive-cream cosmonaut suit fabric matching Pedro's uploaded PS1 reference */
export function createSuitFabricTexture(withRedStripe = true): THREE.CanvasTexture {
  return makePixelTexture(32, 32, (ctx, w, h) => {
    ctx.fillStyle = '#c4bc99'
    ctx.fillRect(0, 0, w, h)

    // Vintage fabric fold & pixel shading
    for (let y = 0; y < h; y += 2) {
      for (let x = 0; x < w; x += 2) {
        const n = ((x * 13 + y * 29) % 17) / 17
        if (n < 0.25) {
          ctx.fillStyle = '#aba381'
          ctx.fillRect(x, y, 2, 2)
        } else if (n > 0.8) {
          ctx.fillStyle = '#d8d0af'
          ctx.fillRect(x, y, 2, 2)
        }
      }
    }

    // Dark seam lines
    ctx.fillStyle = '#5c5543'
    ctx.fillRect(0, 0, w, 1)
    ctx.fillRect(0, h - 1, w, 1)
    ctx.fillRect(15, 0, 1, h)

    if (withRedStripe) {
      ctx.fillStyle = '#ba3d2c'
      ctx.fillRect(0, 10, w, 3)
      ctx.fillStyle = '#752119'
      ctx.fillRect(0, 13, w, 1)
    }
  })
}

/** Boxy chest unit with vermilion-red stenciled "PEDRO" lettering (inspired by reference image) */
export function createChestPackTexture(): THREE.CanvasTexture {
  return makePixelTexture(64, 64, (ctx, w, h) => {
    ctx.fillStyle = '#c5bd9a'
    ctx.fillRect(0, 0, w, h)

    // Shaded bevel & panel grooves
    ctx.fillStyle = '#dbd3b2'
    ctx.fillRect(0, 0, w, 4)
    ctx.fillStyle = '#8b8367'
    ctx.fillRect(0, h - 5, w, 5)
    ctx.fillStyle = '#575040'
    ctx.fillRect(0, 18, w, 2)
    ctx.fillRect(0, 44, w, 2)
    ctx.fillRect(2, 2, 2, h - 4)
    ctx.fillRect(w - 4, 2, 2, h - 4)

    // Subtle dither noise
    for (let y = 4; y < h - 6; y += 3) {
      for (let x = 4; x < w - 4; x += 4) {
        if ((x + y) % 2 === 0) {
          ctx.fillStyle = 'rgba(70,62,48,0.16)'
          ctx.fillRect(x, y, 2, 2)
        }
      }
    }

    // Red stenciled PEDRO letters right across the chest module
    ctx.fillStyle = '#c63d2b'
    ctx.font = 'bold 13px monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('PEDRO', w / 2, 32)

    // Little dark latches below
    ctx.fillStyle = '#474137'
    ctx.fillRect(12, 50, 12, 6)
    ctx.fillRect(40, 50, 12, 6)
  })
}

/** Dark ribbed charcoal-brown torso side fabric matching the reference */
export function createDarkTorsoTexture(): THREE.CanvasTexture {
  return makePixelTexture(32, 32, (ctx, w, h) => {
    ctx.fillStyle = '#463f38'
    ctx.fillRect(0, 0, w, h)
    for (let y = 0; y < h; y += 4) {
      ctx.fillStyle = '#332d28'
      ctx.fillRect(0, y, w, 2)
      ctx.fillStyle = '#5a5248'
      ctx.fillRect(0, y + 2, w, 1)
    }
    for (let x = 0; x < w; x += 6) {
      ctx.fillStyle = 'rgba(20,16,14,0.35)'
      ctx.fillRect(x, 0, 1, h)
    }
  })
}

/** Iconic glowing orange-amber visor with crisp PS1 specular pixel highlight */
export function createVisorTexture(): THREE.CanvasTexture {
  return makePixelTexture(64, 64, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, h)
    grad.addColorStop(0, '#ffcb66')
    grad.addColorStop(0.35, '#ff8e24')
    grad.addColorStop(0.75, '#d95814')
    grad.addColorStop(1, '#7a250b')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, w, h)

    // Pixelated PS1 dither banding across visor
    for (let y = 0; y < h; y += 2) {
      for (let x = 0; x < w; x += 2) {
        if ((x + y) % 4 === 0 && y > h * 0.55) {
          ctx.fillStyle = 'rgba(92, 24, 6, 0.25)'
          ctx.fillRect(x, y, 2, 2)
        }
      }
    }

    // Crisp bright pixel highlight block (signature glare from reference image)
    ctx.fillStyle = '#fff5d6'
    ctx.fillRect(10, 12, 12, 10)
    ctx.fillStyle = '#ffd68a'
    ctx.fillRect(8, 22, 10, 5)
    ctx.fillRect(22, 10, 6, 6)
  })
}

/** Retro PS1 rocket hull (cream + deep purple + crimson stripes) */
export function createRocketHullTexture(): THREE.CanvasTexture {
  return makePixelTexture(32, 64, (ctx, w, h) => {
    ctx.fillStyle = '#d3cbb0'
    ctx.fillRect(0, 0, w, h)

    // Purple cosmic stripe & crimson accent
    ctx.fillStyle = '#5b21b6'
    ctx.fillRect(0, 16, w, 10)
    ctx.fillStyle = '#c43e2d'
    ctx.fillRect(0, 26, w, 4)
    ctx.fillStyle = '#3b1578'
    ctx.fillRect(0, 48, w, 8)

    // Rivets and seams
    ctx.fillStyle = '#6e6854'
    ctx.fillRect(0, 15, w, 1)
    ctx.fillRect(0, 47, w, 1)
    for (let x = 2; x < w; x += 6) {
      ctx.fillRect(x, 12, 2, 2)
      ctx.fillRect(x, 44, 2, 2)
    }
  })
}

/** Cratered purple-silver PS1 Moon texture */
export function createMoonSurfaceTexture(): THREE.CanvasTexture {
  return makePixelTexture(64, 64, (ctx, w, h) => {
    ctx.fillStyle = '#b9b2cf'
    ctx.fillRect(0, 0, w, h)

    // Pixelated dusty lunar grain
    for (let y = 0; y < h; y += 2) {
      for (let x = 0; x < w; x += 2) {
        const v = (x * 17 + y * 31) % 19
        if (v < 4) {
          ctx.fillStyle = '#978eb3'
          ctx.fillRect(x, y, 2, 2)
        } else if (v > 15) {
          ctx.fillStyle = '#d4cee6'
          ctx.fillRect(x, y, 2, 2)
        }
      }
    }

    // Chunky pixel craters
    const craters = [
      [14, 16, 7],
      [42, 22, 9],
      [26, 44, 8],
      [50, 50, 5],
      [10, 48, 4],
    ]
    craters.forEach(([cx, cy, r]) => {
      ctx.fillStyle = '#736a8f'
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2)
      ctx.fillStyle = '#8b81a8'
      ctx.fillRect(cx - r + 2, cy - r + 2, r * 2 - 4, r * 2 - 4)
      ctx.fillStyle = '#d6d1eb'
      ctx.fillRect(cx - r, cy + r - 2, r * 2, 2)
    })
  })
}

/** Launchpad concrete & hazard grid */
export function createLaunchpadTexture(): THREE.CanvasTexture {
  return makePixelTexture(64, 64, (ctx, w, h) => {
    ctx.fillStyle = '#2d1c4d'
    ctx.fillRect(0, 0, w, h)

    // Concrete tile lines
    ctx.fillStyle = '#1b0f33'
    for (let i = 0; i < w; i += 16) {
      ctx.fillRect(i, 0, 2, h)
      ctx.fillRect(0, i, w, 2)
    }

    // Amber hazard border
    for (let i = 0; i < w; i += 8) {
      ctx.fillStyle = i % 16 === 0 ? '#f58b28' : '#1b0f33'
      ctx.fillRect(i, 0, 8, 5)
      ctx.fillRect(i, h - 5, 8, 5)
    }

    // Center glowing purple landing mark
    ctx.fillStyle = '#8b5cf6'
    ctx.fillRect(22, 22, 20, 20)
    ctx.fillStyle = '#2d1c4d'
    ctx.fillRect(26, 26, 12, 12)
  })
}

/** Banded retro purple planet surface */
export function createPlanetTexture(c1: string, c2: string, c3: string): THREE.CanvasTexture {
  return makePixelTexture(64, 32, (ctx, w, h) => {
    ctx.fillStyle = c1
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = c2
    ctx.fillRect(0, 5, w, 5)
    ctx.fillRect(0, 16, w, 6)
    ctx.fillStyle = c3
    ctx.fillRect(0, 11, w, 3)
    ctx.fillRect(0, 24, w, 4)

    for (let y = 0; y < h; y += 2) {
      for (let x = 0; x < w; x += 4) {
        if ((x + y) % 8 === 0) {
          ctx.fillStyle = 'rgba(255,255,255,0.12)'
          ctx.fillRect(x, y, 2, 2)
        }
      }
    }
  })
}

/** Crisp 8x8 pixel star sprite */
export function createStarSpriteTexture(): THREE.CanvasTexture {
  return makePixelTexture(8, 8, (ctx) => {
    ctx.clearRect(0, 0, 8, 8)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(3, 1, 2, 6)
    ctx.fillRect(1, 3, 6, 2)
    ctx.fillStyle = '#ddd6fe'
    ctx.fillRect(2, 2, 4, 4)
  })
}

export type PedroFaceExpression = 'idle' | 'blink' | 'talk1' | 'talk2' | 'happy' | 'determined'

/**
 * Hand-painted 96x96 PlayStation 1 masculine anime UV face texture for Pedro:
 * Aligned precisely with the sculpted 3D low-poly anime head geometry:
 * - Eyebrows around y=34..38
 * - Eyes centered at (30, 47) and (66, 47)
 * - Sculpted 3D nose tip around (48, 58)
 * - Mouth centered at (48, 72)
 * Crisp stepped cel-shading + subtle PS1 pixel dither (NO photo pasting!).
 */
export function createPedroAnimeFaceTexture(
  expression: PedroFaceExpression = 'idle',
): THREE.CanvasTexture {
  return makePixelTexture(96, 96, (ctx, w, h) => {
    // 1. Warm light-olive skin base (matching Pedro's complexion)
    ctx.fillStyle = '#ebbda0'
    ctx.fillRect(0, 0, w, h)

    // Subtle upper forehead hair-cast cel shadow (blends with 3D wavy curly bangs)
    ctx.fillStyle = '#d8a282'
    ctx.fillRect(0, 0, w, 24)
    ctx.fillStyle = '#c58c6c'
    ctx.fillRect(0, 0, w, 15)
    // Jagged fringe shadow teeth across forehead
    const fringeShadow: Array<[number, number, number, number]> = [
      [12, 16, 10, 8],
      [24, 15, 11, 10],
      [38, 16, 12, 9],
      [53, 15, 12, 10],
      [68, 16, 10, 8],
      [79, 17, 9, 7],
    ]
    ctx.fillStyle = '#d39b7b'
    fringeShadow.forEach(([x, y, rw, rh]) => ctx.fillRect(x, y, rw, rh))

    // Temple & side-jaw subtle masculine contour shading
    ctx.fillStyle = '#dca584'
    ctx.fillRect(0, 22, 11, 74)
    ctx.fillRect(w - 11, 22, 11, 74)
    ctx.fillStyle = '#cc9272'
    ctx.fillRect(0, 48, 7, 48)
    ctx.fillRect(w - 7, 48, 7, 48)

    // Sideburn hairline taper on far edges (connects to 3D hair locks)
    ctx.fillStyle = '#332018'
    ctx.fillRect(0, 14, 7, 36)
    ctx.fillRect(w - 7, 14, 7, 36)
    ctx.fillStyle = '#472e22'
    ctx.fillRect(6, 18, 3, 24)
    ctx.fillRect(w - 9, 18, 3, 24)

    // Subtle cheekbone highlight & lower jaw/chin cel shadow
    ctx.fillStyle = '#f5d2b8'
    ctx.fillRect(19, 53, 14, 4)
    ctx.fillRect(63, 53, 14, 4)
    ctx.fillRect(45, 42, 6, 12) // Nose bridge highlight

    // Lower chin & neck shadow
    ctx.fillStyle = '#d69d7d'
    ctx.fillRect(24, 83, 48, 6)
    ctx.fillStyle = '#bc8263'
    ctx.fillRect(18, 88, 60, 8)

    // Subtle PS1 checkerboard pixel dither on cheek transition
    ctx.fillStyle = 'rgba(196, 132, 102, 0.28)'
    for (let y = 55; y < 63; y += 2) {
      for (let x = 16; x < 31; x += 2) {
        if ((x + y) % 4 === 0) ctx.fillRect(x, y, 1, 1)
      }
      for (let x = 65; x < 80; x += 2) {
        if ((x + y) % 4 === 0) ctx.fillRect(x, y, 1, 1)
      }
    }

    // 2. Sculpted 3D Anime Nose Cel-Shading (centered at x=48, y=54..61)
    ctx.fillStyle = '#c88c6c'
    ctx.fillRect(49, 51, 3, 8) // Crisp right-side cel cast shadow of nose ridge
    ctx.fillStyle = '#ae7052'
    ctx.fillRect(46, 59, 6, 2) // Underside of nose tip
    ctx.fillStyle = '#8d533c'
    ctx.fillRect(45, 59, 2, 1)
    ctx.fillRect(50, 59, 2, 1)
    ctx.fillStyle = '#fae0cb'
    ctx.fillRect(47, 55, 2, 3) // Crisp anime nose-tip highlight

    // 3. Full Masculine Dark-Brown Eyebrows (Pedro's signature full brows!)
    const drawEyebrow = (side: -1 | 1) => {
      const browTilt = expression === 'determined' ? 2 : expression === 'happy' ? -1 : 0
      const baseX = side === -1 ? 21 : 58
      const baseY = 34 + (expression === 'determined' ? 2 : 0)

      // Soft skin shadow under brow ridge
      ctx.fillStyle = '#cfa084'
      ctx.fillRect(baseX, baseY + 4, 17, 2)

      // Thick expressive masculine dark-brown pixel brow
      ctx.fillStyle = '#251712'
      if (side === -1) {
        ctx.fillRect(baseX, baseY + 1, 5, 3)
        ctx.fillRect(baseX + 4, baseY, 8, 4)
        ctx.fillRect(baseX + 11, baseY + browTilt, 6, 4)
        // Lighter top hair edge
        ctx.fillStyle = '#422a20'
        ctx.fillRect(baseX + 2, baseY, 10, 1)
      } else {
        ctx.fillRect(baseX, baseY + browTilt, 6, 4)
        ctx.fillRect(baseX + 5, baseY, 8, 4)
        ctx.fillRect(baseX + 12, baseY + 1, 5, 3)
        ctx.fillStyle = '#422a20'
        ctx.fillRect(baseX + 5, baseY, 10, 1)
      }
    }
    drawEyebrow(-1)
    drawEyebrow(1)

    // 4. Crisp Masculine PS1 Anime Eyes (centered at x=30 and x=66, y=47)
    const drawEye = (cx: number, side: -1 | 1) => {
      const ex = cx - 7 // width 14
      const ey = 42 // height 10

      if (expression === 'blink') {
        // Clean closed blinking anime eyelid
        ctx.fillStyle = '#c98e70'
        ctx.fillRect(ex + 1, ey + 2, 12, 3)
        ctx.fillStyle = '#1b110e'
        ctx.fillRect(ex, ey + 5, 14, 2)
        ctx.fillRect(ex + 2, ey + 6, 10, 1)
        return
      }

      if (expression === 'happy') {
        // Cheerful masculine smiling eyes (confident upward arch)
        ctx.fillStyle = '#1b110e'
        ctx.fillRect(ex + 1, ey + 4, 3, 2)
        ctx.fillRect(ex + 3, ey + 2, 8, 2)
        ctx.fillRect(ex + 10, ey + 4, 3, 2)
        ctx.fillStyle = '#3b241c'
        ctx.fillRect(ex + 2, ey + 3, 10, 1)
        return
      }

      // Upper eyelid crease (gives crisp PS1 anime depth)
      ctx.fillStyle = '#b97c5e'
      ctx.fillRect(ex + 2, ey - 1, 10, 1)

      // Sclera (slightly narrowed/sharper if 'determined')
      const eyeTopOffset = expression === 'determined' ? 2 : 1
      ctx.fillStyle = '#f4eee8'
      ctx.fillRect(ex + 1, ey + eyeTopOffset, 12, 8 - eyeTopOffset)

      // Cool upper sclera cast shadow (signature anime eye depth!)
      ctx.fillStyle = '#cdc4d6'
      ctx.fillRect(ex + 1, ey + eyeTopOffset, 12, 2)

      // Deep warm espresso-brown iris (Pedro's dark brown eyes)
      const irisX = cx - 4 + (side === -1 ? 1 : -1) * 0
      const irisY = ey + eyeTopOffset
      const irisH = 7 - eyeTopOffset
      ctx.fillStyle = '#361e14'
      ctx.fillRect(irisX, irisY, 8, irisH)
      // Warm amber-chestnut lower iris bounce light
      ctx.fillStyle = '#6c4028'
      ctx.fillRect(irisX + 1, irisY + irisH - 2, 6, 2)
      ctx.fillStyle = '#8b5536'
      ctx.fillRect(irisX + 2, irisY + irisH - 2, 4, 1)

      // Dark pupil
      ctx.fillStyle = '#160b07'
      ctx.fillRect(irisX + 2, irisY + 1, 4, Math.max(2, irisH - 3))

      // Sharp masculine anime specular catchlight (2px primary + 1px secondary)
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(irisX + 1, irisY + 1, 2, 2)
      ctx.fillStyle = '#ffe9cc'
      ctx.fillRect(irisX + 6, irisY + irisH - 2, 1, 1)

      // Strong masculine horizontal upper lash line (sharp outer corner)
      ctx.fillStyle = '#180f0c'
      ctx.fillRect(ex, ey + eyeTopOffset, 14, 2)
      if (side === -1) {
        ctx.fillRect(ex - 1, ey + eyeTopOffset + 1, 2, 2)
      } else {
        ctx.fillRect(ex + 13, ey + eyeTopOffset + 1, 2, 2)
      }

      // Subtle clean lower eye edge
      ctx.fillStyle = '#6e4637'
      ctx.fillRect(ex + 2, ey + 8, 10, 1)
    }

    drawEye(30, -1)
    drawEye(66, 1)

    // 5. Expressive Masculine Smile / Animated Talking Mouth (centered at x=48, y=71)
    if (expression === 'talk1') {
      // Mid-open speaking mouth
      ctx.fillStyle = '#6b2a2c'
      ctx.fillRect(41, 69, 14, 6)
      ctx.fillStyle = '#994346'
      ctx.fillRect(42, 72, 12, 3)
      ctx.fillStyle = '#f7f1ea'
      ctx.fillRect(42, 69, 12, 2) // Teeth
      ctx.fillStyle = '#3d1918'
      ctx.fillRect(40, 69, 16, 1)
      ctx.fillStyle = '#c28366'
      ctx.fillRect(43, 76, 10, 2) // Lower lip shadow
    } else if (expression === 'talk2') {
      // Wider expressive speaking mouth
      ctx.fillStyle = '#5c2125'
      ctx.fillRect(40, 68, 16, 8)
      ctx.fillStyle = '#a64a4d'
      ctx.fillRect(42, 73, 12, 3)
      ctx.fillStyle = '#f7f1ea'
      ctx.fillRect(41, 68, 14, 2)
      ctx.fillStyle = '#3d1918'
      ctx.fillRect(39, 68, 18, 1)
      ctx.fillStyle = '#c28366'
      ctx.fillRect(43, 77, 10, 2)
    } else if (expression === 'happy') {
      // Bright confident grin
      ctx.fillStyle = '#6d2b2e'
      ctx.fillRect(39, 69, 18, 6)
      ctx.fillStyle = '#faf4ee'
      ctx.fillRect(40, 69, 16, 3)
      ctx.fillStyle = '#9d4649'
      ctx.fillRect(42, 73, 12, 2)
      ctx.fillStyle = '#47211d'
      ctx.fillRect(38, 68, 2, 2)
      ctx.fillRect(56, 68, 2, 2)
      ctx.fillRect(39, 69, 18, 1)
      ctx.fillStyle = '#c48668'
      ctx.fillRect(43, 76, 10, 2)
    } else if (expression === 'determined') {
      // Confident anime side-smirk
      ctx.fillStyle = '#6e382d'
      ctx.fillRect(41, 71, 13, 2)
      ctx.fillRect(53, 70, 4, 2)
      ctx.fillStyle = '#c7886b'
      ctx.fillRect(43, 74, 10, 2)
    } else {
      // Idle / Blink: Warm, friendly slight smile (true to Pedro's photo!)
      ctx.fillStyle = '#753d32'
      ctx.fillRect(39, 70, 2, 2)
      ctx.fillRect(41, 71, 14, 2)
      ctx.fillRect(55, 70, 2, 2)
      // Soft natural lip tint & lower lip cel shadow
      ctx.fillStyle = '#cf8c74'
      ctx.fillRect(42, 73, 12, 2)
      ctx.fillStyle = '#be7e62'
      ctx.fillRect(44, 75, 8, 1)
    }
  })
}

/**
 * PlayStation 1 pixelated wavy dark-brown anime hair texture:
 * Stepped pixel cel highlight band + chunky lock shading (like PS1 JRPG / indie PSX anime).
 */
export function createPedroHairTexture(): THREE.CanvasTexture {
  return makePixelTexture(64, 64, (ctx, w, h) => {
    // Rich dark espresso brown base
    ctx.fillStyle = '#322018'
    ctx.fillRect(0, 0, w, h)

    // Vertical chunky pixel strand clusters
    for (let x = 0; x < w; x += 4) {
      const shade = (x / 4) % 3
      ctx.fillStyle = shade === 0 ? '#241610' : shade === 1 ? '#3b261d' : '#4a3125'
      ctx.fillRect(x, 0, 3, h)
    }

    // Curly/wavy pixel grooves across strands
    for (let y = 0; y < h; y += 6) {
      for (let x = 0; x < w; x += 8) {
        const offset = (y % 12 === 0 ? 0 : 4)
        ctx.fillStyle = '#1e120d'
        ctx.fillRect((x + offset) % w, y, 4, 2)
        ctx.fillStyle = '#53382b'
        ctx.fillRect((x + offset + 2) % w, y + 2, 3, 2)
      }
    }

    // Crisp stepped anime hair halo highlight band
    ctx.fillStyle = '#6c4c3b'
    ctx.fillRect(0, 14, w, 6)
    ctx.fillStyle = '#87624d'
    for (let x = 2; x < w; x += 8) {
      ctx.fillRect(x, 15, 5, 3)
    }

    // Deep root shadow along bottom
    ctx.fillStyle = '#1b100c'
    ctx.fillRect(0, h - 10, w, 10)
  })
}

/**
 * Chunky PS1 JRPG strapped gauntlet & moon-boot texture (inspired by PS1 low-poly RPG gear).
 */
export function createAnimeBootGloveTexture(): THREE.CanvasTexture {
  return makePixelTexture(32, 32, (ctx, w, h) => {
    ctx.fillStyle = '#524943'
    ctx.fillRect(0, 0, w, h)

    // Olive-cream armor cuff band at top
    ctx.fillStyle = '#c8c09e'
    ctx.fillRect(0, 0, w, 8)
    ctx.fillStyle = '#dbd3b2'
    ctx.fillRect(0, 0, w, 2)
    ctx.fillStyle = '#8c8366'
    ctx.fillRect(0, 7, w, 2)

    // Vermilion accent strap + metallic buckle
    ctx.fillStyle = '#c43e2d'
    ctx.fillRect(0, 12, w, 4)
    ctx.fillStyle = '#e5a83b'
    ctx.fillRect(12, 11, 8, 6)
    ctx.fillStyle = '#3a302b'
    ctx.fillRect(14, 13, 4, 2)

    // Ribbed dark tactical leather & heavy tread sole at bottom
    for (let y = 18; y < 26; y += 2) {
      ctx.fillStyle = y % 4 === 0 ? '#3d3531' : '#5c524b'
      ctx.fillRect(0, y, w, 2)
    }
    ctx.fillStyle = '#251e2b'
    ctx.fillRect(0, 26, w, 6)
    ctx.fillStyle = '#c8c09e'
    for (let x = 2; x < w; x += 6) {
      ctx.fillRect(x, 28, 3, 2)
    }
  })
}

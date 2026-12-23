import * as THREE from 'three'

const templates = new Map<string, THREE.CanvasTexture>()

function mulberry32(seed: number) {
  let s = seed | 0
  return function () {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hashKey(parts: (string | number)[]) {
  return parts.join('|')
}

function lighten(hex: string, amt: number) {
  const c = new THREE.Color(hex)
  const h = { h: 0, s: 0, l: 0 }
  c.getHSL(h)
  c.setHSL(h.h, h.s, Math.min(1, Math.max(0, h.l + amt)))
  return `#${c.getHexString()}`
}

function makeCanvas(size: number) {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  return canvas
}

function toTexture(canvas: HTMLCanvasElement, key: string): THREE.CanvasTexture {
  const existing = templates.get(key)
  if (existing) return existing
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  tex.needsUpdate = true
  templates.set(key, tex)
  return tex
}

/** Clone a cached template so each surface can set its own repeat without affecting others. */
function instance(template: THREE.CanvasTexture, repeatX: number, repeatY: number): THREE.CanvasTexture {
  const t = template.clone()
  t.wrapS = THREE.RepeatWrapping
  t.wrapT = THREE.RepeatWrapping
  t.repeat.set(repeatX, repeatY)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  t.needsUpdate = true
  return t
}

// ============================================================================
// Real photographed PBR materials (CC0, Poly Haven) — used for floors, walls,
// countertops and furniture surface detail. This is what actually reads as
// "real" instead of "cartoon": genuine photographed grain/veining/weave, not
// a procedurally drawn pattern.
// ============================================================================

const loader = new THREE.TextureLoader()
const baseCache = new Map<string, THREE.Texture>()

function loadBase(path: string, srgb = false): THREE.Texture {
  const cached = baseCache.get(path)
  if (cached) return cached
  const tex = loader.load(path)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace
  baseCache.set(path, tex)
  return tex
}

export interface PbrMaps {
  map?: THREE.Texture
  normalMap: THREE.Texture
  roughnessMap: THREE.Texture
  metalnessMap: THREE.Texture
}

function cloneRepeat(tex: THREE.Texture, rx: number, ry: number): THREE.Texture {
  const t = tex.clone()
  t.needsUpdate = true
  t.wrapS = THREE.RepeatWrapping
  t.wrapT = THREE.RepeatWrapping
  t.repeat.set(rx, ry)
  return t
}

function makeRealSet(base: string) {
  const diff = loadBase(`/textures/${base}_diff.jpg`, true)
  const nor = loadBase(`/textures/${base}_nor.jpg`)
  const arm = loadBase(`/textures/${base}_arm.jpg`)
  return {
    /** Full set including the real diffuse color — use where the surface's own photographed color is wanted (floors, walls, countertops). */
    withColor(rx = 1, ry = 1): Required<PbrMaps> {
      const roughnessMap = cloneRepeat(arm, rx, ry)
      return {
        map: cloneRepeat(diff, rx, ry),
        normalMap: cloneRepeat(nor, rx, ry),
        roughnessMap,
        metalnessMap: roughnessMap,
      }
    },
    /** Normal + roughness only, no diffuse — for furniture whose color is set by the apartment's own colorway data, so real bump/sheen detail doesn't fight an arbitrary requested color. */
    surfaceOnly(rx = 1, ry = 1): PbrMaps {
      const roughnessMap = cloneRepeat(arm, rx, ry)
      return { normalMap: cloneRepeat(nor, rx, ry), roughnessMap, metalnessMap: roughnessMap }
    },
  }
}

export const WOOD = makeRealSet('wood')
export const MARBLE = makeRealSet('marble')
export const TILE = makeRealSet('tile')
export const PLASTER = makeRealSet('plaster')
export const FABRIC = makeRealSet('fabric')
export const CONCRETE = makeRealSet('concrete')
export const BRICK = makeRealSet('brick')

// ============================================================================
// Procedural fallbacks — kept for surfaces with no sourced real-photo
// equivalent (grass, rattan weave, carpet) and the exterior ground plane.
// ============================================================================

function rattanTemplate(baseColor: string): THREE.CanvasTexture {
  const key = hashKey(['rattan', baseColor])
  const cached = templates.get(key)
  if (cached) return cached
  const size = 128
  const canvas = makeCanvas(size)
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = baseColor
  ctx.fillRect(0, 0, size, size)
  const dark = lighten(baseColor, -0.18)
  const light = lighten(baseColor, 0.12)
  const step = 10
  for (let i = -size; i < size * 2; i += step) {
    ctx.strokeStyle = dark
    ctx.globalAlpha = 0.25
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(i, 0)
    ctx.lineTo(i + size, size)
    ctx.stroke()
    ctx.strokeStyle = light
    ctx.globalAlpha = 0.2
    ctx.beginPath()
    ctx.moveTo(i + step / 2, 0)
    ctx.lineTo(i + step / 2 - size, size)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  return toTexture(canvas, key)
}

export function rattanTexture(baseColor: string, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  return instance(rattanTemplate(baseColor), repeatX, repeatY)
}

function carpetTemplate(baseColor: string): THREE.CanvasTexture {
  const key = hashKey(['carpet', baseColor])
  const cached = templates.get(key)
  if (cached) return cached
  const size = 128
  const canvas = makeCanvas(size)
  const ctx = canvas.getContext('2d')!
  const rand = mulberry32(61)
  ctx.fillStyle = baseColor
  ctx.fillRect(0, 0, size, size)
  for (let i = 0; i < 3000; i++) {
    ctx.fillStyle = rand() > 0.5 ? lighten(baseColor, 0.05) : lighten(baseColor, -0.05)
    ctx.globalAlpha = 0.08
    ctx.fillRect(rand() * size, rand() * size, 1.2, 1.2)
  }
  ctx.globalAlpha = 1
  return toTexture(canvas, key)
}

export function carpetTexture(baseColor: string, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  return instance(carpetTemplate(baseColor), repeatX, repeatY)
}

function grassTemplate(baseColor: string): THREE.CanvasTexture {
  const key = hashKey(['grass', baseColor])
  const cached = templates.get(key)
  if (cached) return cached
  const size = 256
  const canvas = makeCanvas(size)
  const ctx = canvas.getContext('2d')!
  const rand = mulberry32(31)
  ctx.fillStyle = baseColor
  ctx.fillRect(0, 0, size, size)
  const dark = lighten(baseColor, -0.1)
  const light = lighten(baseColor, 0.1)
  for (let i = 0; i < 3200; i++) {
    const x = rand() * size
    const y = rand() * size
    ctx.strokeStyle = rand() > 0.5 ? dark : light
    ctx.globalAlpha = 0.08 + rand() * 0.1
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + (rand() - 0.5) * 3, y - 3 - rand() * 4)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  return toTexture(canvas, key)
}

export function grassTexture(baseColor: string, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  return instance(grassTemplate(baseColor), repeatX, repeatY)
}

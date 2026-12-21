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

function woodTemplate(baseColor: string, grainColor: string): THREE.CanvasTexture {
  const key = hashKey(['wood', baseColor, grainColor])
  const cached = templates.get(key)
  if (cached) return cached
  const size = 256
  const canvas = makeCanvas(size)
  const ctx = canvas.getContext('2d')!
  const rand = mulberry32(17)
  ctx.fillStyle = baseColor
  ctx.fillRect(0, 0, size, size)
  const plankCount = 4
  for (let p = 0; p < plankCount; p++) {
    const x0 = (p * size) / plankCount
    const w = size / plankCount
    ctx.fillStyle = 'rgba(0,0,0,0.05)'
    ctx.fillRect(x0, 0, 1.5, size)
    for (let i = 0; i < 26; i++) {
      const y = rand() * size
      const amp = 2 + rand() * 6
      const thickness = 0.5 + rand() * 1.4
      ctx.strokeStyle = grainColor
      ctx.globalAlpha = 0.08 + rand() * 0.14
      ctx.lineWidth = thickness
      ctx.beginPath()
      ctx.moveTo(x0, y)
      for (let x = 0; x <= w; x += 8) {
        const yy = y + Math.sin((x + p * 50) * 0.05 + rand() * 2) * amp
        ctx.lineTo(x0 + x, yy)
      }
      ctx.stroke()
    }
  }
  ctx.globalAlpha = 1
  return toTexture(canvas, key)
}

export function woodTexture(baseColor: string, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const grain = lighten(baseColor, -0.18)
  return instance(woodTemplate(baseColor, grain), repeatX, repeatY)
}

function marbleTemplate(baseColor: string, veinColor: string): THREE.CanvasTexture {
  const key = hashKey(['marble', baseColor, veinColor])
  const cached = templates.get(key)
  if (cached) return cached
  const size = 512
  const canvas = makeCanvas(size)
  const ctx = canvas.getContext('2d')!
  const rand = mulberry32(42)
  ctx.fillStyle = baseColor
  ctx.fillRect(0, 0, size, size)
  for (let i = 0; i < 9; i++) {
    const startX = rand() * size
    const startY = rand() * size
    ctx.strokeStyle = veinColor
    ctx.globalAlpha = 0.1 + rand() * 0.22
    ctx.lineWidth = 0.8 + rand() * 2.2
    ctx.beginPath()
    ctx.moveTo(startX, startY)
    let x = startX
    let y = startY
    for (let s = 0; s < 14; s++) {
      x += (rand() - 0.5) * 90
      y += (rand() - 0.5) * 90
      ctx.lineTo(x, y)
    }
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  return toTexture(canvas, key)
}

export function marbleTexture(baseColor: string, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const vein = lighten(baseColor, -0.35)
  return instance(marbleTemplate(baseColor, vein), repeatX, repeatY)
}

function fabricTemplate(baseColor: string): THREE.CanvasTexture {
  const key = hashKey(['fabric', baseColor])
  const cached = templates.get(key)
  if (cached) return cached
  const size = 128
  const canvas = makeCanvas(size)
  const ctx = canvas.getContext('2d')!
  const rand = mulberry32(7)
  ctx.fillStyle = baseColor
  ctx.fillRect(0, 0, size, size)
  const dark = lighten(baseColor, -0.08)
  const light = lighten(baseColor, 0.06)
  for (let y = 0; y < size; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? dark : light
    ctx.globalAlpha = 0.12
    ctx.fillRect(0, y, size, 1.4)
  }
  for (let x = 0; x < size; x += 3) {
    ctx.fillStyle = x % 6 === 0 ? dark : light
    ctx.globalAlpha = 0.08
    ctx.fillRect(x, 0, 1.4, size)
  }
  ctx.globalAlpha = 0.05
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = rand() > 0.5 ? dark : light
    ctx.fillRect(rand() * size, rand() * size, 1, 1)
  }
  ctx.globalAlpha = 1
  return toTexture(canvas, key)
}

export function fabricTexture(baseColor: string, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  return instance(fabricTemplate(baseColor), repeatX, repeatY)
}

function plasterTemplate(baseColor: string): THREE.CanvasTexture {
  const key = hashKey(['plaster', baseColor])
  const cached = templates.get(key)
  if (cached) return cached
  const size = 256
  const canvas = makeCanvas(size)
  const ctx = canvas.getContext('2d')!
  const rand = mulberry32(99)
  ctx.fillStyle = baseColor
  ctx.fillRect(0, 0, size, size)
  const dark = lighten(baseColor, -0.04)
  const light = lighten(baseColor, 0.05)
  for (let i = 0; i < 2600; i++) {
    const x = rand() * size
    const y = rand() * size
    const r = rand() * 1.1
    ctx.fillStyle = rand() > 0.5 ? dark : light
    ctx.globalAlpha = 0.05 + rand() * 0.07
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
  return toTexture(canvas, key)
}

export function plasterTexture(baseColor: string, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  return instance(plasterTemplate(baseColor), repeatX, repeatY)
}

function tileTemplate(baseColor: string, groutColor: string): THREE.CanvasTexture {
  const key = hashKey(['tile', baseColor, groutColor])
  const cached = templates.get(key)
  if (cached) return cached
  const size = 256
  const canvas = makeCanvas(size)
  const ctx = canvas.getContext('2d')!
  const rand = mulberry32(5)
  ctx.fillStyle = groutColor
  ctx.fillRect(0, 0, size, size)
  const cells = 2
  const pad = 5
  const cell = size / cells
  for (let i = 0; i < cells; i++) {
    for (let j = 0; j < cells; j++) {
      const shade = lighten(baseColor, (rand() - 0.5) * 0.04)
      ctx.fillStyle = shade
      ctx.fillRect(i * cell + pad, j * cell + pad, cell - pad * 2, cell - pad * 2)
      ctx.fillStyle = 'rgba(255,255,255,0.08)'
      ctx.fillRect(i * cell + pad, j * cell + pad, cell - pad * 2, 3)
    }
  }
  return toTexture(canvas, key)
}

export function tileTexture(baseColor: string, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const grout = lighten(baseColor, -0.22)
  return instance(tileTemplate(baseColor, grout), repeatX, repeatY)
}

function concreteTemplate(baseColor: string): THREE.CanvasTexture {
  const key = hashKey(['concrete', baseColor])
  const cached = templates.get(key)
  if (cached) return cached
  const size = 256
  const canvas = makeCanvas(size)
  const ctx = canvas.getContext('2d')!
  const rand = mulberry32(23)
  ctx.fillStyle = baseColor
  ctx.fillRect(0, 0, size, size)
  for (let i = 0; i < 1800; i++) {
    const x = rand() * size
    const y = rand() * size
    ctx.fillStyle = rand() > 0.5 ? lighten(baseColor, 0.06) : lighten(baseColor, -0.06)
    ctx.globalAlpha = 0.04 + rand() * 0.05
    ctx.fillRect(x, y, 1 + rand() * 2, 1 + rand() * 2)
  }
  ctx.globalAlpha = 0.15
  ctx.strokeStyle = lighten(baseColor, -0.1)
  for (let i = 0; i < 3; i++) {
    ctx.beginPath()
    ctx.moveTo(rand() * size, 0)
    ctx.lineTo(rand() * size, size)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  return toTexture(canvas, key)
}

export function concreteTexture(baseColor: string, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  return instance(concreteTemplate(baseColor), repeatX, repeatY)
}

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

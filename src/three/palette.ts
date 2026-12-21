export const COLORWAYS: Record<string, string> = {
  charcoal: '#3a3d42',
  slate: '#525a63',
  sand: '#d9c9ab',
  oat: '#e8dfce',
  emerald: '#2f6a55',
  forest: '#24433a',
  blush: '#caa39d',
  terracotta: '#b9684a',
  navy: '#2b3a55',
  denim: '#45597a',
  walnut: '#5b3a29',
  oak: '#9c7a53',
  white: '#f3f1ec',
  cream: '#efe9db',
  black: '#1c1c1f',
  brass: '#b88a44',
  steel: '#9aa3ab',
  glass: '#bcd4e0',
  olive: '#6b7254',
  mustard: '#c99a3a',
}

export function colorOf(name: string | undefined, fallback = '#9aa3ab'): string {
  if (!name) return fallback
  return COLORWAYS[name] ?? name
}

export type FloorTextureType = 'wood' | 'marble' | 'tile' | 'concrete' | 'wood-deck' | 'carpet'

export const FLOOR_MATERIALS: Record<
  string,
  { color: string; roughness: number; metalness: number; texture: FloorTextureType }
> = {
  oak: { color: '#b48a5e', roughness: 0.42, metalness: 0.02, texture: 'wood' },
  marble: { color: '#e9e5de', roughness: 0.12, metalness: 0.04, texture: 'marble' },
  tile: { color: '#cfd3d2', roughness: 0.22, metalness: 0.02, texture: 'tile' },
  concrete: { color: '#a9a9a3', roughness: 0.8, metalness: 0, texture: 'concrete' },
  decking: { color: '#8a6a45', roughness: 0.6, metalness: 0, texture: 'wood-deck' },
  carpet: { color: '#aba097', roughness: 0.95, metalness: 0, texture: 'carpet' },
}

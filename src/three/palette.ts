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

export const FLOOR_MATERIALS: Record<
  string,
  { color: string; roughness: number; metalness: number }
> = {
  oak: { color: '#b48a5e', roughness: 0.55, metalness: 0.02 },
  marble: { color: '#e9e5de', roughness: 0.18, metalness: 0.05 },
  tile: { color: '#cfd3d2', roughness: 0.3, metalness: 0.02 },
  concrete: { color: '#a9a9a3', roughness: 0.85, metalness: 0 },
  decking: { color: '#8a6a45', roughness: 0.7, metalness: 0 },
  carpet: { color: '#aba097', roughness: 0.95, metalness: 0 },
}

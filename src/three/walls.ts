import type { RoomBounds } from '../types'
import type { WallSpec } from '../data/wallTypes'

export const WALL_THICKNESS = 0.12
const DOOR_HEIGHT = 2.05
const DEFAULT_DOOR_WIDTH = 0.9
const WINDOW_SILL = 0.9
const WINDOW_HEADER_GAP = 0.3
const DEFAULT_WINDOW_WIDTH = 1.3

export interface WallSegment {
  position: [number, number, number]
  size: [number, number, number]
  glass?: boolean
  material?: WallSpec['material']
}

export function buildWallSegments(bounds: RoomBounds, ceilingHeight: number, wall: WallSpec): WallSegment[] {
  const isNS = wall.side === 'north' || wall.side === 'south'
  const length = isNS ? bounds.width : bounds.depth
  const centerAlong = isNS ? bounds.x + bounds.width / 2 : bounds.z + bounds.depth / 2
  const fixedCoord = wall.side === 'north' ? bounds.z : wall.side === 'south' ? bounds.z + bounds.depth : wall.side === 'west' ? bounds.x : bounds.x + bounds.width

  const start = centerAlong - length / 2
  const end = centerAlong + length / 2

  const tag = (segs: WallSegment[]): WallSegment[] =>
    wall.material ? segs.map((s) => (s.glass ? s : { ...s, material: wall.material })) : segs

  const toSegment = (segStart: number, segEnd: number, y0: number, y1: number, glass = false): WallSegment | null => {
    const segLen = segEnd - segStart
    const segH = y1 - y0
    if (segLen <= 0.01 || segH <= 0.01) return null
    const segCenter = (segStart + segEnd) / 2
    const y = y0 + segH / 2
    if (isNS) {
      return { position: [segCenter, y, fixedCoord], size: [segLen, segH, WALL_THICKNESS], glass }
    }
    return { position: [fixedCoord, y, segCenter], size: [WALL_THICKNESS, segH, segLen], glass }
  }

  if (wall.glass) {
    const segs: WallSegment[] = []
    const kick = toSegment(start, end, 0, 0.08)
    if (kick) segs.push(kick)
    const pane = toSegment(start, end, 0.08, ceilingHeight - 0.06)
    if (pane) segs.push({ ...pane, glass: true })
    const header = toSegment(start, end, ceilingHeight - 0.06, ceilingHeight)
    if (header) segs.push(header)
    const midPos: [number, number, number] = isNS
      ? [centerAlong, ceilingHeight / 2, fixedCoord]
      : [fixedCoord, ceilingHeight / 2, centerAlong]
    const midSize: [number, number, number] = isNS
      ? [0.04, ceilingHeight, WALL_THICKNESS * 1.2]
      : [WALL_THICKNESS * 1.2, ceilingHeight, 0.04]
    segs.push({ position: midPos, size: midSize })
    return tag(segs)
  }

  if (wall.hasDoor) {
    const dw = wall.doorWidth ?? DEFAULT_DOOR_WIDTH
    const off = wall.doorOffset ?? 0
    const gapStart = centerAlong + off - dw / 2
    const gapEnd = centerAlong + off + dw / 2
    const segs: WallSegment[] = []
    const left = toSegment(start, gapStart, 0, ceilingHeight)
    if (left) segs.push(left)
    const right = toSegment(gapEnd, end, 0, ceilingHeight)
    if (right) segs.push(right)
    const header = toSegment(gapStart, gapEnd, DOOR_HEIGHT, ceilingHeight)
    if (header) segs.push(header)
    return tag(segs)
  }

  if (wall.hasWindow) {
    const ww = wall.windowWidth ?? DEFAULT_WINDOW_WIDTH
    const off = wall.windowOffset ?? 0
    const gapStart = centerAlong + off - ww / 2
    const gapEnd = centerAlong + off + ww / 2
    const segs: WallSegment[] = []
    const left = toSegment(start, gapStart, 0, ceilingHeight)
    if (left) segs.push(left)
    const right = toSegment(gapEnd, end, 0, ceilingHeight)
    if (right) segs.push(right)
    const sill = toSegment(gapStart, gapEnd, 0, WINDOW_SILL)
    if (sill) segs.push(sill)
    const header = toSegment(gapStart, gapEnd, ceilingHeight - WINDOW_HEADER_GAP, ceilingHeight)
    if (header) segs.push(header)
    const pane = toSegment(gapStart, gapEnd, WINDOW_SILL, ceilingHeight - WINDOW_HEADER_GAP)
    if (pane) segs.push({ ...pane, glass: true })
    return tag(segs)
  }

  const full = toSegment(start, end, 0, ceilingHeight)
  return tag(full ? [full] : [])
}

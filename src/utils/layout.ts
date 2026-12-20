import type { CameraPreset, RoomBounds, RoomDef } from '../types'

const SQFT_PER_SQM = 10.7639
const FEET_PER_METER = 3.28084

export function metersToFeetInches(m: number): string {
  const totalInches = m * FEET_PER_METER * 12
  const feet = Math.floor(totalInches / 12)
  const inches = Math.round(totalInches % 12)
  if (inches === 12) return `${feet + 1}'0"`
  return `${feet}'${inches}"`
}

export function dimensionLabel(bounds: RoomBounds): string {
  return `${metersToFeetInches(bounds.width)} × ${metersToFeetInches(bounds.depth)}`
}

export function areaSqft(bounds: RoomBounds): number {
  return Math.round(bounds.width * bounds.depth * SQFT_PER_SQM)
}

export function roomCenter(bounds: RoomBounds): [number, number] {
  return [bounds.x + bounds.width / 2, bounds.z + bounds.depth / 2]
}

/**
 * Builds a 3/4 camera preset for a room: the camera stands inside one corner
 * of the room's own footprint and looks toward the opposite corner, so both
 * points — and the sightline between them — always stay within this room's
 * own bounds, regardless of what's beyond its walls.
 */
export function roomCamera(bounds: RoomBounds, ceilingHeight: number, facing: 'south' | 'north' | 'east' | 'west' = 'south'): CameraPreset {
  const [cx, cz] = roomCenter(bounds)
  const halfW = bounds.width / 2
  const halfD = bounds.depth / 2
  const eyeHeight = Math.min(ceilingHeight * 0.6, 1.85)

  // Fraction of each half-extent to travel toward a corner (dominant axis vs. secondary).
  const cornerFraction: Record<string, [number, number]> = {
    south: [0.4, 0.72],
    north: [0.4, -0.72],
    east: [0.72, 0.4],
    west: [-0.72, 0.4],
  }
  const [fx, fz] = cornerFraction[facing]
  const offX = fx * halfW
  const offZ = fz * halfD

  return {
    position: [cx + offX, eyeHeight, cz + offZ],
    target: [cx - offX, ceilingHeight * 0.3, cz - offZ],
  }
}

export interface RoomInput extends Omit<RoomDef, 'cameraPreset' | 'dimensionLabel' | 'areaSqft'> {
  cameraFacing?: 'south' | 'north' | 'east' | 'west'
}

/** Fills in computed fields (dimensions, area, camera preset) so apartment data stays declarative. */
export function makeRoom(input: RoomInput): RoomDef {
  const { cameraFacing, ...rest } = input
  return {
    ...rest,
    dimensionLabel: dimensionLabel(rest.bounds),
    areaSqft: areaSqft(rest.bounds),
    cameraPreset: roomCamera(rest.bounds, rest.ceilingHeight, cameraFacing ?? 'south'),
  }
}

/** Overall footprint of an apartment from its room bounds, for dollhouse/floor-plan cameras. */
export function apartmentFootprint(rooms: RoomDef[]) {
  const minX = Math.min(...rooms.map((r) => r.bounds.x))
  const minZ = Math.min(...rooms.map((r) => r.bounds.z))
  const maxX = Math.max(...rooms.map((r) => r.bounds.x + r.bounds.width))
  const maxZ = Math.max(...rooms.map((r) => r.bounds.z + r.bounds.depth))
  return { minX, minZ, maxX, maxZ, width: maxX - minX, depth: maxZ - minZ }
}

export function dollhouseCamera(rooms: RoomDef[]): CameraPreset {
  const fp = apartmentFootprint(rooms)
  const cx = (fp.minX + fp.maxX) / 2
  const cz = (fp.minZ + fp.maxZ) / 2
  const diagonal = Math.hypot(fp.width, fp.depth)
  return {
    position: [cx + diagonal * 0.62, diagonal * 0.68, cz + diagonal * 0.75],
    target: [cx, 0, cz],
  }
}

export function floorplanCamera(rooms: RoomDef[]): CameraPreset {
  const fp = apartmentFootprint(rooms)
  const cx = (fp.minX + fp.maxX) / 2
  const cz = (fp.minZ + fp.maxZ) / 2
  const diagonal = Math.hypot(fp.width, fp.depth)
  return {
    position: [cx, diagonal * 1.15, cz + 0.001],
    target: [cx, 0, cz],
  }
}

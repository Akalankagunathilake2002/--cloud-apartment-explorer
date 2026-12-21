import type { WallSpec } from '../data/wallTypes'

export type RoomType =
  | 'living'
  | 'bedroom'
  | 'kitchen'
  | 'bathroom'
  | 'balcony'
  | 'dining'
  | 'hallway'
  | 'office'

export type HotspotCategory = 'dimension' | 'furniture' | 'material' | 'feature'

export interface Vec2 {
  x: number
  z: number
}

/** Axis-aligned room footprint in meters, apartment-local grid. */
export interface RoomBounds {
  x: number
  z: number
  width: number
  depth: number
}

export interface CameraPreset {
  position: [number, number, number]
  target: [number, number, number]
}

export interface Hotspot {
  id: string
  /** absolute apartment-grid position (same space as RoomBounds), in meters */
  position: [number, number, number]
  category: HotspotCategory
  title: string
  description: string
  meta?: string
}

export type FurnitureKind =
  | 'sofa'
  | 'armchair'
  | 'coffeeTable'
  | 'tvUnit'
  | 'rug'
  | 'bedDouble'
  | 'bedSingle'
  | 'nightstand'
  | 'wardrobe'
  | 'deskChair'
  | 'desk'
  | 'kitchenCounter'
  | 'kitchenIsland'
  | 'barStool'
  | 'fridge'
  | 'diningTable'
  | 'diningChair'
  | 'vanity'
  | 'bathtub'
  | 'shower'
  | 'toilet'
  | 'balconyRail'
  | 'balconyChairSet'
  | 'planter'
  | 'bookshelf'
  | 'pendantLight'

export interface FurniturePlacement {
  kind: FurnitureKind
  /** absolute apartment-grid position (same space as RoomBounds), in meters */
  position: [number, number, number]
  rotationY?: number
  scale?: number
  colorway?: string
}

export interface RoomDef {
  id: string
  name: string
  type: RoomType
  bounds: RoomBounds
  floorMaterial: 'oak' | 'marble' | 'tile' | 'concrete' | 'decking' | 'carpet'
  wallColor: string
  ceilingHeight: number
  walls: WallSpec[]
  furniture: FurniturePlacement[]
  hotspots: Hotspot[]
  cameraPreset: CameraPreset
  dimensionLabel: string
  areaSqft: number
}

export interface Amenity {
  id: string
  label: string
  icon: string
}

export interface Apartment {
  id: string
  slug: string
  name: string
  building: string
  location: string
  price: number
  priceUnit: 'month' | 'total'
  currency: string
  areaSqft: number
  bedrooms: number
  bathrooms: number
  floorLevel: number
  yearBuilt: number
  rating: number
  description: string
  heroGradient: [string, string]
  heroImage: string
  accentColor: string
  amenities: Amenity[]
  rooms: RoomDef[]
  dollhouseCamera: CameraPreset
  floorplanCamera: CameraPreset
}

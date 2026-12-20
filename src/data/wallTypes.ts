export type WallSide = 'north' | 'south' | 'east' | 'west'

export interface WallSpec {
  side: WallSide
  /** Render as a glass panel (balcony doors / floor-to-ceiling windows) instead of a solid wall. */
  glass?: boolean
  hasDoor?: boolean
  doorWidth?: number
  doorOffset?: number
  hasWindow?: boolean
  windowWidth?: number
  windowOffset?: number
}

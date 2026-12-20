import { create } from 'zustand'
import type { CameraPreset } from '../types'

export type ViewMode = 'room' | 'dollhouse' | 'floorplan'
export type PanelTab = 'overview' | 'amenities' | 'floorplan' | 'materials'
export type Lighting = 'day' | 'evening'

interface ActiveHotspot {
  roomId: string
  hotspotId: string
}

interface AppState {
  activeRoomId: string | null
  viewMode: ViewMode
  activeHotspot: ActiveHotspot | null
  lighting: Lighting
  panelTab: PanelTab
  mobilePanelOpen: boolean
  cameraTarget: CameraPreset | null
  cameraNonce: number

  goToRoom: (roomId: string, preset: CameraPreset) => void
  goToView: (mode: ViewMode, preset: CameraPreset) => void
  setActiveHotspot: (v: ActiveHotspot | null) => void
  toggleLighting: () => void
  setPanelTab: (t: PanelTab) => void
  setMobilePanelOpen: (b: boolean) => void
  resetForApartment: (firstRoomId: string, preset: CameraPreset) => void
}

export const useAppStore = create<AppState>((set) => ({
  activeRoomId: null,
  viewMode: 'room',
  activeHotspot: null,
  lighting: 'day',
  panelTab: 'overview',
  mobilePanelOpen: false,
  cameraTarget: null,
  cameraNonce: 0,

  goToRoom: (roomId, preset) =>
    set((s) => ({
      activeRoomId: roomId,
      viewMode: 'room',
      activeHotspot: null,
      cameraTarget: preset,
      cameraNonce: s.cameraNonce + 1,
    })),

  goToView: (mode, preset) =>
    set((s) => ({
      viewMode: mode,
      activeRoomId: mode === 'room' ? s.activeRoomId : null,
      activeHotspot: null,
      cameraTarget: preset,
      cameraNonce: s.cameraNonce + 1,
    })),

  setActiveHotspot: (v) => set({ activeHotspot: v }),
  toggleLighting: () => set((s) => ({ lighting: s.lighting === 'day' ? 'evening' : 'day' })),
  setPanelTab: (t) => set({ panelTab: t, mobilePanelOpen: true }),
  setMobilePanelOpen: (b) => set({ mobilePanelOpen: b }),

  resetForApartment: (firstRoomId, preset) =>
    set((s) => ({
      activeRoomId: firstRoomId,
      viewMode: 'room',
      activeHotspot: null,
      panelTab: 'overview',
      mobilePanelOpen: false,
      lighting: 'day',
      cameraTarget: preset,
      cameraNonce: s.cameraNonce + 1,
    })),
}))

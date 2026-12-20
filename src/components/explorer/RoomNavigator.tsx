import { House, LayoutGrid } from 'lucide-react'
import type { Apartment } from '../../types'
import { useAppStore } from '../../store/useAppStore'
import { ROOM_ICON } from './icons'

export function RoomNavigator({ apartment }: { apartment: Apartment }) {
  const activeRoomId = useAppStore((s) => s.activeRoomId)
  const viewMode = useAppStore((s) => s.viewMode)
  const goToRoom = useAppStore((s) => s.goToRoom)
  const goToView = useAppStore((s) => s.goToView)

  const navRooms = apartment.rooms.filter((r) => r.type !== 'hallway')

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-3">
      <div className="pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-2xl border border-white/10 bg-[#13151a]/85 p-1.5 backdrop-blur-md">
        {navRooms.map((room) => {
          const Icon = ROOM_ICON[room.type]
          const active = viewMode === 'room' && activeRoomId === room.id
          return (
            <button
              key={room.id}
              onClick={() => goToRoom(room.id, room.cameraPreset)}
              className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                active ? 'bg-teal-400 text-[#0b0c10]' : 'text-white/60 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon size={14} />
              {room.name}
            </button>
          )
        })}

        <div className="mx-1 h-6 w-px shrink-0 bg-white/10" />

        <button
          onClick={() => goToView('dollhouse', apartment.dollhouseCamera)}
          className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
            viewMode === 'dollhouse' ? 'bg-teal-400 text-[#0b0c10]' : 'text-white/60 hover:bg-white/10 hover:text-white'
          }`}
        >
          <House size={14} />
          Dollhouse
        </button>
        <button
          onClick={() => goToView('floorplan', apartment.floorplanCamera)}
          className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
            viewMode === 'floorplan' ? 'bg-teal-400 text-[#0b0c10]' : 'text-white/60 hover:bg-white/10 hover:text-white'
          }`}
        >
          <LayoutGrid size={14} />
          Floor Plan
        </button>
      </div>
    </div>
  )
}

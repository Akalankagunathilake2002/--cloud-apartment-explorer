import type { Apartment } from '../types'
import { apartmentFootprint } from '../utils/layout'

const ROOM_FILL: Record<string, string> = {
  living: '#2dd4bf',
  dining: '#38bdf8',
  kitchen: '#fb923c',
  bedroom: '#a78bfa',
  bathroom: '#60a5fa',
  balcony: '#34d399',
  hallway: '#64748b',
  office: '#f472b6',
}

interface FloorplanSVGProps {
  apartment: Apartment
  size?: 'sm' | 'lg'
  activeRoomId?: string | null
  onSelectRoom?: (roomId: string) => void
  className?: string
}

export function FloorplanSVG({ apartment, size = 'sm', activeRoomId, onSelectRoom, className }: FloorplanSVGProps) {
  const fp = apartmentFootprint(apartment.rooms)
  const pad = fp.width * 0.06
  const vbX = fp.minX - pad
  const vbY = fp.minZ - pad
  const vbW = fp.width + pad * 2
  const vbH = fp.depth + pad * 2
  const showLabels = size === 'lg'
  const strokeW = size === 'lg' ? vbW * 0.004 : vbW * 0.012

  return (
    <svg
      viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
      className={className}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={`${apartment.name} floor plan`}
    >
      <rect x={vbX} y={vbY} width={vbW} height={vbH} fill="none" />
      {apartment.rooms.map((room) => {
        const isActive = room.id === activeRoomId
        const fill = ROOM_FILL[room.type] ?? '#94a3b8'
        return (
          <g
            key={room.id}
            onClick={onSelectRoom ? () => onSelectRoom(room.id) : undefined}
            style={{ cursor: onSelectRoom ? 'pointer' : 'default' }}
          >
            <rect
              x={room.bounds.x + strokeW}
              y={room.bounds.z + strokeW}
              width={Math.max(room.bounds.width - strokeW * 2, 0.01)}
              height={Math.max(room.bounds.depth - strokeW * 2, 0.01)}
              fill={fill}
              fillOpacity={isActive ? 0.55 : 0.22}
              stroke={isActive ? fill : '#1f2430'}
              strokeWidth={isActive ? strokeW * 1.6 : strokeW}
              rx={vbW * 0.004}
            />
            {showLabels && room.bounds.width > fp.width * 0.14 && room.bounds.depth > fp.depth * 0.12 && (
              <text
                x={room.bounds.x + room.bounds.width / 2}
                y={room.bounds.z + room.bounds.depth / 2}
                fontSize={Math.min(room.bounds.width * 0.11, room.bounds.depth * 0.15)}
                fill="#1f2430"
                textAnchor="middle"
                dominantBaseline="middle"
                style={{ pointerEvents: 'none', fontWeight: 600 }}
              >
                {room.name}
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}

import { useMemo } from 'react'
import type { RoomDef } from '../types'
import { FLOOR_MATERIALS } from './palette'
import { buildWallSegments } from './walls'
import { FurniturePiece } from './Furniture'
import { HotspotMarker } from './Hotspot'
import { useAppStore } from '../store/useAppStore'

function WallMesh({
  position,
  size,
  glass,
  color,
}: {
  position: [number, number, number]
  size: [number, number, number]
  glass?: boolean
  color: string
}) {
  if (glass) {
    return (
      <mesh position={position} receiveShadow>
        <boxGeometry args={size} />
        <meshPhysicalMaterial
          color="#cfe3ec"
          transparent
          opacity={0.22}
          roughness={0.05}
          metalness={0}
          transmission={0.55}
          side={2}
        />
      </mesh>
    )
  }
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.92} metalness={0} />
    </mesh>
  )
}

export function Room({ room }: { room: RoomDef }) {
  const activeRoomId = useAppStore((s) => s.activeRoomId)
  const isActive = activeRoomId === room.id
  const floorMat = FLOOR_MATERIALS[room.floorMaterial]

  const cx = room.bounds.x + room.bounds.width / 2
  const cz = room.bounds.z + room.bounds.depth / 2

  const wallSegments = useMemo(
    () => room.walls.flatMap((w) => buildWallSegments(room.bounds, room.ceilingHeight, w)),
    [room.walls, room.bounds, room.ceilingHeight],
  )

  return (
    <group>
      <mesh position={[cx, -0.005, cz]} receiveShadow>
        <boxGeometry args={[room.bounds.width, 0.01, room.bounds.depth]} />
        <meshStandardMaterial color={floorMat.color} roughness={floorMat.roughness} metalness={floorMat.metalness} />
      </mesh>

      {isActive && (
        <mesh position={[cx, 0.006, cz]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[Math.min(room.bounds.width, room.bounds.depth) * 0.42, Math.min(room.bounds.width, room.bounds.depth) * 0.46, 48]} />
          <meshBasicMaterial color="#5eead4" transparent opacity={0.55} />
        </mesh>
      )}

      {wallSegments.map((seg, i) => (
        <WallMesh key={i} position={seg.position} size={seg.size} glass={seg.glass} color={room.wallColor} />
      ))}

      {room.furniture.map((f, i) => (
        <FurniturePiece key={i} placement={f} />
      ))}

      {room.hotspots.map((h) => (
        <HotspotMarker key={h.id} roomId={room.id} hotspot={h} />
      ))}
    </group>
  )
}

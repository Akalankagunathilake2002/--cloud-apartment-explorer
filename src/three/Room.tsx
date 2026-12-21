import { useMemo } from 'react'
import * as THREE from 'three'
import type { RoomDef } from '../types'
import { FLOOR_MATERIALS } from './palette'
import { buildWallSegments } from './walls'
import { FurniturePiece } from './Furniture'
import { HotspotMarker } from './Hotspot'
import { useAppStore } from '../store/useAppStore'
import { plasterTexture, woodTexture, marbleTexture, tileTexture, concreteTexture, carpetTexture } from './textures'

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
  const plasterMap = useMemo(
    () => plasterTexture(color, Math.max(1, size[0] / 1.6), Math.max(1, size[1] / 1.6)),
    [color, size],
  )

  if (glass) {
    return (
      <mesh position={position} receiveShadow>
        <boxGeometry args={size} />
        <meshPhysicalMaterial
          color="#eef6fa"
          transparent
          opacity={0.18}
          roughness={0.02}
          metalness={0}
          transmission={0.94}
          ior={1.52}
          thickness={0.05}
          clearcoat={1}
          clearcoatRoughness={0.03}
          envMapIntensity={1.3}
          side={THREE.DoubleSide}
        />
      </mesh>
    )
  }
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial map={plasterMap} color="#ffffff" roughness={0.88} metalness={0} />
    </mesh>
  )
}

const FLOOR_TEXTURE_FN: Record<string, (color: string, rx: number, ry: number) => THREE.Texture> = {
  wood: woodTexture,
  'wood-deck': (c, rx, ry) => woodTexture(c, rx * 1.4, ry * 1.4),
  marble: marbleTexture,
  tile: tileTexture,
  concrete: concreteTexture,
  carpet: carpetTexture,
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

  const floorTexture = useMemo(() => {
    const fn = FLOOR_TEXTURE_FN[floorMat.texture] ?? woodTexture
    return fn(floorMat.color, Math.max(1, room.bounds.width / 1.4), Math.max(1, room.bounds.depth / 1.4))
  }, [floorMat, room.bounds.width, room.bounds.depth])

  return (
    <group>
      <mesh position={[cx, -0.005, cz]} receiveShadow>
        <boxGeometry args={[room.bounds.width, 0.01, room.bounds.depth]} />
        <meshStandardMaterial
          map={floorTexture}
          color="#ffffff"
          roughness={floorMat.roughness}
          metalness={floorMat.metalness}
          envMapIntensity={0.6}
        />
      </mesh>

      {/* skirting board */}
      {room.walls
        .filter((w) => !w.glass)
        .map((w, i) => {
          const isNS = w.side === 'north' || w.side === 'south'
          const z = w.side === 'north' ? room.bounds.z : w.side === 'south' ? room.bounds.z + room.bounds.depth : cz
          const x = w.side === 'west' ? room.bounds.x : w.side === 'east' ? room.bounds.x + room.bounds.width : cx
          const size: [number, number, number] = isNS
            ? [room.bounds.width, 0.09, 0.02]
            : [0.02, 0.09, room.bounds.depth]
          return (
            <mesh key={i} position={[x, 0.045, z]} castShadow={false} receiveShadow={false}>
              <boxGeometry args={size} />
              <meshStandardMaterial color="#f5f3ee" roughness={0.3} metalness={0.02} />
            </mesh>
          )
        })}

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

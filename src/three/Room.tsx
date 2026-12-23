import { useMemo } from 'react'
import * as THREE from 'three'
import type { RoomDef } from '../types'
import { FLOOR_MATERIALS } from './palette'
import { buildWallSegments } from './walls'
import { FurniturePiece } from './Furniture'
import { HotspotMarker } from './Hotspot'
import { useAppStore } from '../store/useAppStore'
import { PLASTER, BRICK, WOOD, MARBLE, TILE, CONCRETE, FABRIC, carpetTexture, type PbrMaps } from './textures'
import type { WallSpec } from '../data/wallTypes'

function WallMesh({
  position,
  size,
  glass,
  color,
  material,
}: {
  position: [number, number, number]
  size: [number, number, number]
  glass?: boolean
  color: string
  material?: WallSpec['material']
}) {
  const isBrick = material === 'brick'
  const wallMaps = useMemo(() => {
    const rx = Math.max(1, size[0] / (isBrick ? 1.0 : 1.6))
    const ry = Math.max(1, size[1] / (isBrick ? 1.0 : 1.6))
    return isBrick ? BRICK.withColor(rx, ry) : PLASTER.withColor(rx, ry)
  }, [size, isBrick])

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
      <meshStandardMaterial
        map={wallMaps.map}
        normalMap={wallMaps.normalMap}
        roughnessMap={wallMaps.roughnessMap}
        color={isBrick ? '#ffffff' : color}
        roughness={1}
        metalness={0.05}
      />
    </mesh>
  )
}

function floorMapsFor(textureType: string, color: string, rx: number, ry: number): Required<PbrMaps> {
  switch (textureType) {
    case 'wood':
      return WOOD.withColor(rx, ry)
    case 'wood-deck':
      return WOOD.withColor(rx * 1.4, ry * 1.4)
    case 'marble':
      return MARBLE.withColor(rx, ry)
    case 'tile':
      return TILE.withColor(rx, ry)
    case 'concrete':
      return CONCRETE.withColor(rx, ry)
    case 'carpet': {
      const fabric = FABRIC.surfaceOnly(rx, ry)
      return { map: carpetTexture(color, rx, ry), normalMap: fabric.normalMap, roughnessMap: fabric.roughnessMap, metalnessMap: fabric.metalnessMap }
    }
    default:
      return WOOD.withColor(rx, ry)
  }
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

  const floorMaps = useMemo(
    () =>
      floorMapsFor(
        floorMat.texture,
        floorMat.color,
        Math.max(1, room.bounds.width / 1.4),
        Math.max(1, room.bounds.depth / 1.4),
      ),
    [floorMat, room.bounds.width, room.bounds.depth],
  )

  return (
    <group>
      <mesh position={[cx, -0.005, cz]} receiveShadow>
        <boxGeometry args={[room.bounds.width, 0.01, room.bounds.depth]} />
        <meshStandardMaterial
          map={floorMaps.map}
          normalMap={floorMaps.normalMap}
          roughnessMap={floorMaps.roughnessMap}
          metalnessMap={floorMaps.metalnessMap}
          color="#ffffff"
          roughness={1}
          metalness={0.15}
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
        <WallMesh
          key={i}
          position={seg.position}
          size={seg.size}
          glass={seg.glass}
          color={room.wallColor}
          material={seg.material}
        />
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

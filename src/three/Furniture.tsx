import { useMemo, type ReactNode } from 'react'
import type { FurniturePlacement } from '../types'
import { colorOf } from './palette'

function Box({
  size,
  position,
  color,
  roughness = 0.6,
  metalness = 0.05,
  castShadow = true,
  receiveShadow = true,
  transparent = false,
  opacity = 1,
  emissive,
  emissiveIntensity = 0.4,
}: {
  size: [number, number, number]
  position?: [number, number, number]
  color: string
  roughness?: number
  metalness?: number
  castShadow?: boolean
  receiveShadow?: boolean
  transparent?: boolean
  opacity?: number
  emissive?: string
  emissiveIntensity?: number
}) {
  return (
    <mesh position={position} castShadow={castShadow} receiveShadow={receiveShadow}>
      <boxGeometry args={size} />
      <meshStandardMaterial
        color={color}
        roughness={roughness}
        metalness={metalness}
        transparent={transparent}
        opacity={opacity}
        emissive={emissive}
        emissiveIntensity={emissive ? emissiveIntensity : 0}
      />
    </mesh>
  )
}

function Cyl({
  radiusTop,
  radiusBottom,
  height,
  position,
  color,
  roughness = 0.5,
  metalness = 0.1,
  radialSegments = 16,
  castShadow = true,
}: {
  radiusTop: number
  radiusBottom?: number
  height: number
  position?: [number, number, number]
  color: string
  roughness?: number
  metalness?: number
  radialSegments?: number
  castShadow?: boolean
}) {
  return (
    <mesh position={position} castShadow={castShadow} receiveShadow>
      <cylinderGeometry args={[radiusTop, radiusBottom ?? radiusTop, height, radialSegments]} />
      <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} />
    </mesh>
  )
}

function Legs({ w, d, h, y, color }: { w: number; d: number; h: number; y: number; color: string }) {
  const offsets: [number, number][] = [
    [w / 2 - 0.04, d / 2 - 0.04],
    [-(w / 2 - 0.04), d / 2 - 0.04],
    [w / 2 - 0.04, -(d / 2 - 0.04)],
    [-(w / 2 - 0.04), -(d / 2 - 0.04)],
  ]
  return (
    <>
      {offsets.map(([ox, oz], i) => (
        <Cyl key={i} radiusTop={0.025} height={h} position={[ox, y, oz]} color={color} metalness={0.6} roughness={0.4} />
      ))}
    </>
  )
}

function Sofa({ color }: { color: string }) {
  const frame = '#2a2b2f'
  return (
    <group>
      <Box size={[2.0, 0.08, 0.9]} position={[0, 0.08, 0]} color={frame} />
      <Box size={[1.9, 0.34, 0.8]} position={[0, 0.3, 0.02]} color={color} roughness={0.85} />
      <Box size={[1.9, 0.5, 0.16]} position={[0, 0.5, -0.37]} color={color} roughness={0.85} />
      <Box size={[0.18, 0.4, 0.86]} position={[-0.95, 0.42, 0]} color={color} roughness={0.85} />
      <Box size={[0.18, 0.4, 0.86]} position={[0.95, 0.42, 0]} color={color} roughness={0.85} />
      <Box size={[0.5, 0.14, 0.45]} position={[-0.35, 0.56, 0.1]} color={color} roughness={0.9} />
      <Box size={[0.5, 0.14, 0.45]} position={[0.35, 0.56, 0.1]} color={color} roughness={0.9} />
    </group>
  )
}

function Armchair({ color }: { color: string }) {
  const frame = '#2a2b2f'
  return (
    <group>
      <Box size={[0.75, 0.08, 0.78]} position={[0, 0.08, 0]} color={frame} />
      <Box size={[0.68, 0.32, 0.68]} position={[0, 0.3, 0.02]} color={color} roughness={0.85} />
      <Box size={[0.68, 0.5, 0.14]} position={[0, 0.5, -0.32]} color={color} roughness={0.85} />
      <Box size={[0.14, 0.38, 0.74]} position={[-0.38, 0.42, 0]} color={color} roughness={0.85} />
      <Box size={[0.14, 0.38, 0.74]} position={[0.38, 0.42, 0]} color={color} roughness={0.85} />
    </group>
  )
}

function CoffeeTable({ color }: { color: string }) {
  return (
    <group>
      <Box size={[1.1, 0.04, 0.6]} position={[0, 0.42, 0]} color={color} metalness={0.05} roughness={0.2} transparent opacity={0.85} />
      <Legs w={1.0} d={0.5} h={0.4} y={0.2} color="#caa75c" />
    </group>
  )
}

function TvUnit({ color }: { color: string }) {
  return (
    <group>
      <Box size={[1.6, 0.42, 0.4]} position={[0, 0.21, 0]} color={color} />
      <Box size={[1.3, 0.75, 0.05]} position={[0, 1.0, -0.35]} color="#0c0d10" roughness={0.2} metalness={0.3} emissive="#1a2a3a" emissiveIntensity={0.5} />
    </group>
  )
}

function Rug({ color }: { color: string }) {
  return <Box size={[2.6, 0.02, 1.9]} position={[0, 0.011, 0]} color={color} roughness={0.95} castShadow={false} />
}

function Bed({ color, single }: { color: string; single: boolean }) {
  const w = single ? 1.0 : 1.7
  return (
    <group>
      <Box size={[w, 0.3, 2.05]} position={[0, 0.15, 0]} color="#efece6" roughness={0.6} />
      <Box size={[w - 0.08, 0.18, 2.0]} position={[0, 0.39, 0]} color={color} roughness={0.9} />
      <Box size={[w + 0.06, 0.65, 0.1]} position={[0, 0.5, -1.0]} color="#3a3027" roughness={0.6} />
      <Box size={[w * 0.42, 0.12, 0.42]} position={[-w / 4, 0.52, -0.75]} color="#ffffff" roughness={0.95} />
      <Box size={[w * 0.42, 0.12, 0.42]} position={[w / 4, 0.52, -0.75]} color="#ffffff" roughness={0.95} />
      <Box size={[w - 0.1, 0.08, 0.7]} position={[0, 0.48, 0.55]} color={color} roughness={0.9} />
    </group>
  )
}

function Nightstand({ color }: { color: string }) {
  return (
    <group>
      <Box size={[0.42, 0.5, 0.38]} position={[0, 0.25, 0]} color={color} />
      <Cyl radiusTop={0.03} height={0.3} position={[0, 0.65, 0]} color="#cfcfcf" />
      <mesh position={[0, 0.84, 0]} castShadow>
        <coneGeometry args={[0.13, 0.22, 12]} />
        <meshStandardMaterial color="#f1e6c8" emissive="#f1d98a" emissiveIntensity={0.3} roughness={0.6} />
      </mesh>
    </group>
  )
}

function Wardrobe({ color }: { color: string }) {
  return (
    <group>
      <Box size={[1.2, 2.0, 0.6]} position={[0, 1.0, 0]} color={color} />
      <Box size={[0.02, 1.8, 0.02]} position={[0, 1.0, 0.31]} color="#1c1c1f" castShadow={false} />
      <Cyl radiusTop={0.015} height={0.08} position={[-0.08, 1.0, 0.31]} color="#d9b36c" />
      <Cyl radiusTop={0.015} height={0.08} position={[0.08, 1.0, 0.31]} color="#d9b36c" />
    </group>
  )
}

function Desk({ color }: { color: string }) {
  return (
    <group>
      <Box size={[1.3, 0.05, 0.65]} position={[0, 0.74, 0]} color={color} roughness={0.3} />
      <Legs w={1.2} d={0.55} h={0.74} y={0.37} color="#2a2b2f" />
    </group>
  )
}

function DeskChair({ color }: { color: string }) {
  return (
    <group>
      <Box size={[0.42, 0.06, 0.42]} position={[0, 0.46, 0]} color={color} />
      <Box size={[0.42, 0.5, 0.06]} position={[0, 0.72, -0.19]} color={color} />
      <Cyl radiusTop={0.03} height={0.44} position={[0, 0.24, 0]} color="#3a3b3f" metalness={0.7} roughness={0.3} />
      <Cyl radiusTop={0.18} radiusBottom={0.18} height={0.03} position={[0, 0.015, 0]} color="#2a2b2f" metalness={0.6} />
    </group>
  )
}

function KitchenCounter({ color }: { color: string }) {
  return (
    <group>
      <Box size={[2.6, 0.85, 0.6]} position={[0, 0.425, 0]} color={color} />
      <Box size={[2.7, 0.06, 0.66]} position={[0, 0.88, 0]} color="#f2f0ec" roughness={0.15} />
      <Box size={[0.5, 0.02, 0.35]} position={[-0.7, 0.9, 0]} color="#8d9296" metalness={0.6} roughness={0.3} />
      {[0, 1, 2].map((i) => (
        <Cyl key={i} radiusTop={0.07} height={0.015} position={[0.4 + i * 0.22, 0.9, -0.05]} color="#1c1c1f" />
      ))}
    </group>
  )
}

function KitchenIsland({ color }: { color: string }) {
  return (
    <group>
      <Box size={[1.5, 0.85, 0.85]} position={[0, 0.425, 0]} color={color} />
      <Box size={[1.62, 0.06, 0.97]} position={[0, 0.88, 0]} color="#302d2a" roughness={0.15} metalness={0.1} />
    </group>
  )
}

function BarStool({ color }: { color: string }) {
  return (
    <group>
      <Cyl radiusTop={0.18} height={0.04} position={[0, 0.72, 0]} color={color} />
      <Cyl radiusTop={0.03} height={0.68} position={[0, 0.38, 0]} color="#3a3b3f" metalness={0.7} roughness={0.3} />
      <Cyl radiusTop={0.19} radiusBottom={0.19} height={0.03} position={[0, 0.03, 0]} color="#2a2b2f" metalness={0.6} />
    </group>
  )
}

function Fridge({ color }: { color: string }) {
  return (
    <group>
      <Box size={[0.75, 1.75, 0.68]} position={[0, 0.875, 0]} color={color} metalness={0.4} roughness={0.35} />
      <Box size={[0.76, 0.015, 0.1]} position={[0, 1.15, 0.3]} color="#1c1c1f" castShadow={false} />
    </group>
  )
}

function DiningTable({ color }: { color: string }) {
  return (
    <group>
      <Cyl radiusTop={0.7} height={0.05} position={[0, 0.75, 0]} color={color} roughness={0.25} radialSegments={28} />
      <Cyl radiusTop={0.08} height={0.7} position={[0, 0.37, 0]} color="#2a2b2f" metalness={0.5} />
      <Cyl radiusTop={0.4} height={0.04} position={[0, 0.03, 0]} color="#2a2b2f" metalness={0.5} radialSegments={28} />
    </group>
  )
}

function DiningChair({ color }: { color: string }) {
  return (
    <group>
      <Box size={[0.42, 0.05, 0.42]} position={[0, 0.46, 0]} color={color} />
      <Box size={[0.4, 0.5, 0.05]} position={[0, 0.72, -0.19]} color={color} />
      <Legs w={0.38} d={0.38} h={0.46} y={0.23} color="#5b3a29" />
    </group>
  )
}

function Vanity({ color }: { color: string }) {
  return (
    <group>
      <Box size={[0.9, 0.78, 0.5]} position={[0, 0.39, 0]} color={color} />
      <Box size={[0.95, 0.04, 0.55]} position={[0, 0.8, 0]} color="#e9e5de" roughness={0.15} />
      <Cyl radiusTop={0.16} height={0.1} position={[0, 0.84, 0.05]} color="#f3f1ec" roughness={0.2} />
      <Box size={[0.6, 0.7, 0.03]} position={[0, 1.4, -0.24]} color="#bcd4e0" transparent opacity={0.5} metalness={0.4} roughness={0.05} />
    </group>
  )
}

function Bathtub() {
  return (
    <group>
      <Box size={[1.7, 0.5, 0.75]} position={[0, 0.25, 0]} color="#f3f1ec" roughness={0.2} />
      <Box size={[1.5, 0.3, 0.55]} position={[0, 0.38, 0]} color="#bcd4e0" transparent opacity={0.6} roughness={0.1} />
    </group>
  )
}

function Shower() {
  return (
    <group>
      <Box size={[0.9, 0.03, 0.9]} position={[0, 0.015, 0]} color="#8f8a82" roughness={0.4} />
      <Box size={[0.9, 2.0, 0.03]} position={[0, 1.0, -0.43]} color="#bcd4e0" transparent opacity={0.3} roughness={0.05} metalness={0.2} />
      <Box size={[0.03, 2.0, 0.9]} position={[-0.43, 1.0, 0]} color="#bcd4e0" transparent opacity={0.3} roughness={0.05} metalness={0.2} />
      <Cyl radiusTop={0.05} height={0.05} position={[0, 2.05, -0.3]} color="#9aa3ab" metalness={0.7} roughness={0.2} />
    </group>
  )
}

function Toilet() {
  return (
    <group>
      <Box size={[0.4, 0.4, 0.2]} position={[0, 0.5, -0.25]} color="#f3f1ec" roughness={0.2} />
      <Cyl radiusTop={0.24} height={0.42} position={[0, 0.21, 0]} color="#f3f1ec" roughness={0.2} />
      <mesh position={[0, 0.43, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.2, 0.035, 10, 24]} />
        <meshStandardMaterial color="#ffffff" roughness={0.3} />
      </mesh>
    </group>
  )
}

function BalconyRail({ length }: { length: number }) {
  const count = Math.max(3, Math.round(length / 0.22))
  const posts = useMemo(
    () => Array.from({ length: count }, (_, i) => -length / 2 + (i / (count - 1)) * length),
    [count, length],
  )
  return (
    <group>
      <Box size={[length, 0.03, 0.03]} position={[0, 0.9, 0]} color="#3a3b3f" metalness={0.6} roughness={0.3} castShadow={false} />
      <Box size={[length, 0.75, 0.015]} position={[0, 0.5, 0]} color="#bcd4e0" transparent opacity={0.25} roughness={0.05} metalness={0.1} castShadow={false} />
      {posts.map((x, i) => (
        <Cyl key={i} radiusTop={0.012} height={0.9} position={[x, 0.45, 0]} color="#3a3b3f" metalness={0.7} roughness={0.3} />
      ))}
    </group>
  )
}

function BalconyChairSet() {
  return (
    <group>
      <Cyl radiusTop={0.28} height={0.04} position={[0, 0.5, 0]} color="#3a3b3f" metalness={0.6} roughness={0.4} />
      <Cyl radiusTop={0.02} height={0.5} position={[0, 0.25, 0]} color="#3a3b3f" metalness={0.6} />
      <group position={[-0.55, 0, -0.45]}>
        <Box size={[0.42, 0.04, 0.42]} position={[0, 0.4, 0]} color="#2a2b2f" />
        <Box size={[0.42, 0.4, 0.04]} position={[0, 0.6, -0.19]} color="#2a2b2f" />
      </group>
      <group position={[0.55, 0, 0.45]} rotation={[0, Math.PI, 0]}>
        <Box size={[0.42, 0.04, 0.42]} position={[0, 0.4, 0]} color="#2a2b2f" />
        <Box size={[0.42, 0.4, 0.04]} position={[0, 0.6, -0.19]} color="#2a2b2f" />
      </group>
    </group>
  )
}

function Planter() {
  return (
    <group>
      <Cyl radiusTop={0.22} radiusBottom={0.18} height={0.38} position={[0, 0.19, 0]} color="#8a6a45" roughness={0.9} />
      <mesh position={[0, 0.55, 0]} castShadow>
        <sphereGeometry args={[0.26, 10, 10]} />
        <meshStandardMaterial color="#3f6b4a" roughness={0.9} />
      </mesh>
      <mesh position={[0.1, 0.75, 0.05]} castShadow>
        <sphereGeometry args={[0.16, 10, 10]} />
        <meshStandardMaterial color="#4b7a55" roughness={0.9} />
      </mesh>
    </group>
  )
}

function Bookshelf({ color }: { color: string }) {
  const bookColors = ['#8b3a3a', '#3a5a8b', '#d9b36c', '#2f6a55', '#5b3a29']
  return (
    <group>
      <Box size={[1.0, 1.9, 0.32]} position={[0, 0.95, 0]} color={color} />
      {[0.35, 0.75, 1.15, 1.55].map((y, row) => (
        <group key={row}>
          {Array.from({ length: 6 }, (_, i) => (
            <Box
              key={i}
              size={[0.045, 0.22 + (i % 3) * 0.03, 0.2]}
              position={[-0.4 + i * 0.16, y + 0.12, 0.02]}
              color={bookColors[i % bookColors.length]}
              roughness={0.8}
            />
          ))}
        </group>
      ))}
    </group>
  )
}

function PendantLight({ color }: { color: string }) {
  return (
    <group>
      <Cyl radiusTop={0.008} height={0.5} position={[0, 0.25, 0]} color="#2a2b2f" castShadow={false} />
      <mesh position={[0, -0.05, 0]} castShadow>
        <coneGeometry args={[0.18, 0.22, 20, 1, true]} />
        <meshStandardMaterial color={color} roughness={0.4} side={2} emissive="#f1d98a" emissiveIntensity={0.25} />
      </mesh>
    </group>
  )
}

const KIND_DEFAULT_COLOR: Record<string, string> = {
  sofa: 'charcoal',
  armchair: 'blush',
  coffeeTable: 'glass',
  tvUnit: 'walnut',
  rug: 'oat',
  bedDouble: 'denim',
  bedSingle: 'sand',
  nightstand: 'walnut',
  wardrobe: 'white',
  deskChair: 'charcoal',
  desk: 'white',
  kitchenCounter: 'white',
  kitchenIsland: 'charcoal',
  barStool: 'walnut',
  fridge: 'steel',
  diningTable: 'oak',
  diningChair: 'walnut',
  vanity: 'white',
  balconyRail: 'steel',
  bookshelf: 'white',
  pendantLight: 'brass',
}

export function FurniturePiece({ placement }: { placement: FurniturePlacement }) {
  const { kind, position, rotationY = 0, scale = 1, colorway } = placement
  const color = colorOf(colorway ?? KIND_DEFAULT_COLOR[kind])

  let content: ReactNode
  switch (kind) {
    case 'sofa':
      content = <Sofa color={color} />
      break
    case 'armchair':
      content = <Armchair color={color} />
      break
    case 'coffeeTable':
      content = <CoffeeTable color={color} />
      break
    case 'tvUnit':
      content = <TvUnit color={color} />
      break
    case 'rug':
      content = <Rug color={color} />
      break
    case 'bedDouble':
      content = <Bed color={color} single={false} />
      break
    case 'bedSingle':
      content = <Bed color={color} single />
      break
    case 'nightstand':
      content = <Nightstand color={color} />
      break
    case 'wardrobe':
      content = <Wardrobe color={color} />
      break
    case 'desk':
      content = <Desk color={color} />
      break
    case 'deskChair':
      content = <DeskChair color={color} />
      break
    case 'kitchenCounter':
      content = <KitchenCounter color={color} />
      break
    case 'kitchenIsland':
      content = <KitchenIsland color={color} />
      break
    case 'barStool':
      content = <BarStool color={color} />
      break
    case 'fridge':
      content = <Fridge color={color} />
      break
    case 'diningTable':
      content = <DiningTable color={color} />
      break
    case 'diningChair':
      content = <DiningChair color={color} />
      break
    case 'vanity':
      content = <Vanity color={color} />
      break
    case 'bathtub':
      content = <Bathtub />
      break
    case 'shower':
      content = <Shower />
      break
    case 'toilet':
      content = <Toilet />
      break
    case 'balconyRail':
      content = <BalconyRail length={scale} />
      break
    case 'balconyChairSet':
      content = <BalconyChairSet />
      break
    case 'planter':
      content = <Planter />
      break
    case 'bookshelf':
      content = <Bookshelf color={color} />
      break
    case 'pendantLight':
      content = <PendantLight color={color} />
      break
    default:
      content = null
  }

  const groupScale = kind === 'balconyRail' ? 1 : scale

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={groupScale}>
      {content}
    </group>
  )
}

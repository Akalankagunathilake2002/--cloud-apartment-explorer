import { useMemo, type ReactNode } from 'react'
import * as THREE from 'three'
import { RoundedBox } from '@react-three/drei'
import type { FurniturePlacement } from '../types'
import { colorOf } from './palette'
import { WOOD, FABRIC, MARBLE, rattanTexture } from './textures'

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
  map,
  normalMap,
  roughnessMap,
  radius,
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
  map?: THREE.Texture
  normalMap?: THREE.Texture
  roughnessMap?: THREE.Texture
  radius?: number
}) {
  const r = radius ?? Math.min(0.025, Math.min(size[0], size[1], size[2]) * 0.16)
  return (
    <RoundedBox
      args={size}
      radius={r}
      smoothness={2}
      position={position}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    >
      <meshStandardMaterial
        map={map}
        normalMap={normalMap}
        roughnessMap={roughnessMap}
        color={color}
        roughness={roughness}
        metalness={metalness}
        transparent={transparent}
        opacity={opacity}
        emissive={emissive}
        emissiveIntensity={emissive ? emissiveIntensity : 0}
      />
    </RoundedBox>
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
  radialSegments = 24,
  castShadow = true,
  map,
  normalMap,
  roughnessMap,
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
  map?: THREE.Texture
  normalMap?: THREE.Texture
  roughnessMap?: THREE.Texture
}) {
  return (
    <mesh position={position} castShadow={castShadow} receiveShadow>
      <cylinderGeometry args={[radiusTop, radiusBottom ?? radiusTop, height, radialSegments]} />
      <meshStandardMaterial map={map} normalMap={normalMap} roughnessMap={roughnessMap} color={color} roughness={roughness} metalness={metalness} />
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
        <Cyl key={i} radiusTop={0.025} height={h} position={[ox, y, oz]} color={color} metalness={0.6} roughness={0.35} />
      ))}
    </>
  )
}

// Real photographed normal/roughness detail (no diffuse) — keeps each piece's
// requested colorway color accurate while still showing genuine surface bump/sheen.
function useWoodSurface(rx = 1, ry = 0.6) {
  return useMemo(() => WOOD.surfaceOnly(rx, ry), [rx, ry])
}
function useFabricSurface(rx = 1, ry = 1) {
  return useMemo(() => FABRIC.surfaceOnly(rx, ry), [rx, ry])
}
// Full real marble (incl. photographed veining), tinted by the piece's own fixed
// countertop color — safe because these callers pass a fixed marble-ish hex, not
// an arbitrary user colorway.
function useMarbleSurface(rx = 1, ry = 1) {
  return useMemo(() => MARBLE.withColor(rx, ry), [rx, ry])
}
function useRattanMap(color: string, rx = 1, ry = 1) {
  return useMemo(() => rattanTexture(color, rx, ry), [color, rx, ry])
}

function Sofa({ color }: { color: string }) {
  const frame = '#211f1b'
  const wood = useWoodSurface(1.2, 0.3)
  const fabric = useFabricSurface(1.6, 0.8)
  const fabricSide = useFabricSurface(0.7, 0.6)
  return (
    <group>
      <Box size={[2.0, 0.08, 0.9]} position={[0, 0.08, 0]} color={frame} normalMap={wood.normalMap} roughnessMap={wood.roughnessMap} roughness={0.5} />
      <Box size={[1.9, 0.34, 0.8]} position={[0, 0.3, 0.02]} color={color} normalMap={fabric.normalMap} roughnessMap={fabric.roughnessMap} roughness={0.92} />
      <Box size={[1.9, 0.5, 0.16]} position={[0, 0.5, -0.37]} color={color} normalMap={fabric.normalMap} roughnessMap={fabric.roughnessMap} roughness={0.92} />
      <Box size={[0.18, 0.4, 0.86]} position={[-0.95, 0.42, 0]} color={color} normalMap={fabricSide.normalMap} roughnessMap={fabricSide.roughnessMap} roughness={0.92} />
      <Box size={[0.18, 0.4, 0.86]} position={[0.95, 0.42, 0]} color={color} normalMap={fabricSide.normalMap} roughnessMap={fabricSide.roughnessMap} roughness={0.92} />
      <Box size={[0.5, 0.14, 0.45]} position={[-0.35, 0.56, 0.1]} color={color} normalMap={fabric.normalMap} roughnessMap={fabric.roughnessMap} roughness={0.95} />
      <Box size={[0.5, 0.14, 0.45]} position={[0.35, 0.56, 0.1]} color={color} normalMap={fabric.normalMap} roughnessMap={fabric.roughnessMap} roughness={0.95} />
      <Legs w={1.9} d={0.78} h={0.08} y={0.04} color="#2a2b2f" />
    </group>
  )
}

function Armchair({ color }: { color: string }) {
  const frame = '#211f1b'
  const fabric = useFabricSurface(0.8, 0.8)
  return (
    <group>
      <Box size={[0.75, 0.08, 0.78]} position={[0, 0.08, 0]} color={frame} roughness={0.5} />
      <Box size={[0.68, 0.32, 0.68]} position={[0, 0.3, 0.02]} color={color} normalMap={fabric.normalMap} roughnessMap={fabric.roughnessMap} roughness={0.92} />
      <Box size={[0.68, 0.5, 0.14]} position={[0, 0.5, -0.32]} color={color} normalMap={fabric.normalMap} roughnessMap={fabric.roughnessMap} roughness={0.92} />
      <Box size={[0.14, 0.38, 0.74]} position={[-0.38, 0.42, 0]} color={color} normalMap={fabric.normalMap} roughnessMap={fabric.roughnessMap} roughness={0.92} />
      <Box size={[0.14, 0.38, 0.74]} position={[0.38, 0.42, 0]} color={color} normalMap={fabric.normalMap} roughnessMap={fabric.roughnessMap} roughness={0.92} />
      <Legs w={0.68} d={0.7} h={0.1} y={0.05} color="#2a2b2f" />
    </group>
  )
}

function CoffeeTable({ color }: { color: string }) {
  return (
    <group>
      <Box
        size={[1.1, 0.04, 0.6]}
        position={[0, 0.42, 0]}
        color={color}
        metalness={0.1}
        roughness={0.05}
        transparent
        opacity={0.55}
        radius={0.01}
      />
      <Legs w={1.0} d={0.5} h={0.4} y={0.2} color="#caa75c" />
    </group>
  )
}

function TvUnit({ color }: { color: string }) {
  const wood = useWoodSurface(1.4, 0.4)
  return (
    <group>
      <Box size={[1.6, 0.42, 0.4]} position={[0, 0.21, 0]} color={color} normalMap={wood.normalMap} roughnessMap={wood.roughnessMap} roughness={0.4} />
      <Box
        size={[1.3, 0.75, 0.05]}
        position={[0, 1.0, -0.35]}
        color="#07080a"
        roughness={0.08}
        metalness={0.4}
        emissive="#16314a"
        emissiveIntensity={0.6}
      />
    </group>
  )
}

function Rug({ color }: { color: string }) {
  const fabric = useFabricSurface(2.2, 1.6)
  return (
    <Box
      size={[2.6, 0.02, 1.9]}
      position={[0, 0.011, 0]}
      color={color}
      normalMap={fabric.normalMap}
      roughnessMap={fabric.roughnessMap}
      roughness={0.95}
      castShadow={false}
      radius={0.004}
    />
  )
}

function Bed({ color, single }: { color: string; single: boolean }) {
  const w = single ? 1.0 : 1.7
  const linen = useFabricSurface(1.0, 1.0)
  const whiteLinen = useFabricSurface(0.6, 0.6)
  const headboardWood = useWoodSurface(1.2, 0.5)
  return (
    <group>
      <Box size={[w, 0.3, 2.05]} position={[0, 0.15, 0]} color="#efece6" roughness={0.6} />
      <Box size={[w - 0.08, 0.18, 2.0]} position={[0, 0.39, 0]} color={color} normalMap={linen.normalMap} roughnessMap={linen.roughnessMap} roughness={0.9} />
      <Box size={[w + 0.06, 0.65, 0.1]} position={[0, 0.5, -1.0]} color="#3a3027" normalMap={headboardWood.normalMap} roughnessMap={headboardWood.roughnessMap} roughness={0.55} />
      <Box size={[w * 0.42, 0.12, 0.42]} position={[-w / 4, 0.52, -0.75]} color="#ffffff" normalMap={whiteLinen.normalMap} roughnessMap={whiteLinen.roughnessMap} roughness={0.95} />
      <Box size={[w * 0.42, 0.12, 0.42]} position={[w / 4, 0.52, -0.75]} color="#ffffff" normalMap={whiteLinen.normalMap} roughnessMap={whiteLinen.roughnessMap} roughness={0.95} />
      <Box size={[w - 0.1, 0.08, 0.7]} position={[0, 0.48, 0.55]} color={color} normalMap={linen.normalMap} roughnessMap={linen.roughnessMap} roughness={0.9} />
    </group>
  )
}

function Nightstand({ color }: { color: string }) {
  const wood = useWoodSurface(0.5, 0.6)
  return (
    <group>
      <Box size={[0.42, 0.5, 0.38]} position={[0, 0.25, 0]} color={color} normalMap={wood.normalMap} roughnessMap={wood.roughnessMap} roughness={0.45} />
      <Cyl radiusTop={0.03} height={0.3} position={[0, 0.65, 0]} color="#cfcfcf" metalness={0.7} roughness={0.3} />
      <mesh position={[0, 0.84, 0]} castShadow>
        <coneGeometry args={[0.13, 0.22, 16]} />
        <meshStandardMaterial color="#f1e6c8" emissive="#f1d98a" emissiveIntensity={0.3} roughness={0.6} />
      </mesh>
    </group>
  )
}

function Wardrobe({ color }: { color: string }) {
  const wood = useWoodSurface(1.0, 1.6)
  return (
    <group>
      <Box size={[1.2, 2.0, 0.6]} position={[0, 1.0, 0]} color={color} normalMap={wood.normalMap} roughnessMap={wood.roughnessMap} roughness={0.5} />
      <Box size={[0.015, 1.8, 0.015]} position={[0, 1.0, 0.31]} color="#1c1c1f" castShadow={false} radius={0.004} />
      <Cyl radiusTop={0.015} height={0.08} position={[-0.08, 1.0, 0.31]} color="#d9b36c" metalness={0.6} roughness={0.3} />
      <Cyl radiusTop={0.015} height={0.08} position={[0.08, 1.0, 0.31]} color="#d9b36c" metalness={0.6} roughness={0.3} />
    </group>
  )
}

function Desk({ color }: { color: string }) {
  const wood = useWoodSurface(1.0, 0.5)
  return (
    <group>
      <Box size={[1.3, 0.05, 0.65]} position={[0, 0.74, 0]} color={color} normalMap={wood.normalMap} roughnessMap={wood.roughnessMap} roughness={0.25} />
      <Legs w={1.2} d={0.55} h={0.74} y={0.37} color="#2a2b2f" />
    </group>
  )
}

function DeskChair({ color }: { color: string }) {
  const fabric = useFabricSurface(0.4, 0.4)
  return (
    <group>
      <Box size={[0.42, 0.06, 0.42]} position={[0, 0.46, 0]} color={color} normalMap={fabric.normalMap} roughnessMap={fabric.roughnessMap} roughness={0.7} />
      <Box size={[0.42, 0.5, 0.06]} position={[0, 0.72, -0.19]} color={color} normalMap={fabric.normalMap} roughnessMap={fabric.roughnessMap} roughness={0.7} />
      <Cyl radiusTop={0.03} height={0.44} position={[0, 0.24, 0]} color="#3a3b3f" metalness={0.7} roughness={0.3} />
      <Cyl radiusTop={0.18} radiusBottom={0.18} height={0.03} position={[0, 0.015, 0]} color="#2a2b2f" metalness={0.6} roughness={0.35} />
    </group>
  )
}

function KitchenCounter({ color }: { color: string }) {
  const marble = useMarbleSurface(1.4, 0.4)
  return (
    <group>
      <Box size={[2.6, 0.85, 0.6]} position={[0, 0.425, 0]} color={color} roughness={0.5} />
      <Box size={[2.7, 0.06, 0.66]} position={[0, 0.88, 0]} color="#f2f0ec" map={marble.map} normalMap={marble.normalMap} roughnessMap={marble.roughnessMap} roughness={0.1} />
      <Box size={[0.5, 0.02, 0.35]} position={[-0.7, 0.9, 0]} color="#8d9296" metalness={0.7} roughness={0.25} radius={0.006} />
      {[0, 1, 2].map((i) => (
        <Cyl key={i} radiusTop={0.07} height={0.015} position={[0.4 + i * 0.22, 0.9, -0.05]} color="#1c1c1f" metalness={0.5} roughness={0.3} />
      ))}
    </group>
  )
}

function KitchenIsland({ color }: { color: string }) {
  const marble = useMarbleSurface(1.1, 0.6)
  return (
    <group>
      <Box size={[1.5, 0.85, 0.85]} position={[0, 0.425, 0]} color={color} roughness={0.5} />
      <Box size={[1.62, 0.06, 0.97]} position={[0, 0.88, 0]} color="#2d2b28" map={marble.map} normalMap={marble.normalMap} roughnessMap={marble.roughnessMap} roughness={0.12} metalness={0.05} />
    </group>
  )
}

function BarStool({ color }: { color: string }) {
  const wood = useWoodSurface(0.3, 0.1)
  return (
    <group>
      <Cyl radiusTop={0.18} height={0.04} position={[0, 0.72, 0]} color={color} normalMap={wood.normalMap} roughnessMap={wood.roughnessMap} roughness={0.5} />
      <Cyl radiusTop={0.03} height={0.68} position={[0, 0.38, 0]} color="#3a3b3f" metalness={0.7} roughness={0.3} />
      <Cyl radiusTop={0.19} radiusBottom={0.19} height={0.03} position={[0, 0.03, 0]} color="#2a2b2f" metalness={0.6} roughness={0.35} />
    </group>
  )
}

function Fridge({ color }: { color: string }) {
  return (
    <group>
      <Box size={[0.75, 1.75, 0.68]} position={[0, 0.875, 0]} color={color} metalness={0.55} roughness={0.22} />
      <Box size={[0.76, 0.015, 0.1]} position={[0, 1.15, 0.3]} color="#1c1c1f" castShadow={false} radius={0.004} />
    </group>
  )
}

function DiningTable({ color }: { color: string }) {
  const wood = useWoodSurface(0.9, 0.9)
  return (
    <group>
      <Cyl radiusTop={0.7} height={0.05} position={[0, 0.75, 0]} color={color} normalMap={wood.normalMap} roughnessMap={wood.roughnessMap} roughness={0.2} radialSegments={32} />
      <Cyl radiusTop={0.08} height={0.7} position={[0, 0.37, 0]} color="#2a2b2f" metalness={0.5} roughness={0.35} />
      <Cyl radiusTop={0.4} height={0.04} position={[0, 0.03, 0]} color="#2a2b2f" metalness={0.5} roughness={0.35} radialSegments={32} />
    </group>
  )
}

function DiningChair({ color }: { color: string }) {
  return (
    <group>
      <Box size={[0.42, 0.05, 0.42]} position={[0, 0.46, 0]} color={color} roughness={0.6} />
      <Box size={[0.4, 0.5, 0.05]} position={[0, 0.72, -0.19]} color={color} roughness={0.6} />
      <Legs w={0.38} d={0.38} h={0.46} y={0.23} color="#5b3a29" />
    </group>
  )
}

function Vanity({ color }: { color: string }) {
  const marble = useMarbleSurface(0.6, 0.4)
  return (
    <group>
      <Box size={[0.9, 0.78, 0.5]} position={[0, 0.39, 0]} color={color} roughness={0.5} />
      <Box size={[0.95, 0.04, 0.55]} position={[0, 0.8, 0]} color="#e9e5de" map={marble.map} normalMap={marble.normalMap} roughnessMap={marble.roughnessMap} roughness={0.1} />
      <Cyl radiusTop={0.16} height={0.1} position={[0, 0.84, 0.05]} color="#f3f1ec" roughness={0.15} />
      <Box
        size={[0.6, 0.7, 0.03]}
        position={[0, 1.4, -0.24]}
        color="#dcecf2"
        transparent
        opacity={0.35}
        metalness={0.2}
        roughness={0.03}
        radius={0.006}
      />
    </group>
  )
}

function Bathtub() {
  return (
    <group>
      <Box size={[1.7, 0.5, 0.75]} position={[0, 0.25, 0]} color="#f3f1ec" roughness={0.15} radius={0.03} />
      <Box
        size={[1.5, 0.3, 0.55]}
        position={[0, 0.38, 0]}
        color="#dcecf2"
        transparent
        opacity={0.45}
        roughness={0.04}
        metalness={0.05}
        radius={0.02}
      />
    </group>
  )
}

function Shower() {
  return (
    <group>
      <Box size={[0.9, 0.03, 0.9]} position={[0, 0.015, 0]} color="#8f8a82" roughness={0.35} />
      <Box
        size={[0.9, 2.0, 0.03]}
        position={[0, 1.0, -0.43]}
        color="#dcecf2"
        transparent
        opacity={0.2}
        roughness={0.03}
        metalness={0.1}
        radius={0.004}
      />
      <Box
        size={[0.03, 2.0, 0.9]}
        position={[-0.43, 1.0, 0]}
        color="#dcecf2"
        transparent
        opacity={0.2}
        roughness={0.03}
        metalness={0.1}
        radius={0.004}
      />
      <Cyl radiusTop={0.05} height={0.05} position={[0, 2.05, -0.3]} color="#9aa3ab" metalness={0.7} roughness={0.2} />
    </group>
  )
}

function Toilet() {
  return (
    <group>
      <Box size={[0.4, 0.4, 0.2]} position={[0, 0.5, -0.25]} color="#f3f1ec" roughness={0.15} radius={0.02} />
      <Cyl radiusTop={0.24} height={0.42} position={[0, 0.21, 0]} color="#f3f1ec" roughness={0.15} />
      <mesh position={[0, 0.43, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.2, 0.035, 12, 28]} />
        <meshStandardMaterial color="#ffffff" roughness={0.2} />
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
      <Box size={[length, 0.03, 0.03]} position={[0, 0.9, 0]} color="#2a2b2f" metalness={0.65} roughness={0.25} castShadow={false} radius={0.006} />
      <Box
        size={[length, 0.75, 0.012]}
        position={[0, 0.5, 0]}
        color="#eef6fa"
        transparent
        opacity={0.14}
        roughness={0.02}
        metalness={0.05}
        castShadow={false}
        radius={0.002}
      />
      {posts.map((x, i) => (
        <Cyl key={i} radiusTop={0.011} height={0.9} position={[x, 0.45, 0]} color="#2a2b2f" metalness={0.75} roughness={0.25} />
      ))}
    </group>
  )
}

function RattanChair({ rotationY = 0 }: { rotationY?: number }) {
  const rattan = useRattanMap('#c9a876', 1, 1)
  return (
    <group rotation={[0, rotationY, 0]}>
      <Cyl radiusTop={0.26} height={0.08} position={[0, 0.4, 0]} color="#c9a876" map={rattan} roughness={0.75} />
      <mesh position={[0, 0.65, -0.2]} rotation={[0.25, 0, 0]} castShadow>
        <cylinderGeometry args={[0.24, 0.26, 0.5, 20, 1, true]} />
        <meshStandardMaterial color="#c9a876" map={rattan} roughness={0.8} side={THREE.DoubleSide} />
      </mesh>
      <Box size={[0.4, 0.1, 0.4]} position={[0, 0.46, 0]} color="#8a7257" roughness={0.9} />
      <Cyl radiusTop={0.03} height={0.38} position={[0.2, 0.19, 0.18]} color="#6b5842" roughness={0.6} />
      <Cyl radiusTop={0.03} height={0.38} position={[-0.2, 0.19, 0.18]} color="#6b5842" roughness={0.6} />
      <Cyl radiusTop={0.03} height={0.38} position={[0.2, 0.19, -0.18]} color="#6b5842" roughness={0.6} />
      <Cyl radiusTop={0.03} height={0.38} position={[-0.2, 0.19, -0.18]} color="#6b5842" roughness={0.6} />
    </group>
  )
}

function BalconyChairSet() {
  const rattan = useRattanMap('#9a8565', 0.7, 0.3)
  return (
    <group>
      <Cyl radiusTop={0.28} height={0.04} position={[0, 0.5, 0]} color="#9a8565" map={rattan} roughness={0.7} />
      <Cyl radiusTop={0.02} height={0.5} position={[0, 0.25, 0]} color="#3a3b3f" metalness={0.5} roughness={0.4} />
      <group position={[-0.55, 0, -0.45]}>
        <RattanChair />
      </group>
      <group position={[0.55, 0, 0.45]} rotation={[0, Math.PI, 0]}>
        <RattanChair />
      </group>
    </group>
  )
}

function Planter() {
  return (
    <group>
      <Cyl radiusTop={0.22} radiusBottom={0.18} height={0.38} position={[0, 0.19, 0]} color="#8a6a45" roughness={0.85} />
      <mesh position={[0, 0.55, 0]} castShadow>
        <sphereGeometry args={[0.26, 12, 12]} />
        <meshStandardMaterial color="#3f6b4a" roughness={0.85} />
      </mesh>
      <mesh position={[0.1, 0.75, 0.05]} castShadow>
        <sphereGeometry args={[0.16, 12, 12]} />
        <meshStandardMaterial color="#4b7a55" roughness={0.85} />
      </mesh>
      <mesh position={[-0.12, 0.68, -0.08]} castShadow>
        <sphereGeometry args={[0.13, 10, 10]} />
        <meshStandardMaterial color="#588a5f" roughness={0.85} />
      </mesh>
    </group>
  )
}

function Bookshelf({ color }: { color: string }) {
  const bookColors = ['#8b3a3a', '#3a5a8b', '#d9b36c', '#2f6a55', '#5b3a29']
  const wood = useWoodSurface(0.8, 1.5)
  return (
    <group>
      <Box size={[1.0, 1.9, 0.32]} position={[0, 0.95, 0]} color={color} normalMap={wood.normalMap} roughnessMap={wood.roughnessMap} roughness={0.5} />
      {[0.35, 0.75, 1.15, 1.55].map((y, row) => (
        <group key={row}>
          {Array.from({ length: 6 }, (_, i) => (
            <Box
              key={i}
              size={[0.045, 0.22 + (i % 3) * 0.03, 0.2]}
              position={[-0.4 + i * 0.16, y + 0.12, 0.02]}
              color={bookColors[i % bookColors.length]}
              roughness={0.7}
              radius={0.005}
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
        <coneGeometry args={[0.18, 0.22, 24, 1, true]} />
        <meshStandardMaterial color={color} roughness={0.35} side={THREE.DoubleSide} emissive="#f1d98a" emissiveIntensity={0.3} />
      </mesh>
      <pointLight position={[0, -0.12, 0]} intensity={1.2} color="#ffd79a" distance={2.2} decay={2} />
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

import { useMemo } from 'react'
import type * as THREE from 'three'
import { Environment, ContactShadows } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette, BrightnessContrast, HueSaturation, ToneMapping } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import type { Apartment } from '../types'
import { Room } from './Room'
import { CameraRig } from './CameraRig'
import { apartmentFootprint } from '../utils/layout'
import { useAppStore } from '../store/useAppStore'
import { CONCRETE, grassTexture } from './textures'

function mulberry32(seed: number) {
  let s = seed | 0
  return function () {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function Tree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const greens = ['#3f6b47', '#4b7a52', '#588a5c', '#355c3e']
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.9, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.11, 1.8, 8]} />
        <meshStandardMaterial color="#5a4631" roughness={0.9} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[(i % 2 ? 0.25 : -0.2) * (i / 3), 1.8 + i * 0.35, (i % 3) * 0.15]} castShadow>
          <sphereGeometry args={[0.85 - i * 0.1, 10, 10]} />
          <meshStandardMaterial color={greens[i % greens.length]} roughness={0.9} />
        </mesh>
      ))}
    </group>
  )
}

function Shrub({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
        <sphereGeometry args={[0.32, 10, 10]} />
        <meshStandardMaterial color="#4a7a51" roughness={0.9} />
      </mesh>
      <mesh position={[0.22, 0.2, 0.1]} castShadow>
        <sphereGeometry args={[0.22, 8, 8]} />
        <meshStandardMaterial color="#588f5e" roughness={0.9} />
      </mesh>
    </group>
  )
}

function Landscaping({ cx, cz, diagonal }: { cx: number; cz: number; diagonal: number }) {
  const items = useMemo(() => {
    const rand = mulberry32(1234)
    const radius = diagonal * 0.9
    const trees: { position: [number, number, number]; scale: number }[] = []
    const shrubs: { position: [number, number, number]; scale: number }[] = []
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + rand() * 0.4
      const r = radius + rand() * diagonal * 0.6
      trees.push({ position: [cx + Math.cos(a) * r, 0, cz + Math.sin(a) * r], scale: 0.9 + rand() * 0.6 })
    }
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + rand() * 0.5
      const r = radius * 0.7 + rand() * diagonal * 0.3
      shrubs.push({ position: [cx + Math.cos(a) * r, 0, cz + Math.sin(a) * r], scale: 0.8 + rand() * 0.7 })
    }
    return { trees, shrubs }
  }, [cx, cz, diagonal])

  return (
    <group>
      {items.trees.map((t, i) => (
        <Tree key={i} position={t.position} scale={t.scale} />
      ))}
      {items.shrubs.map((s, i) => (
        <Shrub key={i} position={s.position} scale={s.scale} />
      ))}
    </group>
  )
}

export function Scene({ apartment }: { apartment: Apartment }) {
  const lighting = useAppStore((s) => s.lighting)
  const footprint = useMemo(() => apartmentFootprint(apartment.rooms), [apartment])
  const cx = (footprint.minX + footprint.maxX) / 2
  const cz = (footprint.minZ + footprint.maxZ) / 2
  const diagonal = Math.hypot(footprint.width, footprint.depth)

  const isDay = lighting === 'day'

  const groundMaps: { map: THREE.Texture; normalMap?: THREE.Texture; roughnessMap?: THREE.Texture } = useMemo(
    () =>
      isDay
        ? { map: grassTexture('#6b9158', diagonal * 2.2, diagonal * 2.2) }
        : CONCRETE.withColor(diagonal * 1.6, diagonal * 1.6),
    [isDay, diagonal],
  )

  return (
    <>
      <color attach="background" args={[isDay ? '#bcd9e6' : '#070a16']} />
      <fog attach="fog" args={[isDay ? '#cfe3ee' : '#0b1020', diagonal * 1.8, diagonal * 4.6]} />

      <ambientLight intensity={isDay ? 0.42 : 0.14} color={isDay ? '#fff3df' : '#2a3a66'} />
      <hemisphereLight args={[isDay ? '#bcd4e0' : '#141b38', '#6b6355', isDay ? 0.45 : 0.18]} />
      <directionalLight
        position={[cx + diagonal * 0.55, diagonal * 0.95, cz + diagonal * 0.4]}
        intensity={isDay ? 2.1 : 0.3}
        color={isDay ? '#ffe3b0' : '#7f9bff'}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-diagonal}
        shadow-camera-right={diagonal}
        shadow-camera-top={diagonal}
        shadow-camera-bottom={-diagonal}
        shadow-camera-near={0.5}
        shadow-camera-far={diagonal * 3}
        shadow-bias={-0.0004}
        shadow-radius={4}
      />
      <directionalLight
        position={[cx - diagonal * 0.5, diagonal * 0.4, cz - diagonal * 0.6]}
        intensity={isDay ? 0.35 : 0.12}
        color={isDay ? '#cfe6ff' : '#3a4a80'}
      />

      <mesh position={[cx, -0.3, cz]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[diagonal * 6, diagonal * 6]} />
        <meshStandardMaterial
          map={groundMaps.map}
          normalMap={groundMaps.normalMap}
          roughnessMap={groundMaps.roughnessMap}
          color={isDay ? '#ffffff' : '#2a3040'}
          roughness={isDay ? 0.95 : 1}
        />
      </mesh>

      <ContactShadows position={[cx, -0.001, cz]} opacity={0.5} scale={diagonal * 1.8} blur={2.4} far={2} />

      <Landscaping cx={cx} cz={cz} diagonal={diagonal} />

      {apartment.rooms.map((room) => (
        <Room key={room.id} room={room} />
      ))}

      <Environment preset={isDay ? 'apartment' : 'night'} environmentIntensity={isDay ? 0.75 : 0.35} />

      <EffectComposer multisampling={4}>
        <Bloom intensity={isDay ? 0.35 : 0.8} luminanceThreshold={isDay ? 0.92 : 0.6} luminanceSmoothing={0.3} mipmapBlur />
        <HueSaturation saturation={isDay ? 0.08 : 0.02} />
        <BrightnessContrast brightness={0} contrast={isDay ? 0.06 : 0.1} />
        <Vignette eskil={false} offset={0.15} darkness={isDay ? 0.4 : 0.6} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>

      <CameraRig maxDistance={diagonal * 2.2} />
    </>
  )
}

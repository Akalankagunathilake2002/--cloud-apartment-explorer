import { useMemo } from 'react'
import { Environment, ContactShadows } from '@react-three/drei'
import type { Apartment } from '../types'
import { Room } from './Room'
import { CameraRig } from './CameraRig'
import { apartmentFootprint } from '../utils/layout'
import { useAppStore } from '../store/useAppStore'

export function Scene({ apartment }: { apartment: Apartment }) {
  const lighting = useAppStore((s) => s.lighting)
  const footprint = useMemo(() => apartmentFootprint(apartment.rooms), [apartment])
  const cx = (footprint.minX + footprint.maxX) / 2
  const cz = (footprint.minZ + footprint.maxZ) / 2
  const diagonal = Math.hypot(footprint.width, footprint.depth)

  const isDay = lighting === 'day'

  return (
    <>
      <color attach="background" args={[isDay ? '#cfe3ee' : '#0b1020']} />
      <fog attach="fog" args={[isDay ? '#cfe3ee' : '#0b1020', diagonal * 1.6, diagonal * 4.2]} />

      <ambientLight intensity={isDay ? 0.55 : 0.18} color={isDay ? '#ffffff' : '#334466'} />
      <hemisphereLight args={[isDay ? '#bcd4e0' : '#1a2340', '#6b6355', isDay ? 0.5 : 0.22]} />
      <directionalLight
        position={[cx + diagonal * 0.6, diagonal * 0.9, cz + diagonal * 0.3]}
        intensity={isDay ? 1.6 : 0.35}
        color={isDay ? '#fff6e5' : '#8fa8ff'}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-diagonal}
        shadow-camera-right={diagonal}
        shadow-camera-top={diagonal}
        shadow-camera-bottom={-diagonal}
        shadow-camera-near={0.5}
        shadow-camera-far={diagonal * 3}
        shadow-bias={-0.0005}
      />

      <mesh position={[cx, -0.3, cz]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[diagonal * 6, diagonal * 6]} />
        <meshStandardMaterial color={isDay ? '#dfe7ea' : '#141a2b'} roughness={1} />
      </mesh>

      <ContactShadows position={[cx, -0.001, cz]} opacity={0.45} scale={diagonal * 1.8} blur={2.2} far={2} />

      {apartment.rooms.map((room) => (
        <Room key={room.id} room={room} />
      ))}

      <Environment preset={isDay ? 'apartment' : 'night'} environmentIntensity={isDay ? 0.6 : 0.3} />

      <CameraRig maxDistance={diagonal * 2.2} />
    </>
  )
}

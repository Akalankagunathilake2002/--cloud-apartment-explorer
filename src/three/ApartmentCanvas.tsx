import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import type { Apartment } from '../types'
import { Scene } from './Scene'

export function ApartmentCanvas({ apartment }: { apartment: Apartment }) {
  return (
    <Canvas
      shadows="soft"
      dpr={[1, 1.75]}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
      }}
      camera={{ fov: 62, near: 0.1, far: 500 }}
    >
      <Suspense fallback={null}>
        <Scene apartment={apartment} />
      </Suspense>
    </Canvas>
  )
}

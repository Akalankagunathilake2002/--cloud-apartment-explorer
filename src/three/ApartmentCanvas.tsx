import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import type { Apartment } from '../types'
import { Scene } from './Scene'

export function ApartmentCanvas({ apartment }: { apartment: Apartment }) {
  return (
    <Canvas shadows dpr={[1, 1.75]} gl={{ antialias: true }} camera={{ fov: 68, near: 0.1, far: 500 }}>
      <Suspense fallback={null}>
        <Scene apartment={apartment} />
      </Suspense>
    </Canvas>
  )
}

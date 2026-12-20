import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { useAppStore } from '../store/useAppStore'

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

interface OrbitControlsLike {
  target: THREE.Vector3
  update: () => void
}

export function CameraRig({ maxDistance }: { maxDistance: number }) {
  const { camera } = useThree()
  const controls = useThree((s) => s.controls) as unknown as OrbitControlsLike | null
  const cameraTarget = useAppStore((s) => s.cameraTarget)
  const cameraNonce = useAppStore((s) => s.cameraNonce)

  const anim = useRef({
    active: false,
    elapsed: 0,
    duration: 1.1,
    startPos: new THREE.Vector3(),
    startTarget: new THREE.Vector3(),
    goalPos: new THREE.Vector3(),
    goalTarget: new THREE.Vector3(),
  })

  useEffect(() => {
    if (!cameraTarget || !controls) return
    const a = anim.current
    a.startPos.copy(camera.position)
    a.startTarget.copy(controls.target)
    a.goalPos.set(...cameraTarget.position)
    a.goalTarget.set(...cameraTarget.target)
    a.elapsed = 0
    a.active = true
  }, [cameraNonce, controls, cameraTarget, camera])

  useFrame((_, delta) => {
    const a = anim.current
    if (!a.active || !controls) return
    a.elapsed += delta
    const t = Math.min(a.elapsed / a.duration, 1)
    const e = easeInOutCubic(t)
    camera.position.lerpVectors(a.startPos, a.goalPos, e)
    controls.target.lerpVectors(a.startTarget, a.goalTarget, e)
    controls.update()
    if (t >= 1) a.active = false
  })

  return (
    <OrbitControls
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={1.0}
      maxDistance={maxDistance}
      maxPolarAngle={Math.PI / 2 - 0.02}
      minPolarAngle={0.05}
    />
  )
}

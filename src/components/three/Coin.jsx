import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { pinkWireframeMaterial } from '../../game/materials'
import { LANES } from '../../game/constants'

export function Coin({ coinRef }) {
  const ref = useRef()

  useFrame((state) => {
    if (!ref.current || !coinRef) return

    ref.current.position.x = LANES[coinRef.lane + 1]
    ref.current.position.y = coinRef.y
    ref.current.position.z = coinRef.z

    if (!coinRef.collected) {
      ref.current.rotation.y = state.clock.elapsedTime * 3
    }

    ref.current.visible = !coinRef.collected
  })

  return (
    <group ref={ref}>
      <mesh material={pinkWireframeMaterial}>
        <sphereGeometry args={[0.3, 12, 8]} />
      </mesh>

      <mesh material={pinkWireframeMaterial} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.45, 0.03, 8, 24]} />
      </mesh>

      <mesh material={pinkWireframeMaterial} position={[0, 0.55, 0]}>
        <boxGeometry args={[0.04, 0.35, 0.04]} />
      </mesh>

      <mesh material={pinkWireframeMaterial} position={[0, 0.6, 0]}>
        <boxGeometry args={[0.2, 0.04, 0.04]} />
      </mesh>
    </group>
  )
}

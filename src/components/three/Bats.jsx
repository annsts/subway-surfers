import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function Bat({ initialPosition, speed, wingSpeed, offset }) {
  const groupRef = useRef()
  const leftWingRef = useRef()
  const rightWingRef = useRef()

  useFrame((state) => {
    if (!groupRef.current) return

    const t = state.clock.elapsedTime

    groupRef.current.position.z += speed
    groupRef.current.position.x = initialPosition[0] + Math.sin(t * 2 + offset) * 0.5
    groupRef.current.position.y = initialPosition[1] + Math.sin(t * 3 + offset * 2) * 0.3

    if (groupRef.current.position.z > 15) {
      groupRef.current.position.z = -100 - Math.random() * 50
      groupRef.current.position.x = (Math.random() - 0.5) * 20
      groupRef.current.position.y = 3 + Math.random() * 8
    }

    const wingAngle = Math.sin(t * wingSpeed + offset) * 0.8
    if (leftWingRef.current) leftWingRef.current.rotation.z = wingAngle + 0.3
    if (rightWingRef.current) rightWingRef.current.rotation.z = -wingAngle - 0.3
  })

  return (
    <group ref={groupRef} position={initialPosition}>
      <mesh>
        <sphereGeometry args={[0.08, 6, 4]} />
        <meshBasicMaterial color={0x1a1a1a} />
      </mesh>

      <group ref={leftWingRef} position={[-0.05, 0, 0]}>
        <mesh position={[-0.15, 0, 0]} rotation={[0, 0, 0.2]}>
          <planeGeometry args={[0.35, 0.12]} />
          <meshBasicMaterial color={0x1a1a1a} side={THREE.DoubleSide} />
        </mesh>
      </group>

      <group ref={rightWingRef} position={[0.05, 0, 0]}>
        <mesh position={[0.15, 0, 0]} rotation={[0, 0, -0.2]}>
          <planeGeometry args={[0.35, 0.12]} />
          <meshBasicMaterial color={0x1a1a1a} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  )
}

export function BatSwarm({ count = 15 }) {
  const bats = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      position: [
        (Math.random() - 0.5) * 20,
        3 + Math.random() * 8,
        -30 - Math.random() * 80
      ],
      speed: 0.15 + Math.random() * 0.15,
      wingSpeed: 15 + Math.random() * 10,
      offset: Math.random() * Math.PI * 2
    }))
  }, [count])

  return (
    <>
      {bats.map(bat => (
        <Bat
          key={bat.id}
          initialPosition={bat.position}
          speed={bat.speed}
          wingSpeed={bat.wingSpeed}
          offset={bat.offset}
        />
      ))}
    </>
  )
}

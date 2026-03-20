import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { TRAIN_VARIANTS, LANES } from '../../game/constants'
import { wireframeOverlayMaterial, pureBlackMaterial } from '../../game/materials'

const trainSolidMaterial = new THREE.MeshBasicMaterial({
  color: 0xffffff,
  side: THREE.DoubleSide,
  polygonOffset: true,
  polygonOffsetFactor: 1,
  polygonOffsetUnits: 1
})

export function Train({ obstacleRef, numCars = 2, variant = 'normal' }) {
  const groupRef = useRef()
  const { length: carLength, width: carWidth, height: carHeight } = TRAIN_VARIANTS[variant] || TRAIN_VARIANTS.normal

  const geometries = useMemo(() => {
    const s = 0.98
    return {
      body: new THREE.BoxGeometry(carWidth * s, carHeight * s, carLength * s),
      bodyWire: new THREE.BoxGeometry(carWidth, carHeight, carLength),
      roof: new THREE.BoxGeometry(carWidth * 0.85 * s, 0.3 * s, carLength * s),
      roofWire: new THREE.BoxGeometry(carWidth * 0.85, 0.3, carLength),
      window: new THREE.BoxGeometry(0.05, 1.2, 1.6),
      door: new THREE.BoxGeometry(0.05, carHeight * 0.75, 1.4),
      front: new THREE.BoxGeometry(carWidth * s, carHeight * s, 0.1 * s),
      frontWire: new THREE.BoxGeometry(carWidth, carHeight, 0.1),
      windshield: new THREE.BoxGeometry(carWidth * 0.65, carHeight * 0.3, 0.05),
    }
  }, [carWidth, carHeight, carLength])

  const windowPositions = useMemo(() => {
    const positions = []
    const numWindows = Math.floor(carLength / 2.5)
    for (let i = 0; i < numWindows; i++) {
      positions.push(-carLength / 2 + 1.5 + i * 2.5)
    }
    return positions
  }, [carLength])

  useFrame(() => {
    if (!groupRef.current) return
    const z = obstacleRef?.z
    if (z === undefined) {
      groupRef.current.visible = false
      return
    }
    groupRef.current.visible = true
    groupRef.current.position.x = LANES[obstacleRef.lane + 1]
    groupRef.current.position.y = carHeight / 2 + 0.9
    groupRef.current.position.z = z
  })

  return (
    <group ref={groupRef} frustumCulled={false}>
      {Array.from({ length: numCars }).map((_, carIndex) => {
        const carZ = -carIndex * (carLength + 0.5)
        const isFirstCar = carIndex === 0

        return (
          <group key={carIndex} position={[0, 0, carZ]}>
            <mesh geometry={geometries.body} material={trainSolidMaterial} />
            <mesh geometry={geometries.bodyWire} material={wireframeOverlayMaterial} />

            <mesh position={[0, carHeight / 2 + 0.15, 0]} geometry={geometries.roof} material={trainSolidMaterial} />
            <mesh position={[0, carHeight / 2 + 0.15, 0]} geometry={geometries.roofWire} material={wireframeOverlayMaterial} />

            {windowPositions.map((zPos, i) => (
              <group key={`win-${i}`}>
                <mesh position={[-carWidth / 2 - 0.02, carHeight * 0.15, zPos]} geometry={geometries.window} material={pureBlackMaterial} />
                <mesh position={[carWidth / 2 + 0.02, carHeight * 0.15, zPos]} geometry={geometries.window} material={pureBlackMaterial} />
              </group>
            ))}

            <mesh position={[-carWidth / 2 - 0.02, -carHeight * 0.05, -carLength / 4]} geometry={geometries.door} material={pureBlackMaterial} />
            <mesh position={[carWidth / 2 + 0.02, -carHeight * 0.05, -carLength / 4]} geometry={geometries.door} material={pureBlackMaterial} />
            <mesh position={[-carWidth / 2 - 0.02, -carHeight * 0.05, carLength / 4]} geometry={geometries.door} material={pureBlackMaterial} />
            <mesh position={[carWidth / 2 + 0.02, -carHeight * 0.05, carLength / 4]} geometry={geometries.door} material={pureBlackMaterial} />

            {isFirstCar && (
              <group position={[0, 0, carLength / 2]}>
                <mesh position={[0, 0, 0.05]} geometry={geometries.front} material={trainSolidMaterial} />
                <mesh position={[0, 0, 0.05]} geometry={geometries.frontWire} material={wireframeOverlayMaterial} />
                <mesh position={[0, carHeight * 0.2, 0.08]} geometry={geometries.windshield} material={pureBlackMaterial} />
              </group>
            )}
          </group>
        )
      })}
    </group>
  )
}

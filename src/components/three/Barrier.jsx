import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { wireframeOverlayMaterial } from '../../game/materials'
import { LANES } from '../../game/constants'
import * as THREE from 'three'

const barrierSolidMaterial = new THREE.MeshBasicMaterial({
  color: 0xffffff,
  side: THREE.DoubleSide,
  polygonOffset: true,
  polygonOffsetFactor: 1,
  polygonOffsetUnits: 1
})

const barrierGeometries = {
  frameSolid: new THREE.BoxGeometry(2.18, 0.98, 0.28),
  frameWire: new THREE.BoxGeometry(2.2, 1.0, 0.3),
  legSolid: new THREE.BoxGeometry(0.13, 0.58, 0.28),
  legWire: new THREE.BoxGeometry(0.15, 0.6, 0.3),
  stripeSolid: new THREE.BoxGeometry(0.06, 0.78, 0.018),
  stripeWire: new THREE.BoxGeometry(0.08, 0.8, 0.02),
}

export function Barrier({ obstacleRef }) {
  const groupRef = useRef()
  const initialLane = useRef(obstacleRef?.lane)

  useFrame(() => {
    if (!groupRef.current) return
    const z = obstacleRef?.z
    if (z === undefined) {
      groupRef.current.visible = false
      return
    }
    groupRef.current.visible = true
    const lane = initialLane.current ?? obstacleRef.lane
    groupRef.current.position.x = LANES[lane + 1]
    groupRef.current.position.y = 0.6
    groupRef.current.position.z = z
  })

  return (
    <group ref={groupRef} frustumCulled={false}>
      <mesh geometry={barrierGeometries.frameSolid} material={barrierSolidMaterial} />
      <mesh geometry={barrierGeometries.frameWire} material={wireframeOverlayMaterial} />

      <mesh position={[-0.9, -0.3, 0]} geometry={barrierGeometries.legSolid} material={barrierSolidMaterial} />
      <mesh position={[-0.9, -0.3, 0]} geometry={barrierGeometries.legWire} material={wireframeOverlayMaterial} />
      <mesh position={[0.9, -0.3, 0]} geometry={barrierGeometries.legSolid} material={barrierSolidMaterial} />
      <mesh position={[0.9, -0.3, 0]} geometry={barrierGeometries.legWire} material={wireframeOverlayMaterial} />

      <mesh position={[-0.5, 0, 0.16]} rotation={[0, 0, Math.PI / 6]} geometry={barrierGeometries.stripeSolid} material={barrierSolidMaterial} />
      <mesh position={[-0.5, 0, 0.16]} rotation={[0, 0, Math.PI / 6]} geometry={barrierGeometries.stripeWire} material={wireframeOverlayMaterial} />
      <mesh position={[0.5, 0, 0.16]} rotation={[0, 0, -Math.PI / 6]} geometry={barrierGeometries.stripeSolid} material={barrierSolidMaterial} />
      <mesh position={[0.5, 0, 0.16]} rotation={[0, 0, -Math.PI / 6]} geometry={barrierGeometries.stripeWire} material={wireframeOverlayMaterial} />
    </group>
  )
}

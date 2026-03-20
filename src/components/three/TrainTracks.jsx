import { useRef, useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { NUM_TIES_PER_TRACK, TIE_SPACING, TIE_WIDTH, TRACK_CENTERS } from '../../game/constants'

const groundMaterial = new THREE.MeshBasicMaterial({
  color: 0xe0e0e0,
  polygonOffset: true,
  polygonOffsetFactor: 2,
  polygonOffsetUnits: 2
})

const tieMaterial = new THREE.MeshBasicMaterial({ color: 0x000000 })
const railMaterial = new THREE.MeshBasicMaterial({ color: 0x000000 })

export function TrainTracks({ scrollOffset, visible = true }) {
  if (!visible) return null

  const tiesGroupRef = useRef()
  const tiesRef = useRef()
  const TOTAL_TIES = NUM_TIES_PER_TRACK * 3

  const tieGeometry = useMemo(() => new THREE.BoxGeometry(TIE_WIDTH, 0.16, 0.4), [])
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const TIE_Y = 0.09
  const RAIL_Y = 0.25

  useEffect(() => {
    if (tiesRef.current) {
      let idx = 0
      for (let track = 0; track < 3; track++) {
        for (let i = 0; i < NUM_TIES_PER_TRACK; i++) {
          dummy.position.set(TRACK_CENTERS[track], TIE_Y, 10 - i * TIE_SPACING)
          dummy.updateMatrix()
          tiesRef.current.setMatrixAt(idx++, dummy.matrix)
        }
      }
      tiesRef.current.instanceMatrix.needsUpdate = true
    }
  }, [dummy])

  useFrame(() => {
    if (tiesGroupRef.current) {
      const mod = ((scrollOffset.current % TIE_SPACING) + TIE_SPACING) % TIE_SPACING
      tiesGroupRef.current.position.z = mod
    }
  })

  const railOffset = 0.65

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -450]} material={groundMaterial}>
        <planeGeometry args={[12, 1000]} />
      </mesh>

      <group ref={tiesGroupRef}>
        <instancedMesh ref={tiesRef} args={[tieGeometry, tieMaterial, TOTAL_TIES]} />
      </group>

      {TRACK_CENTERS.map((center, trackIdx) => (
        <group key={trackIdx}>
          <mesh position={[center - railOffset, RAIL_Y, -450]} material={railMaterial}>
            <boxGeometry args={[0.12, 0.14, 1000]} />
          </mesh>
          <mesh position={[center + railOffset, RAIL_Y, -450]} material={railMaterial}>
            <boxGeometry args={[0.12, 0.14, 1000]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { NUM_PILLARS, PILLAR_SPACING } from '../../game/constants'

export function Pillars({ scrollOffset }) {

  const pillarHeight = 8
  const pillarX = 4.5
  const pillarGeometrySolid = useMemo(() => new THREE.BoxGeometry(0.48, pillarHeight - 0.02, 0.48), [pillarHeight])
  const pillarGeometryWire = useMemo(() => new THREE.BoxGeometry(0.5, pillarHeight, 0.5), [pillarHeight])

  const archRadius = pillarX
  const archGeometry = useMemo(() => {
    const arch = new THREE.CylinderGeometry(archRadius, archRadius, PILLAR_SPACING * 0.98, 24, 1, true, Math.PI / 2, Math.PI)
    arch.rotateX(Math.PI / 2)
    return arch
  }, [archRadius])

  const archWireGeometry = useMemo(() => {
    const arch = new THREE.CylinderGeometry(archRadius + 0.02, archRadius + 0.02, PILLAR_SPACING * 0.98, 24, 1, true, Math.PI / 2, Math.PI)
    arch.rotateX(Math.PI / 2)
    return arch
  }, [archRadius])

  const pillarSolidMaterial = useMemo(() => new THREE.MeshBasicMaterial({
    color: 0xffffff,
    polygonOffset: true,
    polygonOffsetFactor: 2,
    polygonOffsetUnits: 2
  }), [])
  const pillarWireMaterial = useMemo(() => new THREE.MeshBasicMaterial({
    color: 0x000000,
    wireframe: true,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1
  }), [])

  const archSolidMaterial = useMemo(() => new THREE.MeshBasicMaterial({
    color: 0xdddddd,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: 2,
    polygonOffsetUnits: 2
  }), [])
  const archWireMaterial = useMemo(() => new THREE.MeshBasicMaterial({
    color: 0x000000,
    wireframe: true,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1
  }), [])

  const numPairs = Math.floor(NUM_PILLARS / 2)
  const pillarData = useMemo(() => {
    const pillars = []
    for (let i = 0; i < numPairs; i++) {
      const baseZ = 20 - i * PILLAR_SPACING
      pillars.push({ side: -pillarX, baseZ, pairIndex: i })
      pillars.push({ side: pillarX, baseZ, pairIndex: i })
    }
    return pillars
  }, [numPairs])

  const archData = useMemo(() => {
    return Array.from({ length: numPairs }, (_, i) => ({
      baseZ: 20 - i * PILLAR_SPACING
    }))
  }, [numPairs])

  const pillarRefs = useRef([])
  const archRefs = useRef([])
  const pairTotalLength = numPairs * PILLAR_SPACING

  useFrame(() => {
    const scroll = scrollOffset.current
    const scrollMod = scroll % pairTotalLength

    for (let i = 0; i < pillarData.length; i++) {
      const { baseZ } = pillarData[i]
      let z = baseZ + scrollMod

      if (z > 30) {
        z -= pairTotalLength
      } else if (z < 30 - pairTotalLength) {
        z += pairTotalLength
      }

      if (pillarRefs.current[i]) {
        pillarRefs.current[i].position.z = z
      }
    }

    for (let i = 0; i < archData.length; i++) {
      const { baseZ } = archData[i]
      let z = baseZ + scrollMod

      if (z > 30) {
        z -= pairTotalLength
      } else if (z < 30 - pairTotalLength) {
        z += pairTotalLength
      }

      if (archRefs.current[i]) {
        archRefs.current[i].position.z = z
      }
    }
  })

  return (
    <group frustumCulled={false}>
      {pillarData.map((data, i) => (
        <group
          key={`pillar-${i}`}
          ref={el => pillarRefs.current[i] = el}
          position={[data.side, pillarHeight / 2, data.baseZ]}
          frustumCulled={false}
        >
          <mesh geometry={pillarGeometrySolid} material={pillarSolidMaterial} frustumCulled={false} />
          <mesh geometry={pillarGeometryWire} material={pillarWireMaterial} frustumCulled={false} />
        </group>
      ))}

      {archData.map((data, i) => (
        <group
          key={`arch-${i}`}
          ref={el => archRefs.current[i] = el}
          position={[0, pillarHeight, data.baseZ]}
          frustumCulled={false}
        >
          <mesh geometry={archGeometry} material={archSolidMaterial} frustumCulled={false} />
          <mesh geometry={archWireGeometry} material={archWireMaterial} frustumCulled={false} />
        </group>
      ))}
    </group>
  )
}

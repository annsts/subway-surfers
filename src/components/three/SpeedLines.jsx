import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'

export function SpeedLines({ gameState }) {
  const groupRef = useRef()
  const linesRef = useRef([])
  const lineCount = 24

  const lines = useMemo(() => {
    const result = []
    for (let i = 0; i < lineCount; i++) {
      const angle = (i / lineCount) * Math.PI * 2
      const minRadius = 4
      const maxRadius = 12

      const innerX = Math.cos(angle) * minRadius
      const innerY = Math.sin(angle) * minRadius
      const outerX = Math.cos(angle) * maxRadius
      const outerY = Math.sin(angle) * maxRadius

      result.push({
        angle,
        innerX, innerY,
        outerX, outerY,
        offset: Math.random(),
        baseOpacity: 0.15 + Math.random() * 0.15
      })
    }
    return result
  }, [])

  useFrame((state, delta) => {
    if (!groupRef.current || !gameState?.current) return

    const { started, gameOver, speed } = gameState.current
    if (!started || gameOver) {
      groupRef.current.visible = false
      return
    }

    groupRef.current.visible = true

    const speedFactor = Math.min((speed - 15) / 25, 1)
    const intensity = Math.max(0, speedFactor)

    linesRef.current.forEach((line, i) => {
      if (!line) return

      const lineData = lines[i]
      const time = state.clock.elapsedTime * 3 + lineData.offset * Math.PI * 2

      const pulse = 0.5 + Math.sin(time) * 0.5
      const lengthFactor = intensity * pulse

      const positions = line.geometry.attributes.position.array
      const innerRadius = 4 + (1 - lengthFactor) * 2
      const outerRadius = 6 + lengthFactor * 8

      positions[0] = Math.cos(lineData.angle) * innerRadius
      positions[1] = Math.sin(lineData.angle) * innerRadius
      positions[3] = Math.cos(lineData.angle) * outerRadius
      positions[4] = Math.sin(lineData.angle) * outerRadius

      line.geometry.attributes.position.needsUpdate = true
      line.material.opacity = lineData.baseOpacity * intensity * (0.5 + pulse * 0.5)
    })
  })

  return (
    <group ref={groupRef} position={[0, 4, 10]}>
      {lines.map((lineData, i) => (
        <line
          key={i}
          ref={el => linesRef.current[i] = el}
        >
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={2}
              array={new Float32Array([
                lineData.innerX, lineData.innerY, 0,
                lineData.outerX, lineData.outerY, 0
              ])}
              itemSize={3}
            />
          </bufferGeometry>
          <lineBasicMaterial
            color={0xffffff}
            transparent
            opacity={0}
            linewidth={1}
          />
        </line>
      ))}
    </group>
  )
}

import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { LANES } from '../../game/constants'

export function ParticleTrail({ gameState }) {
  const pointsRef = useRef()
  const particleCount = 150

  const { positions, velocities, lifetimes } = useMemo(() => {
    const positions = new Float32Array(particleCount * 3)
    const velocities = []
    const lifetimes = []

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = 0
      positions[i * 3 + 1] = -100
      positions[i * 3 + 2] = 0
      velocities.push({ x: 0, y: 0, z: 0 })
      lifetimes.push(0)
    }

    return { positions, velocities, lifetimes }
  }, [])

  const nextParticle = useRef(0)
  const spawnTimer = useRef(0)

  useFrame((state, delta) => {
    if (!pointsRef.current || !gameState?.current) return

    const { started, gameOver, playerLane, jumpHeight, speed } = gameState.current
    if (!started || gameOver) return

    const geometry = pointsRef.current.geometry
    const posArray = geometry.attributes.position.array

    spawnTimer.current += delta
    const spawnRate = 0.015

    while (spawnTimer.current > spawnRate) {
      spawnTimer.current -= spawnRate

      const idx = nextParticle.current
      const i3 = idx * 3

      const playerX = LANES[playerLane + 1]
      posArray[i3] = playerX + (Math.random() - 0.5) * 0.4
      posArray[i3 + 1] = jumpHeight + 0.5 + Math.random() * 1.5
      posArray[i3 + 2] = 2 + Math.random() * 2

      velocities[idx] = {
        x: (Math.random() - 0.5) * 2,
        y: (Math.random() - 0.3) * 1.5,
        z: speed * 0.3 + Math.random() * 3
      }
      lifetimes[idx] = 1.0

      nextParticle.current = (nextParticle.current + 1) % particleCount
    }

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3

      if (lifetimes[i] > 0) {
        posArray[i3] += velocities[i].x * delta
        posArray[i3 + 1] += velocities[i].y * delta
        posArray[i3 + 2] += velocities[i].z * delta

        velocities[i].y -= delta * 3
        lifetimes[i] -= delta * 1.5

        if (lifetimes[i] <= 0) {
          posArray[i3 + 1] = -100
        }
      }
    }

    geometry.attributes.position.needsUpdate = true
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particleCount}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.08}
        color={0xFF8BCA}
        transparent
        opacity={0.8}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  )
}

export function SpeedParticles({ gameState }) {
  const pointsRef = useRef()
  const particleCount = 100

  const { positions, velocities } = useMemo(() => {
    const positions = new Float32Array(particleCount * 3)
    const velocities = []

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 10
      positions[i * 3 + 1] = Math.random() * 8 + 1
      positions[i * 3 + 2] = Math.random() * -100
      velocities.push(5 + Math.random() * 10)
    }

    return { positions, velocities }
  }, [])

  useFrame((state, delta) => {
    if (!pointsRef.current || !gameState?.current) return

    const { started, gameOver, speed } = gameState.current
    if (!started || gameOver) return

    const geometry = pointsRef.current.geometry
    const posArray = geometry.attributes.position.array

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3

      posArray[i3 + 2] += (velocities[i] + speed * 0.5) * delta

      if (posArray[i3 + 2] > 15) {
        posArray[i3] = (Math.random() - 0.5) * 10
        posArray[i3 + 1] = Math.random() * 8 + 1
        posArray[i3 + 2] = -80 - Math.random() * 20
        velocities[i] = 5 + Math.random() * 10
      }
    }

    geometry.attributes.position.needsUpdate = true
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particleCount}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.04}
        color={0xffffff}
        transparent
        opacity={0.4}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  )
}

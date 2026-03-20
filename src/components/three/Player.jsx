import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { LANES } from '../../game/constants'
import {
  pinkWireframeMaterial,
  baseFillMaterial,
  blackMaterial,
  grayMaterial,
  grayWireframeMaterial,
  wireframeOverlayMaterial
} from '../../game/materials'

export function Player({ gameState }) {
  const groupRef = useRef()
  const legLeftRef = useRef()
  const legRightRef = useRef()
  const armLeftRef = useRef()
  const armRightRef = useRef()
  const swordRef = useRef()
  const wingLeftRef = useRef()
  const wingRightRef = useRef()
  const capeSegmentRefs = useRef([])
  const forearmLeftRef = useRef()
  const forearmRightRef = useRef()
  const shinLeftRef = useRef()
  const shinRightRef = useRef()
  const footLeftRef = useRef()
  const footRightRef = useRef()

  useFrame((state, delta) => {
    if (!groupRef.current || !gameState.current) return

    const { playerLane, jumpHeight, started, gameOver, isJumping, jumpVelocity } = gameState.current
    const running = started && !gameOver

    const targetX = LANES[playerLane + 1]
    groupRef.current.position.x = targetX
    groupRef.current.position.y = jumpHeight + 0.6

    const t = state.clock.elapsedTime

    if (running) {
      const runSpeed = 12
      const runT = t * runSpeed
      const leftPhase = (runT / (Math.PI * 2)) % 1
      const rightPhase = (leftPhase + 0.5) % 1

      const bounce = Math.abs(Math.sin(runT)) * 0.05
      const forwardLean = -0.18
      const hipDrop = Math.sin(runT) * 0.03

      groupRef.current.position.y = jumpHeight + 0.6 + bounce
      groupRef.current.position.z = 0
      groupRef.current.rotation.x = forwardLean
      groupRef.current.rotation.z = hipDrop

      const legAngleCurve = (phase) => {
        if (phase < 0.4) {
          const swingT = phase / 0.4
          return 0.7 * (1 - Math.pow(1 - swingT, 2)) - 0.3
        } else {
          const stanceT = (phase - 0.4) / 0.6
          return 0.4 - stanceT * 1.1
        }
      }

      const leftLegAngle = legAngleCurve(leftPhase)
      const rightLegAngle = legAngleCurve(rightPhase)

      if (legLeftRef.current) legLeftRef.current.rotation.x = leftLegAngle
      if (legRightRef.current) legRightRef.current.rotation.x = rightLegAngle

      const kneeBendCurve = (phase) => {
        if (phase < 0.25) {
          const t = phase / 0.25
          return -1.4 * Math.sin(t * Math.PI)
        } else if (phase < 0.4) {
          const t = (phase - 0.25) / 0.15
          return -1.4 * (1 - t) * 0.3
        } else if (phase < 0.85) {
          return -0.1
        } else {
          const t = (phase - 0.85) / 0.15
          return -0.8 * t
        }
      }

      if (shinLeftRef.current) shinLeftRef.current.rotation.x = kneeBendCurve(leftPhase)
      if (shinRightRef.current) shinRightRef.current.rotation.x = kneeBendCurve(rightPhase)

      const footAngleCurve = (phase) => {
        if (phase < 0.3) return 0.4
        else if (phase < 0.45) return 0.4 - ((phase - 0.3) / 0.15) * 0.5
        else if (phase < 0.9) return -0.1
        else return -0.1 - ((phase - 0.9) / 0.1) * 0.4
      }

      if (footLeftRef.current) footLeftRef.current.rotation.x = footAngleCurve(leftPhase)
      if (footRightRef.current) footRightRef.current.rotation.x = footAngleCurve(rightPhase)

      const armSwingL = -leftLegAngle * 0.9
      if (armLeftRef.current) {
        armLeftRef.current.rotation.x = armSwingL
        armLeftRef.current.rotation.z = 0.15
      }

      const armSwingR = -rightLegAngle * 0.9
      if (armRightRef.current) {
        armRightRef.current.rotation.x = armSwingR
        armRightRef.current.rotation.z = -0.15
      }

      if (forearmLeftRef.current) {
        forearmLeftRef.current.rotation.x = 1.3 + armSwingL * 0.4
      }
      if (forearmRightRef.current) {
        forearmRightRef.current.rotation.x = 1.3 + armSwingR * 0.4
      }
    } else {
      const breathe = Math.sin(t * 2) * 0.02
      const sway = Math.sin(t * 1.5) * 0.015

      groupRef.current.position.z = 0
      groupRef.current.rotation.x = 0
      groupRef.current.rotation.z = sway
      groupRef.current.scale.y = 1 + breathe

      if (legLeftRef.current) legLeftRef.current.rotation.x = 0
      if (legRightRef.current) legRightRef.current.rotation.x = 0

      if (armLeftRef.current) {
        armLeftRef.current.rotation.x = Math.sin(t * 1.2) * 0.08
        armLeftRef.current.rotation.z = 0
      }
      if (armRightRef.current) {
        armRightRef.current.rotation.x = Math.sin(t * 1.2 + 0.5) * 0.08
        armRightRef.current.rotation.z = 0
      }
      if (forearmLeftRef.current) forearmLeftRef.current.rotation.x = 0.2 + Math.sin(t * 1.5) * 0.05
      if (forearmRightRef.current) forearmRightRef.current.rotation.x = 0.2 + Math.sin(t * 1.5 + 0.3) * 0.05

      if (shinLeftRef.current) shinLeftRef.current.rotation.x = 0
      if (shinRightRef.current) shinRightRef.current.rotation.x = 0
      if (footLeftRef.current) footLeftRef.current.rotation.x = 0
      if (footRightRef.current) footRightRef.current.rotation.x = 0
    }

    const inAir = isJumping || Math.abs(jumpVelocity) > 0.5

    if (inAir) {
      const velNorm = Math.max(-1, Math.min(1, jumpVelocity * 0.15))
      const breathe = Math.sin(t * 2.5) * 0.06
      const spreadAmount = 0.25 + (1 - velNorm) * 0.15
      const liftAngle = velNorm * 0.12 + breathe
      const tiltBack = velNorm * 0.08

      if (wingLeftRef.current) {
        wingLeftRef.current.rotation.y = -spreadAmount
        wingLeftRef.current.rotation.z = 0.1 + liftAngle
        wingLeftRef.current.rotation.x = tiltBack
      }
      if (wingRightRef.current) {
        wingRightRef.current.rotation.y = spreadAmount
        wingRightRef.current.rotation.z = -0.1 - liftAngle
        wingRightRef.current.rotation.x = tiltBack
      }
    } else if (running) {
      const runCycle = t * 12
      const strideInfluence = Math.sin(runCycle) * 0.04
      const breathe = Math.sin(t * 2) * 0.02

      if (wingLeftRef.current) {
        wingLeftRef.current.rotation.y = -0.15
        wingLeftRef.current.rotation.z = 0.05 + strideInfluence + breathe
        wingLeftRef.current.rotation.x = 0.1
      }
      if (wingRightRef.current) {
        wingRightRef.current.rotation.y = 0.15
        wingRightRef.current.rotation.z = -0.05 - strideInfluence - breathe
        wingRightRef.current.rotation.x = 0.1
      }
    } else {
      const breathe = Math.sin(t * 1.5) * 0.06
      const sway = Math.sin(t * 0.7) * 0.03

      if (wingLeftRef.current) {
        wingLeftRef.current.rotation.y = -0.2 + sway
        wingLeftRef.current.rotation.z = 0.1 + breathe
        wingLeftRef.current.rotation.x = 0
      }
      if (wingRightRef.current) {
        wingRightRef.current.rotation.y = 0.2 - sway
        wingRightRef.current.rotation.z = -0.1 - breathe
        wingRightRef.current.rotation.x = 0
      }
    }

    capeSegmentRefs.current.forEach((ref, i) => {
      if (ref) {
        const delay = i * 0.4
        const baseWave = Math.sin(t * 3 - delay) * 0.1
        const sideWave = Math.sin(t * 2.5 - delay * 0.8) * 0.06

        if (running) {
          ref.rotation.x = -0.3 - Math.abs(Math.sin(t * 8 - delay)) * 0.2 - i * 0.03
          ref.rotation.z = Math.sin(t * 6 - delay * 1.2) * 0.08
        } else {
          ref.rotation.x = -0.1 - Math.abs(baseWave)
          ref.rotation.z = sideWave
        }
      }
    })
  })

  return (
    <group ref={groupRef} position={[0, 0.6, 0]}>
      <mesh position={[0, 2.05, 0]} material={baseFillMaterial} scale={[0.85, 1, 0.9]}>
        <sphereGeometry args={[0.14, 16, 12]} />
      </mesh>
      <mesh position={[0, 2.05, 0]} material={pinkWireframeMaterial} scale={[0.85, 1, 0.9]}>
        <sphereGeometry args={[0.14, 16, 12]} />
      </mesh>

      <mesh position={[0, 2.12, 0]} material={grayMaterial} scale={[1.1, 1.15, 1.1]}>
        <sphereGeometry args={[0.16, 12, 10]} />
      </mesh>
      <mesh position={[0, 2.12, 0]} material={grayWireframeMaterial} scale={[1.1, 1.15, 1.1]}>
        <sphereGeometry args={[0.16, 12, 10]} />
      </mesh>

      <mesh position={[0, 2.27, 0]} material={grayMaterial}>
        <cylinderGeometry args={[0.12, 0.14, 0.06, 8]} />
      </mesh>
      <mesh position={[0, 2.27, 0]} material={grayWireframeMaterial}>
        <cylinderGeometry args={[0.12, 0.14, 0.06, 8]} />
      </mesh>

      {[...Array(8)].map((_, i) => {
        const angle = (i / 8) * Math.PI * 2
        const x = Math.sin(angle) * 0.18
        const z = Math.cos(angle) * 0.18
        const rotZ = -angle + Math.PI / 2
        return (
          <group key={`thorn-${i}`}>
            <mesh position={[x, 2.18, z]} rotation={[0.4, angle, rotZ]} material={baseFillMaterial}>
              <coneGeometry args={[0.02, 0.12, 4]} />
            </mesh>
            <mesh position={[x, 2.18, z]} rotation={[0.4, angle, rotZ]} material={wireframeOverlayMaterial}>
              <coneGeometry args={[0.02, 0.12, 4]} />
            </mesh>
          </group>
        )
      })}

      <mesh position={[0, 2.08, 0.15]} material={blackMaterial} scale={[2.5, 0.15, 0.1]}>
        <boxGeometry args={[0.12, 0.03, 0.02]} />
      </mesh>

      <mesh position={[-0.06, 2.0, 0.16]} material={blackMaterial}>
        <boxGeometry args={[0.008, 0.06, 0.02]} />
      </mesh>
      <mesh position={[-0.03, 2.0, 0.17]} material={blackMaterial}>
        <boxGeometry args={[0.008, 0.06, 0.02]} />
      </mesh>
      <mesh position={[0.03, 2.0, 0.17]} material={blackMaterial}>
        <boxGeometry args={[0.008, 0.06, 0.02]} />
      </mesh>
      <mesh position={[0.06, 2.0, 0.16]} material={blackMaterial}>
        <boxGeometry args={[0.008, 0.06, 0.02]} />
      </mesh>

      <mesh position={[0, 1.92, -0.02]} material={grayMaterial} scale={[1.2, 0.6, 1.0]}>
        <cylinderGeometry args={[0.12, 0.16, 0.12, 10]} />
      </mesh>
      <mesh position={[0, 1.92, -0.02]} material={grayWireframeMaterial} scale={[1.2, 0.6, 1.0]}>
        <cylinderGeometry args={[0.12, 0.16, 0.12, 10]} />
      </mesh>

      <mesh position={[0, 2.22, -0.02]} material={grayMaterial} rotation={[0.3, 0, 0]}>
        <boxGeometry args={[0.025, 0.15, 0.22]} />
      </mesh>
      <mesh position={[0, 2.22, -0.02]} material={grayWireframeMaterial} rotation={[0.3, 0, 0]}>
        <boxGeometry args={[0.025, 0.15, 0.22]} />
      </mesh>

      <mesh position={[-0.2, 1.72, 0.22]} material={baseFillMaterial} rotation={[0, 0, 0.3]}>
        <torusGeometry args={[0.04, 0.012, 8, 8]} />
      </mesh>
      <mesh position={[-0.2, 1.72, 0.22]} material={wireframeOverlayMaterial} rotation={[0, 0, 0.3]}>
        <torusGeometry args={[0.04, 0.012, 8, 8]} />
      </mesh>
      <mesh position={[-0.22, 1.64, 0.24]} material={baseFillMaterial} rotation={[0.3, 0.2, 0]}>
        <octahedronGeometry args={[0.035, 0]} />
      </mesh>
      <mesh position={[-0.22, 1.64, 0.24]} material={wireframeOverlayMaterial} rotation={[0.3, 0.2, 0]}>
        <octahedronGeometry args={[0.035, 0]} />
      </mesh>
      <mesh position={[-0.2, 1.55, 0.26]} material={baseFillMaterial} rotation={[0, 0, 0.2]}>
        <torusGeometry args={[0.04, 0.012, 8, 8]} />
      </mesh>
      <mesh position={[-0.2, 1.55, 0.26]} material={wireframeOverlayMaterial} rotation={[0, 0, 0.2]}>
        <torusGeometry args={[0.04, 0.012, 8, 8]} />
      </mesh>
      <mesh position={[-0.15, 1.47, 0.27]} material={baseFillMaterial} rotation={[0.2, -0.1, 0.3]}>
        <octahedronGeometry args={[0.035, 0]} />
      </mesh>
      <mesh position={[-0.15, 1.47, 0.27]} material={wireframeOverlayMaterial} rotation={[0.2, -0.1, 0.3]}>
        <octahedronGeometry args={[0.035, 0]} />
      </mesh>
      <mesh position={[-0.08, 1.4, 0.28]} material={baseFillMaterial} rotation={[0, 0, 0.1]}>
        <torusGeometry args={[0.04, 0.012, 8, 8]} />
      </mesh>
      <mesh position={[-0.08, 1.4, 0.28]} material={wireframeOverlayMaterial} rotation={[0, 0, 0.1]}>
        <torusGeometry args={[0.04, 0.012, 8, 8]} />
      </mesh>

      <mesh position={[0.2, 1.72, 0.22]} material={baseFillMaterial} rotation={[0, 0, -0.3]}>
        <torusGeometry args={[0.04, 0.012, 8, 8]} />
      </mesh>
      <mesh position={[0.2, 1.72, 0.22]} material={wireframeOverlayMaterial} rotation={[0, 0, -0.3]}>
        <torusGeometry args={[0.04, 0.012, 8, 8]} />
      </mesh>
      <mesh position={[0.22, 1.64, 0.24]} material={baseFillMaterial} rotation={[0.3, -0.2, 0]}>
        <octahedronGeometry args={[0.035, 0]} />
      </mesh>
      <mesh position={[0.22, 1.64, 0.24]} material={wireframeOverlayMaterial} rotation={[0.3, -0.2, 0]}>
        <octahedronGeometry args={[0.035, 0]} />
      </mesh>
      <mesh position={[0.2, 1.55, 0.26]} material={baseFillMaterial} rotation={[0, 0, -0.2]}>
        <torusGeometry args={[0.04, 0.012, 8, 8]} />
      </mesh>
      <mesh position={[0.2, 1.55, 0.26]} material={wireframeOverlayMaterial} rotation={[0, 0, -0.2]}>
        <torusGeometry args={[0.04, 0.012, 8, 8]} />
      </mesh>
      <mesh position={[0.15, 1.47, 0.27]} material={baseFillMaterial} rotation={[0.2, 0.1, -0.3]}>
        <octahedronGeometry args={[0.035, 0]} />
      </mesh>
      <mesh position={[0.15, 1.47, 0.27]} material={wireframeOverlayMaterial} rotation={[0.2, 0.1, -0.3]}>
        <octahedronGeometry args={[0.035, 0]} />
      </mesh>
      <mesh position={[0.08, 1.4, 0.28]} material={baseFillMaterial} rotation={[0, 0, -0.1]}>
        <torusGeometry args={[0.04, 0.012, 8, 8]} />
      </mesh>
      <mesh position={[0.08, 1.4, 0.28]} material={wireframeOverlayMaterial} rotation={[0, 0, -0.1]}>
        <torusGeometry args={[0.04, 0.012, 8, 8]} />
      </mesh>

      <mesh position={[0, 1.32, 0.29]} material={baseFillMaterial}>
        <torusGeometry args={[0.06, 0.015, 8, 8]} />
      </mesh>
      <mesh position={[0, 1.32, 0.29]} material={wireframeOverlayMaterial}>
        <torusGeometry args={[0.06, 0.015, 8, 8]} />
      </mesh>
      <mesh position={[0, 1.32, 0.3]} material={baseFillMaterial} rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[0.07, 0.07, 0.015]} />
      </mesh>
      <mesh position={[0, 1.32, 0.3]} material={wireframeOverlayMaterial} rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[0.07, 0.07, 0.015]} />
      </mesh>
      <mesh position={[0, 1.32, 0.31]} material={baseFillMaterial}>
        <sphereGeometry args={[0.02, 8, 8]} />
      </mesh>
      <mesh position={[0, 1.32, 0.31]} material={wireframeOverlayMaterial}>
        <sphereGeometry args={[0.02, 8, 8]} />
      </mesh>

      <mesh position={[0, 1.88, 0]} material={baseFillMaterial}>
        <cylinderGeometry args={[0.04, 0.06, 0.12, 8]} />
      </mesh>
      <mesh position={[0, 1.88, 0]} material={pinkWireframeMaterial}>
        <cylinderGeometry args={[0.04, 0.06, 0.12, 8]} />
      </mesh>

      <mesh position={[0, 1.75, 0]} material={grayMaterial} scale={[1, 0.45, 0.75]}>
        <sphereGeometry args={[0.3, 10, 8]} />
      </mesh>
      <mesh position={[0, 1.75, 0]} material={grayWireframeMaterial} scale={[1, 0.45, 0.75]}>
        <sphereGeometry args={[0.3, 10, 8]} />
      </mesh>

      <mesh position={[-0.28, 1.8, 0]} rotation={[0, 0, 0.5]} material={baseFillMaterial}>
        <coneGeometry args={[0.04, 0.15, 4]} />
      </mesh>
      <mesh position={[-0.28, 1.8, 0]} rotation={[0, 0, 0.5]} material={wireframeOverlayMaterial}>
        <coneGeometry args={[0.04, 0.15, 4]} />
      </mesh>
      <mesh position={[-0.32, 1.72, 0.06]} rotation={[0.3, 0, 0.7]} material={baseFillMaterial}>
        <coneGeometry args={[0.025, 0.1, 4]} />
      </mesh>
      <mesh position={[-0.32, 1.72, 0.06]} rotation={[0.3, 0, 0.7]} material={wireframeOverlayMaterial}>
        <coneGeometry args={[0.025, 0.1, 4]} />
      </mesh>
      <mesh position={[-0.32, 1.72, -0.06]} rotation={[-0.3, 0, 0.7]} material={baseFillMaterial}>
        <coneGeometry args={[0.025, 0.1, 4]} />
      </mesh>
      <mesh position={[-0.32, 1.72, -0.06]} rotation={[-0.3, 0, 0.7]} material={wireframeOverlayMaterial}>
        <coneGeometry args={[0.025, 0.1, 4]} />
      </mesh>
      <mesh position={[0.28, 1.8, 0]} rotation={[0, 0, -0.5]} material={baseFillMaterial}>
        <coneGeometry args={[0.04, 0.15, 4]} />
      </mesh>
      <mesh position={[0.28, 1.8, 0]} rotation={[0, 0, -0.5]} material={wireframeOverlayMaterial}>
        <coneGeometry args={[0.04, 0.15, 4]} />
      </mesh>
      <mesh position={[0.32, 1.72, 0.06]} rotation={[0.3, 0, -0.7]} material={baseFillMaterial}>
        <coneGeometry args={[0.025, 0.1, 4]} />
      </mesh>
      <mesh position={[0.32, 1.72, 0.06]} rotation={[0.3, 0, -0.7]} material={wireframeOverlayMaterial}>
        <coneGeometry args={[0.025, 0.1, 4]} />
      </mesh>
      <mesh position={[0.32, 1.72, -0.06]} rotation={[-0.3, 0, -0.7]} material={baseFillMaterial}>
        <coneGeometry args={[0.025, 0.1, 4]} />
      </mesh>
      <mesh position={[0.32, 1.72, -0.06]} rotation={[-0.3, 0, -0.7]} material={wireframeOverlayMaterial}>
        <coneGeometry args={[0.025, 0.1, 4]} />
      </mesh>

      <mesh position={[0, 1.5, 0]} material={grayMaterial}>
        <cylinderGeometry args={[0.14, 0.2, 0.35, 10]} />
      </mesh>
      <mesh position={[0, 1.5, 0]} material={grayWireframeMaterial}>
        <cylinderGeometry args={[0.14, 0.2, 0.35, 10]} />
      </mesh>

      <mesh position={[0, 1.2, 0]} material={baseFillMaterial}>
        <cylinderGeometry args={[0.1, 0.14, 0.35, 10]} />
      </mesh>
      <mesh position={[0, 1.2, 0]} material={pinkWireframeMaterial}>
        <cylinderGeometry args={[0.1, 0.14, 0.35, 10]} />
      </mesh>

      <mesh position={[0, 0.98, 0]} material={baseFillMaterial} scale={[1, 0.5, 0.8]}>
        <sphereGeometry args={[0.16, 10, 8]} />
      </mesh>
      <mesh position={[0, 0.98, 0]} material={pinkWireframeMaterial} scale={[1, 0.5, 0.8]}>
        <sphereGeometry args={[0.16, 10, 8]} />
      </mesh>

      <mesh position={[0, 1.05, 0]} material={grayMaterial}>
        <cylinderGeometry args={[0.15, 0.17, 0.1, 10]} />
      </mesh>
      <mesh position={[0, 1.05, 0]} material={grayWireframeMaterial}>
        <cylinderGeometry args={[0.15, 0.17, 0.1, 10]} />
      </mesh>

      <mesh position={[0, 0.97, 0]} material={grayMaterial}>
        <cylinderGeometry args={[0.17, 0.17, 0.1, 10]} />
      </mesh>
      <mesh position={[0, 0.97, 0]} material={grayWireframeMaterial}>
        <cylinderGeometry args={[0.17, 0.17, 0.1, 10]} />
      </mesh>

      <mesh position={[0, 0.82, 0.09]} rotation={[0.25, 0, 0]} material={grayMaterial}>
        <boxGeometry args={[0.12, 0.22, 0.02]} />
      </mesh>
      <mesh position={[0, 0.82, 0.09]} rotation={[0.25, 0, 0]} material={grayWireframeMaterial}>
        <boxGeometry args={[0.12, 0.22, 0.02]} />
      </mesh>
      <mesh position={[-0.1, 0.81, 0.06]} rotation={[0.2, 0.3, 0.1]} material={grayMaterial}>
        <boxGeometry args={[0.1, 0.2, 0.02]} />
      </mesh>
      <mesh position={[-0.1, 0.81, 0.06]} rotation={[0.2, 0.3, 0.1]} material={grayWireframeMaterial}>
        <boxGeometry args={[0.1, 0.2, 0.02]} />
      </mesh>
      <mesh position={[0.1, 0.81, 0.06]} rotation={[0.2, -0.3, -0.1]} material={grayMaterial}>
        <boxGeometry args={[0.1, 0.2, 0.02]} />
      </mesh>
      <mesh position={[0.1, 0.81, 0.06]} rotation={[0.2, -0.3, -0.1]} material={grayWireframeMaterial}>
        <boxGeometry args={[0.1, 0.2, 0.02]} />
      </mesh>

      <mesh position={[-0.16, 0.82, 0]} rotation={[0.1, 0.5, 0.15]} material={grayMaterial}>
        <boxGeometry args={[0.08, 0.2, 0.02]} />
      </mesh>
      <mesh position={[-0.16, 0.82, 0]} rotation={[0.1, 0.5, 0.15]} material={grayWireframeMaterial}>
        <boxGeometry args={[0.08, 0.2, 0.02]} />
      </mesh>
      <mesh position={[0.16, 0.82, 0]} rotation={[0.1, -0.5, -0.15]} material={grayMaterial}>
        <boxGeometry args={[0.08, 0.2, 0.02]} />
      </mesh>
      <mesh position={[0.16, 0.82, 0]} rotation={[0.1, -0.5, -0.15]} material={grayWireframeMaterial}>
        <boxGeometry args={[0.08, 0.2, 0.02]} />
      </mesh>

      <mesh position={[0, 0.85, -0.08]} rotation={[-0.15, 0, 0]} material={grayMaterial}>
        <boxGeometry args={[0.22, 0.16, 0.02]} />
      </mesh>
      <mesh position={[0, 0.85, -0.08]} rotation={[-0.15, 0, 0]} material={grayWireframeMaterial}>
        <boxGeometry args={[0.22, 0.16, 0.02]} />
      </mesh>

      {[...Array(8)].map((_, i) => {
        const angle = (i / 8) * Math.PI * 2
        const x = Math.sin(angle) * 0.17
        const z = Math.cos(angle) * 0.17
        return (
          <group key={`rivet-${i}`}>
            <mesh position={[x, 0.97, z]} material={baseFillMaterial}>
              <sphereGeometry args={[0.015, 6, 6]} />
            </mesh>
            <mesh position={[x, 0.97, z]} material={wireframeOverlayMaterial}>
              <sphereGeometry args={[0.015, 6, 6]} />
            </mesh>
          </group>
        )
      })}

      <group ref={armLeftRef} position={[-0.28, 1.72, 0]}>
        <mesh position={[0, 0, 0]} material={pinkWireframeMaterial}>
          <sphereGeometry args={[0.045, 6, 6]} />
        </mesh>
        <mesh position={[0, -0.16, 0]} material={baseFillMaterial}>
          <cylinderGeometry args={[0.035, 0.05, 0.28, 8]} />
        </mesh>
        <mesh position={[0, -0.16, 0]} material={pinkWireframeMaterial}>
          <cylinderGeometry args={[0.035, 0.05, 0.28, 8]} />
        </mesh>
        <mesh position={[0, -0.32, 0]} material={pinkWireframeMaterial}>
          <sphereGeometry args={[0.045, 6, 6]} />
        </mesh>
        <group ref={forearmLeftRef} position={[0, -0.32, 0]}>
          <mesh position={[0, -0.15, 0]} material={baseFillMaterial}>
            <cylinderGeometry args={[0.025, 0.035, 0.26, 8]} />
          </mesh>
          <mesh position={[0, -0.15, 0]} material={pinkWireframeMaterial}>
            <cylinderGeometry args={[0.025, 0.035, 0.26, 8]} />
          </mesh>
          <mesh position={[0, -0.3, 0]} material={pinkWireframeMaterial}>
            <sphereGeometry args={[0.03, 6, 6]} />
          </mesh>
        </group>
      </group>

      <group ref={armRightRef} position={[0.28, 1.72, 0]}>
        <mesh position={[0, 0, 0]} material={pinkWireframeMaterial}>
          <sphereGeometry args={[0.045, 6, 6]} />
        </mesh>
        <mesh position={[0, -0.16, 0]} material={baseFillMaterial}>
          <cylinderGeometry args={[0.035, 0.05, 0.28, 8]} />
        </mesh>
        <mesh position={[0, -0.16, 0]} material={pinkWireframeMaterial}>
          <cylinderGeometry args={[0.035, 0.05, 0.28, 8]} />
        </mesh>
        <mesh position={[0, -0.32, 0]} material={pinkWireframeMaterial}>
          <sphereGeometry args={[0.045, 6, 6]} />
        </mesh>
        <group ref={forearmRightRef} position={[0, -0.32, 0]}>
          <mesh position={[0, -0.15, 0]} material={baseFillMaterial}>
            <cylinderGeometry args={[0.025, 0.035, 0.26, 8]} />
          </mesh>
          <mesh position={[0, -0.15, 0]} material={pinkWireframeMaterial}>
            <cylinderGeometry args={[0.025, 0.035, 0.26, 8]} />
          </mesh>
          <mesh position={[0, -0.3, 0]} material={pinkWireframeMaterial}>
            <sphereGeometry args={[0.03, 6, 6]} />
          </mesh>
        </group>
      </group>

      <group ref={legLeftRef} position={[-0.09, 0.85, 0]}>
        <mesh position={[0, 0, 0]} material={pinkWireframeMaterial}>
          <sphereGeometry args={[0.055, 6, 6]} />
        </mesh>
        <mesh position={[0, -0.22, 0]} material={baseFillMaterial}>
          <cylinderGeometry args={[0.045, 0.07, 0.38, 8]} />
        </mesh>
        <mesh position={[0, -0.22, 0]} material={pinkWireframeMaterial}>
          <cylinderGeometry args={[0.045, 0.07, 0.38, 8]} />
        </mesh>
        <mesh position={[0, -0.43, 0]} material={pinkWireframeMaterial}>
          <sphereGeometry args={[0.055, 6, 6]} />
        </mesh>
        <group ref={shinLeftRef} position={[0, -0.43, 0]}>
          <mesh position={[0, -0.24, 0]} material={grayMaterial}>
            <cylinderGeometry args={[0.04, 0.055, 0.42, 8]} />
          </mesh>
          <mesh position={[0, -0.24, 0]} material={grayWireframeMaterial}>
            <cylinderGeometry args={[0.04, 0.055, 0.42, 8]} />
          </mesh>
          <mesh position={[0, -0.47, 0]} material={pinkWireframeMaterial}>
            <sphereGeometry args={[0.04, 6, 6]} />
          </mesh>
          <group ref={footLeftRef} position={[0, -0.47, 0]}>
            <mesh position={[0, -0.05, 0.02]} material={baseFillMaterial}>
              <boxGeometry args={[0.1, 0.12, 0.12]} />
            </mesh>
            <mesh position={[0, -0.05, 0.02]} material={wireframeOverlayMaterial}>
              <boxGeometry args={[0.1, 0.12, 0.12]} />
            </mesh>
            <mesh position={[0, -0.13, -0.08]} material={baseFillMaterial}>
              <boxGeometry args={[0.12, 0.08, 0.2]} />
            </mesh>
            <mesh position={[0, -0.13, -0.08]} material={wireframeOverlayMaterial}>
              <boxGeometry args={[0.12, 0.08, 0.2]} />
            </mesh>
            <mesh position={[0, -0.23, -0.06]} material={baseFillMaterial}>
              <boxGeometry args={[0.14, 0.12, 0.26]} />
            </mesh>
            <mesh position={[0, -0.23, -0.06]} material={wireframeOverlayMaterial}>
              <boxGeometry args={[0.14, 0.12, 0.26]} />
            </mesh>
            <mesh position={[0, -0.19, -0.2]} material={grayMaterial}>
              <boxGeometry args={[0.11, 0.12, 0.08]} />
            </mesh>
            <mesh position={[0, -0.19, -0.2]} material={grayWireframeMaterial}>
              <boxGeometry args={[0.11, 0.12, 0.08]} />
            </mesh>
            <mesh position={[0, -0.25, 0.06]} material={grayMaterial}>
              <boxGeometry args={[0.12, 0.08, 0.1]} />
            </mesh>
            <mesh position={[0, -0.25, 0.06]} material={grayWireframeMaterial}>
              <boxGeometry args={[0.12, 0.08, 0.1]} />
            </mesh>
          </group>
        </group>
      </group>

      <group ref={legRightRef} position={[0.09, 0.85, 0]}>
        <mesh position={[0, 0, 0]} material={pinkWireframeMaterial}>
          <sphereGeometry args={[0.055, 6, 6]} />
        </mesh>
        <mesh position={[0, -0.22, 0]} material={baseFillMaterial}>
          <cylinderGeometry args={[0.045, 0.07, 0.38, 8]} />
        </mesh>
        <mesh position={[0, -0.22, 0]} material={pinkWireframeMaterial}>
          <cylinderGeometry args={[0.045, 0.07, 0.38, 8]} />
        </mesh>
        <mesh position={[0, -0.43, 0]} material={pinkWireframeMaterial}>
          <sphereGeometry args={[0.055, 6, 6]} />
        </mesh>
        <group ref={shinRightRef} position={[0, -0.43, 0]}>
          <mesh position={[0, -0.24, 0]} material={grayMaterial}>
            <cylinderGeometry args={[0.04, 0.055, 0.42, 8]} />
          </mesh>
          <mesh position={[0, -0.24, 0]} material={grayWireframeMaterial}>
            <cylinderGeometry args={[0.04, 0.055, 0.42, 8]} />
          </mesh>
          <mesh position={[0, -0.47, 0]} material={pinkWireframeMaterial}>
            <sphereGeometry args={[0.04, 6, 6]} />
          </mesh>
          <group ref={footRightRef} position={[0, -0.47, 0]}>
            <mesh position={[0, -0.05, 0.02]} material={baseFillMaterial}>
              <boxGeometry args={[0.1, 0.12, 0.12]} />
            </mesh>
            <mesh position={[0, -0.05, 0.02]} material={wireframeOverlayMaterial}>
              <boxGeometry args={[0.1, 0.12, 0.12]} />
            </mesh>
            <mesh position={[0, -0.13, -0.08]} material={baseFillMaterial}>
              <boxGeometry args={[0.12, 0.08, 0.2]} />
            </mesh>
            <mesh position={[0, -0.13, -0.08]} material={wireframeOverlayMaterial}>
              <boxGeometry args={[0.12, 0.08, 0.2]} />
            </mesh>
            <mesh position={[0, -0.23, -0.06]} material={baseFillMaterial}>
              <boxGeometry args={[0.14, 0.12, 0.26]} />
            </mesh>
            <mesh position={[0, -0.23, -0.06]} material={wireframeOverlayMaterial}>
              <boxGeometry args={[0.14, 0.12, 0.26]} />
            </mesh>
            <mesh position={[0, -0.19, -0.2]} material={grayMaterial}>
              <boxGeometry args={[0.11, 0.12, 0.08]} />
            </mesh>
            <mesh position={[0, -0.19, -0.2]} material={grayWireframeMaterial}>
              <boxGeometry args={[0.11, 0.12, 0.08]} />
            </mesh>
            <mesh position={[0, -0.25, 0.06]} material={grayMaterial}>
              <boxGeometry args={[0.12, 0.08, 0.1]} />
            </mesh>
            <mesh position={[0, -0.25, 0.06]} material={grayWireframeMaterial}>
              <boxGeometry args={[0.12, 0.08, 0.1]} />
            </mesh>
          </group>
        </group>
      </group>

      <group ref={wingLeftRef} position={[-0.15, 1.6, -0.12]} rotation={[0.1, -0.3, 0.1]}>
        {[...Array(5)].map((_, i) => {
          const spread = (i - 2) * 0.18
          const length = 0.5 + (2 - Math.abs(i - 2)) * 0.15
          const angleOut = -0.4 - i * 0.08
          return (
            <mesh
              key={`l-feather-${i}`}
              position={[-0.2 - i * 0.12, spread * 0.3, spread * 0.15]}
              rotation={[spread * 0.2, angleOut, 0.3 + spread * 0.1]}
              material={pinkWireframeMaterial}
            >
              <coneGeometry args={[0.02, length, 3]} />
            </mesh>
          )
        })}
        {[...Array(4)].map((_, i) => {
          const spread = (i - 1.5) * 0.22
          return (
            <mesh
              key={`l-feather2-${i}`}
              position={[-0.12 - i * 0.08, spread * 0.25 + 0.05, spread * 0.1]}
              rotation={[spread * 0.15, -0.3 - i * 0.1, 0.4]}
              material={pinkWireframeMaterial}
            >
              <coneGeometry args={[0.015, 0.35, 3]} />
            </mesh>
          )
        })}
        <mesh position={[-0.15, 0, 0]} rotation={[0, -0.2, 0.2]} material={pinkWireframeMaterial}>
          <cylinderGeometry args={[0.01, 0.02, 0.4, 4]} />
        </mesh>
      </group>

      <group ref={wingRightRef} position={[0.15, 1.6, -0.12]} rotation={[0.1, 0.3, -0.1]}>
        {[...Array(5)].map((_, i) => {
          const spread = (i - 2) * 0.18
          const length = 0.5 + (2 - Math.abs(i - 2)) * 0.15
          const angleOut = 0.4 + i * 0.08
          return (
            <mesh
              key={`r-feather-${i}`}
              position={[0.2 + i * 0.12, spread * 0.3, spread * 0.15]}
              rotation={[spread * 0.2, angleOut, -0.3 - spread * 0.1]}
              material={pinkWireframeMaterial}
            >
              <coneGeometry args={[0.02, length, 3]} />
            </mesh>
          )
        })}
        {[...Array(4)].map((_, i) => {
          const spread = (i - 1.5) * 0.22
          return (
            <mesh
              key={`r-feather2-${i}`}
              position={[0.12 + i * 0.08, spread * 0.25 + 0.05, spread * 0.1]}
              rotation={[spread * 0.15, 0.3 + i * 0.1, -0.4]}
              material={pinkWireframeMaterial}
            >
              <coneGeometry args={[0.015, 0.35, 3]} />
            </mesh>
          )
        })}
        <mesh position={[0.15, 0, 0]} rotation={[0, 0.2, -0.2]} material={pinkWireframeMaterial}>
          <cylinderGeometry args={[0.01, 0.02, 0.4, 4]} />
        </mesh>
      </group>

      <group ref={swordRef} position={[-0.18, 1.05, 0.05]} rotation={[-0.4, 0, -0.2]}>
        <mesh position={[0, 0, 0]} material={grayMaterial}>
          <cylinderGeometry args={[0.018, 0.02, 0.12, 6]} />
        </mesh>
        <mesh position={[0, 0, 0]} material={grayWireframeMaterial}>
          <cylinderGeometry args={[0.018, 0.02, 0.12, 6]} />
        </mesh>
        <mesh position={[0, 0.07, 0]} material={grayMaterial}>
          <sphereGeometry args={[0.025, 6, 5]} />
        </mesh>
        <mesh position={[0, 0.07, 0]} material={grayWireframeMaterial}>
          <sphereGeometry args={[0.025, 6, 5]} />
        </mesh>
        <mesh position={[0, -0.07, 0]} material={grayMaterial} rotation={[Math.PI / 2, 0, 0]}>
          <boxGeometry args={[0.14, 0.025, 0.03]} />
        </mesh>
        <mesh position={[0, -0.07, 0]} material={grayWireframeMaterial} rotation={[Math.PI / 2, 0, 0]}>
          <boxGeometry args={[0.14, 0.025, 0.03]} />
        </mesh>
        <mesh position={[0, -0.38, 0]} material={baseFillMaterial}>
          <boxGeometry args={[0.035, 0.55, 0.012]} />
        </mesh>
        <mesh position={[0, -0.38, 0]} material={wireframeOverlayMaterial}>
          <boxGeometry args={[0.035, 0.55, 0.012]} />
        </mesh>
        <mesh position={[0, -0.68, 0]} material={baseFillMaterial} rotation={[0, 0, Math.PI / 4]}>
          <coneGeometry args={[0.025, 0.08, 4]} />
        </mesh>
        <mesh position={[0, -0.68, 0]} material={wireframeOverlayMaterial} rotation={[0, 0, Math.PI / 4]}>
          <coneGeometry args={[0.025, 0.08, 4]} />
        </mesh>
        <mesh position={[0, -0.32, 0.008]} material={grayMaterial}>
          <boxGeometry args={[0.012, 0.4, 0.006]} />
        </mesh>
      </group>

      <mesh position={[0, 1.78, 0.2]} rotation={[-0.3, 0, 0]} material={baseFillMaterial}>
        <boxGeometry args={[0.42, 0.1, 0.06]} />
      </mesh>
      <mesh position={[0, 1.78, 0.2]} rotation={[-0.3, 0, 0]} material={wireframeOverlayMaterial}>
        <boxGeometry args={[0.42, 0.1, 0.06]} />
      </mesh>

      {[...Array(7)].map((_, i) => {
        const x = (i - 3) * 0.06
        const segmentLengths = [0.65, 0.8, 0.9, 1.0, 0.9, 0.8, 0.65]
        const totalLength = segmentLengths[i]
        const segLen = totalLength / 3

        return (
          <group
            key={`cape-seg-${i}`}
            ref={el => capeSegmentRefs.current[i] = el}
            position={[x, 1.72, 0.22]}
          >
            <mesh position={[0, -segLen / 2, 0]} material={baseFillMaterial}>
              <boxGeometry args={[0.055, segLen, 0.015]} />
            </mesh>
            <mesh position={[0, -segLen / 2, 0]} material={wireframeOverlayMaterial}>
              <boxGeometry args={[0.055, segLen, 0.015]} />
            </mesh>
            <mesh position={[0, -segLen, 0.01]} material={pinkWireframeMaterial}>
              <sphereGeometry args={[0.02, 4, 4]} />
            </mesh>
            <mesh position={[0, -segLen * 1.5, 0.03]} material={baseFillMaterial}>
              <boxGeometry args={[0.05, segLen, 0.015]} />
            </mesh>
            <mesh position={[0, -segLen * 1.5, 0.03]} material={wireframeOverlayMaterial}>
              <boxGeometry args={[0.05, segLen, 0.015]} />
            </mesh>
            <mesh position={[0, -segLen * 2, 0.05]} material={pinkWireframeMaterial}>
              <sphereGeometry args={[0.018, 4, 4]} />
            </mesh>
            <mesh position={[0, -segLen * 2.5, 0.07]} material={baseFillMaterial}>
              <boxGeometry args={[0.045, segLen, 0.015]} />
            </mesh>
            <mesh position={[0, -segLen * 2.5, 0.07]} material={wireframeOverlayMaterial}>
              <boxGeometry args={[0.045, segLen, 0.015]} />
            </mesh>
            <mesh position={[0, -totalLength - 0.04, 0.09]} rotation={[0, 0, Math.PI]} material={baseFillMaterial}>
              <coneGeometry args={[0.025, 0.1 + (i % 2) * 0.04, 3]} />
            </mesh>
            <mesh position={[0, -totalLength - 0.04, 0.09]} rotation={[0, 0, Math.PI]} material={wireframeOverlayMaterial}>
              <coneGeometry args={[0.025, 0.1 + (i % 2) * 0.04, 3]} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}

import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { WALL_FRAGMENTS, WALL_WORDS } from '../../game/constants'

function createWallTexture(seed = 0) {
  const canvas = document.createElement('canvas')
  canvas.width = 2048
  canvas.height = 2048
  const ctx = canvas.getContext('2d')

  const seededRandom = () => {
    seed = (seed * 9301 + 49297) % 233280
    return seed / 233280
  }

  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = '#000000'
  ctx.textBaseline = 'top'

  ctx.globalAlpha = 0.18
  for (let row = 0; row < 70; row++) {
    const y = row * 30
    let x = seededRandom() * -100
    ctx.font = `700 ${12 + seededRandom() * 16}px "Courier New", monospace`

    while (x < canvas.width + 200) {
      const fragment = WALL_FRAGMENTS[Math.floor(seededRandom() * WALL_FRAGMENTS.length)]
      const repeated = fragment.repeat(Math.floor(1 + seededRandom() * 5))
      ctx.fillText(repeated.toLowerCase(), x, y)
      x += ctx.measureText(repeated).width + (seededRandom() * 6)
    }
  }

  ctx.globalAlpha = 0.25
  for (let i = 0; i < 40; i++) {
    const fragment = WALL_FRAGMENTS[Math.floor(seededRandom() * WALL_FRAGMENTS.length)]
    const repeated = fragment.repeat(Math.floor(2 + seededRandom() * 6))
    const fontSize = 20 + seededRandom() * 35
    ctx.font = `600 ${fontSize}px "Arial Narrow", Arial, sans-serif`
    ctx.save()
    ctx.translate(seededRandom() * canvas.width, seededRandom() * canvas.height)
    ctx.rotate((seededRandom() - 0.5) * 0.8)
    ctx.fillText(repeated.toLowerCase(), 0, 0)
    ctx.restore()
  }

  ctx.globalAlpha = 1
  const rows = [
    { y: 200, size: 200 },
    { y: 500, size: 280 },
    { y: 850, size: 160 },
    { y: 1150, size: 320 },
    { y: 1500, size: 180 },
    { y: 1800, size: 250 },
  ]

  for (const row of rows) {
    const word = WALL_WORDS[Math.floor(seededRandom() * WALL_WORDS.length)]
    ctx.font = `900 ${row.size}px Impact, "Arial Black", sans-serif`
    const xOffset = 40 + seededRandom() * 80

    let x = xOffset
    const wordWidth = ctx.measureText(word + '   ').width
    while (x < canvas.width + 100) {
      ctx.fillText(word, x, row.y)
      x += wordWidth
    }
  }

  ctx.globalAlpha = 0.12
  for (let i = 0; i < 20; i++) {
    const fragment = WALL_FRAGMENTS[Math.floor(seededRandom() * WALL_FRAGMENTS.length)]
    const repeated = fragment.repeat(Math.floor(3 + seededRandom() * 8))
    const fontSize = 30 + seededRandom() * 50
    ctx.font = `800 ${fontSize}px Impact, sans-serif`
    ctx.save()
    ctx.translate(seededRandom() * canvas.width, seededRandom() * canvas.height)
    ctx.rotate((seededRandom() - 0.5) * 1.5)
    ctx.fillText(repeated.toUpperCase(), -100, 0)
    ctx.restore()
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(12, 1)
  return texture
}

function createCeilingGridTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const ctx = canvas.getContext('2d')

  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  ctx.strokeStyle = '#000000'
  ctx.lineWidth = 8

  ctx.beginPath()
  ctx.moveTo(0, canvas.height / 2)
  ctx.lineTo(canvas.width, canvas.height / 2)
  ctx.stroke()

  const numLines = 5
  for (let i = 0; i < numLines; i++) {
    const x = (canvas.width / (numLines + 1)) * (i + 1)
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, canvas.height)
    ctx.stroke()
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(1, 10)
  return texture
}

export function ScrollingWalls({ scrollOffset }) {
  const leftWallRef = useRef()
  const rightWallRef = useRef()

  const leftTexture = useMemo(() => createWallTexture(12345), [])
  const rightTexture = useMemo(() => createWallTexture(67890), [])
  const ceilingGridTexture = useMemo(() => createCeilingGridTexture(), [])

  const wallHeight = 12
  const wallLength = 200
  const wallX = 5.5

  useFrame(() => {
    const scrollSpeed = 0.06
    const raw = scrollOffset.current * scrollSpeed
    const offset = ((raw % 1) + 1) % 1
    leftTexture.offset.x = offset
    rightTexture.offset.x = -offset
    const ceilRaw = -scrollOffset.current * 0.05
    ceilingGridTexture.offset.y = ((ceilRaw % 1) + 1) % 1
  })

  return (
    <group>
      <mesh
        ref={leftWallRef}
        position={[-wallX, wallHeight / 2, -50]}
        rotation={[0, Math.PI / 2, 0]}
      >
        <planeGeometry args={[wallLength, wallHeight]} />
        <meshBasicMaterial map={leftTexture} side={THREE.DoubleSide} />
      </mesh>

      <mesh
        ref={rightWallRef}
        position={[wallX, wallHeight / 2, -50]}
        rotation={[0, -Math.PI / 2, 0]}
      >
        <planeGeometry args={[wallLength, wallHeight]} />
        <meshBasicMaterial map={rightTexture} side={THREE.DoubleSide} />
      </mesh>

      <mesh position={[0, 10, -50]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[wallX * 2 + 2, wallLength]} />
        <meshBasicMaterial map={ceilingGridTexture} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

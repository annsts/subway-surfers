import { useRef, useEffect, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OBSTACLE_SPAWN_INTERVAL, COIN_SPAWN_INTERVAL, INITIAL_SPEED, MAX_SPEED_INCREASE, SPEED_RAMP_DISTANCE } from '../../game/constants'
import { updateJumpPhysics } from '../../game/systems/physics'
import { checkTrainCollision, checkBarrierCollision, checkCoinCollection } from '../../game/systems/collision'
import { spawnObstacles, spawnCoins, resetSpawnState } from '../../game/systems/spawning'
import { Player } from './Player'
import { Train } from './Train'
import { Barrier } from './Barrier'
import { Coin } from './Coin'
import { TrainTracks } from './TrainTracks'
import { Pillars } from './Pillars'
import { ScrollingWalls } from './ScrollingWalls'
import { Effects } from './Effects'
import { ParticleTrail, SpeedParticles } from './ParticleTrail'
import { SpeedLines } from './SpeedLines'
import { BatSwarm } from './Bats'

export function GameScene({ gameState, onCollision, onCoinCollect, onNearMiss }) {
  const { camera } = useThree()
  const obstaclesRef = useRef([])
  const coinsRef = useRef([])
  const lastSpawnZ = useRef(-80)
  const lastCoinZ = useRef(-50)
  const worldZ = useRef(0)
  const cameraY = useRef(4.5)
  const wasGameOver = useRef(false)
  const [, forceRender] = useState(0)

  useEffect(() => {
    camera.position.set(0, 4.5, 10)
    camera.lookAt(0, 1.8, -25)
  }, [camera])

  useFrame(() => {
    const isGameOver = gameState.current.gameOver
    const isStarted = gameState.current.started

    if (wasGameOver.current && isStarted && !isGameOver) {
      obstaclesRef.current = []
      coinsRef.current = []
      lastSpawnZ.current = -80
      lastCoinZ.current = -50
      worldZ.current = 0
      cameraY.current = 4.5
      resetSpawnState()
      forceRender(n => n + 1)
    }

    wasGameOver.current = isGameOver
  })

  useFrame((state, delta) => {
    if (!gameState.current.started || gameState.current.gameOver) return

    updateJumpPhysics(gameState.current, delta)

    const playerY = gameState.current.jumpHeight || 0
    const targetCameraY = 4.5 + playerY * 0.6
    cameraY.current += (targetCameraY - cameraY.current) * 0.08
    camera.position.y = cameraY.current
    camera.lookAt(0, 1.8 + playerY * 0.4, -25)

    const speed = gameState.current.speed
    const moveAmount = speed * delta

    worldZ.current += moveAmount
    gameState.current.speed = INITIAL_SPEED + MAX_SPEED_INCREASE * Math.min(1, worldZ.current / SPEED_RAMP_DISTANCE)

    let needsRender = false
    if (worldZ.current - lastSpawnZ.current > OBSTACLE_SPAWN_INTERVAL) {
      lastSpawnZ.current = worldZ.current
      spawnObstacles(obstaclesRef.current, worldZ.current)
      needsRender = true
    }

    if (worldZ.current - lastCoinZ.current > COIN_SPAWN_INTERVAL) {
      lastCoinZ.current = worldZ.current
      spawnCoins(coinsRef.current, obstaclesRef.current, worldZ.current)
      needsRender = true
    }

    const obstacles = obstaclesRef.current
    let stillOnTrain = false

    for (let i = 0; i < obstacles.length; i++) {
      const obs = obstacles[i]

      if (obs.type === 'train') {
        const result = checkTrainCollision(gameState.current, obs, moveAmount)

        if (result.hit) {
          onCollision()
        }

        if (result.onRoof) {
          stillOnTrain = true
          gameState.current.onTrain = true
          gameState.current.trainRoofY = result.roofY
          if (!gameState.current.isJumping) {
            gameState.current.jumpHeight = result.roofY
            gameState.current.jumpVelocity = 0
          }
        }
      } else if (obs.type === 'barrier') {
        const result = checkBarrierCollision(gameState.current, obs)
        if (result.hit) {
          onCollision()
        }
      }

      obs.z += moveAmount
    }

    const prevObstacleCount = obstacles.length
    obstaclesRef.current = obstacles.filter(obs => obs.z < 50)
    if (obstaclesRef.current.length !== prevObstacleCount) {
      needsRender = true
    }

    if (!stillOnTrain && gameState.current.onTrain) {
      gameState.current.onTrain = false
      gameState.current.trainRoofY = 0
    }

    if (gameState.current.nearMiss > 0) {
      onNearMiss(gameState.current.nearMiss)
      gameState.current.nearMiss = 0
    }

    const coins = coinsRef.current
    for (let i = 0; i < coins.length; i++) {
      const coin = coins[i]
      coin.z += moveAmount

      if (checkCoinCollection(gameState.current, coin)) {
        coin.collected = true
        onCoinCollect()
      }
    }

    const prevCoinCount = coins.length
    coinsRef.current = coins.filter(coin => coin.z < 15)
    if (coinsRef.current.length !== prevCoinCount) {
      needsRender = true
    }

    gameState.current.score = Math.floor(worldZ.current)

    if (needsRender) {
      forceRender(n => n + 1)
    }
  })

  return (
    <>
      <color attach="background" args={['#000']} />
      <fog attach="fog" args={['#000000', 30, 120]} />

      <TrainTracks scrollOffset={worldZ} visible={true} />
      <Pillars scrollOffset={worldZ} />
      <ScrollingWalls scrollOffset={worldZ} />
      <Player gameState={gameState} />

      {obstaclesRef.current.map(obs => {
        if (obs.type === 'train') {
          return (
            <Train
              key={obs.id}
              obstacleRef={obs}
              numCars={obs.numCars}
              variant={obs.variant}
            />
          )
        } else {
          return (
            <Barrier
              key={obs.id}
              obstacleRef={obs}
            />
          )
        }
      })}

      {coinsRef.current.map(coin => (
        <Coin
          key={coin.id}
          coinRef={coin}
        />
      ))}

      <BatSwarm count={12} />
      <ParticleTrail gameState={gameState} />
      <SpeedParticles gameState={gameState} />
      <SpeedLines gameState={gameState} />
      <Effects />
    </>
  )
}

import {
  LANES,
  TRAIN_VARIANTS,
  TRAIN_CAR_GAP,
  LANE_COLLISION_TOLERANCE,
  Z_COLLISION_BUFFER,
  BARRIER_Z_BUFFER,
  COIN_COLLECT_RADIUS
} from '../constants'

export function checkTrainCollision(gameState, obstacle, moveAmount = 0) {
  const playerZ = 0
  const playerLaneX = LANES[gameState.playerLane + 1]
  const playerY = gameState.jumpHeight
  const obsLaneX = LANES[obstacle.lane + 1]

  const dims = TRAIN_VARIANTS[obstacle.variant] || TRAIN_VARIANTS.normal
  const trainCarLength = dims.length
  const trainWidth = dims.width
  const trainHeight = dims.height
  const wheelOffset = 0.9

  const trainLength = obstacle.numCars * (trainCarLength + TRAIN_CAR_GAP)
  const trainFrontZ = obstacle.z + trainCarLength / 2
  const trainBackZ = obstacle.z - trainLength + trainCarLength / 2
  const prevFrontZ = trainFrontZ - moveAmount

  const laneDist = Math.abs(playerLaneX - obsLaneX)
  const inLane = laneDist < trainWidth / 2 + LANE_COLLISION_TOLERANCE
  const inZRange = playerZ > trainBackZ - Z_COLLISION_BUFFER && playerZ < trainFrontZ + Z_COLLISION_BUFFER
  const crossedPlayer = prevFrontZ < playerZ && trainFrontZ >= playerZ

  const nearMissLaneThreshold = trainWidth / 2 + 1.5
  const isNearMissLane = laneDist < nearMissLaneThreshold && laneDist >= trainWidth / 2
  const nearMissZRange = trainFrontZ > -2 && trainFrontZ < 3

  if (isNearMissLane && nearMissZRange && !obstacle.nearMissTriggered) {
    obstacle.nearMissTriggered = true
    const intensity = 1 - (laneDist - trainWidth / 2) / 1.5
    gameState.nearMiss = Math.max(gameState.nearMiss, intensity)
  }

  const roofY = trainHeight + wheelOffset + 0.1
  const inCollisionZone = inLane && (inZRange || crossedPlayer)

  if (!inCollisionZone) {
    if (gameState.onTrain) {
      return { hit: false, onRoof: false, fellOff: true, roofY: 0 }
    }
    return { hit: false, onRoof: false, fellOff: false, roofY: 0 }
  }

  if (gameState.onTrain) {
    return { hit: false, onRoof: true, fellOff: false, roofY }
  }

  if (playerY >= trainHeight + wheelOffset - 1.0) {
    return { hit: false, onRoof: true, fellOff: false, roofY }
  }

  if (gameState.isJumping && gameState.jumpVelocity > 0) {
    return { hit: false, onRoof: false, fellOff: false, roofY: 0 }
  }

  if (playerY < trainHeight + wheelOffset - 1.5) {
    return { hit: true, onRoof: false, fellOff: false, roofY: 0 }
  }

  return { hit: false, onRoof: false, fellOff: false, roofY: 0 }
}

export function checkBarrierCollision(gameState, obstacle) {
  const playerZ = 0
  const playerLaneX = LANES[gameState.playerLane + 1]
  const playerY = gameState.jumpHeight
  const obsLaneX = LANES[obstacle.lane + 1]

  const barrierFrontZ = obstacle.z + 0.4
  const barrierBackZ = obstacle.z - 0.4

  const inLane = Math.abs(playerLaneX - obsLaneX) < 1.5
  const inZRange = playerZ > barrierBackZ - BARRIER_Z_BUFFER && playerZ < barrierFrontZ + BARRIER_Z_BUFFER

  const barrierHeight = 1.5
  const nearMissZRange = barrierFrontZ > -1 && barrierFrontZ < 2
  if (inLane && nearMissZRange && playerY >= barrierHeight && playerY < barrierHeight + 1.5 && !obstacle.nearMissTriggered) {
    obstacle.nearMissTriggered = true
    const intensity = 1 - (playerY - barrierHeight) / 1.5
    gameState.nearMiss = Math.max(gameState.nearMiss, Math.max(0.3, intensity))
  }

  if (inLane && inZRange && playerY < 1.5) {
    return { hit: true }
  }

  return { hit: false }
}

export function checkCoinCollection(gameState, coin) {
  if (coin.collected) return false

  const playerZ = 0
  const playerLaneX = LANES[gameState.playerLane + 1]
  const playerY = gameState.jumpHeight + 1
  const coinLaneX = LANES[coin.lane + 1]

  const inLane = Math.abs(playerLaneX - coinLaneX) < COIN_COLLECT_RADIUS
  const inZRange = Math.abs(coin.z - playerZ) < COIN_COLLECT_RADIUS
  const inYRange = Math.abs(coin.y - playerY) < COIN_COLLECT_RADIUS

  return inLane && inZRange && inYRange
}

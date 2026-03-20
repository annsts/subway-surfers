import {
  GRAVITY_UP,
  GRAVITY_DOWN,
  TRAIN_ROOF_Y,
  CEILING_HEIGHT,
  COYOTE_TIME,
  JUMP_BUFFER_TIME,
  JUMP_VELOCITY,
  JUMP_CUT_MULTIPLIER
} from '../constants'

const FIXED_TIMESTEP = 1 / 120
const MAX_SUBSTEPS = 8

function physicsStep(gameState, dt) {
  const floorLevel = gameState.onTrain ? gameState.trainRoofY || TRAIN_ROOF_Y : 0
  const isOnGround = gameState.jumpHeight <= floorLevel && !gameState.isJumping

  if (isOnGround) {
    gameState.coyoteTimer = COYOTE_TIME
    gameState.wasOnGround = true
  } else if (gameState.wasOnGround) {
    gameState.coyoteTimer -= dt
    if (gameState.coyoteTimer <= 0) {
      gameState.wasOnGround = false
    }
  }

  if (gameState.jumpBufferTimer > 0) {
    gameState.jumpBufferTimer -= dt
  }

  if (isOnGround && gameState.jumpBufferTimer > 0) {
    gameState.isJumping = true
    gameState.jumpVelocity = JUMP_VELOCITY
    gameState.jumpBufferTimer = 0
    gameState.jumpHeld = true
  }

  if (gameState.isJumping) {
    const gravity = gameState.jumpVelocity > 0 ? GRAVITY_UP : GRAVITY_DOWN
    gameState.jumpVelocity -= gravity * dt
    gameState.jumpHeight += gameState.jumpVelocity * dt

    if (gameState.jumpHeight >= CEILING_HEIGHT) {
      gameState.jumpHeight = CEILING_HEIGHT
      if (gameState.jumpVelocity > 0) {
        gameState.jumpVelocity = 0
      }
    }

    if (gameState.jumpHeight <= floorLevel) {
      gameState.jumpHeight = floorLevel
      gameState.isJumping = false
      gameState.jumpVelocity = 0
      gameState.wasOnGround = true
      gameState.coyoteTimer = COYOTE_TIME
    }
  } else if (gameState.onTrain) {
    gameState.jumpHeight = floorLevel
  } else if (gameState.jumpHeight > floorLevel) {
    gameState.jumpVelocity -= GRAVITY_DOWN * dt
    gameState.jumpHeight += gameState.jumpVelocity * dt
    if (gameState.jumpHeight <= floorLevel) {
      gameState.jumpHeight = floorLevel
      gameState.jumpVelocity = 0
      gameState.wasOnGround = true
      gameState.coyoteTimer = COYOTE_TIME
    }
  }
}

export function updateJumpPhysics(gameState, delta) {
  const clampedDelta = Math.min(delta, 0.1)
  gameState.physicsAccumulator += clampedDelta

  let steps = 0
  while (gameState.physicsAccumulator >= FIXED_TIMESTEP && steps < MAX_SUBSTEPS) {
    physicsStep(gameState, FIXED_TIMESTEP)
    gameState.physicsAccumulator -= FIXED_TIMESTEP
    steps++
  }

  if (steps >= MAX_SUBSTEPS) {
    gameState.physicsAccumulator = 0
  }
}

export function tryJump(gameState) {
  const floorLevel = gameState.onTrain ? gameState.trainRoofY || TRAIN_ROOF_Y : 0
  const isOnGround = gameState.jumpHeight <= floorLevel && !gameState.isJumping
  const canCoyoteJump = gameState.coyoteTimer > 0 && !gameState.isJumping

  if (isOnGround || canCoyoteJump) {
    gameState.isJumping = true
    gameState.jumpVelocity = JUMP_VELOCITY
    gameState.jumpHeld = true
    gameState.coyoteTimer = 0
    gameState.jumpBufferTimer = 0
    return true
  } else {
    gameState.jumpBufferTimer = JUMP_BUFFER_TIME
    return false
  }
}

export function releaseJump(gameState) {
  gameState.jumpHeld = false
  if (gameState.isJumping && gameState.jumpVelocity > 0) {
    gameState.jumpVelocity = gameState.jumpVelocity / JUMP_CUT_MULTIPLIER
  }
}

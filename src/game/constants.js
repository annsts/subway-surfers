export const LANES = [-3, 0, 3]

export const INITIAL_SPEED = 16
export const MAX_SPEED_INCREASE = 25
export const SPEED_RAMP_DISTANCE = 5000

export const JUMP_VELOCITY = 24
export const GRAVITY_UP = 28
export const GRAVITY_DOWN = 48
export const TRAIN_ROOF_Y = 3.6
export const CEILING_HEIGHT = 7.5

export const JUMP_CUT_MULTIPLIER = 2.5
export const COYOTE_TIME = 0.1
export const JUMP_BUFFER_TIME = 0.15

export const TRAIN_CAR_LENGTH = 12
export const TRAIN_CAR_GAP = 0.5

export const TRAIN_VARIANTS = {
  normal: { length: 12, width: 2.8, height: 3.5 },
  tall: { length: 10, width: 2.4, height: 4.5 },
  wide: { length: 14, width: 3.2, height: 3.0 },
  compact: { length: 8, width: 2.2, height: 3.2 },
}

export const OBSTACLE_SPAWN_DISTANCE = 120
export const OBSTACLE_SPAWN_INTERVAL = 15
export const COIN_SPAWN_INTERVAL = 20
export const COIN_SPAWN_DISTANCE = 90

export const LANE_COLLISION_TOLERANCE = 0.5
export const Z_COLLISION_BUFFER = 1
export const BARRIER_Z_BUFFER = 0.5
export const COIN_COLLECT_RADIUS = 1.5

export const NUM_PILLARS = 16
export const PILLAR_SPACING = 20

export const NUM_TIES_PER_TRACK = 200
export const TIE_SPACING = 2.2
export const TIE_WIDTH = 2.0
export const TRACK_CENTERS = [-3, 0, 3]

export const WALL_WORDS = [
  "SURF", "RUN", "JUMP", "DODGE", "KEEP MOVING",
  "CAN'T STOP", "WON'T STOP", "GRIND", "MOVE", "DASH",
  "CHASE", "BREAK", "HIGH", "DOWN", "GO",
]

export const WALL_FRAGMENTS = [
  "SURF", "RUN", "JUMP", "GRIND", "DODGE", "DASH", "GO",
  "CHASE", "MOVE", "BREAK", "HIGH", "FAST", "RAIL",
  "TRAIN", "TRACK", "SPEED", "COIN", "SCORE",
]

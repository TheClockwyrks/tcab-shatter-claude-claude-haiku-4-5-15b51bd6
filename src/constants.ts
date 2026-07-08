export const CANVAS_WIDTH = 1280
export const CANVAS_HEIGHT = 720

export const STAR_X = 640
export const STAR_Y = 360
export const STAR_CORE_RADIUS = 30
export const STAR_HALO_RADIUS = 120

export const GRAVITY_MU = 4_500_000
export const GRAVITY_SOFTENING = 90
export const MAX_GRAVITY_ACCEL = GRAVITY_MU / (GRAVITY_SOFTENING * GRAVITY_SOFTENING)

export const SHIP_RADIUS = 14
export const SHIP_START_X = 640
export const SHIP_START_Y = 560
export const SHIP_START_ANGLE = 270
export const SHIP_ROTATION_SPEED = 300
export const SHIP_THRUST_ACCEL = 480
export const SHIP_MAX_SPEED = 680
export const SHIP_DRAG_HALF_TIME = 3.0

export const BULLET_RADIUS = 3
export const BULLET_MUZZLE_SPEED = 520
export const BULLET_LIFETIME = 1.5
export const BULLET_MAX_COUNT = 4
export const BULLET_FIRE_RATE = 0.18

export const ROCK_SIZES = {
  large: { radius: 46, baseSpeed: [60, 110], score: 20, health: 3 },
  medium: { radius: 26, baseSpeed: [90, 150], score: 50, health: 2 },
  small: { radius: 14, baseSpeed: [130, 210], score: 100, health: 1 },
} as const

export const SAUCER_RADIUS = 18
export const SAUCER_SPAWN_DELAY = 18
export const SAUCER_SPAWN_INTERVAL = [25, 35]
export const SAUCER_SPEED = 140
export const SAUCER_LIFETIME = 12
export const SAUCER_FIRE_INTERVAL = 1.6
export const SAUCER_BULLET_SPEED = 300
export const SAUCER_BULLET_LIFETIME = 1.4
export const SAUCER_BULLET_AIM_ERROR = 10

export const TORPEDO_RADIUS = 6
export const TORPEDO_SPEED = 420
export const TORPEDO_LIFETIME = 3.5
export const TORPEDO_RECHARGE_TIME = 10
export const TORPEDO_TURN_SPEED = 160
export const TORPEDO_LOCK_CONE = 15

export const RESPAWN_INVULNERABILITY = 2.5
export const WAVE_BANNER_DURATION = 1.5
export const HIT_FLASH_DURATION = 0.1
export const EXTRA_LIFE_THRESHOLD = 10000

export const SIM_TIMESTEP = 1 / 120

export const COLORS = {
  background: '#060910',
  ship: '#6cf0ff',
  thrustFlame: '#ffd166',
  bullet: '#f2f5f7',
  rock: '#9aa7bd',
  starCore: '#ffd27a',
  starHalo: '#ff7b3d',
  saucer: '#ff5c8a',
  torpedo: '#b8ff5c',
  primaryText: '#e6edf3',
  secondaryText: '#8a94a6',
  faintText: '#4a5567',
} as const

export const WAVE_SPEED_MULTIPLIER = 1.04
export const WAVE_SPEED_MULTIPLIER_CAP = 1.4

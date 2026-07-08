import {
  SHIP_RADIUS,
  SHIP_START_X,
  SHIP_START_Y,
  SHIP_START_ANGLE,
  SHIP_ROTATION_SPEED,
  SHIP_THRUST_ACCEL,
  SHIP_MAX_SPEED,
  SHIP_DRAG_HALF_TIME,
  SIM_TIMESTEP,
  STAR_X,
  STAR_Y,
  STAR_CORE_RADIUS,
} from './constants'
import { wrap } from './utils'
import { checkCircleCollision, getWrappedDistance } from './physics'
import type { Body } from './types'

export class Ship implements Body {
  x = SHIP_START_X
  y = SHIP_START_Y
  vx = 0
  vy = 0
  radius = SHIP_RADIUS

  angle = SHIP_START_ANGLE
  thrusting = false
  invulnerable = false
  invulnerabilityTimer = 0

  reset() {
    this.x = SHIP_START_X
    this.y = SHIP_START_Y
    this.vx = 0
    this.vy = 0
    this.angle = SHIP_START_ANGLE
    this.thrusting = false
  }

  setInvulnerable(duration: number) {
    this.invulnerable = true
    this.invulnerabilityTimer = duration
  }

  update(
    input: {
      turnLeft: boolean
      turnRight: boolean
      thrust: boolean
    },
  ) {
    // Rotation
    if (input.turnLeft) {
      this.angle -= SHIP_ROTATION_SPEED * SIM_TIMESTEP
    }
    if (input.turnRight) {
      this.angle += SHIP_ROTATION_SPEED * SIM_TIMESTEP
    }

    // Normalize angle
    this.angle = ((this.angle % 360) + 360) % 360

    // Thrust
    this.thrusting = input.thrust
    if (input.thrust) {
      const rad = (this.angle * Math.PI) / 180
      this.vx += Math.cos(rad) * SHIP_THRUST_ACCEL * SIM_TIMESTEP
      this.vy += Math.sin(rad) * SHIP_THRUST_ACCEL * SIM_TIMESTEP
    }

    // Drag
    const dragFactor = Math.pow(0.5, SIM_TIMESTEP / SHIP_DRAG_HALF_TIME)
    this.vx *= dragFactor
    this.vy *= dragFactor

    // Speed cap
    const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy)
    if (speed > SHIP_MAX_SPEED) {
      const scale = SHIP_MAX_SPEED / speed
      this.vx *= scale
      this.vy *= scale
    }

    // Position
    this.x += this.vx * SIM_TIMESTEP
    this.y += this.vy * SIM_TIMESTEP

    // Wrap
    this.x = wrap(this.x, 1280)
    this.y = wrap(this.y, 720)

    // Star collision - slide along core
    const distToStar = getWrappedDistance(this.x, this.y, STAR_X, STAR_Y)
    if (distToStar < STAR_CORE_RADIUS + SHIP_RADIUS) {
      const angle = Math.atan2(this.y - STAR_Y, this.x - STAR_X)
      this.x = STAR_X + Math.cos(angle) * (STAR_CORE_RADIUS + SHIP_RADIUS)
      this.y = STAR_Y + Math.sin(angle) * (STAR_CORE_RADIUS + SHIP_RADIUS)

      // Remove velocity component into the core
      const vx = this.vx
      const vy = this.vy
      const dotProduct = vx * Math.cos(angle) + vy * Math.sin(angle)
      if (dotProduct < 0) {
        this.vx -= dotProduct * Math.cos(angle)
        this.vy -= dotProduct * Math.sin(angle)
      }
    }

    // Update invulnerability
    if (this.invulnerable) {
      this.invulnerabilityTimer -= SIM_TIMESTEP
      if (this.invulnerabilityTimer <= 0) {
        this.invulnerable = false
      }
    }
  }
}

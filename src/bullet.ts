import {
  BULLET_RADIUS,
  BULLET_MUZZLE_SPEED,
  BULLET_LIFETIME,
  STAR_X,
  STAR_Y,
  STAR_CORE_RADIUS,
  SIM_TIMESTEP,
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
} from './constants'
import { applyGravity, advancePosition, wrapPosition, getWrappedDistance } from './physics'
import { wrap } from './utils'
import type { Body } from './types'

export class Bullet implements Body {
  x: number
  y: number
  vx: number
  vy: number
  radius = BULLET_RADIUS
  lifetime: number
  dead = false

  constructor(shipX: number, shipY: number, shipVx: number, shipVy: number, angle: number) {
    this.x = shipX
    this.y = shipY
    const rad = (angle * Math.PI) / 180
    this.vx = shipVx + Math.cos(rad) * BULLET_MUZZLE_SPEED
    this.vy = shipVy + Math.sin(rad) * BULLET_MUZZLE_SPEED
    this.lifetime = BULLET_LIFETIME
  }

  update() {
    this.lifetime -= SIM_TIMESTEP
    if (this.lifetime <= 0) {
      this.dead = true
      return
    }

    applyGravity(this, true)
    advancePosition(this)
    wrapPosition(this)

    // Check star collision
    const distToStar = getWrappedDistance(this.x, this.y, STAR_X, STAR_Y)
    if (distToStar < STAR_CORE_RADIUS) {
      this.dead = true
    }
  }
}

export class SaucerBullet implements Body {
  x: number
  y: number
  vx: number
  vy: number
  radius = BULLET_RADIUS
  lifetime: number
  dead = false

  constructor(saucerX: number, saucerY: number, saucerVx: number, saucerVy: number, angle: number) {
    this.x = saucerX
    this.y = saucerY
    const rad = (angle * Math.PI) / 180
    this.vx = saucerVx + Math.cos(rad) * 300
    this.vy = saucerVy + Math.sin(rad) * 300
    this.lifetime = 1.4
  }

  update() {
    this.lifetime -= SIM_TIMESTEP
    if (this.lifetime <= 0) {
      this.dead = true
      return
    }

    applyGravity(this, true)
    advancePosition(this)
    wrapPosition(this)

    // Check star collision
    const distToStar = getWrappedDistance(this.x, this.y, STAR_X, STAR_Y)
    if (distToStar < STAR_CORE_RADIUS) {
      this.dead = true
    }
  }
}

import {
  SAUCER_RADIUS,
  SAUCER_SPEED,
  SAUCER_LIFETIME,
  SAUCER_FIRE_INTERVAL,
  SAUCER_BULLET_AIM_ERROR,
  STAR_X,
  STAR_Y,
  STAR_CORE_RADIUS,
  SIM_TIMESTEP,
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
} from './constants'
import { SaucerBullet } from './bullet'
import { wrap, random, angle } from './utils'
import { getWrappedDistance, getWrappedVector } from './physics'
import type { Body } from './types'

export class Saucer implements Body {
  x: number
  y: number
  vx: number
  vy: number
  radius = SAUCER_RADIUS
  heading: number
  lifetime = SAUCER_LIFETIME
  fireTimer = 0
  directionChangeTimer = 0
  dead = false

  constructor() {
    const fromLeft = Math.random() > 0.5
    this.x = fromLeft ? -10 : CANVAS_WIDTH + 10
    this.y = random(50, CANVAS_HEIGHT - 50)
    this.heading = fromLeft ? 0 : 180
    this.vx = Math.cos((this.heading * Math.PI) / 180) * SAUCER_SPEED
    this.vy = Math.sin((this.heading * Math.PI) / 180) * SAUCER_SPEED
    this.fireTimer = 1.6
    this.directionChangeTimer = random(0.8, 1.2)
  }

  update(shipX: number, shipY: number): SaucerBullet[] {
    const bullets: SaucerBullet[] = []

    this.lifetime -= SIM_TIMESTEP
    this.fireTimer -= SIM_TIMESTEP
    this.directionChangeTimer -= SIM_TIMESTEP

    if (this.lifetime <= 0) {
      this.dead = true
      return bullets
    }

    // Weave vertically
    if (this.directionChangeTimer <= 0) {
      this.vy = random(-SAUCER_SPEED * 0.5, SAUCER_SPEED * 0.5)
      this.directionChangeTimer = random(0.8, 1.2)
    }

    // Avoid star
    const distToStar = getWrappedDistance(this.x, this.y, STAR_X, STAR_Y)
    if (distToStar < STAR_CORE_RADIUS + SAUCER_RADIUS + 20) {
      const angleToStar = angle(this.x, this.y, STAR_X, STAR_Y)
      const avoidHeading = angleToStar + 180
      const rad = (avoidHeading * Math.PI) / 180
      this.vx = Math.cos(rad) * SAUCER_SPEED
    }

    this.x += this.vx * SIM_TIMESTEP
    this.y += this.vy * SIM_TIMESTEP

    // Wrap
    this.x = wrap(this.x, CANVAS_WIDTH)
    this.y = wrap(this.y, CANVAS_HEIGHT)

    // Despawn if traveled far enough
    if (Math.abs(this.x - (this.heading > 90 && this.heading < 270 ? CANVAS_WIDTH : 0)) > CANVAS_WIDTH * 1.5) {
      this.dead = true
    }

    // Fire
    if (this.fireTimer <= 0) {
      const bulletAngle = angle(this.x, this.y, shipX, shipY) + random(-SAUCER_BULLET_AIM_ERROR, SAUCER_BULLET_AIM_ERROR)
      bullets.push(new SaucerBullet(this.x, this.y, this.vx, this.vy, bulletAngle))
      this.fireTimer = SAUCER_FIRE_INTERVAL
    }

    return bullets
  }
}

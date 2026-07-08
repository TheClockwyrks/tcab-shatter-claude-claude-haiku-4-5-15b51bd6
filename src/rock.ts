import {
  ROCK_SIZES,
  STAR_X,
  STAR_Y,
  STAR_CORE_RADIUS,
  SIM_TIMESTEP,
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
} from './constants'
import { applyGravity, advancePosition, wrapPosition, getWrappedDistance } from './physics'
import { wrap, random, randomInt } from './utils'
import type { RockSize, Body } from './types'

export class Rock implements Body {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  size: RockSize
  health: number
  rotation = 0
  spinSpeed = random(-180, 180)
  hitFlashTimer = 0
  dead = false

  constructor(x: number, y: number, vx: number, vy: number, size: RockSize) {
    this.x = x
    this.y = y
    this.vx = vx
    this.vy = vy
    this.size = size
    const sizeConfig = ROCK_SIZES[size]
    this.radius = sizeConfig.radius
    this.health = sizeConfig.health
  }

  update() {
    applyGravity(this, true)
    advancePosition(this)
    wrapPosition(this)
    this.rotation += this.spinSpeed * SIM_TIMESTEP
    this.rotation = ((this.rotation % 360) + 360) % 360

    if (this.hitFlashTimer > 0) {
      this.hitFlashTimer -= SIM_TIMESTEP
    }

    // Check star collision
    const distToStar = getWrappedDistance(this.x, this.y, STAR_X, STAR_Y)
    if (distToStar < STAR_CORE_RADIUS) {
      this.dead = true
    }
  }

  takeDamage(amount: number): boolean {
    this.health -= amount
    this.hitFlashTimer = 0.1
    return this.health <= 0
  }

  static createLarge(x: number, y: number, vx: number, vy: number): Rock {
    return new Rock(x, y, vx, vy, 'large')
  }

  static createMedium(x: number, y: number, vx: number, vy: number): Rock {
    return new Rock(x, y, vx, vy, 'medium')
  }

  static createSmall(x: number, y: number, vx: number, vy: number): Rock {
    return new Rock(x, y, vx, vy, 'small')
  }

  static spawnRandom(fieldWidth: number, fieldHeight: number, baseSpeed: [number, number]): Rock {
    const x = Math.random() * fieldWidth
    const y = Math.random() * fieldHeight
    const speed = random(baseSpeed[0], baseSpeed[1])
    const angle = Math.random() * 360
    const rad = (angle * Math.PI) / 180
    const vx = Math.cos(rad) * speed
    const vy = Math.sin(rad) * speed
    return Rock.createLarge(x, y, vx, vy)
  }
}

import {
  TORPEDO_RADIUS,
  TORPEDO_SPEED,
  TORPEDO_LIFETIME,
  TORPEDO_TURN_SPEED,
  TORPEDO_LOCK_CONE,
  STAR_X,
  STAR_Y,
  STAR_CORE_RADIUS,
  SIM_TIMESTEP,
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
} from './constants'
import { advancePosition, wrapPosition, getWrappedDistance, getWrappedVector } from './physics'
import { wrap, angle as getAngle, normalizeAngle, angleDifference } from './utils'
import type { Body, RockSize } from './types'
import type { Rock } from './rock'
import type { Saucer } from './saucer'

export class Torpedo implements Body {
  x: number
  y: number
  vx: number
  vy: number
  radius = TORPEDO_RADIUS
  heading: number
  lifetime = TORPEDO_LIFETIME
  dead = false

  constructor(shipX: number, shipY: number, shipAngle: number) {
    this.x = shipX
    this.y = shipY
    this.heading = shipAngle
    const rad = (shipAngle * Math.PI) / 180
    this.vx = Math.cos(rad) * TORPEDO_SPEED
    this.vy = Math.sin(rad) * TORPEDO_SPEED
  }

  update(rocks: Rock[], saucer: Saucer | null) {
    this.lifetime -= SIM_TIMESTEP
    if (this.lifetime <= 0) {
      this.dead = true
      return
    }

    // Find target in forward cone
    let bestTarget: { x: number; y: number; dist: number } | null = null
    let bestDist = Infinity

    for (const rock of rocks) {
      const vector = getWrappedVector(this.x, this.y, rock.x, rock.y)
      const dist = Math.sqrt(vector.dx * vector.dx + vector.dy * vector.dy)
      const targetAngle = Math.atan2(vector.dy, vector.dx) * (180 / Math.PI)
      const diff = Math.abs(angleDifference(this.heading, targetAngle))

      if (diff <= TORPEDO_LOCK_CONE && dist < bestDist) {
        bestTarget = { x: rock.x, y: rock.y, dist }
        bestDist = dist
      }
    }

    if (saucer && !saucer.dead) {
      const vector = getWrappedVector(this.x, this.y, saucer.x, saucer.y)
      const dist = Math.sqrt(vector.dx * vector.dx + vector.dy * vector.dy)
      const targetAngle = Math.atan2(vector.dy, vector.dx) * (180 / Math.PI)
      const diff = Math.abs(angleDifference(this.heading, targetAngle))

      if (diff <= TORPEDO_LOCK_CONE && dist < bestDist) {
        bestTarget = { x: saucer.x, y: saucer.y, dist }
        bestDist = dist
      }
    }

    // Turn towards target
    if (bestTarget) {
      const targetHeading = getAngle(this.x, this.y, bestTarget.x, bestTarget.y)
      const diff = angleDifference(this.heading, targetHeading)
      const turnAmount = Math.sign(diff) * Math.min(Math.abs(diff), TORPEDO_TURN_SPEED * SIM_TIMESTEP)
      this.heading = normalizeAngle(this.heading + turnAmount)
    }

    // Update velocity
    const rad = (this.heading * Math.PI) / 180
    this.vx = Math.cos(rad) * TORPEDO_SPEED
    this.vy = Math.sin(rad) * TORPEDO_SPEED

    advancePosition(this)
    wrapPosition(this)

    // Check star collision
    const distToStar = getWrappedDistance(this.x, this.y, STAR_X, STAR_Y)
    if (distToStar < STAR_CORE_RADIUS) {
      this.dead = true
    }
  }
}

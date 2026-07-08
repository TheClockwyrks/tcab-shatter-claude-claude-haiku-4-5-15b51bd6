import { GRAVITY_MU, GRAVITY_SOFTENING, SIM_TIMESTEP, STAR_X, STAR_Y, CANVAS_WIDTH, CANVAS_HEIGHT } from './constants'
import { wrap } from './utils'
import type { Body } from './types'

export function applyGravity(body: Body, affected: boolean) {
  if (!affected) return

  const dx = STAR_X - body.x
  const dy = STAR_Y - body.y
  const distSq = dx * dx + dy * dy
  const dist = Math.sqrt(distSq)

  const dEff = Math.max(dist, GRAVITY_SOFTENING)
  const aMag = GRAVITY_MU / (dEff * dEff)

  if (dist > 0) {
    body.vx += (aMag * dx) / dist * SIM_TIMESTEP
    body.vy += (aMag * dy) / dist * SIM_TIMESTEP
  }
}

export function advancePosition(body: Body) {
  body.x += body.vx * SIM_TIMESTEP
  body.y += body.vy * SIM_TIMESTEP
}

export function wrapPosition(body: Body) {
  body.x = wrap(body.x, CANVAS_WIDTH)
  body.y = wrap(body.y, CANVAS_HEIGHT)
}

export function checkCircleCollision(
  x1: number,
  y1: number,
  r1: number,
  x2: number,
  y2: number,
  r2: number,
): boolean {
  let dx = x2 - x1
  let dy = y2 - y1

  if (Math.abs(dx) > CANVAS_WIDTH / 2) {
    dx = dx > 0 ? dx - CANVAS_WIDTH : dx + CANVAS_WIDTH
  }
  if (Math.abs(dy) > CANVAS_HEIGHT / 2) {
    dy = dy > 0 ? dy - CANVAS_HEIGHT : dy + CANVAS_HEIGHT
  }

  const distSq = dx * dx + dy * dy
  const minDist = r1 + r2
  return distSq <= minDist * minDist
}

export function getWrappedDistance(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): number {
  let dx = x2 - x1
  let dy = y2 - y1

  if (Math.abs(dx) > CANVAS_WIDTH / 2) {
    dx = dx > 0 ? dx - CANVAS_WIDTH : dx + CANVAS_WIDTH
  }
  if (Math.abs(dy) > CANVAS_HEIGHT / 2) {
    dy = dy > 0 ? dy - CANVAS_HEIGHT : dy + CANVAS_HEIGHT
  }

  return Math.sqrt(dx * dx + dy * dy)
}

export function getWrappedVector(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): { dx: number; dy: number } {
  let dx = x2 - x1
  let dy = y2 - y1

  if (Math.abs(dx) > CANVAS_WIDTH / 2) {
    dx = dx > 0 ? dx - CANVAS_WIDTH : dx + CANVAS_WIDTH
  }
  if (Math.abs(dy) > CANVAS_HEIGHT / 2) {
    dy = dy > 0 ? dy - CANVAS_HEIGHT : dy + CANVAS_HEIGHT
  }

  return { dx, dy }
}

import { CANVAS_HEIGHT, CANVAS_WIDTH } from './constants'
import type { Vector2 } from './types'

export function wrap(value: number, max: number): number {
  const wrapped = value % max
  return wrapped < 0 ? wrapped + max : wrapped
}

export function wrappedDistance(dx: number, dy: number): number {
  const wrappedDx = Math.abs(dx) > CANVAS_WIDTH / 2 ? CANVAS_WIDTH - Math.abs(dx) : Math.abs(dx)
  const wrappedDy = Math.abs(dy) > CANVAS_HEIGHT / 2 ? CANVAS_HEIGHT - Math.abs(dy) : Math.abs(dy)
  return Math.sqrt(wrappedDx * wrappedDx + wrappedDy * wrappedDy)
}

export function wrappedVector(x1: number, y1: number, x2: number, y2: number): Vector2 {
  let dx = x2 - x1
  let dy = y2 - y1

  if (Math.abs(dx) > CANVAS_WIDTH / 2) {
    dx = dx > 0 ? dx - CANVAS_WIDTH : dx + CANVAS_WIDTH
  }
  if (Math.abs(dy) > CANVAS_HEIGHT / 2) {
    dy = dy > 0 ? dy - CANVAS_HEIGHT : dy + CANVAS_HEIGHT
  }

  return { x: dx, y: dy }
}

export function distance(x1: number, y1: number, x2: number, y2: number): number {
  const dx = x2 - x1
  const dy = y2 - y1
  return Math.sqrt(dx * dx + dy * dy)
}

export function angle(x1: number, y1: number, x2: number, y2: number): number {
  return Math.atan2(y2 - y1, x2 - x1) * (180 / Math.PI)
}

export function normalizeAngle(angle: number): number {
  const normalized = angle % 360
  return normalized < 0 ? normalized + 360 : normalized
}

export function angleDifference(a1: number, a2: number): number {
  let diff = a2 - a1
  while (diff > 180) diff -= 360
  while (diff < -180) diff += 360
  return diff
}

export function random(min: number, max: number): number {
  return Math.random() * (max - min) + min
}

export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

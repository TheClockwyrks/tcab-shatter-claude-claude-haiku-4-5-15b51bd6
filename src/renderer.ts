import {
  COLORS,
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  STAR_X,
  STAR_Y,
  STAR_CORE_RADIUS,
  STAR_HALO_RADIUS,
  ROCK_SIZES,
} from './constants'
import { wrap } from './utils'
import type { Ship } from './ship'
import type { Bullet, SaucerBullet } from './bullet'
import type { Rock } from './rock'
import type { Saucer } from './saucer'
import type { Torpedo } from './torpedo'

export class Renderer {
  ctx: CanvasRenderingContext2D
  canvas: HTMLCanvasElement

  constructor(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
    this.canvas = canvas
    this.ctx = ctx
  }

  clear() {
    this.ctx.fillStyle = COLORS.background
    this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)
  }

  drawStar() {
    // Halo
    const gradient = this.ctx.createRadialGradient(STAR_X, STAR_Y, 0, STAR_X, STAR_Y, STAR_HALO_RADIUS)
    gradient.addColorStop(0, COLORS.starHalo + 'aa')
    gradient.addColorStop(1, COLORS.starHalo + '00')
    this.ctx.fillStyle = gradient
    this.ctx.beginPath()
    this.ctx.arc(STAR_X, STAR_Y, STAR_HALO_RADIUS, 0, Math.PI * 2)
    this.ctx.fill()

    // Core
    this.ctx.fillStyle = COLORS.starCore
    this.ctx.shadowColor = COLORS.starCore + '88'
    this.ctx.shadowBlur = 20
    this.ctx.beginPath()
    this.ctx.arc(STAR_X, STAR_Y, STAR_CORE_RADIUS, 0, Math.PI * 2)
    this.ctx.fill()
    this.ctx.shadowColor = 'transparent'
  }

  drawShip(ship: Ship) {
    this.ctx.save()

    const blinkAlpha = ship.invulnerable ? 0.5 + 0.5 * Math.sin(ship.invulnerabilityTimer * Math.PI * 4) : 1

    // Draw at ship position and wrapped positions
    for (let offsetX = -CANVAS_WIDTH; offsetX <= CANVAS_WIDTH; offsetX += CANVAS_WIDTH) {
      for (let offsetY = -CANVAS_HEIGHT; offsetY <= CANVAS_HEIGHT; offsetY += CANVAS_HEIGHT) {
        const x = ship.x + offsetX
        const y = ship.y + offsetY

        this.ctx.translate(x, y)
        this.ctx.rotate((ship.angle * Math.PI) / 180)

        // Draw ship body
        this.ctx.globalAlpha = blinkAlpha
        this.ctx.strokeStyle = COLORS.ship
        this.ctx.lineWidth = 2
        this.ctx.shadowColor = COLORS.ship + '88'
        this.ctx.shadowBlur = 15
        this.ctx.beginPath()
        this.ctx.moveTo(17, 0) // Nose
        this.ctx.lineTo(-10, -13) // Left wing
        this.ctx.lineTo(-5, 0) // Rear center
        this.ctx.lineTo(-10, 13) // Right wing
        this.ctx.closePath()
        this.ctx.stroke()

        // Thrust flame
        if (ship.thrusting) {
          const flameHeight = 8 + Math.random() * 4
          const flameWidth = 3 + Math.random() * 2
          this.ctx.fillStyle = COLORS.thrustFlame
          this.ctx.globalAlpha = blinkAlpha * (0.5 + Math.random() * 0.5)
          this.ctx.shadowColor = COLORS.thrustFlame + '88'
          this.ctx.beginPath()
          this.ctx.moveTo(-5, -flameWidth / 2)
          this.ctx.lineTo(-5 - flameHeight, 0)
          this.ctx.lineTo(-5, flameWidth / 2)
          this.ctx.closePath()
          this.ctx.fill()
        }

        this.ctx.restore()
      }
    }

    this.ctx.globalAlpha = 1
    this.ctx.shadowColor = 'transparent'
  }

  drawBullet(bullet: Bullet) {
    for (let offsetX = -CANVAS_WIDTH; offsetX <= CANVAS_WIDTH; offsetX += CANVAS_WIDTH) {
      for (let offsetY = -CANVAS_HEIGHT; offsetY <= CANVAS_HEIGHT; offsetY += CANVAS_HEIGHT) {
        const x = bullet.x + offsetX
        const y = bullet.y + offsetY

        this.ctx.fillStyle = COLORS.bullet
        this.ctx.shadowColor = COLORS.bullet + '88'
        this.ctx.shadowBlur = 8
        this.ctx.beginPath()
        this.ctx.arc(x, y, bullet.radius, 0, Math.PI * 2)
        this.ctx.fill()
      }
    }
    this.ctx.shadowColor = 'transparent'
  }

  drawSaucerBullet(bullet: SaucerBullet) {
    for (let offsetX = -CANVAS_WIDTH; offsetX <= CANVAS_WIDTH; offsetX += CANVAS_WIDTH) {
      for (let offsetY = -CANVAS_HEIGHT; offsetY <= CANVAS_HEIGHT; offsetY += CANVAS_HEIGHT) {
        const x = bullet.x + offsetX
        const y = bullet.y + offsetY

        this.ctx.fillStyle = COLORS.bullet
        this.ctx.shadowColor = COLORS.bullet + '88'
        this.ctx.shadowBlur = 8
        this.ctx.beginPath()
        this.ctx.arc(x, y, bullet.radius, 0, Math.PI * 2)
        this.ctx.fill()
      }
    }
    this.ctx.shadowColor = 'transparent'
  }

  drawRock(rock: Rock) {
    for (let offsetX = -CANVAS_WIDTH; offsetX <= CANVAS_WIDTH; offsetX += CANVAS_WIDTH) {
      for (let offsetY = -CANVAS_HEIGHT; offsetY <= CANVAS_HEIGHT; offsetY += CANVAS_HEIGHT) {
        const x = rock.x + offsetX
        const y = rock.y + offsetY

        this.ctx.save()
        this.ctx.translate(x, y)
        this.ctx.rotate((rock.rotation * Math.PI) / 180)

        // Calculate damage tint
        const healthPercent = rock.health / ROCK_SIZES[rock.size].health
        const damageAlpha = 1 - healthPercent * 0.3

        // Draw irregular polygon
        this.ctx.strokeStyle = COLORS.rock
        this.ctx.lineWidth = 2
        if (rock.hitFlashTimer > 0) {
          this.ctx.strokeStyle = COLORS.bullet
          this.ctx.lineWidth = 2.5
        }

        this.ctx.shadowColor = COLORS.rock + `${Math.round(damageAlpha * 136).toString(16).padStart(2, '0')}`
        this.ctx.shadowBlur = 12

        const radius = ROCK_SIZES[rock.size].radius
        const points = 8
        const angleStep = (Math.PI * 2) / points

        this.ctx.beginPath()
        for (let i = 0; i < points; i++) {
          const angle = i * angleStep
          const variation = 0.8 + Math.random() * 0.4
          const px = Math.cos(angle) * radius * variation
          const py = Math.sin(angle) * radius * variation
          if (i === 0) this.ctx.moveTo(px, py)
          else this.ctx.lineTo(px, py)
        }
        this.ctx.closePath()
        this.ctx.stroke()

        this.ctx.restore()
      }
    }
    this.ctx.shadowColor = 'transparent'
  }

  drawSaucer(saucer: Saucer) {
    for (let offsetX = -CANVAS_WIDTH; offsetX <= CANVAS_WIDTH; offsetX += CANVAS_WIDTH) {
      for (let offsetY = -CANVAS_HEIGHT; offsetY <= CANVAS_HEIGHT; offsetY += CANVAS_HEIGHT) {
        const x = saucer.x + offsetX
        const y = saucer.y + offsetY

        this.ctx.strokeStyle = COLORS.saucer
        this.ctx.lineWidth = 2
        this.ctx.shadowColor = COLORS.saucer + '88'
        this.ctx.shadowBlur = 15

        // Saucer body
        this.ctx.beginPath()
        this.ctx.ellipse(x, y - 2, 20, 8, 0, 0, Math.PI * 2)
        this.ctx.stroke()

        // Top dome
        this.ctx.beginPath()
        this.ctx.arc(x, y - 6, 6, 0, Math.PI)
        this.ctx.stroke()

        // Window
        this.ctx.fillStyle = COLORS.saucer
        this.ctx.globalAlpha = 0.5
        this.ctx.beginPath()
        this.ctx.arc(x, y - 4, 2, 0, Math.PI * 2)
        this.ctx.fill()
        this.ctx.globalAlpha = 1

        this.ctx.shadowColor = 'transparent'
      }
    }
  }

  drawTorpedo(torpedo: Torpedo) {
    for (let offsetX = -CANVAS_WIDTH; offsetX <= CANVAS_WIDTH; offsetX += CANVAS_WIDTH) {
      for (let offsetY = -CANVAS_HEIGHT; offsetY <= CANVAS_HEIGHT; offsetY += CANVAS_HEIGHT) {
        const x = torpedo.x + offsetX
        const y = torpedo.y + offsetY

        this.ctx.save()
        this.ctx.translate(x, y)
        this.ctx.rotate((torpedo.heading * Math.PI) / 180)

        // Torpedo body
        this.ctx.fillStyle = COLORS.torpedo
        this.ctx.shadowColor = COLORS.torpedo + '88'
        this.ctx.shadowBlur = 12
        this.ctx.beginPath()
        this.ctx.moveTo(8, 0)
        this.ctx.lineTo(-6, -4)
        this.ctx.lineTo(-4, 0)
        this.ctx.lineTo(-6, 4)
        this.ctx.closePath()
        this.ctx.fill()

        // Exhaust trail
        this.ctx.strokeStyle = COLORS.torpedo
        this.ctx.globalAlpha = 0.6
        this.ctx.lineWidth = 1
        this.ctx.beginPath()
        this.ctx.moveTo(-4, 0)
        this.ctx.lineTo(-8, 0)
        this.ctx.stroke()

        this.ctx.restore()
        this.ctx.globalAlpha = 1
        this.ctx.shadowColor = 'transparent'
      }
    }
  }

  drawScore(score: number) {
    this.ctx.font = 'bold 44px monospace'
    this.ctx.fillStyle = COLORS.primaryText
    this.ctx.textAlign = 'left'
    this.ctx.textBaseline = 'top'
    this.ctx.fillText(score.toString(), 40, 28)
  }

  drawLives(lives: number) {
    const shipScale = 0.6
    for (let i = 0; i < lives; i++) {
      const x = 44 + i * 20
      const y = 92

      this.ctx.save()
      this.ctx.translate(x, y)
      this.ctx.scale(shipScale, shipScale)
      this.ctx.strokeStyle = COLORS.ship
      this.ctx.lineWidth = 1.5
      this.ctx.beginPath()
      this.ctx.moveTo(10, 0)
      this.ctx.lineTo(-8, -10)
      this.ctx.lineTo(-5, 0)
      this.ctx.lineTo(-8, 10)
      this.ctx.closePath()
      this.ctx.stroke()
      this.ctx.restore()
    }
  }

  drawTorpedoIndicator(charged: boolean, chargePercent: number) {
    const x = 44
    const y = 140

    // Torpedo glyph
    this.ctx.save()
    this.ctx.translate(x, y)
    this.ctx.fillStyle = charged ? COLORS.torpedo : COLORS.faintText
    this.ctx.globalAlpha = charged ? 1 : 0.5
    this.ctx.fillRect(-3, -4, 8, 8)
    this.ctx.restore()

    // Charge bar
    const barWidth = 16
    const barHeight = 2
    this.ctx.strokeStyle = charged ? COLORS.torpedo : COLORS.faintText
    this.ctx.lineWidth = 1
    this.ctx.globalAlpha = charged ? 1 : 0.5
    this.ctx.strokeRect(x - 4, y + 6, barWidth, barHeight)

    if (chargePercent > 0) {
      this.ctx.fillStyle = charged ? COLORS.torpedo : COLORS.faintText
      this.ctx.fillRect(x - 4, y + 6, barWidth * chargePercent, barHeight)
    }

    this.ctx.globalAlpha = 1
  }

  drawBanner(text: string, progress: number) {
    const alpha = Math.max(0, 1 - progress * 1.5)
    if (alpha <= 0) return

    this.ctx.globalAlpha = alpha
    this.ctx.font = 'bold 48px monospace'
    this.ctx.fillStyle = COLORS.primaryText
    this.ctx.textAlign = 'center'
    this.ctx.textBaseline = 'middle'
    this.ctx.shadowColor = COLORS.primaryText + '88'
    this.ctx.shadowBlur = 20
    this.ctx.fillText(text, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2)
    this.ctx.shadowColor = 'transparent'
    this.ctx.globalAlpha = 1
  }

  drawTitle() {
    this.clear()

    // Draw some dimmed background elements
    this.ctx.globalAlpha = 0.2
    const dummyRocks = [
      { x: 150, y: 140, r: 40 },
      { x: 1100, y: 170, r: 30 },
      { x: 200, y: 580, r: 45 },
      { x: 1050, y: 600, r: 25 },
    ]
    for (const rock of dummyRocks) {
      this.ctx.strokeStyle = COLORS.rock
      this.ctx.lineWidth = 2
      this.ctx.beginPath()
      this.ctx.arc(rock.x, rock.y, rock.r, 0, Math.PI * 2)
      this.ctx.stroke()
    }

    this.ctx.globalAlpha = 0.15
    this.ctx.strokeStyle = COLORS.ship
    this.ctx.lineWidth = 1.5
    this.ctx.beginPath()
    this.ctx.moveTo(290, 450)
    this.ctx.lineTo(310, 440)
    this.ctx.lineTo(305, 450)
    this.ctx.lineTo(310, 460)
    this.ctx.closePath()
    this.ctx.stroke()

    this.ctx.globalAlpha = 1

    // Title
    this.ctx.font = 'bold 80px monospace'
    this.ctx.fillStyle = COLORS.ship
    this.ctx.textAlign = 'center'
    this.ctx.textBaseline = 'middle'
    this.ctx.shadowColor = COLORS.ship + '88'
    this.ctx.shadowBlur = 30
    this.ctx.fillText('SHATTER', CANVAS_WIDTH / 2, 260)
    this.ctx.shadowColor = 'transparent'

    // Tagline
    this.ctx.font = '24px monospace'
    this.ctx.fillStyle = COLORS.secondaryText
    this.ctx.letterSpacing = '2px'
    this.ctx.fillText('GRAVITY WELL SHOOTER', CANVAS_WIDTH / 2, 360)
    this.ctx.letterSpacing = '0px'
  }

  drawMenu(items: string[], selectedIndex: number, offset: number = 0) {
    this.ctx.font = 'bold 32px monospace'
    this.ctx.textAlign = 'center'
    this.ctx.textBaseline = 'middle'

    for (let i = 0; i < items.length; i++) {
      const y = 450 + offset + i * 60
      const isSelected = i === selectedIndex

      if (isSelected) {
        this.ctx.fillStyle = COLORS.primaryText
        this.ctx.shadowColor = COLORS.ship + '88'
        this.ctx.shadowBlur = 15
      } else {
        this.ctx.fillStyle = COLORS.secondaryText
        this.ctx.shadowColor = 'transparent'
      }

      if (isSelected) {
        this.ctx.fillText('▶ ' + items[i] + ' ◀', CANVAS_WIDTH / 2, y)
      } else {
        this.ctx.fillText(items[i], CANVAS_WIDTH / 2, y)
      }
    }
    this.ctx.shadowColor = 'transparent'
  }

  drawGameOver(score: number, wave: number) {
    this.ctx.fillStyle = COLORS.background + 'dd'
    this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

    // Panel background
    this.ctx.strokeStyle = COLORS.secondaryText
    this.ctx.lineWidth = 2
    this.ctx.globalAlpha = 0.3
    this.ctx.fillStyle = COLORS.secondaryText
    this.ctx.fillRect(350, 150, 580, 420)
    this.ctx.globalAlpha = 1
    this.ctx.strokeRect(350, 150, 580, 420)

    // SHATTER label
    this.ctx.font = '20px monospace'
    this.ctx.fillStyle = COLORS.secondaryText
    this.ctx.textAlign = 'center'
    this.ctx.textBaseline = 'top'
    this.ctx.fillText('SHATTER', CANVAS_WIDTH / 2, 170)

    // GAME OVER
    this.ctx.font = 'bold 64px monospace'
    this.ctx.fillStyle = COLORS.ship
    this.ctx.shadowColor = COLORS.ship + '88'
    this.ctx.shadowBlur = 20
    this.ctx.fillText('GAME OVER', CANVAS_WIDTH / 2, 240)
    this.ctx.shadowColor = 'transparent'

    // Score and wave
    this.ctx.font = 'bold 28px monospace'
    this.ctx.fillStyle = COLORS.primaryText
    this.ctx.fillText('SCORE ' + score, CANVAS_WIDTH / 2, 330)

    this.ctx.font = '20px monospace'
    this.ctx.fillStyle = COLORS.secondaryText
    this.ctx.fillText('WAVE ' + wave, CANVAS_WIDTH / 2, 370)
  }

  drawControls(y: number) {
    this.ctx.font = '16px monospace'
    this.ctx.fillStyle = COLORS.faintText
    this.ctx.textAlign = 'center'
    this.ctx.fillText('▲ ▼  MOVE     ENTER  SELECT', CANVAS_WIDTH / 2, y)
  }

  drawHowToPlay() {
    this.clear()

    this.ctx.font = 'bold 32px monospace'
    this.ctx.fillStyle = COLORS.ship
    this.ctx.textAlign = 'center'
    this.ctx.textBaseline = 'top'
    this.ctx.shadowColor = COLORS.ship + '88'
    this.ctx.shadowBlur = 15
    this.ctx.fillText('HOW TO PLAY', CANVAS_WIDTH / 2, 30)
    this.ctx.shadowColor = 'transparent'

    const lines = [
      'ROTATE with LEFT/RIGHT or A/D',
      'THRUST with UP or W',
      'FIRE with SPACE',
      'PAUSE with ESC or P',
      '',
      'Shoot rocks to split them into smaller',
      'pieces. The smallest pieces vanish.',
      '',
      'The STAR at the center pulls all bullets',
      'and rocks toward it, curving their paths.',
      '',
      'Your ship is powered and free from the',
      "star's pull, so you control it fully.",
      '',
      'Clear each wave to advance to the next.',
      'An enemy saucer hunts you on a timer.',
      '',
      'You start with 3 ships. Lose them all',
      'and the game ends. Extra ships appear',
      'every 10,000 points.',
    ]

    this.ctx.font = '14px monospace'
    this.ctx.fillStyle = COLORS.primaryText
    this.ctx.textAlign = 'center'
    this.ctx.textBaseline = 'top'

    let y = 100
    for (const line of lines) {
      this.ctx.fillText(line, CANVAS_WIDTH / 2, y)
      y += 24
    }

    this.drawControls(CANVAS_HEIGHT - 40)
  }
}

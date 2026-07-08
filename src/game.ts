import { Ship } from './ship'
import { Bullet, SaucerBullet } from './bullet'
import { Rock } from './rock'
import { Saucer } from './saucer'
import { Torpedo } from './torpedo'
import { Renderer } from './renderer'
import {
  SIM_TIMESTEP,
  ROCK_SIZES,
  RESPAWN_INVULNERABILITY,
  WAVE_BANNER_DURATION,
  EXTRA_LIFE_THRESHOLD,
  SAUCER_SPAWN_DELAY,
  SAUCER_SPAWN_INTERVAL,
  TORPEDO_RECHARGE_TIME,
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  STAR_CORE_RADIUS,
  SHIP_RADIUS,
  WAVE_SPEED_MULTIPLIER,
  WAVE_SPEED_MULTIPLIER_CAP,
} from './constants'
import { checkCircleCollision, getWrappedDistance } from './physics'
import { random, randomInt } from './utils'
import type { GameState, GameMode, RockSize } from './types'
import type { Vector2 } from './types'

export class Game {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  renderer: Renderer

  state: GameState = 'title'
  mode: GameMode = 'warhead'

  ship = new Ship()
  rocks: Rock[] = []
  bullets: Bullet[] = []
  saucerBullets: SaucerBullet[] = []
  saucer: Saucer | null = null
  torpedoes: Torpedo[] = []

  score = 0
  lives = 3
  wave = 1
  waveSpeedMultiplier = 1.0
  nextLifeThreshold = EXTRA_LIFE_THRESHOLD

  saucerSpawnTimer = SAUCER_SPAWN_DELAY
  saucerSpawnInterval = SAUCER_SPAWN_INTERVAL[0]

  waveBannerTimer = 0
  menuSelection = 0
  pauseSelection = 0
  lastShotTime = -Infinity
  torpedoChargeTime = this.mode === 'warhead' ? TORPEDO_RECHARGE_TIME : 0
  accumulatedTime = 0

  constructor(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
    this.canvas = canvas
    this.ctx = ctx
    this.renderer = new Renderer(canvas, ctx)
    this.setupInputHandlers()
  }

  start() {
    this.gameLoop()
  }

  private gameLoop = () => {
    this.update()
    this.render()
    requestAnimationFrame(this.gameLoop)
  }

  private setupInputHandlers() {
    const keys = new Map<string, boolean>()

    window.addEventListener('keydown', (e) => {
      keys.set(e.key.toLowerCase(), true)

      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        this.handleMenuSelect()
      }
      if (e.key === 'Escape') {
        e.preventDefault()
        if (this.state === 'playing') {
          this.state = 'paused'
          this.pauseSelection = 0
        } else if (this.state === 'paused' || this.state === 'howToPlay') {
          if (this.state === 'paused') {
            this.state = 'title'
            this.menuSelection = 0
          } else {
            this.state = 'title'
            this.menuSelection = 0
          }
        }
      }
      if ((e.key === 'p' || e.key === 'P') && this.state === 'playing') {
        e.preventDefault()
        this.state = 'paused'
        this.pauseSelection = 0
      }
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault()
        this.menuSelection = Math.max(0, this.menuSelection - 1)
        this.pauseSelection = Math.max(0, this.pauseSelection - 1)
      }
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault()
        if (this.state === 'title') {
          this.menuSelection = Math.min(1, this.menuSelection + 1)
        } else if (this.state === 'paused') {
          this.pauseSelection = Math.min(2, this.pauseSelection + 1)
        }
      }
    })

    window.addEventListener('keyup', (e) => {
      keys.set(e.key.toLowerCase(), false)
    })

    this.getInput = () => ({
      turnLeft: keys.get('arrowleft') || keys.get('a') || false,
      turnRight: keys.get('arrowright') || keys.get('d') || false,
      thrust: keys.get('arrowup') || keys.get('w') || false,
      fire: keys.get(' ') || false,
      fireTorpedo: keys.get('f') || false,
    })
  }

  private getInput: () => {
    turnLeft: boolean
    turnRight: boolean
    thrust: boolean
    fire: boolean
    fireTorpedo: boolean
  } = () => ({ turnLeft: false, turnRight: false, thrust: false, fire: false, fireTorpedo: false })

  private update() {
    const input = this.getInput()

    if (this.state === 'title' || this.state === 'howToPlay' || this.state === 'paused' || this.state === 'gameOver') {
      return
    }

    this.accumulatedTime += 1 / 60
    while (this.accumulatedTime >= SIM_TIMESTEP) {
      this.updateSimulation(input)
      this.accumulatedTime -= SIM_TIMESTEP
    }
  }

  private updateSimulation(input: { turnLeft: boolean; turnRight: boolean; thrust: boolean; fire: boolean; fireTorpedo: boolean }) {
    // Update ship
    this.ship.update({
      turnLeft: input.turnLeft,
      turnRight: input.turnRight,
      thrust: input.thrust,
    })

    // Update rocks
    for (const rock of this.rocks) {
      rock.update()
    }
    this.rocks = this.rocks.filter((r) => !r.dead)

    // Update bullets
    for (const bullet of this.bullets) {
      bullet.update()
    }
    this.bullets = this.bullets.filter((b) => !b.dead)

    // Update saucer bullets
    for (const bullet of this.saucerBullets) {
      bullet.update()
    }
    this.saucerBullets = this.saucerBullets.filter((b) => !b.dead)

    // Update torpedoes
    for (const torpedo of this.torpedoes) {
      torpedo.update(this.rocks, this.saucer)
    }
    this.torpedoes = this.torpedoes.filter((t) => !t.dead)

    // Update saucer
    if (this.saucer && !this.saucer.dead) {
      const newBullets = this.saucer.update(this.ship.x, this.ship.y)
      this.saucerBullets.push(...newBullets)
    } else {
      this.saucer = null
    }

    // Fire handling
    const now = Date.now() / 1000
    if (input.fire && now - this.lastShotTime >= 0.18 && this.bullets.length < 4) {
      const bullet = new Bullet(this.ship.x, this.ship.y, this.ship.vx, this.ship.vy, this.ship.angle)
      this.bullets.push(bullet)
      this.lastShotTime = now
    }

    // Torpedo firing
    if (input.fireTorpedo && this.torpedoChargeTime >= TORPEDO_RECHARGE_TIME) {
      const torpedo = new Torpedo(this.ship.x, this.ship.y, this.ship.angle)
      this.torpedoes.push(torpedo)
      this.torpedoChargeTime = 0
    }

    // Update torpedo charge
    if (this.torpedoChargeTime < TORPEDO_RECHARGE_TIME) {
      this.torpedoChargeTime += SIM_TIMESTEP
    }

    // Saucer spawn
    this.saucerSpawnTimer -= SIM_TIMESTEP
    if (this.saucerSpawnTimer <= 0) {
      if (!this.saucer || this.saucer.dead) {
        this.saucer = new Saucer()
        this.saucerSpawnTimer = random(SAUCER_SPAWN_INTERVAL[0], SAUCER_SPAWN_INTERVAL[1])
      }
    }

    // Collisions - bullets vs rocks
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const bullet = this.bullets[i]
      for (let j = this.rocks.length - 1; j >= 0; j--) {
        const rock = this.rocks[j]
        if (checkCircleCollision(bullet.x, bullet.y, bullet.radius, rock.x, rock.y, rock.radius)) {
          const destroyed = rock.takeDamage(1)
          bullet.dead = true

          if (destroyed) {
            this.rocks.splice(j, 1)
            this.score += ROCK_SIZES[rock.size].score
            if (this.score >= this.nextLifeThreshold) {
              this.lives++
              this.nextLifeThreshold += EXTRA_LIFE_THRESHOLD
            }

            // Split rock
            if (rock.size === 'large') {
              const fragment1 = this.createRockFragment(rock, 'medium', -90)
              const fragment2 = this.createRockFragment(rock, 'medium', 90)
              this.rocks.push(fragment1, fragment2)
            } else if (rock.size === 'medium') {
              const fragment1 = this.createRockFragment(rock, 'small', -90)
              const fragment2 = this.createRockFragment(rock, 'small', 90)
              this.rocks.push(fragment1, fragment2)
            }
          }

          break
        }
      }
    }

    // Collisions - torpedoes vs rocks
    for (let i = this.torpedoes.length - 1; i >= 0; i--) {
      const torpedo = this.torpedoes[i]
      for (let j = this.rocks.length - 1; j >= 0; j--) {
        const rock = this.rocks[j]
        if (checkCircleCollision(torpedo.x, torpedo.y, torpedo.radius, rock.x, rock.y, rock.radius)) {
          torpedo.dead = true
          this.rocks.splice(j, 1)

          this.score += ROCK_SIZES[rock.size].score
          if (this.score >= this.nextLifeThreshold) {
            this.lives++
            this.nextLifeThreshold += EXTRA_LIFE_THRESHOLD
          }

          // Split with harder scatter
          if (rock.size === 'large') {
            const fragment1 = this.createRockFragment(rock, 'medium', -90, true)
            const fragment2 = this.createRockFragment(rock, 'medium', 90, true)
            this.rocks.push(fragment1, fragment2)
          } else if (rock.size === 'medium') {
            const fragment1 = this.createRockFragment(rock, 'small', -90, true)
            const fragment2 = this.createRockFragment(rock, 'small', 90, true)
            this.rocks.push(fragment1, fragment2)
          }

          break
        }
      }
    }

    // Collisions - bullets vs saucer
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const bullet = this.bullets[i]
      if (this.saucer && !this.saucer.dead && checkCircleCollision(bullet.x, bullet.y, bullet.radius, this.saucer.x, this.saucer.y, this.saucer.radius)) {
        bullet.dead = true
        this.saucer.dead = true
        this.score += 200
        if (this.score >= this.nextLifeThreshold) {
          this.lives++
          this.nextLifeThreshold += EXTRA_LIFE_THRESHOLD
        }
      }
    }

    // Collisions - torpedoes vs saucer
    for (let i = this.torpedoes.length - 1; i >= 0; i--) {
      const torpedo = this.torpedoes[i]
      if (this.saucer && !this.saucer.dead && checkCircleCollision(torpedo.x, torpedo.y, torpedo.radius, this.saucer.x, this.saucer.y, this.saucer.radius)) {
        torpedo.dead = true
        this.saucer.dead = true
        this.score += 200
        if (this.score >= this.nextLifeThreshold) {
          this.lives++
          this.nextLifeThreshold += EXTRA_LIFE_THRESHOLD
        }
      }
    }

    // Collisions - ship vs rocks
    if (!this.ship.invulnerable) {
      for (const rock of this.rocks) {
        if (checkCircleCollision(this.ship.x, this.ship.y, this.ship.radius, rock.x, rock.y, rock.radius)) {
          this.loseLife()
          break
        }
      }
    }

    // Collisions - ship vs saucer
    if (!this.ship.invulnerable && this.saucer && !this.saucer.dead) {
      if (checkCircleCollision(this.ship.x, this.ship.y, this.ship.radius, this.saucer.x, this.saucer.y, this.saucer.radius)) {
        this.loseLife()
      }
    }

    // Collisions - ship vs saucer bullets
    if (!this.ship.invulnerable) {
      for (const bullet of this.saucerBullets) {
        if (checkCircleCollision(this.ship.x, this.ship.y, this.ship.radius, bullet.x, bullet.y, bullet.radius)) {
          bullet.dead = true
          this.loseLife()
          break
        }
      }
    }

    // Rock recycling
    const rocksToAdd: Rock[] = []
    for (const rock of this.rocks) {
      if (rock.dead) {
        const replacement = this.spawnRockFromEdge(rock.size)
        rocksToAdd.push(replacement)
        rock.dead = false // Mark as handled
      }
    }

    // Remove dead rocks and add replacements
    this.rocks = this.rocks.filter((r) => !r.dead)
    this.rocks.push(...rocksToAdd)

    // Check wave clear
    if (this.rocks.length === 0) {
      this.wave++
      this.waveSpeedMultiplier = Math.min(
        1 + (this.wave - 1) * (WAVE_SPEED_MULTIPLIER - 1),
        WAVE_SPEED_MULTIPLIER_CAP,
      )
      this.waveBannerTimer = WAVE_BANNER_DURATION
      this.spawnWave()
    }
  }

  private createRockFragment(parent: Rock, size: RockSize, angleOffset: number, isTorpedo = false): Rock {
    const perpAngle = angleOffset === -90 ? parent.rotation - 90 : parent.rotation + 90
    const perpRad = (perpAngle * Math.PI) / 180

    const kickForce = isTorpedo ? 240 : 90
    const kickVx = Math.cos(perpRad) * kickForce
    const kickVy = Math.sin(perpRad) * kickForce

    const newVx = parent.vx + kickVx
    const newVy = parent.vy + kickVy

    const rock = new Rock(parent.x, parent.y, newVx, newVy, size)
    return rock
  }

  private loseLife() {
    this.lives--
    if (this.lives > 0) {
      this.ship.reset()
      this.ship.setInvulnerable(RESPAWN_INVULNERABILITY)
    } else {
      this.state = 'gameOver'
    }
  }

  private spawnWave() {
    const numRocks = 3 + this.wave
    for (let i = 0; i < numRocks; i++) {
      let x: number, y: number
      let valid = false

      while (!valid) {
        x = Math.random() * CANVAS_WIDTH
        y = Math.random() * CANVAS_HEIGHT

        const distToShip = Math.sqrt((x - this.ship.x) ** 2 + (y - this.ship.y) ** 2)
        const distToStar = Math.sqrt((x - 640) ** 2 + (y - 360) ** 2)

        valid = distToShip >= 300 && distToStar >= 200
      }

      const baseSpeed = ROCK_SIZES.large.baseSpeed
      const adjustedSpeed = [
        baseSpeed[0] * this.waveSpeedMultiplier,
        baseSpeed[1] * this.waveSpeedMultiplier,
      ] as [number, number]

      const speed = random(adjustedSpeed[0], adjustedSpeed[1])
      const angle = Math.random() * 360
      const rad = (angle * Math.PI) / 180
      const vx = Math.cos(rad) * speed
      const vy = Math.sin(rad) * speed

      const rock = new Rock(x, y, vx, vy, 'large')
      this.rocks.push(rock)
    }
  }

  private spawnRockFromEdge(size: RockSize): Rock {
    const edge = randomInt(0, 3)
    let x = 0,
      y = 0

    switch (edge) {
      case 0: // Top
        x = Math.random() * CANVAS_WIDTH
        y = -ROCK_SIZES[size].radius - 5
        break
      case 1: // Right
        x = CANVAS_WIDTH + ROCK_SIZES[size].radius + 5
        y = Math.random() * CANVAS_HEIGHT
        break
      case 2: // Bottom
        x = Math.random() * CANVAS_WIDTH
        y = CANVAS_HEIGHT + ROCK_SIZES[size].radius + 5
        break
      case 3: // Left
        x = -ROCK_SIZES[size].radius - 5
        y = Math.random() * CANVAS_HEIGHT
        break
    }

    const baseSpeed = ROCK_SIZES[size].baseSpeed
    const adjustedSpeed = [
      baseSpeed[0] * this.waveSpeedMultiplier,
      baseSpeed[1] * this.waveSpeedMultiplier,
    ] as [number, number]

    const speed = random(adjustedSpeed[0], adjustedSpeed[1])

    // Direction toward center
    const angle = Math.atan2(CANVAS_HEIGHT / 2 - y, CANVAS_WIDTH / 2 - x)
    const vx = Math.cos(angle) * speed
    const vy = Math.sin(angle) * speed

    return new Rock(x, y, vx, vy, size)
  }

  private handleMenuSelect() {
    if (this.state === 'title') {
      if (this.menuSelection === 0) {
        this.startNewGame()
      } else {
        this.state = 'howToPlay'
      }
    } else if (this.state === 'howToPlay') {
      this.state = 'title'
      this.menuSelection = 0
    } else if (this.state === 'paused') {
      if (this.pauseSelection === 0) {
        this.state = 'playing'
      } else if (this.pauseSelection === 1) {
        this.startNewGame()
      } else if (this.pauseSelection === 2) {
        this.state = 'title'
        this.menuSelection = 0
      }
    } else if (this.state === 'gameOver') {
      if (this.menuSelection === 0) {
        this.startNewGame()
      } else {
        this.state = 'title'
        this.menuSelection = 0
      }
    }
  }

  private startNewGame() {
    this.state = 'playing'
    this.ship = new Ship()
    this.rocks = []
    this.bullets = []
    this.saucerBullets = []
    this.saucer = null
    this.torpedoes = []
    this.score = 0
    this.lives = 3
    this.wave = 1
    this.waveSpeedMultiplier = 1.0
    this.nextLifeThreshold = EXTRA_LIFE_THRESHOLD
    this.saucerSpawnTimer = SAUCER_SPAWN_DELAY
    this.waveBannerTimer = 0
    this.torpedoChargeTime = TORPEDO_RECHARGE_TIME
    this.lastShotTime = -Infinity
    this.accumulatedTime = 0
    this.spawnWave()
  }

  private render() {
    if (this.state === 'title') {
      this.renderer.drawTitle()
      this.renderer.drawMenu(['PLAY', 'HOW TO PLAY'], this.menuSelection, 0)
      this.renderer.drawControls(CANVAS_HEIGHT - 40)
    } else if (this.state === 'howToPlay') {
      this.renderer.drawHowToPlay()
    } else if (this.state === 'playing') {
      this.renderer.clear()
      this.renderer.drawStar()

      for (const rock of this.rocks) {
        this.renderer.drawRock(rock)
      }

      for (const bullet of this.bullets) {
        this.renderer.drawBullet(bullet)
      }

      for (const bullet of this.saucerBullets) {
        this.renderer.drawSaucerBullet(bullet)
      }

      for (const torpedo of this.torpedoes) {
        this.renderer.drawTorpedo(torpedo)
      }

      if (this.saucer && !this.saucer.dead) {
        this.renderer.drawSaucer(this.saucer)
      }

      this.renderer.drawShip(this.ship)

      this.renderer.drawScore(this.score)
      this.renderer.drawLives(this.lives)

      if (this.mode === 'warhead') {
        const charged = this.torpedoChargeTime >= TORPEDO_RECHARGE_TIME
        const chargePercent = Math.min(1, this.torpedoChargeTime / TORPEDO_RECHARGE_TIME)
        this.renderer.drawTorpedoIndicator(charged, chargePercent)
      }

      if (this.waveBannerTimer > 0) {
        this.waveBannerTimer -= 1 / 60
        this.renderer.drawBanner(`WAVE ${this.wave}`, this.waveBannerTimer / WAVE_BANNER_DURATION)
      }
    } else if (this.state === 'paused') {
      this.renderer.clear()
      this.renderer.drawStar()

      for (const rock of this.rocks) {
        this.renderer.drawRock(rock)
      }

      for (const bullet of this.bullets) {
        this.renderer.drawBullet(bullet)
      }

      for (const torpedo of this.torpedoes) {
        this.renderer.drawTorpedo(torpedo)
      }

      if (this.saucer && !this.saucer.dead) {
        this.renderer.drawSaucer(this.saucer)
      }

      this.renderer.drawShip(this.ship)

      this.renderer.drawScore(this.score)
      this.renderer.drawLives(this.lives)

      // Darken
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)'
      this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

      this.renderer.drawMenu(['RESUME', 'RESTART', 'QUIT TO MENU'], this.pauseSelection)
    } else if (this.state === 'gameOver') {
      this.renderer.clear()
      this.renderer.drawStar()

      for (const rock of this.rocks) {
        this.renderer.drawRock(rock)
      }

      this.renderer.drawGameOver(this.score, this.wave)
      this.renderer.drawMenu(['PLAY AGAIN', 'MENU'], this.menuSelection, 60)
    }
  }
}

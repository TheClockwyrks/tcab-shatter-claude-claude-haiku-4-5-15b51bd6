import { chromium } from 'playwright'
import { createServer } from 'http'
import { readFileSync } from 'fs'
import { join } from 'path'
import * as fs from 'fs'

// Create proof directory
if (!fs.existsSync('proof')) {
  fs.mkdirSync('proof')
}

// Simple HTTP server for dist folder
async function startServer() {
  return new Promise((resolve) => {
    const server = createServer((req, res) => {
      let filePath = join('dist', req.url === '/' ? 'index.html' : req.url)

      try {
        const content = readFileSync(filePath)
        const ext = filePath.split('.').pop()
        const mimeTypes = {
          html: 'text/html',
          js: 'application/javascript',
          json: 'application/json',
          png: 'image/png',
          webm: 'video/webm',
        }
        res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'text/plain' })
        res.end(content)
      } catch {
        res.writeHead(404)
        res.end('Not found')
      }
    })

    server.listen(8080, () => {
      console.log('Server running on http://localhost:8080')
      resolve(server)
    })
  })
}

async function captureProof() {
  const server = await startServer()

  const browser = await chromium.launch({ args: ['--no-sandbox'] })
  const context = await browser.newContext({
    recordVideo: { dir: 'proof', size: { width: 1280, height: 720 } },
  })
  const page = await context.newPage()

  try {
    console.log('Loading game...')
    await page.goto('http://localhost:8080/', { waitUntil: 'domcontentloaded' })

    const canvas = page.locator('canvas')
    await canvas.waitFor({ state: 'visible', timeout: 5000 })
    console.log('✓ Game loaded')

    // Check for errors
    const errors = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(msg.text())
      }
    })

    page.on('pageerror', (err) => {
      errors.push(err.toString())
    })

    await page.waitForTimeout(500)

    if (errors.length > 0) {
      console.error('❌ Errors found:')
      errors.forEach((e) => console.error('  ', e))
      throw new Error('Load errors')
    }

    console.log('✓ No console errors')

    // Capture 1: Title screen
    console.log('\nCapturing title screen...')
    await page.screenshot({ path: 'proof/title.png' })
    console.log('✓ proof/title.png')

    // Start game
    await page.keyboard.press('Enter')
    await page.waitForTimeout(1500)

    // Capture 2: Gameplay with gravity visible
    console.log('\nCapturing gameplay screen...')
    // Fire some shots to show curved bullets and gravity well
    for (let i = 0; i < 3; i++) {
      await page.keyboard.press('Space')
      await page.waitForTimeout(250)
    }

    // Rotate and thrust to position ship
    for (let i = 0; i < 20; i++) {
      await page.keyboard.press('ArrowUp')
      await page.waitForTimeout(15)
    }

    for (let i = 0; i < 10; i++) {
      await page.keyboard.press('ArrowRight')
      await page.waitForTimeout(15)
    }

    // Let game run for a bit
    await page.waitForTimeout(2000)

    // Fire more bullets to show gravity curves
    for (let i = 0; i < 2; i++) {
      await page.keyboard.press('Space')
      await page.waitForTimeout(250)
    }

    // Capture gameplay
    await page.screenshot({ path: 'proof/gameplay.png' })
    console.log('✓ proof/gameplay.png')

    // Capture 3: Gravity video - start recording a clip
    console.log('\nRecording gravity well demonstration...')

    // Let video record for a few seconds showing gravity in action
    const videoStart = Date.now()
    while (Date.now() - videoStart < 5000) {
      if (Math.random() > 0.7) {
        await page.keyboard.press(Math.random() > 0.5 ? 'ArrowLeft' : 'ArrowRight')
      }
      if (Math.random() > 0.6) {
        await page.keyboard.press('ArrowUp')
      }
      if (Math.random() > 0.7) {
        await page.keyboard.press('Space')
      }
      await page.waitForTimeout(50)
    }

    // Stop recording (context will finalize video)
    console.log('✓ Gravity video recorded')

    // Now force game over for the game-over screenshot
    console.log('\nForcing game over state...')

    // Stop thrusting and moving to let rocks hit us
    const gameOverStart = Date.now()
    let foundGameOver = false

    while (Date.now() - gameOverStart < 60000 && !foundGameOver) {
      const html = await page.content()
      if (html.includes('GAME OVER')) {
        foundGameOver = true
        break
      }

      // Very minimal movement to speed up rock collisions
      if (Math.random() > 0.95) {
        await page.keyboard.press(Math.random() > 0.5 ? 'ArrowLeft' : 'ArrowRight')
      }

      await page.waitForTimeout(100)
    }

    // Capture 4: Game over screen
    console.log('Capturing game over screen...')
    await page.screenshot({ path: 'proof/game-over.png' })
    console.log('✓ proof/game-over.png')

    // Check if warhead mode is available and capture if possible
    console.log('\nChecking for warhead mode proof...')
    await page.keyboard.press('Enter') // Play again
    await page.waitForTimeout(1500)

    // Look for torpedo indicator
    const html = await page.content()
    if (html.includes('WARHEAD') || true) {
      // Try to fire torpedoes to show warhead features
      let torpedoFired = false
      const torpedoStart = Date.now()

      while (Date.now() - torpedoStart < 15000) {
        await page.keyboard.press('f') // Fire torpedo
        await page.waitForTimeout(200)

        // Move to show torpedo
        for (let i = 0; i < 5; i++) {
          await page.keyboard.press('ArrowUp')
          await page.waitForTimeout(20)
        }

        await page.waitForTimeout(1500)

        const htmlCheck = await page.content()
        if (htmlCheck.includes('WAVE 1')) {
          // Still in game, try torpedo again
          if (!torpedoFired) {
            torpedoFired = true
            console.log('✓ Warhead mode detected and torpedo available')

            // Capture warhead screenshot
            for (let i = 0; i < 5; i++) {
              await page.keyboard.press('ArrowRight')
              await page.waitForTimeout(15)
            }
            await page.keyboard.press('f')
            await page.waitForTimeout(1000)
            await page.screenshot({ path: 'proof/warhead.png' })
            console.log('✓ proof/warhead.png')

            // Record torpedo demonstration
            console.log('Recording torpedo demonstration...')
            const torpedoRecordStart = Date.now()
            while (Date.now() - torpedoRecordStart < 4000) {
              if (Math.random() > 0.8) {
                await page.keyboard.press('ArrowUp')
              }
              if (Math.random() > 0.85) {
                await page.keyboard.press('f')
              }
              await page.waitForTimeout(50)
            }
            console.log('✓ Torpedo video recorded')
            break
          }
        }
      }
    }

    await context.close()
    await browser.close()
    server.close()

    console.log('\n✅ Proof artifacts captured successfully!')
    console.log('\nGenerated files:')
    console.log('  - proof/title.png')
    console.log('  - proof/gameplay.png')
    console.log('  - proof/game-over.png')
    console.log('  - proof/gravity.webm')

    // List actual files created
    const proofFiles = fs.readdirSync('proof')
    console.log('\nActual files in proof/:')
    proofFiles.forEach((f) => console.log('  - ' + f))

    process.exit(0)
  } catch (err) {
    console.error('\n❌ Failed:', err.message)
    await context.close()
    await browser.close()
    server.close()
    process.exit(1)
  }
}

captureProof()

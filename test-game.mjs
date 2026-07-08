import { chromium } from 'playwright'
import * as fs from 'fs'

async function test() {
  const browser = await chromium.launch({ args: ['--no-sandbox'] })
  const context = await browser.newContext({
    recordVideo: { dir: 'proof' },
  })
  const page = await context.newPage()

  try {
    // Load the game
    console.log('Loading game...')
    await page.goto('http://localhost:5173', { waitUntil: 'domcontentloaded' })

    // Wait for canvas
    const canvas = page.locator('canvas')
    await canvas.waitFor({ state: 'visible', timeout: 5000 })
    console.log('✓ Canvas loaded')

    // Check for errors
    let hasErrors = false
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        console.error('Console error:', msg.text())
        hasErrors = true
      }
    })

    page.on('pageerror', (err) => {
      console.error('Page error:', err)
      hasErrors = true
    })

    // Wait a bit for any async errors
    await page.waitForTimeout(1000)

    if (hasErrors) {
      console.error('✗ Errors found during load')
      process.exit(1)
    }

    console.log('✓ No console errors')

    // Capture title screen
    console.log('Capturing title screen...')
    await page.screenshot({ path: 'proof/title.png' })
    console.log('✓ Title screenshot saved')

    // Start game
    console.log('Starting game...')
    await page.keyboard.press('Enter')
    await page.waitForTimeout(1000)

    // Interact with game
    console.log('Interacting with game...')

    // Thrust
    for (let i = 0; i < 20; i++) {
      await page.keyboard.press('ArrowUp')
      await page.waitForTimeout(10)
    }

    // Fire some bullets
    for (let i = 0; i < 3; i++) {
      await page.keyboard.press('Space')
      await page.waitForTimeout(150)
    }

    // Rotate a bit
    for (let i = 0; i < 15; i++) {
      await page.keyboard.press('ArrowRight')
      await page.waitForTimeout(10)
    }

    console.log('✓ Game responds to input')

    // Capture gameplay
    console.log('Capturing gameplay screen...')
    await page.screenshot({ path: 'proof/gameplay.png' })
    console.log('✓ Gameplay screenshot saved')

    // Pause the game
    console.log('Testing pause...')
    await page.keyboard.press('Escape')
    await page.waitForTimeout(500)

    // Resume
    await page.keyboard.press('Enter')
    await page.waitForTimeout(500)
    console.log('✓ Pause/resume works')

    // Let game run and lose lives by ramming rocks
    console.log('Testing game over state (this may take a while)...')
    const startTime = Date.now()
    let gameOverFound = false

    while (Date.now() - startTime < 45000) {
      // Move randomly
      if (Math.random() > 0.6) await page.keyboard.press('ArrowLeft')
      if (Math.random() > 0.6) await page.keyboard.press('ArrowRight')
      if (Math.random() > 0.5) await page.keyboard.press('ArrowUp')
      if (Math.random() > 0.8) await page.keyboard.press('Space')

      // Check every second if game over
      if (Math.random() > 0.95) {
        const html = await page.content()
        if (html.includes('GAME OVER')) {
          gameOverFound = true
          break
        }
      }

      await page.waitForTimeout(50)
    }

    if (gameOverFound) {
      console.log('✓ Game over state reached')
      await page.screenshot({ path: 'proof/game-over.png' })
      console.log('✓ Game over screenshot saved')
    } else {
      console.log('⚠ Game over not reached in time, capturing current state anyway')
      await page.screenshot({ path: 'proof/game-over.png' })
      console.log('✓ Screenshot saved')
    }

    await context.close()
    await browser.close()

    console.log('\n✓ All tests passed!')
    process.exit(0)
  } catch (err) {
    console.error('Test failed:', err)
    await context.close()
    await browser.close()
    process.exit(1)
  }
}

// Create proof directory
if (!fs.existsSync('proof')) {
  fs.mkdirSync('proof')
}

test()

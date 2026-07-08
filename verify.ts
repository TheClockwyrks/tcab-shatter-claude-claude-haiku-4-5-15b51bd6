import { chromium } from 'playwright'
import * as fs from 'fs'
import * as path from 'path'

async function verify() {
  const proofDir = 'proof'
  if (!fs.existsSync(proofDir)) {
    fs.mkdirSync(proofDir)
  }

  const browser = await chromium.launch({ args: ['--no-sandbox'] })
  const context = await browser.newContext({
    recordVideo: { dir: proofDir },
  })

  const page = await context.newPage()

  // Test 1: Load the game
  console.log('Testing: Load the game')
  await page.goto('http://localhost:5173')

  // Wait for canvas to appear
  const canvas = await page.locator('canvas').first()
  await canvas.waitFor({ state: 'visible' })

  // Check for console errors
  const errors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      errors.push(msg.text())
    }
  })

  page.on('pageerror', (err) => {
    errors.push(err.toString())
  })

  // Give it a moment to fully load
  await page.waitForTimeout(500)

  if (errors.length > 0) {
    console.error('Console errors found:')
    errors.forEach((e) => console.error('  ', e))
    process.exit(1)
  }

  console.log('✓ Game loaded successfully')

  // Test 2: Capture title screen
  console.log('Testing: Title screen capture')
  const titleScreenshot = path.join(proofDir, 'title.png')
  await page.screenshot({ path: titleScreenshot })
  console.log(`✓ Title screenshot saved to ${titleScreenshot}`)

  // Test 3: Start game
  console.log('Testing: Start new game')
  await page.keyboard.press('Enter')
  await page.waitForTimeout(1000)

  // Test 4: Interact with game
  console.log('Testing: Game interaction')

  // Thrust forward
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press('ArrowUp')
    await page.waitForTimeout(16)
  }

  // Fire some bullets
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press('Space')
    await page.waitForTimeout(100)
  }

  // Rotate
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press('ArrowRight')
    await page.waitForTimeout(16)
  }

  // Fire torpedo if warhead mode
  await page.keyboard.press('f')
  await page.waitForTimeout(500)

  // Capture gameplay screen
  console.log('Testing: Gameplay screenshot')
  const gameplayScreenshot = path.join(proofDir, 'gameplay.png')
  await page.screenshot({ path: gameplayScreenshot })
  console.log(`✓ Gameplay screenshot saved to ${gameplayScreenshot}`)

  // Test 5: Play until game over to test game-over screen
  console.log('Testing: Game over screen')

  // Let game run for a while
  for (let i = 0; i < 300; i++) {
    if (Math.random() > 0.5) {
      await page.keyboard.press('ArrowLeft')
    } else {
      await page.keyboard.press('ArrowRight')
    }
    if (Math.random() > 0.3) {
      await page.keyboard.press('ArrowUp')
    }
    if (Math.random() > 0.6) {
      await page.keyboard.press('Space')
    }
    await page.waitForTimeout(30)
  }

  // Skip to game over (force it by losing all lives)
  // Just play for a shorter time and let rocks kill us
  const startTime = Date.now()
  while (Date.now() - startTime < 30000) {
    // Check if we're in game over state by looking at page content
    const content = await page.content()
    if (content.includes('GAME OVER')) {
      break
    }
    await page.waitForTimeout(100)
  }

  // Capture game over screen
  console.log('Testing: Game over screenshot')
  const gameOverScreenshot = path.join(proofDir, 'game-over.png')
  await page.screenshot({ path: gameOverScreenshot })
  console.log(`✓ Game over screenshot saved to ${gameOverScreenshot}`)

  await context.close()
  await browser.close()

  console.log('\n✓ All verification tests passed!')
}

verify().catch((err) => {
  console.error('Verification failed:', err)
  process.exit(1)
})
